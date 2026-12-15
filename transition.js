/* =========================================================
   Ainexbot — transition.js
   Loading screen between pages, phone menu, blog helpers.
   Loaded on every public page (no other files needed).
   ========================================================= */
(() => {
'use strict';
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIN = reduce ? 0 : 450;                 // shortest time the loader stays up
const t0 = performance.now();

/* hide the loader once the page is ready */
function done() {
  const wait = Math.max(0, MIN - (performance.now() - t0));
  setTimeout(() => root.classList.remove('loading'), wait);
}
if (document.readyState === 'complete') done(); else addEventListener('load', done);
setTimeout(() => root.classList.remove('loading'), 3000); // safety net on slow images

/* show the loader when going to another page of this site */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target && a.target !== '_self') return;
  if (a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.hash) return;   // same-page jump
  if (!/\.html$|\/$/.test(url.pathname)) return;
  e.preventDefault();
  root.classList.remove('navopen');
  root.classList.add('leaving');
  setTimeout(() => { location.href = url.href; }, reduce ? 0 : 280);
});
/* coming back with the Back button: never leave the loader showing */
addEventListener('pageshow', ev => { if (ev.persisted) root.classList.remove('leaving', 'loading'); });

/* phone menu */
const tog = document.querySelector('.navtoggle');
if (tog) {
  tog.addEventListener('click', () => {
    const open = root.classList.toggle('navopen');
    tog.setAttribute('aria-expanded', open);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { root.classList.remove('navopen'); tog.setAttribute('aria-expanded', 'false'); } });
  addEventListener('resize', () => { if (innerWidth > 1080) root.classList.remove('navopen'); });
}

/* blog post: reading progress + table of contents highlight */
const bar = document.querySelector('.readbar'), art = document.querySelector('.prose');
if (bar && art) {
  const upd = () => {
    const r = art.getBoundingClientRect(), total = r.height - innerHeight * .6;
    bar.style.width = Math.max(0, Math.min(1, -r.top / Math.max(1, total))) * 100 + '%';
  };
  addEventListener('scroll', upd, { passive: true }); upd();
  const links = [...document.querySelectorAll('.toc a')];
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-20% 0px -70% 0px' });
    art.querySelectorAll('h2[id]').forEach(h => io.observe(h));
  }
}
/* copy buttons on message templates */
document.querySelectorAll('.tpl').forEach(t => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
  b.addEventListener('click', () => {
    const txt = [...t.childNodes].filter(n => n !== b && !(n.tagName === 'B')).map(n => n.textContent).join('').trim();
    navigator.clipboard.writeText(txt).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1600); }, () => { b.textContent = 'Select and copy'; });
  });
  t.appendChild(b);
});
})();
