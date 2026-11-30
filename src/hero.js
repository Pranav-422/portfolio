// Hero tornado in raw WebGL (one points draw, no three.js) + tech icons that spiral into it.
import {
  siPython, siFastapi, siNextdotjs, siReact, siTypescript, siPostgresql, siTailwindcss,
  siLangchain, siScikitlearn, siVercel, siGit, siCplusplus, siGooglegemini, siClaude, siSupabase, siJavascript,
} from 'simple-icons';

const ICONS = [siPython, siFastapi, siNextdotjs, siReact, siTypescript, siPostgresql, siTailwindcss,
  siLangchain, siScikitlearn, siVercel, siGit, siCplusplus, siGooglegemini, siClaude, siSupabase, siJavascript];

// Hourglass silhouette shared by the shader and the falling icons, so icons ride the real funnel.
const SHAPE = { waist: 0.09, waistAt: 0.36, top: 1.35, bottom: 0.7, yMin: -1.15, yMax: 1.35 };
const radiusAt = (h) => {
  const { waist, waistAt, top, bottom } = SHAPE;
  if (h >= waistAt) return waist + (top - waist) * Math.pow((h - waistAt) / (1 - waistAt), 1.7);
  return waist + (bottom - waist) * Math.pow((waistAt - h) / waistAt, 2.2);
};
const yAt = (h) => SHAPE.yMin + (SHAPE.yMax - SHAPE.yMin) * h;

const VERT = `
  attribute float aAngle; attribute float aH; attribute float aRand; attribute float aDot;
  uniform mat4 uMV; uniform mat4 uP;
  uniform float uTime, uPix, uAspect;
  uniform float uWaist, uWaistAt, uTop, uBottom, uYMin, uYMax;
  uniform vec2 uMouse;                                               // pointer in NDC
  varying float vAlpha;
  float radiusAt(float h){
    if (h >= uWaistAt) return uWaist + (uTop - uWaist) * pow((h - uWaistAt) / (1.0 - uWaistAt), 1.7);
    return uWaist + (uBottom - uWaist) * pow((uWaistAt - h) / uWaistAt, 2.2);
  }
  void main(){
    float h = fract(aH - uTime * (aDot > 0.5 ? 0.03 + aRand * 0.03 : 0.04)); // stream downward; strands move as one
    float spin = uTime * (0.35 + 1.6 * pow(1.0 - h, 1.5));           // faster near the bottom
    float a = aAngle + h * 5.5 + spin;
    float r = radiusAt(h) * (1.0 + (aRand - 0.5) * (aDot > 0.5 ? 0.5 : 0.06));
    vec4 mv = uMV * vec4(cos(a) * r, mix(uYMin, uYMax, h), sin(a) * r, 1.0);
    vec4 clip = uP * mv;
    // cursor repel: push points away from the pointer in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
    float dist = max(length(d), 1e-4);
    ndc += (d / dist) * (0.08 * exp(-dist * dist / 0.018)) / vec2(uAspect, 1.0);
    gl_Position = vec4(ndc * clip.w, clip.zw);
    float front = 0.55 + 0.45 * sin(a);                              // back side dimmer
    float edge = smoothstep(0.0, 0.08, h) * smoothstep(1.0, 0.85, h);
    float flicker = aDot > 0.5 ? (0.4 + 0.6 * step(0.7, fract(sin(aRand * 91.0 + floor(uTime * 6.0 + aRand * 10.0)) * 437.0))) : 1.0;
    vAlpha = front * edge * flicker * (aDot > 0.5 ? 1.0 : 0.42);
    gl_PointSize = uPix * (aDot > 0.5 ? 3.0 : 2.1) * (3.6 / -mv.z);
  }`;
const FRAG = `
  precision mediump float;
  varying float vAlpha;
  void main(){
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    float k = a * vAlpha;                                            // premultiplied, so the canvas stays see-through
    gl_FragColor = vec4(0.93 * k, 0.93 * k, k, k);
  }`;

