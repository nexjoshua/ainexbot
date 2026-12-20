/* =========================================================
   Ainexbot — site.js  (homepage + work page)
   ========================================================= */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const { PLANS, CASES, contact } = window.AINEX;
const I = p => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const wa = t => `https://wa.me/${contact.wa}?text=${encodeURIComponent(t)}`;
const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString();
const set = (sel, fn) => { const el = $(sel); if (el) fn(el); };

set('#yr', el => el.textContent = new Date().getFullYear());
set('#fab', el => el.href = wa('Hi Ainexbot! I have a question.'));
/* AI chat bubble (widget.js): the WhatsApp button stays until the chat is ready, then steps aside */
if ($('#fab') && !document.querySelector('script[src*="widget.js"]')) {
  addEventListener('ainexbot-chat-ready', () => set('#fab', el => { el.hidden = true; el.style.display = 'none'; }), { once: true });
  const w = document.createElement('script'); w.src = 'widget.js?v=1'; w.async = true;
  w.dataset.bot = 'ainexbot'; w.dataset.whatsapp = contact.wa;
  document.body.appendChild(w);
}
set('#waBand', el => el.href = wa('Hi Ainexbot! Can you show me around?'));
document.addEventListener('mouseover', e => { const c = e.target.closest('.cta'); if (c && heroBot && !c.contains(e.relatedTarget)) heroBot.set('happy', 900); });
document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => { Auth.demo(); location.href = 'app.html'; }));

/* ---------- mascots ---------- */
let heroBot = null, calcBot = null;
set('#heroBot', el => heroBot = Mascot.mount(el, { size: 'min(300px,70vw)', greet: 'Hi! I’m Ainexbot.', sleep: 25000,
  lines: ['I build websites and apps.', 'I automate the busywork.', 'Let’s get your time back!', 'Tap what eats your week below!'] }));
set('#peekBot', el => Mascot.mount(el, { size: '150px', lines: ['This is your dashboard!', 'Click “Try the live demo”.'] }));
set('#bandBot', el => Mascot.mount(el, { size: '190px', lines: ['Let’s do this!', 'Say hi on WhatsApp!'] }));
set('#workBot', el => Mascot.mount(el, { size: 'min(220px,50vw)', greet: 'Here’s what we’ve built!' }));

/* ---------- tools strip (logos: copy /images/logos from ainexdev into assets/logos) ---------- */
set('#tools', el => {
  /* logo files live in assets/logos (same names as ainexdev.com/images/logos) */
  const one = [['GoHighLevel', 'ghl'], ['Zapier', 'zapier'], ['Make', 'make'], ['n8n', 'n8n'], ['Appointwise', 'agentai'], ['Claude', 'claude'], ['ChatGPT', 'chatgpt'], ['Gemini', 'gemini'], ['Canva', 'canva'], ['GitHub', 'github'], ['Vercel', 'vercel'], ['VS Code', 'vscode']]
    .map(([n, f]) => `<span class="tool" title="${n}"><img src="assets/logos/${f}.png" data-remote="${contact.site}/images/logos/${f}.png" alt="${n}" onerror="AINEX.imgFallback(this,'.none')"><span class="tname">${n}</span></span>`).join('');
  el.innerHTML = one + one.replace(/<span class="tool"/g, '<span class="tool" aria-hidden="true"');
});

