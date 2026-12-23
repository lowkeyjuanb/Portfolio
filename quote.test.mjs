import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { handleQuote } from "./worker.mjs";
import content from "./content.js";
import { readFileSync } from "node:fs";

const url = "https://jbarrera.dev/api/quote";
const payload = { email: "test@example.org", message: "Sample project", locale: "es", service: "mobile", turnstileToken: "test-token" };
const headers = { Origin: "https://jbarrera.dev", "Content-Type": "application/json" };
function post(fields = {}, extra = {}) {
  return new Request(url, { method: "POST", headers, body: JSON.stringify({ ...payload, ...fields }), ...extra });
}
const simulate = { allowed: () => true, verify: () => true };

function liveBindings(sent = []) {
  return {
    QUOTE_ENABLED: "true", TURNSTILE_SECRET: { get: async () => "test-secret" }, TURNSTILE_SITE_KEY: "public-widget",
    QUOTE_FROM: "hello@example.org", QUOTE_TO: "owner@example.org",
    QUOTE_LIMIT: { limit: () => ({ success: true }) },
    EMAIL: { send: msg => { sent.push(msg); return { messageId: "test-id" }; } }
  };
}

test("a ready Worker needs no physical address and exposes only its public widget key", async () => {
  const configured = liveBindings();
  const settings = env => worker.fetch(new Request(url), env);
  const ready = await settings(configured);
  assert.equal(ready.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await ready.json(), { siteKey: "public-widget" });
  const oldConfig = { ...configured, QUOTE_PUBLIC_ADDRESS: "Do not publish" };
  assert.deepEqual(await (await settings(oldConfig)).json(), { siteKey: "public-widget" });
  for (const name of Object.keys(configured)) {
    const env = { ...configured, [name]: undefined };
    assert.deepEqual(await (await settings(env)).json(), {});
    assert.ok([404, 503].includes((await worker.fetch(post(), env)).status));
  }
  for (const patch of [{ QUOTE_ENABLED: "false" }, { TURNSTILE_SITE_KEY: " " },
    { TURNSTILE_SITE_KEY: "1x00000000000000000000AA" }, { TURNSTILE_SECRET: { get: async () => "1x0000000000000000000000000000000AA" } },
    { TURNSTILE_SITE_KEY: "test-secret" }]) {
    assert.deepEqual(await (await settings({ ...configured, ...patch })).json(), {});
  }
  assert.equal((await worker.fetch(new Request("https://example.org/api/quote"), configured)).status, 404);
});

test("both languages can submit all professional topics using only the public key and mocked providers", async t => {
  const sent = [];
  const env = liveBindings(sent);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ success: true, hostname: "jbarrera.dev", action: "quote" }));
  for (const locale of ["es", "en"]) {
    const settings = await worker.fetch(new Request(url), env);
    assert.deepEqual(await settings.json(), { siteKey: "public-widget" });
    const { contactTopics } = content.getPortfolio(locale, "contact");
    for (const { id: service } of contactTopics) {
      const message = locale === "es" ? "Cotización de prueba" : "Sample inquiry";
      const response = await worker.fetch(post({ locale, service, message }), env);
      assert.deepEqual(await response.json(), { status: "sent" });
      assert.equal(sent.length, 1);
      const mail = sent.pop();
      assert.equal(mail.replyTo, payload.email);
      assert.equal(mail.to, env.QUOTE_TO);
      assert.ok(mail.text.includes("\n" + locale.toUpperCase() + "\n"));
      assert.ok(mail.text.endsWith(message));
      assert.ok(!mail.text.includes(payload.turnstileToken));
    }
  }
});

test("Secrets Store failures preserve the email fallback and never expose details", async t => {
  const sent = [];
  const env = liveBindings(sent);
  const http = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true }));
  for (const get of [async () => null, async () => " ", async () => { throw new Error("private failure"); }]) {
    env.TURNSTILE_SECRET = { get };
    assert.deepEqual(await (await worker.fetch(new Request(url), env)).json(), {});
    const response = await worker.fetch(post(), env);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: "unavailable" });
  }
  assert.equal(http.mock.callCount(), 0);
  assert.equal(sent.length, 0);
});

test("disabled, incomplete and rate limited requests do not read the secret", async () => {
  const env = liveBindings();
  let reads = 0;
  env.TURNSTILE_SECRET = { get: async () => { reads++; return "test-secret"; } };
  for (const patch of [{ QUOTE_ENABLED: "false" }, { QUOTE_TO: "" }]) {
    const disabled = { ...env, ...patch };
    assert.deepEqual(await (await worker.fetch(new Request(url), disabled)).json(), {});
    assert.ok([404, 503].includes((await worker.fetch(post(), disabled)).status));
  }
  env.QUOTE_LIMIT.limit = () => ({ success: false });
  assert.equal((await worker.fetch(post(), env)).status, 429);
  assert.equal(reads, 0);
});

