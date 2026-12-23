import assert from 'node:assert/strict';
import {existsSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {pages, stops} from '../src/pages.mjs';
import {cats, products, rules, shippingFor} from '../src/site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), html = pages();
const gz = (f) => gzipSync(readFileSync(path.join(root, f))).length / 1024;

test('shipping rule: flat fee under the threshold, free from it, nothing for an empty cart', () => {
  assert.equal(shippingFor(0), 0); assert.equal(shippingFor(rules.freeShippingFrom - 1), rules.shipping); assert.equal(shippingFor(rules.freeShippingFrom), 0);
});
test('every piece has its images, finishes, category and a page', () => {
  assert.equal(products.length, 14); for (const k of ['slug', 'id']) assert.equal(new Set(products.map((p) => p[k])).size, 14);
  for (const c of Object.keys(cats)) assert.ok(products.some((p) => p.cat === c), c);
  for (const p of products) {
    assert.ok(p.finishes.length); assert.ok(html[`piece-${p.slug}.html`]);
    for (const k of [...p.finishes.keys(), 'b']) for (const s of ['', '-480']) assert.ok(existsSync(path.join(root, `assets/img/${p.slug}-${k}${s}.webp`)), `${p.slug}-${k}${s}`);
  }
});
test('every local link, image and asset resolves', () => {
  for (const [f, h] of Object.entries(html)) for (const [, u] of h.matchAll(/(?:href|src|data-scene)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:|\/$)/.test(u)) continue;
    const [file, id] = u.split('#'), name = file.split('?')[0] || f;
    assert.ok(html[name] || existsSync(path.join(root, name)), `${f} → ${u}`);
    if (id) assert.match(html[name], new RegExp(`id="${id}"`), `${f} → ${u}`);
  }
});
test('nothing from the old single file came along', () => {
  const all = Object.values(html).join('') + readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
  assert.doesNotMatch(all, /cdn-cgi|cloudflare|zarnegar|زرنگار|example\.com/i);
});
test('unconfirmed prices are marked on every page that shows them and never reach structured data', () => {
  for (const p of products.filter((x) => x.sample)) { const h = html[`piece-${p.slug}.html`]; assert.match(h, /class="price">[^<]+<small>نمونه/); assert.doesNotMatch(h, /"offers"/); }
  assert.equal(html['shop.html'].match(/<small>نمونه<\/small>/g).length, products.filter((x) => x.sample).length);
});
test('the walk has one page section per camera stop, each with both posters', () => {
  const n = readFileSync(path.join(root, 'src/scene/hall.js'), 'utf8').match(/\{k: '/g).length; assert.equal(stops().length, n);
  for (let i = 0; i < n; i++) for (const m of ['', '-m']) assert.ok(existsSync(path.join(root, `assets/img/hall-${i}${m}.webp`)));
});
test('structured data is valid JSON and priced in rial', () => {
  for (const p of products.filter((x) => !x.sample)) { const l = [...html[`piece-${p.slug}.html`].matchAll(/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((o) => o['@type'] === 'Product'); assert.equal(l.offers.price, String(p.price * 10)); assert.equal(l.offers.priceCurrency, 'IRR'); }
});
test('weight budget', () => {
  assert.ok(gz('assets/js/app.js') < 15); assert.ok(gz('assets/css/style.css') < 12);
  assert.ok(gz('assets/js/scene.js') < 145, 'scene.js (deferred; exception recorded in README)');
  assert.ok(statSync(path.join(root, 'assets/img/hall-0.webp')).size < 220 * 1024);
  for (const t of ['carpet', 'silk', 'rug', 'kilim', 'tableau', 'bronze', 'tray']) assert.ok(statSync(path.join(root, `assets/tex/${t}.webp`)).size < 360 * 1024, t);
});
