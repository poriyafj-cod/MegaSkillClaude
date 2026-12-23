// The table pieces, modelled in real proportions: 1 scene unit = 10 cm.
// Every number below is derived from the dimensions printed in the product sheet.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PointLight, SphereGeometry, SplineCurve, TorusGeometry, TubeGeometry,
  CylinderGeometry, Vector2, Vector3
} from 'three';
import {bronze, carpet, fruit, kilim, nuts, rug, silk, tableau} from './hangings.js';
import * as T from './textures.js';

const cache = new Map();
export const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

export const brass = () => once('brass', () => new MeshStandardMaterial({color: '#d9ab52', metalness: 1, roughness: .27}));

/* ───────── lathe with exact normals, arc-length UVs and morphable profiles ───────── */

export function sample(points, n) {
  const curve = new SplineCurve(points.map(([x, y]) => new Vector2(x, y)));
  curve.arcLengthDivisions = 400;
  return curve.getSpacedPoints(n).map((p) => [Math.max(0, p.x), p.y]);
}

/** parts: [{pts:[[r,y]…], v:[from,to]}] — consecutive runs of one profile. */
export function profile(parts) {
  const out = [];
  parts.forEach(({pts, v}, k) => pts.forEach(([r, y], i) => {
    if (k && !i) return;
    out.push([r, y, v[0] + (v[1] - v[0]) * i / (pts.length - 1)]);
  }));
  return out;
}

export function lathe(prof, segs = 112) {
  const n = prof.length, g = new BufferGeometry();
  const count = n * (segs + 1);
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2), idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j <= segs; j++) {
    const k = i * (segs + 1) + j;
    uv[k * 2] = j / segs; uv[k * 2 + 1] = prof[i][2];
    if (i < n - 1 && j < segs) { const a = k, b = k + 1, c = k + segs + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.userData.segs = segs;
  shape(g, prof);
  return g;
}

/** Re-write positions and analytic normals; `wobble(θ,y)` lets a raw lump stay hand-made. */
export function shape(g, prof, wobble) {
  const {segs} = g.userData, n = prof.length, P = g.attributes.position.array, N = g.attributes.normal.array;
  for (let i = 0; i < n; i++) {
    const [r, y] = prof[i], a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
    let tr = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tr, ty) || 1; tr /= l; ty /= l;
    for (let j = 0; j <= segs; j++) {
      const th = j / segs * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), k = (i * (segs + 1) + j) * 3;
      const rr = wobble ? r * wobble(th, y) : r;
      P[k] = rr * c; P[k + 1] = y; P[k + 2] = -rr * s;
      N[k] = ty * c; N[k + 1] = -tr; N[k + 2] = -ty * s;
    }
  }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  g.computeBoundingSphere();
}

export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const ring = (r, y, t = .022) => { const o = mesh(new TorusGeometry(r, t, 12, 96), brass(), 0, y); o.rotation.x = Math.PI / 2; return o; };
const ceramic = (tex, bump = 1.2) => new MeshStandardMaterial({...tex, bumpScale: bump, metalness: 1, roughness: 1});

/* ───────── profiles ───────── */

export const VASE = {
  base: [[0, 0], [.42, 0]],
  outer: [[.42, 0], [.48, .035], [.49, .1], [.57, .32], [.85, .92], [1.06, 1.55], [1.1, 2], [1.01, 2.42], [.76, 2.8], [.5, 3.06], [.405, 3.28], [.43, 3.5], [.55, 3.7], [.66, 3.79]],
  inner: [[.66, 3.79], [.62, 3.79], [.5, 3.62], [.36, 3.36], [.36, 3.16], [.5, 2.9], [.3, 2.5], [0, 2.4]]
};
export const vaseProfile = (n = 90) => profile([
  {pts: sample(VASE.base, 2), v: [0, .004]}, {pts: sample(VASE.outer, n), v: [.004, .985]}, {pts: sample(VASE.inner, 26), v: [.985, .99]}]);

/* ───────── pieces: build(tint, res) → Group with userData {retint, spots, open?} ───────── */

