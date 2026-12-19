/**
 * MOSTAFA — hero depth stage (WebGL, lightweight).
 * A point-field "night wave" that echoes the bokeh street lights of the portrait.
 * Progressive enhancement: no canvas support, no WebGL, saveData or
 * prefers-reduced-motion simply leaves the static photograph in place.
 */
const VERT = `
attribute vec3 aPos;
uniform mat4 uMVP;
uniform float uTime;
uniform vec2 uMouse;
uniform float uDpr;
varying float vFade;
varying float vLift;

void main() {
  vec3 p = aPos;
  float wave = sin(p.x * 1.15 + uTime * 0.55) * 0.26
             + sin(p.z * 1.55 - uTime * 0.4) * 0.2
             + sin((p.x + p.z) * 0.75 + uTime * 0.22) * 0.16;
  p.y += wave + uMouse.y * 0.12;
  p.x += uMouse.x * 0.22;

  vec4 clip = uMVP * vec4(p, 1.0);
  gl_Position = clip;

  float depth = clamp(1.0 - (p.z + 2.4) / 5.2, 0.0, 1.0);
  vFade = 0.06 + depth * 0.5;
  vLift = wave * 1.6 + 0.4;
  gl_PointSize = clamp((1.1 + vLift) * uDpr * (2.2 / max(clip.w, 0.4)), 0.7, 5.5);
}
`;

const FRAG = `
precision mediump float;
uniform vec3 uAccent;
uniform vec3 uCool;
varying float vFade;
varying float vLift;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float alpha = smoothstep(0.5, 0.08, d) * vFade;
  vec3 col = mix(uCool, uAccent, clamp(vLift, 0.0, 1.0));
  gl_FragColor = vec4(col, alpha);
}
`;

function mat4Perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye, target, up) {
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
}

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
function multiply(a, b) {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
      out[i * 4 + j] = s;
    }
  }
  return out;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createStage(canvas) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || {};
  if (reduced || conn.saveData) return null;

  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "low-power" })
    || canvas.getContext("experimental-webgl", { alpha: true });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const NX = 92;
  const NZ = 58;
  const verts = new Float32Array(NX * NZ * 3);
  let k = 0;
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      verts[k++] = ((i / (NX - 1)) * 2 - 1) * 3.3;
      verts[k++] = 0;
      verts[k++] = ((j / (NZ - 1)) * 2 - 1) * 2.3;
    }
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

  const uMVP = gl.getUniformLocation(program, "uMVP");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uMouse = gl.getUniformLocation(program, "uMouse");
  const uDpr = gl.getUniformLocation(program, "uDpr");
  const uAccent = gl.getUniformLocation(program, "uAccent");
  const uCool = gl.getUniformLocation(program, "uCool");

  // pull colours from the design tokens so the stage never drifts from the brand
  const styles = getComputedStyle(document.documentElement);
  const hex2rgb = (hex, fallback) => {
    const clean = (hex || "").trim().replace("#", "");
    if (clean.length !== 6) return fallback;
    return [parseInt(clean.slice(0, 2), 16) / 255, parseInt(clean.slice(2, 4), 16) / 255, parseInt(clean.slice(4, 6), 16) / 255];
  };
  const accent = hex2rgb(styles.getPropertyValue("--accent-strong"), [0.94, 0.74, 0.41]);
  const cool = hex2rgb(styles.getPropertyValue("--depth-2"), [0.29, 0.29, 0.32]);
  gl.uniform3fv(uAccent, accent);
  gl.uniform3fv(uCool, cool);

  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);

  const eye = [0, 0.95, 2.55];
  const target = [0, -0.05, 0];
  const view = mat4LookAt(eye, target, [0, 1, 0]);

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 1;
  let height = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uDpr, dpr);
  }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (event) => {
    mouse.tx = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (event.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let raf = 0;
  let running = false;
  const start = performance.now();

  function frame(now) {
    const t = (now - start) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.045;
    mouse.y += (mouse.ty - mouse.y) * 0.045;

    const aspect = width / height;
    const proj = mat4Perspective((52 * Math.PI) / 180, aspect, 0.1, 12);
    const mvp = multiply(proj, view);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uMVP, false, mvp);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.POINTS, 0, NX * NZ);

    if (running) raf = requestAnimationFrame(frame);
  }

  resize();
  const ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);
  else window.addEventListener("resize", resize);

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !running) {
        running = true;
        canvas.classList.add("is-live");
        raf = requestAnimationFrame(frame);
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    }
  }, { threshold: 0.01 });
  io.observe(canvas);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
      canvas.classList.remove("is-live");
    } else if (!document.hidden && canvas.getBoundingClientRect().top < window.innerHeight) {
      running = true;
      canvas.classList.add("is-live");
      raf = requestAnimationFrame(frame);
    }
  });

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(raf);
    canvas.classList.remove("is-live");
  });

  return { destroy() { running = false; cancelAnimationFrame(raf); io.disconnect(); } };
}