test("rate limiting runs before provider calls and accepted mail requires a receipt", async t => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    return Response.json({ success: true, hostname: "jbarrera.dev", action: "quote" });
  });
  const env = liveBindings();
  const limited = { ...env, QUOTE_LIMIT: { limit: () => ({ success: false }) } };
  assert.equal((await worker.fetch(post(), limited)).status, 429);
  assert.equal(calls, 0);
  env.EMAIL = { send: async () => ({}) };
  assert.equal((await worker.fetch(post(), env)).status, 503);
  assert.equal(calls, 1);
});

test("the configured email binding restricts delivery to the portfolio inbox", () => {
  const config = readFileSync("wrangler.toml", "utf8");
  const destination = content.getPortfolio("en", "contact").contact.email;
  assert.ok(config.includes('QUOTE_TO = "' + destination + '"'));
  assert.ok(config.includes('destination_address = "' + destination + '"'));
  assert.match(config, /name = "QUOTE_LIMIT"/);
  assert.ok(config.includes('[[secrets_store_secrets]]'));
  assert.ok(config.includes('binding = "TURNSTILE_SECRET"'));
  assert.ok(config.includes('secret_name = "JBARRERA_CONTACT_TURNSTILE"'));
  assert.doesNotMatch(config, /^TURNSTILE_SECRET\s*=/m);
  assert.doesNotMatch(readFileSync("dist/portfolio.compiled.js", "utf8"), /1x00000000000000000000AA|TURNSTILE_SECRET/);
});

test("live handler is closed by default, including when given a preview token", async () => {
  assert.equal((await worker.fetch(post({ turnstileToken: "local-preview" }), {})).status, 404);
  assert.equal((await worker.fetch(post(), { QUOTE_ENABLED: "true" })).status, 503);
  assert.equal((await worker.fetch(new Request("https://jbarrera.dev/other"), { QUOTE_ENABLED: "true" })).status, 404);
});

test("all localized services, new projects and hiring work without delivery", async () => {
  for (const locale of ["en", "es"]) {
    const { contactTopics } = content.getPortfolio(locale, "contact");
    for (const { id: service } of contactTopics) {
      const response = await handleQuote(post({ locale, service }), simulate);
      assert.deepEqual(await response.json(), { status: "preview" });
      assert.equal(response.headers.get("Cache-Control"), "no-store");
    }
  }
});

test("malformed or oversized requests never reach verification or delivery", async () => {
  let verified = 0;
  const deps = { ...simulate, verify: () => { verified++; return true; } };
  for (const changes of [{ message: "  " }, { email: "bad@domain" }, { email: "a@b.co\nCc:x@y.co" },
    { locale: "de" }, { service: "general" }, { service: "constructor" }, { name: "New\rline" }, { message: "a".repeat(3001) },
    { turnstileToken: "" }, { name: false }]) {
    assert.equal((await handleQuote(post(changes), deps)).status, 400);
  }
  for (const [options, status] of [
    [{ body: "invalid" }, 400], [{ body: "a".repeat(16385) }, 413],
    [{ headers: { ...headers, Origin: "https://example.org" } }, 403],
    [{ headers: { ...headers, "Content-Type": "text/plain" } }, 415]
  ]) assert.equal((await handleQuote(post({}, options), deps)).status, status);
  assert.equal((await handleQuote(new Request(url), deps)).status, 405);
  assert.equal(verified, 0);
});

test("a rate limit, expired challenge or failed provider never reports success", async () => {
  let deliveries = 0;
  const fail = { ...simulate, deliver() { deliveries++; throw new Error(payload.email); } };
  assert.equal((await handleQuote(post(), { ...fail, allowed: () => false })).status, 429);
  assert.equal((await handleQuote(post(), { ...fail, verify: () => false })).status, 403);
  assert.equal(deliveries, 0);
  const response = await handleQuote(post(), fail);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: "unavailable" });
  assert.equal(deliveries, 1);
});

test("live handler verifies action and hostname, then sends only to the configured inbox", async t => {
  const sent = [];
  const env = liveBindings(sent);
  let check = { success: false, action: "quote", hostname: "jbarrera.dev" };
  t.mock.method(globalThis, "fetch", async (endpoint, init) => {
    assert.equal(endpoint, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    assert.equal(init.body.get("response"), payload.turnstileToken);
    assert.equal(init.body.get("secret"), "test-secret");
    return Response.json(check);
  });
  for (const bad of [{ success: false }, { success: true, action: "other" }, { action: "quote", hostname: "example.com" }]) {
    Object.assign(check, bad);
    assert.equal((await worker.fetch(post(), env)).status, 403);
  }
  assert.equal(sent.length, 0);
  check.hostname = "jbarrera.dev";
  const response = await worker.fetch(post({ name: "Test", to: "other@example.org" }), env);
  assert.deepEqual(await response.json(), { status: "sent" });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo, payload.email);
  assert.equal(sent[0].to, env.QUOTE_TO);
  assert.equal(sent[0].from, env.QUOTE_FROM);
  assert.ok(sent[0].text.includes(payload.message));
  assert.ok(!sent[0].text.includes(payload.turnstileToken));
});
