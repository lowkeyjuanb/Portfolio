const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'dist');
const { Readable } = require("node:stream");
const preview = process.argv.includes("--turnstile") ? "turnstile" :
  process.argv.includes("--preview") ? "offline" : null;
const port = Number(process.env.PORT || (preview ? 4174 : 4173));
const hosts = new Set(["127.0.0.1:" + port, "localhost:" + port]);
let windowStart = 0, attempts = 0;

// Only loopback preview accepts submissions. This process has no mail binding.
async function simulate(req, res) {
  const { handleQuote, verifyToken } = await import("./worker.mjs");
  const request = new Request("http://" + req.headers.host + "/api/quote", {
    method: "POST", headers: req.headers, body: Readable.toWeb(req), duplex: "half"
  });
  const response = await handleQuote(request, {
    allowed() {
      if (Date.now() - windowStart >= 60000) {
        attempts = 0;
        windowStart = Date.now();
      }
      return ++attempts <= 10;
    },
    async verify(token) {
      if (preview === "offline") return token === "local-preview";
      // Cloudflare's public test secret only accepts tokens from the test widget.
      const check = await verifyToken("1x0000000000000000000000000000000AA", token);
      return check.success === true && check.hostname === "example.com";
    }
  });
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
}


const mime = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

http.createServer((req, res) => {
  if (!hosts.has(req.headers.host)) return res.writeHead(403).end();
  if (preview && req.url === "/api/quote" && req.method === "POST") {
    simulate(req, res).catch(() => res.writeHead(503).end());
    return;
  }
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(404).end();
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath.includes("\0")) throw new Error();
  } catch {
    return res.writeHead(400).end();
  }
  if (["/portfolio", "/portfolio/", "/portfolio.html"].includes(urlPath)) {
    const search = new URL(req.url, "http://localhost").search;
    return res.writeHead(301, { Location: "/" + search }).end();
  }
  const relPath = path.extname(urlPath) ? urlPath : path.join(urlPath, 'index.html');
  const filePath = path.normalize(path.join(root, relPath));

  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    if (preview) res.setHeader("X-Robots-Tag", "noindex");
    if (preview && ext === ".html") {
      const widget = preview === "turnstile" ? ' data-test-site-key="1x00000000000000000000AA"' : "";
      data = data.toString().replace("<html ", '<html data-quote-preview="' + preview + '"' + widget + ' ');
    }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root} at http://127.0.0.1:${port}`);
});