/* ---------- features + steps ---------- */
const P = {
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.6 3 5.2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  ads: '<path d="M3 20h18M6 16l4-5 3 3 5-7"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', spark: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', msg: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>', check: '<path d="m5 12 5 5 9-10"/>'
};
const VIZ = {
  kanban: '<div class="kb3"><div class="c"><b>New lead</b><i class="k"></i><i class="k"></i><i class="k"></i></div><div class="c"><b>Booked</b><i class="k"></i><i class="k"></i></div><div class="c"><b>Won</b><i class="k"></i></div><span class="mover"></span></div>',
  chat: '<div class="chatv"><span class="l">Hi! Can I get a quote?</span><span class="r">Sure! What type of system?</span><span class="l">Ducted, 4 bedrooms</span></div>',
  cal: '<div class="calv">' + Array.from({ length: 15 }, (_, i) => `<i class="${i === 7 ? 'on' : ''}"></i>`).join('') + '</div>',
  bars: '<div class="barsv"><i style="--h:40%"></i><i style="--h:55%"></i><i style="--h:48%"></i><i style="--h:70%"></i><i style="--h:62%"></i><i style="--h:85%"></i><i style="--h:96%"></i><span class="note"><b>Ainexbot says</b><br>Move budget to “Spring offer”: cheapest leads.</span></div>',
  flow: '<div class="flowv"><span class="n">New lead</span><span class="ln"></span><span class="n">Auto-reply</span><span class="ln"></span><span class="n hot">Booked</span></div>',
  phone: '<div class="phonev"><span class="l">How much roughly?</span><span class="r">Quick 10 min call?</span><span class="l">tomorrow arvo works</span><span class="r">Booked: Tue 2:00 PM</span></div>'
};
set('#bento', el => el.innerHTML = [
  ['users', 'Contacts and pipeline', 'Every lead in one list, with a drag-and-drop pipeline from new lead to won job.', 'kanban', 1],
  ['chat', 'All your conversations', 'Reply to texts and chats from one inbox, so no message is missed.', 'chat'],
  ['cal', 'Calendar and bookings', 'See the week ahead and book calls or site visits in a couple of clicks.', 'cal'],
  ['ads', 'Ad reports with notes', 'Your Meta Ads numbers in plain English, with what to change next.', 'bars', 1],
  ['bolt', 'Automations, done for you', 'Speed-to-lead, missed-call text back, reminders and review requests, built and tested by our team.', 'flow', 1],
  ['spark', 'AI booking agent', 'An SMS agent that answers questions and books the call inside the chat.', 'phone']
].map(([i, t, d, v, wide], n) => `<div class="card tile lift rv ${wide ? 'wide' : ''}" style="--d:${(n % 3) * .08}s"><div class="viz">${VIZ[v]}</div><div class="txt"><h3><span class="ic">${I(P[i])}</span>${t}</h3><p>${d}</p></div></div>`).join(''));
set('#steps', el => el.innerHTML = [
  ['Create your free account', 'Sign up in a minute. Your workspace, pipeline and calendar are ready straight away.'],
  ['Tell us what to automate', 'Message us on WhatsApp or fill in the form. We look at how leads reach you today.'],
  ['We build and test it', 'Our team sets up and tests every automation, then you watch the bookings come in.']
].map(([t, d], n) => `<div class="step rv" style="--d:${n * .12}s"><span class="num">${n + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join(''));

/* ---------- work cards (homepage) and full list (work page) ---------- */
set('#wcards', el => el.innerHTML = ['shefer', 'booking-agent', 'ncr'].map(id => CASES.find(c => c.id === id)).map(c => {
  const img = c.imgs && c.imgs[0];
  return `<a class="card wcard lift rv" href="work.html#${c.id}"><div class="img"><span class="ph">${c.stack}</span>${img ? `<img src="${img[0]}" alt="${img[1]}" loading="lazy" ${img[2] ? `data-remote="${img[2]}"` : ''} onerror="AINEX.imgFallback(this,'.none')">` : ''}</div>
    <div class="body"><span class="small mute">${c.kicker}</span><h3>${c.title}</h3><p>${c.problem.length > 140 ? c.problem.slice(0, 137) + '…' : c.problem}</p>
    <div class="stat">${c.stats.slice(0, 2).map(([b, l]) => `<div><b>${b}</b><span class="small mute">${l}</span></div>`).join('')}</div></div></a>`;
}).join(''));
set('#cases', el => {
  el.innerHTML = CASES.map(c => window.AINEX.caseHTML(c)).join('');
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
});

/* ---------- pricing ---------- */
set('#plans', el => el.innerHTML = PLANS.map(p => {
  const href = p.id === 'agency' ? wa('Hi Ainexbot! I’m interested in the Agency plan.') : `signup.html${p.id === 'free' ? '' : '?plan=' + p.id}`;
  return `<div class="card plan rv ${p.hot ? 'hot' : ''}">${p.hot ? '<span class="badge">Most popular</span>' : ''}<h3>${p.name}</h3><span class="mute small">${p.blurb}</span>
  <div class="price">${window.AINEX.planPrice(p)}${p.monthly ? '<small>/mo</small>' : ''}</div><span class="mute small">${window.AINEX.planUnit(p)}</span><ul>${p.feats.map(x => `<li>${x}</li>`).join('')}</ul>${p.proof ? `<p class="plan-proof">${p.proof}</p>` : ''}
  <a class="btn block ${p.hot ? 'inv cta pulse' : p.id === 'free' ? 'cta' : 'sec'}" href="${href}" ${p.id === 'agency' ? 'target="_blank" rel="noopener"' : ''}>${p.cta}</a></div>`;
}).join(''));

/* ---------- savings calculator ---------- */
const COSTS = [
  { id: 'crm', name: 'CRM and pipeline software', note: 'Where you keep leads and deals', v: 97 },
  { id: 'sched', name: 'Booking and scheduling app', note: 'Online booking calendar', v: 15 },
  { id: 'sms', name: 'Text follow-up tool', note: 'Auto replies and reminders', v: 49 },
  { id: 'rev', name: 'Review request tool', note: 'Asks customers for Google reviews', v: 50 },
  { id: 'rep', name: 'Ad reporting dashboard', note: 'Weekly ad numbers', v: 39 }
];
/* which tools each plan replaces, and whether follow-up time is automated */
const COVER = { pro: { tools: ['crm', 'sched', 'sms', 'rev'], auto: true }, ai: { tools: ['crm', 'sched', 'sms', 'rev', 'rep'], auto: true } };
let planId = 'pro', lastMood = '';
set('#costs', el => {
  el.innerHTML = COSTS.map(c => `<div class="cost" data-id="${c.id}"><input type="checkbox" id="ck-${c.id}" checked><label for="ck-${c.id}">${c.name}<small>${c.note}</small></label><span class="money"><span>$</span><input type="number" min="0" value="${c.v}" id="v-${c.id}" aria-label="${c.name}, dollars a month" inputmode="decimal"></span></div>`).join('');
  calcBot = Mascot.mount($('#calcBot'), { size: '120px', follow: true, waveOnHover: false, lines: ['Change the numbers!', 'Every lead counts.'] });
  $('#planpick').innerHTML = PLANS.filter(p => COVER[p.id]).map(p => `<button type="button" data-plan="${p.id}" class="${p.id === planId ? 'on' : ''}">${p.name.replace('Ainexbot ', '')}</button>`).join('');
  document.addEventListener('input', e => { if (e.target.closest('.calc')) calc(); });
  document.addEventListener('change', e => { if (e.target.closest('.calc')) calc(); });
  $('#planpick').addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; planId = b.dataset.plan; $('#planpick').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); calc(); });
  calc();
});
function tween(el, to) {
  const from = +el.dataset.v || 0; el.dataset.v = to;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = money(to); return; }
  const t0 = performance.now(), dur = 500;
  cancelAnimationFrame(el._raf);
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = money(from + (to - from) * e); if (k < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}
function calc() {
  const num = id => Math.max(0, parseFloat($('#' + id).value) || 0);
  const plan = PLANS.find(p => p.id === planId), cov = COVER[planId];
  let now = 0, withAx = plan.monthly + (plan.setup ? plan.setup / 12 : 0), replaced = 0;
  COSTS.forEach(c => {
    const on = $('#ck-' + c.id).checked, v = num('v-' + c.id);
    $(`.cost[data-id="${c.id}"]`).classList.toggle('off', !on);
    if (!on) return;
    now += v;
    if (cov.tools.includes(c.id)) replaced++; else withAx += v;
  });
  const hrs = num('hrs'), timeCost = hrs * 4.33 * num('rate'), share = Math.min(100, num('share')) / 100;
  $('#hrsOut').textContent = hrs + ' h'; $('#jobsOut').textContent = num('jobs');
  now += timeCost; withAx += cov.auto ? timeCost * (1 - share) : timeCost;
  const yearly = (now - withAx) * 12, rev = num('jobs') * num('jobVal') * 12, max = Math.max(now, withAx, 1);
  $('#nowOut').textContent = money(now) + '/mo'; $('#withOut').textContent = money(withAx) + '/mo';
  $('#withLab').textContent = `With Ainexbot ${plan.name.replace('Ainexbot ', '')}`;
  $('#nowBar').style.width = (now / max * 100) + '%'; $('#withBar').style.width = (withAx / max * 100) + '%';
  $('#bigLab').textContent = yearly >= 0 ? 'You could save every year' : 'Extra cost a year';
  tween($('#saveOut'), Math.abs(yearly));
  $('#saveNote').textContent = `Replaces ${replaced} of your tools${cov.auto ? ` and about ${Math.round(hrs * share * 4.33)} hours of follow-up a month` : ''}.${plan.setup ? ' Includes the setup fee spread over a year.' : ''}`;
  tween($('#revOut'), rev);
  $('#calcCta').href = planId === 'free' ? 'signup.html' : 'signup.html?plan=' + planId;
  const mood = yearly > 3000 || rev > 10000 ? 'wow' : yearly > 0 ? 'happy' : 'sad';
  if (calcBot && mood !== lastMood) {
    lastMood = mood; calcBot.set(mood);
    calcBot.say(mood === 'wow' ? 'Whoa, that adds up!' : mood === 'happy' ? 'Nice savings!' : 'Your setup is already lean. Let’s talk!', 2200);
    if (heroBot && mood === 'wow') heroBot.set('wow', 900);
  }
}

/* ---------- the race for the lead ---------- */
set('#race', () => {
  const A = [['9:41 PM', 'A new lead fills in your quote form', 'You’re having dinner with the family.'], ['9:42 PM', 'The enquiry waits in your inbox', 'No reply. The lead keeps searching.'], ['10:05 PM', 'They message two other businesses', 'One of them replies straight away.'], ['7:58 AM', 'You see the lead the next morning', 'You call back. No answer.'], ['8:20 AM', '“Sorry, we’ve already booked someone.”', 'The job goes to a competitor.']];
  const B = [['9:41 PM', 'A new lead fills in your quote form', 'You’re having dinner with the family.'], ['9:41 PM', 'Ainexbot texts back in seconds', '“Hi Sam! Thanks for your enquiry…”'], ['9:43 PM', 'Answers “do you do ducted?”', 'Short answer from your knowledge base.'], ['9:44 PM', 'Books a call from your live calendar', 'Tuesday, 10:00 AM. Confirmation sent.'], ['7:58 AM', 'You wake up to a booked call', 'Reminder already scheduled.']];
  const li = l => l.map(([t, b, s]) => `<li><time>${t}</time><b>${b}</b><span>${s}</span></li>`).join('');
  $('#evA').innerHTML = li(A); $('#evB').innerHTML = li(B);
  const raceBot = Mascot.mount($('#raceBot'), { size: '86px', bubble: 'left', waveOnHover: false, lines: ['I never sleep!', 'Every lead, every time.'] });
  let timers = [], played = false;
  function play() {
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll('#evA li,#evB li').forEach(x => x.classList.remove('on'));
    ['#vA', '#vB'].forEach(v => $(v).classList.remove('on')); raceBot.set('');
    A.forEach((_, i) => timers.push(setTimeout(() => {
      $('#evA').children[i].classList.add('on'); $('#clockA').textContent = A[i][0];
      $('#evB').children[i].classList.add('on'); $('#clockB').textContent = B[i][0];
      if (i === 1) raceBot.say('Replying now!', 1600);
      if (i === 3) raceBot.set('happy').say('Booked!', 1800);
      if (i === A.length - 1) { $('#vA').classList.add('on'); $('#vB').classList.add('on'); }
    }, 300 + i * 1100)));
    $('#racePlay').innerHTML = 'Play again <span class="arr" aria-hidden="true">↻</span>';
  }
  $('#racePlay').addEventListener('click', play);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !played) { played = true; o.disconnect(); setTimeout(play, 500); } }, { threshold: .45 }).observe($('#race .race'));
});

/* ---------- 24 hours with Ainexbot ---------- */
set('#day24', box => {
  const EV = [
    [0, 'Asleep.', 'Still replying. A lead at 12:20 AM gets an answer and a booking link.'],
    [6, 'Still asleep.', 'Sends a reminder for your 9:00 AM site visit.'],
    [8, 'Coffee. Your dashboard shows last night’s leads, already replied to.', 'Hands you a short list: who booked, who needs a call.'],
    [10, 'On a job. Your phone rings, you can’t answer.', 'Texts the caller back straight away so the lead doesn’t go cold.'],
    [13, 'Quick lunch between jobs.', 'A lead asks “how much roughly?”. Ainexbot offers a quick call instead of guessing a price.'],
    [15, 'You mark a job as done.', 'Sends the happy customer a Google review request.'],
    [18, 'Home with the family.', 'Keeps chasing quotes that didn’t book, politely, then stops.'],
    [21, 'Watching a movie.', 'A 9:41 PM lead is answered and booked before the credits roll.'],
    [23, 'Asleep.', 'Still on. Every new enquiry gets a reply within seconds.']
  ];
  const bot = Mascot.mount($('#dayBot'), { size: 'min(230px,52vw)', waveOnHover: false, lines: ['I work every hour.', 'Drag the slider!'] });
  const r = $('#dRange'); let auto = true, last = -1;
  const fmt = h => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`;
  function sky(h) {
    const night = h < 6 || h >= 20, dusk = h === 6 || h === 19 || h === 18 || h === 7;
    box.style.setProperty('--sky', night ? 'linear-gradient(170deg,#070d2b,#0b1540 60%,#13235c)' : dusk ? 'linear-gradient(170deg,#2a3f8f,#c86f7e 75%,#f3b27a)' : 'linear-gradient(170deg,#3b6fd8,#6fa9e6 60%,#9fd3ea)');
    const day = Math.max(0, Math.min(1, (h - 6) / 13)), ang = Math.PI * day;
    box.style.setProperty('--ox', night ? '90%' : (58 + day * 36) + '%');
    box.style.setProperty('--oy', night ? '14%' : (70 - Math.sin(ang) * 56) + '%');
    box.style.setProperty('--orb', night ? '#e8eefc' : '#ffd36b');
    box.style.setProperty('--orbglow', night ? 'rgba(232,238,252,.35)' : 'rgba(255,211,107,.55)');
  }
  function show(h) {
    const e = EV.filter(x => x[0] <= h).pop();
    $('#dTime').textContent = fmt(h); $('#dYou').textContent = e[1]; $('#dBot').textContent = e[2]; sky(h);
    if (e[0] !== last) { last = e[0]; bot.set(e[0] === 21 || e[0] === 10 ? 'happy' : e[0] === 0 || e[0] === 23 ? 'wow' : '', 1400); }
  }
  r.addEventListener('input', () => { auto = false; show(+r.value); });
  show(+r.value);
  let tick = null;
  new IntersectionObserver(es => {
    if (es[0].isIntersecting && auto && !tick && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      tick = setInterval(() => { if (!auto) { clearInterval(tick); return; } r.value = (+r.value + 1) % 24; show(+r.value); }, 1300);
    else if (!es[0].isIntersecting && tick) { clearInterval(tick); tick = null; }
  }, { threshold: .4 }).observe(box);
});

/* ---------- reveal on scroll ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
document.querySelectorAll('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));

/* ---------- any element with data-bot gets a mascot ---------- */
document.querySelectorAll('[data-bot]').forEach(el => Mascot.mount(el, {
  size: el.dataset.size || '150px', greet: el.dataset.greet || undefined, bubble: el.dataset.bubble || undefined,
  lines: el.dataset.lines ? el.dataset.lines.split('|') : undefined
}));

/* ---------- blog index: category filter + search ---------- */
set('#bgrid', grid => {
  const cards = [...grid.querySelectorAll('.bcard')], q = $('#bq'), empty = $('#bempty');
  let cat = 'All';
  const run = () => {
    const t = (q.value || '').toLowerCase(); let n = 0;
    cards.forEach(c => { const ok = (cat === 'All' || c.dataset.cat === cat) && (!t || c.dataset.text.includes(t)); c.hidden = !ok; if (ok) n++; });
    empty.hidden = n > 0;
  };
  $('#bchips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; $('#bchips').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); run(); });
  q.addEventListener('input', run);
});
})();
