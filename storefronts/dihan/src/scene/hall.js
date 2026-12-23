// تالار: one long wall, walked by scrolling. Everything in it is at true relative scale (1 unit = 10 cm).
import {
  BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Fog, Group, HalfFloatType, LinearMipmapLinearFilter, MathUtils, Matrix4, Mesh, MeshStandardMaterial,
  Path, PerspectiveCamera, PlaneGeometry, Scene, Shape, SpotLight, Vector3, WebGLRenderTarget
} from 'three';
import {breathe, getEngine} from './engine.js';
import {along, cascade, cloth, load} from './hangings.js';
import {brass, lathe, mesh, piece, profile, sample} from './models.js';
import {plaster, RES} from './views.js';

const {damp, clamp, lerp, smootherstep} = MathUtils, PI = Math.PI;
const NIGHT = '#081c1f', WALL = '#2c5560', STONE = '#223238';

/** Four-centred Persian arch on a Path/Shape; base centre at (x,y). */
function arch(p, x, y, w, spring, apex) {
  const a = w / 2, r = apex - spring;
  p.moveTo(x - a, y); p.lineTo(x - a, y + spring);
  p.bezierCurveTo(x - a, y + spring + r * .66, x - a * .4, y + spring + r * .8, x, y + apex);
  p.bezierCurveTo(x + a * .4, y + spring + r * .8, x + a, y + spring + r * .66, x + a, y + spring);
  p.lineTo(x + a, y); p.lineTo(x - a, y); return p;
}
const slab = (s, depth, mat, z, bevel = .12) => { const o = new Mesh(new ExtrudeGeometry(s, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 56}), mat); o.position.z = z; o.castShadow = o.receiveShadow = true; return o; };
const block = (w, h, d, mat, x, y, z) => { const o = new Mesh(new BoxGeometry(w, h, d), mat); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o; };

// The visit, right to left. at: object centre on the wall; H/W: the height and width of wall that must stay in frame.
const X = {carpet: 0, silk: -62, rug: -116, tableau: -166, kilim: -212, bronze: -258, copper: -304, old: -352};
export const STOPS = [
  {k: 'hero', look: [X.carpet, 13, 4], H: 33.5, W: 27, el: .17, light: 0},
  {k: 'carpet', look: [X.carpet - 1, 7.6, 5], H: 17, W: 18, el: .36, yaw: .5, light: 0},
  {k: 'silk', look: [X.silk, 9.8, 0], H: 21, W: 13, el: .06, light: 1},
  {k: 'rug', look: [X.rug, 1, 12], H: 19, W: 17, el: .72, yaw: -.32, light: 2},
  {k: 'tableau', look: [X.tableau, 14.5, 0], H: 15.5, W: 11, el: .03, yaw: .16, light: 3},
  {k: 'kilim', look: [X.kilim, 9, 3], H: 23, W: 16.5, el: .16, yaw: -.3, light: 4},
  {k: 'bronze', look: [X.bronze, 14.5, 0], H: 13.6, W: 9.5, el: .02, yaw: -.24, light: 5},
  {k: 'copper', look: [X.copper, 10.1, 4], H: 6, W: 8.9, el: .34, light: 6},
  {k: 'old', look: [X.old, 11.1, 3], H: 9.5, W: 20, Wt: 17.4, el: .14, light: 7}
];

