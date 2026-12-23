import {
  AdditiveBlending, BufferGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry,
  Group, Line, LineBasicMaterial, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path,
  PerspectiveCamera, Plane, PlaneGeometry, PointLight, Scene, ShadowMaterial, Shape, TorusGeometry, Vector3
} from 'three';
import {breathe, getEngine} from './engine.js';
import {brass, lathe, piece, profile, sample, shape, VASE, vaseProfile} from './models.js';
import * as T from './textures.js';

const {damp, clamp, smoothstep, lerp} = MathUtils;
const RES = () => (innerWidth < 760 ? 1024 : 2048);
let plasterTex;
const plaster = (color, rep = .25) => {
  plasterTex ??= T.plaster();
  const b = plasterTex.clone(); b.repeat.set(rep, rep); b.needsUpdate = true;
  return new MeshStandardMaterial({color, roughness: .94, bumpMap: b, bumpScale: 2.4});
};

function sun(scene, {x = 5, y = 8, z = 8, k = 2.6, size = 6, map = 2048, color = '#fff0d6'} = {}) {
  const l = new DirectionalLight(color, k); l.position.set(x, y, z); l.castShadow = true;
  l.shadow.mapSize.set(map, map); l.shadow.radius = 5; l.shadow.bias = -.0004; l.shadow.normalBias = .025;
  Object.assign(l.shadow.camera, {left: -size, right: size, top: size, bottom: -size, near: .5, far: 40});
  l.shadow.camera.updateProjectionMatrix(); scene.add(l, l.target); return l;
}

/** Four-centred Persian arch, drawn on a Path or Shape. Base centre at (x,y). */
function arch(p, x, y, w, spring, apex) {
  const a = w / 2, r = apex - spring;
  p.moveTo(x - a, y); p.lineTo(x - a, y + spring);
  p.bezierCurveTo(x - a, y + spring + r * .52, x - a * .62, y + spring + r * .74, x, y + apex);
  p.bezierCurveTo(x + a * .62, y + spring + r * .74, x + a, y + spring + r * .52, x + a, y + spring);
  p.lineTo(x + a, y); p.lineTo(x - a, y);
  return p;
}
const rect = (p, x, y, w, h) => { p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.lineTo(x, y); return p; };

function slab(shapeObj, depth, mat, z = 0, bevel = .03) {
  const g = new ExtrudeGeometry(shapeObj, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 28});
  const m = new Mesh(g, mat); m.position.z = z; m.castShadow = m.receiveShadow = true; return m;
}

