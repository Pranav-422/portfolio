import './style.css';
import { profile, about, stats, experience, skills, awards, certs, projects } from './data.js';
import { webButton } from './spider.js';
import { runTunnel } from './tunnel.js';
import { createBook, coverHTML } from './book.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HOME_TITLE = 'Pranav Gupta · AI & Software Engineer';
const slugIndex = (slug) => projects.findIndex((p) => p.slug === slug);

// ---------- static sections ----------
$('#about-text').innerHTML = about.map((p) => `<p>${esc(p)}</p>`).join('');
$('#stats').innerHTML = stats.map((s) => `<div class="stat"><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join('');
$('#experience').innerHTML = experience.map((x) => `
  <article class="exp">
    <p class="exp-when">${esc(x.when)}</p>
    <div>
      <h3>${esc(x.what)}</h3>
      <p class="exp-org">${esc(x.org)}</p>
      <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      ${x.slug ? `<a class="exp-link" href="/p/${x.slug}" data-open="${x.slug}">Open it in the sketchbook →</a>` : ''}
    </div>
  </article>`).join('');
$('#skills').innerHTML = Object.entries(skills).map(([k, list]) =>
  `<div class="skill-group"><h3>${esc(k)}</h3><ul>${list.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('');
$('#awards').innerHTML = awards.map((a) =>
  `<li><b>${esc(a.t)}</b><span>${esc(a.d)}</span>${a.note ? `<small>${esc(a.note)}</small>` : ''}</li>`).join('');
$('#certs').innerHTML = certs.map((c) => `<li>${esc(c)}</li>`).join('');
$('#year').textContent = new Date().getFullYear();

// ---------- hero (loaded lazily so text paints first) ----------
import('./hero.js').then(({ initHero }) => initHero($('#hero-canvas'), $('#hero-icons')));
import('./sakura.js').then(({ initSakura }) => initSakura());

// ---------- sketchbook fonts: only fetched when the projects section gets close ----------
const FONTS = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Patrick+Hand&display=swap';
let fontsP = null;
const sketchFonts = () => {
  fontsP ||= new Promise((done) => {
    const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONTS });
    l.onload = () => Promise.all([document.fonts.load('700 40px Caveat'), document.fonts.load('20px "Patrick Hand"')]).finally(done);
    l.onerror = done;
    document.head.appendChild(l);
  });
  return Promise.race([fontsP, new Promise((r) => setTimeout(r, 1200))]);
};
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sketchFonts(); o.disconnect(); } }, { rootMargin: '600px' }).observe($('#projects'));

// ---------- coverflow ----------
const flow = $('#flow');
const cards = projects.map((p, i) => {
  const b = document.createElement('button');
  b.className = 'flow-card';
  b.type = 'button';
  b.setAttribute('aria-label', `${p.title}${p.live ? ' (live)' : ''}`);
  b.innerHTML = `${coverHTML(p)}${p.live ? '<span class="live-badge">● Live</span>' : ''}`;
  b.addEventListener('click', () => {
    if (dragged) { dragged = false; return; }
    if (i === active) openProject(i); else setActive(i);
  });
  flow.appendChild(b);
  return b;
});
let active = 0;
const setActive = (i) => {
  active = (i + projects.length) % projects.length;
  const gap = innerWidth < 700 ? 120 : 210;
  cards.forEach((c, j) => {
    const o = j - active, a = Math.abs(o);
    c.style.transform = `translateX(${o * gap}px) translateZ(${-a * 140}px) rotateY(${Math.max(-1, Math.min(1, o)) * -38}deg)`;
    c.style.opacity = a > 3 ? 0 : 1 - a * 0.22;
    c.style.zIndex = 100 - a;
    c.style.pointerEvents = a > 3 ? 'none' : '';
    c.tabIndex = a === 0 ? 0 : -1;
    c.classList.toggle('is-active', a === 0);
  });
  const p = projects[active];
  $('#flow-title').textContent = p.title;
  $('#flow-tag').textContent = p.tagline;
  $('#flow-live').hidden = !p.live;
  $('#flow-count').textContent = `${active + 1} / ${projects.length}`;
};
$('#flow-prev').addEventListener('click', () => setActive(active - 1));
$('#flow-next').addEventListener('click', () => setActive(active + 1));
$('#flow-wrap').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { setActive(active - 1); e.preventDefault(); }
  if (e.key === 'ArrowRight') { setActive(active + 1); e.preventDefault(); }
});
// swipe / drag
let dragX = null, dragged = false;
flow.addEventListener('pointerdown', (e) => { dragX = e.clientX; dragged = false; });
addEventListener('pointerup', (e) => {
  if (dragX === null) return;
  const dx = e.clientX - dragX; dragX = null;
  if (Math.abs(dx) > 40) { dragged = true; setActive(active + (dx < 0 ? 1 : -1)); }
});
addEventListener('resize', () => setActive(active));
setActive(0);
$('#open-project').addEventListener('click', () => openProject(active));
webButton($('#open-project'));

