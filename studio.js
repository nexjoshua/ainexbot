/* =========================================================
   Ainexbot — studio.js
   Services, pricing (₱ / $), website showcase, AI Ad Autopilot demo,
   app builder, funnels grid and "install the app".
   Load after site.js. Every block only runs if its section is on the page.
   ========================================================= */
(() => {
'use strict';
const A = window.AINEX, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wa = t => `https://wa.me/${A.contact.wa}?text=${encodeURIComponent(t)}`;
const base = document.body.dataset.base || '';
const M = n => `${base}assets/mascot/${n}.webp`;
const later = (fn, t) => RM ? fn() : setTimeout(fn, t);

/* ---------- free automation (Google Apps Script): set AINEX.contact.automationUrl in config.js ---------- */
const HOOK = (A.contact && A.contact.automationUrl) || '';
const sendHook = data => HOOK ? fetch(HOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }).then(() => true).catch(() => false) : Promise.resolve(false);

/* ---------- WhatsApp links: <a data-wa="message"> ---------- */
$$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa || 'Hi Ainexbot!'); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------- currency: Philippines (₱) or international ($) ---------- */
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let CUR = 'usd'; // all prices are in US dollars (peso values in data.js are kept but not shown)
const money = usd => A.money(usd);   /* USD, or AUD when the visitor picks it (data.js) */
const pick = (usd, php) => CUR === 'php' ? php : usd;
const curSubs = [];
const applyCur = () => {
  $$('.curtog button').forEach(b => { const on = b.dataset.cur === CUR; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  $$('[data-usd]').forEach(el => { el.textContent = (el.dataset.pre || '') + money(+el.dataset.usd) + (el.dataset.suf || ''); });
  $$('[data-curtxt]').forEach(el => { el.textContent = CUR === 'php' ? el.dataset.curtxt.split('|')[0] : el.dataset.curtxt.split('|')[1]; });
  curSubs.forEach(fn => fn());
};
document.addEventListener('click', e => { const b = e.target.closest('.curtog button'); if (!b) return; CUR = b.dataset.cur; store.set('ainexbot.cur', CUR); applyCur(); });

/* ---------- media: local file first, then ainexdev.com, then a fallback ---------- */
const loadMedia = el => {
  if (el._loaded) return; el._loaded = true;
  const remote = el.dataset.remote, local = el.dataset.local;
  const fail = () => { if (remote && el.getAttribute('src') !== remote) { el.src = remote; if (el.load) el.load(); } else { el.classList.add('is-missing'); el.dispatchEvent(new CustomEvent('missing', { bubbles: true })); } };
  el.addEventListener('error', fail);
  if (el.tagName === 'VIDEO') {
    el.muted = true; el.defaultMuted = true;
    if (el.dataset.poster) { const p = new Image(); p.onload = () => { el.poster = p.src; }; p.onerror = () => { if (el.dataset.posterR) el.poster = el.dataset.posterR; }; p.src = el.dataset.poster; }
  }
  el.src = local || remote;
  if (el.tagName === 'IMG') el.addEventListener('load', () => el.classList.add('is-in'));
};
const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { lazyIO.unobserve(e.target); loadMedia(e.target); } }), { rootMargin: '500px 0px' }) : null;
const lazy = el => lazyIO ? lazyIO.observe(el) : loadMedia(el);
const playIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting && v.classList.contains('on')) { loadMedia(v); if (!RM) v.play().catch(() => {}); } else if (!v.paused) v.pause();
}), { threshold: .2 }) : null;
const watchVid = v => playIO ? playIO.observe(v) : loadMedia(v);

/* ---------- tilt on pointer ---------- */
const tilt = (el, max = 6) => {
  if (!FINE || RM || !el) return;
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * max + 'deg'); el.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * max + 'deg'); });
  el.addEventListener('pointerleave', () => { el.style.removeProperty('--ry'); el.style.removeProperty('--rx'); });
};
$$('[data-tilt]').forEach(el => tilt(el, +el.dataset.tilt || 6));

/* =========================================================
   TIME BACK — "what's eating your week?"
   ========================================================= */