function build(scene, tints) {
  const wall = plaster(WALL, .05, 3), deep = plaster('#244851', .05, 3), stone = Object.assign(plaster(STONE, .08, .35), {roughness: .32, envMapIntensity: 1}), night = plaster('#1f3f47', .08, 1.2);
  const face = new Shape(); face.moveTo(70, 0); face.lineTo(70, 74); face.lineTo(-430, 74); face.lineTo(-430, 0); face.lineTo(70, 0);
  const niches = [[X.carpet, 30, 17.5, 28], [X.silk, 14.5, 13.5, 20.5], [X.kilim, 21, 15, 24], [X.copper, 29, 16, 26], [X.old, 45, 16, 29]];
  for (const [x, w, s, a] of niches) {
    face.holes.push(arch(new Path(), x, .001, w, s, a));
    const rim = arch(new Shape(), x, 0, w + .42, s + .1, a + .27); rim.holes.push(arch(new Path(), x, .001, w + .18, s, a + .09)); scene.add(slab(rim, .1, brass(), .12, 0));
    const back = new Mesh(new PlaneGeometry(w + 2, a + 2), deep); back.position.set(x, a / 2, -5); back.receiveShadow = true; scene.add(back);
  }
  scene.add(slab(face, 5, wall, -5));
  const skirt = [[70, X.carpet + 15.2]]; niches.forEach(([x, w], i) => skirt.push([x - w / 2 - .2, i < niches.length - 1 ? niches[i + 1][0] + niches[i + 1][1] / 2 + .2 : -430]));
  skirt.forEach(([a, b]) => scene.add(block(Math.abs(a - b), 1.5, .5, night, (a + b) / 2, 0, .3)));

  // Columns stand between the viewer and the wall, so the walk has a near and a far.
  const col = lathe(profile([{pts: [[0, 0], [2.1, 0], [2.1, .5]], v: [0, .02]}, {pts: sample([[2.1, .5], [2, .9], [1.62, 1.2], [1.7, 1.6], [1.42, 2]], 24), v: [.02, .06]}, {pts: [[1.42, 2], [1.4, 20], [1.3, 40], [1.26, 60]], v: [.06, 1]}]), 40);
  for (const x of [22, -33, -91, -141, -189, -235, -281, -324, -384]) { const c = mesh(col, night, x, 0, 34); c.castShadow = false; const r = mesh(new CylinderGeometry(1.48, 1.48, .16, 40), brass(), x, 2.05, 34); scene.add(c, r); }

  const table = (w, h, d, x, z) => { scene.add(block(w, h, d, stone, x, 0, z)); const t = block(w + .08, .07, d + .08, brass(), x, h - .42, z); scene.add(t); };
  const bar = (w, x, y, z, r = .16) => { const o = mesh(new CylinderGeometry(r, r, w, 20), brass(), x, y, z); o.rotation.z = PI / 2; scene.add(o); return o; };
  return [
    () => { // the great carpet: down the wall, over the floor, towards you
      const c = cloth({w: 20, h: 30, image: 'carpet', fringe: .9, wave: .006, th: .13}), V = 14.5, r = 3; c.userData.drape(cascade(V, r), (s) => clamp((V - s) / 8, 0, 1), false); c.position.set(X.carpet, 0, -1.2); scene.add(c); bar(23, X.carpet, V + r + .1, -1.15, .2);
    },
    () => { const c = cloth({w: 8, h: 12, image: 'silk', kind: 'silk', fringe: .55, wave: .016, th: .05, warp: '#e9d9ae'}); c.userData.drape((s) => [16 - s, 0], () => 1, false); c.position.set(X.silk, 0, -3.4); scene.add(c); bar(9.6, X.silk, 16.05, -3.35, .11); },
    () => {
      table(15.5, 1, 20.5, X.rug, 12); const c = cloth({w: 10, h: 15, image: 'rug', fringe: .7, wave: .008, th: .11, warp: '#c9b58c'});
      // one corner of the far end lifts in a soft roll, so the thickness of the pile shows
      c.userData.drape((s) => [1.01 + Math.max(0, .5 * Math.exp(-((s - 3.2) ** 2) / .5)), s], () => 0, true); c.position.set(X.rug, 0, 4.5); scene.add(c);
    },
    () => { const p = piece('tableau', tints.tableau, 1024); p.userData.strut.visible = false; p.userData.body.rotation.x = 0; p.position.set(X.tableau, 14.5 - 4.83, .35); scene.add(p); picture(X.tableau, 20.6); },
    () => {
      table(15.5, 4.6, 6.4, X.kilim, 0);
      const top = 4.63, pts = [[17.4, -4.1]], z1 = 3.25; const turn = (cy, cz, r, a0, a1) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; pts.push([cy + Math.sin(a) * r, cz + Math.cos(a) * r]); } };
      turn(top + 1.6, -2.5, 1.6, PI, PI * 1.5); turn(top - .5, z1 - .45, .5, PI / 2, 0); pts.push([-6, z1 + .05]);
      const c = cloth({w: 12, h: 18, image: 'kilim', kind: 'flat', fringe: .9, wave: .009, th: .05, warp: '#d9c8a0'}), hang = 17.4 - top - 1.6; c.userData.drape(along(pts), (s) => clamp((hang - s) / 5, 0, 1), false); c.position.x = X.kilim; scene.add(c); bar(14, X.kilim, 17.45, -4.05, .12);
    },
    () => { const p = piece('bronze', tints.bronze, 1024); p.userData.strut.visible = false; p.userData.body.rotation.x = 0; p.position.set(X.bronze, 14.5 - 3.9, .15); scene.add(p); picture(X.bronze, 19.6); },
    () => { table(24, 9, 7, X.copper, 2); const a = piece('nuts', tints.nuts, RES() / 2), b = piece('fruit', tints.fruit, RES() / 2); a.position.set(X.copper + 2.35, 9, 3); b.position.set(X.copper - 2.2, 9, 3); a.rotation.y = .3; b.rotation.y = .16; shelf(a, b); },
    () => {
      table(38, 9, 6, X.old, 1); const row = [['lamp', 7.3, .8], ['vase', 4.3, 1.4], ['box', 1.2, 1.9], ['plate', -1.95, .7], ['ewer', -4.9, 1.2], ['bowl', -7.6, 1.8]];
      for (const [t, x, z] of row) { const p = piece(t, tints[t], 1024); p.position.set(X.old + x, 9, z); p.rotation.y = t === 'box' ? -.3 : t === 'ewer' ? -.35 : 0; p.traverse((o) => { if (o.isPointLight) o.intensity = 14; if (t === 'lamp' && o.material?.alphaTest) o.material.emissiveIntensity = o.material.color.r > .99 ? 1.7 : .3; }); shelf(p); }
    }
  ];
  // Pieces on a plinth stay out of the floor's reflection: on a tall screen it would double them right behind the caption.
  function shelf(...o) { o.forEach((p) => { p.traverse((n) => n.layers.set(1)); scene.add(p); }); }
  function picture(x, y) { bar(4.6, x, y, 2.6, .17); const arm = mesh(new CylinderGeometry(.06, .06, 2.7, 10), brass(), x, y, 1.3); arm.rotation.x = PI / 2; scene.add(arm); }
}

