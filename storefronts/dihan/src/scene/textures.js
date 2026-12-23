// Procedural Persian ornament. Every motif is painted three times on three canvases
// (colour, roughness/metalness, height) so gold inlay really behaves like metal and
// carved lines really catch the light. No image files, no external assets.
import {CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace} from 'three';

const TAU = Math.PI * 2;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
/** Mix two hex colours; t = 0 → a, 1 → b. */
export function mix(a, b, t) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function texture(c, srgb) {
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  return t;
}

/** rough/metal → colour of the ORM canvas (G = roughness, B = metalness). */
const orm = (rough, metal) => `rgb(255,${Math.round(rough * 255)},${Math.round(metal * 255)})`;
const grey = (v) => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };

/**
 * Paint once per channel. `inks` maps an ink name to {c: colour, r: roughness, m: metalness, h: height}.
 * `paint(ctx, ink, channel)` receives a resolver, so a motif only ever speaks about ink names.
 */
export function layered(w, h, inks, paint) {
  const out = {};
  for (const channel of ['map', 'orm', 'bump']) {
    const c = canvas(w, h), ctx = c.getContext('2d');
    ctx.lineJoin = ctx.lineCap = 'round';
    const ink = (name) => {
      const i = inks[name];
      return channel === 'map' ? i.c : channel === 'orm' ? orm(i.r, i.m || 0) : grey(i.h);
    };
    paint(ctx, ink, channel);
    out[channel] = texture(c, channel === 'map');
  }
  return {map: out.map, roughnessMap: out.orm, metalnessMap: out.orm, bumpMap: out.bump};
}

/* ───────── motifs: all centred on the origin, sized in pixels ───────── */

function leaf(ctx, x, y, a, len, w) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * .2, -w, len * .72, -w * .72, len, 0);
  ctx.bezierCurveTo(len * .72, w * .3, len * .25, w * .62, 0, 0);
  ctx.fill(); ctx.restore();
}

/** اسلیمی — a tapering spiral stem carrying alternate leaves. dir = ±1. */
export function eslimi(ctx, s, dir, lw) {
  const at = (t) => {
    const r = s * (1 - .84 * t), a = -Math.PI / 2 + dir * t * TAU * 1.18;
    return [Math.cos(a) * r, Math.sin(a) * r + s * .04, a + dir * Math.PI / 2];
  };
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const [x, y] = at(i / 60); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  for (let i = 1; i < 8; i++) {
    const t = i / 8.2, [x, y, a] = at(t), k = 1 - t * .62;
    leaf(ctx, x, y, a + dir * (i % 2 ? -.75 : .75), s * .5 * k, s * .17 * k);
  }
  const [ex, ey] = at(1);
  ctx.beginPath(); ctx.arc(ex, ey, s * .12, 0, TAU); ctx.fill();
}

/** شاه‌عباسی — a fan palmette standing on its calyx, pointing up. */
export function palmette(ctx, s, n = 7) {
  for (let i = 0; i < n; i++) {
    const k = (i / (n - 1) - .5) * 2, a = -Math.PI / 2 + k * 1.28;
    const len = s * (1 - Math.abs(k) * .42);
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(s * .1, 0);
    ctx.quadraticCurveTo(len * .55, -s * .15, len, 0);
    ctx.quadraticCurveTo(len * .55, s * .15, s * .1, 0);
    ctx.fill(); ctx.restore();
  }
}

