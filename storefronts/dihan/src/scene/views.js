import {BufferGeometry, CylinderGeometry, DirectionalLight, Group, Line, LineBasicMaterial, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, TorusGeometry, Vector3} from 'three';
import {breathe, getEngine} from './engine.js';
import {load} from './hangings.js';
import {brass, piece} from './models.js';
import * as T from './textures.js';

const {damp, clamp} = MathUtils;
export const RES = () => (innerWidth < 760 ? 1024 : 2048);
let plasterTex;
export const plaster = (color, rep = .25, k = 2.4) => {
  plasterTex ??= T.plaster();
  const b = plasterTex.clone(); b.repeat.set(rep, rep); b.needsUpdate = true;
  return new MeshStandardMaterial({color, roughness: .94, bumpMap: b, bumpScale: k});
};
function sun(scene, {x = -4, y = 7.5, z = 5.5, k = 2.5, size = 4.4, map = 2048, color = '#ffeccd'} = {}) {
  const l = new DirectionalLight(color, k); l.position.set(x, y, z); l.castShadow = true;
  l.shadow.mapSize.set(map, map); l.shadow.radius = 5; l.shadow.bias = -.0004; l.shadow.normalBias = .025;
  Object.assign(l.shadow.camera, {left: -size, right: size, top: size, bottom: -size, near: .5, far: 40});
  l.shadow.camera.updateProjectionMatrix(); scene.add(l, l.target); return l;
}
let blobTex;
function contact(r, k = .5) {
  blobTex ??= T.blob();
  const m = new Mesh(new PlaneGeometry(r * 2, r * 2), new MeshBasicMaterial({color: '#04100d', alphaMap: blobTex, transparent: true, opacity: k, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.y = .004; m.renderOrder = 1; return m;
}

/* ─────────────────────────── product turntable ─────────────────────────── */

const POSE = {vase: {el: .2, yaw: .2, h: 3.8, w: 2.2}, ewer: {el: .16, yaw: -.35, h: 4.2, w: 1.8}, bowl: {el: .52, yaw: .2, h: 1.25, w: 2.8}, lamp: {el: .1, yaw: 0, h: 4.8, w: 2.6}, plate: {el: .12, yaw: -.3, h: 3.1, w: 3}, box: {el: .42, yaw: -.55, h: 1.66, w: 2.85},
  // Large pieces are shown at a fraction of life size: s = display scale, hang = shown on its rod, up = camera height once `open`.
  carpet: {el: .07, yaw: -.32, h: 4.5, w: 3, s: .15, hang: 1, up: .82}, silk: {el: .07, yaw: -.32, h: 4.5, w: 3, s: .375, hang: 1, up: .82}, rug: {el: .07, yaw: -.32, h: 4.5, w: 3, s: .3, hang: 1, up: .82}, kilim: {el: .07, yaw: -.32, h: 4.5, w: 3, s: .25, hang: 1, up: .82},
  tableau: {el: .09, yaw: -.3, h: 3.87, w: 3.07, s: .4}, bronze: {el: .09, yaw: -.38, h: 3.51, w: 2.77, s: .45},
  nuts: {el: .5, yaw: .2, h: 1.68, w: 3.6, s: .85, up: .5}, fruit: {el: .42, yaw: .22, h: 1.6, w: 3.55, s: .9}
};
const place = (type, tint, res) => { const o = piece(type, tint, res), g = new Group(), P = POSE[type]; if (P.s) o.scale.setScalar(P.s); if (type === 'ewer') o.position.x = -.14; g.add(o); return [g, o]; };

function framing(type, aspect, pad = 1.36) {
  const P = POSE[type], fov = 26 * Math.PI / 180, vh = P.h * Math.cos(P.el) + P.w * Math.sin(P.el), vw = type === 'box' ? 3.3 : P.w;
  return {...P, mid: P.h / 2, dist: Math.max(vh * pad, vw * pad / aspect) / 2 / Math.tan(fov / 2) + P.w / 2};
}

export async function viewer(canvas, {type, tint, spots = [], onFrame, onShow, onLost, onZoom, animate = true}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .62; await load([type]);
  const table = new Group(), [holder, obj] = place(type, tint, RES()), hang = POSE[type].hang; await breathe();
  table.add(holder); scene.add(table);
  const R = Math.max(1.55, POSE[type].w * .74);
  const plinth = new Mesh(new CylinderGeometry(R, R * 1.03, .16, 128), plaster('#1b3a42')); plinth.position.y = -.085; plinth.receiveShadow = plinth.castShadow = true;
  const hoop = new Mesh(new TorusGeometry(R, .018, 10, 128), brass()); hoop.rotation.x = Math.PI / 2; hoop.position.y = -.012;
  const floor = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({opacity: .5, color: '#020b09'})); floor.rotation.x = -Math.PI / 2; floor.position.y = hang ? -.01 : -.17; floor.receiveShadow = true;
  if (!hang) table.add(plinth, hoop); scene.add(floor); sun(scene, hang ? {x: -2.4, y: 8, z: 6, size: 6} : {});

  // dimension lines, true to the printed centimetres
  const dims = new Group(), P = POSE[type], lm = new LineBasicMaterial({color: '#e9cf94'});
  const seg = (...pts) => dims.add(new Line(new BufferGeometry().setFromPoints(pts.map((q) => new Vector3(...q))), lm));
  const X = P.w / 2 + .3, Z = hang ? .5 : P.w / 2 + .32, hw = (type === 'plate' ? 3 : type === 'ewer' ? 1.8 : P.w) / 2, hy = type === 'bowl' ? 1.2 : type === 'box' ? 1.6 : type === 'plate' ? 0 : P.h;
  if (hy) { seg([X, 0, 0], [X, hy, 0]); seg([X - .09, 0, 0], [X + .09, 0, 0]); seg([X - .09, hy, 0], [X + .09, hy, 0]); }
  seg([-hw, .01, Z], [hw, .01, Z]); seg([-hw, .01, Z - .09], [-hw, .01, Z + .09]); seg([hw, .01, Z - .09], [hw, .01, Z + .09]);
  dims.visible = false; scene.add(dims);

  const cam = new PerspectiveCamera(26, 1, .5, 80);
  let F = framing(type, 1), auto = animate, open = 0, openT = 0, zoom = 1, zt = 1, yaw = F.yaw, yt = F.yaw, el = F.el, et = F.el, vel = 0, w = 1, h = 1, settle = 0;
  const pts = new Map(); let pinch = 0;
  const local = spots.map((s) => ({p: new Vector3(...s.at), lid: s.lid, n: new Vector3(...(s.n || [s.at[0], 0, s.at[2]])).normalize()}));
  const v = e.add({
    canvas, scene, camera: cam, onShow, onLost,
    active: () => auto || settle < 1.4 || pts.size > 0,
    resize(W, H) { w = W; h = H; const keep = F; F = framing(type, w / h, w / h > 1 ? 1.42 : 1.36); void keep; },
    update(dt) {
      settle += dt;
      if (auto && !pts.size && !dims.visible) yt += dt * .32;
      if (!pts.size) { yt += vel * dt; vel = damp(vel, 0, 3, dt); }
      const q = animate ? 9 : 200; yaw = damp(yaw, yt, q, dt); el = damp(el, et, q, dt); zoom = damp(zoom, zt, 7, dt);
      if (dims.visible) { yt = damp(yt, Math.round(yt / 6.2832) * 6.2832 + (type === 'box' ? -.0 : 0), 6, dt); }
      holder.rotation.y = yaw; open = damp(open, openT, animate ? 3 : 200, dt); obj.userData.open?.(open);
      const d = F.dist / zoom; const mid = hang ? F.mid * (1 - open) : F.mid; cam.position.set(0, mid + Math.sin(el) * d, Math.cos(el) * d); cam.lookAt(0, mid - .04 * P.h * (1 - open), 0);
    },
    after() {
      if (!onFrame) return;
      cam.updateMatrixWorld(); holder.updateMatrixWorld();
      const xy = (q) => { const t = q.clone().project(cam); return {x: (t.x + 1) / 2 * w, y: (1 - t.y) / 2 * h}; };
      onFrame({
        spots: local.map((s) => { const q = holder.localToWorld(s.p.clone()), n = s.n.clone().transformDirection(holder.matrixWorld); return {...xy(q), front: n.dot(cam.position.clone().sub(q).normalize()) > .12 && !(open > .05 && s.lid)}; }),
        dims: dims.visible ? {h: hy ? xy(new Vector3(X + .12, hy / 2, 0)) : null, w: xy(new Vector3(0, 0, Z + .1))} : null
      });
    }
  });
  const go = () => { settle = 0; e.touch(v); };
  const zoomTo = (z) => { zt = clamp(z, .8, 2.6); onZoom?.(zt); go(); };
  canvas.addEventListener('pointerdown', (ev) => { canvas.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY, t: ev.timeStamp}); vel = 0; go(); });
  canvas.addEventListener('pointermove', (ev) => {
    const o = pts.get(ev.pointerId); if (!o) return;
    const n = {x: ev.clientX, y: ev.clientY, t: ev.timeStamp};
    if (pts.size === 1) {
      const dx = n.x - o.x, dy = n.y - o.y; yt += dx * .0095; vel = clamp(dx * .0095 / Math.max(.008, (n.t - o.t) / 1000), -4, 4);
      if (ev.pointerType === 'mouse') et = clamp(et + dy * .006, -.05, 1.35);
      pts.set(ev.pointerId, n);
    } else {
      pts.set(ev.pointerId, n); const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoomTo(zt * d / pinch); pinch = d;
    }
    go();
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (ev) => { pts.delete(ev.pointerId); pinch = 0; });
  canvas.addEventListener('keydown', (ev) => {
    const k = {ArrowLeft: () => { yt -= .25; }, ArrowRight: () => { yt += .25; }, ArrowUp: () => { et = clamp(et + .12, -.05, 1.35); }, ArrowDown: () => { et = clamp(et - .12, -.05, 1.35); }, '+': () => zoomTo(zt * 1.2), '=': () => zoomTo(zt * 1.2), '-': () => zoomTo(zt / 1.2)}[ev.key];
    if (k) { ev.preventDefault(); k(); go(); }
  });
  return {
    view: v,
    tint(c) { obj.userData.retint(c); go(); },
    spin(on) { auto = on; go(); return auto; },
    zoom: (f) => zoomTo(zt * f),
    reset() { yt = F.yaw; et = F.el; vel = 0; zoomTo(1); },
    dims(on) { dims.visible = on; if (on) { et = Math.min(.24, F.el); vel = 0; zoomTo(.86); } else { et = F.el; zoomTo(1); } go(); },
    open(on) { openT = on ? 1 : 0; if (on) et = Math.max(et, POSE[type].up ?? .55); else if (hang) et = F.el; go(); },
    face(i) { const s = local[i]; const a = Math.atan2(s.n.x, s.n.z), base = -a; yt = base + Math.round((yaw - base) / 6.2832) * 6.2832; auto = false; vel = 0; zoomTo(openT ? 1 : 1.35); }
  };
}

/* ─────────────────────────── static bakes (tools/render.mjs only) ─────────────────────────── */

export async function still(type, tint, w, h, {pad = 1.3, open = 0, yaw, el} = {}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .62; await load([type]);
  const F = framing(type, w / h, pad), [g, obj] = place(type, tint, 2048);
  g.rotation.y = yaw ?? F.yaw; obj.userData.open?.(open); scene.add(g); if (!F.hang) scene.add(contact(F.w * .62, .5));
  const floor = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({opacity: .5, color: '#020b09'})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  sun(scene, F.hang ? {x: -2.4, y: 8, z: 6, size: 6} : {});
  const E = el ?? F.el, mid = F.hang ? F.mid * (1 - open) : F.mid, cam = new PerspectiveCamera(26, w / h, .5, 80); cam.position.set(0, mid + Math.sin(E) * F.dist, Math.cos(E) * F.dist); cam.lookAt(0, mid - .03 * F.h * (1 - open), 0);
  return e.still(scene, cam, w, h);
}