// ---- tiny column-major mat4 helpers ----
const perspective = (fovDeg, aspect, near, far) => {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
};
const lookAt = ([ex, ey, ez], [tx, ty, tz]) => {   // up = +Y
  let zx = ex - tx, zy = ey - ty, zz = ez - tz, l = Math.hypot(zx, zy, zz);
  zx /= l; zy /= l; zz /= l;
  let xx = zz, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l;    // x = up × z
  const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;          // y = z × x
  return [xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0,
    -(xx * ex + xz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1];
};
const mul = (a, b) => {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
};
const modelMat = (ox, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, ox, 0, 0, 1]; };
const project = (m, x, y, z) => {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
};

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export function initHero(canvas, iconLayer) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = canvas.closest('.hero');
  // transparent canvas: the cherry tree layer behind the page shows through
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { hero.classList.add('no-webgl'); return; }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('hero: WebGL unavailable', e);
    hero.classList.add('no-webgl');
    return;
  }
  gl.useProgram(prog);
  const dpr = Math.min(devicePixelRatio, 2);

  const mobile = innerWidth < 700;
  const STRANDS = mobile ? 80 : 140, PER = mobile ? 260 : 420, DOTS = mobile ? 900 : 2200;
  const n = STRANDS * PER + DOTS;
  const data = new Float32Array(n * 4);   // aAngle, aH, aRand, aDot interleaved
  let i = 0;
  for (let s = 0; s < STRANDS; s++) {
    const base = (s / STRANDS) * Math.PI * 2;
    for (let k = 0; k < PER; k++, i++) data.set([base, k / PER, Math.random(), 0], i * 4);
  }
  for (; i < n; i++) data.set([Math.random() * 6.283, Math.random(), Math.random(), 1], i * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ['aAngle', 'aH', 'aRand', 'aDot'].forEach((name, k) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 1, gl.FLOAT, false, 16, k * 4);
  });
  const U = {};
  for (const u of ['uMV', 'uP', 'uTime', 'uPix', 'uAspect', 'uWaist', 'uWaistAt', 'uTop', 'uBottom', 'uYMin', 'uYMax', 'uMouse']) U[u] = gl.getUniformLocation(prog, u);
  gl.uniform1f(U.uPix, dpr);
  gl.uniform1f(U.uWaist, SHAPE.waist); gl.uniform1f(U.uWaistAt, SHAPE.waistAt); gl.uniform1f(U.uTop, SHAPE.top);
  gl.uniform1f(U.uBottom, SHAPE.bottom); gl.uniform1f(U.uYMin, SHAPE.yMin); gl.uniform1f(U.uYMax, SHAPE.yMax);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);                 // additive glow; frag outputs premultiplied color
  gl.clearColor(0, 0, 0, 0);

  let w = 0, hgt = 0, OX = 0, P, V;
  const resize = () => {
    w = canvas.clientWidth; hgt = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    P = perspective(40, w / hgt, 0.1, 50);
    V = lookAt([0, 0.55, w < 700 ? 6.2 : 4.6], [0, 0.05, 0]);
    OX = w > 900 ? 0.95 : 0;
    gl.uniformMatrix4fv(U.uP, false, P);
    gl.uniform1f(U.uAspect, w / hgt);
    if (!raf) draw(); // keep a still frame correct after resize
  };

  // pointer: rotation follows X, repel follows the cursor (eased)
  let rotY = 0, mouse = [9, 9], mouseTarget = [9, 9];
  addEventListener('pointermove', (e) => {
    rotY = (e.clientX / innerWidth - 0.5) * 0.12;
    const r = canvas.getBoundingClientRect();
    mouseTarget = [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)];
  }, { passive: true });
  addEventListener('pointerout', (e) => { if (!e.relatedTarget) mouseTarget = [9, 9]; });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') mouseTarget = [9, 9]; });

  let MVP = null, t = 4; // t = 4: reduced motion shows one still frame mid-spin
  function draw() {
    const MV = mul(V, modelMat(OX, rotY));
    MVP = mul(P, MV);
    // ease toward the pointer; jump when entering or leaving so the hole never sweeps across the screen
    mouse = mouse.map((m, k) => (Math.abs(mouseTarget[k]) > 5 || Math.abs(m) > 5 ? mouseTarget[k] : m + (mouseTarget[k] - m) * 0.12));
    gl.uniformMatrix4fv(U.uMV, false, MV);
    gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform1f(U.uTime, t);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, n);
  }

  // ---- Falling icons: drop from above, then spiral faster and faster into the waist ----
  const icons = [];
  let next = 0, iconIdx = 0;
  const spawn = () => {
    const si = ICONS[iconIdx++ % ICONS.length];
    const el = document.createElement('div');
    el.className = 'fall-icon';
    el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${si.path}"/></svg>`;
    el.title = si.title;
    iconLayer.appendChild(el);
    icons.push({ el, h: 1.25 + Math.random() * 0.2, a: Math.random() * 6.283, w: 0.6 + Math.random() * 0.5, fall: 0.16 + Math.random() * 0.06 });
  };
  const stepIcons = (dt) => {
    if (t > next && icons.length < (mobile ? 6 : 11)) { spawn(); next = t + 0.75 + Math.random() * 0.6; }
    for (let j = icons.length - 1; j >= 0; j--) {
      const it = icons[j];
      const prog = Math.min(1, Math.max(0, (1.25 - it.h) / (1.25 - SHAPE.waistAt)));
      it.h -= dt * it.fall * (1 + prog * 1.4);
      it.w += dt * prog * prog * 9;                   // angular speed ramps up near the end
      it.a += dt * it.w;
      const r = radiusAt(Math.min(it.h, 1)) * (it.h > 1 ? 1 + (it.h - 1) * 1.5 : 1);
      const [px, py] = project(MVP, Math.cos(it.a) * r, yAt(it.h), Math.sin(it.a) * r);
      const x = (px * 0.5 + 0.5) * w, y = (-py * 0.5 + 0.5) * hgt;
      const depth = Math.sin(it.a);
      const life = it.h < SHAPE.waistAt + 0.08 ? Math.max(0, (it.h - SHAPE.waistAt + 0.02) / 0.1) : Math.min(1, (1.45 - it.h) * 3);
      const s = (0.75 + 0.4 * (1 - prog)) * (0.8 + 0.25 * depth) * Math.max(0.15, life);
      it.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${(it.a * 20) % 360}deg)`;
      it.el.style.opacity = (Math.max(0, life) * (0.55 + 0.45 * (depth * 0.5 + 0.5))).toFixed(3);
      it.el.style.zIndex = depth > 0 ? 2 : 0;
      if (it.h < SHAPE.waistAt - 0.03) { it.el.remove(); icons.splice(j, 1); }
    }
  };

  let visible = true, raf = 0, last = 0, lost = false;
  // paused while off-screen, tab hidden, context lost, or the sketchbook covers the page
  const active = () => visible && !lost && !document.hidden && !reduce && !document.body.classList.contains('viewing');
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt;
    draw();
    stepIcons(dt);
    raf = active() ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; hero.classList.add('no-webgl'); });
  addEventListener('viewchange', kick);
  document.addEventListener('visibilitychange', kick);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!reduce) t = 0;
  kick();
}