(() => {
  const root = $('#tb'); if (!root) return;
  const TASKS = [
    ['leads', 'Replying to new leads', 5, 'AI booking agent', 'services.html#ai'],
    ['chase', 'Chasing quotes and no-shows', 3, 'Automation system', 'services.html#automation'],
    ['copy', 'Copying data between apps', 4, 'Platform automations', 'services.html#platforms'],
    ['ads', 'Checking ad accounts', 4, 'AI Ad Autopilot', 'autopilot.html'],
    ['reports', 'Making reports for the team', 3, 'Project dashboard', 'services.html#dashboards'],
    ['paper', 'Tracking jobs on paper or sheets', 4, 'Custom installable app', 'apps.html'],
    ['reviews', 'Asking customers for reviews', 1, 'Automation system', 'services.html#automation'],
    ['web', 'Fixing or updating the website', 2, 'Website + Care plan', 'services.html#websites'],
    ['seo', 'Posting to show up on Google', 2, 'Local SEO', 'services.html#growth']
  ];
  const chips = $('#tbChips'), out = $('#tbHours'), yr = $('#tbYear'), recs = $('#tbRecs'), bot = $('#tbBot'), say = $('#tbSay');
  chips.innerHTML = TASKS.map(([id, t, h], i) => `<button type="button" class="tbc${i < 3 ? ' on' : ''}" data-id="${id}" aria-pressed="${i < 3}"><span>${t}</span><b>${h}h</b></button>`).join('');
  let shown = 0;
  const count = to => { const from = shown; shown = to; if (RM) { out.textContent = to; return; } const t0 = performance.now(); const step = n => { const k = Math.min(1, (n - t0) / 600); out.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const calc = () => {
    const on = TASKS.filter(([id]) => $(`[data-id="${id}"]`, chips).classList.contains('on'));
    const hrs = Math.round(on.reduce((s, t) => s + t[2], 0) * .8);
    count(hrs);
    yr.textContent = hrs ? `About ${Math.round(hrs * 48 / 40)} working weeks a year back.` : 'Pick what eats your week.';
    const seen = new Map(); on.forEach(t => { if (!seen.has(t[3])) seen.set(t[3], t[4]); });
    recs.innerHTML = seen.size ? [...seen].map(([n, h], i) => `<a href="${base}${h}" style="--i:${i}">${esc(n)}<span>→</span></a>`).join('') : '<span class="mute small">Nothing picked yet.</span>';
    const pose = hrs === 0 ? 'sleep' : hrs < 8 ? 'thumbs' : hrs < 16 ? 'wave2' : 'celebrate';
    if (!bot.src.endsWith(pose + '.webp')) { bot.classList.remove('pop'); void bot.offsetWidth; bot.src = M(pose); bot.classList.add('pop'); }
    say.textContent = hrs === 0 ? 'Lucky you! Nothing to automate?' : hrs < 8 ? 'A few hours back every week.' : hrs < 16 ? 'That’s two working days a week!' : 'Whoa. Let’s get that time back!';
  };
  chips.addEventListener('click', e => { const b = e.target.closest('.tbc'); if (!b) return; b.classList.toggle('on'); b.setAttribute('aria-pressed', String(b.classList.contains('on'))); calc(); });
  calc();
})();

/* =========================================================
   SHOWCASE — premium & 3D websites in a 3D laptop + phone
   ========================================================= */
(() => {
  const root = $('#show'); if (!root) return;
  const L = A.SHOWCASE, tabs = $('#showTabs'), stage = $('#showStage'), copy = $('#showCopy');
  const vid = (src, r, cls, poster) => `<video class="${cls}" muted loop playsinline preload="none" data-local="${base}${src}" data-remote="${r || ''}"${poster ? ` data-poster="${base}${poster}"` : ''}></video>`;
  stage.innerHTML = `<div class="sh-scene" data-tilt="8"><div class="sh-rig">
      <div class="sh-mac"><div class="sh-lid"><div class="sh-bar"><i></i><i></i><i></i><em id="showUrl"></em></div><div class="sh-view">${L.map((s, i) => vid(s.desktop, s.desktopR, 'sh-v' + (i ? '' : ' on'), s.poster && s.poster)).join('')}<span class="sh-fb"><b></b><span>Video loading…</span></span><span class="sh-glare"></span></div></div><div class="sh-base"></div></div>
      <div class="sh-phone"><div class="sh-pview">${L.map((s, i) => vid(s.mobile, s.mobileR, 'sh-p' + (i ? '' : ' on'))).join('')}<span class="sh-isl"></span></div></div>
    </div></div>`;
  tilt($('.sh-scene', stage), 8);
  const dv = $$('.sh-v', stage), pv = $$('.sh-p', stage);
  [...dv, ...pv].forEach(watchVid);
  tabs.innerHTML = L.map((s, i) => `<button type="button" role="tab" class="${i ? '' : 'on'}" style="--c:${s.accent}"><b>${String(i + 1).padStart(2, '0')}</b><span><strong>${esc(s.t)}</strong><small>${esc(s.tab)}</small></span><i><u></u></i></button>`).join('');
  let cur = 0, t0 = performance.now(), hover = false, inView = false;
  const DUR = 12000;
  const show = i => {
    cur = i; t0 = performance.now();
    const s = L[i];
    root.style.setProperty('--sc', s.accent);
    $$('button', tabs).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); $('u', b).style.width = '0%'; });
    [dv, pv].forEach(list => list.forEach((v, k) => { const on = k === i; v.classList.toggle('on', on); if (on) { loadMedia(v); if (inView && !RM) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }));
    $('#showUrl').textContent = s.domain;
    $('.sh-fb b', stage).textContent = s.t; $('.sh-fb span', stage).textContent = s.domain;
    stage.classList.toggle('has-vid', dv[i].readyState >= 2 && !dv[i].classList.contains('is-missing'));
    copy.innerHTML = `<p class="sh-kind">${String(i + 1).padStart(2, '0')} / ${String(L.length).padStart(2, '0')} · ${esc(s.kind)}</p><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>
      <ul class="sh-feats">${s.feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <div class="sh-stats">${s.stats.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>
      <div class="acts"><a class="btn inv cta" href="${s.url}" target="_blank" rel="noopener">Visit the live site <span class="arr">↗</span></a><a class="btn ghost-inv" data-wa="Hi Ainexbot! I'd like a website like ${esc(s.t)}." href="${wa('Hi Ainexbot! I’d like a website like ' + s.t + '.')}" target="_blank" rel="noopener">Get a site like this</a></div>`;
    copy.classList.remove('in'); void copy.offsetWidth; copy.classList.add('in');
  };
  stage.addEventListener('missing', e => { if (e.target === dv[cur]) stage.classList.remove('has-vid'); });
  dv.forEach((v, k) => v.addEventListener('loadeddata', () => { if (k === cur) stage.classList.add('has-vid'); }));
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show($$('button', tabs).indexOf(b)); });
  root.addEventListener('pointerenter', () => { hover = true; }); root.addEventListener('pointerleave', () => { hover = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) show(cur); }, { threshold: .25 }).observe(root);
  const tick = now => {
    requestAnimationFrame(tick);
    if (RM || hover || !inView || document.hidden) { t0 = now - (parseFloat($('button.on u', tabs)?.style.width) || 0) / 100 * DUR; return; }
    const p = Math.min(1, (now - t0) / DUR); const u = $('button.on u', tabs); if (u) u.style.width = (p * 100) + '%';
    if (p >= 1) show((cur + 1) % L.length);
  };
  show(0); requestAnimationFrame(tick);
  // keyboard
  tabs.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length; show(n); $$('button', tabs)[n].focus(); });
})();

/* =========================================================
   FUNNELS GRID — 15 aircon + 2 roofing landing pages
   ========================================================= */
(() => {
  const grid = $('#fgrid'); if (!grid) return;
  const L = A.FUNNELS, host = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
  $$('[data-fcount]').forEach(el => el.textContent = L.length);
  grid.innerHTML = L.map((f, i) => `<a class="card fcard lift rv" style="--d:${(i % 3) * .06}s" href="${f.url}" target="_blank" rel="noopener" data-region="${esc(f.region)}" data-trade="${esc(f.trade || 'Aircon')}">
    <span class="fshot"><span class="fbar"><i></i><i></i><i></i><em>${esc(host(f.url))}</em></span>
      <span class="fimg"><img alt="${esc(f.t)} landing page" data-local="${base}assets/funnels/${f.id}-desktop.jpg" data-remote="https://ainexdev.com/assets/funnels/${f.id}-desktop.jpg"><span class="ffb"><b>${esc(f.trade || 'Aircon')} quote funnel</b>${esc(f.h)}</span></span></span>
    <span class="fbody"><small>${esc(f.where)}</small><strong>${esc(f.t)}</strong><span class="fpts">${(f.pts || []).map(p => `<em>${esc(p)}</em>`).join('')}</span><span class="more">Open the live page ↗</span></span></a>`).join('')
    + `<a class="card fcta lift rv" data-cta href="${wa('Hi Ainexbot! I’d like a quote funnel for my business.')}" target="_blank" rel="noopener"><span class="eyebrow" style="color:var(--sky)">Your business next</span><h3>Want a funnel like these?</h3><p>Quote form, prefilled booking and an AI chaser, ready for your ads.</p><span class="btn inv cta">Get a quote <span class="arr">→</span></span><img src="${M('wave2')}" alt=""></a>`;
  $$('img[data-local]', grid).forEach(lazy);
  const btns = $$('#fFilters button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    $$('.fcard', grid).forEach(c => { const f = b.dataset.f; c.hidden = !(f === 'all' || c.dataset.region === f || c.dataset.trade === f); });
    const cta = $('[data-cta]', grid); if (cta) cta.hidden = $$('.fcard:not([hidden])', grid).length % 3 === 0 && b.dataset.f !== 'all';
  }));
})();