export function rosette(ctx, s, n = 8) {
  for (let i = 0; i < n; i++) {
    ctx.save(); ctx.rotate(i * TAU / n); ctx.beginPath();
    ctx.ellipse(0, -s * .6, s * .2, s * .4, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
}

/** Ogee lozenge — the pointed «لوزی» that Persian potters carve around a belly. */
export function ogee(ctx, w, h) {
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(w * .16, -h * .66, w * .84, -h * .52, w, 0);
  ctx.bezierCurveTo(w * .84, h * .52, w * .16, h * .66, 0, h);
  ctx.bezierCurveTo(-w * .16, h * .66, -w * .84, h * .52, -w, 0);
  ctx.bezierCurveTo(-w * .84, -h * .52, -w * .16, -h * .66, 0, -h);
  ctx.closePath();
}

export function star(ctx, r, r2, n, turn = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = turn + i * Math.PI / n - Math.PI / 2, d = i % 2 ? r2 : r;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
}

const at = (ctx, x, y, fn, sx = 1, sy = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); fn(); ctx.restore(); };
const around = (n, w, fn, off = 0) => { for (let i = -1; i <= n; i++) fn((i + .5 + off) * w / n, i); };

function rule(ctx, W, y, t) { ctx.fillRect(0, y - t / 2, W, t); }

function petals(ctx, W, y, h, n, ink, a, b) {
  const w = W / n;
  around(n, W, (x) => {
    ctx.fillStyle = ink(a);
    ctx.beginPath(); ctx.moveTo(x - w * .47, y);
    ctx.bezierCurveTo(x - w * .47, y - h * .6, x - w * .2, y - h * .8, x, y - h);
    ctx.bezierCurveTo(x + w * .2, y - h * .8, x + w * .47, y - h * .6, x + w * .47, y); ctx.fill();
    ctx.fillStyle = ink(b);
    ctx.beginPath(); ctx.moveTo(x - w * .2, y);
    ctx.quadraticCurveTo(x - w * .2, y - h * .45, x, y - h * .66);
    ctx.quadraticCurveTo(x + w * .2, y - h * .45, x + w * .2, y); ctx.fill();
  });
}

function speckle(ctx, W, H, seed, count, alpha, colours) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * r();
    ctx.fillStyle = colours[i % colours.length];
    const s = 1 + r() * 2.4;
    ctx.beginPath(); ctx.arc(r() * W, r() * H, s, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function pooling(ctx, W, H, seed, dark, light) {
  // Glaze is never one flat colour: it pools dark low on the body and breaks light on edges.
  const r = rng(seed);
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = r() * H, s = W * (.05 + r() * .12);
    for (const dx of [0, W, -W]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, s);
      g.addColorStop(0, i % 3 ? dark : light); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .13; ctx.fillStyle = g; ctx.fillRect(x + dx - s, y - s, s * 2, s * 2);
    }
  }
  ctx.globalAlpha = 1;
}

/* ───────── ceramics ───────── */

const GOLD = {c: '#e2b65a', r: .24, m: 1, h: .92};

function glazeInks(tint) {
  return {
    ground: {c: tint, r: .17, h: .72},
    deep: {c: mix(tint, '#04201f', .52), r: .3, h: .34},
    mid: {c: mix(tint, '#062b2b', .26), r: .22, h: .52},
    pale: {c: mix(tint, '#fff6df', .5), r: .2, h: .8},
    gold: GOLD
  };
}

