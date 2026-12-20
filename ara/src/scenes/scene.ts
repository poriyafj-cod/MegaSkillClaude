/** Shared garment-scene controller: visibility gating, pointer tilt + drag, rAF loop,
 *  per-frame mesh rebuild (cloth wave), reduced-motion short-circuit, dispose on pagehide. */
import { createGL, type RGB } from './gl';
import { buildGarment, type Params } from './garment';
import { identity, multiply, perspective, rotateX, rotateY, scale, translate } from './mat';
import { motionOff } from '../lib/ui';

export type FrameState = {
  params: Params;
  tint: RGB;
  rotY: number;
  rotX: number;
  y?: number;
  scale?: number;
  hidden?: boolean;
};

export type MountOpts = {
  canvas: HTMLCanvasElement;
  getState: (t: number) => FrameState;
  rim?: RGB;
  interactive?: boolean;
  onLive?: () => void;
};

export const CORAL_RIM: RGB = [1, 0.3, 0.43];

export function mountGarment(opts: MountOpts): { destroy(): void } | null {
  const { canvas } = opts;
  const gl = createGL(canvas);
  if (!gl) return null;

  const first = opts.getState(0);
  const built = buildGarment(first.params, 0);
  gl.setIndices(built.indices);
  gl.setPositions(built.positions);

  const container = (canvas.parentElement ?? canvas) as HTMLElement;
  let visible = false;

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    },
    { rootMargin: '90px' }
  );
  io.observe(container);

  /* pointer tilt (≤ ~8°) + drag-to-spin */
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, drag: 0, dragging: false, lastX: 0 };
  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    tilt.tx = ny * 0.1;
    tilt.ty = nx * 0.13;
    if (tilt.dragging) {
      tilt.drag += (e.clientX - tilt.lastX) * 0.0075;
      tilt.lastX = e.clientX;
    }
  };
  const onDown = (e: PointerEvent) => {
    tilt.dragging = true;
    tilt.lastX = e.pointerId === undefined ? e.clientX : e.clientX;
    try {
      container.setPointerCapture(e.pointerId);
    } catch {
      /* capture optional */
    }
  };
  const onUp = () => {
    tilt.dragging = false;
  };
  const onLeave = () => {
    tilt.tx = 0;
    tilt.ty = 0;
    tilt.dragging = false;
  };
  if (opts.interactive) {
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp, { passive: true });
    container.addEventListener('pointerleave', onLeave);
  }

  let raf = 0;
  let disposed = false;
  let live = false;
  const t0 = performance.now();
  let last = t0;

  const proj = new Float32Array(16);
  const view = new Float32Array(16);
  const model = new Float32Array(16);
  const mvp = new Float32Array(16);

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (disposed || !visible || motionOff()) return;
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    const t = (now - t0) / 1000;

    tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 6);
    tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 6);

    const st = opts.getState(t);
    if (st.hidden) return;

    const rect = container.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gl.setSize(rect.width, rect.height, dpr);

    const anim = buildGarment(st.params, t * 0.85);
    gl.setPositions(anim.positions);

    perspective(proj, 0.62, rect.width / rect.height, 0.1, 30);
    identity(view);
    translate(view, view, 0, 0, -3.45);
    identity(model);
    translate(model, model, 0, st.y ?? 0, 0);
    rotateY(model, model, st.rotY + tilt.y + tilt.drag);
    rotateX(model, model, st.rotX + tilt.x);
    const s = st.scale ?? 1;
    scale(model, model, s);
    multiply(mvp, proj, view);
    multiply(mvp, mvp, model);
    gl.draw(mvp, st.tint, opts.rim ?? CORAL_RIM);

    if (!live) {
      live = true;
      opts.onLive?.();
    }
  };
  raf = requestAnimationFrame(frame);

  const destroy = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    if (opts.interactive) {
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointerleave', onLeave);
    }
    gl.dispose();
  };
  window.addEventListener('pagehide', destroy, { once: true });

  return { destroy };
}