let blobTex;
function contact(r, k = .5) {
  blobTex ??= T.blob();
  const m = new Mesh(new PlaneGeometry(r * 2, r * 2), new MeshBasicMaterial({color: '#4a3a24', alphaMap: blobTex, transparent: true, opacity: k, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 1; return m;
}

/* ─────────────────────────── hero: a vase in the light of an iwan ─────────────────────────── */

function buildIwan(scene) {
  const g = new Group(), W = 6.3, H = 7.7;
  const ivory = plaster('#f3f1ea');
  const face = rect(new Shape(), -W / 2, 0, W, H); face.holes.push(arch(new Path(), 0, 0, 4.7, 4.1, 6.55));
  g.add(slab(face, .5, ivory));
  const step = rect(new Shape(), -W / 2 + .1, 0, W - .2, H - .1); step.holes.push(arch(new Path(), 0, 0, 4.3, 4.02, 6.25));
  g.add(slab(step, .62, plaster('#ece8dd'), -.7));
  const deep = rect(new Shape(), -W / 2 + .1, 0, W - .2, H - .1); deep.holes.push(arch(new Path(), 0, 0, 3.92, 3.94, 5.95));
  g.add(slab(deep, .7, plaster('#eeebe1'), -1.5));
  // tiled back wall
  const tile = T.girih(1024, 4); for (const k of ['map', 'roughnessMap', 'bumpMap']) tile[k].repeat.set(1.05, 1.5);
  const back = new Mesh(new PlaneGeometry(4.6, 6.6), new MeshStandardMaterial({...tile, bumpScale: 1.4, metalness: 1, roughness: 1}));
  back.position.set(0, 3.3, -1.52); back.receiveShadow = true; g.add(back);
  // glazed border that frames the façade
  const band = T.girih(512, 2, '#1c7a6e', '#134f49'); for (const k of ['map', 'roughnessMap', 'bumpMap']) band[k].repeat.set(1.6, 1.6);
  const frame = rect(new Shape(), -W / 2 + .2, 0, W - .4, H - .2); frame.holes.push(rect(new Path(), -W / 2 + .52, 0, W - 1.04, H - .52));
  g.add(slab(frame, .03, new MeshStandardMaterial({...band, metalness: 1, roughness: 1}), .53, 0));
  for (const [a, b] of [[.18, .2], [.52, .54]]) {
    const s = rect(new Shape(), -W / 2 + a, 0, W - a * 2, H - a); s.holes.push(rect(new Path(), -W / 2 + b + .02, 0, W - (b + .02) * 2, H - b - .02));
    g.add(slab(s, .05, brass(), .53, 0));
  }
  // gilded edge on the arch
  const rim = arch(new Shape(), 0, 0, 4.78, 4.12, 6.6); rim.holes.push(arch(new Path(), 0, .001, 4.68, 4.1, 6.53));
  g.add(slab(rim, .03, brass(), .53, 0));
  // floor of the niche and two front steps
  const st = plaster('#ebe7db');
  g.add(slab(rect(new Shape(), -W / 2 - .3, -.32, W + .6, .32), 3.05, st, -1.5), slab(rect(new Shape(), -W / 2 - .7, -.62, W + 1.4, .3), 3.7, st, -1.5));
  scene.add(g); return g;
}

const facet = (g) => { const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };

export async function hero(canvas, {tint, onShow, onLost, animate = true}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .72;
  const stage = new Group(); scene.add(stage); buildIwan(stage); await breathe();
  sun(scene, {x: -5.2, y: 9, z: 8.5, k: 2.9, size: 7.5});
  // octagonal plinth
  const oct = new Mesh(facet(new CylinderGeometry(1.12, 1.24, .72, 8)), plaster('#f4f1e9')); oct.position.y = .36; oct.rotation.y = Math.PI / 8;
  const lip = new Mesh(facet(new CylinderGeometry(1.2, 1.2, .07, 8)), brass()); lip.position.y = .735; lip.rotation.y = Math.PI / 8;
  oct.castShadow = oct.receiveShadow = lip.receiveShadow = true;
  const vase = piece('vase', tint, RES()); vase.position.y = .77; stage.add(oct, lip, vase);
  const floor = new Mesh(new PlaneGeometry(30, 14), new ShadowMaterial({opacity: .2, color: '#5b4526'})); floor.rotation.x = -Math.PI / 2; floor.position.y = -.65; floor.receiveShadow = true; stage.add(floor);
  await breathe();
  stage.position.y = -3.55;

  const cam = new PerspectiveCamera(25, 1, 1, 80), p = {x: 0, y: 0}, s = {x: 0, y: 0, spin: 0, v: 0, scroll: 0};
  let drag = null, dist = 22;
  const host = canvas.parentElement;
  const v = e.add({
    canvas, scene, camera: cam, onShow, onLost,
    active: () => animate,
    resize(w, h) { const a = w / h, need = Math.max(9.5, 8.9 / a); dist = need / 2 / Math.tan(12.5 * Math.PI / 180) + 1; },
    update(dt, t) {
      s.x = damp(s.x, p.x, 3.2, dt); s.y = damp(s.y, p.y, 3.2, dt);
      if (!drag) { s.v = damp(s.v, animate ? .16 : 0, 1.6, dt); s.spin += s.v * dt; }
      const yaw = -.3 + s.x * .22, el = .1 - s.y * .07;
      cam.position.set(Math.sin(-yaw) * dist * -1, .35 + el * 9 + s.scroll * 2.2, Math.cos(yaw) * dist); cam.lookAt(0, -.05, -.3);
      vase.rotation.y = s.spin + s.scroll * 1.4;
    }
  });
  host.addEventListener('pointermove', (ev) => {
    const b = host.getBoundingClientRect(); if (ev.pointerType === 'mouse') { p.x = (ev.clientX - b.left) / b.width - .5; p.y = (ev.clientY - b.top) / b.height - .5; }
    if (drag) { const d = ev.clientX - drag.x; s.spin += d * .011; s.v = clamp(d * .011 / Math.max(.008, (ev.timeStamp - drag.t) / 1000), -5, 5); drag = {x: ev.clientX, t: ev.timeStamp}; e.touch(v); }
  });
  host.addEventListener('pointerdown', (ev) => { drag = {x: ev.clientX, t: ev.timeStamp}; host.setPointerCapture(ev.pointerId); });
  for (const n of ['pointerup', 'pointercancel']) host.addEventListener(n, () => { drag = null; });
  host.addEventListener('pointerleave', () => { p.x = p.y = 0; });
  addEventListener('scroll', () => { s.scroll = clamp(scrollY / innerHeight, 0, 1); if (v.visible) e.touch(v); }, {passive: true});
  return {view: v, tint: (c) => { vase.userData.retint(c); e.touch(v); }};
}

/* ─────────────────────────── the wall of niches (طاقچه) ─────────────────────────── */

export async function wall(canvas, {items, onFrame, onShow, onLost, animate = true}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .62;
  const PX = 4.35, PY = 6.55, NW = 3.45, NS = 3.3, NA = 5.35, DEPTH = 3;
  sun(scene, {x: -6, y: 9.5, z: 11, k: 2.5, size: 12});
  const mats = {wall: plaster('#f1eee7', .16), warm: plaster('#e0d2b8', .2), teal: plaster('#17655b', .2)};
  const cells = [], res = innerWidth < 760 ? 512 : 1024; let built = null, cols = 0, rows = 0;

  for (const it of items) {
    await breathe();
    const g = new Group(), obj = piece(it.type, it.tint, res), spin = new Group();
    spin.add(obj); if (it.type === 'ewer') obj.position.x = -.1; g.add(spin, contact(it.type === 'box' ? 1.9 : it.type === 'bowl' ? 1.1 : .95, .55));
    spin.rotation.y = it.type === 'box' ? -.24 : it.type === 'plate' ? -.12 : it.type === 'ewer' ? -.3 : 0;
    cells.push({it, g, spin, obj, rest: spin.rotation.y, k: 0, open: 0}); scene.add(g);
  }
  await breathe();

  function layout(c) {
    if (c === cols) return; cols = c; rows = Math.ceil(items.length / c);
    if (built) { scene.remove(built); built.traverse((o) => o.geometry?.dispose()); }
    built = new Group();
    const face = rect(new Shape(), -40, -30, 80, 60);
    cells.forEach((k, i) => {
      const col = i % c, row = Math.floor(i / c);
      k.x = ((c - 1) / 2 - col) * PX; k.y = ((rows - 1) / 2 - row) * PY - NA / 2 + .3; // RTL: first piece sits on the right
      k.g.position.set(k.x, k.y, k.it.type === 'box' ? -1.32 : -1);
      face.holes.push(arch(new Path(), k.x, k.y, NW, NS, NA));
      const back = new Mesh(new PlaneGeometry(NW + .4, NA + .4), (k.it.back === 'teal') ? mats.teal : mats.warm); back.position.set(k.x, k.y + NA / 2, -DEPTH + .01); back.receiveShadow = true;
      const rim = arch(new Shape(), k.x, k.y - .02, NW + .13, NS + .02, NA + .08); rim.holes.push(arch(new Path(), k.x, k.y, NW + .03, NS, NA + .015));
      const sill = new Mesh(new CylinderGeometry(1, 1, 1, 4), mats.wall); sill.visible = false;
      built.add(back, slab(rim, .04, brass(), .03, 0), sill);
    });
    const w = slab(face, DEPTH - .04, mats.wall, -DEPTH, .03); built.add(w); scene.add(built);
  }

  const cam = new PerspectiveCamera(24, 1, 1, 120), look = new Vector3(), pos = new Vector3(0, 0, 40), tl = new Vector3(), tp = new Vector3(), pt = {x: 0, y: 0};
  let sel = -1, hot = -1, home = 40, w = 1, h = 1, settled = 0, first = true;
  const tan = Math.tan(12 * Math.PI / 180);
  function aim() {
    if (sel < 0) { tl.set(0, .05, 0); tp.set(0, 3.4, home); return; }
    const k = cells[sel], wide = w / h > 1.05, d = (wide ? 7.4 : 9.6) / 2 / tan / Math.min(1, wide ? 1 : Math.max(.62, w / h * 1.35));
    const halfW = d * tan * w / h, halfH = d * tan;
    const ox = wide ? halfW * .42 : 0, oy = wide ? 0 : -halfH * .54; // leave room for the panel: right on desktop, below on phones
    tl.set(k.x + ox, k.y + 2.5 + oy, -.6); tp.set(k.x + ox - .5, k.y + 3 + oy, d);
  }
  const v = e.add({
    canvas, scene, camera: cam, onShow, onLost,
    active: () => animate || settled < 1.6,
    resize(W, H) {
      w = W; h = H; const a = w / h; layout(a > 2.5 ? 6 : a > .95 ? 3 : 2);
      const needH = rows * PY + .75, needW = cols * PX + .5; home = Math.max(needH, needW / a) / 2 / tan; aim();
      if (first) { pos.copy(tp); look.copy(tl); first = false; }
    },
    update(dt, t) {
      settled += dt;
      const q = animate ? 3.4 : 60;
      for (const ax of ['x', 'y', 'z']) { pos[ax] = damp(pos[ax], tp[ax], q, dt); look[ax] = damp(look[ax], tl[ax], q, dt); }
      const par = sel < 0 ? 1.5 : .5;
      cam.position.set(pos.x + pt.x * par, pos.y - pt.y * par * .5, pos.z); cam.lookAt(look);
      cells.forEach((k, i) => {
        const on = i === sel || i === hot; k.k = damp(k.k, on ? 1 : 0, 5, dt);
        if (on && animate) k.turn = (k.turn || 0) + dt * .55 * k.k; else if (k.turn) k.turn = damp(k.turn, Math.round(k.turn / 6.2832) * 6.2832, 2.6, dt);
        k.spin.rotation.y = k.rest + (k.it.type === 'plate' ? Math.sin(k.turn || 0) * .5 : k.it.type === 'box' ? Math.sin(k.turn || 0) * .14 : (k.turn || 0));
        k.open = damp(k.open, i === sel ? 1 : 0, 2.6, dt); k.obj.userData.open?.(k.open * .62);
      });
    },
    after() {
      cam.updateMatrixWorld();
      onFrame?.(cells.map((k) => {
        const a = new Vector3(k.x - NW / 2, k.y + NA, 0).project(cam), b = new Vector3(k.x + NW / 2, k.y, 0).project(cam);
        return {x: (a.x + 1) / 2 * w, y: (1 - a.y) / 2 * h, w: (b.x - a.x) / 2 * w, h: (a.y - b.y) / 2 * h};
      }), sel);
    }
  });
  const go = () => { settled = 0; e.touch(v); };
  canvas.parentElement.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse' || !animate) return; const b = canvas.getBoundingClientRect(); pt.x = (ev.clientX - b.left) / b.width - .5; pt.y = (ev.clientY - b.top) / b.height - .5; });
  return {
    view: v,
    select(i) { sel = i; aim(); go(); },
    hover(i) { hot = i; go(); },
    tint(i, c) { cells[i].obj.userData.retint(c); go(); }
  };
}

/* ─────────────────────────── from clay to vase, driven by scroll ─────────────────────────── */

const LUMP = {base: [[0, 0], [.95, 0]], outer: [[.95, 0], [1.16, .12], [1.26, .42], [1.2, .8], [.98, 1.15], [.62, 1.4], [.2, 1.5]], inner: [[.2, 1.5], [.1, 1.505], [0, 1.505]]};
const CYL = {base: [[0, 0], [.72, 0]], outer: [[.72, 0], [.78, .05], [.76, .4], [.7, 1.2], [.68, 2], [.72, 2.6], [.78, 2.86], [.8, 2.9]], inner: [[.8, 2.9], [.74, 2.92], [.62, 2.6], [.56, 1.6], [.5, .5], [0, .35]]};
const prof3 = (P) => profile([{pts: sample(P.base, 2), v: [0, .004]}, {pts: sample(P.outer, 90), v: [.004, .985]}, {pts: sample(P.inner, 26), v: [.985, .99]}]);

export async function craft(canvas, {tint, onShow, onLost, animate = true}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .55;
  const stage = new Group(); stage.position.y = -2.05; scene.add(stage);
  sun(scene, {x: -5, y: 8, z: 6, k: 2.7, size: 5});
  const kiln = new PointLight('#ff7a22', 0, 14, 1.6); kiln.position.set(0, 1.2, 3.2); stage.add(kiln);
  const wheel = new Group();
  const stone = new Mesh(new CylinderGeometry(2.25, 2.2, .2, 96), new MeshStandardMaterial({color: '#6d5a45', roughness: .8, bumpMap: T.clay(false, 512, 256).bumpMap, bumpScale: 1})); stone.position.y = -.11;
  stone.castShadow = stone.receiveShadow = true;
  const hoop = new Mesh(new TorusGeometry(2.25, .035, 10, 120), brass()); hoop.rotation.x = Math.PI / 2; hoop.position.y = -.05;
  const mark = new Mesh(new TorusGeometry(1.5, .012, 8, 100), new MeshStandardMaterial({color: '#3f3022'})); mark.rotation.x = Math.PI / 2; mark.position.y = -.004;
  wheel.add(stone, hoop, mark); stage.add(wheel);
  const base = new Mesh(new CylinderGeometry(.55, 1.25, 1.1, 64), plaster('#e9dcc2')); base.position.y = -.78; base.castShadow = base.receiveShadow = true; stage.add(base);
  const floor = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({opacity: .17, color: '#5b4526'})); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.33; floor.receiveShadow = true; stage.add(floor);
  await breathe();

  const keys = [prof3(LUMP), prof3(CYL), vaseProfile()], cur = keys[0].map((p) => [...p]), geo = lathe(cur, 96), res = RES() / 2;
  const low = new Plane(new Vector3(0, 1, 0), 0), high = new Plane(new Vector3(0, -1, 0), 0), gLow = new Plane(new Vector3(0, -1, 0), 0), cLow = new Plane(new Vector3(0, 1, 0), 0);
  const std = (t, o) => new MeshStandardMaterial({...t, metalness: 1, roughness: 1, bumpScale: 2.2, ...o});
  const plain = std(T.clay(false), {clippingPlanes: [high]}); await breathe();
  const carved = std(T.clay(true, res * 1.5, res * .75), {clippingPlanes: [low, cLow], bumpScale: 3.4}); await breathe();
  const glaze = std(T.vaseGlaze(tint, res * 2, res), {clippingPlanes: [gLow], emissive: new Color('#ff5a14'), emissiveIntensity: 0, bumpScale: 1.4}); await breathe();
  const pot = new Group(); for (const m of [plain, carved, glaze]) { const o = new Mesh(geo, m); o.castShadow = o.receiveShadow = true; pot.add(o); }
  const rim = new Mesh(new TorusGeometry(.655, .024, 12, 96), brass()); rim.rotation.x = Math.PI / 2; rim.position.y = 3.79; pot.add(rim);
  const seam = new Mesh(new TorusGeometry(1, .02, 8, 96), new MeshBasicMaterial({color: '#ffb35c', transparent: true, blending: AdditiveBlending})); seam.rotation.x = Math.PI / 2; pot.add(seam);
  wheel.add(pot);

  const cam = new PerspectiveCamera(26, 1, 1, 60); let target = 0, p = 0, lastP = -1, spin = 0, dist = 15;
  const radiusAt = (y) => { let r = .5; for (let i = 3; i < 90; i++) if (cur[i][1] <= y) r = cur[i][0]; return r; };
  const v = e.add({
    canvas, scene, camera: cam, onShow, onLost,
    active: () => animate,
    resize(w, h) { dist = Math.max(6.6, 5.7 / (w / h)) / 2 / Math.tan(13 * Math.PI / 180) + 1; },
    update(dt) {
      p = animate ? damp(p, target, 5, dt) : target;
      // 0–.22 lump → .22–.36 opened cylinder → .36–.5 vase → .5–.7 carving → .74–1 glaze and fire
      const a = smoothstep(p, .1, .28), b = smoothstep(p, .28, .47);
      const cut = lerp(-.1, 4, 1 - smoothstep(p, .5, .68)), dip = lerp(-.15, 4.05, smoothstep(p, .74, .93));
      if (Math.abs(p - lastP) > .0004) {
        for (let i = 0; i < cur.length; i++) for (const c of [0, 1]) cur[i][c] = lerp(lerp(keys[0][i][c], keys[1][i][c], a), keys[2][i][c], b);
        const k = 1 - a; shape(geo, cur, k > .01 ? (th, y) => 1 + k * (.035 * Math.sin(th * 3 + y * 2) + .025 * Math.sin(th * 5 - y * 3)) : null); lastP = p;
      }
      const spinning = p < .49 ? 1 : p < .72 ? .16 : .1; spin += dt * lerp(.35, 7, spinning) * (animate ? 1 : 0); wheel.rotation.y = spin;
      const wy = stage.position.y; high.constant = cut + wy; low.constant = -(cut + wy); cLow.constant = -(dip + wy); gLow.constant = dip + wy;
      carved.visible = p > .49; glaze.visible = p > .73;
      const heat = smoothstep(p, .74, .84) * (1 - smoothstep(p, .9, .985)); glaze.emissiveIntensity = heat * .55; kiln.intensity = heat * 46;
      rim.visible = p > .935; seam.visible = p > .745 && p < .925; seam.position.y = dip; seam.scale.setScalar(radiusAt(dip) + .01); seam.scale.z = 1;
      const orbit = lerp(-.35, .4, p); cam.position.set(Math.sin(orbit) * dist, lerp(5.2, 2.4, b), Math.cos(orbit) * dist); cam.lookAt(0, lerp(-1.1, -.35, a) , 0);
    }
  });
  return {view: v, progress(x) { target = clamp(x, 0, 1); if (v.visible) e.touch(v); }};
}

/* ─────────────────────────── product turntable ─────────────────────────── */

const POSE = {vase: {el: .2, yaw: .2, h: 3.8, w: 2.2}, ewer: {el: .16, yaw: -.35, h: 4.2, w: 1.8}, bowl: {el: .52, yaw: .2, h: 1.25, w: 2.8}, lamp: {el: .1, yaw: 0, h: 4.8, w: 2.6}, plate: {el: .12, yaw: -.3, h: 3.1, w: 3}, box: {el: .42, yaw: -.55, h: 1.66, w: 2.85}};

function framing(type, aspect, pad = 1.36) {
  const P = POSE[type], fov = 26 * Math.PI / 180, vh = P.h * Math.cos(P.el) + P.w * Math.sin(P.el), vw = type === 'box' ? 3.3 : P.w;
  return {...P, mid: P.h / 2, dist: Math.max(vh * pad, vw * pad / aspect) / 2 / Math.tan(fov / 2) + P.w / 2};
}

export async function viewer(canvas, {type, tint, spots = [], onFrame, onShow, onLost, onZoom, animate = true}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .78;
  const table = new Group(), obj = piece(type, tint, RES()); await breathe();
  const holder = new Group(); holder.add(obj); if (type === 'ewer') obj.position.x = -.14; table.add(holder); scene.add(table);
  const R = Math.max(1.55, POSE[type].w * .74);
  const plinth = new Mesh(new CylinderGeometry(R, R * 1.03, .16, 128), plaster('#f6eedd')); plinth.position.y = -.085; plinth.receiveShadow = plinth.castShadow = true;
  const hoop = new Mesh(new TorusGeometry(R, .018, 10, 128), brass()); hoop.rotation.x = Math.PI / 2; hoop.position.y = -.012;
  const floor = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({opacity: .16, color: '#4d3b1f'})); floor.rotation.x = -Math.PI / 2; floor.position.y = -.17; floor.receiveShadow = true;
  table.add(plinth, hoop); scene.add(floor); sun(scene, {x: -4, y: 7.5, z: 5.5, k: 2.5, size: 4.4});

  // dimension lines, true to the printed centimetres
  const dims = new Group(), P = POSE[type], lm = new LineBasicMaterial({color: '#0f5a51'});
  const seg = (...pts) => dims.add(new Line(new BufferGeometry().setFromPoints(pts.map((q) => new Vector3(...q))), lm));
  const X = P.w / 2 + .3, Z = P.w / 2 + .32, hw = (type === 'plate' ? 3 : type === 'ewer' ? 1.8 : P.w) / 2, hy = type === 'bowl' ? 1.2 : type === 'box' ? 1.6 : type === 'plate' ? 0 : P.h;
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
      const d = F.dist / zoom; cam.position.set(0, F.mid + Math.sin(el) * d, Math.cos(el) * d); cam.lookAt(0, F.mid - .04 * P.h, 0);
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
    open(on) { openT = on ? 1 : 0; if (on) et = Math.max(et, .55); go(); },
    face(i) { const s = local[i]; const a = Math.atan2(s.n.x, s.n.z), base = -a; yt = base + Math.round((yaw - base) / 6.2832) * 6.2832; auto = false; vel = 0; zoomTo(openT ? 1 : 1.35); }
  };
}

/* ─────────────────────────── static bakes (tools/render.mjs only) ─────────────────────────── */

export function still(type, tint, w, h, {pad = 1.3, open = 0, yaw, el} = {}) {
  const e = getEngine(), scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .78;
  const F = framing(type, w / h, pad), obj = piece(type, tint, 2048), g = new Group(); g.add(obj); if (type === 'ewer') obj.position.x = -.14;
  g.rotation.y = yaw ?? F.yaw; obj.userData.open?.(open); scene.add(g, contact(F.w * .62, .34));
  const floor = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({opacity: .2, color: '#4d3b1f'})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  sun(scene, {x: -4, y: 7.5, z: 5.5, k: 2.5, size: 4.4});
  const E = el ?? F.el, cam = new PerspectiveCamera(26, w / h, .5, 80); cam.position.set(0, F.mid + Math.sin(E) * F.dist, Math.cos(E) * F.dist); cam.lookAt(0, F.mid - .03 * F.h, 0);
  return e.still(scene, cam, w, h);
}