/* =========================================================
   AI AD AUTOPILOT — morning check simulator
   (Demo accounts and example numbers. No real client data.)
   ========================================================= */
(() => {
  const root = $('#ap'); if (!root) return;
  const ACC = [
    { n: 'Harbourside Air', ind: 'Aircon', cpl: 24, t: 30, bk: 142, bt: 180, flag: null },
    { n: 'Summit Roofing', ind: 'Roofing', cpl: 71, t: 40, bk: 390, bt: 300, flag: 'cpl', ev: 'Cost per lead $71 vs $40 target, 3 days running', act: 'Refresh the creative, then tighten the audience' },
    { n: 'Bayline Electrical', ind: 'Electrical', cpl: 33, t: 35, bk: 160, bt: 200, flag: 'fatigue', ev: 'Frequency 3.6 and click rate down 34% this week', act: 'Creative brief sent, new ads built paused' },
    { n: 'Greenleaf Solar', ind: 'Solar', cpl: 0, t: 45, bk: 0, bt: 250, flag: 'delivery', ev: 'Zero spend yesterday', act: 'Payment method declined: owner alerted' },
    { n: 'Northgate Plumbing', ind: 'Plumbing', cpl: 29, t: 35, bk: 410, bt: 200, flag: 'booked', ev: 'Cheap leads, but cost per booked job is $410 vs $200', act: 'Check follow-up speed and lead quality with the owner' },
    { n: 'Coastline Pest', ind: 'Pest control', cpl: '—', t: 30, bk: '—', bt: 150, flag: 'noleads', ev: '$180 spent, zero leads in 3 days', act: 'Form or CRM connection broken: checking now' },
    { n: 'Ridgeway HVAC', ind: 'HVAC', cpl: 27, t: 32, bk: 120, bt: 160, flag: null }
  ];
  const FL = { cpl: ['CPL high', 'warn'], fatigue: ['Ad fatigue', 'warn'], delivery: ['No delivery', 'bad'], booked: ['Booked cost high', 'warn'], noleads: ['No leads', 'bad'] };
  const RANK = { delivery: 0, noleads: 1, booked: 2, cpl: 3, fatigue: 4 };
  const list = $('#apList'), feed = $('#apFeed'), logEl = $('#apLog'), run = $('#apRun'), clock = $('#apClock'), bot = $('#apBot');
  const row = a => `<li class="ap-row"><span class="ap-av">${a.n.split(' ').map(w => w[0]).join('').slice(0, 2)}</span><span class="ap-n"><b>${a.n}</b><small>${a.ind}</small></span>
    <span class="ap-k"><small>Cost / lead</small><b>${typeof a.cpl === 'number' ? (a.cpl ? '$' + a.cpl : '$0') : a.cpl}</b></span><span class="ap-k"><small>Cost / booked job</small><b>${typeof a.bk === 'number' ? (a.bk ? '$' + a.bk : '—') : a.bk}</b></span><span class="ap-st">Waiting</span></li>`;
  list.innerHTML = ACC.map(row).join('');
  const rows = $$('.ap-row', list);
  let busy = false, timers = [];
  const T = (fn, t) => { if (RM) fn(); else timers.push(setTimeout(fn, t)); };
  const post = (html, cls = '') => { const d = document.createElement('div'); d.className = 'ap-msg ' + cls; d.innerHTML = html; feed.appendChild(d); feed.scrollTop = feed.scrollHeight; return d; };
  const log = (what) => { const li = document.createElement('li'); const now = new Date(); li.innerHTML = `<time>${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time><span>${what}</span>`; logEl.prepend(li); $('#apLogEmpty')?.remove(); };
  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    rows.forEach(r => { r.className = 'ap-row'; $('.ap-st', r).textContent = 'Waiting'; $('.ap-st', r).className = 'ap-st'; });
    feed.innerHTML = '<p class="ap-empty">Press <b>Run the morning check</b> to watch it work.</p>'; clock.textContent = '6:58 AM';
  };
  const start = () => {
    if (busy) return; busy = true; reset(); run.disabled = true; run.textContent = 'Checking accounts…';
    bot.src = M('tablet'); root.classList.add('running');
    clock.textContent = '7:00 AM'; feed.innerHTML = '';
    post('<b>6:00 AM</b> Yesterday’s numbers pulled from every ad account and your CRM: spend, leads, booked calls and won jobs.', 'sys');
    const step = 380;
    ACC.forEach((a, i) => {
      T(() => { rows[i].classList.add('scan'); }, 300 + i * step);
      T(() => {
        rows[i].classList.remove('scan');
        const st = $('.ap-st', rows[i]);
        if (a.flag) { const [lab, c] = FL[a.flag]; rows[i].classList.add('flag', c); st.textContent = lab; st.className = 'ap-st ' + c; }
        else { rows[i].classList.add('ok'); st.textContent = 'Healthy'; st.className = 'ap-st ok'; }
      }, 300 + i * step + step - 60);
    });
    const after = 300 + ACC.length * step + 200;
    T(() => {
      clock.textContent = '7:02 AM'; bot.src = M('megaphone2');
      const flagged = ACC.filter(a => a.flag).sort((x, y) => RANK[x.flag] - RANK[y.flag]);
      post(`<b>Morning summary · ${flagged.length} accounts need action</b><ol>${flagged.map(a => `<li><strong>${a.n}</strong> · ${FL[a.flag][0]}<br><span>${a.ev}</span><br><em>→ ${a.act}</em></li>`).join('')}</ol><span class="ap-ok">${ACC.length - flagged.length} accounts healthy, nothing to do.</span>`, 'ai');
      log('Morning check finished: ' + flagged.length + ' flags posted');
    }, after);
    T(() => {
      clock.textContent = '7:15 AM';
      post(`<b>Creative brief · Bayline Electrical</b><div class="ap-brief"><span><small>Angle</small>“Switchboard upgrade before summer”</span><span><small>Headlines</small>1. Old switchboard? Upgrade before the heat hits<br>2. Safety switch tripping? Fixed this week<br>3. Licensed sparkies, fixed-price quotes</span><span><small>Image direction</small>Real job photo, technician at an open board, phone-first crop</span></div>`, 'ai');
      log('Creative brief created for Bayline Electrical');
    }, after + (RM ? 0 : 1500));
    T(() => {
      clock.textContent = '11:40 AM'; bot.src = M('point2');
      const m = post(`<b>3 new ads built · paused</b><p>Bayline Electrical · “Switchboard upgrade” · daily budget $40 (cap $60). Nothing spends until you say so.</p><div class="ap-btns"><button type="button" class="btn sm cta" data-ap="ok">Approve</button><button type="button" class="btn sm sec" data-ap="no">Not yet</button></div>`, 'ai ask');
      m.addEventListener('click', e => {
        const b = e.target.closest('[data-ap]'); if (!b) return;
        const yes = b.dataset.ap === 'ok';
        $('.ap-btns', m).outerHTML = yes ? '<span class="ap-ok">Approved by you · ads are live and logged ✓</span>' : '<span class="ap-hold">Kept paused · I’ll ask again tomorrow</span>';
        log(yes ? 'You approved 3 ads for Bayline Electrical: switched on' : 'Bayline Electrical ads kept paused');
        bot.src = M(yes ? 'celebrate' : 'thumbs'); clock.textContent = yes ? '11:42 AM' : clock.textContent;
      });
      log('3 ads built paused for Bayline Electrical, waiting for approval');
      busy = false; run.disabled = false; run.textContent = 'Run it again'; root.classList.remove('running');
    }, after + (RM ? 0 : 3200));
  };
  run.addEventListener('click', start);
  reset();
  if ('IntersectionObserver' in window && !RM) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(start, 500); } }, { threshold: .4 }); io.observe(root); }
})();

