#!/usr/bin/env node
// Builds the 10 static HTML entries of the ARA storefront (source of truth: scripts/pages/*).
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { page } from './lib/layout.mjs';
import { homeMeta } from './pages/home.mjs';
import { shopMeta } from './pages/shop.mjs';
import { productMeta } from './pages/product.mjs';
import { aboutMeta } from './pages/about.mjs';
import { contactMeta } from './pages/contact.mjs';
import { shipping, returns, privacy, terms, notFound } from './pages/policies.mjs';

const PAGES = [
  homeMeta,
  shopMeta,
  productMeta(),
  aboutMeta,
  contactMeta,
  shipping,
  returns,
  privacy,
  terms,
  notFound,
];

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let count = 0;
for (const meta of PAGES) {
  const html = page(meta);
  writeFileSync(path.join(ROOT, meta.file), html);
  count += 1;
}
console.log(`pages: ${count} html written (${PAGES.map((p) => p.file).join(', ')})`);
