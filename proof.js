/* =========================================================
   Ainexbot — proof.js
   Three interactive sections, filled from data.js:
     #awSim  : Appointwise demo, reply as the lead, watch it route
     #autoX  : automations explorer (AINEX.AUTOMATIONS)
     #tmx    : testimonials deck (AINEX.TESTIMONIALS)
     #clients: clients and partners strip (AINEX.CLIENTS)
   Load AFTER data.js and BEFORE site.js (site.js reveals .rv items).
   ========================================================= */
(() => {
'use strict';
const A = window.AINEX || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const caseHref = id => (/work\.html$/.test(location.pathname) ? '' : 'work.html') + '#' + id;
const onView = (el, fn, th = .3) => {
  if (!('IntersectionObserver' in window)) return fn(true);
  new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { threshold: th }).observe(el);
};

/* ---------------------------------------------------------
   1) APPOINTWISE DEMO — the order of checks matches the live agent
--------------------------------------------------------- */
(() => {
  const root = $('#awSim'); if (!root) return;
  const ROUTES = [
    ['stop', 'Not interested or STOP', 'Stop. Nothing more is sent.'],
    ['human', 'Asks for a person', 'One handoff text, then silent.'],
    ['booked', 'Already booked', 'Mark as booked, then stop.'],
    ['book', 'Agrees or names a time', 'Book the call in the chat.'],
    ['price', 'Price question', 'No price. Offer the call.'],
    ['question', 'Other question', 'Short answer, then offer the call.']
  ];
  const OPEN = { c: 'ai', h: 'Hey Sam, thanks for the aircon quote request. Want to lock in a quick call with our technician?' };
  const REPLIES = {
    book: { route: 'book', say: 'yeah tomorrow arvo', s: 'He named a time, so the agent offers real openings and books the slot in the chat.', out: [
      { c: 'ai', h: 'Easy, let’s lock it in. Tomorrow arvo I’ve got 1:00, 2:30 or 4:00. Which suits?' }, { c: 'me', h: '2:30' },
      { c: 'ai', h: 'Done, you’re booked for 2:30 pm tomorrow.' }, { c: 'sys ok', h: 'Booked in the calendar · follow-ups off' }] },
    price: { route: 'price', say: 'how much roughly?', s: 'No price is quoted. The agent offers the call instead.', out: [
      { c: 'ai', h: 'Depends on the system and your home, so our technician gives you a proper price. Want me to find a time for a quick call?' },
      { c: 'sys', h: 'Yes: book it · No: one objection, then stop' }] },
    question: { route: 'question', say: 'do you do ducted as well?', s: 'A short answer from the knowledge base, then an offer to book.', out: [
      { c: 'ai', h: 'Yep, split and ducted. Want to grab a quick call so our technician can talk you through it?' },
      { c: 'sys', h: 'Yes: book it · No: one objection, then stop' }] },
    human: { route: 'human', say: 'can someone call me', s: 'One handoff message, then silence while the client is notified.', out: [
      { c: 'ai', h: 'No worries, someone from the team will reach out.' }, { c: 'sys', h: 'Client notified · agent goes silent' }] },
    stop: { route: 'stop', say: 'not interested', s: 'A no is checked first, so nobody who says no gets pushed.', out: [
      { c: 'sys', h: 'Conversation closed · nothing more is sent' }] }
  };
  root.innerHTML = `
    <div class="aw-l">
      <span class="aw-k"><i></i>Appointwise · try it</span>
      <h3>Reply as the lead. Watch the agent decide.</h3>
      <p class="aw-p">The AI booking agent I rebuilt for an aircon and roofing lead-gen agency. Every reply is checked top to bottom, and the first match wins.</p>
      <div class="aw-replies" role="group" aria-label="Choose the lead’s reply">${Object.entries(REPLIES).map(([k, r]) => `<button type="button" data-r="${k}" aria-pressed="false">“${esc(r.say)}”</button>`).join('')}</div>
      <ol class="aw-routes">${ROUTES.map(([k, t, d]) => `<li data-k="${k}"><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
      <p class="aw-status" aria-live="polite"></p>
      <a class="aw-more" href="${caseHref('booking-agent')}">Read the full case study <span aria-hidden="true">→</span></a>
    </div>
    <div class="aw-phone" aria-hidden="true"><div class="aw-screen">
      <div class="aw-top"><span class="aw-av">AI</span><span><b>Aircon Co.</b><small>AI agent · Appointwise</small></span></div>
      <div class="aw-thread"></div></div></div>`;
  const thread = $('.aw-thread', root), status = $('.aw-status', root);
  const btns = $$('.aw-replies button', root), routes = $$('.aw-routes li', root);
  let timers = [], started = false;
  const later = (fn, t) => { RM ? fn() : timers.push(setTimeout(fn, t)); };
  const add = m => { const t = $('.typing', thread); if (t) t.remove(); const d = document.createElement('div'); d.className = 'aw-msg ' + m.c; d.textContent = m.h; thread.appendChild(d); thread.scrollTop = thread.scrollHeight; };
  const typing = () => { const d = document.createElement('div'); d.className = 'aw-msg ai typing'; d.innerHTML = '<i></i><i></i><i></i>'; thread.appendChild(d); thread.scrollTop = thread.scrollHeight; };
  const run = key => {
    started = true; timers.forEach(clearTimeout); timers = [];
    const r = REPLIES[key], hit = ROUTES.findIndex(x => x[0] === r.route);
    btns.forEach(b => { const on = b.dataset.r === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    routes.forEach(li => li.classList.remove('check', 'pass', 'hit'));
    thread.innerHTML = ''; status.textContent = '';
    add(OPEN); later(() => add({ c: 'me', h: r.say }), 500);
    const t0 = 950, step = 190;
    for (let i = 0; i <= hit; i++) {
      later(() => routes[i].classList.add('check'), t0 + i * step);
      later(() => { routes[i].classList.remove('check'); routes[i].classList.add(i === hit ? 'hit' : 'pass'); }, t0 + (i + 1) * step);
    }
    let t = t0 + (hit + 1) * step + 150;
    later(() => { status.textContent = r.s; }, t);
    r.out.forEach(m => { if (m.c === 'ai' && !RM) { later(typing, t); t += 850; } later(() => add(m), t); t += m.c === 'ai' ? 900 : 650; });
  };
  btns.forEach(b => b.addEventListener('click', () => run(b.dataset.r)));
  add(OPEN);
  onView(root, v => { if (v && !started) run('book'); }, .35);
})();

/* ---------------------------------------------------------
   2) AUTOMATIONS EXPLORER
--------------------------------------------------------- */
(() => {
  const root = $('#autoX'); const L = A.AUTOMATIONS || []; if (!root || !L.length) return;
  root.innerHTML = `
    <div class="ax-list" role="tablist" aria-label="Automations">${L.map((a, i) => `
      <button type="button" class="ax-tab" role="tab" id="axt-${a.id}" aria-controls="axPanel" aria-selected="false" tabindex="-1">
        <span class="ax-n">${String(i + 1).padStart(2, '0')}</span>
        <span class="ax-tx"><b>${esc(a.name)}${a.isNew ? ' <em>New</em>' : ''}${a.hot ? ' <em class="hot">Appointwise</em>' : ''}</b><small>${esc(a.tool)}</small></span>
        <span class="ax-bar"><i></i></span></button>`).join('')}</div>
    <div class="ax-panel" id="axPanel" role="tabpanel" aria-live="polite"></div>`;
  const tabs = $$('.ax-tab', root), panel = $('#axPanel', root), bars = tabs.map(t => $('.ax-bar i', t));
  let cur = -1, timers = [], auto = !RM, inView = false, hover = false, t0 = 0, prog = 0;
  const DUR = 9000;
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    const nodes = $$('.ax-node', panel), line = $('.ax-line i', panel), dot = $('.ax-dot', panel);
    nodes.forEach(n => n.classList.remove('on', 'done'));
    if (RM) { nodes.forEach(n => n.classList.add('done')); if (line) line.style.setProperty('--p', 1); return; }
    nodes.forEach((n, i) => timers.push(setTimeout(() => {
      nodes.forEach((m, k) => { m.classList.toggle('on', k === i); m.classList.toggle('done', k < i); });
      const p = nodes.length > 1 ? i / (nodes.length - 1) : 1;
      if (line) line.style.setProperty('--p', p);
      if (dot) dot.style.setProperty('--p', p);
      if (i === nodes.length - 1) timers.push(setTimeout(() => n.classList.add('done', 'last'), 500));
    }, 350 + i * 750)));
  };
  const show = (i, fromUser) => {
    if (i === cur) { if (fromUser) play(); return; }
    cur = i; prog = 0; t0 = performance.now();
    const a = L[i];
    tabs.forEach((t, k) => { const on = k === i; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    bars.forEach(b => b.style.width = '0%');
    const link = a.case ? `<a class="btn inv" href="${caseHref(a.case)}">Read the case study <span class="arr" aria-hidden="true">→</span></a>` : a.link ? `<a class="btn inv" href="${a.link}">How it works <span class="arr" aria-hidden="true">→</span></a>` : '';
    panel.innerHTML = `
      <div class="ax-head"><span class="ax-client">${esc(a.client)}</span><h3>${esc(a.title)}</h3><span class="ax-tool">${esc(a.tool)}</span></div>
      <div class="ax-flowwrap"><div class="ax-line" aria-hidden="true"><i></i></div><span class="ax-dot" aria-hidden="true"></span>
        <ol class="ax-flow">${a.steps.map(([t, d], k) => `<li class="ax-node${k === a.steps.length - 1 ? ' end' : ''}"><span class="ax-c">${k === a.steps.length - 1 ? '✓' : k + 1}</span><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol></div>
      <div class="ax-foot">
        <div class="ax-stats">${a.stats.map(([b, l]) => `<div><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div>
        ${a.img ? `<a class="ax-shot" href="${a.img}" target="_blank" rel="noopener" aria-label="Open the ${esc(a.name)} screenshot full size"><img src="${a.img}" alt="${esc(a.name)}, straight from the builder" loading="lazy" ${a.remote ? `data-remote="${a.remote}"` : ''} onerror="AINEX.imgFallback(this,'.ax-shot')"><span>From the builder ↗</span></a>` : ''}
        <div class="ax-acts">${link}<button class="btn ghost-inv ax-replay" type="button">↻ Replay</button></div>
      </div>`;
    $('.ax-replay', panel).addEventListener('click', play);
    play();
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => { auto = false; show(i, true); }));
  $('.ax-list', root).addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault(); auto = false;
    const n = (cur + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length;
    show(n, true); tabs[n].focus();
  });
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  root.addEventListener('pointerleave', () => { hover = false; });
  root.addEventListener('focusin', () => { hover = true; });
  root.addEventListener('focusout', () => { hover = false; });
  show(0);
  let first = true;
  onView(root, v => { inView = v; if (v && first) { first = false; play(); t0 = performance.now(); } }, .25);
  const tick = now => {
    requestAnimationFrame(tick);
    if (!auto || !inView || hover || document.hidden) { t0 = now - prog * DUR; return; }
    prog = Math.min((now - t0) / DUR, 1);
    bars[cur].style.width = (prog * 100).toFixed(1) + '%';
    if (prog >= 1) show((cur + 1) % L.length);
  };
  if (!RM) requestAnimationFrame(tick);
})();

/* ---------------------------------------------------------
   3) TESTIMONIALS — swipe the card, pick a face, or let it play
--------------------------------------------------------- */
(() => {
  const root = $('#tmx'); const L = A.TESTIMONIALS || []; if (!root || !L.length) return;
  const words = q => esc(q).split(/(\*[^*]+\*)/).map(seg => {
    const em = /^\*[^*]+\*$/.test(seg), txt = em ? seg.slice(1, -1) : seg;
    return txt.split(/(\s+)/).map(w => (!w || /^\s+$/.test(w)) ? w : `<span class="qw${em ? ' em' : ''}">${w}</span>`).join('');
  }).join('');
  const av = (t, cls = 'tm-av') => `<span class="${cls}" data-i="${esc(initials(t.name))}">${t.photo ? `<img src="${t.photo}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  root.innerHTML = `
    <span class="tm-word" aria-hidden="true"></span>
    <div class="tm-stack" aria-live="polite">${L.map((t, i) => `
      <article class="tm-card" data-pos="out" aria-roledescription="slide" aria-label="${i + 1} of ${L.length}">
        <span class="tm-mark" aria-hidden="true">“</span>
        <blockquote>${words(t.q)}</blockquote>
        <p class="tm-ctx"><b>Worked on</b>${esc(t.work)}${t.case ? ` · <a href="${caseHref(t.case)}">see the build</a>` : ''}</p>
        <footer>${av(t)}<span class="tm-id"><strong>${esc(t.name)}</strong><small>${esc(t.role)} · ${esc(t.company)}</small></span>${t.url ? `<a class="tm-co" href="${t.url}" target="_blank" rel="noopener">${esc(t.company)} ↗</a>` : ''}</footer>
      </article>`).join('')}</div>
    <div class="tm-nav">
      <button class="tm-arrow" type="button" data-dir="-1" aria-label="Previous testimonial">←</button>
      <div class="tm-faces" role="tablist" aria-label="Choose a testimonial">${L.map(t => `<button type="button" class="tm-face" role="tab" aria-label="${esc(t.name)}, ${esc(t.company)}">${av(t, 'tm-av sm')}<span class="tm-tip">${esc(t.name.split(' ')[0])}</span></button>`).join('')}</div>
      <button class="tm-arrow" type="button" data-dir="1" aria-label="Next testimonial">→</button>
    </div>
    <p class="tm-count"></p>`;
  const cards = $$('.tm-card', root), faces = $$('.tm-face', root), word = $('.tm-word', root), count = $('.tm-count', root), stack = $('.tm-stack', root);
  const n = cards.length, DUR = 7000;
  cards.forEach(c => $$('.qw', c).forEach((w, k) => w.style.setProperty('--d', (k * .03) + 's')));
  let idx = 0, t0 = performance.now(), prog = 0, hold = false, inView = false, drag = null;
  const layout = () => {
    cards.forEach((c, k) => { const d = (k - idx + n) % n; c.dataset.pos = d < 3 ? String(d) : 'out'; c.setAttribute('aria-hidden', d ? 'true' : 'false'); c.style.transform = ''; $$('a', c).forEach(a => a.tabIndex = d ? -1 : 0); });
    faces.forEach((b, k) => { b.classList.toggle('on', k === idx); b.setAttribute('aria-selected', String(k === idx)); b.style.setProperty('--p', 0); });
    word.textContent = L[idx].tag || ''; word.classList.remove('in'); void word.offsetWidth; word.classList.add('in');
    count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    prog = 0; t0 = performance.now();
  };
  const go = to => { idx = (to + n) % n; layout(); };
  const size = () => { stack.style.height = (Math.max(...cards.map(c => c.offsetHeight)) + 40) + 'px'; };
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(stack); size();
  $$('.tm-arrow', root).forEach(b => b.addEventListener('click', () => go(idx + +b.dataset.dir)));
  faces.forEach((b, k) => b.addEventListener('click', () => go(k)));
  root.tabIndex = 0;
  root.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; });
  root.addEventListener('pointerleave', () => { hold = false; });
  root.addEventListener('focusin', () => { hold = true; });
  root.addEventListener('focusout', () => { hold = false; });
  stack.addEventListener('pointerdown', e => {
    const c = cards[idx]; if (!c.contains(e.target) || e.target.closest('a')) return;
    drag = { x: e.clientX, dx: 0, c }; c.classList.add('drag'); c.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointermove', e => { if (!drag) return; drag.dx = e.clientX - drag.x; drag.c.style.transform = `translateX(${drag.dx}px) rotate(${drag.dx * .03}deg)`; });
  const end = () => { if (!drag) return; const { dx, c } = drag; drag = null; c.classList.remove('drag'); if (Math.abs(dx) > 80) go(idx + (dx < 0 ? 1 : -1)); else c.style.transform = ''; };
  stack.addEventListener('pointerup', end); stack.addEventListener('pointercancel', end);
  onView(root, v => { inView = v; }, .3);
  const tick = now => {
    requestAnimationFrame(tick);
    if (hold || drag || !inView || document.hidden) { t0 = now - prog * DUR; return; }
    prog = Math.min((now - t0) / DUR, 1);
    faces[idx].style.setProperty('--p', prog.toFixed(3));
    if (prog >= 1) go(idx + 1);
  };
  layout();
  if (!RM) requestAnimationFrame(tick);
})();

/* ---------- clients and partners strip ---------- */
(() => {
  const el = $('#clients'); if (!el || !A.CLIENTS) return;
  el.innerHTML = A.CLIENTS.map(c => `<span>${esc(c)}</span>`).join('');
})();
})();