/* ---------- judge by cost per lead vs cost per booked job ---------- */
(() => {
  const root = $('#jv'); if (!root) return;
  const ads = [{ n: 'Ad A · “50% off install”', spend: 720, leads: 40, booked: 2 }, { n: 'Ad B · “Free home assessment”', spend: 775, leads: 25, booked: 9 }];
  const cards = $('#jvCards'), note = $('#jvNote');
  let mode = 'cpl';
  const draw = () => {
    const val = a => mode === 'cpl' ? a.spend / a.leads : a.spend / a.booked;
    const best = val(ads[0]) < val(ads[1]) ? 0 : 1, max = Math.max(...ads.map(val));
    cards.innerHTML = ads.map((a, i) => `<div class="jv-c ${i === best ? 'win' : ''}"><span class="jv-tag">${i === best ? 'Winner' : 'Loser'}</span><b>${a.n}</b>
      <div class="jv-m"><span><small>Spend</small>$${a.spend}</span><span><small>Leads</small>${a.leads}</span><span><small>Booked</small>${a.booked}</span></div>
      <div class="jv-bar"><i style="width:${val(a) / max * 100}%"></i></div><strong>$${Math.round(val(a))}<small> ${mode === 'cpl' ? 'per lead' : 'per booked job'}</small></strong></div>`).join('');
    note.textContent = mode === 'cpl' ? 'Judged on cost per lead, Ad A looks like the winner. Most ad tools stop here.' : 'Judged on booked jobs from your CRM, Ad B wins by a mile. This is how the Autopilot decides.';
    $$('#jvTog button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  };
  $('#jvTog').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.m; draw(); } });
  draw();
})();

/* =========================================================
   APP BUILDER — design an installable app, see it on the phone
   ========================================================= */
(() => {
  const root = $('#ab'); if (!root) return;
  const IND = {
    roofing: { n: 'Roofing', app: 'Summit Crew', c: '#f5b83d', who: 'Sam', mods: ['jobs', 'inspect', 'cal', 'reports'] },
    hvac: { n: 'Aircon & HVAC', app: 'CoolPro Field', c: '#7fd3e6', who: 'Dean', mods: ['jobs', 'cal', 'quotes', 'team'] },
    resto: { n: 'Restaurant', app: 'MK Kitchen', c: '#e0565b', who: 'Mika', mods: ['orders', 'stock', 'team', 'reports'] },
    clinic: { n: 'Clinic', app: 'SmileDesk', c: '#8ea8ff', who: 'Dr. Ana', mods: ['cal', 'patients', 'reports', 'team'] },
    agency: { n: 'Agency', app: 'Studio Hub', c: '#b39ddb', who: 'Joshua', mods: ['projects', 'clients', 'reports', 'team'] }
  };
  const MOD = {
    jobs: ['Jobs board', '<path d="M4 7h16v12H4zM9 7V5h6v2"/>', '6 today'], inspect: ['Inspections', '<path d="M9 4h6v3H9zM6 6h12v15H6z"/><path d="m9 14 2 2 4-4"/>', '2 to finish'],
    cal: ['Calendar', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', 'Next: 10:00'], reports: ['Reports & PDFs', '<path d="M6 3h9l3 3v15H6z"/><path d="M9 13h6M9 17h4"/>', '3 new'],
    quotes: ['Quotes', '<path d="M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2z"/>', '$12.4k open'], team: ['Team & chat', '<circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M16 5a3 3 0 0 1 0 6M18 14c1.6.6 2.6 2.4 3 5"/>', '4 online'],
    orders: ['Orders', '<path d="M4 5h2l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>', '18 tonight'], stock: ['Stock', '<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7"/>', '2 running low'],
    patients: ['Patients', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', '12 today'], projects: ['Projects', '<path d="M3 6h7l2 2h9v11H3z"/>', '5 active'],
    clients: ['Client portal', '<path d="M12 3 3 8l9 5 9-5zM5 12v5l7 4 7-4v-5"/>', '3 waiting'], pay: ['Payments', '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>', '$3.2k this week'],
    offline: ['Works offline', '<path d="M2 9a16 16 0 0 1 20 0M5 12.5a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>', 'Synced'], ai: ['AI assistant', '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/>', 'Ask anything']
  };
  const ORDER = ['jobs', 'inspect', 'cal', 'quotes', 'orders', 'stock', 'patients', 'projects', 'clients', 'reports', 'team', 'pay', 'offline', 'ai'];
  let ind = 'roofing', mods = new Set(IND.roofing.mods);
  const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  $('#abInd').innerHTML = Object.entries(IND).map(([k, v]) => `<button type="button" data-ind="${k}" class="${k === ind ? 'on' : ''}">${v.n}</button>`).join('');
  const drawMods = () => { $('#abMods').innerHTML = ORDER.map(k => `<label class="${mods.has(k) ? 'on' : ''}"><input type="checkbox" value="${k}" ${mods.has(k) ? 'checked' : ''}>${icon(MOD[k][1])}<span>${MOD[k][0]}</span></label>`).join(''); };
  const draw = () => {
    const I = IND[ind], list = ORDER.filter(k => mods.has(k));
    root.style.setProperty('--ac', I.c);
    $('#abName').textContent = I.app; $('#abIcon').textContent = I.app.split(' ').map(w => w[0]).join('');
    $('#abHi').textContent = `Good morning, ${I.who}`;
    $('#abTiles').innerHTML = list.slice(0, 8).map((k, i) => `<div class="ab-t" style="--i:${i}">${icon(MOD[k][1])}<b>${MOD[k][0]}</b><small>${MOD[k][2]}</small></div>`).join('') || '<p class="ab-none">Pick a few features →</p>';
    $('#abTabs').innerHTML = ['<span class="on">' + icon('<path d="M3 11 12 4l9 7v9H3z"/>') + 'Home</span>', ...list.slice(0, 3).map(k => `<span>${icon(MOD[k][1])}${MOD[k][0].split(' ')[0]}</span>`)].join('');
    const extra = Math.max(0, list.length - 4);
    const est = $('#abEst'); est.textContent = 'From ' + money(1500 + extra * 150) + ' · negotiable';
    $('#abWeeks').textContent = `${4 + Math.ceil(extra / 2)}–${6 + Math.ceil(extra / 2) + 1} weeks · ${list.length} features`;
    const ph = $('.ab-phone', root); ph.classList.remove('bump'); void ph.offsetWidth; ph.classList.add('bump');
  };
  curSubs.push(draw);
  $('#abInd').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ind = b.dataset.ind; mods = new Set(IND[ind].mods); $$('#abInd button').forEach(x => x.classList.toggle('on', x === b)); drawMods(); draw(); });
  $('#abMods').addEventListener('change', e => { const k = e.target.value; e.target.checked ? mods.add(k) : mods.delete(k); e.target.closest('label').classList.toggle('on', e.target.checked); draw(); });
  $('#abAsk').addEventListener('click', () => { const I = IND[ind]; window.open(wa(`Hi Ainexbot! I'd like a custom app for my ${I.n.toLowerCase()} business with: ${ORDER.filter(k => mods.has(k)).map(k => MOD[k][0]).join(', ')}.`), '_blank', 'noopener'); });
  drawMods(); draw();
})();

