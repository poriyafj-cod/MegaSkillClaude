// Static build for Vercel: copy only the shippable files into dist/.
// No bundler, no transpiler — the site is already hand-written HTML/CSS/JS.
import {cp, mkdir, readdir, rm, stat} from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DIST = path.join(ROOT, "dist");
const FILES = [
  "index.html", "portfolio.html", "about.html", "contact.html",
  "shipping.html", "returns.html", "privacy.html", "terms.html", "404.html",
  "robots.txt", "sitemap.xml", "vercel.json",
];
const DIRS = ["assets"];

await rm(DIST, {recursive: true, force: true});
await mkdir(DIST, {recursive: true});
for (const file of FILES) await cp(path.join(ROOT, file), path.join(DIST, file));
for (const dir of DIRS) await cp(path.join(ROOT, dir), path.join(DIST, dir), {recursive: true});

const walk = async dir => (await readdir(dir)).flatMap(async name => {
  const full = path.join(dir, name);
  const info = await stat(full);
  return info.isDirectory() ? walk(full) : [full];
});
const all = (await Promise.all((await readdir(DIST)).map(async name => {
  const full = path.join(DIST, name);
  const info = await stat(full);
  return info.isDirectory() ? (await Promise.all(await walk(full))).flat() : [full];
}))).flat();

console.log(`dist/ ready · ${all.length} files`);
