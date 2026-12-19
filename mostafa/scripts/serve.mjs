// Tiny static server for local previews: node scripts/serve.mjs [port]
import {createServer} from "node:http";
import {readFile, stat} from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const port = Number(process.argv[2] || process.env.PORT || 4173);

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  let pathname = decodeURIComponent(url.pathname);
  // resolve clean URLs the same way Vercel's `cleanUrls: true` does, so local previews
  // never 404 (or rewrite) a link that works in production
  if (pathname.endsWith("/")) pathname += "index.html";
  if (!path.extname(pathname)) {
    try {
      await stat(path.join(ROOT, pathname));
    } catch {
      try {
        await stat(path.join(ROOT, `${pathname}.html`));
        pathname += ".html";
      } catch {
        /* keep it: the block below serves 404.html */
      }
    }
  }
  let file = path.join(ROOT, pathname);
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end("forbidden");
    return;
  }
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = path.join(file, "index.html");
  } catch {
    // cleanUrls: /portfolio -> /portfolio.html
    if (!path.extname(file)) {
      try {
        await stat(`${file}.html`);
        file = `${file}.html`;
      } catch {
        res.writeHead(404, {"content-type": "text/html; charset=utf-8"});
        res.end(await readFile(path.join(ROOT, "404.html")));
        return;
      }
    }
  }
  try {
    const data = await readFile(file);
    res.writeHead(200, {"content-type": TYPES[path.extname(file)] || "application/octet-stream"});
    res.end(data);
  } catch {
    res.writeHead(404, {"content-type": "text/html; charset=utf-8"});
    res.end(await readFile(path.join(ROOT, "404.html")));
  }
}).listen(port, "0.0.0.0", () => console.log(`mostafa · http://localhost:${port}`));