/** The carved ornament of the turquoise vase; `carved` = same drawing on unglazed clay. */
function vaseOrnament(ctx, W, H, ink) {
  const lw = W / 1024;
  // belly: staggered ogee lattice
  const n = 9, w = W / n, top = H * .36, bot = H * .9, rows = 2, rh = (bot - top) / rows;
  for (let row = 0; row <= rows; row++) {
    const y = top + rh * row;
    around(n, W, (x) => at(ctx, x, y, () => {
      const a = w * .5, b = rh;
      ctx.fillStyle = ink('mid'); ogee(ctx, a * .9, b * .88); ctx.fill();
      ctx.strokeStyle = ink('deep'); ctx.lineWidth = 5 * lw; ogee(ctx, a, b); ctx.stroke();
      ctx.strokeStyle = ink('gold'); ctx.lineWidth = 2.6 * lw; ogee(ctx, a * .82, b * .8); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle = ink('pale');
      for (const d of [1, -1]) {
        at(ctx, 0, -b * .12 * 1, () => palmette(ctx, w * .27), 1, d);
        at(ctx, d * w * .2, 0, () => eslimi(ctx, w * .12, d, 2.2 * lw), 1, 1.15);
        at(ctx, d * w * .11, -b * .47, () => leaf(ctx, 0, 0, -Math.PI / 2 + d * .5, w * .16, w * .05));
        at(ctx, d * w * .11, b * .47, () => leaf(ctx, 0, 0, Math.PI / 2 - d * .5, w * .16, w * .05));
      }
      ctx.fillStyle = ink('deep'); star(ctx, w * .085, w * .045, 8); ctx.fill();
      ctx.fillStyle = ink('gold'); ctx.beginPath(); ctx.arc(0, 0, w * .03, 0, TAU); ctx.fill();
    }), row % 2 ? .5 : 0);
  }
  // clear the lattice above the shoulder and below the foot, then set the border bands
  ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H * .3); ctx.fillRect(0, H * .885, W, H * .12);
  petals(ctx, W, H * .985, H * .088, 26, ink, 'deep', 'pale');
  ctx.fillStyle = ink('gold'); rule(ctx, W, H * .888, 5 * lw);
  // shoulder: running scroll on a dark band
  ctx.fillStyle = ink('deep'); ctx.fillRect(0, H * .225, W, H * .085);
  const m = 22, mw = W / m;
  around(m, W, (x, i) => at(ctx, x, H * .267, () => {
    ctx.fillStyle = ctx.strokeStyle = ink('pale');
    eslimi(ctx, H * .03, i % 2 ? 1 : -1, 2 * lw);
  }, mw / (H * .085), i % 2 ? 1 : -1));
  ctx.fillStyle = ink('gold'); rule(ctx, W, H * .222, 5 * lw); rule(ctx, W, H * .313, 5 * lw);
  // neck: upright cypress leaves
  const k = 18, kw = W / k;
  around(k, W, (x) => {
    ctx.fillStyle = ink('mid'); at(ctx, x, H * .2, () => leaf(ctx, 0, 0, -Math.PI / 2, H * .12, kw * .3), 1.3);
    ctx.fillStyle = ink('pale'); at(ctx, x, H * .19, () => leaf(ctx, 0, 0, -Math.PI / 2, H * .07, kw * .13), 1.3);
    ctx.fillStyle = ink('gold'); ctx.beginPath(); ctx.arc(x + kw / 2, H * .1, 4 * lw, 0, TAU); ctx.fill();
  });
  ctx.fillStyle = ink('gold'); rule(ctx, W, H * .052, 5 * lw);
}

export function vaseGlaze(tint, W = 2048, H = 1024) {
  return layered(W, H, glazeInks(tint), (ctx, ink, ch) => {
    ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H);
    if (ch === 'map') pooling(ctx, W, H, 7, mix(tint, '#03211f', .7), mix(tint, '#ffffff', .4));
    vaseOrnament(ctx, W, H, ink);
    if (ch === 'map') speckle(ctx, W, H, 3, 900, .16, ['#052624', '#fff']);
  });
}

const CLAY = '#b98a63';
export function clay(carved, W = 1024, H = 512) {
  const inks = {
    ground: {c: CLAY, r: .86, h: .72}, mid: {c: mix(CLAY, '#4b2d18', .2), r: .92, h: .5},
    deep: {c: mix(CLAY, '#3a2212', .52), r: .95, h: .22}, pale: {c: mix(CLAY, '#f5dcbd', .35), r: .9, h: .86},
    gold: {c: mix(CLAY, '#3a2212', .6), r: .95, h: .2}
  };
  return layered(W, H, inks, (ctx, ink, ch) => {
    ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H);
    // throwing rings left by the fingers
    const r = rng(11);
    for (let y = 0; y < H; y += 3) {
      ctx.globalAlpha = .05 + r() * .1; ctx.fillStyle = ch === 'orm' ? ink('mid') : r() > .5 ? ink('deep') : ink('pale');
      ctx.fillRect(0, y, W, 1 + r() * 2);
    }
    ctx.globalAlpha = 1;
    if (carved) vaseOrnament(ctx, W, H, ink);
    if (ch === 'map') speckle(ctx, W, H, 5, 1600, .22, ['#5d3a20', '#e9cda9']);
  });
}