/* =========================================================
   PRICING — one-time builds, Ainexbot plans, retainers (USD, or AUD by choice)
   Every price is negotiable: "Make an offer" fills the offer form.
   ========================================================= */
const offerLink = id => $('#offer') ? `#offer` : `${base}hire.html?svc=${id}#offer`;
(() => {
  const pj = $('#projects');
  if (pj) {
    pj.innerHTML = A.PROJECTS.map((p, i) => `<article class="card pj lift rv ${p.hot ? 'hot' : ''}" style="--d:${(i % 4) * .06}s" id="price-${p.id}">
      ${p.hot ? '<span class="badge">Most requested</span>' : ''}<img class="pj-bot mimg" src="${M(p.img)}" alt="" loading="lazy">
      <h3>${esc(p.name)}</h3><div class="pj-price"><small>${p.from ? 'from' : ''}</small><b>${money(p.usd)}</b>${p.mo ? `<small>+ ${money(p.mo)}/mo</small>` : '<small>one-time</small>'}</div>
      <span class="pj-neg">Negotiable</span><span class="pj-time">${p.time}</span><ul>${p.feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <div class="pj-btns"><a class="btn block ${p.hot ? 'cta' : 'sec'}" href="${wa('Hi Joshua! I’m interested in: ' + p.name + '.')}" target="_blank" rel="noopener">Get a quote</a><a class="btn block ghost" href="${offerLink(p.id)}" data-offer="${p.id}">Make an offer</a></div></article>`).join('');
  }
  const mp = $('#mplans');
  if (mp) mp.innerHTML = A.PLANS.map(p => `<div class="card plan ${p.hot ? 'hot' : ''}">${p.hot ? '<span class="badge">Best value</span>' : ''}<h3>${p.name}</h3><span class="mute small">${p.blurb}</span>
      <div class="price">${A.planPrice(p)}${p.monthly ? '<small>/mo</small>' : ''}</div><span class="mute small">${A.planUnit(p)}</span>${p.note ? `<span class="plan-note">${p.note(money)}</span>` : ''}<ul>${p.feats.map(x => `<li>${x}</li>`).join('')}</ul>
      ${p.proof ? `<p class="plan-proof">${p.proofCase ? `<a href="${base}work.html#${p.proofCase}">${esc(p.proof)}</a>` : esc(p.proof)}</p>` : ''}
      <a class="btn block ${p.hot ? 'inv cta pulse' : p.id === 'free' ? 'cta' : 'sec'}" href="${base}signup.html${p.id === 'free' ? '' : '?plan=' + p.id}">${p.cta}</a>${p.hot || p.hook ? `<small class="plan-hook">About ${money(p.monthly / 30)} a day</small>` : ''}</div>`).join('');
  const ep = $('#eplan'), E = A.ELITE;
  if (ep && E) ep.innerHTML = `<div class="card elite rv"><div class="elite-l"><span class="elite-badge">Premium · all-in</span><h3>${esc(E.name)}</h3><p class="mute">${esc(E.blurb)}</p>
      <div class="price">${money(E.monthly)}<small>/mo</small></div><span class="mute small">per month · ${money(E.setup)} one-time setup</span><p class="elite-note">${esc(E.note)}</p>
      <div class="elite-btns"><a class="btn inv cta lg" href="${base}call.html">${esc(E.cta)} <span class="arr" aria-hidden="true">→</span></a><a class="btn ghost-inv lg" href="${wa('Hi Joshua! I’d like to talk about Ainexbot Elite.')}" target="_blank" rel="noopener">WhatsApp Joshua</a></div></div>
    <ul class="elite-f">${E.feats.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  const rp = $('#rplans');
  if (rp) rp.innerHTML = A.RETAINERS.map(p => `<div class="card plan ${p.hot ? 'hot' : ''}">${p.hot ? '<span class="badge">Most popular</span>' : ''}<h3>${p.name}</h3><span class="mute small">${p.blurb}</span>
      <div class="price">${p.price ? money(p.price) : 'Custom'}</div><span class="mute small">${p.price ? 'per month · negotiable' : 'quoted per agency'}</span><ul>${p.feats.map(x => `<li>${x}</li>`).join('')}</ul>${p.proof ? `<p class="plan-proof">${esc(p.proof)}</p>` : ''}
      <a class="btn block ${p.hot ? 'inv cta' : 'sec'}" href="${wa(`Hi Joshua! I'd like to talk about the ${p.name} plan.`)}" target="_blank" rel="noopener">Talk to Joshua</a></div>`).join('');
})();

/* =========================================================
   MAKE AN OFFER — pick a service, slide your budget, send it
   ========================================================= */
(() => {
  const form = $('#offerForm'); if (!form) return;
  const ALL = [...A.PROJECTS.map(p => ({ id: p.id, name: p.name, usd: p.usd, mo: p.mo })),
    ...A.RETAINERS.filter(r => r.price).map(r => ({ id: r.id, name: r.name + ' plan (monthly)', usd: r.price, monthly: true })),
    { id: 'hourly', name: 'Hire me by the hour', usd: 20, hourly: true }, { id: 'parttime', name: 'Part-time or full-time remote (agencies)', usd: 1000, monthly: true }];
  const sel = $('#offSvc'), rng = $('#offBudget'), out = $('#offOut'), list = $('#offList'), bot = $('#offBot'), note = $('#offNote');
  sel.innerHTML = ALL.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  const q = new URLSearchParams(location.search).get('svc'); if (q && ALL.some(s => s.id === q)) sel.value = q;
  const svc = () => ALL.find(s => s.id === sel.value);
  const unit = s => s.hourly ? '/hr' : s.monthly ? '/mo' : '';
  const setRange = () => { const s = svc(); rng.min = Math.max(1, Math.round(s.usd * .4)); rng.max = Math.round(s.usd * 1.5); rng.step = s.usd < 100 ? 1 : s.usd < 1000 ? 10 : 50; rng.value = s.usd; list.textContent = `Listed at ${money(s.usd)}${unit(s)}${s.mo ? ` + ${money(s.mo)}/mo` : ''}`; draw(); };
  const draw = () => {
    const s = svc(), v = +rng.value, r = v / s.usd;
    out.textContent = money(v) + unit(s);
    rng.style.setProperty('--p', ((v - rng.min) / (rng.max - rng.min) * 100) + '%');
    const pose = r >= 1 ? 'celebrate' : r >= .8 ? 'thumbs' : r >= .6 ? 'point' : 'sleep2';
    if (!bot.src.endsWith(pose + '.webp')) { bot.classList.remove('pop'); void bot.offsetWidth; bot.src = M(pose); bot.classList.add('pop'); }
    note.textContent = r >= 1 ? 'Deal! Let’s get started.' : r >= .8 ? 'Very doable. Send it over.' : r >= .6 ? 'Let’s talk: we can trim the scope to fit.' : 'Tight, but send it. We’ll find a smaller first step.';
  };
  const msg = () => { const f = new FormData(form), s = svc(); return `Hi Joshua! I'd like to make an offer.\n\nService: ${s.name}\nMy budget: ${money(+rng.value)}${unit(s)} (listed at ${money(s.usd)}${unit(s)})\nTimeline: ${f.get('when')}\nName: ${f.get('name')}\nEmail: ${f.get('email')}\nAbout the project: ${f.get('about') || '-'}`; };
  const ok = () => { if (form.checkValidity()) return true; form.reportValidity(); return false; };
  sel.addEventListener('change', setRange); rng.addEventListener('input', draw);
  if (HOOK) { const sb = form.querySelector('[type=submit]'); sb.innerHTML = 'Send my offer <span class="arr">→</span>'; $('#offMail').textContent = 'Or chat on WhatsApp'; }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!ok()) return;
    if (!HOOK) { window.open(wa(msg()), '_blank', 'noopener'); return; }
    const f = new FormData(form), s = svc(), sb = form.querySelector('[type=submit]');
    sb.disabled = true; sb.textContent = 'Sending…';
    await sendHook({ type: 'offer', name: f.get('name'), email: f.get('email'), service: s.name, budget: money(+rng.value) + unit(s), listed: money(s.usd) + unit(s), when: f.get('when'), about: f.get('about'), website: f.get('website') || '' });
    sb.disabled = false; sb.innerHTML = 'Sent ✓ Check your email'; note.textContent = 'Offer sent! You’ll get a reply within 24 hours.'; bot.src = M('celebrate');
  });
  $('#offMail').addEventListener('click', e => { e.preventDefault(); if (HOOK) { if (ok()) window.open(wa(msg()), '_blank', 'noopener'); return; } if (ok()) location.href = `mailto:${A.contact.email}?subject=${encodeURIComponent('Offer: ' + svc().name)}&body=${encodeURIComponent(msg())}`; });
  document.addEventListener('click', e => { const b = e.target.closest('[data-offer]'); if (!b || !$('#offer')) return; e.preventDefault(); sel.value = b.dataset.offer; setRange(); $('#offer').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
  setRange();
})();

