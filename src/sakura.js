// Long cherry tree along the left edge + petals falling across the whole site.
// Fixed layer behind the content: tree painted once per resize, petals animated on a second canvas.
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function paintTree(ctx, W, H) {
  const rand = rng(11);
  const s = Math.min(1, W / 1400) * (W < 700 ? 0.75 : 1);
  const bark = '#3b2433';
  const tips = [];
  const branch = (x, y, ang, len, width, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    ctx.strokeStyle = bark; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + x2) / 2 + (rand() - 0.5) * len * 0.3, (y + y2) / 2 + (rand() - 0.5) * len * 0.3, x2, y2); ctx.stroke();
    if (depth <= 0 || len < 8) { tips.push([x2, y2]); return; }
    for (let k = 0; k < 2 + (rand() < 0.35 ? 1 : 0); k++) branch(x2, y2, ang + (rand() - 0.5) * 1.1, len * (0.66 + rand() * 0.12), width * 0.66, depth - 1);
    if (depth < 3) tips.push([x2, y2]);
  };
  // trunk: rises along the left edge from the bottom to near the top
  const trunkX = (y) => 18 * s + Math.sin(y / H * 3.2) * 26 * s;
  ctx.strokeStyle = bark; ctx.lineCap = 'round';
  for (let y = H + 20; y > H * 0.04; y -= 6) {
    ctx.lineWidth = (10 + 16 * (y / H)) * s + 2;
    ctx.beginPath(); ctx.moveTo(trunkX(y), y); ctx.lineTo(trunkX(y - 6), y - 6); ctx.stroke();
  }
  // limbs reaching right at several heights
  [0.08, 0.24, 0.42, 0.6, 0.78].forEach((f, i) => {
    const y = H * f;
    branch(trunkX(y), y, -0.25 + (i % 2) * 0.35, (60 + rand() * 40) * s + 20, (9 - i) * s + 2, 5);
  });
  const pinks = ['#f7b6cf', '#ffd3e3', '#e88fb0', '#fbe3ec', '#d97aa0'];
  for (const [bx, by] of tips) {
    for (let i = 0; i < 8; i++) {
      const x = bx + (rand() - 0.5) * 30 * (s + 0.3), y = by + (rand() - 0.5) * 22 * (s + 0.3);
      const r = (1.4 + rand() * 3) * (s + 0.4);
      ctx.globalAlpha = 0.55 + rand() * 0.4; ctx.fillStyle = pinks[(rand() * pinks.length) | 0];
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function initSakura() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = document.createElement('div');
  wrap.className = 'sakura';
  wrap.setAttribute('aria-hidden', 'true');
  const tree = document.createElement('canvas'), fall = document.createElement('canvas');
  wrap.append(tree, fall);
  document.body.prepend(wrap);
  const tctx = tree.getContext('2d'), fctx = fall.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  let W = 0, H = 0, raf = 0;
  const petals = [];
  const petal = (anywhere) => ({
    x: anywhere ? Math.random() * W : Math.random() * W * 0.3, y: anywhere ? Math.random() * H : -20 - Math.random() * H * 0.5,
    r: 3 + Math.random() * 4, vy: 0.3 + Math.random() * 0.5, vx: 0.35 + Math.random() * 0.7,
    rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.05, flip: Math.random() * 6.28, sway: Math.random() * 6.28,
    light: 76 + Math.random() * 12,
  });
  const resize = () => {
    W = innerWidth; H = innerHeight;
    for (const c of [tree, fall]) { c.width = W * dpr; c.height = H * dpr; }
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintTree(tctx, W, H);
  };
  const draw = () => {
    fctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.sway += 0.015; p.flip += 0.04; p.rot += p.spin;
      p.x += p.vx + Math.sin(p.sway) * 0.5; p.y += p.vy;
      if (p.y > H + 20 || p.x > W + 30) Object.assign(p, petal(false));
      fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(Math.cos(p.flip), 1);
      fctx.fillStyle = `hsla(340 80% ${p.light}% / 0.75)`;
      fctx.beginPath(); fctx.moveTo(0, -p.r);
      fctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.7, p.r * 0.8, 0, p.r);
      fctx.bezierCurveTo(-p.r * 0.7, p.r * 0.8, -p.r, -p.r * 0.6, 0, -p.r); fctx.fill();
      fctx.restore();
    }
    raf = !reduce && !document.hidden && !document.body.classList.contains('viewing') ? requestAnimationFrame(draw) : 0;
  };
  const kick = () => { if (!raf && !reduce && !document.hidden && !document.body.classList.contains('viewing')) raf = requestAnimationFrame(draw); };
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', kick);
  addEventListener('viewchange', kick);
  resize();
  for (let i = 0; i < (W < 700 ? 14 : 28); i++) petals.push(petal(true));
  draw();
}
