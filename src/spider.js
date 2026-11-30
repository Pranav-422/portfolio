// Web button: silk threads stick to the cursor when it comes close, stretch, then snap back.
const NS = 'http://www.w3.org/2000/svg';
let svg;
const buttons = new Set();
let pointer = { x: -9999, y: -9999 };
let raf = 0;

function ensureSvg() {
  if (svg) return;
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'web-threads');
  svg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(svg);
  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; wake(); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
}

function wake() { if (!raf) raf = requestAnimationFrame(tick); }

function tick() {
  raf = 0;
  let busy = false;
  for (const b of buttons) busy = step(b) || busy;
  if (busy) wake();
}

function step(b) {
  if (!b.el.isConnected || b.el.offsetParent === null) { b.paths.forEach((p) => p.setAttribute('d', '')); return false; }
  const r = b.el.getBoundingClientRect();
  if (!b.ready) { b.threads.forEach((t) => { t.x = r.left + t.ax * r.width; t.y = r.top + t.ay * r.height; }); b.ready = true; }
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dist = Math.hypot(pointer.x - cx, pointer.y - cy);
  const reach = Math.max(r.width, r.height) * 0.5 + 110;
  if (dist < reach * 0.8) b.stuck = true;
  else if (dist > reach * 1.25) b.stuck = false;   // stretched too far: snap
  let busy = false;
  b.threads.forEach((t, i) => {
    const ax = r.left + t.ax * r.width, ay = r.top + t.ay * r.height;
    const tx = b.stuck ? pointer.x + t.ox : ax, ty = b.stuck ? pointer.y + t.oy : ay;
    // spring toward target
    t.vx = (t.vx + (tx - t.x) * 0.22) * 0.68;
    t.vy = (t.vy + (ty - t.y) * 0.22) * 0.68;
    t.x += t.vx; t.y += t.vy;
    const len = Math.hypot(t.x - ax, t.y - ay);
    if (len < 0.6 && Math.abs(t.vx) + Math.abs(t.vy) < 0.05) { b.paths[i].setAttribute('d', ''); return; }
    busy = true;
    const sag = Math.max(0, 40 - len * 0.12);
    const mx = (ax + t.x) / 2, my = (ay + t.y) / 2 + sag;
    b.paths[i].setAttribute('d', `M${ax.toFixed(1)},${ay.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${t.x.toFixed(1)},${t.y.toFixed(1)}`);
  });
  // the button leans toward the pull
  const pull = b.stuck ? Math.min(1, 60 / Math.max(dist, 1)) : 0;
  b.el.style.setProperty('--pull-x', `${((pointer.x - cx) * 0.06 * pull).toFixed(2)}px`);
  b.el.style.setProperty('--pull-y', `${((pointer.y - cy) * 0.06 * pull).toFixed(2)}px`);
  return busy || b.stuck;
}

export function webButton(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches) return;
  ensureSvg();
  const anchors = [[0.12, 0.15], [0.5, 0], [0.88, 0.2], [0.85, 1], [0.2, 0.95]];
  const b = {
    el, stuck: false,
    threads: anchors.map(([ax, ay]) => ({ ax, ay, ox: (Math.random() - 0.5) * 6, oy: (Math.random() - 0.5) * 6, x: 0, y: 0, vx: 0, vy: 0 })),
    paths: anchors.map(() => { const p = document.createElementNS(NS, 'path'); svg.appendChild(p); return p; }),
  };
  buttons.add(b);
  wake();
}