/** Polished stone: a second, mirrored view of the hall, blurred by its own mip chain. */
function mirror(scene, e) {
  const rt = new WebGLRenderTarget(16, 16, {type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter}), M = {value: new Matrix4()}, m = plaster('#0e2f35', .06, .5); m.roughness = .5;
  m.onBeforeCompile = (s) => {
    s.uniforms.tRef = {value: rt.texture}; s.uniforms.mRef = M;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mRef; varying vec4 vRef;').replace('#include <project_vertex>', '#include <project_vertex>\nvRef = mRef * modelMatrix * vec4(position, 1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRef; varying vec4 vRef;').replace('#include <opaque_fragment>', `
      vec2 ruv = vRef.xy / vRef.w + normal.xz * .012; float fr = .14 + .6 * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.);
      vec3 rc = textureLod(tRef, ruv, 1.6).rgb * .5 + textureLod(tRef, ruv + vec2(0., .006), 2.8).rgb * .3 + textureLod(tRef, ruv - vec2(0., .01), 3.6).rgb * .2;
      outgoingLight += min(rc, vec3(3.)) * fr;
      #include <opaque_fragment>`);
  };
  const floor = new Mesh(new PlaneGeometry(560, 130), m); floor.rotation.x = -PI / 2; floor.position.set(-180, 0, 55); floor.receiveShadow = true; scene.add(floor);
  const cam = new PerspectiveCamera(), bias = new Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), dir = new Vector3();
  return {
    size(w, h) { rt.setSize(Math.max(8, Math.round(w / 2)), Math.max(8, Math.round(h / 2))); },
    draw(main) {
      main.updateMatrixWorld(); main.getWorldDirection(dir); cam.position.copy(main.position); cam.position.y *= -1; cam.up.set(0, -1, 0); dir.y *= -1; cam.lookAt(dir.add(cam.position)); cam.updateMatrixWorld();
      cam.projectionMatrix.copy(main.projectionMatrix); cam.projectionMatrixInverse.copy(main.projectionMatrixInverse); M.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      floor.visible = false; e.renderer.setRenderTarget(rt); e.renderer.clear(); e.renderer.render(scene, cam); e.renderer.setRenderTarget(null); floor.visible = true;
    }
  };
}