export function ewerGlaze(tint, W = 2048, H = 1024) {
  const inks = {...glazeInks(tint), pale: {c: mix(tint, '#fffaf0', .82), r: .2, h: .8}, sky: {c: mix(tint, '#4fc3bb', .72), r: .2, h: .8}};
  return layered(W, H, inks, (ctx, ink, ch) => {
    const lw = W / 1024;
    ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H);
    if (ch === 'map') pooling(ctx, W, H, 21, mix(tint, '#02061c', .7), mix(tint, '#ffffff', .35));
    // gold stars scattered on lapis
    const r = rng(9);
    ctx.fillStyle = ink('gold');
    for (let i = 0; i < 230; i++) at(ctx, r() * W, H * (.06 + r() * .8), () => { star(ctx, (3 + r() * 4) * lw, 1.6 * lw, 4); ctx.fill(); });
    // belly: five lobed medallions joined by scrolls
    const n = 6, w = W / n, y = H * .7;
    around(n, W, (x) => {
      at(ctx, x, y, () => {
        ctx.fillStyle = ink('deep'); ogee(ctx, w * .33, H * .165); ctx.fill();
        ctx.strokeStyle = ink('gold'); ctx.lineWidth = 3.4 * lw; ogee(ctx, w * .33, H * .165); ctx.stroke();
        ctx.lineWidth = 1.6 * lw; ogee(ctx, w * .28, H * .14); ctx.stroke();
        ctx.fillStyle = ink('pale');
        for (const d of [1, -1]) at(ctx, 0, 0, () => palmette(ctx, w * .19), 1, d);
        ctx.fillStyle = ink('sky'); rosette(ctx, w * .085, 8);
        ctx.fillStyle = ink('gold'); ctx.beginPath(); ctx.arc(0, 0, w * .022, 0, TAU); ctx.fill();
      });
      for (const d of [1, -1]) at(ctx, x + w * .5 + d * w * .085, y, () => {
        ctx.fillStyle = ctx.strokeStyle = ink('pale'); eslimi(ctx, w * .085, d, 2.4 * lw);
      }, 1, 1.35);
      at(ctx, x + w * .5, y - H * .13, () => { ctx.fillStyle = ink('sky'); palmette(ctx, w * .13, 5); });
      at(ctx, x + w * .5, y + H * .13, () => { ctx.fillStyle = ink('sky'); palmette(ctx, w * .1, 5); }, 1, -1);
    });
    // long tear-drop leaves climbing the shoulder and neck
    const k = 14, kw = W / k;
    around(k, W, (x, i) => {
      ctx.fillStyle = ink(i % 2 ? 'pale' : 'sky');
      at(ctx, x, H * .485, () => leaf(ctx, 0, 0, -Math.PI / 2, H * (i % 2 ? .2 : .15), kw * .16), 1.25);
    });
    petals(ctx, W, H * .985, H * .07, 24, ink, 'deep', 'sky');
    ctx.fillStyle = ink('gold');
    for (const v of [.905, .505, .2, .06]) rule(ctx, W, H * v, 5 * lw);
    ctx.fillStyle = ink('deep'); ctx.fillRect(0, H * .075, W, H * .11);
    around(20, W, (x) => at(ctx, x, H * .13, () => { ctx.fillStyle = ink('pale'); star(ctx, H * .036, H * .016, 8); ctx.fill(); ctx.fillStyle = ink('gold'); ctx.beginPath(); ctx.arc(0, 0, H * .008, 0, TAU); ctx.fill(); }, 1.5));
  });
}

