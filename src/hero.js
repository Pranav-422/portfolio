import * as THREE from 'three';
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

const vert = /* glsl */ `
  attribute float aAngle; attribute float aH; attribute float aRand; attribute float aDot;
  uniform float uTime; uniform float uPix;
  uniform float uWaist, uWaistAt, uTop, uBottom, uYMin, uYMax;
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
    vec3 p = vec3(cos(a) * r, mix(uYMin, uYMax, h), sin(a) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float front = 0.55 + 0.45 * sin(a);                              // back side dimmer
    float edge = smoothstep(0.0, 0.08, h) * smoothstep(1.0, 0.85, h);
    float flicker = aDot > 0.5 ? (0.4 + 0.6 * step(0.7, fract(sin(aRand * 91.0 + floor(uTime * 6.0 + aRand * 10.0)) * 437.0))) : 1.0;
    vAlpha = front * edge * flicker * (aDot > 0.5 ? 1.0 : 0.42);
    gl_PointSize = uPix * (aDot > 0.5 ? 3.0 : 2.1) * (3.6 / -mv.z);
  }`;
const frag = /* glsl */ `
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.93, 0.93, 1.0), a * vAlpha);
  }`;

export function initHero(canvas, iconLayer) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.closest('.hero').classList.add('no-webgl');
    return;
  }
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0.55, 4.6);
  camera.lookAt(0, 0.05, 0);

  const mobile = innerWidth < 700;
  const STRANDS = mobile ? 80 : 140, PER = mobile ? 260 : 420, DOTS = mobile ? 900 : 2200;
  const n = STRANDS * PER + DOTS;
  const aAngle = new Float32Array(n), aH = new Float32Array(n), aRand = new Float32Array(n), aDot = new Float32Array(n);
  let i = 0;
  for (let s = 0; s < STRANDS; s++) {
    const base = (s / STRANDS) * Math.PI * 2;
    for (let k = 0; k < PER; k++, i++) { aAngle[i] = base; aH[i] = k / PER; aRand[i] = Math.random(); }
  }
  for (; i < n; i++) { aAngle[i] = Math.random() * 6.283; aH[i] = Math.random(); aRand[i] = Math.random(); aDot[i] = 1; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); // computed in shader
  geo.setAttribute('aAngle', new THREE.BufferAttribute(aAngle, 1));
  geo.setAttribute('aH', new THREE.BufferAttribute(aH, 1));
  geo.setAttribute('aRand', new THREE.BufferAttribute(aRand, 1));
  geo.setAttribute('aDot', new THREE.BufferAttribute(aDot, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  const uniforms = {
    uTime: { value: 0 }, uPix: { value: dpr },
    uWaist: { value: SHAPE.waist }, uWaistAt: { value: SHAPE.waistAt }, uTop: { value: SHAPE.top },
    uBottom: { value: SHAPE.bottom }, uYMin: { value: SHAPE.yMin }, uYMax: { value: SHAPE.yMax },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let w = 0, hgt = 0, OX = 0;
  const resize = () => {
    w = canvas.clientWidth; hgt = canvas.clientHeight;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.position.z = w < 700 ? 6.2 : 4.6;
    OX = w > 900 ? 0.95 : 0;
    points.position.x = OX;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // ---- Falling icons: drop from above, then spiral faster and faster into the waist ----
  const icons = [];
  const v = new THREE.Vector3();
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
  const stepIcons = (dt, now) => {
    if (!reduce && now > next && icons.length < (mobile ? 6 : 11)) { spawn(); next = now + 0.75 + Math.random() * 0.6; }
    for (let j = icons.length - 1; j >= 0; j--) {
      const it = icons[j];
      const prog = Math.min(1, Math.max(0, (1.25 - it.h) / (1.25 - SHAPE.waistAt)));
      it.h -= dt * it.fall * (1 + prog * 1.4);
      it.w += dt * prog * prog * 9;                   // angular speed ramps up near the end
      it.a += dt * it.w;
      const r = radiusAt(Math.min(it.h, 1)) * (it.h > 1 ? 1 + (it.h - 1) * 1.5 : 1);
      v.set(OX + Math.cos(it.a) * r, yAt(it.h), Math.sin(it.a) * r).project(camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * hgt;
      const depth = Math.sin(it.a);
      const life = it.h < SHAPE.waistAt + 0.08 ? Math.max(0, (it.h - SHAPE.waistAt + 0.02) / 0.1) : Math.min(1, (1.45 - it.h) * 3);
      const s = (0.75 + 0.4 * (1 - prog)) * (0.8 + 0.25 * depth) * Math.max(0.15, life);
      it.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${(it.a * 20) % 360}deg)`;
      it.el.style.opacity = (Math.max(0, life) * (0.55 + 0.45 * (depth * 0.5 + 0.5))).toFixed(3);
      it.el.style.zIndex = depth > 0 ? 2 : 0;
      if (it.h < SHAPE.waistAt - 0.03) { it.el.remove(); icons.splice(j, 1); }
    }
  };

  let visible = true, raf = 0, last = performance.now(), t = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt;
    uniforms.uTime.value = t;
    points.rotation.y = mouseX * 0.12;
    renderer.render(scene, camera);
    stepIcons(dt, t);
    raf = active() ? requestAnimationFrame(frame) : 0;
  };
  let mouseX = 0;
  // paused while off-screen, tab hidden, or the sketchbook covers the page
  const active = () => visible && !document.hidden && !reduce && !document.body.classList.contains('viewing');
  addEventListener('viewchange', () => kick());
  addEventListener('pointermove', (e) => { mouseX = (e.clientX / innerWidth - 0.5); }, { passive: true });
  const kick = () => { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', kick);
  uniforms.uTime.value = 4; // reduced motion: one still frame mid-spin
  renderer.render(scene, camera);
  kick();
}
