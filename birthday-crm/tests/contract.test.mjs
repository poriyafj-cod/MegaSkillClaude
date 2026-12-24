import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

test('PWA manifest is valid RTL Persian and all icons exist', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.dir, 'rtl');
  assert.equal(manifest.lang, 'fa');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './index.html');
  for (const icon of manifest.icons) {
    assert.ok(existsSync(path.join(ROOT, icon.src)), `missing icon ${icon.src}`);
  }
});

test('HTML references local assets and every DOM id used by app.js exists', () => {
  const html = read('index.html');
  const app = read('app.js');
  const css = read('styles.css');
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /href="\.\/styles\.css"/);
  assert.match(html, /src="\.\/app\.js"/);
  assert.match(html, /href="\.\/manifest\.webmanifest"/);
  assert.doesNotMatch(html, /https?:\/\//, 'no external network dependencies in the shell');

  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const usedIds = new Set([...app.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]));
  for (const id of usedIds) {
    assert.ok(htmlIds.has(id), `app.js references missing DOM id: ${id}`);
  }
  const fontMatch = /url\('\.\/(fonts\/[^']+)'\)/.exec(css);
  assert.ok(fontMatch, 'local Vazirmatn font is declared');
  assert.ok(existsSync(path.join(ROOT, fontMatch[1])), 'font asset exists');
});

test('service worker precaches only existing local files', () => {
  const sw = read('sw.js');
  const assets = /const ASSETS = \[([\s\S]*?)\];/.exec(sw);
  assert.ok(assets, 'ASSETS list exists');
  const paths = [...assets[1].matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
  assert.ok(paths.length >= 10);
  for (const relative of paths) {
    assert.ok(existsSync(path.join(ROOT, relative)), `missing precache asset: ${relative}`);
  }
});
