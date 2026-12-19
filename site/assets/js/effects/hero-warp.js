// Hero background: image with an animated sine-wave warp, masked by an angled
// band, plus a soft "push" around the mouse.
import { createGL, program, loadTexture, visibleLoop } from "./gl.js?v=b907315d55";

const SETTINGS = {
  amplitude: 0.521,
  frequency: 6.336,
  sharpness: 5.985,
  speed: 0.594,
  yStart: 1,
  maskAngle: 95.76,   // degrees
  waveAngle: 180,     // degrees
  spacerY: 0.484,
  spacerSize: 0.4755,
  spacerFeather: 0.2,
  hoverRadius: 0.3,
  hoverForce: 0.1,
  maxDpr: 1.5,
};

const VS = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `precision highp float;
uniform sampler2D uTexture;
uniform float uPhase, uAmplitude, uFrequency, uSharpness, uComplex;
uniform float uYStart, uSpacerY, uSpacerInner, uSpacerOuter;
uniform vec2 uMaskCS, uWaveCS, uMouse, uCoverScale, uCoverOffset;
uniform float uHoverRadius, uHoverForce, uAspect;
varying vec2 vUv;
float shapeWave(float v, float s) { return sign(v) * pow(abs(v), s); }
void main() {
  vec2 c = vUv - 0.5;
  vec2 uv = vUv;
  float maskY = c.x * uMaskCS.y + c.y * uMaskCS.x + 0.5;
  float topMask = 1.0 - smoothstep(uYStart - 0.2, uYStart, maskY);
  float spacer = smoothstep(uSpacerInner, uSpacerOuter, abs(maskY - uSpacerY));
  float m = topMask * spacer;
  if (m > 0.0) {
    float waveY = c.x * uWaveCS.y + c.y * uWaveCS.x + 0.5;
    float w = shapeWave(sin(waveY * uFrequency + uPhase), uSharpness) + uComplex;
    uv += uWaveCS * (w * uAmplitude * m);
  }
  vec2 toM = vec2((vUv.x - uMouse.x) * uAspect, vUv.y - uMouse.y);
  float d = length(toM);
  if (d < uHoverRadius && d > 0.0001) {
    float k = 1.0 - smoothstep(0.0, uHoverRadius, d);
    vec2 push = -(toM / d) * (k * uHoverForce);
    push.x /= uAspect;
    uv += push;
  }
  gl_FragColor = texture2D(uTexture, uv * uCoverScale + uCoverOffset);
}`;

export async function initHeroWarp(host) {
  const src = matchMedia("(max-width: 809.98px)").matches && host.dataset.srcSmall ? host.dataset.srcSmall : host.dataset.src;
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  const gl = createGL(canvas);
  if (!gl || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.remove();
    host.insertAdjacentHTML("beforeend", `<img src="${host.dataset.fallback || src}" alt="" width="3200" height="1800">`);
    return;
  }
  const { p, u } = program(gl, VS, FS);
  gl.useProgram(p);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const S = SETTINGS, rad = Math.PI / 180;
  gl.uniform1f(u.uAmplitude, S.amplitude);
  gl.uniform1f(u.uFrequency, S.frequency);
  gl.uniform1f(u.uSharpness, S.sharpness);
  gl.uniform1f(u.uYStart, S.yStart);
  gl.uniform2f(u.uMaskCS, Math.cos(S.maskAngle * rad), Math.sin(S.maskAngle * rad));
  gl.uniform2f(u.uWaveCS, Math.cos(S.waveAngle * rad), Math.sin(S.waveAngle * rad));
  gl.uniform1f(u.uSpacerY, S.spacerY);
  gl.uniform1f(u.uSpacerInner, S.spacerSize * 0.5);
  gl.uniform1f(u.uSpacerOuter, S.spacerSize * 0.5 + Math.max(S.spacerFeather, 1e-4));
  gl.uniform1f(u.uHoverRadius, S.hoverRadius);
  gl.uniform1f(u.uHoverForce, S.hoverForce);

  const tex = await loadTexture(gl, src);
  gl.uniform1i(u.uTexture, 0);

  let W = 0, H = 0;
  const layout = { left: 0, top: 0, width: 1, height: 1 };
  const resize = () => {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, S.maxDpr);
    W = r.width; H = r.height;
    layout.left = r.left + scrollX; layout.top = r.top + scrollY;
    layout.width = Math.max(r.width, 1); layout.height = Math.max(r.height, 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.uAspect, W / H);
    // "object-fit: cover"
    const ca = W / H, ia = tex.width / tex.height;
    let sx = 1, sy = 1;
    if (ca < ia) sx = ca / ia; else sy = ia / ca;
    gl.uniform2f(u.uCoverScale, sx, sy);
    gl.uniform2f(u.uCoverOffset, (1 - sx) / 2, (1 - sy) / 2);
  };
  new ResizeObserver(resize).observe(host);
  resize();

  const mouse = { x: -10, y: -10, tx: -10, ty: -10 };
  host.closest("section").addEventListener("pointermove", (e) => {
    // Cached document-space box: no layout read on every pointer move.
    mouse.tx = (e.clientX + scrollX - layout.left) / layout.width;
    mouse.ty = 1 - (e.clientY + scrollY - layout.top) / layout.height;
  }, { passive: true });

  let phase = 0;
  visibleLoop(host, (dt) => {
    phase = (phase + dt * S.speed) % (Math.PI * 10);
    const k = 1 - Math.pow(1 - 0.1, dt * 60);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    gl.uniform1f(u.uPhase, phase);
    gl.uniform1f(u.uComplex, shape(Math.sin(-phase * 0.8), S.sharpness * 1.5) * 0.4);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
}
const shape = (v, s) => Math.sign(v) * Math.abs(v) ** s;
