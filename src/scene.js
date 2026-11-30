// Dusk meadow behind the sketchbook (painted once per resize) + cherry petals falling over it (animated).
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function paintBackground(ctx, W, H) {
  const rand = rng(7);
  const horizon = H * 0.66;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#0e0a1f');
  sky.addColorStop(0.45, '#2c1940');
  sky.addColorStop(0.78, '#7a3456');
  sky.addColorStop(1, '#e07a52');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // stars in the upper sky
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(255,240,255,${0.15 + rand() * 0.5})`;
    ctx.fillRect(rand() * W, rand() * horizon * 0.5, 1.2, 1.2);
  }
  // low sun and glow
  const sx = W * 0.68, sy = horizon;
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * 0.45);
  glow.addColorStop(0, 'rgba(255,190,120,0.55)'); glow.addColorStop(0.3, 'rgba(240,120,90,0.18)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd59a';
  ctx.beginPath(); ctx.arc(sx, sy, Math.min(W, H) * 0.06, Math.PI, 0); ctx.fill();
  // three hill layers, far to near
  const hills = [['#4a2347', 0.0, 18], ['#2a1530', 0.035, 26], ['#140a19', 0.08, 34]];
  hills.forEach(([color, lift, amp], li) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, H);
    const base = horizon + lift * H + li * 6;
    const f1 = 0.002 + rand() * 0.002, f2 = 0.006 + rand() * 0.004, p1 = rand() * 9, p2 = rand() * 9;
    for (let x = 0; x <= W; x += 8) ctx.lineTo(x, base - Math.sin(x * f1 + p1) * amp - Math.sin(x * f2 + p2) * amp * 0.4);
    ctx.lineTo(W, H); ctx.fill();
  });
  // tiny meadow flowers on the near hill
  const flowers = ['#f5a3c4', '#ffd38a', '#c9a3ff', '#ffffff'];
  for (let i = 0; i < 260; i++) {
    const x = rand() * W, y = horizon + H * 0.1 + rand() * (H - horizon - H * 0.1);
    ctx.fillStyle = flowers[i % 4]; ctx.globalAlpha = 0.25 + rand() * 0.5;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  paintTree(ctx, W, H, rand);
}

function paintTree(ctx, W, H, rand) {
  const blossoms = [];
  const branch = (x, y, ang, len, width, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const cx = (x + x2) / 2 + (rand() - 0.5) * len * 0.3, cy = (y + y2) / 2 + (rand() - 0.5) * len * 0.3;
    ctx.strokeStyle = '#1a0d16'; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    if (depth <= 0 || len < 8) { blossoms.push([x2, y2]); return; }
    const kids = depth > 4 ? 2 : 2 + (rand() < 0.4 ? 1 : 0);
    for (let k = 0; k < kids; k++) branch(x2, y2, ang + (rand() - 0.5) * 1.1, len * (0.68 + rand() * 0.12), width * 0.68, depth - 1);
    if (depth < 4) blossoms.push([x2, y2]);
  };
  const s = Math.min(W, H) / 900;
  branch(-20, H * 0.22, -0.15, 170 * s + 60, 22 * s + 6, 7);
  branch(-20, H * 0.5, -0.45, 120 * s + 40, 14 * s + 4, 6);
  const pinks = ['#f7b6cf', '#ffd3e3', '#e88fb0', '#fbe3ec', '#d97aa0'];
  for (const [bx, by] of blossoms) {
    for (let i = 0; i < 9; i++) {
      const x = bx + (rand() - 0.5) * 34 * (s + 0.3), y = by + (rand() - 0.5) * 26 * (s + 0.3);
      const r = (1.5 + rand() * 3.2) * (s + 0.4);
      ctx.fillStyle = pinks[(rand() * pinks.length) | 0]; ctx.globalAlpha = 0.6 + rand() * 0.4;
      if (r > 3) {
        for (let p = 0; p < 5; p++) { const a = (p / 5) * 6.283; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, 0, 6.283); ctx.fill(); }
        ctx.fillStyle = '#b8436f'; ctx.beginPath(); ctx.arc(x, y, r * 0.25, 0, 6.283); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
    }
  }
  ctx.globalAlpha = 1;
}

export function createScene(bg, fg) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bctx = bg.getContext('2d'), fctx = fg.getContext('2d');
  let W = 0, H = 0, raf = 0, running = false;
  const petals = [];
  const dpr = Math.min(devicePixelRatio, 2);

  const resize = () => {
    W = innerWidth; H = innerHeight;
    for (const c of [bg, fg]) { c.width = W * dpr; c.height = H * dpr; }
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBackground(bctx, W, H);
  };
  const newPetal = (anywhere) => ({
    x: anywhere ? Math.random() * W : Math.random() * W * 0.6 - 40,
    y: anywhere ? Math.random() * H : -20 - Math.random() * H * 0.3,
    r: 4 + Math.random() * 5, vy: 0.35 + Math.random() * 0.6, vx: 0.4 + Math.random() * 0.8,
    rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.06, flip: Math.random() * 6.28, sway: Math.random() * 6.28,
    hue: 330 + Math.random() * 20, light: 78 + Math.random() * 12,
  });
  const draw = (t) => {
    fctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.sway += 0.015; p.flip += 0.04; p.rot += p.spin;
      p.x += p.vx + Math.sin(p.sway) * 0.6; p.y += p.vy;
      if (p.y > H + 20 || p.x > W + 30) Object.assign(p, newPetal(false));
      fctx.save();
      fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(Math.cos(p.flip), 1);
      fctx.fillStyle = `hsla(${p.hue} 85% ${p.light}% / 0.9)`;
      fctx.beginPath();
      fctx.moveTo(0, -p.r); fctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.7, p.r * 0.8, 0, p.r);
      fctx.bezierCurveTo(-p.r * 0.7, p.r * 0.8, -p.r, -p.r * 0.6, 0, -p.r);
      fctx.fill();
      fctx.restore();
    }
    if (running && !reduce) raf = requestAnimationFrame(draw);
  };

  addEventListener('resize', () => { if (running) resize(); });
  return {
    start() {
      if (running) return;
      running = true; resize();
      if (!petals.length) for (let i = 0; i < (W < 700 ? 22 : 38); i++) petals.push(newPetal(true));
      draw(0);
    },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}
