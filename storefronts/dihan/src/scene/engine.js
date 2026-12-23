// One WebGL context for the whole page. Each section owns a plain 2D canvas; the engine renders
// that section's scene and copies the pixels over. Sections off-screen cost nothing.
import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, FrontSide, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFSoftShadowMap,
  PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer
} from 'three';

let engine;

/** A daylight room: two tall mullioned windows, a warm wall, a pale ceiling. It is what the glaze reflects. */
function room() {
  const s = new Scene(), g = new BoxGeometry(1, 1, 1);
  const put = (c, k, x, y, z, w, h, d, side) => {
    const m = new MeshBasicMaterial({color: c, side: side ?? FrontSide}); m.color.multiplyScalar(k);
    const o = new Mesh(g, m); o.position.set(x, y, z); o.scale.set(w, h, d); s.add(o);
  };
  put('#d9cbb0', .62, 0, 4, 0, 22, 14, 22, BackSide);
  put('#fff6e4', 1.5, 0, 10.9, 0, 18, .1, 18);
  put('#7c6748', .5, 0, -2.9, 0, 22, .1, 22);
  for (const z of [-1.5, 5]) for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++)
    put('#fff3da', 13, -10.7, .6 + r * 2.05, z + c * 1.75, .1, 1.8, 1.5);
  put('#ffe9c4', 3.4, 10.7, 4, 2, .1, 5, 7);
  put('#2a6a60', .5, 0, 3.4, -10.8, 16, 9, .1);
  put('#fff1d8', 2.2, 2, 5.5, 10.8, 9, 4.5, .1);
  return s;
}

export function getEngine() {
  if (engine) return engine;
  const renderer = new WebGLRenderer({antialias: true, alpha: true, powerPreference: 'low-power'});
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping || ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.setScissorTest(true);
  renderer.setPixelRatio(1);

  const pmrem = new PMREMGenerator(renderer), envScene = room();
  const env = pmrem.fromScene(envScene, .015).texture;
  pmrem.dispose();

  const views = new Set();
  let raf = 0, last = 0, scale = 1, W = 2, H = 2, lost = false, slow = 0, seen = 0, stuck = 0;
  const dpr = () => Math.min(window.devicePixelRatio || 1, innerWidth < 760 ? 1.75 : 2) * scale;

  const io = new IntersectionObserver((es) => { for (const e of es) { const v = e.target.__view; v.visible = e.isIntersecting; if (v.visible) v.dirty = true; } wake(); }, {rootMargin: '80px'});
  const ro = new ResizeObserver((es) => { for (const e of es) size(e.target.__view); wake(); });

  function size(v) {
    const w = v.canvas.clientWidth, h = v.canvas.clientHeight; if (!w || !h) return;
    v.w = w; v.h = h; v.pw = Math.round(w * dpr()); v.ph = Math.round(h * dpr());
    v.canvas.width = v.pw; v.canvas.height = v.ph;
    if (v.pw > W || v.ph > H) { W = Math.max(W, v.pw); H = Math.max(H, v.ph); renderer.setSize(W, H, false); }
    v.camera.aspect = w / h; v.resize?.(w, h); v.camera.updateProjectionMatrix(); v.dirty = true;
  }

  function draw(v, dt, t) {
    v.update?.(dt, t);
    renderer.setViewport(0, 0, v.pw, v.ph); renderer.setScissor(0, 0, v.pw, v.ph);
    renderer.render(v.scene, v.camera);
    v.ctx.clearRect(0, 0, v.pw, v.ph);
    v.ctx.drawImage(renderer.domElement, 0, H - v.ph, v.pw, v.ph, 0, 0, v.pw, v.ph);
    v.after?.();
    if (!v.shown) { v.shown = true; v.onShow?.(); }
  }

  function frame(now) {
    raf = 0;
    const raw = now - last, dt = Math.min(raw / 1000, .05); last = now;
    let more = false, drew = false;
    for (const v of views) {
      if (!v.visible || !v.pw) continue;
      if (v.dirty || v.active?.()) { v.dirty = false; draw(v, dt, now / 1000); drew = true; }
      if (v.active?.() || v.dirty) more = true;
    }
    // Slow device: shed pixels, never frames. Three steps down at most.
    if (drew && raw < 350) { stuck = Math.max(0, stuck - .05); if (++seen > 20) { slow = Math.max(0, slow + (raw > 30 ? 1 : -1)); if (slow > 24 && scale > .5) { scale *= .78; slow = 0; views.forEach(size); } } }
    // No real GPU (three frames a second or less): halve the pixels once, then hand the page back to its photographs.
    else if (drew && !window.DIHAN_PATIENT && ++stuck >= 4) { stuck = 0; if (scale > .5) { scale = .5; views.forEach(size); } else { quit(); return; } }
    if (more) wake();
  }
  function quit() { lost = true; views.forEach((v) => v.onLost?.()); views.clear(); renderer.dispose(); renderer.forceContextLoss(); }
  function wake() { if (!raf && !lost && !document.hidden) { if (performance.now() - last > 300) last = performance.now(); raf = requestAnimationFrame(frame); } }

  document.addEventListener('visibilitychange', wake);
  renderer.domElement.addEventListener('webglcontextlost', (e) => { if (lost) return; e.preventDefault(); lost = true; views.forEach((v) => v.onLost?.()); });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; views.forEach((v) => { v.dirty = true; v.shown = false; }); wake(); });

  // Leaving for good: hand the GPU memory back. A page kept in the back/forward cache only pauses.
  addEventListener('pagehide', (e) => { cancelAnimationFrame(raf); raf = 0; if (!e.persisted) quit(); });
  addEventListener('pageshow', (e) => { if (e.persisted) { views.forEach((v) => { v.dirty = true; }); wake(); } });

  engine = {
    renderer, env, wake,
    add(v) { if (lost && !views.size) { v.canvas.__view = v; queueMicrotask(() => v.onLost?.()); return v; } v.ctx = v.canvas.getContext('2d'); v.canvas.__view = v; views.add(v); size(v); io.observe(v.canvas); ro.observe(v.canvas); return v; },
    touch(v) { v.dirty = true; wake(); },
    /** Off-page still used by tools/render.mjs to bake the static images. */
    still(scene, camera, w, h) {
      if (w > W || h > H) { W = Math.max(W, w); H = Math.max(H, h); renderer.setSize(W, H, false); }
      renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.render(scene, camera);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
      return c.toDataURL('image/png');
    }
  };
  return engine;
}

/** Yield to the browser between heavy builds so the page never freezes. */
export const breathe = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, {timeout: 120}) : setTimeout(r, 16)));