function vase(tint, res) {
  const g = new Group(), m = ceramic(once(`vase${tint}${res}`, () => T.vaseGlaze(tint, res, res / 2)));
  g.add(mesh(lathe(vaseProfile()), m), ring(.655, 3.79, .024));
  g.userData.retint = (t) => Object.assign(m, once(`vase${t}${res}`, () => T.vaseGlaze(t, res, res / 2)));
  return g;
}

function ewer(tint, res) {
  const g = new Group(), make = (t) => once(`ewer${t}${res}`, () => T.ewerGlaze(t, res, res / 2)), m = ceramic(make(tint));
  const outer = [[.38, 0], [.45, .03], [.45, .1], [.36, .2], [.42, .3], [.66, .66], [.74, 1.05], [.66, 1.45], [.44, 1.9], [.26, 2.35], [.195, 2.8], [.19, 3.25], [.24, 3.5], [.34, 3.66]];
  const inner = [[.34, 3.66], [.31, 3.66], [.2, 3.5], [.15, 3.2], [0, 3.1]];
  g.add(mesh(lathe(profile([{pts: sample([[0, 0], [.38, 0]], 2), v: [0, .004]}, {pts: sample(outer, 90), v: [.004, .985]}, {pts: sample(inner, 14), v: [.985, .99]}])), m));
  // stopper
  const plain = new MeshStandardMaterial({color: tint, roughness: .2});
  const cap = lathe(profile([{pts: sample([[.3, 3.66], [.29, 3.72], [.2, 3.84], [.08, 3.92], [.055, 3.97], [.1, 4.04], [.1, 4.12], [.03, 4.19], [0, 4.2]], 40), v: [0, 1]}]), 64);
  g.add(mesh(cap, plain), ring(.335, 3.665, .02), ring(.2, 2.86, .016), ring(.45, .1, .014));
  // slender bow handle, slightly thicker where it is luted to the body
  const curve = new CatmullRomCurve3([[.17, 3.34], [.5, 3.5], [.86, 3.3], [1.02, 2.7], [.96, 2.05], [.76, 1.62], [.6, 1.52]].map(([x, y]) => new Vector3(x, y, 0)));
  g.add(mesh(new TubeGeometry(curve, 72, .052, 14), plain));
  for (const [x, y] of [[.93, 3.17], [1, 2.35]]) { const b = mesh(new SphereGeometry(.07, 20, 14), brass(), x, y); g.add(b); }
  g.userData.retint = (t) => { Object.assign(m, make(t)); plain.color.set(t); };
  return g;
}

function bowl(tint, res) {
  const g = new Group(), make = (t) => once(`bowl${t}${res}`, () => T.copper(t, res, res / 2)), m = ceramic(make(tint), 2.2);
  const p = sample([[.5, 0], [.55, .02], [.52, .13], [.6, .17], [1.02, .37], [1.28, .74], [1.385, 1.18]], 60);
  const q = sample([[1.385, 1.18], [1.36, 1.195], [1.33, 1.17], [1.23, .76], [.98, .43], [.55, .24], [0, .2]], 56);
  g.add(mesh(lathe(profile([{pts: sample([[0, .04], [.5, 0]], 2), v: [0, .003]}, {pts: p, v: [.003, .5]}, {pts: q, v: [.5, 1]}])), m));
  const lip = ring(1.372, 1.185, .026); lip.material = new MeshStandardMaterial({color: tint, metalness: 1, roughness: .22}); g.add(lip);
  g.userData.retint = (t) => { Object.assign(m, make(t)); lip.material.color.set(t); };
  return g;
}

