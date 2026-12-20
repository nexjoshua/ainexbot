/* =========================================================
   Ainexbot — app.js
   Plain JavaScript, no build step. Data is kept in the
   browser (localStorage) until you connect a backend.
   Quick edits:
     - CONTACT  : your WhatsApp, email and website
     - PLANS    : package names, prices and features
     - CASES    : case studies on the "Our work" page
     - FLOWS    : automations shown in the builder
   ========================================================= */
(async () => {
'use strict';

/* ---------- settings ---------- */
const CONTACT = window.AINEX.contact;
const { PLANS, CASES } = window.AINEX;
/* login check: no session = back to the log-in page */
const SESSION = await Auth.session();
if (!SESSION) { location.replace('login.html'); return; }
const KEY = 'ainexbot.v2' + (Auth.live && !SESSION.demo ? '.' + SESSION.email : '');   // one copy per account on this device
const CLOUD = Auth.live && !SESSION.demo;   // real accounts: data also saved to Supabase
const MASCOT = 'assets/mascot.webp';

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmtDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };
const money = n => '$' + Math.round(+n || 0).toLocaleString();
const initials = s => String(s || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const waLink = text => `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;
const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2400); };
const I = p => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC = {
  project: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5M8 17h3"/>',
  agency: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  conversations: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/>',
  contacts: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.6 3 5.2"/>',
  opportunities: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
  calendars: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  reporting: '<path d="M3 20h18M6 16l4-5 3 3 5-7"/>',
  automation: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  agents: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  packages: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  contact: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.5 21 3 13.5 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  play: '<path d="M7 5v14l11-7z"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
  zin: '<path d="M12 5v14M5 12h14"/>', zout: '<path d="M5 12h14"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  archive: '<path d="M3 4h18v4H3zM5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>',
  book: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h8M8 12h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
IC.booking = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>';
IC.bookings = IC.chart; IC.requests = '<path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 8.7l5.4-.8z"/>'; IC.files = IC.folder; IC.setup = '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11"/>';

/* ---------- data ---------- */
const STAGES = ['New lead', 'Contacted', 'Booked', 'Won'];
const SOURCES = ['Facebook ad', 'Website form', 'Google', 'Referral', 'Walk-in', 'Messenger', 'Instagram', 'Website chat', 'Booking page'];
function seedAccount(name, industry, city, n) {
  const first = ['Sam', 'Maria', 'Leo', 'Ana', 'Chris', 'Mika', 'Jo', 'Ben', 'Ella', 'Rico', 'Nina', 'Tom', 'Ivy', 'Paolo', 'Kate', 'Dan'];
  const last = ['Reyes', 'Smith', 'Cruz', 'Lee', 'Garcia', 'Brown', 'Santos', 'Wilson', 'Tan', 'Ramos', 'Clark', 'Lim'];
  const t = today();
  const lines = [
    ['Hi! Can I get a quote please?', 'Hi {n}! Happy to help. Could you tell me a bit about the job?'],
    ['How much roughly?', 'It depends on the job. A quick 10 minute call is the easiest way to get you a straight price. Does tomorrow morning work?'],
    ['Tomorrow arvo works', 'Done! You are booked for tomorrow at 2:00 PM. We will send a reminder an hour before.'],
    ['Do you service my area?', 'We do! Would you like to book a time?']
  ];
  const contacts = Array.from({ length: n }, (_, i) => {
    const nm = first[i % first.length] + ' ' + last[(i * 5) % last.length];
    const l = lines[i % lines.length];
    return { id: uid(), name: nm, phone: '+61 4' + String(10000000 + i * 7919).slice(0, 8), source: SOURCES[i % SOURCES.length],
      stage: i % 4 === 3 ? 'Won' : STAGES[i % 3], value: [350, 800, 1500, 2400, 4200][i % 5], created: ymd(addDays(t, -((i * 2) % 28))),
      msgs: i < 8 ? [{ me: 0, t: l[0], at: (9 + i) + ':0' + (i % 6) }, { me: 1, t: l[1].replace('{n}', first[i % first.length]), at: (9 + i) + ':1' + (i % 6) }] : [] };
  });
  const appts = contacts.slice(0, 7).map((c, i) => ({ id: uid(), who: c.name, what: ['Quote call', 'Site visit', 'Follow-up call'][i % 3], date: ymd(addDays(t, i % 6)), time: ['09:00', '10:30', '13:00', '15:30'][i % 4] }));
  const leads = Array.from({ length: 90 }, (_, i) => Math.max(0, Math.round(n / 5 + Math.sin(i / 4) * 3 + i / 18 + ((i * 7) % 5) - 1)));
  return { id: uid(), name, industry, city, created: ymd(addDays(t, -40)), contacts, appts, leads, sample: n > 0 };
}
const fresh = () => ({
  user: { name: '', plan: 'Ainexbot Free' },
  subs: [seedAccount('Northside Roofing', 'Roofing', 'Brisbane, QLD', 16), seedAccount('Coolbreeze Aircon', 'Air conditioning', 'Perth, WA', 12), seedAccount('Hana Sushi Bar', 'Restaurant', 'Taytay, Rizal', 9)],
  cur: null, flow: 'chaser', range: 30, thread: null
});
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (CLOUD) { try { const remote = await Auth.loadData(); if (remote && Array.isArray(remote.subs)) S = remote; } catch (e) {} }
if (!S || !Array.isArray(S.subs)) { S = fresh(); if (CLOUD) { S.subs = []; } }   // real accounts start clean, no sample businesses
S.user = { name: SESSION.name || '', email: SESSION.email, plan: SESSION.plan || 'Ainexbot Free' };
if (SESSION.fresh && SESSION.biz) {
  /* first visit after sign-up: create the user's own sub-account */
  const own = { id: uid(), name: SESSION.biz, industry: 'My business', city: 'Add your city', created: ymd(today()), contacts: [], appts: [], leads: Array(90).fill(0) };
  S.subs.unshift(own); S.cur = own.id; Auth.update({ fresh: false });
}
if (CLOUD && !S.subs.length) {
  /* real account with no business yet (e.g. confirmed by email first) */
  const own = { id: uid(), name: SESSION.biz || 'My business', industry: 'My business', city: 'Add your city', created: ymd(today()), contacts: [], appts: [], leads: Array(90).fill(0) };
  S.subs.push(own); S.cur = own.id;
}
let cloudT = 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (CLOUD) { clearTimeout(cloudT); cloudT = setTimeout(() => Auth.saveData(S), 1200); } };
const acct = () => S.subs.find(s => s.id === S.cur) || null;
if (CLOUD) save();   // make sure every real account has its workspace saved from day one

/* ---------- navigation ---------- */
/* GHL style: the agency view and each sub-account get their own menu */
const ACCT_ROUTES = ['dashboard', 'conversations', 'calendars', 'contacts', 'opportunities', 'reporting'];
const NAV_LITE = [['§', 'Your business'], ['setup', 'Setup checklist'], ['booking', 'Booking page', 0, 'Free'], ['bookings', 'Bookings & leads'], ['bot', 'AI Chatbot', 0, 'Lite'], ['§', 'Work with Ainexbot'], ['project', 'My project'], ['requests', 'Request a build'], ['files', 'Send files'], ['packages', 'Plan & billing'], ['contact', 'Contact us'], ['settings', 'Settings']];
const NAV_AGENCY = [...NAV_LITE, ['§', 'Agency'], ['agency', 'Sub-accounts'], ['§', 'Tools'], ['automation', 'Automation', 0, 'Managed'], ['agents', 'AI Agents'], ['work', 'Our work']];
const NAV_ACCT = [['dashboard', 'Dashboard'], ['conversations', 'Conversations'], ['calendars', 'Calendars'], ['contacts', 'Contacts'], ['opportunities', 'Opportunities'], ['reporting', 'Reporting'], ...NAV_LITE, ['§', 'Automate'], ['automation', 'Automation', 0, 'Managed'], ['agents', 'AI Agents'], ['work', 'Our work']];
const TITLES = { setup: 'Setup checklist', booking: 'Booking page', bookings: 'Bookings & leads', requests: 'Request a build', files: 'Send files', project: 'My project', agency: 'Sub-accounts', dashboard: 'Dashboard', conversations: 'Conversations', contacts: 'Contacts', opportunities: 'Opportunities', calendars: 'Calendars', reporting: 'Reporting', automation: 'Automation', agents: 'AI Agents', builder: 'Automation', work: 'Our work', packages: 'Plan & billing', contact: 'Contact us', settings: 'Settings' };
const needsAcct = r => ACCT_ROUTES.includes(r);
const SAMPLE_TXT = '<span class="sample">Sample data · anything you add is saved on this device</span>';
const sampleTag = a => (a ? a.sample : S.subs.some(x => x.sample)) ? SAMPLE_TXT : '';

function renderChrome(r) {
  const active = r === 'builder' ? 'automation' : r;
  const a = acct();
  const paid = CLOUD && !/free/i.test(S.user.plan || 'free') && /lite|pro|elite/i.test(S.user.plan || '');
  const pro = /\bpro\b|\belite\b/i.test(S.user.plan || '');
  $('#nav').innerHTML = (a ? NAV_ACCT : NAV_AGENCY).filter(n => n[0] !== 'setup' || paid).map(n => n[0] === '§' ? `<p class="navlab">${n[1]}</p>` : `<a href="${n[0] === 'bot' ? 'bot.html' : '#' + n[0]}" class="${active === n[0] ? 'on' : ''}">${I(IC[n[0]] || IC.agents)}${n[1]}${n[3] && !(paid && n[3] === 'Free') && !(pro && n[3] === 'Pro') && !(paid && n[3] === 'Lite') ? `<span class="pill">${n[3]}</span>` : n[0] === 'bot' ? '<span class="pill new">New</span>' : ''}</a>`).join('');
  $('#swPop').hidden = true;
  $('#swAv').innerHTML = a ? avHTML(a) : 'AG'; $('#swAv').classList.toggle('logo', !!(a && a.logo));
  $('#swName').textContent = a ? a.name : 'Agency view';
  $('#swSub').textContent = a ? a.city : 'All sub-accounts';
  $('#me').textContent = S.user.name ? initials(S.user.name) : 'ME';
  $('#planTag').textContent = S.user.plan;
  $('#crumbs').innerHTML = (a && needsAcct(r) ? `<span class="mute hide-sm">${esc(a.name)} /</span>` : '') + `<span>${TITLES[r] || ''}</span>`;
  const tabs = (r === 'automation' || r === 'agents' || r === 'builder')
    ? [['automation', 'Workflows'], ['agents', 'AI Agents'], ['contact', 'Request an automation']] : null;
  const t = $('#tabs');
  t.hidden = !tabs;
  if (tabs) t.innerHTML = tabs.map(([h, l]) => `<a href="#${h}" class="${active === h ? 'on' : ''}">${l}</a>`).join('');
}

/* ---------- views ---------- */
const V = {};

V.agency = (a) => {
  const all = S.subs.flatMap(s => s.contacts);
  const rows = S.subs.map(s => `<tr class="row-click" data-open="${s.id}">
    <td><div class="who"><span class="av ${s.logo ? 'logo' : ''}">${avHTML(s)}</span><div><b>${esc(s.name)}</b><div class="small mute">${esc(s.industry)}</div></div></div></td>
    <td>${esc(s.city)}</td><td>${s.contacts.length}</td><td>${s.appts.length}</td><td>${fmtDay(s.created)}</td>
    <td><button class="btn sec" data-open="${s.id}" type="button">Switch to</button></td></tr>`).join('');
  return `<div class="phead"><div><h1>Sub-accounts</h1><p>Every business you manage, in one place.</p></div>
    <div class="acts"><button class="btn" id="newSub" type="button">${I(IC.plus)}Create sub-account</button></div></div>${sampleTag(a)}
    <div class="kpis">
      <div class="card kpi"><span class="lab">${I(IC.agency)}Sub-accounts</span><b>${S.subs.length}</b></div>
      <div class="card kpi"><span class="lab">${I(IC.contacts)}Total contacts</span><b>${all.length}</b></div>
      <div class="card kpi"><span class="lab">${I(IC.calendars)}Appointments</span><b>${S.subs.reduce((x, s) => x + s.appts.length, 0)}</b></div>
      <div class="card kpi"><span class="lab">${I(IC.opportunities)}Won value</span><b>${money(all.filter(c => c.stage === 'Won').reduce((x, c) => x + +c.value, 0))}</b></div>
    </div>
    <div class="card scroll"><table class="tbl stack"><thead><tr><th>Name</th><th>Location</th><th>Contacts</th><th>Appointments</th><th>Created on</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="mute">No sub-accounts yet.</td></tr>'}</tbody></table></div>`;
};

V.dashboard = a => {
  const won = a.contacts.filter(c => c.stage === 'Won');
  const booked = a.contacts.filter(c => c.stage === 'Booked' || c.stage === 'Won');
  const sum = (arr, from, to) => arr.slice(from, to).reduce((x, y) => x + y, 0);
  const last7 = sum(a.leads, -7), prev7 = sum(a.leads, -14, -7);
  const ch = prev7 ? Math.round((last7 - prev7) / prev7 * 100) : 0;
  const conv = a.contacts.length ? Math.round(booked.length / a.contacts.length * 100) : 0;
  const bySrc = SOURCES.map(s => [s, a.contacts.filter(c => c.source === s).length]).sort((x, y) => y[1] - x[1]);
  const fresh = a.contacts.filter(c => c.stage === 'New lead').length;
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const recent = a.contacts.filter(c => c.msgs && c.msgs.length).slice(0, 5);
  const arrow = ch >= 0 ? '↑' : '↓';
  return `<div class="welcome"><div><h1>${greet}${S.user.name ? ', ' + esc(S.user.name.split(' ')[0]) : ''}!</h1><p>Here's what's happening with ${esc(a.name)} today.</p></div>
      <div id="dashBot"></div></div>${sampleTag(a)}
    <div class="kpis">
      <div class="card kpi"><span class="lab">${I(IC.contacts)}New leads (7 days)</span><b>${last7}</b><span class="ch">${arrow} ${Math.abs(ch)}% vs last week</span></div>
      <div class="card kpi"><span class="lab">${I(IC.calendars)}Booked appointments</span><b>${a.appts.length}</b><span class="ch">${a.appts.filter(x => x.date >= ymd(today())).length} coming up</span></div>
      <div class="card kpi"><span class="lab">${I(IC.reporting)}Conversion rate</span><b>${conv}%</b><span class="ch">${booked.length} of ${a.contacts.length} contacts booked</span></div>
      <div class="card kpi"><span class="lab">${I(IC.opportunities)}Won value</span><b>${money(won.reduce((x, c) => x + +c.value, 0))}</b><span class="ch">${won.length} won deals</span></div>
    </div>
    <div class="grid2">
      <div class="card"><div class="chead"><h3>Leads overview</h3><div class="ranges" id="ranges">${[7, 30, 90].map(r => `<button type="button" data-range="${r}" class="${S.range === r ? 'on' : ''}">${r}D</button>`).join('')}</div></div><div style="padding:12px 20px 16px"><svg class="chart" id="chart" role="img" aria-label="Leads per day"></svg></div></div>
      <div class="card"><div class="chead"><h3>Recent conversations</h3><a class="small" href="#conversations">View all →</a></div>
        <div class="list">${recent.map(c => `<a class="it" href="#conversations" data-thread="${c.id}"><span class="who"><span class="av">${esc(initials(c.name))}</span></span><div style="flex:1;min-width:0"><b>${esc(c.name)}</b><p>${esc(c.msgs[c.msgs.length - 1].t)}</p></div><span class="meta">${esc(c.msgs[c.msgs.length - 1].at)}</span></a>`).join('') || '<p class="mute" style="padding:20px">No conversations yet.</p>'}</div></div>
    </div>
    <div class="grid2">
      <div class="card"><div class="chead"><h3>Pipeline</h3><a class="small" href="#opportunities">View pipeline →</a></div>
        <div style="padding:8px 20px 16px" class="bars">${STAGES.map(st => { const n = a.contacts.filter(c => c.stage === st).length; return `<div class="r"><span>${st}</span><span class="t"><i style="width:${a.contacts.length ? n / a.contacts.length * 100 : 0}%"></i></span><b>${n}</b></div>`; }).join('')}</div></div>
      ${!a.contacts.length ? `<div class="card"><div class="say"><img src="${MASCOT}" alt=""><div><h3>Welcome to your workspace!</h3><p class="mute" style="margin:6px 0 0">Three quick steps to get going:</p><ul>
        <li><a href="#contacts">Add your first contacts</a> or import a list.</li><li><a href="#calendars">Book your next appointment</a> in the calendar.</li><li><a href="#automation">Pick the automations</a> you want our team to set up.</li></ul>
        <a class="btn" href="#contact" data-pick="Not sure yet" style="margin-top:12px">Talk to the Ainexbot team</a></div></div></div>` : `<div class="card"><div class="say"><img src="${MASCOT}" alt=""><div><h3>Ainexbot says</h3><ul>
        <li>Most leads come from <b>${esc(bySrc[0][0])}</b> (${bySrc[0][1]}).</li>
        <li>${fresh} lead${fresh === 1 ? ' is' : 's are'} still at “New lead”. Reply to them today.</li>
        <li>Leads are ${ch >= 0 ? 'up' : 'down'} ${Math.abs(ch)}% on last week.</li></ul>
        <a class="btn sec" href="#automation" style="margin-top:12px">Reply to leads automatically</a></div></div></div>`}
    </div>`;
};

const sampleConvos = a => {
  const threads = a.contacts.filter(c => c.msgs && c.msgs.length);
  let cur = threads.find(c => c.id === S.thread) || threads[0];
  return `<div class="phead"><div><h1>Conversations</h1><p>SMS and chat messages with your leads.</p></div></div>${sampleTag(a)}
  <div class="card convo ${cur ? 'has-info' : ''}"><div class="lst"><div class="lsth"><b>Inbox</b><span class="small mute">${threads.length} chats</span></div>${threads.map(c => `<button type="button" data-thread="${c.id}" class="${cur && cur.id === c.id ? 'on' : ''}"><span class="who"><span class="av">${esc(initials(c.name))}</span></span><div style="min-width:0;flex:1"><b>${esc(c.name)}</b><p>${esc(c.msgs[c.msgs.length - 1].t)}</p></div></button>`).join('') || '<p class="mute" style="padding:16px">No conversations yet.</p>'}</div>
  <div class="thread">${cur ? `<div class="th"><span class="who"><span class="av">${esc(initials(cur.name))}</span></span><div><b>${esc(cur.name)}</b><div class="small mute">${esc(cur.phone)} · ${esc(cur.source)}</div></div></div>
    <div class="msgs" id="msgs">${cur.msgs.map(m => `<div class="m ${m.me ? 'me' : ''}">${esc(m.t)}<small>${esc(m.at)}</small></div>`).join('')}</div>
    <form class="compose" id="compose" data-id="${cur.id}"><input class="input" name="t" placeholder="Type a message" autocomplete="off" aria-label="Message"><button class="btn" type="submit">${I(IC.send)}Send</button></form>` : ''}</div>
  ${cur ? `<aside class="cinfo"><div class="cinfo-h"><span class="av lg">${esc(initials(cur.name))}</span><b>${esc(cur.name)}</b><span class="small mute">${esc(cur.phone)}</span></div>
    <dl><div><dt>Source</dt><dd>${esc(cur.source)}</dd></div><div><dt>Stage</dt><dd><span class="tag ${cur.stage === 'Won' ? 'dark' : 'out'}">${esc(cur.stage)}</span></dd></div><div><dt>Deal value</dt><dd>${money(cur.value)}</dd></div><div><dt>Created</dt><dd>${fmtDay(cur.created)}</dd></div></dl>
    <div class="cinfo-acts">${STAGES.indexOf(cur.stage) < 3 ? `<button class="btn block" data-mv="${cur.id}" type="button">Move to ${STAGES[STAGES.indexOf(cur.stage) + 1]}</button>` : ''}<button class="btn sec block" id="newAppt" type="button">${I(IC.calendars)}Book appointment</button></div></aside>` : ''}</div>`;
};

/* ---------- Conversations: the AI chatbot's real Messenger and Instagram chats (Inbox.gs) ---------- */
const CV = { list: null, cur: null, msgs: null, meta: null, f: 'all', q: '', timer: null, busy: false };
V.conversations = a => {
  if (!CLOUD || !LITE) return sampleConvos(a);
  return `<div class="phead"><div><h1>Conversations</h1><p>Messenger, Instagram and website chats your AI chatbot handled. Read them, reply, or let the bot keep going.</p></div><div class="acts"><button class="btn sec" type="button" id="cvRefresh">${I(IC.reporting)}Refresh</button><a class="btn sec" href="bot.html">${I(IC.agents)}Bot Studio</a></div></div><div id="cv">${loading('Loading your conversations…')}</div>`;
};
const cvWhen = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const t = Date.now() - d; if (t < 6e4) return 'now'; if (t < 36e5) return Math.round(t / 6e4) + 'm'; if (t < 864e5) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
const cvChan = c => c === 'ig' ? '<span class="cv-ch ig">Instagram</span>' : c === 'web' ? '<span class="cv-ch web">Website</span>' : '<span class="cv-ch fb">Messenger</span>';
const cvTags = t => (t.booked ? '<span class="cv-tag ok">📅 Booked</span>' : '') + (t.lead ? '<span class="cv-tag">📇 Lead</span>' : '') + (t.paused ? '<span class="cv-tag warn">🙋 You’re handling it</span>' : '');
async function cvLoad(quiet) {
  const box = $('#cv'); if (!box) return;
  try {
    const r = await liteApi('botChats'); CV.list = r.threads; CV.meta = r;
    if (!CV.cur || !CV.list.some(t => t.thread === CV.cur)) CV.cur = CV.list[0] ? CV.list[0].thread : null;
    if (CV.cur) await cvOpen(CV.cur, true); else cvRender();
  } catch (e) {
    if (quiet) return;
    box.innerHTML = /Pro|Lite and up/.test(e.message) ? `<div class="card pad lite-cta"><h3>See every chat your AI chatbot has</h3><p class="mute">${esc(e.message)} Your bot answers Messenger and Instagram 24/7, and every conversation shows up here.</p><div class="lite-acts"><a class="btn" href="#packages">See plans</a><a class="btn sec" href="chatbot.html">How the chatbot works</a></div></div>`
      : /booking page/.test(e.message) ? `<div class="card pad lite-cta"><h3>Set up your business first</h3><p class="mute">${esc(e.message)}</p><a class="btn" href="#booking">Set up my booking page</a></div>` : failBox(e, 'conversations');
  }
}
async function cvOpen(id, quiet) {
  CV.cur = id;
  try { const r = await liteApi('botThread', { thread: id }); CV.msgs = r.messages; const i = CV.list.findIndex(t => t.thread === id); if (i >= 0) CV.list[i] = r.thread; }
  catch (e) { if (!quiet) toast(e.message); CV.msgs = []; }
  cvRender();
}
function cvRender() {
  const box = $('#cv'); if (!box) return;
  const list = (CV.list || []).filter(t => (CV.f === 'archived' ? t.archived : !t.archived && (CV.f === 'all' || (CV.f === 'you' && t.paused) || (CV.f === 'booked' && (t.booked || t.lead)))) && (!CV.q || (t.name + ' ' + t.last).toLowerCase().includes(CV.q)));
  const cur = (CV.list || []).find(t => t.thread === CV.cur), bot = esc(CV.meta && CV.meta.botName || 'AI');
  if (!CV.list.length) { box.innerHTML = `<div class="card pad cv-empty"><img src="${MASCOT}" alt="" class="lite-bot"><div><h3>No conversations yet</h3><p class="mute">${CV.meta && CV.meta.live ? 'Your bot is live. When customers message your Page or Instagram, the chats show up here.' : 'Your bot isn’t live yet. Finish teaching it in the Bot Studio and Ainexbot will connect your Page.'}</p><a class="btn" href="bot.html">Open the Bot Studio</a></div></div>`; return; }
  const n = k => CV.list.filter(t => k === 'archived' ? t.archived : !t.archived && (k === 'all' || (k === 'you' ? t.paused : (t.booked || t.lead)))).length;
  box.innerHTML = `<div class="card convo cv">
    <div class="lst"><div class="lsth cv-h"><div class="cv-tabs" role="tablist">${[['all', 'All', n('all')], ['you', 'Needs you', n('you')], ['booked', 'Leads', n('booked')], ['archived', 'Archived', n('archived')]].map(([k, l, c]) => `<button type="button" role="tab" aria-selected="${CV.f === k}" class="${CV.f === k ? 'on' : ''}" data-cvf="${k}">${l}<i>${c}</i></button>`).join('')}</div>
      <input class="input" id="cvQ" type="search" placeholder="Search chats" value="${esc(CV.q)}" aria-label="Search chats"></div>
      ${list.map(t => `<button type="button" data-bt="${esc(t.thread)}" class="${t.thread === CV.cur ? 'on' : ''}"><span class="who"><span class="av ${t.channel}">${esc(initials(t.name))}</span></span><div style="min-width:0;flex:1"><div class="cv-row"><b>${esc(t.name)}</b><span class="small mute">${cvWhen(t.at)}</span></div><p>${t.lastRole === 'bot' ? bot + ': ' : t.lastRole === 'human' ? 'You: ' : ''}${esc(t.last)}</p><div class="cv-tags">${cvChan(t.channel)}${cvTags(t)}</div></div></button>`).join('') || '<p class="mute" style="padding:16px">No chats match.</p>'}</div>
    <div class="thread">${cur ? `<div class="th cv-th"><span class="who"><span class="av ${cur.channel}">${esc(initials(cur.name))}</span></span><div style="min-width:0;flex:1"><b>${esc(cur.name)}</b><div class="small mute">${cur.channel === 'ig' ? 'Instagram' : 'Messenger'} · ${cur.paused ? 'Bot paused: you’re handling this chat' : bot + ' is answering'}</div></div>
        <div class="cv-acts"><button class="btn sec" type="button" data-cvpause="${cur.paused ? 0 : 1}">${cur.paused ? 'Hand back to ' + bot : 'Pause bot here'}</button>
        <button class="btn sec" type="button" data-cvarch="${cur.archived ? 0 : 1}" title="${cur.archived ? 'Move back to the inbox' : 'Hide from the inbox. It comes back if the customer writes again.'}">${I(IC.archive)}${cur.archived ? 'Unarchive' : 'Archive'}</button>
        <button class="btn sec cv-del" type="button" data-cvdel="1" title="Delete this chat’s messages from Ainexbot. Leads and bookings stay.">${I(IC.trash)}<span>Delete</span></button></div></div>
      <div class="msgs" id="cvMsgs">${(CV.msgs || []).map(m => `<div class="m cv-${m.role === 'user' ? 'them' : m.role}">${m.role !== 'user' ? `<span class="cv-who">${m.role === 'bot' ? '🤖 ' + bot : '👤 You'}</span>` : ''}${esc(m.text)}<small>${esc(when(m.at))}</small></div>`).join('') || '<p class="mute">No messages.</p>'}</div>
      ${cur.canReply ? `<form class="compose" id="cvSend"><input class="input" name="t" placeholder="Reply as your business… (the bot pauses in this chat)" autocomplete="off" aria-label="Reply" maxlength="2000"><button class="btn" type="submit">${I(IC.send)}Send</button></form>`
        : `<div class="cv-closed">Meta only allows replies within 24 hours of the customer’s last message. <a href="https://business.facebook.com/latest/inbox" target="_blank" rel="noopener">Open Meta Business Suite →</a></div>`}` : ''}</div></div>`;
  const m = $('#cvMsgs'); if (m) m.scrollTop = m.scrollHeight;
  const q = $('#cvQ'); if (q) q.addEventListener('input', () => { CV.q = q.value.toLowerCase(); const pos = q.selectionStart; cvRender(); const q2 = $('#cvQ'); q2.focus(); q2.setSelectionRange(pos, pos); });
}
async function cvAfter() {
  if (!CLOUD || !LITE) return;
  const box = $('#cv');
  box.addEventListener('click', async e => {
    const t = e.target.closest('[data-bt],[data-cvf],[data-cvpause],[data-cvarch],[data-cvdel]'); if (!t || CV.busy) return;
    if (t.dataset.cvdel && !t.classList.contains('sure')) { t.classList.add('sure'); t.lastChild.textContent = 'Click again to delete'; clearTimeout(CV.delT); CV.delT = setTimeout(() => { if (t.isConnected) { t.classList.remove('sure'); t.lastChild.textContent = 'Delete'; } }, 4000); return; }
    if (t.dataset.cvarch || t.dataset.cvdel) {
      const id = CV.cur, arch = t.dataset.cvarch;
      CV.busy = true; t.disabled = true;
      try {
        const r = arch ? await liteApi('botArchiveThread', { thread: id, archive: arch === '1' }) : await liteApi('botDeleteThread', { thread: id });
        CV.list = r.threads; CV.meta = r;
        const next = CV.list.find(x => x.thread !== id && !x.archived) || (arch === '0' ? CV.list.find(x => x.thread === id) : null);
        CV.cur = arch === '0' ? id : next ? next.thread : null; CV.msgs = null;
        if (arch === '0' && CV.f === 'archived') CV.f = 'all';
        toast(arch === '1' ? 'Archived. It comes back if the customer writes again.' : arch === '0' ? 'Moved back to the inbox.' : 'Chat deleted.');
        CV.busy = false;
        if (CV.cur) await cvOpen(CV.cur); else cvRender();
      } catch (err) { toast(err.message); t.disabled = false; } finally { CV.busy = false; }
      return;
    }
    if (t.dataset.cvf) { CV.f = t.dataset.cvf; cvRender(); return; }
    if (t.dataset.bt) { CV.cur = t.dataset.bt; CV.msgs = null; cvRender(); await cvOpen(t.dataset.bt); return; }
    CV.busy = true; t.disabled = true;
    try { const r = await liteApi('botPauseThread', { thread: CV.cur, pause: t.dataset.cvpause === '1' }); CV.msgs = r.messages; CV.list = CV.list.map(x => x.thread === CV.cur ? r.thread : x); toast(r.thread.paused ? 'Bot paused in this chat. You’re handling it.' : 'The bot is answering this chat again.'); cvRender(); }
    catch (err) { toast(err.message); t.disabled = false; } finally { CV.busy = false; }
  });
  box.addEventListener('submit', async e => {
    if (e.target.id !== 'cvSend') return; e.preventDefault();
    const inp = e.target.t, text = inp.value.trim(); if (!text || CV.busy) return;
    CV.busy = true; e.target.querySelector('button').disabled = true;
    try { const r = await liteApi('botReply', { thread: CV.cur, text }); CV.msgs = r.messages; CV.list = CV.list.map(x => x.thread === CV.cur ? r.thread : x); cvRender(); toast('Sent. The bot is paused in this chat.'); }
    catch (err) { toast(err.message); e.target.querySelector('button').disabled = false; } finally { CV.busy = false; }
  });
  const rf = $('#cvRefresh'); if (rf) rf.addEventListener('click', () => cvLoad());
  await cvLoad();
  clearInterval(CV.timer);
  CV.timer = setInterval(() => { if (location.hash !== '#conversations' || !$('#cv')) { clearInterval(CV.timer); return; } if (!document.hidden && !CV.busy && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#cvSend,#cvQ'))) cvLoad(true); }, 30000);
}

V.contacts = a => {
  const q = ($('#q').value || '').toLowerCase();
  const st = S.stageFilter || '';
  const list = a.contacts.filter(c => (!q || (c.name + c.phone + c.source).toLowerCase().includes(q)) && (!st || c.stage === st));
  return `<div class="phead"><div><h1>Contacts</h1><p>${a.contacts.length} contacts in ${esc(a.name)}${CLOUD && !a.sample ? ' · people who chat with your bot, book or send a form are added for you' : ''}</p></div><div class="acts"><button class="btn" id="newContact" type="button">${I(IC.plus)}Add contact</button></div></div>${sampleTag(a)}
  <div class="card"><div class="toolbar"><input class="input" id="q2" type="search" placeholder="Search name, phone or source" value="${esc($('#q').value)}" aria-label="Search contacts">
    <select class="input" id="stageFilter" aria-label="Filter by stage"><option value="">All stages</option>${STAGES.map(s => `<option ${st === s ? 'selected' : ''}>${s}</option>`).join('')}</select><span class="small mute">${list.length} shown</span></div>
  <div class="scroll"><table class="tbl stack"><thead><tr><th>Name</th><th>Phone</th><th>Source</th><th>Stage</th><th>Value</th><th>Created</th><th></th></tr></thead><tbody>
  ${list.map(c => `<tr><td><div class="who"><span class="av">${esc(initials(c.name))}</span><b>${esc(c.name)}</b></div></td><td>${esc(c.phone)}</td><td><span class="tag">${esc(c.source)}</span></td><td><span class="tag ${c.stage === 'Won' ? 'dark' : 'out'}">${esc(c.stage)}</span></td><td>${money(c.value)}</td><td>${fmtDay(c.created)}</td><td><button class="x" data-del="${c.id}" type="button" aria-label="Delete ${esc(c.name)}">Delete</button></td></tr>`).join('') || '<tr><td colspan="7" class="mute">No contacts match.</td></tr>'}
  </tbody></table></div></div>`;
};

V.opportunities = a => `<div class="phead"><div><h1>Opportunities</h1><p>Drag a card to another stage, or use the arrow.</p></div><div class="acts"><button class="btn" id="newContact" type="button">${I(IC.plus)}Add opportunity</button></div></div>${sampleTag(a)}
  <div class="board">${STAGES.map((st, i) => { const ds = a.contacts.filter(c => c.stage === st); return `<div class="col" data-stage="${st}"><div class="colh"><b>${st} <span>${ds.length}</span></b><span>${money(ds.reduce((x, c) => x + +c.value, 0))}</span></div>
  ${ds.map(c => `<div class="deal" draggable="true" data-id="${c.id}"><div class="who"><span class="av">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b><div class="small mute">${esc(c.source)}</div></div></div><div class="row"><b>${money(c.value)}</b>${i < 3 ? `<button class="mv" data-mv="${c.id}" type="button" aria-label="Move ${esc(c.name)} to ${STAGES[i + 1]}">→</button>` : ''}</div></div>`).join('')}</div>`; }).join('')}</div>`;

V.calendars = a => {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i));
  return `<div class="phead"><div><h1>Calendars</h1><p>The next 7 days for ${esc(a.name)}</p></div><div class="acts"><button class="btn" id="newAppt" type="button">${I(IC.plus)}Book appointment</button></div></div>${sampleTag(a)}
  <div class="card" style="overflow:hidden"><div class="week">${days.map((d, i) => { const k = ymd(d); const ap = a.appts.filter(x => x.date === k).sort((x, y) => x.time.localeCompare(y.time));
    return `<div class="day ${i === 0 ? 'today' : ''}"><h4>${d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</h4><div class="in">${ap.map(x => `<div class="appt"><b>${esc(x.time)}</b> · ${esc(x.what)}<div class="mute">${esc(x.who)}</div></div>`).join('') || '<p class="small mute">No appointments</p>'}</div></div>`; }).join('')}</div></div>`;
};

V.reporting = a => {
  const n = a.contacts.length;
  const camps = [['Spring quote offer', 'Active', 412, n * 2 + 9, 18400], ['Free inspection', 'Active', 268, n + 6, 12100], ['Retargeting', 'Paused', 95, 4, 6200]]
    .map(([name, status, spend, leads, reach]) => ({ name, status, spend, leads, reach, cpl: spend / leads }));
  const best = camps.reduce((x, y) => x.cpl < y.cpl ? x : y), worst = camps.reduce((x, y) => x.cpl > y.cpl ? x : y);
  const spend = camps.reduce((x, c) => x + c.spend, 0), leads = camps.reduce((x, c) => x + c.leads, 0);
  return `<div class="phead"><div><h1>Ad reporting</h1><p>Meta Ads results for ${esc(a.name)}, with Ainexbot's notes.</p></div><div class="acts"><a class="btn" href="#contact" data-pick="Meta Ads reporting">Connect my ad account</a></div></div>
  <span class="sample">Sample campaigns · live Meta Ads reporting is connected by the Ainexbot team</span>
  <div class="kpis"><div class="card kpi"><span class="lab">Amount spent</span><b>${money(spend)}</b></div><div class="card kpi"><span class="lab">Leads</span><b>${leads}</b></div><div class="card kpi"><span class="lab">Cost per lead</span><b>$${(spend / leads).toFixed(2)}</b></div><div class="card kpi"><span class="lab">Reach</span><b>${camps.reduce((x, c) => x + c.reach, 0).toLocaleString()}</b></div></div>
  <div class="grid2"><div class="card scroll"><table class="tbl stack"><thead><tr><th>Campaign</th><th>Status</th><th>Spend</th><th>Leads</th><th>Cost per lead</th></tr></thead><tbody>
    ${camps.map(c => `<tr><td><b>${c.name}</b></td><td><span class="status ${c.status === 'Paused' ? 'draft' : ''}">${c.status}</span></td><td>${money(c.spend)}</td><td>${c.leads}</td><td>$${c.cpl.toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><div class="say"><img src="${MASCOT}" alt=""><div><h3>Ainexbot says</h3><ul>
    <li><b>${best.name}</b> brings the cheapest leads at $${best.cpl.toFixed(2)}. Move budget here first.</li>
    <li><b>${worst.name}</b> costs $${worst.cpl.toFixed(2)} per lead. Try a new creative or keep it paused.</li></ul></div></div></div></div>`;
};

/* ---------- automations (Appointwise-style builder) ---------- */
/* Each flow: nodes [id, type, title, subtitle, body, x, y, branches?] and edges [from, to, branchIndex?]
   types: trigger, msg, ai, if, action, wait, end */
const FLOWS = {
  chaser: {
    name: 'AI Booking Chaser', kind: 'AI agent', trigger: 'Tag added: aw - lp chase', folder: 'AI agents', updated: 2,
    about: 'Texts quote leads who did not book, answers their questions and books the call inside the chat.',
    nodes: [
      ['start', 'trigger', 'Start', '2 conditions', 'Source is GHL · Tag includes “aw - lp chase”', 560, 0],
      ['intro', 'msg', 'Intro', 'Qualification', 'Hey {{first_name}}, it’s {{agent}} from {{business}}. Saw your quote request…', 560, 150],
      ['route', 'ai', 'Route reply', '6 branches', '', 382, 300, ['Wants to book', 'General question', 'Price question', 'Needs a human', 'Not interested', 'Already booked']],
      ['answer', 'msg', 'Answer question', 'Conversational', 'Answer in 1–2 short sentences from the knowledge base, then offer a time.', 170, 520],
      ['price', 'msg', 'Price reply', 'Qualification', 'It depends on the system and your home. A quick call gets you a straight price.', 430, 520],
      ['handoff', 'msg', 'Handoff message', 'Conversational', 'One short “someone will reach out” message. The client is notified.', 690, 520],
      ['endno', 'end', 'End – Not interested', 'End goal', 'Mark conversation as completed. Nothing more is sent.', 950, 520],
      ['ready1', 'ai', 'Ready to book?', 'After answer', '', 170, 720, ['Ready to book', 'Done for now']],
      ['ready2', 'ai', 'Ready to book?', 'After price', '', 430, 720, ['Ready to book', 'Not moving forward']],
      ['obj', 'msg', 'Handle objection', 'Conversational', 'One low-pressure reply. If they still say no, stop.', 300, 920],
      ['res', 'ai', 'Objection resolved?', '2 branches', '', 300, 1090, ['Yes', 'No']],
      ['book', 'action', 'Book appointment', 'Scheduling', 'Offers real open times over the next 7 days, books the slot and confirms.', 40, 1290],
      ['endstop', 'end', 'End – Stopped', 'End goal', 'Lead is not moving forward. Follow-ups switch off.', 440, 1290],
      ['endbook', 'end', 'End – Booked', 'End goal', 'Booking confirmed. The agent and its follow-ups switch off.', 820, 1290]
    ],
    edges: [['start', 'intro'], ['intro', 'route'], ['route', 'book', 0], ['route', 'answer', 1], ['route', 'price', 2], ['route', 'handoff', 3], ['route', 'endno', 4], ['route', 'endbook', 5],
      ['answer', 'ready1'], ['price', 'ready2'], ['ready1', 'book', 0], ['ready1', 'obj', 1], ['ready2', 'book', 0], ['ready2', 'obj', 1], ['obj', 'res'], ['res', 'book', 0], ['res', 'endstop', 1], ['book', 'endbook'], ['handoff', 'endstop']],
    tests: [['“yeah tomorrow arvo”', 'Offers real times and books into the calendar'], ['“how much roughly?”', 'No price given, offers the call'], ['A general question', 'Short answer from the knowledge base, then offers to book'], ['“can someone call me”', 'One handoff message, then silence; the client is notified'], ['“not interested”', 'Nothing more is sent']],
    knowledge: [['FAQs', 'Service area, brands, warranty and how quotes work.'], ['Objection handling', 'What to say when a lead is unsure or busy.'], ['Business facts', 'Booking link, phone number and handoff email, kept in custom values.']]
  },
  speed: {
    name: 'Speed-to-lead', kind: 'Workflow', trigger: 'Form submitted', folder: 'Lead capture', updated: 5,
    about: 'Answers every new form lead within a minute and hands anyone who does not book to the AI agent.',
    nodes: [
      ['t', 'trigger', 'Form submitted', 'Trigger', 'Landing page quote form', 300, 0],
      ['o', 'action', 'Create opportunity', 'Action', 'Pipeline: Leads · Stage: New lead', 300, 140],
      ['s', 'msg', 'Send SMS', 'Action', 'Thanks {{first_name}}! Book your quick call here: {{booking_link}}', 300, 280],
      ['n', 'action', 'Notify team', 'Action', 'Internal SMS and email with the lead’s answers', 300, 430],
      ['w', 'wait', 'Wait 3 minutes', 'Wait', 'Gives the lead time to book on their own', 300, 570],
      ['c', 'if', 'Booked a call?', 'Condition', '', 300, 710, ['Yes', 'No']],
      ['e1', 'end', 'End – Booked', 'End', 'Reminders take over', 80, 900],
      ['tag', 'action', 'Add tag: aw - lp chase', 'Action', 'Starts the AI Booking Chaser', 520, 900]
    ],
    edges: [['t', 'o'], ['o', 's'], ['s', 'n'], ['n', 'w'], ['w', 'c'], ['c', 'e1', 0], ['c', 'tag', 1]]
  },
  missed: {
    name: 'Missed-call text back', kind: 'Workflow', trigger: 'Call status: missed', folder: 'Lead capture', updated: 9,
    about: 'Texts every caller you could not answer, so the lead does not ring the next business.',
    nodes: [
      ['t', 'trigger', 'Call missed', 'Trigger', 'Inbound call, status no-answer', 300, 0],
      ['s', 'msg', 'Send SMS', 'Action', 'Sorry we missed your call! How can we help? You can also book here: {{booking_link}}', 300, 140],
      ['w', 'wait', 'Wait for reply', 'Wait', 'Up to 1 day', 300, 300],
      ['c', 'if', 'Replied?', 'Condition', '', 300, 440, ['Yes', 'No']],
      ['n', 'action', 'Notify and assign', 'Action', 'Assign to a team member and alert them', 80, 630],
      ['f', 'msg', 'Follow-up SMS', 'Action', 'Still need a hand? Reply here or book a time.', 520, 630],
      ['e', 'end', 'End', 'End', 'Workflow complete', 300, 820]
    ],
    edges: [['t', 's'], ['s', 'w'], ['w', 'c'], ['c', 'n', 0], ['c', 'f', 1], ['n', 'e'], ['f', 'e']]
  },
  review: {
    name: 'Google review request', kind: 'Workflow', trigger: 'Stage changed to Won', folder: 'Reputation', updated: 12,
    about: 'Asks happy customers for a Google review once the job is done, with one gentle reminder.',
    nodes: [
      ['t', 'trigger', 'Opportunity won', 'Trigger', 'Stage changed to Won', 300, 0],
      ['w', 'wait', 'Wait 2 hours', 'Wait', 'After the job is marked done', 300, 140],
      ['s', 'msg', 'Send review SMS', 'Action', 'Thanks for choosing us, {{first_name}}! Would you leave a quick review? {{review_link}}', 300, 280],
      ['w2', 'wait', 'Wait 3 days', 'Wait', '', 300, 440],
      ['c', 'if', 'Left a review?', 'Condition', '', 300, 570, ['Yes', 'No']],
      ['e1', 'end', 'Thank-you message', 'End', 'Send a short thank-you', 80, 760],
      ['m', 'msg', 'Email reminder', 'Action', 'One friendly reminder with the link', 520, 760]
    ],
    edges: [['t', 'w'], ['w', 's'], ['s', 'w2'], ['w2', 'c'], ['c', 'e1', 0], ['c', 'm', 1]]
  },
  remind: {
    name: 'Appointment reminders', kind: 'Workflow', trigger: 'Appointment booked', folder: 'Bookings', updated: 15,
    about: 'Confirms each booking, reminds the lead before the call and follows up on no-shows.',
    nodes: [
      ['t', 'trigger', 'Appointment booked', 'Trigger', 'Any calendar', 300, 0],
      ['c1', 'msg', 'Confirmation', 'Action', 'SMS and email with the time and a reschedule link', 300, 140],
      ['w1', 'wait', '1 hour before', 'Wait', 'Until 1 hour before the start time', 300, 290],
      ['r', 'msg', 'Reminder SMS', 'Action', 'See you soon, {{first_name}}! We’ll call at {{appointment.time}}.', 300, 420],
      ['c', 'if', 'Showed up?', 'Condition', '', 300, 580, ['Yes', 'No']],
      ['e', 'end', 'End', 'End', 'Workflow complete', 80, 770],
      ['ns', 'msg', 'No-show follow-up', 'Action', 'Sorry we missed you! Pick a new time here: {{booking_link}}', 520, 770]
    ],
    edges: [['t', 'c1'], ['c1', 'w1'], ['w1', 'r'], ['r', 'c'], ['c', 'e', 0], ['c', 'ns', 1]]
  }
};
const TYPE_ICON = { trigger: '▶', msg: '✉', ai: '✦', if: '⑂', action: '⚙', wait: '◷', end: '✓' };

V.automation = () => {
  const rows = Object.entries(FLOWS).map(([id, f]) => `<tr class="row-click" data-flow="${id}">
    <td><div class="folder">${I(f.kind === 'AI agent' ? IC.agents : IC.automation)}<div><b>${f.name}</b><div class="small mute">${f.about}</div></div></div></td>
    <td><span class="tag">${f.folder}</span></td><td>${f.trigger}</td><td><span class="status">Managed by Ainexbot</span></td><td>${fmtDay(ymd(addDays(today(), -f.updated)))}</td>
    <td><button class="btn sec" type="button" data-flow="${id}">Open</button></td></tr>`).join('');
  return `${banner()}
  <div class="phead"><div><h1>Workflows list</h1><p>Open any workflow to see how it runs, step by step.</p></div><div class="acts"><a class="btn sec" href="#agents">${I(IC.agents)}AI Agents</a><a class="btn" href="#contact" data-pick="A custom automation">${I(IC.plus)}Request a workflow</a></div></div>
  <div class="card scroll"><table class="tbl stack"><thead><tr><th>Name</th><th>Folder</th><th>Trigger</th><th>Status</th><th>Last updated</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
};
function banner() {
  return `<div class="banner"><img src="${MASCOT}" alt=""><div><h3>Ainexbot manages your automations</h3><p>Our team builds, tests and looks after every workflow and AI agent for you. Tell us what you need and we'll set it up. See our builds at ${CONTACT.siteShow}.</p></div>
  <div class="acts"><a class="btn inv cta" href="${waLink('Hi Ainexbot! I would like help with automations for my business.')}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn ghost-inv" href="#contact">Fill in the form</a></div></div>`;
}

V.agents = () => {
  const ag = [['chaser', 'AI Booking Chaser · Aircon', 'Texts quote leads who did not book, answers questions and books the call in the chat. Hands repairs and breakdowns to a person.', ['SMS', 'Books in chat', 'Template V2']],
    ['chaser', 'AI Booking Chaser · Roofing', 'Same agent for roofers. Hands off active leaks, storm damage, insurance and strata jobs, and never tells a lead to climb onto their roof.', ['SMS', 'Books in chat', 'Template V1']]];
  return `${banner()}<div class="phead"><div><h1>AI Agents</h1><p>Ready-made agents we set up and tune for your business.</p></div></div>
  <div class="agents">${ag.map(([id, n, d, t]) => `<button class="card agent" type="button" data-flow="${id}"><div class="top"><img src="${MASCOT}" alt=""><div><b>${n}</b><div class="small mute">AI agent · Managed by Ainexbot</div></div></div><p>${d}</p>${t.map(x => `<span class="tag">${x}</span>`).join('')}</button>`).join('')}
  <a class="card agent" href="#contact" data-pick="A custom AI agent" style="text-decoration:none;display:block"><div class="top"><span class="circle">${I(IC.plus)}</span><b>Need a different agent?</b></div><p>Website chat, voice receptionist, hiring screener… tell us what you need.</p><span class="btn sec">Request an agent</span></a></div>`;
};

V.builder = () => {
  const f = FLOWS[S.flow] || FLOWS.chaser;
  const tab = S.btab || 'build';
  const tabs = [['agent', 'Agent', IC.user], ['build', f.kind === 'AI agent' ? 'Conversation Builder' : 'Workflow Builder', IC.layers], ['knowledge', 'Knowledge', IC.book], ['analytics', 'Analytics', IC.chart]];
  let body = '';
  if (tab === 'build') {
    body = `<div class="stage" id="stage"><div class="world" id="world"></div></div>
      <div class="tools"><button type="button" data-z="in" aria-label="Zoom in">${I(IC.zin)}</button><button type="button" data-z="out" aria-label="Zoom out">${I(IC.zout)}</button><button type="button" data-z="fit" aria-label="Fit to screen">${I(IC.fit)}</button></div>
      <div class="comps hide-sm">${I(IC.layers)}Components <span>${I(IC.send)}Follow ups<span class="on">On</span></span></div><div id="panel"></div>`;
  } else if (tab === 'agent') {
    body = `<div class="bside"><div class="card pad" style="max-width:760px"><h3>${f.name}</h3><p style="color:#a1a1aa">${f.about}</p>
      <p style="margin-top:14px"><b style="color:#fff">Trigger:</b> ${f.trigger}</p><p><b style="color:#fff">Rules:</b> no staff names, every link from one custom value, opt-outs checked before anything that books.</p>
      <p><b style="color:#fff">Setup for a new business:</b> about six fields (booking link, service area, phone number, calendar, handoff email, knowledge base).</p></div></div>`;
  } else if (tab === 'knowledge') {
    const k = f.knowledge || [['Message templates', 'The texts and emails this workflow sends, written for your business.'], ['Custom values', 'Your booking link, review link and business details.']];
    body = `<div class="bside"><div class="kb">${k.map(([t, d]) => `<div class="card pad"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div>`;
  } else {
    body = `<div class="bside"><div class="card pad" style="max-width:640px"><h3>Analytics</h3><p style="color:#a1a1aa">Enrolments, replies and bookings show here once the Ainexbot team switches this ${f.kind === 'AI agent' ? 'agent' : 'workflow'} on for your account.</p><a class="bbtn pub" href="#contact" data-pick="${f.name}" style="margin-top:10px">Switch it on for me</a></div></div>`;
  }
  return `<div class="builder"><div class="bhead"><a class="bot" href="#automation" aria-label="Back to workflows"><img src="${MASCOT}" alt=""></a><h2>${f.name}</h2>
    <div class="sp"><span class="saved">${I(IC.cloud)}Managed by Ainexbot</span><button class="bbtn" type="button" id="testBtn">${I(IC.play)}Test</button><a class="bbtn pub cta" href="#contact" data-pick="${f.name}">Request setup</a></div></div>
    <div class="btabs">${tabs.map(([k, l, ic]) => `<button type="button" data-btab="${k}" class="${tab === k ? 'on' : ''}">${I(ic)}${l}</button>`).join('')}</div>
    <div class="bbody">${body}</div></div>`;
};

/* builder canvas */
const view = { s: 1, x: 0, y: 0 };
function nodeWidth(n) { return n[7] ? Math.max(220, n[7].length * 92 + 24) : 220; }
function drawFlow() {
  const world = $('#world'), stage = $('#stage');
  if (!world) return;
  const f = FLOWS[S.flow] || FLOWS.chaser;
  world.innerHTML = f.nodes.map(n => {
    const [id, type, title, sub, body, x, y, br] = n;
    return `<div class="node t-${type}" data-node="${id}" style="left:${x}px;top:${y}px;width:${nodeWidth(n)}px"><div class="nh"><i>${TYPE_ICON[type]}</i><div><b>${esc(title)}</b><small>${esc(sub)}</small></div></div>
      ${br ? `<div class="chips" style="grid-template-columns:repeat(${br.length},1fr)">${br.map(b => `<span>${esc(b)}<small>AI logic</small></span>`).join('')}</div>` : `<div class="nb">${esc(body)}</div>`}</div>`;
  }).join('') + '<svg id="edges"></svg>';
  const box = id => { const el = world.querySelector(`[data-node="${id}"]`); const n = f.nodes.find(z => z[0] === id); return { x: n[5], y: n[6], w: nodeWidth(n), h: el.offsetHeight, br: n[7] }; };
  let maxX = 0, maxY = 0;
  const paths = f.edges.map(([a, b, bi]) => {
    const A = box(a), B = box(b);
    maxX = Math.max(maxX, A.x + A.w, B.x + B.w); maxY = Math.max(maxY, A.y + A.h, B.y + B.h);
    const x1 = bi == null ? A.x + A.w / 2 : A.x + 12 + (bi + .5) * ((A.w - 24) / A.br.length);
    const y1 = A.y + A.h, x2 = B.x + B.w / 2, y2 = B.y;
    const dy = Math.max(60, Math.abs(y2 - y1) / 2);
    return `<path d="M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}"/><circle class="port" cx="${x1}" cy="${y1}" r="3"/><circle class="port" cx="${x2}" cy="${y2}" r="3"/>`;
  }).join('');
  const svg = $('#edges');
  svg.setAttribute('width', maxX + 40); svg.setAttribute('height', maxY + 40);
  svg.innerHTML = paths;
  world.dataset.w = maxX; world.dataset.h = maxY;
  fit();
  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight;
    view.s = Math.max(.62, Math.min(1, (W - 60) / maxX));
    view.x = (W - maxX * view.s) / 2; view.y = 70;
    apply();
  }
  drawFlow.fit = fit;
}
function apply() { const w = $('#world'); if (w) w.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.s})`; }
function zoom(k, cx, cy) {
  const st = $('#stage'); if (!st) return;
  const r = st.getBoundingClientRect(); cx = cx ?? r.width / 2; cy = cy ?? r.height / 2;
  const ns = Math.min(2, Math.max(.25, view.s * k));
  view.x = cx - (cx - view.x) * ns / view.s; view.y = cy - (cy - view.y) * ns / view.s; view.s = ns; apply();
}
function showPanel(html) { const p = $('#panel'); if (p) p.innerHTML = html ? `<div class="panel"><button class="x" type="button" data-closepanel aria-label="Close">✕</button>${html}</div>` : ''; }

/* ---------- our work ---------- */
V.work = () => `<section class="hero"><div><h1>Systems that answer, book and follow up for you.</h1><p>Ainexbot is built by Joshua Mendoza, a GoHighLevel and AI automation specialist working with service businesses in the US, Australia and beyond since 2022. These are real projects.</p>
  <div class="acts"><a class="btn inv lg" href="#contact">Start a project</a><a class="btn ghost-inv lg" href="${CONTACT.site}" target="_blank" rel="noopener">Visit ${CONTACT.siteShow}</a></div></div><div id="workBot" style="justify-self:center"></div></section>
  <div class="cases">${CASES.map(c => window.AINEX.caseHTML(c, { app: true })).join('')}</div>`;


/* ---------- packages ---------- */
/* ---------- how to pay: Wise worldwide, InstaPay QR (GCash or BPI) in the Philippines ---------- */
const PAY_FALLBACK = { wise_link: 'https://wise.com/pay/me/joshuam4970', wisetag: '@joshuam4970', gcash_qr: 'assets/pay/gcash-instapay-qr.png', bpi_qr: 'assets/pay/bpi-instapay-qr.png', whatsapp: '639696171479', email: 'shuakai15@gmail.com' };
/* pay options for one invoice (or general, when inv is empty) */
function payOptions(inv, pay) {
  const p = Object.assign({}, PAY_FALLBACK, pay || {}), ph = window.AINEX.inPH();
  ['gcash_qr', 'bpi_qr'].forEach(k => { p[k] = String(p[k] || '').replace(/^https:\/\/(www\.)?ainexbot\.com\//, ''); });   // same-site images load faster
  const ref = inv ? inv.number + ' (' + inv.total + ')' : 'my Ainexbot plan';
  const msg = encodeURIComponent('Hi Joshua, here is my payment for ' + ref + '.');
  const qr = (src, t, sub) => src ? `<figure class="pay-qr"><img src="${esc(src)}" alt="${esc(t)} InstaPay QR code" loading="lazy" width="200" height="200"><figcaption><b>${t}</b><span class="mute small">${sub}</span></figcaption></figure>` : '';
  const phBlock = `<div class="pay-way"><h4>Philippines: GCash, Maya or any bank</h4><p class="small mute">Open your app, choose <b>Scan QR</b> or <b>InstaPay</b>, and scan either code.${inv && inv.currency !== 'PHP' && inv.total_php ? ` Pay <b>${esc(inv.total_php)}</b>.` : ''}</p>
      <div class="pay-qrs">${qr(p.gcash_qr, 'GCash', 'Joshua M. · InstaPay QR')}${qr(p.bpi_qr, 'BPI', 'Joshua Mendoza · InstaPay QR')}</div></div>`;
  const wise = `<div class="pay-way"><h4>Wise: from anywhere</h4><p class="small mute">Bank transfer in your own currency (USD, AUD, GBP, EUR, CAD, NZD, PHP and more), no fee from us.${p.wisetag ? ` Already on Wise? Send to <b>${esc(p.wisetag)}</b>.` : ''}</p>
      ${p.wise_link ? `<a class="btn" href="${esc(p.wise_link)}" target="_blank" rel="noopener">Pay with Wise</a>` : ''}</div>`;
  const proof = `<div class="pay-way pay-proof"><h4>After paying: send us a screenshot</h4><p class="small mute">Send your receipt so we can switch your plan on right away.</p>
      <div class="pay-btns">${p.whatsapp ? `<a class="btn sec" href="https://wa.me/${esc(p.whatsapp)}?text=${msg}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ''}<a class="btn sec" href="mailto:${esc(p.email)}?subject=${encodeURIComponent('Payment for ' + (inv ? inv.number : 'my Ainexbot plan'))}&body=${msg}">Send by email</a></div></div>`;
  return (ph ? phBlock + wise : wise + phBlock) + proof;
}
function payBox() {
  return `<div class="card pad" style="margin-top:16px" id="invBox"><h3>How paying works</h3><p class="small" style="margin:6px 0 4px">Pick a plan and your invoice arrives by email right away. Pay with Wise, or GCash and InstaPay in the Philippines, then send us the screenshot. Your plan switches on as soon as it’s paid. No card on file, cancel any time.</p>
    ${payOptions(null, L.pay)}</div><div id="invList"></div>`;
}
function invList(list) {
  if (!list || !list.length) return '';
  const tag = st => st === 'paid' ? '<span class="tag green">Paid</span>' : st === 'void' ? '<span class="tag">Cancelled</span>' : '<span class="tag amber">Waiting for payment</span>';
  return `<div class="card pad" style="margin-top:16px"><h3>Your invoices</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Invoice</th><th>Plan</th><th>Total</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>
    ${list.map(i => `<tr><td><b>${esc(i.number)}</b><br><span class="mute small">${esc(i.created)}</span></td><td>${esc(i.plan)}${i.notes ? `<br><span class="mute small">${esc(i.notes)}</span>` : ''}</td><td>${esc(i.total)}</td><td>${esc(i.status === 'paid' && i.period_end ? 'Active until ' + i.period_end : i.due)}</td><td>${tag(i.status)}</td>
      <td>${i.status === 'sent' ? `<button class="btn" type="button" data-payinv="${esc(i.number)}">Pay now</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function payDialog(inv, pay, headline) {
  const f = $('#dlgForm');
  f.innerHTML = `<div class="dl" style="text-align:left"><h2 style="font-size:20px">${esc(headline || 'Pay invoice ' + inv.number)}</h2></div><div class="dbody pay-dlg">
    <div class="pay-sum"><div><span class="mute small">Invoice</span><b>${esc(inv.number)}</b></div><div><span class="mute small">${esc(inv.plan)}</span><b>${esc(inv.total)}</b></div><div><span class="mute small">Due</span><b>${esc(inv.due)}</b></div></div>
    <p class="small mute" style="margin:8px 0 0">We also emailed this invoice to you.</p>${payOptions(inv, pay)}</div>
    <div class="dfoot" style="display:flex;justify-content:flex-end"><button class="btn sec" value="cancel" formnovalidate>Close</button></div>`;
  const d = $('#dlg'); d.returnValue = ''; d.onclose = null; f.onsubmit = null; if (!d.open) d.showModal();
}
V.packages = () => `<div class="phead"><div><h1>Plan & billing</h1><p>You’re on <b>${esc(S.user.plan)}</b>. Free gives you a booking page for life. Lite removes the limits and adds reminders, review requests and lead replies for ${window.AINEX.money(29)} a month.</p></div></div>
  <div class="plans plans4">${PLANS.map(p => { const mine = S.user.plan === p.name; return `<div class="card plan ${p.hot ? 'hot' : ''}">${p.hot ? '<span class="badge">Most popular</span>' : ''}<h3>${p.name}</h3><span class="mute small">${p.blurb}</span>
    <div class="price">${window.AINEX.planPrice(p)}${p.monthly ? '<small>/mo</small>' : ''}</div><span class="mute small">${window.AINEX.planUnit(p)}</span>${p.note ? `<span class="plan-note">${p.note(window.AINEX.money)}</span>` : ''}<ul>${p.feats.map(x => `<li>${x}</li>`).join('')}</ul>
    ${mine ? `<span class="btn block sec" aria-disabled="true">Your plan</span>` : p.id === 'free' ? `<a class="btn block sec" href="#booking">Get my free page</a>` : `<button class="btn block ${p.hot ? 'inv' : 'sec'}" type="button" data-planreq="${esc(p.name)}">${p.cta}</button>`}</div>`; }).join('')}</div>
  ${window.AINEX.ELITE ? (E => `<div class="card elite-dash"><div><span class="tag dark">Premium · all-in</span><h3>${esc(E.name)}</h3><p class="mute small">${esc(E.blurb)}</p><div class="price">${window.AINEX.money(E.monthly)}<small>/mo</small></div><span class="mute small">+ ${window.AINEX.money(E.setup)} one-time setup · ${esc(E.note)}</span>
    <div style="margin-top:12px">${S.user.plan === E.name ? '<span class="btn sec" aria-disabled="true">Your plan</span>' : `<button class="btn" type="button" data-planreq="${esc(E.name)}">Talk to Joshua about Elite</button>`}</div></div><ul>${E.feats.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`)(window.AINEX.ELITE) : ''}
  <div id="planNote" style="margin-top:16px"></div>
  ${payBox()}
  <p class="small mute" style="margin-top:16px">Prices in ${window.AINEX.CURS[window.AINEX.cur()].name}${window.AINEX.cur() === 'USD' ? '' : ' at today’s rate'}, and negotiable: message us. Tools a package needs, such as SMS credits or your own CRM plan, are billed to your account at cost.</p>`;

/* ---------- contact ---------- */
const NEEDS = ['Not sure yet', ...Object.values(FLOWS).map(f => f.name), 'A custom automation', 'A custom AI agent', 'Meta Ads reporting', ...PLANS.map(p => p.name + ' package')];
V.contact = () => `<div class="phead"><div><h1>Contact us</h1><p>Tell us about your business. We usually reply within 24 hours.</p></div></div>
  <div class="contact"><div class="card pad"><div class="say" style="padding:0 0 8px"><img src="${MASCOT}" alt=""><div><h3>Talk to the Ainexbot team</h3><p class="mute" style="margin:4px 0 0">WhatsApp is the fastest way to reach us.</p></div></div>
    <div class="ways"><a href="https://wa.me/${CONTACT.wa}" target="_blank" rel="noopener"><span class="circle dark">${I(IC.conversations)}</span><span><span class="small mute">WhatsApp</span><b>${CONTACT.waShow}</b></span></a>
    <a href="mailto:${CONTACT.email}"><span class="circle">${I(IC.contact)}</span><span><span class="small mute">Email</span><b>${CONTACT.email}</b></span></a>
    <a href="${CONTACT.site}" target="_blank" rel="noopener"><span class="circle">${I(IC.globe)}</span><span><span class="small mute">Website and case studies</span><b>${CONTACT.siteShow}</b></span></a></div></div>
  <form class="card pad f" id="cform"><h3>Send us a message</h3>
    <label>Your name<input class="input" name="name" required autocomplete="name"></label>
    <label>Business name<input class="input" name="biz" autocomplete="organization"></label>
    <label>What do you need?<select class="input" name="need" id="need">${NEEDS.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
    <label>Tell us more<textarea class="input" name="msg" rows="4" placeholder="What is slowing your business down?"></textarea></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn lg cta pulse" type="submit">Send on WhatsApp <span class="arr" aria-hidden="true">→</span></button><button class="btn sec lg" type="button" id="copyMsg">Copy message</button></div>
    <div id="out"></div></form></div>`;

const AFTER = {};
AFTER.conversations = cvAfter;
/* =========================================================
   AINEXBOT LITE in the dashboard: booking page, bookings & leads,
   request a build, send files, project tracker, plan requests.
   Talks to the Ainexbot Lite Apps Script (window.AINEX.LITE_API),
   signed with the user's Supabase session.
   ========================================================= */
const LITE = window.AINEX.LITE_API;
const L = { me: null, stats: null, proj: null };
async function liteApi(action, data) {
  if (!CLOUD || !LITE) throw new Error('Create a free account to use this.');
  const c = await Auth.client(); let { data: ses } = await c.auth.getSession();
  if (!ses.session) { location.replace('login.html'); throw new Error('Please sign in again.'); }
  const call = async tok => {
    let r;
    try { r = await fetch(LITE, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: tok, data }) }); }
    catch (e) { throw new Error('Can’t reach Ainexbot right now. Check your connection and try again.'); }
    return r.json().catch(() => ({ ok: false, error: 'Unexpected reply. Please try again.' }));
  };
  let j = await call(ses.session.access_token);
  if (!j.ok && /sign in again/i.test(j.error || '')) {   // token expired while the tab was open: refresh it once and retry
    try { const { data: fresh } = await c.auth.refreshSession(); if (fresh && fresh.session) j = await call(fresh.session.access_token); } catch (e) {}
  }
  if (!j.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}
const isFreePlan = () => /free/i.test((L.me && L.me.account.plan) || S.user.plan);
const loading = t => `<div class="card pad lite-load"><span class="spin"></span>${esc(t || 'Loading…')}</div>`;
const failBox = (e, retry) => `<div class="card pad"><b>Couldn’t load this.</b><p class="mute">${esc(e.message)}</p>${retry ? `<button class="btn sec" type="button" data-retry="${retry}">Try again</button>` : ''}</div>`;
const demoBox = what => `<div class="card pad lite-cta"><h3>${what}</h3><p class="mute">This works with a real Ainexbot account. It’s free.</p><a class="btn" href="signup.html">Create my free account</a></div>`;
const copyBtn = (txt, label) => `<button class="btn sec" type="button" data-copy="${esc(txt)}">${label || 'Copy'}</button>`;
const when = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
const day = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };

/* ---------- features per plan (shown as on / locked) ---------- */
const LITE_FEATS = [
  ['Booking page that checks your calendar', 1], ['Confirmation emails to you and your customer', 1], ['Reminder the day before', 1], ['Cancel link in every email', 1],
  ['Reminder an hour before', 0], ['Unlimited bookings, no Ainexbot badge', 0], ['Google review requests after each job', 0], ['Instant reply to website enquiries', 0], ['Weekly report email', 0]
];

/* ---------- booking page ---------- */
V.booking = () => `<div class="phead"><div><h1>Booking page</h1><p>Your own online booking page. Customers pick a time, you get the booking in your calendar and inbox.</p></div></div><div id="bk">${CLOUD ? loading('Loading your booking page…') : demoBox('Get your free booking page')}</div>`;
AFTER.booking = async () => {
  if (!CLOUD) return;
  S.seenBooking = 1; save();
  try { L.me = await liteApi('me'); } catch (e) { $('#bk').innerHTML = failBox(e, 'booking'); return; }
  $('#bk').innerHTML = L.me.client ? bookingHome() : wizard(null);
  if (!L.me.client) wireWizard();
};
function bookingHome() {
  const m = L.me, c = m.client, free = isFreePlan(), u = m.usage || {};
  const pct = u.limit ? Math.min(100, Math.round(u.month / u.limit * 100)) : 0;
  const share = encodeURIComponent('Book a time with ' + c.business + ': ' + m.bookingUrl);
  return `<div class="card lite-live"><div><span class="tag dark">${c.active ? 'Live' : 'Paused'}</span><h2>Your booking page is live</h2>
      <a class="lite-url" href="${esc(m.bookingUrl)}" target="_blank" rel="noopener">${esc(m.bookingUrl.replace(/^https?:\/\//, ''))}</a>
      <div class="lite-acts">${copyBtn(m.bookingUrl, 'Copy link')}<a class="btn sec" href="${esc(m.bookingUrl)}" target="_blank" rel="noopener">Open</a><a class="btn sec" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">Share on WhatsApp</a><button class="btn sec" type="button" data-edit-booking>Edit settings</button></div></div>
      <img src="${MASCOT}" alt="" class="lite-bot"></div>
    ${onbStrip(m.onboarding)}
    <div class="kpis" style="margin-top:16px">
      <div class="card kpi"><span class="lab">${I(IC.packages)}Plan</span><b style="font-size:22px">${esc(m.account.plan)}</b><span class="ch">${free ? '<a href="#packages">Upgrade for unlimited bookings</a>' : 'Thank you for being a client'}</span></div>
      <div class="card kpi"><span class="lab">${I(IC.calendars)}Bookings this month</span><b>${u.month || 0}${u.limit ? `<small class="mute" style="font-size:16px"> / ${u.limit}</small>` : ''}</b>${u.limit ? `<div class="lite-bar"><i style="width:${pct}%"></i></div><span class="ch">${u.month >= u.limit ? 'Limit reached: your page is paused until next month.' : (u.limit - u.month) + ' free bookings left this month'}</span>` : '<span class="ch">No monthly limit</span>'}</div>
      <div class="card kpi"><span class="lab">${I(IC.calendars)}Calendar</span><b style="font-size:20px" id="calState">${c.calendar_mode === 'ainexbot' ? 'Ainexbot calendar' : 'Checking…'}</b><span class="ch">${c.calendar_mode === 'ainexbot' ? 'Bookings show here and in your emails' : esc(c.calendar_id)}</span></div>
    </div>
    <div id="calHelp"></div>
    <div class="grid2" style="margin-top:16px">
      <div class="card pad"><h3>What’s switched on</h3><ul class="lite-feats">${LITE_FEATS.map(([t, inFree]) => { const on = inFree || !free; return `<li class="${on ? 'on' : 'off'}">${on ? '✓' : '🔒'} ${t}</li>`; }).join('')}</ul>${free ? `<a class="btn" href="#packages" style="margin-top:12px">Unlock everything with Lite</a>` : ''}</div>
      <div class="card pad"><h3>Put it on your website</h3><p class="mute small">Paste this into an HTML or Embed block in WordPress, Wix, Squarespace, Shopify or GoHighLevel. The booking form then sits right on your site.</p>
        <textarea class="input lite-code" readonly rows="4">${esc(m.embed)}</textarea><div style="margin-top:10px">${copyBtn(m.embed, 'Copy code')}</div>
        <p class="mute small" style="margin-top:14px">Also add your link to your <b>Google Business Profile</b> (Bookings → Online booking), your Facebook and Instagram bio, and your email signature.</p></div>
    </div>`;
}
async function checkCal() {
  const st = $('#calState'), help = $('#calHelp'); if (!st || !L.me || !L.me.client || L.me.client.calendar_mode === 'ainexbot') return;
  try { const r = await liteApi('checkCalendar'); st.textContent = r.calendar ? 'Connected' : 'Not connected yet';
    help.innerHTML = r.calendar ? '' : `<div class="card pad lite-warn"><b>One step left: share your Google Calendar with Ainexbot</b><ol><li>Open <a href="https://calendar.google.com/calendar/u/0/r/settings" target="_blank" rel="noopener">Google Calendar settings</a> on a computer.</li><li>On the left, click your calendar, then <b>Share with specific people → Add people</b>.</li><li>Add <b>${esc(r.robot)}</b> ${copyBtn(r.robot, 'Copy')} and pick <b>Make changes to events</b>. Click Send.</li></ol><button class="btn" type="button" data-checkcal>I’ve shared it, check again</button></div>`;
  } catch (e) { st.textContent = 'Couldn’t check'; }
}

/* setup wizard (first time and "Edit settings") */
const DAYS7 = [['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'], ['Sun', 'Sunday']];
function hoursToRows(txt) {
  const out = {}; const order = DAYS7.map(d => d[0]);
  String(txt || 'Mon-Fri 08:00-17:00').split(/[,;\n]+/).forEach(part => {
    const m = part.trim().match(/^([A-Za-z]{3})(?:\s*-\s*([A-Za-z]{3}))?\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/); if (!m) return;
    const cap = s => s[0].toUpperCase() + s.slice(1, 3).toLowerCase(); let a = order.indexOf(cap(m[1])), b = m[2] ? order.indexOf(cap(m[2])) : a;
    if (a < 0 || b < 0) return; for (let i = a; ; i = (i + 1) % 7) { out[order[i]] = [m[3].padStart(5, '0'), m[4].padStart(5, '0')]; if (i === b) break; }
  });
  return out;
}
function wizard(c) {
  const v = c || {}, hrs = hoursToRows(v.hours), tzs = (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth', 'Asia/Manila', 'America/New_York', 'America/Los_Angeles', 'Europe/London']);
  const tz = v.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Australia/Sydney';
  const sel = (n, opts, cur, fmt) => `<select class="input" name="${n}">${opts.map(o => `<option value="${o}" ${String(o) === String(cur) ? 'selected' : ''}>${fmt ? fmt(o) : o}</option>`).join('')}</select>`;
  const mins = o => o < 60 ? o + ' min' : (o / 60) + (o === 60 ? ' hour' : ' hours');
  return `<form class="card pad f lite-wz" id="wz">${c ? '<h3>Edit your booking page</h3>' : `<div class="say" style="padding:0 0 6px"><img src="${MASCOT}" alt=""><div><h3>Let’s set up your ${isFreePlan() ? 'free ' : ''}booking page</h3><p class="mute" style="margin:4px 0 0">Takes about 3 minutes. You can change anything later.</p></div></div>`}
    <div class="lite-step"><span>1</span><b>Your business</b></div>
    <label>Business name<input class="input" name="business" required maxlength="80" value="${esc(v.business || SESSION.biz || '')}"></label>
    <div class="grid2"><label>Phone (shown if a customer needs to call)<input class="input" name="phone" type="tel" value="${esc(v.phone || '')}"></label><label>Address (optional)<input class="input" name="address" value="${esc(v.address || '')}"></label></div>
    <label>Services customers can pick (separate with commas)<input class="input" name="services" value="${esc(v.services || 'Free quote, Service call')}"></label>
    <div class="lite-step"><span>2</span><b>When can people book?</b></div>
    <label>Time zone${sel('timezone', tzs, tz)}</label>
    <div class="lite-hours">${DAYS7.map(([k, n]) => { const h = hrs[k]; return `<div class="lite-day"><label class="chk"><input type="checkbox" name="d_${k}" ${h ? 'checked' : ''}> ${n}</label><input class="input" type="time" name="f_${k}" value="${h ? h[0] : '08:00'}"><span class="mute">to</span><input class="input" type="time" name="t_${k}" value="${h ? h[1] : '17:00'}"></div>`; }).join('')}</div>
    <div class="grid4"><label>Appointment length${sel('slot_minutes', [15, 30, 45, 60, 90, 120], v.slot_minutes || 60, mins)}</label><label>Gap between bookings${sel('buffer_minutes', [0, 5, 10, 15, 30, 60], v.buffer_minutes != null && v.buffer_minutes !== '' ? v.buffer_minutes : 15, o => o ? mins(o) : 'No gap')}</label>
      <label>Book how far ahead${sel('days_ahead', [7, 14, 30, 60], v.days_ahead || 14, o => o + ' days')}</label><label>Minimum notice${sel('min_notice_hours', [0, 2, 12, 24, 48], v.min_notice_hours != null && v.min_notice_hours !== '' ? v.min_notice_hours : 12, o => o ? o + ' hours' : 'None')}</label></div>
    <div class="lite-step"><span>3</span><b>Where should bookings go?</b></div>
    <label class="lite-radio"><input type="radio" name="calendar_mode" value="google" ${v.calendar_mode !== 'ainexbot' ? 'checked' : ''}><span><b>My Google Calendar</b> (recommended)<br><span class="mute small">Busy times are blocked automatically and new bookings appear in your calendar.</span></span></label>
    <label class="cal-email">Your Google Calendar email<input class="input" name="calendar_id" type="email" value="${esc(v.calendar_id && v.calendar_mode !== 'ainexbot' ? v.calendar_id : S.user.email || '')}" placeholder="you@gmail.com"></label>
    <label class="lite-radio"><input type="radio" name="calendar_mode" value="ainexbot" ${v.calendar_mode === 'ainexbot' ? 'checked' : ''}><span><b>I don’t use Google Calendar</b><br><span class="mute small">We keep your bookings for you. You see them here and get every booking by email.</span></span></label>
    <div class="lite-step"><span>4</span><b>Make it yours</b></div>
    <div class="grid2"><label>Brand colour<input class="input" name="brand_color" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(v.brand_color || '') ? v.brand_color : '#13235c')}"></label><label>Logo link (optional, https://…)<input class="input" name="logo_url" type="url" value="${esc(v.logo_url || '')}" placeholder="https://…/logo.png"></label></div>
    <div class="grid2"><label>Email for new bookings<input class="input" name="owner_email" type="email" value="${esc(v.owner_email || S.user.email || '')}"></label><label><span>Google review link ${isFreePlan() ? '<span class="tag">Lite</span>' : ''}</span><input class="input" name="review_link" type="url" value="${esc(v.review_link || '')}" placeholder="https://g.page/r/…/review"></label></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><button class="btn lg" type="submit">${c ? 'Save changes' : 'Create my booking page'}</button>${c ? '<button class="btn sec lg" type="button" data-retry="booking">Cancel</button>' : ''}</div>
    <p class="lite-err" id="wzErr" role="alert"></p></form>`;
}
function wireWizard() {
  const f = $('#wz'); if (!f) return;
  const sync = () => { const g = f.querySelector('input[name=calendar_mode]:checked').value === 'google'; f.querySelector('.cal-email').style.display = g ? '' : 'none'; };
  f.addEventListener('change', sync); sync();
  f.onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(f), err = $('#wzErr'), btn = f.querySelector('[type=submit]');
    const hours = DAYS7.filter(([k]) => fd.get('d_' + k)).map(([k]) => `${k} ${fd.get('f_' + k)}-${fd.get('t_' + k)}`).join(', ');
    if (!hours) { err.textContent = 'Pick at least one day people can book.'; return; }
    if (DAYS7.some(([k]) => fd.get('d_' + k) && fd.get('f_' + k) >= fd.get('t_' + k))) { err.textContent = 'Each day’s closing time must be after its opening time.'; return; }
    const data = Object.fromEntries(['business', 'phone', 'address', 'services', 'timezone', 'slot_minutes', 'buffer_minutes', 'days_ahead', 'min_notice_hours', 'calendar_mode', 'calendar_id', 'brand_color', 'logo_url', 'owner_email', 'review_link'].map(k => [k, fd.get(k) || '']));
    data.hours = hours;
    btn.disabled = true; btn.textContent = 'Saving…'; err.textContent = '';
    try { L.me = await liteApi('save', data); toast(L.me.client ? 'Booking page saved' : 'Saved'); $('#bk').innerHTML = bookingHome(); checkCal(); window.scrollTo(0, 0); }
    catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = 'Try again'; }
  };
}

/* ---------- settings: business profile, logo, account, password ---------- */
const avHTML = s => s && s.logo ? `<img src="${esc(s.logo)}" alt="">` : esc(initials(s ? s.name : '?'));
const setAcct = () => acct() || S.subs[0] || null;
V.settings = () => {
  const a = setAcct();
  if (!a) return `<div class="phead"><div><h1>Settings</h1></div></div><div class="card pad"><p class="mute">Create a business first.</p></div>`;
  const city = a.city === 'Add your city' ? '' : a.city;
  return `<div class="phead"><div><h1>Settings</h1><p>Your business details, logo and account. Changes save to your account.</p></div></div>
  <div class="set-grid">
    <form class="card pad f set-card" id="setBiz" novalidate>
      <h3>Business profile</h3>
      <div class="set-logo">
        <span class="set-logo-img" id="setLogoImg">${avHTML(a)}</span>
        <div><b>Logo</b><p class="mute small">PNG, JPG, WebP or SVG, up to 5 MB. Square works best.</p>
          <div class="set-btns"><label class="btn sec" for="setLogoFile">Upload logo</label><input type="file" id="setLogoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>${a.logo ? '<button class="btn sec" type="button" id="setLogoDel">Remove</button>' : ''}</div></div>
      </div>
      <label>Business name<input class="input" name="name" required maxlength="80" value="${esc(a.name)}"></label>
      <div class="set-two"><label>Industry<input class="input" name="industry" maxlength="60" value="${esc(a.industry === 'My business' ? '' : a.industry)}" placeholder="e.g. Aircon, Roofing, Salon"></label>
        <label>City<input class="input" name="city" maxlength="60" value="${esc(city)}" placeholder="e.g. Antipolo, Rizal"></label></div>
      <div class="set-two"><label>Business phone<input class="input" name="phone" type="tel" maxlength="40" value="${esc(a.phone || '')}"></label>
        <label>Business email<input class="input" name="email" type="email" maxlength="120" value="${esc(a.email || '')}" placeholder="hello@yourbusiness.com"></label></div>
      <div class="set-two"><label>Website<input class="input" name="website" type="url" maxlength="200" value="${esc(a.website || '')}" placeholder="https://…"></label>
        <label>Facebook page<input class="input" name="facebook" type="url" maxlength="200" value="${esc(a.facebook || '')}" placeholder="https://facebook.com/…"></label></div>
      <label>Address<input class="input" name="address" maxlength="200" value="${esc(a.address || '')}"></label>
      <div class="set-two"><label>Brand colour<input class="input" name="brand_color" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(a.brand_color || '') ? a.brand_color : '#13235c')}"></label></div>
      <label>About your business <span class="hint">(a short line customers see)</span><textarea class="input" name="about" rows="3" maxlength="300">${esc(a.about || '')}</textarea></label>
      <div id="setSync"></div>
      <div class="set-btns"><button class="btn" type="submit">Save business</button></div>
      <p class="lite-err" id="setBizErr" role="alert"></p>
    </form>
    <div class="set-side">
      <form class="card pad f set-card" id="setMe">
        <h3>Your account</h3>
        <label>Your name<input class="input" name="name" maxlength="80" value="${esc(S.user.name || '')}" autocomplete="name"></label>
        <label>Email<input class="input" value="${esc(S.user.email || '')}" disabled></label>
        <p class="small mute">Plan: <b>${esc(S.user.plan)}</b> · <a href="#packages">Change plan</a></p>
        <div class="set-btns"><button class="btn sec" type="submit">Save name</button></div>
        <p class="lite-err" id="setMeErr" role="alert"></p>
      </form>
      ${CLOUD ? `<form class="card pad f set-card" id="setPw">
        <h3>Password</h3>
        <label>New password<input class="input" name="p1" type="password" minlength="8" autocomplete="new-password"></label>
        <label>Type it again<input class="input" name="p2" type="password" minlength="8" autocomplete="new-password"></label>
        <p class="small mute">Signed in with Google? You can still set a password to log in with your email too.</p>
        <div class="set-btns"><button class="btn sec" type="submit">Change password</button></div>
        <p class="lite-err" id="setPwErr" role="alert"></p>
      </form>
      <div class="card pad set-card">
        <h3>Security</h3>
        <p class="small mute">Lost a phone or used a shared computer? Sign out everywhere.</p>
        <div class="set-btns"><button class="btn sec" type="button" id="setOutAll">Sign out of all devices</button></div>
        <p class="small mute" style="margin-top:14px">Want your account deleted? <a href="${esc(waLink('Hi Ainexbot team, please delete my account: ' + (S.user.email || '')))}" target="_blank" rel="noopener">Message us</a> and we’ll remove it and its data.</p>
      </div>` : demoBox('Save your settings to your account')}
    </div>
  </div>`;
};
/* logo: shrink in the browser, keep a small copy in the workspace, and (if you have a booking page) host it for the page */
function shrinkImage(file, max = 320) {
  return new Promise((ok, no) => {
    if (!/^image\//.test(file.type)) return no(new Error('Please pick an image file.'));
    if (file.size > 5 * 1048576) return no(new Error('That image is over 5 MB. Please pick a smaller one.'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth || max, img.naturalHeight || max));
      const w = Math.max(1, Math.round((img.naturalWidth || max) * k)), h = Math.max(1, Math.round((img.naturalHeight || max) * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let out = cv.toDataURL('image/webp', 0.9); if (!/^data:image\/webp/.test(out)) out = cv.toDataURL('image/png');
      ok(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('We couldn’t read that image. Try a PNG or JPG.')); };
    img.src = url;
  });
}
AFTER.settings = async () => {
  const a = setAcct(); if (!a) return;
  const biz = $('#setBiz'), sync = $('#setSync');
  /* paid or free booking page: show that name, phone, address, logo and colour also update it */
  if (CLOUD) { try { if (!L.me) L.me = await liteApi('me'); } catch (e) {} }
  const hasPage = !!(L.me && L.me.client);
  if (sync && hasPage) sync.innerHTML = `<label class="chk set-chk"><input type="checkbox" name="sync" checked> Also update my booking page and chatbot details</label>`;
  const file = $('#setLogoFile');
  if (file) file.onchange = async () => {
    const f = file.files[0]; if (!f) return; const err = $('#setBizErr'); err.textContent = '';
    try {
      a.logo = await shrinkImage(f); save(); $('#setLogoImg').innerHTML = avHTML(a); renderChrome('settings');
      toast('Logo updated');
      if (hasPage) {
        try { const r = await liteApi('logo', { data: a.logo.split(',')[1], type: a.logo.slice(5, a.logo.indexOf(';')) }); if (r.logo_url) { L.me.client.logo_url = r.logo_url; toast('Logo added to your booking page too'); } }
        catch (e) { console.warn('[settings] booking logo:', e.message); }
      }
      route();
    } catch (e) { err.textContent = e.message; }
    file.value = '';
  };
  const del = $('#setLogoDel');
  if (del) del.onclick = async () => { delete a.logo; save(); toast('Logo removed'); if (hasPage && L.me.client.logo_url) { try { await liteApi('save', { ...L.me.client, logo_url: '' }); L.me.client.logo_url = ''; } catch (e) {} } route(); };
  biz.onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(biz), err = $('#setBizErr'), btn = biz.querySelector('[type=submit]'); err.textContent = '';
    const v = k => String(fd.get(k) || '').trim();
    if (!v('name')) { err.textContent = 'Please enter your business name.'; return; }
    if (v('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { err.textContent = 'Please check the business email.'; return; }
    for (const k of ['website', 'facebook']) if (v(k) && !/^https?:\/\//i.test(v(k))) { err.textContent = 'Links must start with https://'; return; }
    a.name = v('name'); a.industry = v('industry') || 'My business'; a.city = v('city') || 'Add your city';
    ['phone', 'email', 'website', 'facebook', 'address', 'brand_color', 'about'].forEach(k => { a[k] = v(k); });
    save(); renderChrome('settings');
    if (CLOUD && a === S.subs[0]) { try { const c = await Auth.client(); await c.auth.updateUser({ data: { biz: a.name } }); Auth.update({ biz: a.name }); } catch (x) {} }
    if (hasPage && fd.get('sync')) {
      btn.disabled = true; btn.textContent = 'Saving…';
      try {
        const cl = L.me.client;
        const data = { ...cl, business: a.name, phone: a.phone || cl.phone, address: a.address || cl.address, brand_color: a.brand_color || cl.brand_color };
        L.me = await liteApi('save', data);
        toast('Saved. Your booking page is updated too.');
      } catch (x) { err.textContent = 'Saved here, but the booking page didn’t update: ' + x.message; }
      btn.disabled = false; btn.textContent = 'Save business';
    } else toast('Business saved');
  };
  $('#setMe').onsubmit = async e => {
    e.preventDefault(); const name = String(new FormData(e.target).get('name') || '').trim().slice(0, 80), err = $('#setMeErr'); err.textContent = '';
    if (!name) { err.textContent = 'Please enter your name.'; return; }
    try {
      if (CLOUD) { const c = await Auth.client(); const { error } = await c.auth.updateUser({ data: { name, full_name: name } }); if (error) throw error; }
      Auth.update({ name }); S.user.name = name; save(); renderChrome('settings'); toast('Name saved');
    } catch (x) { err.textContent = x.message || 'Couldn’t save. Please try again.'; }
  };
  const pw = $('#setPw');
  if (pw) pw.onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(pw), err = $('#setPwErr'), btn = pw.querySelector('[type=submit]'); err.textContent = '';
    const p1 = String(fd.get('p1') || ''), p2 = String(fd.get('p2') || '');
    if (p1.length < 8) { err.textContent = 'Use at least 8 characters.'; return; }
    if (p1 !== p2) { err.textContent = 'The two passwords don’t match.'; return; }
    btn.disabled = true;
    const r = await Auth.setPassword(p1); btn.disabled = false;
    if (r.error) err.textContent = r.error; else { pw.reset(); toast('Password changed'); }
  };
  const out = $('#setOutAll');
  if (out) out.onclick = async () => {
    if (out.dataset.sure !== '1') { out.dataset.sure = '1'; out.textContent = 'Click again to sign out everywhere'; setTimeout(() => { out.dataset.sure = ''; out.textContent = 'Sign out of all devices'; }, 4000); return; }
    try { const c = await Auth.client(); await c.auth.signOut({ scope: 'global' }); } catch (x) {}
    await Auth.signOut(); location.replace('login.html');
  };
};

/* ---------- contacts fill themselves: everyone who chatted with the bot, booked, or sent a form ---------- */
let contactSync = 0;
async function syncContacts(r) {
  const a = acct();
  if (!CLOUD || !a || a.sample || Date.now() - contactSync < 60000) return;
  contactSync = Date.now();
  const [ch, st] = await Promise.all([liteApi('botChats').catch(() => null), liteApi('stats').catch(() => null)]);
  const day = iso => { const d = new Date(iso); return isNaN(d) ? ymd(today()) : ymd(d); };
  const key = (n, p, e) => (String(p || '').replace(/\D/g, '').slice(-9) || String(e || '').toLowerCase() || String(n || '').toLowerCase()).trim();
  let added = 0, changed = 0;
  const upsert = (ext, o) => {
    let c = a.contacts.find(x => x.ext === ext) || (o.match && a.contacts.find(x => x.match && x.match === o.match));
    if (!c) {
      c = { id: uid(), ext, name: o.name, phone: o.phone || '', email: o.email || '', source: o.source, stage: o.booked ? 'Booked' : 'New lead', value: 0, created: o.created, match: o.match || '', msgs: [] };
      a.contacts.unshift(c); added++; return;
    }
    let ch2 = false;
    if (!c.ext) { c.ext = ext; ch2 = true; }
    if (o.phone && !c.phone) { c.phone = o.phone; ch2 = true; }
    if (o.email && !c.email) { c.email = o.email; ch2 = true; }
    if (o.name && /customer|visitor/i.test(c.name) && !/customer|visitor/i.test(o.name)) { c.name = o.name; ch2 = true; }
    if (o.booked && c.stage === 'New lead') { c.stage = 'Booked'; ch2 = true; }
    if (ch2) changed++;
  };
  const SRC = { ig: 'Instagram', web: 'Website chat', messenger: 'Messenger' };
  (ch && ch.threads || []).forEach(t => {
    if (t.channel === 'web' && !t.lead && !t.phone && !t.email) return;          // a visitor who only said hi isn't a contact yet
    upsert('chat:' + t.thread, { name: t.name, phone: t.phone, email: t.email, source: SRC[t.channel] || 'Messenger', booked: t.booked, created: day(t.created || t.at), match: t.phone || t.email ? key(t.name, t.phone, t.email) : '' });
  });
  if (st) {
    [...(st.upcoming || []), ...(st.past || [])].forEach(b => {
      if (b.status === 'cancelled') return;
      upsert('book:' + b.start + ':' + b.name, { name: b.name, phone: b.phone, email: b.email, source: /chat/i.test(b.notes) ? (/instagram/i.test(b.notes) ? 'Instagram' : /website/i.test(b.notes) ? 'Website chat' : 'Messenger') : 'Booking page', booked: true, created: day(b.start), match: key(b.name, b.phone, b.email) });
    });
    (st.leads || []).forEach(l => {
      const src = /instagram/i.test(l.source) ? 'Instagram' : /website ai/i.test(l.source) ? 'Website chat' : /messenger/i.test(l.source) ? 'Messenger' : 'Website form';
      upsert('lead:' + l.created + ':' + l.name, { name: l.name || l.phone || l.email || 'New lead', phone: l.phone, email: l.email, source: src, created: day(l.created), match: key(l.name, l.phone, l.email) });
    });
  }
  if (added || changed) {
    save();
    if (added) toast(added === 1 ? '1 new contact from your chats and bookings' : added + ' new contacts from your chats and bookings');
    if (location.hash.slice(1) === r) { $('#view').innerHTML = V[r](acct()); if (r === 'dashboard') drawChart(); }
  }
}

/* ---------- bookings & leads ---------- */
V.bookings = () => `<div class="phead"><div><h1>Bookings & leads</h1><p>Everyone who booked or asked about your business through Ainexbot.</p></div><div class="acts"><a class="btn sec" href="#booking">My booking page</a></div></div><div id="bl">${CLOUD ? loading() : demoBox('See your bookings and leads')}</div>`;
AFTER.bookings = async () => {
  if (!CLOUD) return;
  let s; try { s = await liteApi('stats'); } catch (e) { $('#bl').innerHTML = failBox(e, 'bookings'); return; }
  const row = b => `<tr><td><b>${esc(b.name)}</b><div class="mute small">${esc(b.email)}${b.phone ? ' · ' + esc(b.phone) : ''}</div></td><td>${esc(when(b.start))}</td><td>${esc(b.service || '-')}</td><td><span class="tag ${b.status === 'booked' ? 'dark' : ''}">${esc(b.status)}</span>${b.reviewed ? ' <span class="tag">reviewed</span>' : ''}</td></tr>`;
  const table = (list, empty) => list.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Customer</th><th>When</th><th>Service</th><th>Status</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>` : `<p class="mute" style="padding:18px 20px">${empty}</p>`;
  $('#bl').innerHTML = `<div class="kpis">${[['Bookings this month', s.month.bookings || 0, IC.calendars], ['Leads this month', s.month.leads || 0, IC.contacts], ['Cancelled', s.month.cancelled || 0, IC.undo], ['Review clicks', s.month.reviews || 0, IC.agents]].map(([l, n, ic]) => `<div class="card kpi"><span class="lab">${I(ic)}${l}</span><b>${n}</b></div>`).join('')}</div>
    <div class="card" style="overflow:hidden;margin-bottom:16px"><div class="chead"><h3>Coming up</h3><span class="mute small">${s.upcoming.length} booked</span></div>${table(s.upcoming, 'No upcoming bookings yet. <a href="#booking">Share your booking link</a> to fill your calendar.')}</div>
    <div class="card" style="overflow:hidden;margin-bottom:16px"><div class="chead"><h3>Leads</h3>${isFreePlan() ? '<a class="small" href="#packages">Auto-reply to leads with Lite →</a>' : ''}</div>${s.leads.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Contact</th><th>Message</th><th>Received</th></tr></thead><tbody>${s.leads.map(l => `<tr><td><b>${esc(l.name || '-')}</b></td><td class="small">${esc(l.email)}${l.phone ? '<br>' + esc(l.phone) : ''}</td><td class="small">${esc(l.message).slice(0, 160)}</td><td class="small">${esc(day(l.created))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mute" style="padding:18px 20px">No leads yet. Connect your website form and every enquiry shows up here.</p>'}</div>
    <div class="card" style="overflow:hidden"><div class="chead"><h3>Past and cancelled</h3></div>${table(s.past, 'Nothing here yet.')}</div>`;
};

/* ---------- request a build: gallery of real work ---------- */
const GAL = () => {
  const A = window.AINEX, out = [];
  (A.FUNNELS || []).slice(0, 9).forEach(f => out.push({ k: 'Funnels', t: f.t, s: f.where, img: `https://ainexdev.com/assets/funnels/${f.id}-desktop.jpg`, url: f.url, req: `A ${(f.trade || 'quote').toLowerCase()} funnel like ${f.t}`, type: 'Landing page or funnel' }));
  (A.CASES || []).filter(c => c.imgs && c.imgs.length).forEach(c => { const web = /website|3D|dashboard/i.test(c.title + c.kicker + c.stack); out.push({ k: web ? 'Websites' : 'Automations', t: c.title.split(':')[0], s: c.stack, img: c.imgs[0][2] || c.imgs[0][0], local: c.imgs[0][0], url: 'work.html#' + c.id, req: 'Something like ' + c.title.split(':')[0], type: web ? 'Business website' : 'Automation system' }); });
  return out;
};
V.requests = () => {
  const P = window.AINEX.PROJECTS || [], g = GAL(), kinds = ['Funnels', 'Websites', 'Automations'].filter(k => g.some(x => x.k === k));
  return `<div class="phead"><div><h1>Request a build</h1><p>Pick what you need, or point at something we built and say “one like this”. You get a plan and a fixed quote within 24 hours.</p></div><div class="acts"><button class="btn" type="button" data-req="Something else|">${I(IC.plus)}Request something else</button></div></div>
  <div class="lite-svc">${P.map(p => `<button type="button" class="card lite-svc-i" data-req="${esc(p.name)}|"><b>${esc(p.name)}</b><span class="mute small">from ${window.AINEX.money(p.usd)}${p.mo ? ' + ' + window.AINEX.money(p.mo) + '/mo' : ''} · ${esc(p.time)}</span><span class="small">${esc(p.feats[0])}</span><span class="lite-go">Request →</span></button>`).join('')}</div>
  <h2 class="lite-h2">One like these</h2><div class="lite-tabs" id="galTabs">${kinds.map((k, i) => `<a href="#requests" data-gal="${k}" class="${i ? '' : 'on'}">${k}</a>`).join('')}</div>
  <div class="lite-gal" id="gal">${galHTML(kinds[0])}</div>
  <h2 class="lite-h2">Your requests</h2><div id="myReq">${CLOUD ? loading() : '<p class="mute">Sign up to send and track requests.</p>'}</div>`;
};
function galHTML(k) { return GAL().filter(x => x.k === k).map(x => `<div class="card lite-gi"><a class="lite-gimg" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="${esc(x.local || x.img)}" ${x.local ? `data-remote="${esc(x.img)}"` : ''} alt="${esc(x.t)}" loading="lazy" onerror="if(this.dataset.remote&&this.src!==this.dataset.remote){this.src=this.dataset.remote}else{this.parentNode.classList.add('noimg')}"></a><div class="lite-gb"><b>${esc(x.t)}</b><span class="mute small">${esc(x.s)}</span><button class="btn sec" type="button" data-req="${esc(x.type)}|${esc(x.req)}">One like this</button></div></div>`).join(''); }
AFTER.requests = async () => { if (!CLOUD) return; try { L.proj = await liteApi('project'); $('#myReq').innerHTML = reqList(L.proj.requests); } catch (e) { $('#myReq').innerHTML = failBox(e); } };
const reqList = rs => rs.length ? `<div class="card" style="overflow:hidden"><table class="tbl"><thead><tr><th>Request</th><th>Type</th><th>Sent</th><th>Status</th></tr></thead><tbody>${rs.map(r => `<tr><td><b>${esc(r.title)}</b></td><td class="small">${esc(r.type)}</td><td class="small">${esc(day(r.created))}</td><td><span class="tag ${/done|live/i.test(r.status) ? 'dark' : ''}">${esc(r.status)}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="mute">No requests yet.</p>';
function requestDialog(type, title) {
  const f = $('#dlgForm'), types = ['Landing page or funnel', 'Business website', 'Premium 3D website', 'Automation system', 'AI booking agent', 'A change to my project', 'Something else', ...(window.AINEX.PROJECTS || []).map(p => p.name)].filter((x, i, a) => a.indexOf(x) === i);
  f.innerHTML = `<div class="dl" style="text-align:left"><h2 style="font-size:20px">Request a build</h2><p class="mute small" style="margin:6px 0 0">Joshua replies within 24 hours with a plan and a fixed quote.</p></div><div class="dbody f">
    <label>What do you need?<select class="input" name="type">${types.map(t => `<option ${t === type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <label>Short title<input class="input" name="title" required maxlength="120" value="${esc(title || '')}" placeholder="e.g. A quote funnel for my aircon business"></label>
    <label>Tell us more<textarea class="input" name="details" rows="5" placeholder="Your business, your goal, pages or steps you need, websites you like, deadline…" style="padding:10px 12px"></textarea></label>
    <label>Budget (optional)<input class="input" name="budget" placeholder="e.g. ${window.AINEX.money(600)}"></label>
    <p class="small mute">Logo, photos or copy? Send them on the <a href="#files">Files</a> page after this, or by <a href="https://wa.me/${CONTACT.wa}" target="_blank" rel="noopener">WhatsApp</a> or <a href="mailto:${CONTACT.email}">email</a>.</p><p class="lite-err" id="rqErr"></p></div>
    <div class="dfoot" style="display:flex;gap:10px;justify-content:flex-end"><button class="btn sec" value="cancel" formnovalidate>Cancel</button><button class="btn" value="ok" id="rqGo">Send request</button></div>`;
  const d = $('#dlg'); d.returnValue = ''; d.onclose = null; d.showModal();
  f.onsubmit = async e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    e.preventDefault();
    if (!CLOUD) { d.close(); location.href = 'signup.html'; return; }
    const fd = Object.fromEntries(new FormData(f)), go = $('#rqGo'); go.disabled = true; go.textContent = 'Sending…';
    try { L.proj = await liteApi('request', fd); d.close(); toast('Request sent. We’ll reply within 24 hours.'); if ($('#myReq')) $('#myReq').innerHTML = reqList(L.proj.requests); }
    catch (x) { $('#rqErr').textContent = x.message; go.disabled = false; go.textContent = 'Send request'; }
  };
}

/* ---------- send files ---------- */
V.files = () => `<div class="phead"><div><h1>Send files</h1><p>Logo, photos, copy, brand guide, logins doc… anything we need for your project. Files go to a private folder only Ainexbot can see.</p></div></div>
  ${CLOUD ? `<label class="card lite-drop" id="drop"><input type="file" id="fileIn" multiple hidden><span class="circle">${I(IC.folder)}</span><b>Drop files here or click to choose</b><span class="mute small">Up to 8 MB each. Bigger? Send a Google Drive or WeTransfer link below.</span></label>
  <div class="card pad" style="margin-top:14px"><label class="f">Note for these files (optional)<input class="input" id="fileNote" placeholder="e.g. Logo and 6 photos for the homepage"></label><div id="upList" class="lite-up"></div></div>` : demoBox('Send files for your project')}
  <div class="grid2" style="margin-top:14px"><a class="card pad lite-way" href="https://wa.me/${CONTACT.wa}?text=${encodeURIComponent('Hi Ainexbot! Sending files for my project: ')}" target="_blank" rel="noopener"><span class="circle dark">${I(IC.conversations)}</span><span><b>Send on WhatsApp</b><span class="mute small">${CONTACT.waShow} · photos, voice notes, links</span></span></a>
  <a class="card pad lite-way" href="mailto:${CONTACT.email}?subject=${encodeURIComponent('Files for my project')}"><span class="circle">${I(IC.contact)}</span><span><b>Send by email</b><span class="mute small">${CONTACT.email} · big files as a Drive link</span></span></a></div>
  <h2 class="lite-h2">Files you’ve sent</h2><div id="sent">${CLOUD ? loading() : ''}</div>`;
AFTER.files = async () => {
  if (!CLOUD) return;
  const inp = $('#fileIn'), drop = $('#drop');
  const go = async list => {
    const files = [...list]; if (!files.length) return; const box = $('#upList'), note = $('#fileNote').value;
    for (let i = 0; i < files.length; i++) {
      const f = files[i], id = 'u' + uid();
      box.insertAdjacentHTML('beforeend', `<div id="${id}"><span>${esc(f.name)}</span><span class="mute small">${Math.max(1, Math.round(f.size / 1024))} KB</span><b class="small">Uploading…</b></div>`);
      const st = $('#' + id + ' b');
      if (f.size > 8 * 1048576) { st.textContent = 'Too big (max 8 MB)'; continue; }
      try { const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f); });
        await liteApi('upload', { name: f.name, type: f.type, data: b64, note, last: i === files.length - 1 }); st.textContent = 'Sent ✓'; }
      catch (e) { st.textContent = e.message; }
    }
    loadSent();
  };
  inp.onchange = () => go(inp.files);
  ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => go(e.dataTransfer.files));
  loadSent();
};
async function loadSent() { const el = $('#sent'); if (!el) return; try { L.proj = await liteApi('project'); el.innerHTML = L.proj.files.length ? `<div class="card" style="overflow:hidden"><table class="tbl"><thead><tr><th>File</th><th>Size</th><th>Sent</th></tr></thead><tbody>${L.proj.files.map(f => `<tr><td>${esc(f.name)}</td><td class="small">${f.size_kb} KB</td><td class="small">${esc(day(f.time))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mute">Nothing sent yet.</p>'; } catch (e) { el.innerHTML = failBox(e); } }

/* ---------- my project: real tracker ---------- */
V.project = () => `<div class="phead"><div><h1>My project</h1><p>Where your build is, what’s next, and everything you’ve asked for.</p></div><div class="acts"><a class="btn sec" href="#files">${I(IC.folder)}Send files</a><button class="btn" type="button" data-req="A change to my project|">${I(IC.plus)}New request</button></div></div><div id="pj">${CLOUD ? loading() : demoBox('Track your project')}</div>`;
AFTER.project = async () => {
  if (!CLOUD) return;
  try { L.proj = await liteApi('project'); } catch (e) { $('#pj').innerHTML = failBox(e, 'project'); return; }
  const P = L.proj;
  const proj = P.projects.map(p => `<div class="card pad" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:17px">${esc(p.project)}</b><span class="tag dark">${p.progress}% done${p.due ? ' · due ' + esc(day(p.due)) : ''}</span></div>
    <div class="lite-bar big"><i style="width:${p.progress}%"></i></div>${p.stage ? `<p class="small"><b>Now:</b> ${esc(p.stage)}</p>` : ''}
    ${p.milestones.length ? `<div class="lite-ms">${p.milestones.map(m => `<div class="${m.s}"><i></i>${esc(m.t)}${m.s === 'now' ? ' · in progress' : ''}</div>`).join('')}</div>` : ''}
    ${p.notes ? `<p class="small" style="margin-top:10px">${esc(p.notes)}</p>` : ''}${p.files ? `<a class="btn sec" href="${esc(p.files)}" target="_blank" rel="noopener" style="margin-top:10px">${I(IC.folder)}Project files</a>` : ''}
    ${p.updated ? `<p class="mute small" style="margin-top:8px">Updated ${esc(day(p.updated))}</p>` : ''}</div>`).join('');
  $('#pj').innerHTML = (proj || `<div class="card pad lite-cta"><h3>No project yet</h3><p class="mute">When we start building for you, your progress, milestones and files show up here.</p><a class="btn" href="#requests">Request a build</a></div>`) +
    `<h2 class="lite-h2">Your requests</h2>${reqList(P.requests)}<h2 class="lite-h2">Files you’ve sent</h2>${P.files.length ? `<p class="small">${P.files.length} files · <a href="#files">send more</a></p>` : '<p class="mute">None yet. <a href="#files">Send files</a></p>'}`;
};

/* ---------- mobile menu ---------- */
function setMenu(open) {
  $('#side').classList.toggle('open', open); document.body.classList.toggle('menu-open', open);
  const b = $('#menuBtn'); if (b) { b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  if (open) { const c = $('#sideClose'); if (c) c.focus(); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#side').classList.contains('open')) setMenu(false); });
document.addEventListener('click', e => { if (e.target.id === 'scrim') setMenu(false); });

/* ---------- setup checklist (paid plans) ---------- */
const ONB_GO = { booking: 'Open booking page', files: 'Send files', contact: 'Contact us' };
function onbStrip(o) {
  if (!o || !o.total) return '';
  const pct = Math.round(o.done / o.total * 100), mine = o.items.filter(i => i.owner === 'You' && !i.done).length;
  return `<a class="card pad lite-onb-strip" href="#setup"><div><b>${o.done === o.total ? 'Setup complete ✓' : 'Your setup: ' + o.done + ' of ' + o.total + ' done'}</b>
    <span class="mute small">${o.done === o.total ? 'Everything on your ' + esc(o.plan) + ' plan is switched on.' : mine ? mine + (mine === 1 ? ' step needs' : ' steps need') + ' you · see the checklist' : 'We’re finishing the rest for you'}</span></div>
    <div class="lite-bar big"><i style="width:${pct}%"></i></div></a>`;
}
function onbList(o) {
  if (!o) return `<div class="card pad lite-cta"><h3>Your setup checklist</h3><p class="mute">Your checklist appears as soon as your paid plan is switched on.</p><a class="btn" href="#packages">See plans</a></div>`;
  const pct = Math.round(o.done / o.total * 100);
  const row = i => `<li class="${i.done ? 'done' : ''}">
      ${i.owner === 'You' && !i.auto ? `<button class="lite-chk" type="button" role="checkbox" aria-checked="${i.done}" data-onb="${esc(i.id)}" aria-label="${esc(i.task)}">${i.done ? '✓' : ''}</button>` : `<span class="lite-chk ro" aria-hidden="true">${i.done ? '✓' : ''}</span>`}
      <div><b>${esc(i.task)}</b>${i.hint && !i.done ? `<span class="mute small">${esc(i.hint)}</span>` : ''}${i.auto && !i.done ? '<span class="mute small">Ticks itself once it’s done.</span>' : ''}</div>
      ${i.go && !i.done ? `<a class="btn sec" href="#${esc(i.go)}">${ONB_GO[i.go] || 'Open'}</a>` : ''}</li>`;
  const you = o.items.filter(i => i.owner === 'You'), us = o.items.filter(i => i.owner !== 'You');
  return `<div class="card pad"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:17px">${esc(o.plan)}</b><span class="tag dark">${o.done} of ${o.total} done</span></div>
      <div class="lite-bar big"><i style="width:${pct}%"></i></div>${o.done === o.total ? '<p class="lite-ok-t">🎉 You’re all set. Everything on your plan is live.</p>' : ''}</div>
    <div class="grid2" style="margin-top:16px;align-items:start">
      <div class="card pad"><h3>Your steps</h3><p class="mute small">Tick each one when it’s done. We get a note when you finish.</p><ul class="lite-onb">${you.map(row).join('')}</ul></div>
      <div class="card pad"><h3>Ainexbot’s steps</h3><p class="mute small">We tick these as we finish them for you.</p><ul class="lite-onb">${us.map(row).join('')}</ul></div>
    </div>
    <p class="mute small" style="margin-top:14px">Stuck on a step? <a href="#contact">Message us</a> and we’ll do it with you.</p>`;
}
V.setup = () => `<div class="phead"><div><h1>Setup checklist</h1><p>Everything we need to get your plan fully running. Your steps on the left, ours on the right.</p></div></div><div id="onb">${CLOUD ? loading('Loading your checklist…') : demoBox('Your setup checklist')}</div>`;
AFTER.packages = async () => {
  if (!CLOUD) return;
  try { const r = await liteApi('invoices'); L.pay = r.pay; L.invoices = r.invoices; const b = $('#invList'); if (b) b.innerHTML = invList(r.invoices); }
  catch (e) { /* the plans still show; invoices just don't load */ }
};
AFTER.setup = async () => {
  if (!CLOUD) return;
  try { L.me = await liteApi('me'); } catch (e) { $('#onb').innerHTML = failBox(e, 'setup'); return; }
  $('#onb').innerHTML = L.me.client ? onbList(L.me.onboarding) : `<div class="card pad lite-cta"><h3>First, create your booking page</h3><p class="mute">It takes about 3 minutes. Your checklist starts right after.</p><a class="btn" href="#booking">Create my booking page</a></div>`;
};
async function onbTick(btn) {
  const done = btn.getAttribute('aria-checked') !== 'true';
  btn.disabled = true; btn.setAttribute('aria-checked', String(done)); btn.textContent = done ? '✓' : '';
  try { const r = await liteApi('onboard', { item: btn.dataset.onb, done }); if (L.me) L.me.onboarding = r.onboarding; $('#onb').innerHTML = onbList(r.onboarding); if (done) toast('Nice! Step done.'); }
  catch (e) { btn.disabled = false; btn.setAttribute('aria-checked', String(!done)); btn.textContent = done ? '' : '✓'; toast(e.message); }
}

/* ---------- plan request (invoice) ---------- */
function planDialog(name) {
  const p = PLANS.concat(window.AINEX.ELITE ? [window.AINEX.ELITE] : []).find(x => x.name === name) || {}, C = window.AINEX.CURS;
  let cur = window.AINEX.cur();
  const f = $('#dlgForm');
  const amounts = () => { const host = p.id === 'pro' && $('#plHost') && $('#plHost').checked; const m = host ? 129 : p.monthly;
    window.AINEX.setCur(cur); const out = `<b>${m ? window.AINEX.money(m) + ' a month' : ''}</b>${p.setup ? ' + ' + window.AINEX.money(p.setup) + ' one-time setup' : ''}`; return out; };
  f.innerHTML = `<div class="dl" style="text-align:left"><h2 style="font-size:20px">Switch to ${esc(name)}</h2></div><div class="dbody">
    <p id="plAmt" style="font-size:16px">${amounts()}</p>
    <label class="small" style="display:flex;align-items:center;gap:8px;margin:6px 0 10px">Invoice currency
      <select id="plCur" style="padding:6px 8px;border-radius:8px;border:1px solid var(--line)">${Object.keys(C).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${k} ${C[k].sym}</option>`).join('')}</select></label>
    ${p.id === 'pro' ? `<label class="small" style="display:flex;gap:8px;align-items:flex-start;margin:0 0 10px"><input type="checkbox" id="plHost" style="margin-top:3px"> I don’t have GoHighLevel: host it for me (${window.AINEX.money(129)} a month instead of ${window.AINEX.money(79)})</label>` : ''}
    <ol class="small" style="padding-left:18px;line-height:1.7"><li>Click <b>Get my invoice</b>. It arrives in your email straight away.</li><li>Pay with Wise from anywhere, or scan our GCash or BPI QR in the Philippines.</li><li>Send us a screenshot of your payment on WhatsApp or by email.</li><li>We switch your plan on and start your setup.</li></ol><p class="lite-err" id="plErr"></p></div>
    <div class="dfoot" style="display:flex;gap:10px;justify-content:flex-end"><button class="btn sec" value="cancel" formnovalidate>Not now</button><button class="btn" value="ok" id="plGo">Get my invoice</button></div>`;
  const d = $('#dlg'); d.returnValue = ''; d.onclose = null; d.showModal();
  const redraw = () => { $('#plAmt').innerHTML = amounts(); };
  $('#plCur').onchange = e => { cur = e.target.value; redraw(); };
  if ($('#plHost')) $('#plHost').onchange = redraw;
  f.onsubmit = async e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    e.preventDefault(); if (!CLOUD) { d.close(); location.href = 'signup.html'; return; }
    const go = $('#plGo'); go.disabled = true; go.textContent = 'Making your invoice…';
    try {
      const r = await liteApi('plan', { plan: name, cur, hosted: !!($('#plHost') && $('#plHost').checked) });
      L.pay = r.pay; payDialog(r.invoice, r.pay, 'Your invoice is ready');
      toast('Invoice ' + r.invoice.number + ' sent to your email.');
      AFTER.packages && AFTER.packages();
    } catch (x) { $('#plErr').textContent = x.message; go.disabled = false; go.textContent = 'Get my invoice'; }
  };
}

/* ---------- router ---------- */
let pick = '', liveBot = null;
function route() {
  let r = (location.hash || '').slice(1);
  if (!V[r]) r = CLOUD && !S.seenBooking ? 'booking' : (S.cur ? 'dashboard' : 'agency');
  if (needsAcct(r) && !acct()) {
    if (S.subs.length) { S.cur = S.subs[0].id; save(); toast('Opened ' + S.subs[0].name + '. Use the switcher to change.'); }
    else r = 'agency';
  }
  renderChrome(r);
  $('#view').innerHTML = V[r](acct());
  setMenu(false);
  if (liveBot) { liveBot.destroy(); liveBot = null; }
  if (r === 'dashboard') { drawChart(); liveBot = Mascot.mount($('#dashBot'), { size: '96px', bubble: 'left', greet: S.user.name ? `Hi ${S.user.name.split(' ')[0]}! Let's grow your business!` : "Let's grow your business!", lines: ['Reply to new leads first!', 'You’re doing great.', 'Need an automation? Tap the bolt.'] }); }
  if (r === 'work') liveBot = Mascot.mount($('#workBot'), { size: '200px', greet: 'Here’s what we’ve built!' });
  if (r === 'builder' && (S.btab || 'build') === 'build') { drawFlow(); if (S.showTest) { S.showTest = 0; testPanel(); } }
  if (r === 'conversations') { const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight; }
  if (r === 'contacts' || r === 'opportunities' || r === 'dashboard') syncContacts(r);
  if (AFTER[r]) AFTER[r]().then(() => { if (r === 'booking') checkCal(); }).catch(() => {});
  if (r === 'contact' && pick) { const n = $('#need'); if ([...n.options].some(o => o.text === pick)) n.value = pick; pick = ''; }
  window.scrollTo(0, 0);
}

/* ---------- chart ---------- */
function drawChart() {
  const el = $('#chart'); const a = acct(); if (!el || !a) return;
  const draw = () => {
    const d = a.leads.slice(-S.range), w = el.clientWidth || 600, h = 260, p = 34;
    const mx = Math.max(4, Math.ceil(Math.max(...d) / 4) * 4) * 1.08;
    const x = i => p + i * (w - p - 12) / Math.max(1, d.length - 1), y = v => h - 28 - (v / mx) * (h - 48);
    const pts = d.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const top = Math.max(4, Math.ceil(Math.max(...d) / 4) * 4) , grid = [0, .25, .5, .75, 1].map(f => { const v = top * f; return `<line x1="${p}" x2="${w}" y1="${y(v)}" y2="${y(v)}" stroke="#e4e4e7"/><text x="0" y="${y(v) + 4}" font-size="12" fill="#71717a">${Math.round(v)}</text>`; }).join('');
    const t0 = addDays(today(), -(d.length - 1)), mid = addDays(today(), -Math.floor((d.length - 1) / 2));
    const lab = dt => dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    const last = d[d.length - 1];
    el.innerHTML = `<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".22"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs>${grid}<polygon points="${p},${h - 28} ${pts} ${x(d.length - 1)},${h - 28}" fill="url(#cg)"/><polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round"/>
      ${d.length <= 30 ? d.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#2563eb"/>`).join('') : ''}
      <rect x="${x(d.length - 1) - 22}" y="${y(last) - 34}" width="44" height="24" rx="6" fill="#2563eb"/><text x="${x(d.length - 1)}" y="${y(last) - 18}" font-size="12" font-weight="600" fill="#fff" text-anchor="middle">${last}</text>
      <text x="${p}" y="${h - 6}" font-size="12" fill="#71717a">${lab(t0)}</text><text x="${(p + w) / 2}" y="${h - 6}" font-size="12" fill="#71717a" text-anchor="middle">${lab(mid)}</text><text x="${w - 12}" y="${h - 6}" font-size="12" fill="#71717a" text-anchor="end">Today</text>`;
  };
  draw();
  if (drawChart.ro) drawChart.ro.disconnect();
  drawChart.ro = new ResizeObserver(draw); drawChart.ro.observe(el);
}

/* ---------- dialogs ---------- */
function ask(title, fields, onOk) {
  const f = $('#dlgForm');
  f.innerHTML = `<div class="dl" style="text-align:left"><h2 style="font-size:20px">${title}</h2></div><div class="dbody f">${fields.map(([n, l, t, o]) => `<label>${l}${t === 'select' ? `<select class="input" name="${n}">${o.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : `<input class="input" name="${n}" type="${t || 'text'}" ${o != null ? `value="${esc(o)}"` : ''} required>`}</label>`).join('')}</div>
    <div class="dfoot" style="display:flex;gap:10px;justify-content:flex-end"><button class="btn sec" value="cancel" formnovalidate>Cancel</button><button class="btn" value="ok">Save</button></div>`;
  const d = $('#dlg'); d.returnValue = ''; d.showModal();
  d.onclose = () => { if (d.returnValue === 'ok') { onOk(Object.fromEntries(new FormData(f))); save(); route(); } };
}
function testPanel() {
  const f = FLOWS[S.flow];
  showPanel(f.tests ? `<h4>Go-live tests</h4><p>Every account is tested with the same five replies before it goes live.</p>${f.tests.map(([q, r]) => `<div style="padding:8px 0;border-top:1px solid #2e2e33;font-size:13px"><b style="color:#fff">${q}</b><div style="color:#a1a1aa">${r}</div></div>`).join('')}`
    : `<h4>Test runs</h4><p>The Ainexbot team tests every workflow with sample leads before it goes live in your account.</p><a class="bbtn pub" href="#contact" data-pick="${f.name}">Request setup</a>`);
}

/* ---------- sub-account switcher (dropdown, like GHL) ---------- */
function swPop(force) {
  const p = $('#swPop'), open = force != null ? force : p.hidden;
  if (!open) { p.hidden = true; return; }
  const list = q => S.subs.filter(s => !q || (s.name + s.city).toLowerCase().includes(q)).map(s => `<button type="button" data-open="${s.id}" class="${s.id === S.cur ? 'on' : ''}"><span class="av ${s.logo ? 'logo' : ''}">${avHTML(s)}</span><span><b>${esc(s.name)}</b><small>${esc(s.city)}</small></span></button>`).join('') || '<p class="swnone">No sub-accounts match.</p>';
  p.innerHTML = `<input class="input" id="swQ" type="search" placeholder="Search sub-accounts" aria-label="Search sub-accounts"><div class="swlist" id="swList">${list('')}</div>
    <button type="button" class="swagency ${S.cur ? '' : 'on'}" data-agency><span class="av">AG</span><span><b>Agency view</b><small>All sub-accounts</small></span></button>`;
  p.hidden = false; $('#swQ').focus();
  $('#swQ').oninput = e => { $('#swList').innerHTML = list(e.target.value.toLowerCase()); };
}
document.addEventListener('click', e => { if (!e.target.closest('#swPop,#switchBtn')) $('#swPop').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#swPop').hidden = true; });

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a,tr'); if (!t) return;
  if (t.dataset.open) { S.cur = t.dataset.open; save(); location.hash = 'dashboard'; route(); return; }
  if (t.dataset.pick) pick = t.dataset.pick;
  if (t.dataset.copy != null) { navigator.clipboard.writeText(t.dataset.copy).then(() => toast('Copied'), () => toast('Select and copy it by hand')); return; }
  if (t.dataset.editBooking != null && L.me) { $('#bk').innerHTML = wizard(L.me.client); wireWizard(); window.scrollTo(0, 0); return; }
  if (t.dataset.checkcal != null) { t.disabled = true; t.textContent = 'Checking…'; checkCal(); return; }
  if (t.dataset.retry) { route(); return; }
  if (t.dataset.req != null) { const [ty, ti] = t.dataset.req.split('|'); requestDialog(ty, ti); return; }
  if (t.dataset.gal) { e.preventDefault(); document.querySelectorAll('#galTabs a').forEach(a => a.classList.toggle('on', a === t)); $('#gal').innerHTML = galHTML(t.dataset.gal); return; }
  if (t.dataset.planreq) { planDialog(t.dataset.planreq); return; }
  if (t.dataset.onb) { onbTick(t); return; }
  if (t.dataset.payinv) { const inv = (L.invoices || []).find(i => i.number === t.dataset.payinv); if (inv) payDialog(inv, L.pay); return; }
  if (t.dataset.flow) { S.flow = t.dataset.flow; S.btab = 'build'; save(); if (location.hash === '#builder') route(); else location.hash = 'builder'; return; }
  if (t.dataset.thread) { S.thread = t.dataset.thread; save(); if (location.hash === '#conversations') route(); }
  if (t.dataset.range) { S.range = +t.dataset.range; save(); document.querySelectorAll('#ranges button').forEach(b => b.classList.toggle('on', b === t)); drawChart(); }
  if (t.dataset.btab) { S.btab = t.dataset.btab; route(); }
  if (t.dataset.z) { if (t.dataset.z === 'fit') drawFlow.fit && drawFlow.fit(); else zoom(t.dataset.z === 'in' ? 1.2 : 1 / 1.2); }
  if (t.dataset.closepanel != null) showPanel('');
  if (t.id === 'testBtn') { if ((S.btab || 'build') !== 'build') { S.btab = 'build'; S.showTest = 1; route(); } else testPanel(); }
  if (t.id === 'signOut') { t.disabled = true; t.textContent = 'Signing out…'; Auth.signOut().finally(() => location.replace('login.html')); return; }
  if (t.id === 'switchBtn') { swPop(); return; }
  if (t.dataset.agency != null) { S.cur = null; save(); location.hash = 'agency'; route(); return; }
  if (t.id === 'menuBtn') { setMenu(!$('#side').classList.contains('open')); return; }
  if (t.id === 'sideClose' || t.id === 'scrim') { setMenu(false); return; }
  if (t.id === 'newSub') ask('Create sub-account', [['name', 'Business name'], ['industry', 'Industry'], ['city', 'City']], v => { S.subs.push({ id: uid(), ...v, created: ymd(today()), contacts: [], appts: [], leads: Array(90).fill(0) }); toast('Sub-account created'); });
  const a = acct();
  if (t.id === 'newContact' && a) ask('Add contact', [['name', 'Full name'], ['phone', 'Phone', 'tel'], ['source', 'Source', 'select', SOURCES], ['stage', 'Stage', 'select', STAGES], ['value', 'Deal value ($)', 'number', '0']], v => { a.contacts.unshift({ id: uid(), ...v, created: ymd(today()), msgs: [] }); a.leads[a.leads.length - 1]++; toast('Contact added'); });
  if (t.id === 'newAppt' && a) ask('Book appointment', [['who', 'Contact', 'select', a.contacts.length ? a.contacts.map(c => c.name) : ['Walk-in customer']], ['what', 'Type', 'select', ['Quote call', 'Site visit', 'Follow-up call']], ['date', 'Date', 'date', ymd(today())], ['time', 'Time', 'time', '09:00']], v => { a.appts.push({ id: uid(), ...v }); toast('Appointment booked'); });
  if (t.dataset.del && a) { a.contacts = a.contacts.filter(c => c.id !== t.dataset.del); save(); route(); toast('Contact deleted'); }
  if (t.dataset.mv && a) { const c = a.contacts.find(c => c.id === t.dataset.mv); c.stage = STAGES[STAGES.indexOf(c.stage) + 1]; save(); route(); toast('Moved to ' + c.stage); }
  if (t.id === 'copyMsg') { const m = buildMsg(); navigator.clipboard.writeText(m).then(() => toast('Message copied'), () => showMsg(m)); }
});
document.addEventListener('click', e => { const n = e.target.closest('.node'); if (!n) return; const f = FLOWS[S.flow]; const d = f.nodes.find(z => z[0] === n.dataset.node);
  document.querySelectorAll('.node.sel').forEach(x => x.classList.remove('sel')); n.classList.add('sel');
  showPanel(`<h4>${esc(d[2])}</h4><p>${esc(d[7] ? 'Sorts each reply into: ' + d[7].join(', ') + '.' : d[4])}</p><span class="small" style="color:#8b8b93">${esc(d[3])} · managed by Ainexbot</span>`); });

document.addEventListener('submit', e => {
  if (e.target.id === 'compose') { e.preventDefault(); const a = acct(); const c = a.contacts.find(x => x.id === e.target.dataset.id); const v = e.target.t.value.trim(); if (!v) return;
    const d = new Date(); c.msgs.push({ me: 1, t: v, at: d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') }); S.thread = c.id; save(); route(); return; }
  if (e.target.id === 'cform') { e.preventDefault(); const m = buildMsg(); showMsg(m); $('#out').insertAdjacentHTML('afterbegin', `<a class="btn block" style="margin-bottom:10px" href="${waLink(m)}" target="_blank" rel="noopener">Open WhatsApp with this message</a>`); return; }
});
function buildMsg() { const f = new FormData($('#cform')); return `Hi Ainexbot team!\nName: ${f.get('name') || ''}\nBusiness: ${f.get('biz') || ''}\nI need: ${f.get('need')}\n${f.get('msg') || ''}`.trim(); }
function showMsg(m) { $('#out').innerHTML = `<p class="small mute">If WhatsApp didn't open, send this to ${CONTACT.waShow} or ${CONTACT.email}:</p><div class="msgbox">${esc(m)}</div>`; }

document.addEventListener('input', e => { if (e.target.id === 'q2') { $('#q').value = e.target.value; const pos = e.target.selectionStart; route(); const n = $('#q2'); n.focus(); n.setSelectionRange(pos, pos); } });
document.addEventListener('change', e => { if (e.target.id === 'stageFilter') { S.stageFilter = e.target.value; route(); } });
$('#q').addEventListener('input', () => { if (!acct()) return; if (location.hash !== '#contacts') location.hash = 'contacts'; else route(); });
document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } });

/* pipeline drag and drop */
let dragId = null;
document.addEventListener('dragstart', e => { const d = e.target.closest('.deal'); if (d) { dragId = d.dataset.id; e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const c = e.target.closest('.col'); if (c && dragId) { e.preventDefault(); c.classList.add('over'); } });
document.addEventListener('dragleave', e => { const c = e.target.closest('.col'); if (c) c.classList.remove('over'); });
document.addEventListener('drop', e => { const c = e.target.closest('.col'); if (!c || !dragId) return; e.preventDefault(); const d = acct().contacts.find(x => x.id === dragId); if (d) { d.stage = c.dataset.stage; save(); route(); toast('Moved to ' + d.stage); } dragId = null; });

/* builder pan and zoom */
let pan = null;
document.addEventListener('pointerdown', e => { const st = e.target.closest('#stage'); if (!st || e.target.closest('.node')) return; pan = { x: e.clientX - view.x, y: e.clientY - view.y }; st.classList.add('grabbing'); st.setPointerCapture(e.pointerId); });
document.addEventListener('pointermove', e => { if (!pan) return; view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; apply(); });
document.addEventListener('pointerup', () => { pan = null; const st = $('#stage'); if (st) st.classList.remove('grabbing'); });
document.addEventListener('wheel', e => { const st = e.target.closest('#stage'); if (!st) return; e.preventDefault(); const r = st.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); }, { passive: false });

{ const me = $('#me'); if (me) { me.title = 'Settings'; me.setAttribute('role', 'link'); me.tabIndex = 0; me.style.cursor = 'pointer'; me.onclick = () => { location.hash = 'settings'; }; me.onkeydown = e => { if (e.key === 'Enter') location.hash = 'settings'; }; } }
const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
addEventListener('hashchange', route);
route();
})();