/* ---------- copy email ---------- */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); const t = b.textContent; b.textContent = 'Copied ✓'; setTimeout(() => { b.textContent = t; }, 1600); } catch (e) { location.href = 'mailto:' + b.dataset.copy; }
}));

/* =========================================================
   DASHBOARD TOUR — what clients see when they log in
   ========================================================= */
(() => {
  const root = $('#tour'); if (!root) return;
  const T = [
    { k: 'project', t: 'My project', plan: 'Free', d: 'See exactly where your build is: milestones, what’s done, what’s next and the launch date. No more “any update?” messages.',
      v: `<div class="tv-h"><b>Premium 3D website</b><span class="tv-pill">68% done</span></div><div class="tv-bar"><i style="width:68%"></i></div>
      <ul class="tv-ms"><li class="ok">Strategy call and sitemap</li><li class="ok">Design approved</li><li class="ok">Homepage 3D scroll built</li><li class="now">Inner pages · in progress</li><li>Testing and launch · Jan 20</li></ul>` },
    { k: 'files', t: 'Files & requests', plan: 'Free', d: 'Every file, login and deliverable in one place. Need a change? Send a request and watch it move from received to done.',
      v: `<div class="tv-h"><b>Requests</b><span class="tv-pill">2 open</span></div><ul class="tv-rq"><li><span>Change the hero photo</span><em class="done">Done</em></li><li><span>Add a Spanish version</span><em class="prog">In progress</em></li><li><span>New pricing section</span><em>Received</em></li></ul><div class="tv-files"><span>Brand-kit.zip</span><span>Homepage-v3.pdf</span><span>Logins.txt</span></div>` },
    { k: 'leads', t: 'Leads & pipeline', plan: 'Pro', d: 'Every enquiry from your website, ads, Facebook and missed calls lands here, with the auto-reply already sent.',
      v: `<div class="tv-h"><b>Pipeline</b><span class="tv-pill">This week</span></div><div class="tv-kb"><div><small>New · 6</small><i>Sam T.</i><i>Priya K.</i></div><div><small>Booked · 4</small><i>Liam R.</i><i>Ana M.</i></div><div><small>Won · 3</small><i class="won">Jo B. · $4,200</i></div></div>` },
    { k: 'book', t: 'Bookings', plan: 'Pro', d: 'Calls and site visits booked straight into your calendar by your website, your automations or your AI agent. Reminders go out on their own.',
      v: `<div class="tv-h"><b>Today</b><span class="tv-pill">3 booked</span></div><ul class="tv-cal"><li><time>9:00</time><span>Site visit · Bayview<small>Booked by the AI agent</small></span></li><li><time>11:30</time><span>Quote call · Sam T.<small>Booked from the website</small></span></li><li><time>2:00</time><span>Inspection · Ana M.<small>Reminder sent ✓</small></span></li></ul>` },
    { k: 'report', t: 'Weekly report', plan: 'Pro', d: 'One page every Monday: leads, bookings, reviews, website visits and, on Pro + AI, what the AI recommends you do next.',
      v: `<div class="tv-h"><b>Last 7 days</b><span class="tv-pill">+18%</span></div><div class="tv-kpi"><span><b>24</b>Leads</span><span><b>11</b>Booked</span><span><b>5★</b>3 new reviews</span><span><b>1.9k</b>Site visits</span></div><div class="tv-spark">${[30, 42, 38, 55, 48, 66, 72].map(h => `<i style="height:${h}%"></i>`).join('')}</div><p class="tv-ai">✦ AI: reply faster on weekends. 4 leads waited over an hour.</p>` },
    { k: 'bill', t: 'Invoices', plan: 'Free', d: 'Quotes, invoices and receipts in USD or AUD, with what’s paid and what’s due. No surprises.',
      v: `<div class="tv-h"><b>Billing</b><span class="tv-pill">All paid</span></div><ul class="tv-rq"><li><span>Deposit · 3D website</span><em class="done">Paid</em></li><li><span>Ainexbot Pro · Dec</span><em class="done">Paid</em></li><li><span>Final payment · on launch</span><em>Upcoming</em></li></ul>` }
  ];
  const tabs = $('#tourTabs'), view = $('#tourView'), txt = $('#tourTxt');
  tabs.innerHTML = T.map((x, i) => `<button type="button" role="tab" class="${i ? '' : 'on'}"><b>${x.t}</b><small>${x.plan}</small></button>`).join('');
  let cur = 0, timer;
  const show = i => { cur = i; $$('button', tabs).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
    view.innerHTML = T[i].v; view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
    txt.innerHTML = `<span class="tv-plan">${T[i].plan === 'Free' ? 'Included free' : 'Ainexbot ' + T[i].plan}</span><h3>${T[i].t}</h3><p>${T[i].d}</p>`; };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; clearInterval(timer); show($$('button', tabs).indexOf(b)); });
  show(0);
  if (!RM) { timer = setInterval(() => show((cur + 1) % T.length), 5000); root.addEventListener('pointerenter', () => clearInterval(timer), { once: true }); }
})();

