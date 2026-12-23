// Tiny static server with the same clean URLs and security headers as vercel.json. Usage: npm run dev
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +(process.env.PORT || 4173);
const type = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'};
const headers = Object.fromEntries(JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8')).headers[0].headers.map((h) => [h.key, h.value]));
// The hosted preview shows the site inside a frame; production keeps both frame rules.
delete headers['X-Frame-Options']; headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace(/; frame-ancestors[^;]*/, '');
createServer(async (q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html';
  const base = path.join(root, path.normalize(u)); let status = 200, file, body;
  if (/^\/(src|tools|tests|node_modules)\//.test(u) || !base.startsWith(root)) u = null;
  for (const f of u ? [base, `${base}.html`] : []) try { body = await readFile(f); file = f; break; } catch { /* next */ }
  if (!body) { status = 404; file = '404.html'; body = await readFile(path.join(root, file)); }
  r.writeHead(status, {...headers, 'content-type': type[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache'}); r.end(body);
}).listen(port, '0.0.0.0', () => console.log(`http://localhost:${port}`));
