// Textiles, framed works and the copper services, in real centimetres (1 unit = 10 cm).
// Their ornament comes from assets/tex/*.webp, so `load()` must resolve before a piece is built.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, NoColorSpace, PlaneGeometry, RepeatWrapping, SRGBColorSpace, SphereGeometry, TextureLoader
} from 'three';
import {brass, lathe, mesh, once, profile, ring, sample} from './models.js';
import * as T from './textures.js';

const PI = Math.PI, tex = new Map();
export const TEX = {carpet: 'carpet', silk: 'silk', rug: 'rug', kilim: 'kilim', tableau: 'tableau', bronze: 'bronze', nuts: 'tray', fruit: 'tray'};
/** Resolve every image the given piece types need. */
export const load = (types) => Promise.all([...new Set(types.map((t) => TEX[t]).filter(Boolean))].map((n) => {
  if (!tex.has(n)) tex.set(n, new TextureLoader().loadAsync(new URL(`assets/tex/${n}.webp`, document.baseURI).href).then((t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; tex.set(`${n}!`, t); return t; }));
  return tex.get(n);
}));
const got = (n) => tex.get(`${n}!`);

/* ───────── weave: a tiny repeating height tile. Knots for pile, ribs for flat-weave ───────── */
function weave(kind) {
  const c = document.createElement('canvas'), n = 64; c.width = c.height = n; const x = c.getContext('2d'), r = T.rng(kind === 'flat' ? 5 : 9);
  x.fillStyle = '#000'; x.fillRect(0, 0, n, n);
  const cw = 8, ch = kind === 'flat' ? 4 : 8;
  for (let j = 0; j < n / ch; j++) for (let i = 0; i < n / cw; i++) {
    const v = Math.round(150 + r() * 105), g = x.createRadialGradient((i + .5) * cw, (j + .5) * ch, 0, (i + .5) * cw, (j + .5) * ch, cw * .62);
    g.addColorStop(0, `rgb(${v},${v},${v})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(i * cw, j * ch, cw, ch);
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.anisotropy = 8; return t;
}
function strands() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d'), r = T.rng(3); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 64);
  for (let i = 0; i < 128; i++) { const a = i * 8 + 4, d = (r() - .5) * 9, e = 50 + r() * 14, v = 200 + r() * 55; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 3.6 + r(); x.lineCap = 'round'; x.beginPath(); x.moveTo(a, -4); x.bezierCurveTo(a, 20, a + d, 30, a + d, e); x.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = RepeatWrapping; t.colorSpace = NoColorSpace; t.anisotropy = 8; return t;
}

/* ───────── cloth that follows a path: hung, unrolled on the floor, or draped over a bench ───────── */

/** Hangs from y = V + r, turns through a quarter circle of radius r and runs out along the floor. */
export const cascade = (V, r) => (s) => {
  const q = s - V, arc = PI / 2 * r;
  if (q <= 0) return [r - q, 0];
  if (q < arc) { const a = q / r; return [r - r * Math.sin(a), r - r * Math.cos(a)]; }
  return [0, r + q - arc];
};
/** Any polyline [[y,z]…] with its corners already rounded, walked by arc length. */
export function along(pts) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return (s) => { let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map((a) => pts[i - 1][a] + (pts[i][a] - pts[i - 1][a]) * k); };
}

function sheet(nx, ny) {
  const g = new BufferGeometry(), n = (nx + 1) * (ny + 1), uv = new Float32Array(n * 2), idx = [];
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3), 3));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; uv[k * 2] = i / nx; uv[k * 2 + 1] = 1 - j / ny; if (i < nx && j < ny) idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx); g.userData = {nx, ny}; return g;
}

export function cloth({w, h, image, kind = 'pile', fringe = 0, wave = .012, th = .09, warp = '#d8c9a4'}) {
  const g = new Group(), map = got(image), bump = once(`weave-${kind}`, () => weave(kind)).clone(); bump.repeat.set(w * 2.6, h * 2.6); bump.needsUpdate = true;
  const silk = kind === 'silk';
  const face = new MeshPhysicalMaterial({map, color: silk ? '#dcd6cb' : '#ffffff', bumpMap: bump, bumpScale: silk ? .5 : 1.1, roughness: silk ? .56 : .92, sheen: silk ? 1 : .55, sheenRoughness: silk ? .28 : .6, sheenColor: silk ? '#fff0cf' : '#8a6a55'});
  // The reverse carries the same drawing, paler and matt: how a buyer recognises hand knotting.
  const back = new MeshStandardMaterial({map, bumpMap: bump, bumpScale: 1.6, roughness: 1, color: '#c9beb0'});
  const F = sheet(40, 96), B = sheet(40, 96); { const u = B.index.array; for (let i = 0; i < u.length; i += 3) [u[i + 1], u[i + 2]] = [u[i + 2], u[i + 1]]; }
  const sideM = new MeshStandardMaterial({color: kind === 'flat' ? '#5a1f16' : silk ? '#b79a5c' : '#2a1613', roughness: 1});
  const sides = [-1, 1].map((x) => ({x, g: sheet(1, 96)}));
  const front = mesh(F, face); g.add(front, mesh(B, back)); sides.forEach((s) => { sideM.side = 2; g.add(mesh(s.g, sideM)); });
  const fr = [], fm = fringe ? new MeshStandardMaterial({color: warp, roughness: 1, alphaMap: once('strands', strands).clone(), alphaTest: .28, side: 2}) : null;
  if (fm) { fm.alphaMap.repeat.set(Math.max(1, Math.round(w / 7)), 1); fm.alphaMap.needsUpdate = true; for (const top of [true, false]) { const s = sheet(40, 6); const m = mesh(s, fm); fr.push({s, top, m}); g.add(m); } }
  const rough = (u, s) => wave * w * (Math.sin(u * 7.4 + 1.1 + s * .06) * .8 + Math.sin(u * 13.1 - s * .11) * .3);
  function put(geo, path, s0, s1, off, flipV, xAt, calm) {
    const {nx, ny} = geo.userData, P = geo.attributes.position.array, U = geo.attributes.uv.array; void flipV;
    for (let j = 0; j <= ny; j++) {
      const s = s0 + (s1 - s0) * j / ny, [y, z] = path(s), [y2, z2] = path(s + .02), l = Math.hypot(y2 - y, z2 - z) || 1, ny1 = (z2 - z) / l, nz1 = -(y2 - y) / l;
      for (let i = 0; i <= nx; i++) {
        const k = (j * (nx + 1) + i) * 3, u = i / nx, a = calm(s), o = off + rough(xAt == null ? u : (xAt + 1) / 2, s) * a + (a ? wave * w * a : 0);
        P[k] = xAt == null ? (u - .5) * w : xAt * w / 2; const q = xAt == null ? o : o - off + (i ? th : 0); P[k + 1] = y + ny1 * q; P[k + 2] = z + nz1 * q;
      }
    }
    void U; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  }
  /** calm(s) → 0 where the cloth lies on something, 1 where it hangs free. */
  g.userData.drape = (path, calm = () => 1, top = true) => {
    put(F, path, 0, h, th, 0, null, calm); put(B, path, 0, h, 0, 0, null, calm); sides.forEach((s) => put(s.g, path, 0, h, 0, 0, s.x, calm));
    fr.forEach((f) => { f.m.visible = !f.top || top; f.top ? put(f.s, path, 0, -fringe, th * .5, 0, null, calm) : put(f.s, path, h, h + fringe, th * .5, 0, null, calm); });
  };
  // strand roots sit at v = 1 (canvas top) on both ends, so nothing needs flipping
  return g;
}

/** A rug on a brass rod that can be let down on the floor: userData.open(0 → 1). */
function hung(o) {
  const g = new Group(), c = cloth(o), r = o.h * .06, rod = mesh(new CylinderGeometry(o.h * .009, o.h * .009, o.w * 1.12, 20), brass()); rod.rotation.z = PI / 2;
  const ends = [-1, 1].map((x) => mesh(new SphereGeometry(o.h * .017, 20, 14), brass(), x * o.w * .56)); const bar = new Group(); bar.add(rod, ...ends); g.add(c, bar);
  let last = -1;
  g.userData.open = (k) => {
    if (Math.abs(k - last) < .0008) return; last = k; const V = o.h + (-PI / 2 * r - (o.fringe || 0) - o.h) * k, run = Math.max(0, o.h - V);
    c.userData.drape(cascade(V, r), (s) => Math.max(0, Math.min(1, (V - s) / (o.h * .3) + (1 - Math.min(1, run / (o.h * .2))))), k > .93);
    c.position.z = bar.position.z = -run / 2 * .92; bar.position.y = r + V + o.h * .004; bar.visible = k < .93;
  };
  g.userData.cloth = c; g.userData.retint = () => {}; g.userData.open(0); return g;
}

/* ───────── frames: one moulding swept round four mitred corners ───────── */
function moulding(w, h, prof, mat) {
  const pos = [], uv = [], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let e = 0; e < 4; e++) { const a = C[e], b = C[(e + 1) % 4];
    for (let i = 0; i < prof.length - 1; i++) { const [d0, z0] = prof[i], [d1, z1] = prof[i + 1], P = (c, d, z) => [c[0] * (w / 2 + d), c[1] * (h / 2 + d), z], q = [P(a, d0, z0), P(a, d1, z1), P(b, d1, z1), P(b, d0, z0)];
      for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); uv.push(0, 0); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return mesh(g, mat);
}
const MOULD = [[-.02, .02], [-.02, .1], [.06, .14], [.1, .13], [.13, .2], [.2, .27], [.3, .3], [.42, .29], [.5, .24], [.55, .24], [.58, .33], [.64, .37], [.7, .34], [.72, .26], [.72, -.08]];

function framed(w, h, art, mat, k = 1) {
  const g = new Group(), D = MOULD[MOULD.length - 1][0] * k, body = new Group(); body.add(moulding(w, h, MOULD.map(([d, z]) => [d * k, z * k]), mat), art);
  const board = mesh(new BoxGeometry(w + D * 1.7, h + D * 1.7, .06), new MeshStandardMaterial({color: '#3a2417', roughness: .85}), 0, 0, -.06); body.add(board);
  body.position.y = h / 2 + D; g.add(body); g.userData.body = body; g.userData.size = [w + 2 * D, h + 2 * D]; return g;
}
/** The strut that lets a framed work stand on a table in the viewer. */
function strut(g, h) { const s = mesh(new BoxGeometry(.5, h * .74, .05), new MeshStandardMaterial({color: '#3a2417', roughness: .85}), 0, h * .335, -h * .135); s.rotation.x = .3; g.add(s); g.userData.strut = s; g.userData.body.rotation.x = -.035; return g; }

export function tableau(tint) {
  const w = 6, h = 8, bump = once('weave-pile', () => weave('pile')).clone(); bump.repeat.set(w * 4.4, h * 4.4); bump.needsUpdate = true;
  const art = new Mesh(new PlaneGeometry(w, h), new MeshPhysicalMaterial({map: got('tableau'), bumpMap: bump, bumpScale: .7, roughness: .82, sheen: .6, sheenRoughness: .4, sheenColor: '#c9b48a'})); art.receiveShadow = true; art.position.z = .04;
  const look = {'#c79a4b': [.92, .42], '#6b3f22': [0, .42], '#1d1a18': [0, .3]}, m = new MeshStandardMaterial(), set = (t) => { m.color.set(t); [m.metalness, m.roughness] = look[t] || [0, .5]; }; set(tint);
  const g = strut(framed(w, h, art, m, 1.15), h); g.userData.retint = set; return g;
}

export function bronze(tint) {
  const w = 5, h = 6.7, t = got('bronze'), height = once('bronze-h', () => { const c = t.clone(); c.colorSpace = NoColorSpace; c.needsUpdate = true; return c; });
  const m = new MeshStandardMaterial({color: tint, map: t, bumpMap: height, bumpScale: 7, displacementMap: height, displacementScale: .34, displacementBias: -.14, metalness: 1, roughness: .34});
  const art = new Mesh(new PlaneGeometry(w, h, 190, 254), m); art.castShadow = art.receiveShadow = true; art.position.z = -.02;
  const g = strut(framed(w, h, art, new MeshStandardMaterial({color: '#23150d', roughness: .38}), .8), h); g.userData.retint = (c) => m.color.set(c); return g;
}

/* ───────── copper services ───────── */
function metal(tint) {
  const list = []; return {list, plain(rough = .24) { const m = new MeshStandardMaterial({color: tint, metalness: 1, roughness: rough}); list.push(m); return m; }, retint(t) { list.forEach((m) => m.color.set(t)); }};
}
/** Engraved disc: the drawing is laid on flat, so UVs are planar. */
function disc(r, y, m) {
  const g = lathe(profile([{pts: sample([[r, 0], [r * .6, 0], [0, 0]], 16), v: [0, 1]}]), 96), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, .5 + P.getX(i) / r / 2, .5 - P.getZ(i) / r / 2); const o = mesh(g, m); o.position.y = y; return o;
}
const engraved = (M) => { const t = got('tray'), hgt = once('tray-h', () => { const c = t.clone(); c.colorSpace = NoColorSpace; c.needsUpdate = true; return c; }); const m = M.plain(.3); m.map = t; m.bumpMap = hgt; m.bumpScale = 1.8; return m; };
function tray(M, r) {
  const g = new Group(), rim = lathe(profile([{pts: sample([[0, .02], [r * .86, .02], [r * .94, .09], [r, .2], [r * 1.03, .24]], 40), v: [0, 1]}, {pts: sample([[r * 1.03, .24], [r * .99, .25], [r * .92, .13], [r * .85, .07]], 24), v: [1, 1]}]), 128);
  const lip = ring(r * 1.022, .245, .022); lip.material = M.plain(.2); g.add(mesh(rim, M.plain(.3)), disc(r * .86, .075, engraved(M)), lip); return g;
}
/** Footed bowl; the engraved body reuses the ghalamzani texture of the copper bowl. */
function footed(M, tex, r, foot, deep) {
  const g = new Group(), f = foot, stem = lathe(profile([{pts: sample([[r * .56, 0], [r * .57, .03 * r], [r * .5, .08 * r], [r * .22, f * .42], [r * .12, f * .62], [r * .17, f * .72], [r * .12, f * .84], [r * .26, f + .04 * r]], 56), v: [0, 1]}]), 80);
  const p = sample([[r * .1, f], [r * .4, f + deep * .1], [r * .8, f + deep * .45], [r * .97, f + deep * .85], [r * 1.02, f + deep]], 48), q = sample([[r * 1.02, f + deep], [r, f + deep * 1.02], [r * .95, f + deep * .86], [r * .76, f + deep * .5], [r * .38, f + deep * .19], [0, f + deep * .14]], 44);
  const b = new MeshStandardMaterial({...tex, metalness: 1, roughness: 1, bumpScale: 1.4}); const lip = ring(r * 1.01, f + deep * 1.01, r * .02), knop = ring(r * .165, f * .72, r * .035); lip.material = knop.material = M.plain(.2);
  g.add(mesh(stem, M.plain(.26)), mesh(lathe(profile([{pts: p, v: [.003, .5]}, {pts: q, v: [.5, 1]}])), b), lip, knop); g.userData.b = b; return g;
}
function lid(M, tex, r, y) {
  const g = new Group(), b = new MeshStandardMaterial({...tex, metalness: 1, roughness: 1, bumpScale: 1.4});
  const dome = lathe(profile([{pts: sample([[r * 1.04, 0], [r * 1.02, r * .1], [r * .86, r * .36], [r * .55, r * .6], [r * .24, r * .74], [r * .12, r * .8]], 48), v: [.06, .5]}]), 96);
  const fin = lathe(profile([{pts: sample([[r * .13, r * .79], [r * .07, r * .87], [r * .16, r * .98], [r * .13, r * 1.1], [r * .04, r * 1.18], [0, r * 1.26]], 36), v: [0, 1]}]), 48), band = ring(r * 1.035, .01, r * .025); band.material = M.plain(.2);
  g.add(mesh(dome, b), mesh(fin, M.plain(.2)), band); g.position.y = y; g.userData.b = b; return g;
}
const bowlTex = (t, res) => once(`bowl${t}${res}`, () => T.copper(t, res, res / 2));

export function nuts(tint, res) {
  const g = new Group(), M = metal(tint), R = Math.min(1024, res), tx = bowlTex(tint, R), all = [];
  g.add(tray(M, 2.1)); const c = footed(M, tx, .66, .62, .5), l = lid(M, tx, .66, 1.135); all.push(c, l); const mid = new Group(); mid.add(c, l); mid.position.y = .08; g.add(mid);
  for (let i = 0; i < 5; i++) { const a = PI / 2 + i * PI * 2 / 5 + PI / 5, b = footed(M, tx, .46, .3, .34); b.position.set(Math.cos(a) * 1.3, .08, Math.sin(a) * 1.3); b.rotation.y = i; g.add(b); all.push(b); }
  g.userData.retint = (t) => { M.retint(t); all.forEach((o) => Object.assign(o.userData.b, bowlTex(t, R))); };
  g.userData.open = (k) => { const e = k * k * (3 - 2 * k); l.position.y = 1.135 + Math.sin(Math.min(1, e * 1.4) * PI / 2) * .75; l.position.x = 0; l.rotation.z = 0; };
  return g;
}
export function fruit(tint, res) {
  const g = new Group(), M = metal(tint), R = Math.min(1024, res), tx = bowlTex(tint, R), big = footed(M, tx, 1.5, .95, .82); big.position.z = -.55; g.add(big);
  const eng = engraved(M), side = M.plain(.28), dish = () => { const p = new Group(); const s = lathe(profile([{pts: sample([[0, 0], [.52, 0], [.6, .03], [.8, .11], [.86, .13]], 28), v: [0, 1]}, {pts: sample([[.86, .13], [.84, .14], [.7, .075], [.62, .045]], 18), v: [1, 1]}]), 96); const e = ring(.853, .133, .013); e.material = side; p.add(mesh(s, side), disc(.64, .05, eng), e); return p; };
  for (const x of [-1, 1]) for (let i = 0; i < 3; i++) { const d = dish(); d.position.set(x * 1.12, i * .085, 1.22); d.rotation.y = x * i * .4; g.add(d); }
  g.userData.retint = (t) => { M.retint(t); Object.assign(big.userData.b, bowlTex(t, R)); }; return g;
}

export function carpet() { return hung({w: 20, h: 30, image: 'carpet', fringe: .9, wave: .007, th: .13}); }
export function silk() { return hung({w: 8, h: 12, image: 'silk', kind: 'silk', fringe: .55, wave: .016, th: .05, warp: '#e9d9ae'}); }
export function rug() { return hung({w: 10, h: 15, image: 'rug', fringe: .7, wave: .01, th: .11, warp: '#c9b58c'}); }
export function kilim() { return hung({w: 12, h: 18, image: 'kilim', kind: 'flat', fringe: .9, wave: .014, th: .05, warp: '#d9c8a0'}); }