function lamp(tint, res) {
  const g = new Group(), half = res / 2, make = (t) => once(`lamp${t}${res}`, () => T.lampGlaze(t, half, half / 2)), m = ceramic(make(tint), .9);
  g.add(mesh(lathe(profile([{pts: sample([[0, 0], [.6, 0]], 2), v: [0, .004]},
    {pts: sample([[.6, 0], [.66, .04], [.64, .12], [.44, .26], [.42, .4], [.56, .72], [.62, 1.02], [.54, 1.4], [.32, 1.8], [.24, 2.02], [.36, 2.16]], 70), v: [.004, .99]}])), m));
  const alpha = once(`pierced${res}`, () => T.pierced(res, half));
  const shell = [[.36, 2.16], [.6, 2.2], [1.02, 2.46], [1.27, 2.9], [1.3, 3.28], [1.16, 3.76], [.82, 4.2], [.45, 4.46], [.26, 4.55]];
  const outer = new MeshStandardMaterial({color: tint, roughness: .38, alphaMap: alpha, alphaTest: .5, side: DoubleSide, emissive: '#ff9a3d', emissiveIntensity: .05});
  const inner = new MeshStandardMaterial({color: '#ffb765', roughness: .8, alphaMap: alpha, alphaTest: .5, side: DoubleSide, emissive: '#ff8a2a', emissiveIntensity: .5});
  const sg = lathe(profile([{pts: sample(shell, 60), v: [0, 1]}]));
  g.add(mesh(sg, outer));
  const s2 = mesh(lathe(profile([{pts: sample(shell.map(([r, y]) => [r * .955, 3.35 + (y - 3.35) * .97]), 60), v: [0, 1]}])), inner); s2.castShadow = false; g.add(s2);
  const bulb = mesh(new SphereGeometry(.62, 28, 20), new MeshBasicMaterial({color: '#ffd796'}), 0, 3.3); bulb.material.color.multiplyScalar(1.9); bulb.castShadow = bulb.receiveShadow = false; bulb.scale.y = 1.25; g.add(bulb);
  const light = new PointLight('#ffb35c', 3.2, 9, 1.7); light.position.y = 3.3; g.add(light);
  g.add(ring(.375, 2.17, .032), ring(.27, 4.55, .028));
  const fin = lathe(profile([{pts: sample([[.26, 4.55], [.2, 4.62], [.06, 4.67], [.08, 4.73], [0, 4.8]], 24), v: [0, 1]}]), 48); g.add(mesh(fin, brass()));
  g.userData.retint = (t) => { Object.assign(m, make(t)); outer.color.set(t); };
  return g;
}

function plate(tint, res) {
  const g = new Group(), dish = new Group();
  const tex = once(`plate${res}`, () => T.khatamPlate(res)), m = new MeshStandardMaterial({...tex, color: tint, metalness: 1, roughness: 1});
  const top = lathe(profile([{pts: sample([[1.49, .17], [1.25, .06], [.95, 0], [.5, -.012], [0, -.012]], 40), v: [0, 1]}]), 128);
  const P = top.attributes.position, U = top.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, .5 + P.getX(i) / 2.98, .5 - P.getZ(i) / 2.98);
  const under = new MeshStandardMaterial({color: '#4a2814', roughness: .5});
  dish.add(mesh(top, m), mesh(lathe(profile([{pts: sample([[0, -.11], [.7, -.11], [1.2, -.03], [1.49, .12], [1.49, .17]], 30), v: [0, 1]}]), 128), under), ring(1.488, .165, .03));
  dish.rotation.x = Math.PI / 2 - .2; dish.position.set(0, 1.62, 0); g.add(dish);
  // brass easel
  for (const x of [-.62, .62]) {
    const c = new CatmullRomCurve3([[x, .2, .62], [x, .05, .5], [x, .03, .2], [x * .9, .03, -.35], [x * .8, .5, -.42], [x * .55, 1.5, -.42]].map((p) => new Vector3(...p)));
    g.add(mesh(new TubeGeometry(c, 40, .032, 10), brass()), mesh(new SphereGeometry(.05, 14, 10), brass(), x, .21, .62));
  }
  const bar = mesh(new CylinderGeometry(.026, .026, 1.02, 10), brass(), 0, .5, -.42); bar.rotation.z = Math.PI / 2; g.add(bar);
  g.userData.retint = (t) => m.color.set(t);
  return g;
}