export async function hall(canvas, {tints, at = 0, onShow, onLost, animate = true}) {
  const e = getEngine(); await load(['carpet', 'silk', 'rug', 'tableau', 'kilim', 'bronze', 'nuts']);
  const scene = new Scene(); scene.environment = e.env; scene.environmentIntensity = .26; scene.background = new Color(NIGHT); scene.fog = new Fog(NIGHT, 90, 230);
  for (const make of build(scene, tints)) { await breathe(); make(); }
  scene.traverse((o) => { const m = o.material; if (m?.metalness > .5) { m.envMap = e.env; m.envMapIntensity = .95; } });
  const mir = mirror(scene, e);

  // Two lamps take turns: one stays on the piece you are leaving while the other comes up on the next.
  const lamps = [0, 1].map(() => { const l = new SpotLight('#fff1dc', 0, 0, .36, .85, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 6; l.shadow.bias = -.0022; l.shadow.normalBias = .16; l.shadow.camera.near = 12; l.shadow.camera.far = 120; scene.add(l, l.target); return l; });
  const bays = Object.values(X), reach = [.42, .3, .32, .24, .32, .22, .24, .34];
  const cam = new PerspectiveCamera(26, 1, 4, 320); cam.layers.enable(1);
  const tan = Math.tan(13 * PI / 180), pt = {x: 0, y: 0}, s = {x: 0, y: 0, p: at};
  let lit = '', w = 1, h = 1, goal = at, settled = 0, frames = [];
  const pos = new Vector3(), look = new Vector3();
  function frame(st) {
    const a = w / h, tall = a < 1, [lx, ly, lz] = st.look, space = tall ? .62 : .84; // share of the screen left for the piece, beside or above its caption
    const d = Math.max(st.H / (tall ? space : 1), (tall && st.Wt || st.W) / (a * (tall ? .96 : .62))) / 2 / tan, el = st.el || 0, yaw = st.yaw || 0;
    return {look: new Vector3(lx, ly, lz), pos: new Vector3(lx + Math.sin(yaw) * Math.cos(el) * d, ly + Math.sin(el) * d, lz + Math.cos(yaw) * Math.cos(el) * d), ox: tall ? 0 : .17, oy: tall ? .17 : 0};
  }
  const v = e.add({
    canvas, scene, camera: cam, onShow, onLost,
    active: () => settled < 1.2,
    resize(W, H) { w = W; h = H; frames = STOPS.map(frame); mir.size(canvas.width, canvas.height); settled = 0; },
    update(dt) {
      s.p = animate ? damp(s.p, goal, 5.5, dt) : goal; s.x = damp(s.x, pt.x, 3, dt); s.y = damp(s.y, pt.y, 3, dt);
      if (animate && (Math.abs(s.p - goal) > .001 || Math.abs(s.x - pt.x) + Math.abs(s.y - pt.y) > .01)) settled = 0; else settled += dt;
      const i = Math.min(STOPS.length - 1, Math.floor(s.p)), j = Math.min(STOPS.length - 1, i + 1), A = frames[i], B = frames[j], k = smootherstep(s.p - i, .12, .88);
      pos.lerpVectors(A.pos, B.pos, k); look.lerpVectors(A.look, B.look, k);
      const far = STOPS[i].light !== STOPS[j].light ? Math.sin(k * PI) : 0; pos.z = Math.max(pos.z + far * 8, lerp(pos.z, 58, far)); pos.y = Math.max(pos.y, 2.5);
      const dd = pos.distanceTo(look); pos.x += s.x * dd * .05; pos.y = Math.max(2, pos.y - s.y * dd * .025);
      cam.position.copy(pos); cam.lookAt(look); cam.setViewOffset(w, h, lerp(A.ox, B.ox, k) * w, lerp(A.oy, B.oy, k) * h, w, h);
      const la = STOPS[i].light, lb = STOPS[j].light;
      lamps.forEach((l, n) => {
        const bay = la % 2 === n ? la : lb % 2 === n ? lb : -1, on = la === lb ? (bay === la ? 1 : 0) : bay === la ? 1 - smootherstep(k, .3, .8) : smootherstep(k, .2, .7);
        if (bay < 0) { l.intensity = 0; return; }
        const x = bays[bay], y = STOPS.find((q) => q.light === bay).look[1]; l.position.set(x + 20, 52, 46); l.target.position.set(x - .5, bay === 0 ? 11 : bay === 2 ? 1 : y, 3); l.target.updateMatrixWorld(); l.angle = reach[bay]; l.intensity = on * 4.6;
      });
      // Nothing in the hall moves, so shadows are redrawn only when a lamp changes place.
      const S = e.renderer.shadowMap, now = `${la % 2 ? lb : la}/${la % 2 ? la : lb}`; S.autoUpdate = false; if (now !== lit || !v.shown) { lit = now; S.needsUpdate = true; }
      const due = S.needsUpdate; S.needsUpdate = false; mir.draw(cam); S.needsUpdate = due; // the lamps cast from what the visitor sees
    }
  });
  if (animate) addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse' || !v.visible) return; pt.x = ev.clientX / innerWidth - .5; pt.y = ev.clientY / innerHeight - .5; settled = 0; e.wake(); }, {passive: true});
  return {view: v, go(p) { goal = clamp(p, 0, STOPS.length - 1); if (Math.abs(goal - s.p) > .0005) { settled = 0; if (v.visible) e.touch(v); } }};
}