/** Lamp foot: the same glaze family, a quieter ring of petals. */
export function lampGlaze(tint, W = 1024, H = 512) {
  return layered(W, H, glazeInks(tint), (ctx, ink, ch) => {
    ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H);
    if (ch === 'map') pooling(ctx, W, H, 5, mix(tint, '#2a1a08', .4), mix(tint, '#ffffff', .4));
    const n = 14, w = W / n;
    around(n, W, (x) => at(ctx, x, H * .62, () => {
      ctx.strokeStyle = ink('gold'); ctx.lineWidth = 2.4; ogee(ctx, w * .46, H * .2); ctx.stroke();
      ctx.fillStyle = ink('deep'); at(ctx, 0, H * .07, () => palmette(ctx, w * .36), 1, 1.5);
      ctx.fillStyle = ink('mid'); at(ctx, 0, H * .09, () => palmette(ctx, w * .22, 5), 1, -1);
    }));
    ctx.fillStyle = ink('gold'); rule(ctx, W, H * .4, 4); rule(ctx, W, H * .84, 4); rule(ctx, W, H * .14, 4);
    speckle(ctx, W, H, 8, ch === 'map' ? 300 : 0, .16, ['#6b5433', '#fff']);
  });
}

/** Pierced shade: white = ceramic, black = opening. Returned as an alpha map. */
export function pierced(W = 2048, H = 1024) {
  const c = canvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#000';
  const rows = [[.84, 24, .030], [.69, 16, .062], [.5, 16, .066], [.32, 16, .05], [.19, 16, .026]];
  rows.forEach(([v, n, s], row) => around(n, W, (x) => at(ctx, x, H * v, () => {
    const R = H * s;
    if (row === 0 || row === 4) { ogee(ctx, R * .62, R); ctx.fill(); return; }
    for (let i = 0; i < 8; i++) at(ctx, 0, 0, () => { ctx.beginPath(); ctx.ellipse(0, -R * .72, R * .17, R * .36, 0, 0, TAU); ctx.fill(); }, 1, 1, i * TAU / 8);
    ctx.beginPath(); ctx.arc(0, 0, R * .2, 0, TAU); ctx.fill();
  }, [1, 1.05, .82, .95, 1.25][row]), row % 2 ? .5 : 0));
  // small holes between the flowers
  for (const [v, n, off] of [[.765, 32, 0], [.595, 32, 0], [.41, 32, 0], [.255, 32, 0]])
    around(n, W, (x) => { ctx.beginPath(); ctx.arc(x, H * v, H * .0075, 0, TAU); ctx.fill(); }, off);
  return texture(c, false);
}

/* ───────── metal ───────── */