/* =========================================================
   FREE STRATEGY CALL — pick a day and time, send the request
   Joshua's hours are set in Manila time (CALL_HOURS) and shown
   in the visitor's own time zone. Set AINEX.contact.callUrl in
   config.js to a booking calendar to add a "Book instantly" button.
   ========================================================= */
(() => {
  const form = $('#callForm'); if (!form) return;
  const CALL_HOURS = [9, 10, 11, 13, 14, 15, 16, 19, 20];   // Manila time (UTC+8), Mon–Sat
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone';
  const days = $('#callDays'), times = $('#callTimes'), sum = $('#callSum');
  $('#callTz').textContent = '· ' + tz.replace(/_/g, ' ');
  const slotUTC = (d, h) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h - 8, 0));
  // next 10 Manila working days (Mon–Sat), starting tomorrow
  const list = [], now = new Date();
  for (let k = 1; list.length < 10 && k < 20; k++) {
    const m = new Date(now.getTime() + 8 * 3600e3 + k * 864e5);            // shift to Manila calendar
    const md = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate()));
    const mmdd = String(md.getUTCMonth() + 1).padStart(2, '0') + '-' + String(md.getUTCDate()).padStart(2, '0');
    if (md.getUTCDay() !== 0 && !['12-25', '01-01'].includes(mmdd)) list.push(md);   // Sundays and holidays off
  }
  let day = 0, slot = null;
  const fmtD = d => slotUTC(d, 12).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtT = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  days.innerHTML = list.map((d, i) => { const [w, ...rest] = fmtD(d).split(' '); return `<button type="button" role="radio" aria-checked="${!i}" class="${i ? '' : 'on'}" data-i="${i}"><small>${w.replace(',', '')}</small><b>${rest.join(' ')}</b></button>`; }).join('');
  const drawTimes = () => {
    times.innerHTML = CALL_HOURS.map(h => { const s = slotUTC(list[day], h); return s > now ? `<button type="button" role="radio" aria-checked="false" data-t="${s.toISOString()}">${fmtT(s)}</button>` : ''; }).join('');
    slot = null; update();
  };
  const update = () => {
    if (!slot) { sum.innerHTML = 'Pick a time for <b>' + slotUTC(list[day], 12).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) + '</b>.'; return; }
    sum.innerHTML = `<b>${slot.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}, ${fmtT(slot)}</b> your time · ${slot.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' })} in Manila`;
  };
  days.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; day = +b.dataset.i; $$('button', days).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); drawTimes(); });
  times.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; slot = new Date(b.dataset.t); $$('button', times).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); update(); });
  const msg = () => {
    const f = new FormData(form);
    return `Hi Joshua! I'd like to book a free strategy call.\n\nTime: ${slot.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} (${tz}) = ${slot.toLocaleString('en-PH', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' })} Manila time\nName: ${f.get('name')}\nBusiness: ${f.get('biz') || '-'}\nEmail: ${f.get('email')}\nHelp with: ${f.get('topic')}`;
  };
  const check = () => {
    if (!slot) { sum.innerHTML = '<span class="call-err">Please pick a time first.</span>'; times.classList.remove('shake'); void times.offsetWidth; times.classList.add('shake'); return false; }
    if (!form.checkValidity()) { form.reportValidity(); return false; }
    return true;
  };
  const done = how => { $('#callDoneTxt').textContent = `Your request for ${slot.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} is ready in ${how}. Hit send, and Joshua will confirm within 24 hours.`; $('#callDone').hidden = false; };
  const payload = () => { const f = new FormData(form); return { type: 'call', start: slot.toISOString(), clientTime: `${slot.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} (${tz})`, name: f.get('name'), biz: f.get('biz'), email: f.get('email'), topic: f.get('topic'), website: f.get('website') || '' }; };
  if (HOOK) { $('#callGo').innerHTML = 'Request this time <span class="arr">→</span>'; $('#callMail').textContent = 'Or message me on WhatsApp'; }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!check()) return;
    if (HOOK) {
      const b = $('#callGo'); b.disabled = true; b.textContent = 'Sending…';
      await sendHook(payload());
      b.disabled = false; b.innerHTML = 'Request this time <span class="arr">→</span>';
      $('#callDoneTxt').textContent = `Your request for ${slot.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} is in. Check your email: Joshua confirms within 24 hours and sends a calendar invite.`;
      $('#callDone').querySelector('h3').textContent = 'Request sent!'; $('#callDone').hidden = false; return;
    }
    window.open(wa(msg()), '_blank', 'noopener'); done('WhatsApp');
  });
  $('#callMail').addEventListener('click', e => { e.preventDefault(); if (!check()) return; if (HOOK) { window.open(wa(msg()), '_blank', 'noopener'); done('WhatsApp'); return; } location.href = `mailto:${A.contact.email}?subject=${encodeURIComponent('Free strategy call request')}&body=${encodeURIComponent(msg())}`; done('your email app'); });
  $('#callAgain').addEventListener('click', () => { $('#callDone').hidden = true; });
  if (A.contact.callUrl) { const ib = $('#callInstant'); ib.href = A.contact.callUrl; ib.hidden = false; }
  drawTimes();
})();

/* =========================================================
   INSTALL — Ainexbot as an app (PWA)
   ========================================================= */
let deferred = null;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $$('[data-install]').forEach(b => b.classList.add('ready')); });
$$('[data-install]').forEach(b => b.addEventListener('click', async () => {
  const tip = $('#installTip');
  if (standalone) { if (tip) tip.textContent = 'You’re already using the installed app.'; return; }
  if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (tip) tip.textContent = r.outcome === 'accepted' ? 'Installed! Look for Ainexbot on your home screen.' : 'No problem, you can install it any time.'; return; }
  if (tip) tip.textContent = isIOS ? 'On iPhone: tap Share, then “Add to Home Screen”.' : 'In Chrome or Edge: open the menu (⋮), then “Install app” or “Add to Home screen”.';
}));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register(base + 'sw.js').catch(() => {}));

