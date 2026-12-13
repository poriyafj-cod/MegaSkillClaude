#!/usr/bin/env node
/**
 * TOPA — dependency-free static server for local review.
 *   node scripts/serve.mjs [port]
 * Binds 0.0.0.0 so the sandbox preview proxy (and a phone on the LAN) can reach it.
 * Clean URLs are served the same way Vercel's `cleanUrls` does: /shop → /shop.html.
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const HOST = process.env.HOST || "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function resolvePath(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  const safe = normalize(clean).replace(/^(\.\.[/\\])+/, "");
  let target = join(ROOT, safe);
  if (!target.startsWith(ROOT + sep) && target !== ROOT) return null;
  if (existsSync(target) && statSync(target).isDirectory()) target = join(target, "index.html");
  if (!existsSync(target) && existsSync(target + ".html")) target = target + ".html";
  return existsSync(target) && statSync(target).isFile() ? target : null;
}

const server = createServer((req, res) => {
  let target = req.url || "/";
  if (/^https?:\/\//i.test(target)) {
    try {
      target = new URL(target).pathname || "/";
    } catch {
      target = "/";
    }
  }
  const file = resolvePath(target);
  if (!file) {
    const notFound = join(ROOT, "404.html");
    res.writeHead(404, { "Content-Type": MIME[".html"] });
    if (existsSync(notFound)) createReadStream(notFound).pipe(res);
    else res.end("404");
    return;
  }
  const type = MIME[extname(file).toLowerCase()] || "application/octet-stream";
  const cache = /\/assets\//.test(file) ? "public, max-age=3600" : "no-cache";
  res.writeHead(200, {
    "Content-Type": type,
    "Cache-Control": cache,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  });
  createReadStream(file).pipe(res);
});

// A proxied request can arrive in absolute form ("http://host/path"); normalise it.
server.listen(PORT, HOST, () => {
  console.log(`TOPA on http://${HOST}:${PORT} (root: ${ROOT})`);
});
