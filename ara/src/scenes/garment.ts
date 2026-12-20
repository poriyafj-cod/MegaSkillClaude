/** Parametric garment mesh: body tube + shoulder yoke + collar + two sleeves.
 *  Topology is FIXED across forms (tank = zero-length sleeves) so morphing is a pure
 *  parameter lerp — same buffers, no reallocation. */

export type Form = 'tank' | 'tee' | 'crop';

export type Params = {
  hem: number;
  top: number;
  width: number;
  depth: number;
  sleeve: number;
  sleeveR: number;
  neckW: number;
  neckD: number;
  wave: number;
};

export const PRESETS: Record<Form, Params> = {
  tank: { hem: -0.98, top: 0.92, width: 0.6, depth: 0.25, sleeve: 0, sleeveR: 0.2, neckW: 0.3, neckD: 0.17, wave: 0.018 },
  tee: { hem: -1.0, top: 0.96, width: 0.7, depth: 0.3, sleeve: 0.5, sleeveR: 0.24, neckW: 0.26, neckD: 0.15, wave: 0.026 },
  crop: { hem: -0.34, top: 0.98, width: 0.64, depth: 0.27, sleeve: 0.3, sleeveR: 0.22, neckW: 0.25, neckD: 0.14, wave: 0.032 },
};

export const FORM_ORDER: Form[] = ['tank', 'tee', 'crop'];

export function lerpParams(a: Params, b: Params, t: number): Params {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const out = {} as Params;
  (Object.keys(a) as (keyof Params)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
}

export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/* topology constants (fixed) */
const RING_I = 28;
const BODY_J = 16;
const YOKE_S = 6;
const COLLAR_S = 2;
const SLEEVE_K = 6;
const SLEEVE_I = 14;
const SIDES = [-1, 1] as const;

const bodyCount = (BODY_J + 1) * RING_I;
const yokeCount = (YOKE_S + 1) * RING_I;
const collarCount = (COLLAR_S + 1) * RING_I;
const sleeveCount = (SLEEVE_K + 1) * SLEEVE_I;
export const VERT_COUNT = bodyCount + yokeCount + collarCount + sleeveCount * 2;

/** Width profile along the body: chest fuller, waist gently in, hem relaxed. */
function profile(t: number): number {
  const chest = 0.1 * Math.sin(Math.PI * Math.min(1, t));
  const waist = -0.055 * Math.exp(-Math.pow((t - 0.42) / 0.24, 2));
  const hemFlare = 0.04 * Math.pow(Math.max(0, 1 - t * 3), 2);
  return 0.94 + chest + waist + hemFlare;
}

function gridQuads(
  cols: number,
  rows: number,
  colOf: (i: number) => number,
  rowOf: (j: number) => number,
  out: number[]
): void {
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const i2 = (i + 1) % cols;
      const a = rowOf(j) + colOf(i);
      const b = rowOf(j) + colOf(i2);
      const c = rowOf(j + 1) + colOf(i);
      const d = rowOf(j + 1) + colOf(i2);
      out.push(a, c, b, b, c, d);
    }
  }
}

/** Build garment positions + indices for the given parameters and cloth-wave phase. */
export function buildGarment(p: Params, phase: number): { positions: Float32Array; indices: Uint16Array } {
  const pos = new Float32Array(VERT_COUNT * 3);
  let v = 0;
  const put = (x: number, y: number, z: number) => {
    pos[v * 3] = x;
    pos[v * 3 + 1] = y;
    pos[v * 3 + 2] = z;
    v++;
  };

  /* --- body tube: rows hem(0) → shoulder(BODY_J) --- */
  for (let j = 0; j <= BODY_J; j++) {
    const t = j / BODY_J;
    const y = p.hem + (p.top - p.hem) * t;
    const w = profile(t);
    for (let i = 0; i < RING_I; i++) {
      const th = (i / RING_I) * Math.PI * 2;
      const ripple = p.wave * Math.sin(5 * th + t * 4.5 + phase) * (0.35 + 0.65 * (1 - t));
      const rx = p.width * w * (1 + ripple);
      const rz = p.depth * w * (1 + ripple * 0.65);
      put(rx * Math.cos(th), y, rz * Math.sin(th));
    }
  }

  /* --- shoulder yoke: body top ring → neck hole --- */
  const topW = profile(1);
  const neckY = p.top + 0.07;
  for (let s = 0; s <= YOKE_S; s++) {
    const k = s / YOKE_S;
    for (let i = 0; i < RING_I; i++) {
      const th = (i / RING_I) * Math.PI * 2;
      const bx = p.width * topW * Math.cos(th);
      const bz = p.depth * topW * Math.sin(th);
      const nx = p.neckW * Math.cos(th);
      const nz = p.neckD * Math.sin(th);
      const y = p.top + (neckY - p.top) * k;
      put(bx + (nx - bx) * k, y, bz + (nz - bz) * k);
    }
  }

  /* --- collar band (slight flare above the neck) --- */
  for (let s = 0; s <= COLLAR_S; s++) {
    const k = s / COLLAR_S;
    const flare = 1 + 0.09 * k;
    const y = neckY + 0.075 * k;
    for (let i = 0; i < RING_I; i++) {
      const th = (i / RING_I) * Math.PI * 2;
      put(p.neckW * flare * Math.cos(th), y, p.neckD * flare * Math.sin(th));
    }
  }

  /* --- sleeves (zero length for tank → degenerate, invisible) --- */
  const a = (35 * Math.PI) / 180;
  for (const side of SIDES) {
    const base = v;
    const sx = side * p.width * profile(0.78) * 0.94;
    const sy = p.top - 0.12;
    const dx = side * Math.cos(a);
    const dy = -Math.sin(a);
    for (let k = 0; k <= SLEEVE_K; k++) {
      const tt = k / SLEEVE_K;
      const cx = sx + dx * p.sleeve * tt;
      const cy = sy + dy * p.sleeve * tt;
      const r = p.sleeveR * (1.14 - 0.26 * tt);
      // cross-section basis: u = z axis, v = (dy, -dx, 0)
      for (let i = 0; i < SLEEVE_I; i++) {
        const ph = (i / SLEEVE_I) * Math.PI * 2;
        const cu = r * Math.cos(ph);
        const cv = r * 0.9 * Math.sin(ph);
        put(cx + dy * cv, cy - dx * cv, cu);
      }
      void base;
    }
  }

  /* --- indices (fixed topology) --- */
  const idx: number[] = [];
  gridQuads(RING_I, BODY_J, (i) => i, (j) => j * RING_I, idx);
  gridQuads(RING_I, YOKE_S, (i) => i, (s) => bodyCount + s * RING_I, idx);
  gridQuads(RING_I, COLLAR_S, (i) => i, (s) => bodyCount + yokeCount + s * RING_I, idx);
  for (let s = 0; s < 2; s++) {
    const baseIdx = bodyCount + yokeCount + collarCount + s * sleeveCount;
    gridQuads(SLEEVE_I, SLEEVE_K, (i) => i, (k) => baseIdx + k * SLEEVE_I, idx);
  }

  return { positions: pos, indices: new Uint16Array(idx) };
}
