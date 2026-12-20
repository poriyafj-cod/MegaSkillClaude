#!/usr/bin/env node
// ARA site check: internal links/anchors + storefront design-system audit + perf budget report.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { auditSite } from '../../storefronts/scripts/storefront-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const docs = new Map(htmlFiles.map((f) => [f, readFileSync(path.join(ROOT, f), 'utf8')]));

/* ---------- 1. internal links + anchors ---------- */
const idsOf = (html) => new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1]));
const idsCache = new Map();
const idsFor = (file) => {
  if (!idsCache.has(file)) idsCache.set(file, docs.has(file) ? idsOf(docs.get(file)) : new Set());
  return idsCache.get(file);
};

function resolveTarget(fromFile, url) {
  if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(url)) return { external: true };
  const [pathPart, hash = ''] = url.split('#');
  const [pure] = pathPart.split('?');
  let file = fromFile;
  if (pure) {
    const rel = pure.replace(/^\//, '');
    const candidates = pure.startsWith('/')
      ? [path.join(ROOT, rel), path.join(ROOT, 'public', rel)]
      : [path.join(ROOT, path.dirname(fromFile), rel)];
    const hit = candidates.find((c) => existsSync(c) && statSync(c).isFile());
    if (!hit) return { missing: pure };
    file = path.relative(ROOT, hit).replace(/\\/g, '/');
  }
  return { file, hash };
}

let linkCount = 0;
for (const [file, html] of docs) {
  const urls = [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]);
  for (const raw of urls) {
    linkCount += 1;
    const t = resolveTarget(file, raw);
    if (t.external) continue;
    if (t.missing) {
      errors.push(`${file}: broken link → ${raw}`);
      continue;
    }
    if (t.hash && !idsFor(t.file).has(t.hash)) {
      errors.push(`${file}: missing anchor #${t.hash} in ${t.file} (${raw})`);
    }
  }
}

/* ---------- 2. design-system audit ---------- */
const report = auditSite(ROOT, { brand: 'ARA', kind: 'storefront' });
for (const e of report.errors) errors.push(`storefront-check: ${e}`);
for (const w of report.warnings) warnings.push(`storefront-check: ${w}`);

/* ---------- 3. perf budget (dist, when built) ---------- */
const dist = path.join(ROOT, 'dist');
const budget = {};
if (existsSync(dist)) {
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
    );
  const files = walk(dist);
  const js = files.filter((f) => f.endsWith('.js'));
  const css = files.filter((f) => f.endsWith('.css'));
  const imgs = files.filter((f) => /\.(webp|avif|jpe?g|png)$/i.test(f));
  const gz = (list) => list.reduce((s, f) => s + gzipSync(readFileSync(f)).length, 0);
  budget.jsGzipKB = Math.round(gz(js) / 1024);
  budget.cssGzipKB = Math.round(gz(css) / 1024);
  budget.htmlKB = Math.round(statSync(path.join(dist, 'index.html')).size / 1024);
  budget.images = imgs.length;
  budget.heaviestImageKB = Math.max(...imgs.map((f) => Math.round(statSync(f).size / 1024)), 0);
  if (budget.jsGzipKB > 90) warnings.push(`budget: initial JS ${budget.jsGzipKB}KB gzip > 90KB`);
  if (budget.cssGzipKB > 35) warnings.push(`budget: CSS ${budget.cssGzipKB}KB gzip > 35KB`);
  if (budget.heaviestImageKB > 400) warnings.push(`budget: heaviest image ${budget.heaviestImageKB}KB > 400KB`);
}

/* ---------- report ---------- */
console.log(`\n== ARA (${path.relative(path.resolve(ROOT, '..', '..'), ROOT)})`);
console.log(`   pages: ${htmlFiles.length} · links checked: ${linkCount} · images: ${budget.images ?? 'n/a'} · heaviest ${budget.heaviestImageKB ?? 'n/a'}KB`);
if (budget.jsGzipKB !== undefined)
  console.log(`   dist: JS ${budget.jsGzipKB}KB gz · CSS ${budget.cssGzipKB}KB gz · index.html ${budget.htmlKB}KB`);
for (const e of errors) console.log(`   ✗ ${e}`);
for (const w of warnings) console.log(`   ! ${w}`);
if (!errors.length && !warnings.length) console.log('   ✓ all checks pass');
process.exitCode = errors.length ? 1 : 0;