/* ---------- lazy local/remote media anywhere ---------- */
$$('img[data-local]:not(#fgrid img), video[data-local]:not(#show video)').forEach(el => el.tagName === 'VIDEO' ? (el.classList.add('on'), watchVid(el)) : lazy(el));

applyCur();

/* reveal anything this file rendered (site.js only knows about what existed before) */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv:not(.in)').forEach(el => io.observe(el));
} else $$('.rv').forEach(el => el.classList.add('in'));

/* signed in? the header "Log in" links become "Dashboard" */
try {
  const ls = Object.keys(localStorage), signedIn = ls.some(k => /^sb-.*-auth-token$/.test(k)) || localStorage.getItem('ainexbot.session') || sessionStorage.getItem('ainexbot.session');
  if (signedIn) $$('a.login, a.navlogin').forEach(a => { a.textContent = 'Dashboard'; a.href = a.getAttribute('href').replace('login.html', 'app.html'); });
} catch (e) {}

/* phones: copy the header's strategy-call button into the menu */
try {
  const nav = $('#mainnav'), cta = $('.topnav .end > a.btn.cta');
  if (nav && cta && !$('.navcta', nav)) { const c = cta.cloneNode(true); c.classList.add('navcta'); nav.appendChild(c); }
} catch (e) {}
})();

/* ---------- currency picker on the pricing page (reloads so every price redraws) ---------- */
(() => {
  const sw = document.querySelector('.curswitch'); if (!sw || !window.AINEX.cur) return;
  const cur = window.AINEX.cur(), C = window.AINEX.CURS, sel = sw.querySelector('.cursel');
  if (sel) {
    sel.innerHTML = Object.keys(C).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${k} ${C[k].sym} · ${C[k].name}</option>`).join('');
    sel.addEventListener('change', () => { window.AINEX.setCur(sel.value); location.reload(); });
    const home = window.AINEX.homeCur ? window.AINEX.homeCur() : 'USD';
    if (home !== cur && C[home]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'curhint'; b.textContent = 'Show in ' + C[home].sym + ' ' + home;
      b.addEventListener('click', () => { window.AINEX.setCur(home); location.reload(); }); sw.appendChild(b);
    }
  }
})();

/* ---------- homepage: Ainexbot Pro demo (tabs play a short story; the mascot narrates) ---------- */
(() => {
  const feed = document.getElementById('pxFeed'); if (!feed) return;
  const say = document.getElementById('pxSay'), bot = document.getElementById('pxBot');
  const S = {
    lead: { bot: 'phone', said: 'New lead! Replying before they call anyone else…', done: 'Booked in 4 minutes. You didn’t lift a finger.', steps: [
      ['b', '📝', '8:02 PM', 'Sam filled in your quote form', 'Roof leak · Bayview · wants a quote this week'],
      ['', '⚡', '8:02 PM · 40 seconds later', 'Ainexbot texted Sam back', '', 'Hi Sam, thanks for reaching out to North City Roofing! Pick a time for your free quote: ainexbot.com/book'],
      ['g', '📅', '8:06 PM', 'Sam booked Tue 9:00 AM', 'Added to your calendar · reminder set for Monday'],
      ['a', '📊', 'Pipeline', 'Moved to “Booked”', 'You see it in your inbox and app, ready for Tuesday'] ] },
    missed: { bot: 'megaphone', said: 'You’re on a roof. I’ve got the phone.', done: 'Missed call saved. That’s a job you’d have lost.', steps: [
      ['a', '📞', '11:14 AM', 'Missed call from (415) 555-0142', 'You were on a job'],
      ['', '💬', '11:14 AM · instantly', 'Ainexbot texted them back', '', 'Sorry we missed your call! This is North City Roofing. How can we help? You can also book here: ainexbot.com/book'],
      ['b', '↩️', '11:17 AM', 'They replied', '“Need a gutter repair, any time Thursday?”'],
      ['g', '🔔', '11:17 AM', 'You got a notification', 'Reply from your phone when you’re down, the lead is waiting in your inbox'] ] },
    review: { bot: 'thumbs', said: 'Job done? Let’s get you that 5-star review.', done: 'Another 5 stars on Google. More calls next month.', steps: [
      ['g', '✅', 'Thursday 3:30 PM', 'Job marked won', 'Gutter repair · $640'],
      ['', '⭐', 'Thursday 5:30 PM · 2 hours later', 'Ainexbot asked for a review', '', 'Thanks for choosing North City Roofing, Dana! Would you leave us a quick Google review? It really helps.'],
      ['a', '🔁', 'Sunday', 'Friendly follow-up, only if needed', 'One reminder, never spam'],
      ['b', '🏆', 'Sunday 10:02 AM', 'New 5-star review on Google', '“Fast, friendly and on time. Highly recommend!”'] ] }
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [], cur = 'lead';
  const talk = t => { say.classList.add('swap'); setTimeout(() => { say.textContent = t; say.classList.remove('swap'); }, reduce ? 0 : 200); };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function play(k) {
    cur = k; timers.forEach(clearTimeout); timers = [];
    const s = S[k];
    document.querySelectorAll('[data-px]').forEach(b => { const on = b.dataset.px === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    bot.src = 'assets/mascot/' + s.bot + '.webp'; talk(s.said);
    feed.innerHTML = s.steps.map(([c, ic, t, h, sub, bub]) => `<li><span class="ic ${c}" aria-hidden="true">${ic}</span><div><span class="t">${esc(t)}</span><b>${esc(h)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}${bub ? `<span class="bub">${esc(bub)}</span>` : ''}</div></li>`).join('');
    const items = [...feed.children];
    if (reduce) { items.forEach(li => li.classList.add('in')); talk(s.done); return; }
    items.forEach((li, i) => timers.push(setTimeout(() => li.classList.add('in'), 250 + i * 1100)));
    timers.push(setTimeout(() => { talk(s.done); bot.src = 'assets/mascot/celebrate.webp'; }, 250 + items.length * 1100 + 300));
  }
  document.querySelectorAll('[data-px]').forEach(b => b.addEventListener('click', () => play(b.dataset.px)));
  document.getElementById('pxReplay').addEventListener('click', () => play(cur));
  // arrow keys between tabs
  document.querySelector('.px-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ks = Object.keys(S), i = ks.indexOf(cur), n = ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length];
    play(n); document.querySelector(`[data-px="${n}"]`).focus();
  });
  // start when the section scrolls into view
  let started = false;
  const go = () => { if (!started) { started = true; play('lead'); } };
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { go(); o.disconnect(); } }, { threshold: .35 }).observe(feed);
  else go();
})();
