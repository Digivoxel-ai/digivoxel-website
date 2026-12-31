// Zero-dependency static server for local preview. Usage: node scripts/serve.js [port]
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "site");
const requestedPort = process.argv[2] || process.env.PORT;
const PORT = Number(requestedPort || 3000);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".mjs": "text/javascript", ".js": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
  ".avif": "image/avif", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webm": "video/webm",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
  ".txt": "text/plain", ".xml": "application/xml",
};

function resolve(urlPath) {
  const p = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[\\/])+/, "");
  const full = path.join(ROOT, p);
  if (!full.startsWith(ROOT)) return null;
  for (const c of [full, path.join(full, "index.html"), full + ".html"]) {
    try { if (fs.statSync(c).isFile()) return c; } catch {}
  }
  return null;
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  const urlPath = u.pathname;
  let file = resolve(urlPath), status = 200;
  if (!file) { file = path.join(ROOT, "404.html"); status = 404; }
  // This static server cannot execute PHP: never expose its source.
  if (path.extname(file).toLowerCase() === ".php") {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    return res.end("PHP is not executed by the static preview server. Use the PHP-capable local server workflow documented in docs/LOCAL_DEVELOPMENT.md.");
  }
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); }
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const stat = fs.statSync(file);
  // Some clients request byte slices via ?range=start-end (inclusive)
  const q = u.searchParams.get("range");
  if (q && status === 200 && /^\d+-\d+$/.test(q)) {
    const [start, end] = q.split("-").map(Number);
    res.writeHead(200, { "Cache-Control": "no-cache", "Content-Type": type, "Content-Length": end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  const range = req.headers.range; // needed for video seeking
  if (range && status === 200) {
    const [s, e] = range.replace("bytes=", "").split("-");
    const start = Number(s), end = e ? Number(e) : stat.size - 1;
    res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(status, { "Cache-Control": "no-cache", "Content-Type": type, "Content-Length": stat.size, "Accept-Ranges": "bytes" });
  fs.createReadStream(file).pipe(res);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE" && !requestedPort && error.port === PORT) {
    console.log(`Port ${PORT} is in use. Choosing an available port.`);
    server.listen(0);
    return;
  }
  console.error(`Could not start the preview: ${error.message}`);
  process.exitCode = 1;
});
server.on("listening", () => console.log(`Serving http://localhost:${server.address().port}`));
server.listen(PORT);