export function copper(tint, W = 2048, H = 1024) {
  const inks = {
    ground: {c: mix(tint, '#ffd2a6', .16), r: .25, m: 1, h: .7}, deep: {c: mix(tint, '#2a1206', .72), r: .55, m: .85, h: .25},
    mid: {c: mix(tint, '#4a210c', .42), r: .46, m: 1, h: .45}, pale: {c: mix(tint, '#ffe2bd', .4), r: .2, m: 1, h: .95},
    gold: {c: mix(tint, '#ffd9a0', .5), r: .22, m: 1, h: 1}
  };
  return layered(W, H, inks, (ctx, ink, ch) => {
    const lw = W / 1024, r = rng(17);
    ctx.fillStyle = ink('ground'); ctx.fillRect(0, 0, W, H);
    // planishing marks of the hammer
    for (let i = 0; i < 2600; i++) {
      ctx.globalAlpha = .1; ctx.fillStyle = ink(i % 2 ? 'mid' : 'pale');
      ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 13 * lw, 7 * lw, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const scrollBand = (y, h, n) => {
      ctx.fillStyle = ink('mid'); ctx.fillRect(0, y - h / 2, W, h);
      // matted background: thousands of punch dots, as in real ghalamzani
      ctx.fillStyle = ink('deep');
      for (let i = 0; i < 2600; i++) ctx.fillRect(r() * W, y - h / 2 + r() * h, 2.4 * lw, 2.4 * lw);
      const w = W / n;
      around(n, W, (x, i) => {
        at(ctx, x, y, () => { ctx.fillStyle = ctx.strokeStyle = ink('pale'); eslimi(ctx, h * .33, i % 2 ? 1 : -1, 4 * lw); }, w * .43 / (h * .33) * .82, i % 2 ? 1 : -1);
        at(ctx, x + w / 2, y, () => { ctx.fillStyle = ink('gold'); rosette(ctx, h * .15, 6); }, 1.3);
      });
      ctx.fillStyle = ink('deep'); rule(ctx, W, y - h / 2, 6 * lw); rule(ctx, W, y + h / 2, 6 * lw);
      ctx.fillStyle = ink('gold'); rule(ctx, W, y - h / 2 - 9 * lw, 5 * lw); rule(ctx, W, y + h / 2 + 9 * lw, 5 * lw);
    };
    // v runs foot → rim (outside) → centre (inside); canvas y = 0 is the centre of the inside
    petals(ctx, W, H * .985, H * .2, 24, ink, 'deep', 'pale');
    scrollBand(H * .655, H * .11, 12);
    petals(ctx, W, H * .545, -H * .03, 48, ink, 'mid', 'gold');
    scrollBand(H * .36, H * .11, 12);
    petals(ctx, W, H * .285, H * .09, 24, ink, 'deep', 'gold');
    around(12, W, (x) => at(ctx, x, H * .1, () => { ctx.fillStyle = ink('deep'); ogee(ctx, W / 26, H * .075); ctx.fill(); ctx.strokeStyle = ink('gold'); ctx.lineWidth = 5 * lw; ogee(ctx, W / 26, H * .075); ctx.stroke(); }));
  });
}

/* ───────── خاتم ───────── */

/**
 * Real khatam is a lattice of tiny triangles that close into six-pointed stars.
 * Each triangle is coloured by its distance from the nearest star centre.
 */
const tiles = new Map();
/** One seamless period of the lattice (D × D√3), drawn once per palette and cell size. */
function khatamTile(a, pal) {
  const key = a.toFixed(2) + pal.field + pal.star; if (tiles.has(key)) return tiles.get(key);
  const D = a * 4, ry = D * Math.sqrt(3) / 2, TH = ry * 2, H = a * Math.sqrt(3) / 2;
  const pw = Math.max(16, Math.round(D * 2)), ph = Math.round(pw * Math.sqrt(3)), c = canvas(pw, ph), ctx = c.getContext('2d');
  ctx.scale(pw / D, ph / TH); ctx.fillStyle = pal.line; ctx.fillRect(0, 0, D, TH);
  const near = (x, y) => { let best = 1e9; for (let j = -1; j <= 3; j++) for (let i = -1; i <= 2; i++) best = Math.min(best, Math.hypot(x - i * D - (j & 1 ? D / 2 : 0), y - j * ry)); return best / a; };
  for (let j = -1; j <= 8; j++) for (let i = -2; i < 6; i++) for (const up of [0, 1]) {
    const sx = i * a + (j & 1 ? a / 2 : 0), sy = j * H;
    const pts = up ? [[sx, sy + H], [sx + a, sy + H], [sx + a / 2, sy]] : [[sx + a / 2, sy], [sx + a * 1.5, sy], [sx + a, sy + H]];
    const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3, d = near(cx, cy);
    ctx.fillStyle = d < .7 ? pal.core : d < 1.3 ? pal.star : d < 1.7 ? pal.field : d < 2.12 ? pal.leaf : pal.join;
    ctx.beginPath(); pts.forEach(([x, y], k) => { const X = cx + (x - cx) * .9, Y = cy + (y - cy) * .9; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.fill();
  }
  const out = {c, k: D / pw}; tiles.set(key, out); return out;
}
export function khatamField(ctx, x0, y0, w, h, a, pal) {
  const {c, k} = khatamTile(a, pal), f = ctx.createPattern(c, 'repeat');
  ctx.save(); ctx.translate(x0, y0); ctx.scale(k, k); ctx.fillStyle = f; ctx.fillRect(0, 0, w / k, h / k); ctx.restore();
}

const KH = {
  classic: {line: '#1b0f08', core: '#d9ab4c', star: '#f1e4c6', field: '#3a1d10', leaf: '#8c4a26', join: '#d9ab4c'},
  green: {line: '#1b0f08', core: '#d9ab4c', star: '#f1e4c6', field: '#1c6156', leaf: '#24130b', join: '#e9d7ae'},
  red: {line: '#1b0f08', core: '#f1e4c6', star: '#d9ab4c', field: '#7d2a1c', leaf: '#24130b', join: '#f1e4c6'}
};

function khatamRough(ctx, W, H) { ctx.fillStyle = orm(.36, 0); ctx.fillRect(0, 0, W, H); }

function wood(ctx, x, y, w, h, base, seed) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  const r = rng(seed); ctx.lineWidth = 1.4;
  const long = w > h;
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = .08 + r() * .2; ctx.strokeStyle = r() > .4 ? '#1d0e06' : '#b07848';
    const p = r() * (long ? h : w), b = (r() - .5) * 14;
    ctx.beginPath();
    if (long) { ctx.moveTo(x, y + p); ctx.bezierCurveTo(x + w * .3, y + p + b, x + w * .6, y + p - b, x + w, y + p + b * .4); }
    else { ctx.moveTo(x + p, y); ctx.bezierCurveTo(x + p + b, y + h * .3, x + p - b, y + h * .6, x + p + b * .4, y + h); }
    ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** One framed khatam panel, w × h in centimetres. */
export function khatamPanel(wcm, hcm, {ppc = 46, medallion = false} = {}) {
  const W = Math.round(wcm * ppc), H = Math.round(hcm * ppc), c = canvas(W, H), ctx = c.getContext('2d');
  const m = canvas(W, H), mc = m.getContext('2d'); khatamRough(mc, W, H);
  const cell = ppc * .27, u = ppc;
  wood(ctx, 0, 0, W, H, '#5a321b', 4);
  let i = u * .42;
  const brass = (d, t) => { for (const [x, col] of [[ctx, '#e0b457'], [mc, orm(.26, 1)]]) { x.strokeStyle = col; x.lineWidth = t; x.strokeRect(d, d, W - d * 2, H - d * 2); } };
  if (hcm > 6) {
    khatamField(ctx, i, i, W - i * 2, H - i * 2, cell * .8, KH.green); brass(i, u * .09); i += u * .95;
    wood(ctx, i, i, W - i * 2, H - i * 2, '#3a1f11', 6); brass(i, u * .08); i += u * .36;
  }
  khatamField(ctx, i, i, W - i * 2, H - i * 2, cell, KH.classic); brass(i, u * .08);
  if (medallion) {
    const R = Math.min(W, H) * .3;
    const clipStar = (r, pal, k) => { ctx.save(); ctx.translate(W / 2, H / 2); star(ctx, r, r * .72, 8, Math.PI / 8); ctx.clip(); khatamField(ctx, -r, -r, r * 2, r * 2, cell * k, pal); ctx.restore();
      for (const [x, col] of [[ctx, '#e0b457'], [mc, orm(.26, 1)]]) { x.save(); x.translate(W / 2, H / 2); x.strokeStyle = col; x.lineWidth = u * .1; star(x, r, r * .72, 8, Math.PI / 8); x.stroke(); x.restore(); } };
    clipStar(R, KH.red, .85); clipStar(R * .58, KH.green, .7);
  }
  const map = texture(c, true), o = texture(m, false);
  return {map, roughnessMap: o, metalnessMap: o};
}

/** Khatam plate seen from above; the circle touches the canvas edge. */
export function khatamPlate(S = 2048) {
  const c = canvas(S, S), ctx = c.getContext('2d'), m = canvas(S, S), mc = m.getContext('2d');
  khatamRough(mc, S, S);
  const R = S / 2, a = S * .0125;
  const both = (fn) => { fn(ctx, '#e0b457'); fn(mc, orm(.26, 1)); };
  const disc = (r, pal, k = 1) => { ctx.save(); ctx.beginPath(); ctx.arc(R, R, r, 0, TAU); ctx.clip(); khatamField(ctx, R - r, R - r, r * 2, r * 2, a * k, pal); ctx.restore(); };
  const ring = (r, t) => both((x, col) => { x.strokeStyle = col; x.lineWidth = t; x.beginPath(); x.arc(R, R, r, 0, TAU); x.stroke(); });
  const timber = (r, col, seed) => { ctx.save(); ctx.beginPath(); ctx.arc(R, R, r, 0, TAU); ctx.clip(); wood(ctx, R - r, R - r, r * 2, r * 2, col, seed); ctx.restore(); };
  timber(R, '#4d2914', 2);
  disc(R * .965, KH.green, .8); ring(R * .965, 9);
  timber(R * .875, '#5e3319', 8); ring(R * .875, 8);
  both((x, col) => { x.fillStyle = col; for (let i = 0; i < 48; i++) at(x, R + Math.cos(i * TAU / 48) * R * .835, R + Math.sin(i * TAU / 48) * R * .835, () => { star(x, S * .013, S * .006, 4); x.fill(); }, 1, 1, i * TAU / 48); });
  disc(R * .795, KH.classic); ring(R * .795, 8);
  const starClip = (r, inner, pal, k) => {
    ctx.save(); ctx.translate(R, R); star(ctx, r, r * inner, 8); ctx.clip(); khatamField(ctx, -r, -r, r * 2, r * 2, a * k, pal); ctx.restore();
    both((x, col) => { at(x, R, R, () => { x.strokeStyle = col; x.lineWidth = 11; star(x, r, r * inner, 8); x.stroke(); }); });
  };
  starClip(R * .77, .66, KH.red, .9);
  starClip(R * .55, .7, KH.green, .8);
  timber(R * .3, '#3a1f11', 3); ring(R * .3, 8);
  starClip(R * .28, .7, KH.classic, .55);
  const map = texture(c, true), o = texture(m, false);
  return {map, roughnessMap: o, metalnessMap: o};
}

/* ───────── architecture ───────── */

/** Girih tile field for the back of the arch: eight-point stars and crosses. */
export function girih(size = 1024, cells = 4, a = '#1c7a6e', b = '#0f5a51', line = '#ead9ad') {
  const inks = {a: {c: a, r: .2, h: .8}, b: {c: b, r: .26, h: .74}, line: {c: line, r: .5, h: .3}, gold: {c: '#d8b05c', r: .3, m: 1, h: .8}, pale: {c: '#bfe0d3', r: .2, h: .8}};
  const t = layered(size, size, inks, (ctx, ink) => {
    const s = size / cells, lw = size / 330;
    ctx.fillStyle = ink('b'); ctx.fillRect(0, 0, size, size);
    for (let i = 0; i <= cells; i++) for (let j = 0; j <= cells; j++) at(ctx, i * s, j * s, () => {
      ctx.fillStyle = ink('a'); star(ctx, s * .5, s * .383, 8); ctx.fill();
      ctx.strokeStyle = ink('line'); ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = ink('b'); star(ctx, s * .3, s * .2, 8, Math.PI / 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink('pale'); rosette(ctx, s * .17, 8);
      ctx.fillStyle = ink('gold'); ctx.beginPath(); ctx.arc(0, 0, s * .035, 0, TAU); ctx.fill();
    });
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) at(ctx, (i + .5) * s, (j + .5) * s, () => {
      ctx.fillStyle = ink('gold'); star(ctx, s * .1, s * .045, 4); ctx.fill();
    });
  });
  for (const k of ['map', 'roughnessMap', 'bumpMap']) { t[k].wrapT = RepeatWrapping; }
  return t;
}

/** Hand-trowelled plaster, very low contrast. */
export function plaster(size = 512) {
  const c = canvas(size, size), ctx = c.getContext('2d'), r = rng(2);
  ctx.fillStyle = '#d0d0d0'; ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = r() * size, y = r() * size, s = 14 + r() * 70, v = r() > .5 ? 255 : 120;
    for (const dx of [0, size, -size]) for (const dy of [0, size, -size]) {
      const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s);
      g.addColorStop(0, `rgba(${v},${v},${v},.09)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      ctx.fillStyle = g; ctx.fillRect(x + dx - s, y + dy - s, s * 2, s * 2);
    }
  }
  const t = texture(c, false); t.wrapT = RepeatWrapping; return t;
}

/** Soft round contact shadow. */
export function blob() {
  const c = canvas(256, 256), ctx = c.getContext('2d'), g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(150,150,150,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return texture(c, false);
}
