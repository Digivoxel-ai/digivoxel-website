// "Welcome" 3D shape: a textured sphere whose radius ripples in spiral bands.
// Drag to rotate (with easing).
import { createGL, program, loadTexture, visibleLoop } from "./gl.js?v=b907315d55";

const SETTINGS = {
  amplitude: 0.74,
  ripK: 9.7,
  freq: 1,
  deformSpeed: 0.05,
  zoom: 4.97,       // camera distance
  fov: 45,
  dragFactor: 0.008,
  dragEase: 0.08,
  segments: 128,
};

const VS = `
attribute vec3 position; attribute vec2 uv;
uniform mat4 uProj, uView, uModel;
uniform float uPhaseK, uAmp, uFreq, uRipK;
varying vec2 vUv; varying vec3 vNormal; varying vec3 vPos;
float hash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 10.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){
  vec3 p = position; float baseR = length(p); vec3 n = p / baseR;
  float u = 0.5 + 0.5 * atan(n.z, n.x) / 3.14159265359; u = u - floor(u);
  float v = 0.5 - asin(n.y) / 3.14159265359;
  float sc = u * 6.28318530718 * 0.5 + v * 3.14159265359;
  float pn = 0.08 * noise(n * uFreq * 0.8);
  float band = sin(uRipK * (sc + pn) + uPhaseK);
  vec3 t = n * (baseR * (1.0 + uAmp * band));
  vec4 world = uModel * vec4(t, 1.0);
  vPos = world.xyz;
  vNormal = mat3(uModel) * n;
  vUv = uv;
  gl_Position = uProj * uView * world;
}`;
const FS = `precision highp float;
uniform sampler2D uTex;
varying vec2 vUv; varying vec3 vNormal; varying vec3 vPos;
void main(){
  vec3 n = normalize(vNormal);
  vec3 base = texture2D(uTex, vUv).rgb;
  vec3 L = normalize(vec3(2.5, 3.0, 3.5));
  float hemi = 0.5 * n.y + 0.5;
  vec3 ambient = mix(vec3(0.267), vec3(1.0), hemi) * 0.7;
  float diff = max(dot(n, L), 0.0) * 0.8;
  vec3 V = normalize(vec3(0.0, 0.0, 4.97) - vPos);
  float spec = pow(max(dot(n, normalize(L + V)), 0.0), 24.0) * 0.12;
  vec3 col = base * (ambient + diff) + spec;
  gl_FragColor = vec4(col, 1.0);
}`;

function sphere(seg) {
  const pos = [], uvs = [], idx = [];
  for (let y = 0; y <= seg; y++) {
    const v = y / seg;
    for (let x = 0; x <= seg; x++) {
      const u = x / seg;
      pos.push(-Math.cos(u * Math.PI * 2) * Math.sin(v * Math.PI), Math.cos(v * Math.PI), Math.sin(u * Math.PI * 2) * Math.sin(v * Math.PI));
      uvs.push(u, 1 - v);
    }
  }
  for (let y = 0; y < seg; y++) for (let x = 0; x < seg; x++) {
    const a = y * (seg + 1) + x, b = a + seg + 1;
    if (y !== 0) idx.push(a, b, a + 1);
    if (y !== seg - 1) idx.push(b, b + 1, a + 1);
  }
  return { pos: new Float32Array(pos), uvs: new Float32Array(uvs), idx: new Uint32Array(idx) };
}

const perspective = (fov, aspect, near, far) => {
  const f = 1 / Math.tan((fov * Math.PI) / 360), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
};
const rotXY = (rx, ry) => {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
  // R = Rx * Ry (column-major)
  return [cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, 0, 1];
};

export async function initBlob(canvas, { animate = true } = {}) {
  const gl = createGL(canvas);
  if (!gl) return;
  const ext = gl.getExtension("OES_element_index_uint");
  const S = SETTINGS;
  const { p, u } = program(gl, VS, FS);
  gl.useProgram(p);
  const g = sphere(ext ? S.segments : 90);
  const bind = (data, name, size) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  bind(g.pos, "position", 3);
  bind(g.uvs, "uv", 2);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ext ? g.idx : new Uint16Array(g.idx), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  gl.uniform1f(u.uAmp, S.amplitude);
  gl.uniform1f(u.uRipK, S.ripK);
  gl.uniform1f(u.uFreq, S.freq);
  gl.uniformMatrix4fv(u.uView, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -S.zoom, 1]);
  const tex = await loadTexture(gl, canvas.dataset.texture, { repeat: true });
  gl.uniform1i(u.uTex, 0);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniformMatrix4fv(u.uProj, false, perspective(S.fov, r.width / r.height, 0.1, 100));
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // drag-to-rotate with easing
  const rot = { x: 0, y: 0, tx: 0.2, ty: 0 };
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    rot.ty += (e.clientX - drag.x) * S.dragFactor;
    rot.tx += (e.clientY - drag.y) * S.dragFactor;
    drag = { x: e.clientX, y: e.clientY };
  });
  const end = () => { drag = null; canvas.style.cursor = ""; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  let time = 0;
  const draw = (dt) => {
    time += dt * S.deformSpeed;
    if (animate) {
      const k = 1 - Math.pow(1 - S.dragEase, dt * 60);
      rot.x += (rot.tx - rot.x) * k;
      rot.y += (rot.ty - rot.y) * k;
    } else {
      rot.x = rot.tx; rot.y = rot.ty;
    }
    gl.uniform1f(u.uPhaseK, (S.ripK * time) % (Math.PI * 2));
    gl.uniformMatrix4fv(u.uModel, false, rotXY(rot.x, rot.y));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, tex.tex);
    gl.drawElements(gl.TRIANGLES, g.idx.length, ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
  };
  if (animate) visibleLoop(canvas, draw);
  else { time = 2.4; draw(0); }
}