function box(tint, res) {
  const g = new Group(), ppc = res >= 2048 ? 46 : 26;
  const face = (w, h, o) => new MeshStandardMaterial({...once(`kh${w}x${h}${ppc}`, () => T.khatamPanel(w, h, {ppc, ...o})), color: tint, metalness: 1, roughness: 1});
  const walnut = new MeshStandardMaterial({color: '#4a2814', roughness: .5}), velvet = new MeshStandardMaterial({color: '#0d4f48', roughness: 1});
  const front = face(28, 10.4), side = face(20, 10.4), lidF = face(28, 3.4), lidS = face(20, 3.4), lidT = face(28, 20, {medallion: true});
  const y0 = .16, h = 1.04, W = 2.8, D = 2, t = .1;
  // body: four walls and a velvet-lined well, so the lid can genuinely open
  const wall = (w, hh, d, mats, x, y, z) => g.add(mesh(new BoxGeometry(w, hh, d), mats, x, y, z));
  const lined = (axis, sign, m) => { const a = Array(6).fill(walnut); a[axis * 2 + (sign > 0 ? 0 : 1)] = m; a[axis * 2 + (sign > 0 ? 1 : 0)] = velvet; return a; };
  wall(W, h, t, lined(2, 1, front), 0, y0 + h / 2, D / 2 - t / 2); wall(W, h, t, lined(2, -1, front), 0, y0 + h / 2, -D / 2 + t / 2);
  wall(t, h, D - .002, lined(0, 1, side), W / 2 - t / 2, y0 + h / 2, 0); wall(t, h, D - .002, lined(0, -1, side), -W / 2 + t / 2, y0 + h / 2, 0);
  wall(W - .02, .08, D - .02, [walnut, walnut, velvet, walnut, walnut, walnut], 0, y0 + .04, 0);
  const lid = new Group(); lid.position.set(0, y0 + h + .012, -D / 2);
  const lw = (w, hh, d, m, x, y, z) => lid.add(mesh(new BoxGeometry(w, hh, d), m, x, y, z + D / 2));
  const lh = .34;
  lw(W, lh, t, lined(2, 1, lidF), 0, lh / 2, D / 2 - t / 2); lw(W, lh, t, lined(2, -1, lidF), 0, lh / 2, -D / 2 + t / 2);
  lw(t, lh, D - .002, lined(0, 1, lidS), W / 2 - t / 2, lh / 2, 0); lw(t, lh, D - .002, lined(0, -1, lidS), -W / 2 + t / 2, lh / 2, 0);
  lw(W, .05, D, [walnut, walnut, lidT, velvet, walnut, walnut], 0, lh + .025, 0);
  // brass: lock on the body, hasp on the lid, feet, corner lines
  lw(.26, .16, .05, brass(), 0, .06, D / 2 + .02);
  g.add(lid, mesh(new BoxGeometry(.34, .3, .04), brass(), 0, y0 + h - .2, D / 2 + .015));
  const key = mesh(new CylinderGeometry(.035, .035, .03, 16), new MeshStandardMaterial({color: '#2a1a0c', roughness: .7}), 0, y0 + h - .22, D / 2 + .035); key.rotation.x = Math.PI / 2; g.add(key);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(mesh(new SphereGeometry(.1, 18, 14), brass(), x * (W / 2 - .2), .1, z * (D / 2 - .2)));
  for (const x of [-.8, .8]) { const c = mesh(new CylinderGeometry(.045, .045, .34, 14), brass(), x, y0 + h, -D / 2 - .02); c.rotation.z = Math.PI / 2; g.add(c); }
  g.userData.retint = (c) => [front, side, lidF, lidS, lidT].forEach((m) => m.color.set(c));
  g.userData.open = (k) => { lid.rotation.x = -k * 1.95; };
  return g;
}

const BUILD = {vase, ewer, bowl, lamp, plate, box, carpet, silk, rug, kilim, tableau, bronze, nuts, fruit};
export function piece(type, tint, res = 2048) { return BUILD[type](tint, res); }
