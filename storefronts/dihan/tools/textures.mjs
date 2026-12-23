// art/*.webp (master artwork) → assets/tex/*.webp (what the 3D scene loads). Run after replacing any master:  node tools/textures.mjs
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jobs = {
  carpet: {q: 76}, silk: {q: 76}, rug: {q: 76}, kilim: {q: 76}, tableau: {q: 78, trim: 8},
  bronze: {q: 82, grey: true, trim: 6, lift: [.62, 104]}, tray: {q: 82, grey: true, box: [511 - 446, 506 - 446, 892, 892], lift: [.5, 122]}
};
for (const [name, j] of Object.entries(jobs)) {
  let s = sharp(path.join(root, 'art', `${name}.webp`)); const m = await s.metadata(), t = j.trim || 0;
  const [left, top, width, height] = j.box || [t, t, m.width - 2 * t, m.height - 2 * t];
  s = s.extract({left, top, width, height}); if (j.grey) s = s.greyscale().linear(...(j.lift || [.72, 76]));
  const o = await s.webp({quality: j.q, effort: 6}).toFile(path.join(root, 'assets/tex', `${name}.webp`)); console.log(name, o.width, o.height, Math.round(o.size / 1024) + 'KB');
}
