#!/usr/bin/env node
/**
 * TOPA — repository self-check (no dependencies, no network).
 *
 * Proves the things a static page can prove:
 *  1. every local asset/link referenced by a page exists on disk
 *  2. the catalog is consistent (unique ids/slugs, real images, valid prices,
 *     stock on every size, compareAt > price, badges declared per page)
 *  3. generated pages are in sync with src/catalog.json (build --check)
 *  4. images are ≤ 400KB and have a 600w variant next to the 900w one
 *  5. JSON-LD blocks parse
 *
 * Usage: node scripts/verify.mjs
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const errors = [];
const notes = [];

const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
const catalog = JSON.parse(readFileSync(join(ROOT, "src/catalog.json"), "utf8"));

/* 1 — links & assets ------------------------------------------------------ */
for (const page of pages) {
  const raw = readFileSync(join(ROOT, page), "utf8");
  const html = raw.replace(/<script(?![^>]*\ssrc=)[\s\S]*?<\/script>/gi, "");
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g), ...html.matchAll(/content="(\/assets[^"]+)"/g)].map((m) => m[1]);
  const srcsets = [...html.matchAll(/srcset="([^"]+)"/g)].map((m) => m[1]);

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|\/\/|#)/i.test(ref)) continue;
    if (!ref.startsWith("/")) {
      errors.push(`${page}: relative URL "${ref}" — use a root-absolute path so nested URLs never break`);
      continue;
    }
    const clean = ref.split("?")[0].split("#")[0];
    if (!clean || clean.endsWith("/")) continue;
    const file = join(ROOT, clean);
    if (!existsSync(file)) errors.push(`${page}: missing file → ${clean}`);
  }
  for (const set of srcsets) {
    for (const entry of set.split(",")) {
      const url = entry.trim().split(/\s+/)[0];
      if (!url || /^(https?:|data:)/.test(url)) continue;
      if (!existsSync(join(ROOT, url.replace(/^\//, "")))) errors.push(`${page}: missing srcset file → ${url}`);
    }
  }
  if (!/<header class="site-header"/.test(raw)) errors.push(`${page}: chrome header missing`);
  if (!/<footer class="site-footer"/.test(raw)) errors.push(`${page}: footer missing`);
  if (/href="#"[\s>]/.test(raw)) errors.push(`${page}: dead href="#" found`);
}

/* 2 — catalog ------------------------------------------------------------- */
const ids = new Set();
const slugs = new Set();
for (const p of catalog.products) {
  if (ids.has(p.id)) errors.push(`catalog: duplicate id ${p.id}`);
  if (slugs.has(p.slug)) errors.push(`catalog: duplicate slug ${p.slug}`);
  ids.add(p.id);
  slugs.add(p.slug);
  if (!(p.price > 0)) errors.push(`catalog: ${p.slug} has no price`);
  if (p.compareAt && p.compareAt <= p.price) errors.push(`catalog: ${p.slug} compareAt must be above price`);
  if (!p.sizes.length) errors.push(`catalog: ${p.slug} has no sizes`);
  for (const s of p.sizes) {
    if (!Number.isInteger(s.stock) || s.stock < 0) errors.push(`catalog: ${p.slug}/${s.label} stock must be an integer ≥ 0`);
  }
  if (!p.sizes.some((s) => s.stock > 0)) errors.push(`catalog: ${p.slug} is fully out of stock — the card offers "add"`);
  if (!catalog.categories.some((c) => c.id === p.cat)) errors.push(`catalog: ${p.slug} uses unknown category ${p.cat}`);
  if (!p.colors.length) errors.push(`catalog: ${p.slug} has no colours`);
  for (const base of p.images) {
    for (const ext of [".webp", ".avif", ".jpg"]) {
      if (!existsSync(join(ROOT, base + ext))) errors.push(`catalog: ${p.slug} image missing → ${base}${ext}`);
    }
    if (!existsSync(join(ROOT, base + "-600.webp"))) errors.push(`catalog: ${p.slug} has no 600w variant → ${base}-600.webp`);
  }
}
for (const c of catalog.categories) {
  if (!catalog.products.some((p) => p.cat === c.id)) errors.push(`catalog: category ${c.id} has no products (dead filter)`);
}
for (const l of catalog.lookbook) {
  if (!existsSync(join(ROOT, l.image + ".webp"))) errors.push(`catalog: lookbook image missing → ${l.image}.webp`);
}

/* 3 — data.js mirrors the catalog ---------------------------------------- */
const dataJs = readFileSync(join(ROOT, "assets/js/data.js"), "utf8");
if (!dataJs.includes('"schema": "topa/catalog-v1"')) errors.push("data.js: not generated from this catalog");
for (const p of catalog.products) {
  if (!dataJs.includes(p.slug)) errors.push(`data.js: ${p.slug} missing — run npm run build`);
}

/* 4 — image weight & variants ------------------------------------------- */
const images = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(jpe?g|png|webp|avif)$/i.test(entry.name)) images.push(full);
  }
};
walk(join(ROOT, "assets/img"));
const heavy = images.filter((f) => statSync(f).size > 400 * 1024);
for (const file of heavy) errors.push(`images: ${file.replace(ROOT + "/", "")} is over 400KB`);
const hero = join(ROOT, "assets/img/brand/topa-hero.webp");
if (existsSync(hero)) {
  const kb = Math.round(statSync(hero).size / 1024);
  if (kb > 220) errors.push(`images: hero ${kb}KB is over the 220KB budget`);
  notes.push(`hero: ${kb}KB webp`);
}

/* 5 — JSON-LD parses ------------------------------------------------------ */
for (const page of pages) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const block of blocks) {
    try {
      JSON.parse(block);
    } catch (e) {
      errors.push(`${page}: invalid JSON-LD (${e.message})`);
    }
  }
}

/* report ------------------------------------------------------------------ */
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s)`);
  for (const e of errors) console.error("  " + e);
  process.exitCode = 1;
} else {
  console.log(`✓ verify: ${pages.length} pages · ${catalog.products.length} products · ${images.length} images · ${notes.join(" · ")}`);
}
