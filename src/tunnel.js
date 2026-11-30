// CSS-3D gallery tunnel: a short rush through slabs of project screenshots, then a soft white fade.
// One DOM layer, no extra WebGL context. Click or any key skips it.
export function runTunnel({ images, hue }, onWhite) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.createElement('div');
  root.className = 'tunnel';
  const flash = document.createElement('div');
  flash.className = 'tunnel-flash';
  document.body.append(root, flash);

  if (!reduce) {
    const W = innerWidth, H = innerHeight, D = Math.max(W, H) * 0.45, RINGS = 14, COLS = 3;
    const track = document.createElement('div');
    track.className = 'tunnel-track';
    root.appendChild(track);
    const walls = [
      // [width, transform(z)] for floor, ceiling, left, right
      [W, (x, z) => `translate3d(${x}px, ${H / 2}px, ${z}px) rotateX(90deg)`],
      [W, (x, z) => `translate3d(${x}px, ${-H / 2}px, ${z}px) rotateX(-90deg)`],
      [H, (y, z) => `translate3d(${-W / 2}px, ${y}px, ${z}px) rotateY(90deg) rotateZ(90deg)`],
      [H, (y, z) => `translate3d(${W / 2}px, ${y}px, ${z}px) rotateY(-90deg) rotateZ(90deg)`],
    ];
    const frag = document.createDocumentFragment();
    for (let r = 0; r < RINGS; r++) {
      const z = -r * D;
      walls.forEach(([span, tf]) => {
        const cw = span / COLS;
        for (let c = 0; c < COLS; c++) {
          const tile = document.createElement('div');
          tile.className = 'tunnel-tile';
          tile.style.width = `${cw - 6}px`;
          tile.style.height = `${D - 6}px`;
          tile.style.marginLeft = `${-(cw - 6) / 2}px`;
          tile.style.marginTop = `${-(D - 6) / 2}px`;
          tile.style.transform = tf(-span / 2 + cw * (c + 0.5), z - D / 2);
          const roll = Math.random();
          if (images.length && roll < 0.45) tile.style.backgroundImage = `url(${images[(r * 7 + c * 3) % images.length]})`;
          else if (roll < 0.62) tile.style.background = `hsl(${hue + (Math.random() - 0.5) * 40} 55% ${18 + Math.random() * 18}%)`;
          frag.appendChild(tile);
        }
      });
    }
    track.appendChild(frag);
    track.animate(
      [{ transform: 'translateZ(0px)' }, { transform: `translateZ(${RINGS * D * 0.78}px)` }],
      { duration: 1150, easing: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' },
    );
  }

  return new Promise((resolve) => {
    let done = false;
    const white = () => {
      if (done) return; done = true;
      flash.animate([{ opacity: flash.style.opacity || 0 }, { opacity: 1 }], { duration: reduce ? 150 : 260, fill: 'forwards' }).onfinish = () => {
        root.remove();
        onWhite();
        flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { flash.remove(); resolve(); };
      };
      removeEventListener('keydown', white); root.removeEventListener('pointerdown', white);
    };
    addEventListener('keydown', white);
    root.addEventListener('pointerdown', white);
    setTimeout(white, reduce ? 0 : 950);
  });
}
