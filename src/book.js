// Sketchbook: one spread per project, page-flip between projects.
import { projects } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export function coverHTML(p) {
  if (p.shot) return `<img src="${p.shot}" alt="${esc(p.title)} screenshot" loading="lazy" decoding="async">`;
  const initials = p.title.split(/\s|-/).map((w) => w[0]).join('').slice(0, 2);
  return `<div class="sketch-cover" style="--h:${p.hue}"><span>${esc(initials)}</span><em>${esc(p.title)}</em></div>`;
}

function leftPage(p, i) {
  return `
    <div class="pg-num">${i + 1} / ${projects.length}</div>
    ${p.year ? `<p class="pg-year">${esc(p.year)}</p>` : ''}
    <h2 class="pg-title" id="book-title">${esc(p.title)}</h2>
    <p class="pg-tagline">${esc(p.tagline)}</p>
    ${p.award ? `<p class="pg-award"><span>★</span>${esc(p.award)}</p>` : ''}
    ${p.context ? `<p class="pg-context">${esc(p.context)}</p>` : ''}
    <figure class="polaroid ${p.live ? 'is-live' : ''}">
      <div class="tape"></div>
      ${coverHTML(p)}
      ${p.live ? '<span class="stamp">LIVE</span>' : ''}
    </figure>
    <ul class="pg-tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

function rightPage(p) {
  const links = [];
  if (p.live) links.push(`<a class="note note-live" href="${p.live}" target="_blank" rel="noopener">Try it live ↗<small>${esc(host(p.live))}</small></a>`);
  if (p.repo) links.push(`<a class="note note-repo" href="${p.repo}" target="_blank" rel="noopener">Source code ↗<small>${esc(host(p.repo).replace('github.com/', 'github/'))}</small></a>`);
  if (!links.length) links.push('<span class="note note-private">Code is private<small>ask me for a walkthrough</small></span>');
  return `
    <h3 class="pg-h">What it is</h3>
    <p class="pg-summary">${esc(p.summary)}</p>
    <h3 class="pg-h">What I built</h3>
    <ul class="pg-points">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="pg-numbers">${p.numbers.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>
    <div class="pg-links">${links.join('')}</div>`;
}

export function createBook(root) {
  const L = root.querySelector('.page-left .page-inner');
  const R = root.querySelector('.page-right .page-inner');
  const spread = root.querySelector('.spread');
  let index = 0, busy = false;

  const fill = (i) => { L.innerHTML = leftPage(projects[i], i); R.innerHTML = rightPage(projects[i]); };

  const flip = (to) => {
    if (busy || to === index || to < 0 || to >= projects.length) return Promise.resolve();
    const fwd = to > index;
    const narrow = matchMedia('(max-width: 820px)').matches;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    busy = true;
    if (narrow || reduce) {
      return spread.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${fwd ? -24 : 24}px)` }], { duration: reduce ? 1 : 180 }).finished.then(() => {
        index = to; fill(to); root.querySelector('.spread').scrollTop = 0;
        return spread.animate([{ opacity: 0, transform: `translateX(${fwd ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], { duration: reduce ? 1 : 220 }).finished;
      }).finally(() => { busy = false; });
    }
    // A leaf turns over: front = the page being lifted, back = the page it lands as.
    const leaf = document.createElement('div');
    leaf.className = `leaf ${fwd ? 'leaf-fwd' : 'leaf-back'}`;
    const next = projects[to];
    leaf.innerHTML = `<div class="leaf-face front"><div class="page-inner">${fwd ? R.innerHTML : L.innerHTML}</div></div>
      <div class="leaf-face back"><div class="page-inner">${fwd ? leftPage(next, to) : rightPage(next)}</div></div>`;
    spread.appendChild(leaf);
    if (fwd) R.innerHTML = rightPage(next); else L.innerHTML = leftPage(next, to);
    return leaf.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }],
      { duration: 900, easing: 'cubic-bezier(.45,.05,.3,1)' },
    ).finished.then(() => {
      index = to; fill(to); leaf.remove(); busy = false;
    });
  };

  return {
    show(i) { index = i; fill(i); },
    flip,
    get index() { return index; },
  };
}
