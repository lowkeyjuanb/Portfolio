// The production entry point never accepts preview flags from a request.
// The local server supplies separate test-only verification and delivery.
const topics = {
  websites: "Websites", mobile: "Mobile apps", custom: "Custom software",
  automation: "AI & automation", support: "Maintenance & consulting", unsure: "Project inquiry",
  hiring: "Job opportunity"
};
const MAX_BYTES = 16384;
const result = (status, code) => Response.json({ status: code }, {
  status, headers: { "Cache-Control": "no-store" }
});

export async function verifyToken(secret, token) {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) throw new Error("Verification unavailable");
  return response.json();
}

function valid(data) {
  if (!data || typeof data !== "object") return false;
  const { name = "", email, service, locale, message, turnstileToken } = data;
  return typeof service === "string" && Object.hasOwn(topics, service) &&
    ["en", "es"].includes(locale) &&
    typeof name === "string" && name.length <= 100 && !/[\x00-\x1f\x7f]/.test(name) &&
    typeof email === "string" && email.length <= 254 &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email) &&
    typeof message === "string" && message.trim().length > 0 && message.length <= 3000 && !message.includes("\0") &&
    typeof turnstileToken === "string" && turnstileToken.length <= 2048 && !!turnstileToken.trim();
}

export async function handleQuote(request, { allowed, verify, deliver }) {
  if (request.method !== "POST") return result(405, "method");
  if (request.headers.get("Origin") !== new URL(request.url).origin) return result(403, "origin");
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return result(415, "format");
  }
  // Require a bounded request even if a client uses a streaming body.
  if (Number(request.headers.get("Content-Length")) > MAX_BYTES) return result(413, "size");
  try {
    if (!await allowed()) return result(429, "limited");
    if (!request.body) return result(400, "invalid");
    const reader = request.body.getReader();
    const buffer = new Uint8Array(MAX_BYTES);
    let length = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.length > MAX_BYTES) {
        await reader.cancel();
        return result(413, "size");
      }
      buffer.set(value, length);
      length += value.length;
    }
    let data;
    try {
      data = JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
    } catch {
      return result(400, "invalid");
    }
    if (!valid(data)) return result(400, "invalid");
    if (!await verify(data.turnstileToken)) return result(403, "verification");
    if (!deliver) return result(200, "preview");
    const topic = topics[data.service];
    await deliver({
      subject: "Portfolio · " + topic,
      replyTo: data.email,
      text: [topic, data.locale.toUpperCase(), data.name?.trim(), data.email].filter(Boolean).join("\n")
        + "\n\n" + data.message.trim()
    });
    return result(200, "sent");
  } catch {
    // Provider errors can include email addresses or tokens. Never forward or log them.
    return result(503, "unavailable");
  }
}

// The public configuration contains only the Turnstile site key.
// The UI and POST endpoint use the same switch and readiness checks.
function ready(env) {
  return env.QUOTE_ENABLED === "true" && typeof env.QUOTE_LIMIT?.limit === "function" &&
    typeof env.EMAIL?.send === "function" && env.QUOTE_FROM && env.QUOTE_TO &&
    env.TURNSTILE_SITE_KEY?.trim() &&
    typeof env.TURNSTILE_SECRET?.get === "function" && !/^[123]x0{10}/.test(env.TURNSTILE_SITE_KEY);
}

async function turnstileSecret(env) {
  try {
    const secret = (await env.TURNSTILE_SECRET.get())?.trim();
    if (secret && secret !== env.TURNSTILE_SITE_KEY && !/^[123]x0{10}/.test(secret)) return secret;
  } catch {
    // Don't log provider errors or expose the store contents.
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/quote" ||
        !["https://jbarrera.dev", "https://www.jbarrera.dev"].includes(url.origin)) {
      return new Response("Not found", { status: 404 });
    }
    if (request.method === "GET") {
      const available = ready(env) && Boolean(await turnstileSecret(env));
      return Response.json(available ? { siteKey: env.TURNSTILE_SITE_KEY } : {}, {
        headers: { "Cache-Control": "no-store" }
      });
    }
    if (env.QUOTE_ENABLED !== "true") return new Response("Not found", { status: 404 });
    if (!ready(env)) return result(503, "unavailable");
    return handleQuote(request, {
      allowed: async () => (await env.QUOTE_LIMIT.limit({
        key: request.headers.get("CF-Connecting-IP") || "unknown"
      })).success,
      verify: async token => {
        const secret = await turnstileSecret(env);
        if (!secret) throw new Error("Verification unavailable");
        const check = await verifyToken(secret, token);
        return check.success === true && check.action === "quote" && check.hostname === url.hostname;
      },
      deliver: async mail => {
        const receipt = await env.EMAIL.send({ from: env.QUOTE_FROM, to: env.QUOTE_TO, ...mail });
        if (!receipt?.messageId) throw new Error("Email not accepted");
      }
    });
  }
};
