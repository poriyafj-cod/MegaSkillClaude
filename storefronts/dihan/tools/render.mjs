// Bakes every static image from the same 3D models the site shows, so the fallback and the live view match.
//   CHROME_PATH=/path/to/chrome npm run render [slug …|hall|og|icon]
import {existsSync, readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import sharp from 'sharp';
import {stops} from '../src/pages.mjs';
import {products} from '../src/site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = (f) => path.join(root, 'assets/img', f);
const only = process.argv.slice(2), want = (k) => !only.length || only.includes(k);
const buf = (u) => Buffer.from(u.split(',')[1], 'base64');
const srv = createServer((q, r) => {
  const f = path.join(root, q.url); if (/^\/assets\/(tex|fonts)\/[\w-]+\.\w+$/.test(q.url) && existsSync(f)) return r.end(readFileSync(f));
  r.setHeader('content-type', 'text/html'); r.end('<!doctype html><body style="margin:0;background:#17363d"></body>');
}).listen(0); const port = srv.address().port;
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH, headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--headless=shell', '--disable-dev-shm-usage']});
const open = async (w, h, dpr = 1) => { const p = await browser.newPage({viewport: {width: w, height: h}, deviceScaleFactor: dpr}); p.setDefaultTimeout(600000); await p.addInitScript(() => { window.DIHAN_PATIENT = true; }); p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; }); await p.goto(`http://127.0.0.1:${port}`); await p.addScriptTag({path: path.join(root, 'assets/js/scene.js')}); return p; };

// The second photo of each piece: the angle a buyer would ask for next.
const ALT = {vase: {el: .75, yaw: .9, pad: 1.05}, ewer: {yaw: .75, el: .3, pad: 1.05}, bowl: {el: .95, pad: 1.1}, lamp: {el: -.02, yaw: .5, pad: 1.05}, plate: {yaw: .45, el: .3, pad: 1.08}, box: {open: 1, el: .62, yaw: -.4, pad: 1.62},
  carpet: {open: 1, el: .72, yaw: .55, pad: 1.3}, silk: {open: 1, el: .72, yaw: .55, pad: 1.3}, rug: {open: 1, el: .72, yaw: .55, pad: 1.3}, kilim: {open: 1, el: .72, yaw: .55, pad: 1.3},
  tableau: {yaw: .55, el: .16, pad: 1.02}, bronze: {yaw: .6, el: .14, pad: 1.02}, nuts: {open: 1, el: .74, yaw: -.25, pad: 1.12}, fruit: {el: .78, yaw: -.35, pad: 1.1}};

const jobs = products.filter((p) => want(p.slug));
if (jobs.length) {
  const page = await open(400, 400);
  const shot = (p, c, s, o) => page.evaluate(([t, c, s, o]) => window.DihanScene.still(t, c, s, s, o), [p.type, c, s, o]).then(buf);
  for (const p of jobs) {
    const list = [...p.finishes.map((f, i) => [i, f.c, {}]), ['b', p.finishes[0].c, ALT[p.type]]];
    for (const [k, c, o] of list) {
      const src = await shot(p, c, 1800, o);
      await sharp(src).resize(900).webp({quality: 84, alphaQuality: 90}).toFile(out(`${p.slug}-${k}.webp`));
      await sharp(src).resize(480).webp({quality: 80, alphaQuality: 85}).toFile(out(`${p.slug}-${k}-480.webp`));
      if (k === 0) await sharp({create: {width: 1200, height: 630, channels: 3, background: '#1d4149'}}).composite([{input: await sharp(src).resize(610).toBuffer(), left: 295, top: 10}]).jpeg({quality: 84}).toFile(out(`${p.slug}-og.jpg`));
    }
    console.log(p.slug);
  }
  await page.close();
}

// Every stop of the hall, from the live scene's own camera: landscape and portrait.
const tints = Object.fromEntries(products.map((p) => [p.type, p.finishes[0].c]));
async function hall(at, w, h, dpr) {
  const page = await open(w, h, dpr);
  const u = await page.evaluate(([w, h, at, tints]) => new Promise((ok, no) => {
    const d = document.createElement('div'), c = document.createElement('canvas'); d.style.cssText = `width:${w}px;height:${h}px`; c.style.cssText = 'width:100%;height:100%;display:block'; d.append(c); document.body.append(d);
    window.DihanScene.hall(c, {tints, at, animate: false, onShow: () => setTimeout(() => ok(c.toDataURL('image/png')), 200)}).catch((e) => no(String(e.stack)));
  }), [w, h, at, tints]);
  await page.close(); return buf(u);
}
for (let i = 0; i < stops().length; i++) if (want('hall') || want(`hall-${i}`)) {
  await sharp(await hall(i, 1600, 900, 1)).webp({quality: 80, effort: 6}).toFile(out(`hall-${i}.webp`));
  await sharp(await hall(i, 390, 750, 2)).webp({quality: 78, effort: 6}).toFile(out(`hall-${i}-m.webp`)); console.log(`hall-${i}`);
}
if (want('og')) { await sharp(await hall(0, 1200, 630, 1)).jpeg({quality: 86}).toFile(out('og.jpg')); console.log('og'); }
if (want('icon')) { // the wordmark's first letter, set in the site's own nastaliq
  const page = await open(512, 512); await page.setContent(`<base href="http://127.0.0.1:${port}/"><style>@font-face{font-family:G;src:url(http://127.0.0.1:${port}/assets/fonts/gulzar.woff2)}body{margin:0;width:512px;height:512px;display:grid;place-items:center;background:#17363d;color:#e2c078;font:300px/1 G}</style><b style="font-weight:400;translate:0 -30px">د</b>`);
  await page.evaluate(() => document.fonts.load('300px G', 'د')); const b = await page.screenshot(); for (const s of [180, 512]) await sharp(b).resize(s).png().toFile(out(`icon-${s}.png`)); console.log('icon');
}
await browser.close(); srv.close();
