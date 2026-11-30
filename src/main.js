import './style.css';
import { profile, about, stats, skills, awards, certs, projects } from './data.js';
import { webButton } from './spider.js';
import { runTunnel } from './tunnel.js';
import { createBook, coverHTML } from './book.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- static sections ----------
$('#about-text').innerHTML = about.map((p) => `<p>${esc(p)}</p>`).join('');
$('#stats').innerHTML = stats.map((s) => `<div class="stat"><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join('');
$('#skills').innerHTML = Object.entries(skills).map(([k, list]) =>
  `<div class="skill-group"><h3>${esc(k)}</h3><ul>${list.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('');
$('#awards').innerHTML = awards.map((a) =>
  `<li><b>${esc(a.t)}</b><span>${esc(a.d)}</span>${a.note ? `<small>${esc(a.note)}</small>` : ''}</li>`).join('');
$('#certs').innerHTML = certs.map((c) => `<li>${esc(c)}</li>`).join('');
$('#year').textContent = new Date().getFullYear();

// ---------- hero (three.js loaded lazily so text paints first) ----------
import('./hero.js').then(({ initHero }) => initHero($('#hero-canvas'), $('#hero-icons')));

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
  const narrow = innerWidth < 700;
  const gap = narrow ? 120 : 210;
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

// ---------- project view ----------
const view = $('#project-view');
const book = createBook(view);
let scene = null;
let lastFocus = null;

async function ensureScene() {
  if (!scene) {
    const { createScene } = await import('./scene.js');
    scene = createScene($('#scene-bg'), $('#scene-fg'));
  }
  return scene;
}

function showView(i) {
  book.show(i);
  view.hidden = false;
  document.body.classList.add('viewing');
  ensureScene().then((s) => s.start());
  $('#book-close').focus();
}

let opening = false;
async function openProject(i) {
  if (opening) return;
  opening = true;
  lastFocus = document.activeElement;
  const p = projects[i];
  const images = projects.filter((q) => q.shot).map((q) => q.shot);
  if (p.shot) images.unshift(p.shot, p.shot);
  await ensureScene();
  await runTunnel({ images, hue: p.hue }, () => {
    history.pushState(null, '', `#/p/${p.slug}`);
    showView(i);
  });
  opening = false;
}

function closeView(push = true) {
  if (view.hidden) return;
  view.hidden = true;
  document.body.classList.remove('viewing');
  scene?.stop();
  dispatchEvent(new Event('viewchange'));
  setActive(book.index);
  if (push) history.pushState(null, '', location.pathname + '#projects');
  (lastFocus || $('#open-project')).focus?.();
}

const go = (d) => {
  const to = book.index + d;
  if (to < 0 || to >= projects.length) return;
  book.flip(to).then(() => history.replaceState(null, '', `#/p/${projects[book.index].slug}`));
};
$('#book-close').addEventListener('click', () => closeView());
$('#book-prev').addEventListener('click', () => go(-1));
$('#book-next').addEventListener('click', () => go(1));
addEventListener('keydown', (e) => {
  if (view.hidden) return;
  if (e.key === 'Escape') closeView();
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});

// deep links: #/p/<slug>
const route = () => {
  const m = location.hash.match(/^#\/p\/([\w-]+)/);
  const i = m ? projects.findIndex((p) => p.slug === m[1]) : -1;
  if (i >= 0) { if (view.hidden) showView(i); else if (i !== book.index) book.flip(i); }
  else closeView(false);
};
addEventListener('popstate', route);
route();

// reveal-on-scroll for sections
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// contact links
$('#mail').href = `mailto:${profile.email}`;
$('#mail').textContent = profile.email;
