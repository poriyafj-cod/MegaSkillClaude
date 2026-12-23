// Bakes every static image from the same 3D models the site shows, so the fallback and the live view match.
//   CHROME_PATH=/path/to/chrome npm run render [slug …|hero|craft|og|icon]
import {readFileSync, writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import sharp from 'sharp';
import {products} from '../src/site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = (f) => path.join(root, 'assets/img', f);
const only = process.argv.slice(2), want = (k) => !only.length || only.includes(k);
const buf = (u) => Buffer.from(u.split(',')[1], 'base64');
const srv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><body style="margin:0;background:#fbf8ef"></body>'); }).listen(0); const port = srv.address().port;
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH, headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--headless=shell', '--disable-dev-shm-usage']});
const open = async (w, h, dpr = 1) => { const p = await browser.newPage({viewport: {width: w, height: h}, deviceScaleFactor: dpr}); p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; }); await p.goto(`http://127.0.0.1:${port}`); await p.addScriptTag({path: path.join(root, 'assets/js/scene.js')}); return p; };

// The second photo of each piece: the angle a buyer would ask for next.
const ALT = {vase: {el: .75, yaw: .9, pad: 1.05}, ewer: {yaw: .75, el: .3, pad: 1.05}, bowl: {el: .95, pad: 1.1}, lamp: {el: -.02, yaw: .5, pad: 1.05}, plate: {yaw: .45, el: .3, pad: 1.08}, box: {open: 1, el: .62, yaw: -.4, pad: 1.62}};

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
      if (k === 0) await sharp({create: {width: 1200, height: 630, channels: 3, background: '#efe7d3'}}).composite([{input: await sharp(src).resize(610).toBuffer(), left: 295, top: 10}]).jpeg({quality: 84}).toFile(out(`${p.slug}-og.jpg`));
    }
    console.log(p.slug);
  }
  await page.close();
}

// Live scenes, frozen: same camera, same light, so the canvas fades in over an identical picture.
async function scene(name, w, h, run) {
  const page = await open(w, h, 2);
  const u = await page.evaluate(async ([name, w, h, run]) => {
    const d = document.createElement('div'), c = document.createElement('canvas'); d.style.cssText = `width:${w}px;height:${h}px`; c.style.cssText = 'width:100%;height:100%;display:block'; d.append(c); document.body.append(d);
    const api = await new Promise((ok) => { let a; const p = window.DihanScene[name](c, {tint: '#0f9cb4', animate: false, onShow: () => p.then(ok)}); void a; });
    if (run != null) { api.progress(run); } await new Promise((r) => setTimeout(r, 2500)); return c.toDataURL('image/png');
  }, [name, w, h, run]);
  await page.close(); return buf(u);
}
if (want('hero')) { const b = await scene('hero', 1000, 1100); await sharp(b).resize(1000).webp({quality: 82, alphaQuality: 90}).toFile(out('hero.webp')); console.log('hero'); }
if (want('craft')) { const b = await scene('craft', 900, 900, .6); await sharp(b).resize(900).webp({quality: 82}).toFile(out('craft.webp')); console.log('craft'); }
if (want('og')) { const b = await scene('hero', 1200, 630); await sharp(b).resize(1200, 630).flatten({background: '#fbf8ef'}).jpeg({quality: 86}).toFile(out('og.jpg')); console.log('og'); }
if (want('icon')) {
  const mark = readFileSync(path.join(root, 'src/pages.mjs'), 'utf8').match(/const MARK = '(.*?)';/)[1].replace(/ class="mark"| aria-hidden="true"/g, '').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  writeFileSync(out('icon.svg'), mark + '\n');
  for (const s of [180, 512]) await sharp({create: {width: s, height: s, channels: 3, background: '#fbf8ef'}}).composite([{input: await sharp(Buffer.from(mark), {density: 900}).resize(Math.round(s * .8)).png().toBuffer()}]).png().toFile(out(`icon-${s}.png`));
  console.log('icon');
}
await browser.close(); srv.close();
