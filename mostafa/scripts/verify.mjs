// Local verification for the MOSTAFA portfolio: DOM contracts + storefront audit.
//   node scripts/verify.mjs
import {readFileSync, existsSync, readdirSync, statSync} from "node:fs";
import path from "node:path";
import {JSDOM} from "jsdom";
import {auditSite} from "../../storefronts/scripts/storefront-check.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PAGES = ["index.html", "portfolio.html", "about.html", "contact.html", "shipping.html", "returns.html", "privacy.html", "terms.html", "404.html"];
const read = file => readFileSync(path.join(ROOT, file), "utf8");

let failures = 0;
const pass = msg => console.log(`  ✓ ${msg}`);
const fail = msg => { failures++; console.log(`  ✗ ${msg}`); };
const check = (cond, msg) => (cond ? pass(msg) : fail(msg));

console.log("\n== DOM & content contracts");
for (const page of PAGES) {
  if (!existsSync(path.join(ROOT, page))) { fail(`${page}: missing`); continue; }
  const dom = new JSDOM(read(page), {url: `https://mostafa-model.vercel.app/${page}`});
  const doc = dom.window.document;
  const h1 = doc.querySelectorAll("h1");
  const imgs = [...doc.querySelectorAll("img")];
  const localLinks = [...doc.querySelectorAll('a[href^="/"]')].map(a => a.getAttribute("href"));
  const deadLinks = localLinks.filter(href => {
    const clean = href.split("#")[0].split("?")[0];
    if (clean === "/" || clean === "") return false;
    const target = clean.replace(/^\//, "");
    return !existsSync(path.join(ROOT, target)) && !existsSync(path.join(ROOT, `${target}.html`));
  });
  const missingAssets = imgs.map(img => img.getAttribute("src")).filter(src => src?.startsWith("/") && !existsSync(path.join(ROOT, src.slice(1))));
  const noAlt = imgs.filter(img => img.getAttribute("alt") === null).length;
  const desc = doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  const ok = h1.length === 1 && !deadLinks.length && !missingAssets.length && !noAlt && desc.length >= 50;
  (ok ? pass : fail)(`${page}: h1=${h1.length} · deadLinks=${deadLinks.length} · missingAssets=${missingAssets.length} · noAlt=${noAlt} · desc=${desc.length}`);
  if (deadLinks.length) console.log(`      dead: ${deadLinks.join(", ")}`);
  if (missingAssets.length) console.log(`      missing: ${missingAssets.join(", ")}`);
}

console.log("\n== 3D & motion guardrails");
const home = read("index.html");
const js = read("assets/js/site.js") + read("assets/js/3d.js");
const css = ["tokens.css", "base.css", "site.css"].map(f => read(`assets/css/${f}`)).join("\n");
check(!/three(\.min)?\.js|three@0\.\d/i.test(home), "no heavy three.js dependency (hand-rolled WebGL, ~0 KB extra)");
check(/prefers-reduced-motion/.test(js) && /prefers-reduced-motion/.test(css), "reduced-motion honoured in JS and CSS");
check(/IntersectionObserver/.test(js), "WebGL stage pauses off-screen (IntersectionObserver)");
check(/saveData/.test(js), "saveData aborts the 3D stage");
check(/<img[\s\S]*mostafa-hero\.webp/.test(home) && /fetchpriority="high"/.test(home), "hero photo present as static fallback (first paint without JS)");
check(/data-coverflow/.test(home) && /cf-fallback/.test(home), "coverflow ships a no-JS fallback grid");
check(/aria-live/.test(read("contact.html")), "form status is announced (aria-live)");

console.log("\n== Weights");
const walk = dir => readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
  const full = path.join(dir, entry.name);
  if (entry.name === "node_modules") return [];
  return entry.isDirectory() ? walk(full) : [full];
});
const files = walk(ROOT);
const jsBytes = files.filter(f => f.endsWith(".js")).reduce((sum, f) => sum + statSync(f).size, 0);
const cssBytes = files.filter(f => f.endsWith(".css")).reduce((sum, f) => sum + statSync(f).size, 0);
const imgHeaviest = files.filter(f => /\.(webp|jpe?g|png)$/i.test(f)).reduce((max, f) => Math.max(max, statSync(f).size), 0);
check(jsBytes < 120 * 1024, `JS total ${(jsBytes / 1024).toFixed(1)}KB (< 120KB 3D budget)`);
check(cssBytes < 90 * 1024, `CSS total ${(cssBytes / 1024).toFixed(1)}KB`);
check(imgHeaviest < 400 * 1024, `heaviest image ${(imgHeaviest / 1024).toFixed(0)}KB (< 400KB)`);

console.log("\n== Design-system static audit (storefronts/scripts/storefront-check.mjs)");
const report = auditSite(ROOT, {brand: "MOSTAFA", kind: "app"});
for (const error of report.errors) fail(error);
for (const warning of report.warnings) console.log(`  ! ${warning}`);
if (!report.errors.length) pass(`0 errors · ${report.warnings.length} warnings`);

console.log(`\n${failures ? `FAILED (${failures})` : "ALL CHECKS PASSED"}\n`);
process.exitCode = failures ? 1 : 0;
