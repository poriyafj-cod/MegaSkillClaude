/** Minimal WebGL2 renderer for the garment scenes — no dependencies, low-power prefs,
 *  two-sided derivative lighting (winding-independent), depth test, no MSAA on coarse pointers. */
export type RGB = [number, number, number];

export type GL = {
  setIndices(idx: Uint16Array): void;
  setPositions(pos: Float32Array): void;
  setSize(cssW: number, cssH: number, dpr: number): void;
  draw(mvp: Float32Array, tint: RGB, rim: RGB): void;
  dispose(): void;
};

const VS = `#version 300 es
in vec3 aPos;
uniform mat4 uMVP;
out vec3 vP;
void main() {
  vec4 p = uMVP * vec4(aPos, 1.0);
  vP = p.xyz;
  gl_Position = p;
}`;

const FS = `#version 300 es
precision mediump float;
in vec3 vP;
uniform vec3 uTint;
uniform vec3 uRim;
out vec4 o;
void main() {
  vec3 N = normalize(cross(dFdx(vP), dFdy(vP)));
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vP);
  vec3 L1 = normalize(vec3(-0.55, 0.75, 0.62));
  vec3 L2 = normalize(vec3(0.62, -0.18, 0.35));
  float d = max(dot(N, L1), 0.0) * 1.15 + max(dot(N, L2), 0.0) * 0.35;
  vec3 col = uTint * (0.45 + d);
  float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.1);
  col += uRim * fres * 0.6;
  o = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    throw new Error('shader compile failed');
  }
  return sh;
}

export function createGL(canvas: HTMLCanvasElement): GL | null {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: !window.matchMedia('(pointer: coarse)').matches,
      depth: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  let program: WebGLProgram;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link failed');
  } catch {
    return null;
  }

  const aPos = gl.getAttribLocation(program, 'aPos');
  const uMVP = gl.getUniformLocation(program, 'uMVP');
  const uTint = gl.getUniformLocation(program, 'uTint');
  const uRim = gl.getUniformLocation(program, 'uRim');

  const vbo = gl.createBuffer()!;
  const ibo = gl.createBuffer()!;
  let indexCount = 0;
  let posCapacity = 0;
  let disposed = false;

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  return {
    setIndices(idx) {
      if (disposed) return;
      const g = gl!;
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ibo);
      g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
      indexCount = idx.length;
    },
    setPositions(pos) {
      if (disposed) return;
      const g = gl!;
      g.bindBuffer(g.ARRAY_BUFFER, vbo);
      if (pos.length > posCapacity) {
        posCapacity = pos.length;
        g.bufferData(g.ARRAY_BUFFER, pos, g.DYNAMIC_DRAW);
      } else {
        g.bufferSubData(g.ARRAY_BUFFER, 0, pos);
      }
    },
    setSize(cssW, cssH, dpr) {
      if (disposed) return;
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    },
    draw(mvp, tint, rim) {
      if (disposed || !indexCount) return;
      const g = gl!;
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.useProgram(program);
      g.bindBuffer(g.ARRAY_BUFFER, vbo);
      g.enableVertexAttribArray(aPos);
      g.vertexAttribPointer(aPos, 3, g.FLOAT, false, 0, 0);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ibo);
      g.uniformMatrix4fv(uMVP, false, mvp);
      g.uniform3fv(uTint, tint);
      g.uniform3fv(uRim, rim);
      g.drawElements(g.TRIANGLES, indexCount, g.UNSIGNED_SHORT, 0);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      const g = gl!;
      g.deleteBuffer(vbo);
      g.deleteBuffer(ibo);
      g.deleteProgram(program);
      g.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