// ---------- project view (URL: /p/<slug>) ----------
const view = $('#project-view');
const behind = [$('.skip'), $('.nav'), $('#main'), $('.footer')];
const book = createBook(view, { onPick: (s) => flipTo(s) });
let scene = null;
let lastFocus = null;

async function ensureScene() {
  if (!scene) {
    const { createScene } = await import('./scene.js');
    scene = createScene($('#scene-bg'), $('#scene-fg'));
  }
  return scene;
}

const setTitle = (s) => {
  document.title = s > 0 ? `${projects[s - 1].title} · Pranav Gupta` : 'Projects · Pranav Gupta';
};

function showView(s) {
  book.show(s);
  view.hidden = false;
  document.body.classList.add('viewing');
  behind.forEach((el) => { el.inert = true; });   // keep keyboard focus inside the sketchbook
  sketchFonts();
  ensureScene().then((sc) => sc.start());
  setTitle(s);
  $('#book-close').focus();
}

function hideView() {
  view.hidden = true;
  document.body.classList.remove('viewing');
  behind.forEach((el) => { el.inert = false; });
  scene?.stop();
  dispatchEvent(new Event('viewchange'));
  if (book.index > 0) setActive(book.index - 1);
  document.title = HOME_TITLE;
  (lastFocus || $('#open-project')).focus?.();
}

let opening = false;
async function openProject(i) {
  if (opening) return;
  opening = true;
  lastFocus = document.activeElement;
  const p = projects[i];
  const images = projects.filter((q) => q.shot).map((q) => q.shot);
  if (p.shot) images.unshift(p.shot, p.shot);
  await Promise.all([ensureScene(), sketchFonts()]);
  await runTunnel({ images, hue: p.hue }, () => {
    history.pushState({ book: true }, '', `/p/${p.slug}`);
    showView(i + 1);
  });
  opening = false;
}

// Close = go back to the entry we pushed, so the browser Back button never reopens the book.
function closeView() {
  if (view.hidden) return;
  if (history.state?.book) { history.back(); return; }
  hideView();
  history.replaceState(null, '', '/');
}

function flipTo(s) {
  return book.flip(s).then(() => {
    if (s > 0) history.replaceState(history.state, '', `/p/${projects[s - 1].slug}`);
    setTitle(book.index);
  });
}
const go = (d) => { const to = book.index + d; if (to >= 0 && to < book.count) flipTo(to); };
$('#book-close').addEventListener('click', closeView);
$('#book-prev').addEventListener('click', () => go(-1));
$('#book-next').addEventListener('click', () => go(1));
$('#book-contents').addEventListener('click', () => flipTo(0));
addEventListener('keydown', (e) => {
  if (view.hidden) return;
  if (e.key === 'Escape') closeView();
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});

// experience entry links open the same sketchbook page
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-open]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  openProject(slugIndex(a.dataset.open));
});

const route = () => {
  const m = location.pathname.match(/^\/p\/([\w-]+)\/?$/);
  const i = m ? slugIndex(m[1]) : -1;
  if (i >= 0) { if (view.hidden) showView(i + 1); else if (book.index !== i + 1) flipTo(i + 1); }
  else if (!view.hidden) hideView();
};
addEventListener('popstate', route);
const legacy = location.hash.match(/^#\/p\/([\w-]+)/); // old share links: /#/p/<slug>
if (legacy) history.replaceState(null, '', `/p/${legacy[1]}`);
route();

// reveal-on-scroll for sections
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ---------- contact ----------
$('#mail').href = `mailto:${profile.email}`;
$('#mail').textContent = profile.email;
$('#copy-mail').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(profile.email); b.textContent = 'Copied ✓'; }
  catch { prompt('Copy my email:', profile.email); }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2000);
});

// Vercel Web Analytics (page views only on the free plan). Production only: the script exists only on Vercel.
if (import.meta.env.PROD) {
  window.va = window.va || function va(...args) { (window.vaq = window.vaq || []).push(args); };
  document.head.appendChild(Object.assign(document.createElement('script'), { src: '/_vercel/insights/script.js', defer: true }));
}
