import assert from 'node:assert/strict';
import {existsSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {pages} from '../src/pages.mjs';
import {daysRange, products, rules, shippingFor} from '../src/site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), html = pages();
const gz = (f) => gzipSync(readFileSync(path.join(root, f))).length / 1024;

test('shipping rule: flat fee under the threshold, free from it, nothing for an empty cart', () => {
  assert.equal(shippingFor(0), 0); assert.equal(shippingFor(rules.freeShippingFrom - 1), rules.shipping); assert.equal(shippingFor(rules.freeShippingFrom), 0);
});
test('every piece has its images, three finishes, and a page', () => {
  assert.equal(products.length, 6); assert.equal(new Set(products.map((p) => p.slug)).size, 6);
  for (const p of products) {
    assert.equal(p.finishes.length, 3); assert.ok(html[`piece-${p.slug}.html`]);
    for (const k of [0, 1, 2, 'b']) for (const s of ['', '-480']) assert.ok(existsSync(path.join(root, `assets/img/${p.slug}-${k}${s}.webp`)), `${p.slug}-${k}${s}`);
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
test('making time in the copy always matches the products', () => {
  const [lo, hi] = daysRange(); assert.deepEqual([lo, hi], [14, 60]); assert.doesNotMatch(html['index.html'], /تا ۳۰ روز/);
});
test('structured data is valid JSON and priced in rial', () => {
  for (const p of products) { const l = [...html[`piece-${p.slug}.html`].matchAll(/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((o) => o['@type'] === 'Product'); assert.equal(l.offers.price, String(p.price * 10)); assert.equal(l.offers.priceCurrency, 'IRR'); }
});
test('weight budget', () => {
  assert.ok(gz('assets/js/app.js') < 15); assert.ok(gz('assets/css/style.css') < 12);
  assert.ok(gz('assets/js/scene.js') < 140, 'scene.js (deferred; exception recorded in README)');
  assert.ok(statSync(path.join(root, 'assets/img/hero.webp')).size < 220 * 1024);
});
