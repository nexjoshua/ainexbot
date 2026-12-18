/* =========================================================
   Admin → Present (interactive decks) + Onboarding (process walkthrough)
   Built for recording Loom videos. Keys work only on these two tabs.
   ========================================================= */
(() => {
'use strict';
const A = window.AINEX || {};
const money = u => (A.money ? A.money(u) : '$' + Number(u).toLocaleString('en-US'));
const store = { get(k, d) { try { const v = localStorage.getItem('ainexbot.studio.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ainexbot.studio.' + k, JSON.stringify(v)); } catch (e) {} } };
const M = n => `assets/mascot/${n}.webp`;
const bot = (n, cls = '') => `<div class="bot ${cls}"><img src="${M(n)}" alt=""></div>`;
const f = (n, html, cls = '') => `<div class="f ${cls}" data-f="${n}">${html}</div>`;
const foot = (deck, i, n, light) => `<div class="s-foot"><img src="assets/${light ? 'logo' : 'logo-white'}.svg" alt="" onerror="this.remove()"><span>${deck} · ${i + 1} / ${n}</span></div>`;

/* ---------------- shared plan facts ---------------- */
const PLANS = [
  { n: 'Free', m: 0, s: 0, tag: 'Get booked online', who: 'Just starting, or want to try it', bot: 'wave',
    feats: ['Booking page live in 3 minutes', 'Confirmations + a reminder the day before', 'Dashboard: request builds, send files, track your project', 'Up to 15 bookings a month, small badge'] },
  { n: 'Lite', m: 29, s: 99, tag: 'Fewer no-shows', who: 'Busy solo owners and small teams', bot: 'calendar',
    feats: ['Reminders a day and an hour before', 'Instant reply to every website enquiry', 'Google review requests after each job', 'Weekly report, unlimited bookings, no badge'] },
  { n: 'Pro', m: 79, s: 199, tag: 'Follow-up on autopilot', who: 'Businesses with steady leads', bot: 'phone', xtra: () => `No GoHighLevel yet? We host it: ${money(129)}/mo`,
    feats: ['Leads, pipeline, inbox and booking in one place', 'Speed-to-lead + missed-call text back', 'Google review requests, kept running for you', 'Uptime checks + 1 small website change a month'] },
  { n: 'Pro + AI', m: 397, s: 499, tag: 'An AI that follows up', who: 'Teams that can’t answer every lead', bot: 'growth', xtra: () => `Launch offer: first 5 clients pay ${money(297)}/mo for 6 months`,
    feats: ['AI agent by SMS or chat that books calls', 'AI weekly summary with your to-do list', 'Google + Meta ad results in plain English', '2 hours of changes a month + priority WhatsApp'] }
];
const stairs = (sel) => `<div class="stairs">${PLANS.map((p, i) => f(i + 1, `${i === 3 ? '<span class="tagp">AI</span>' : i === 2 ? '<span class="tagp">Most popular</span>' : ''}<b>${p.n}</b><div class="pr">${p.m ? money(p.m) : '$0'}${p.m ? '<small>/mo</small>' : ''}</div><small>${p.tag}</small>`, `step s${i + 1} ${sel === i ? 'sel' : ''}" data-x="stair" data-i="${i}`)).join('')}</div>
  ${sel != null ? `<div class="stairs-info"><b>${PLANS[sel].n}</b><span class="hint">${PLANS[sel].who}</span><ul>${PLANS[sel].feats.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}`;
const planSlide = (i, light) => ({
  ch: 'The plans', bot: PLANS[i].bot, light, steps: 4,
  html: () => `<div class="s-kick">Plan ${i + 1} of 4</div><h2 class="s-h">${PLANS[i].n}: ${PLANS[i].tag.toLowerCase()}</h2>
    <div class="plan"><ul class="feats">${PLANS[i].feats.map((x, k) => `<li class="f" data-f="${k + 1}"><span class="ck">✓</span>${x}</li>`).join('')}</ul>
    <div class="price"><div class="big">${PLANS[i].m ? money(PLANS[i].m) : '$0'}</div><div class="per">${PLANS[i].m ? `per month · ${money(PLANS[i].s)} one-time setup` : 'free forever · no card needed'}</div>
    ${PLANS[i].xtra ? `<div class="xtra">${PLANS[i].xtra()}</div>` : ''}<div class="best"><b>Best for</b>${PLANS[i].who}</div></div></div>`
});

/* ---------------- the decks ---------------- */
const DECKS = [
{ id: 'plans', name: 'Plans explained', bot: 'point', blurb: '10 slides · ~6 min', slides: [
  { ch: 'Intro', bot: 'wave', title: true, html: () => `<div class="s-kick">Ainexbot plans</div><h2 class="s-h xl">Start free. Upgrade when you’re busy.</h2><p class="s-sub">Four plans, one simple idea: we only charge when you want more done for you.</p>${bot('wave', 'lg')}`,
    notes: 'Hi, I’m Joshua from Ainexbot. In the next few minutes I’ll show you our four plans, what each one does for your business, and how to pick the right one. Short version: you can start free today, and only pay when you want more done for you.' },
  { ch: 'The plans', steps: 4, interactive: 'Click any step to open it', html: s => `<div class="s-kick">Four steps</div><h2 class="s-h">Each plan includes everything below it</h2><p class="s-sub">Click a step to see what’s inside.</p>${stairs(s.sel)}`,
    notes: 'Think of it as a staircase. Free gets you booked online. Lite cuts no-shows and replies to enquiries for you. Pro runs your whole follow-up in one system. Pro plus AI adds an assistant that chats with your leads. Every step includes everything below it. Paid plans also have a one-time setup fee, which covers us setting it up with you.' },
  { ...planSlide(0), notes: 'The Free plan is genuinely free, forever. Sign up, answer a few questions, and in about three minutes you have your own booking page. You and your customer both get a confirmation, and they get a reminder the day before. You also get the dashboard. The only limits are 15 bookings a month and a small Ainexbot badge.' },
  { ...planSlide(1), notes: 'Lite is for when bookings are coming in and you want fewer no-shows. Reminders go out a day before and an hour before. Every enquiry from your website gets an instant reply with your booking link. After each job we ask for a Google review. Every Monday you get a report. It runs on Google, so there’s no CRM to pay for.' },
  { ...planSlide(2), notes: 'Pro moves you into a full system built on GoHighLevel. Leads, pipeline, inbox and booking in one place. We reply to new leads within minutes, text back anyone whose call you missed, and ask for reviews. North City Roofing got 48 leads and 22 booked appointments in 30 days. If you already have GoHighLevel, Pro is 79 dollars a month. If not, we host it for 129.' },
  { ...planSlide(3), notes: 'Pro plus AI adds an AI agent that texts or chats with your leads, answers questions, and books the call for you. You also get a weekly AI summary with a to-do list, your ad results in plain English, two hours of changes a month and priority WhatsApp. Launch offer: the first five clients pay 297 dollars a month for their first six months.' },
  { ch: 'Choosing', interactive: 'Click each card to flip it', html: s => `<div class="s-kick">Quick quiz</div><h2 class="s-h">Which plan is right for you?</h2><p class="s-sub">Tap the one that sounds like you.</p>
    <div class="cards c4">${[['Just starting, or want to try it?', 0], ['Customers forget or don’t show up?', 1], ['Leads slip through the cracks?', 2], ['Too many leads to answer yourself?', 3]].map(([q, p], k) =>
      `<div class="flip ${s.open && s.open[k] ? 'open' : ''}" data-x="flip" data-i="${k}"><div class="in2"><div class="fa">${q}<small>Tap to see</small></div><div class="fb"><b>${PLANS[p].n}</b><span>${PLANS[p].m ? money(PLANS[p].m) + '/mo' : 'Free forever'}</span></div></div></div>`).join('')}</div>`,
    notes: 'Here’s the easy way to choose. Just starting out? Free. Customers forgetting appointments? Lite. Leads slipping through the cracks? Pro. More leads than you can answer? Pro plus AI. Not sure? Start on Free; you can upgrade from your dashboard any time.' },
  { ch: 'Getting started', light: true, steps: 6, bot: 'dash-overview', html: () => `<div class="s-kick">Every account gets this</div><h2 class="s-h">What you can do in your dashboard</h2>
    <div class="cards c3" style="max-width:66cqw">${[['📅', 'Booking page', 'Set it up and share your link'], ['📥', 'Bookings & leads', 'Everything that came in'], ['🚧', 'My project', 'Stage, progress and next steps'], ['🛠️', 'Request a build', 'Website, funnel or automation'], ['📎', 'Send files', 'Logos, photos and content'], ['💬', 'Contact us', 'Email or WhatsApp, one tap']].map(([e, b, t], k) => f(k + 1, `<span class="em">${e}</span><b>${b}</b>${t}`, 'card2 pop')).join('')}</div>`,
    notes: 'Every account, free or paid, gets this dashboard. Set up your booking page and copy your link. See every booking and lead. Request a website, funnel or automation. Send us your files. Track your project’s stage and next steps. And email or WhatsApp is one tap away.' },
  { ch: 'Getting started', steps: 4, bot: 'thumbs', html: () => `<div class="s-kick">How to upgrade</div><h2 class="s-h">Four taps from free to fully set up</h2>
    <div class="tl" style="max-width:68cqw">${[['Pick a plan', 'Dashboard → Plan & billing'], ['Get your invoice', 'It lands in your inbox right away'], ['Pay your way', 'Wise, or scan our GCash / BPI QR'], ['You’re live', 'Send the screenshot. We switch it on and set it up with you']].map(([b, t], k) => f(k + 1, `<b>${b}</b><span>${t}</span>`, `t" data-n="${k + 1}`)).join('')}</div>`,
    notes: 'Upgrading is simple. In your dashboard, open Plan and billing and click the plan you want. Your invoice arrives right away, in your own currency. Pay through Wise, or scan our GCash or BPI QR code if you’re in the Philippines. Send me the screenshot on WhatsApp or email, and I switch your plan on and we set everything up together. Cancel any time.' },
  { ch: 'Getting started', title: true, bot: 'celebrate', html: () => `<div class="s-kick">Your next step</div><h2 class="s-h xl">Get your free booking page today</h2><p class="s-sub">ainexbot.com · WhatsApp +63 969 617 1479 · shuakai15@gmail.com</p>${bot('celebrate', 'lg')}`,
    notes: 'That’s it. Go to ainexbot.com, create your free account, and your booking page can be live in three minutes. Questions? Message me on WhatsApp or email and I’ll help you pick the right plan. Thanks for watching.' }
]},
{ id: 'vsl', name: 'VSL: stop losing jobs', bot: 'megaphone', blurb: '11 slides · ~4 min', slides: [
  { ch: 'Hook', title: true, html: () => `<div class="s-kick">For service businesses</div><h2 class="s-h xl">You’re losing jobs you already paid for</h2><p class="s-sub">Not because your work isn’t good. Because nobody answered fast enough.</p>${bot('sleep', 'lg')}`,
    notes: 'If you run a service business, you’re probably losing jobs you already paid to get. In the next few minutes I’ll show you how to fix that, starting free today.' },
  { ch: 'Problem', steps: 3, html: s => `<div class="s-kick">A normal Tuesday</div><h2 class="s-h" style="max-width:50cqw">8:00 pm. A quote request comes in.</h2>
    <div class="tl" style="max-width:56cqw">${[['8:00 pm', 'Form filled in while you’re on a job'], ['8:05 pm', 'They also ask two other companies'], ['8:20 pm', 'The first one to reply books the job']].map(([b, t], k) => f(k + 1, `<em>${b}</em><b>${t}</b>`, `t" data-n="${k + 1}`)).join('')}</div>
    <div class="clock" style="--h:${240 + [0, 0, 2.5, 10][s.step || 0]}deg;--m:${[0, 0, 30, 120][s.step || 0]}deg"><i class="hh"></i><i class="mm"></i><b>${['8:00', '8:00', '8:05', '8:20'][s.step || 0]} pm</b></div>`,
    notes: 'Someone fills in your quote form at 8 pm. You’re on a job, or with your family. They also ask two other companies. By 8:20 the first one to reply has booked the job.' },
  { ch: 'Problem', steps: 4, html: () => `<div class="s-kick">Money already spent</div><h2 class="s-h" style="max-width:50cqw">Where the leads you paid for go</h2>
    <div class="lostlist">${['Unanswered calls', 'Forms nobody followed up', '“I’ll think about it”, then silence', 'No-shows on booked jobs'].map((t, k) => f(k + 1, `<i>✕</i>${t}`)).join('')}</div>
    <div class="leak"><div class="pipe">Ads · website · listings</div>${[0, 1, 2, 3, 4, 5].map(k => `<span class="drop ${k % 2 ? 'lost' : ''}" style="left:${8 + k * 2}cqw;animation-delay:${k * .37}s"></span>`).join('')}<div class="buck"></div></div>`,
    notes: 'You pay for ads, your website, your listings. Leads come in, and a big share quietly disappear: missed calls, forms nobody followed up, people who said they’d think about it, and no-shows. That’s money already spent, walking out the door.' },
  { ch: 'Solution', title: true, html: () => `<div class="s-kick">Meet Ainexbot</div><h2 class="s-h xl">Your booking and follow-up, running on its own</h2><p class="s-sub">Built by Joshua, a GoHighLevel and automation specialist.</p>${bot('wave', 'lg')}`,
    notes: 'I’m Joshua, and I built Ainexbot to fix exactly that. Leads answered in minutes, appointments booked and reminded, reviews asked for, without you chasing anyone.' },
  { ch: 'Solution', steps: 3, bot: 'phone', html: () => `<div class="s-kick">How it works</div><h2 class="s-h">Three things, every time, day or night</h2>
    <div class="cards c3" style="max-width:68cqw">${[['Instant reply', 'Every lead gets a text or email in minutes'], ['Booked + reminded', 'Straight into your calendar, with reminders so they show up'], ['Reviews + report', 'Google review requests and a weekly report of what came in']].map(([b, t], k) => f(k + 1, `<div class="n">${k + 1}</div><b>${b}</b>${t}`, 'card2 pop')).join('')}</div>`,
    notes: 'Three steps. Instant reply. Booked and reminded. Reviews and a weekly report.' },
  { ch: 'Proof', steps: 1, html: () => `<div class="s-kick">North City Roofing · Bay Area</div><h2 class="s-h">30 days after going live</h2>
    <div class="stats"><div><b data-count="17">0</b><span>live workflows answering every lead</span></div><div><b data-count="48">0</b><span>leads in 30 days</span></div><div><b data-count="22">0</b><span>booked appointments</span></div></div>
    ${f(1, '“I’m grateful to have Joshua. He built our whole system.”<small>Rudy McGraw, owner</small>', 'quote')}`,
    notes: 'For North City Roofing I built 17 workflows that answer every lead, even after hours. In 30 days: 48 leads and 22 booked appointments.' },
  { ch: 'Proof', steps: 3, html: () => `<div class="s-kick">Trusted by trades and agencies</div><h2 class="s-h">Real systems, running today</h2>
    <div class="cards c3">${[['🤖', 'Chloe, the AI booking chaser', 'Aircon companies in Australia: anyone who leaves without booking gets a text in about 3 minutes'], ['🏢', '17 client sub-accounts', 'Regas Media: pipelines, onboarding and sending domains. “He works like a robot.”'], ['💼', '$32,500 of qualified work', 'Sent from GoHighLevel into JobNimbus with zero retyping']].map(([e, b, t], k) => f(k + 1, `<span class="em">${e}</span><b>${b}</b>${t}`, 'card2')).join('')}</div>`,
    notes: 'Chloe texts anyone who leaves without booking in about three minutes. For an agency with 17 client accounts I fixed pipelines and onboarding. And one integration sent 32,500 dollars of qualified work into JobNimbus without retyping.' },
  { ...planSlide(0), ch: 'Offer', notes: 'You can start free. Your own booking page, live in about three minutes. No card, no contract.' },
  { ch: 'Offer', steps: 4, interactive: 'Click a step to open it', html: s => `<div class="s-kick">Grow when you’re ready</div><h2 class="s-h">Every paid plan is set up with you</h2>${stairs(s.sel)}`,
    notes: 'Lite adds 1-hour reminders, instant replies and reviews. Pro runs your whole follow-up in one system. Pro plus AI adds an assistant that books for you.' },
  { ch: 'Offer', steps: 6, light: true, bot: 'tablet', html: () => `<div class="s-kick">Need something built?</div><h2 class="s-h">Request it from your dashboard</h2>
    <div class="cards c3" style="max-width:66cqw">${[['🌐', 'Websites + 3D websites'], ['🧲', 'Funnels + landing pages'], ['⚙️', 'Automations'], ['🤖', 'AI agents'], ['📊', 'Dashboards'], ['📱', 'Installable apps']].map(([e, b], k) => f(k + 1, `<span class="em">${e}</span><b>${b}</b>`, 'card2 pop')).join('')}</div>`,
    notes: 'Need something built? Request it from your dashboard, send your files, and track the build step by step.' },
  { ch: 'Offer', title: true, html: () => `<div class="s-kick">3 minutes</div><h2 class="s-h xl">Get your free booking page</h2><p class="s-sub">ainexbot.com · or book a free strategy call</p>${bot('point', 'lg')}`,
    notes: 'Go to ainexbot.com and create your free booking page, or book a free strategy call. Let’s stop losing the jobs you’ve already paid for.' }
]},
{ id: 'onb', name: 'Client onboarding', bot: 'thumbs', blurb: '6 slides · ~4 min', slides: [
  { ch: 'Welcome', title: true, html: () => `<div class="s-kick">Welcome aboard</div><h2 class="s-h xl">Welcome to Ainexbot</h2><p class="s-sub">What happens now, what I need from you, and where everything is.</p>${bot('wave2', 'lg')}`,
    notes: 'Welcome, and thank you for trusting me with your business. In four minutes: what happens now, what I need from you, and where everything is.' },
  { ch: 'Timeline', steps: 4, bot: 'calendar', html: () => `<div class="s-kick">Your first week</div><h2 class="s-h">From paid to live</h2>
    <div class="tl" style="max-width:66cqw">${[['Today', 'Plan on', 'Your checklist appears'], ['Days 1–3', 'Your part', 'About 15 minutes'], ['Day 2', 'Lite live', 'Reminders + replies on'], ['Day 7 / 10', 'Pro / Pro + AI live', 'After we test it with you']].map(([e, b, t], k) => f(k + 1, `<em>${e}</em><b>${b}</b><span>${t}</span>`, `t" data-n="${k + 1}`)).join('')}</div>`,
    notes: 'Today your checklist appears. You do your part, about 15 minutes. Lite goes live in 2 days, Pro in about a week, Pro plus AI in 10 days. Do your steps early and you go live sooner.' },
  { ch: 'Checklist', interactive: 'Tick items to show progress', html: s => { const L = ['Opening hours and services', 'Connect your calendar', 'Logo and brand colour', 'Google review link'], R = ['Connect your enquiry form', 'Test booking + reminders', 'Go-live check + welcome call'];
    const t = s.ticks || {}, done = Object.values(t).filter(Boolean).length, all = L.length + R.length;
    const col = (h, arr, o) => `<div class="card2"><b>${h}</b><div class="cl"><div class="tick-pr"><i style="width:${Math.round(arr.filter((x, k) => t[o + k]).length / arr.length * 100)}%"></i></div>${arr.map((x, k) => `<label data-x="tick" data-i="${o + k}" class="${t[o + k] ? 'done' : ''}"><i>${t[o + k] ? '✓' : ''}</i><span>${x}</span></label>`).join('')}</div></div>`;
    return `<div class="s-kick">Dashboard → Setup checklist · ${done}/${all} done</div><h2 class="s-h">Your steps, and mine</h2><div class="cards c2" style="margin-top:1cqw">${col('Your steps', L, 0)}${col('Ainexbot’s steps', R, 10)}</div>`; },
    notes: 'Everything lives in your Setup checklist. Your steps are on the left; some tick themselves when you add your logo or review link. Mine are on the right, and you see them tick off live. I get a note the moment you finish yours.' },
  { ch: 'What I need', interactive: 'Click the plan tabs', html: s => { const T = [['All plans', ['Opening hours, services and calendar', 'Logo, brand colour, Google review link', 'Booking link on your site and Google profile']], ['Pro', ['Your contact list (CSV) and photos', 'Do you already use GoHighLevel?']], ['Pro + AI', ['FAQs, prices and service areas', 'View-only access to your ad accounts']]], k = s.tab || 0;
    return `<div class="s-kick">What I’ll need from you</div><h2 class="s-h">Short list. Most of it takes a minute.</h2><div class="stabs">${T.map((x, i) => `<button type="button" data-x="tab" data-i="${i}" class="${i === k ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
      <ul class="feats" style="max-width:56cqw">${T[k][1].map(x => `<li><span class="ck">✓</span>${x}</li>`).join('')}</ul>${k === 2 ? '<p class="s-sub" style="margin-top:2cqw;font-size:1.5cqw">View-only means I can see results, but never change or spend anything.</p>' : ''}${bot(['point', 'tablet', 'dash-chart'][k])}`; },
    notes: 'All plans: your hours, services, calendar, logo and review link. Pro: your contact list and whether you already use GoHighLevel. Pro plus AI: your FAQs and prices, and view-only access to your ad accounts. View-only means I see results but can never change or spend anything.' },
  { ch: 'Help', steps: 2, bot: 'phone', html: () => `<div class="s-kick">Stuck?</div><h2 class="s-h">Message me. I’d rather you ask than guess.</h2>
    <div class="cards c2" style="max-width:58cqw">${f(1, '<span class="em">💬</span><b>WhatsApp</b>+63 969 617 1479 · fastest', 'card2 hot')}${f(2, '<span class="em">📎</span><b>Dashboard</b>Contact us, or Send files for anything I need', 'card2')}</div>`,
    notes: 'If you’re stuck, message me. WhatsApp is fastest. Or use Contact us and Send files in your dashboard.' },
  { ch: 'Help', title: true, html: () => `<div class="s-kick">Your next step</div><h2 class="s-h xl">Open your Setup checklist</h2><p class="s-sub">Tick off what you can today. I’ll take care of the rest.</p>${bot('celebrate', 'lg')}`,
    notes: 'Your next step: open your Setup checklist and tick off what you can today. Talk soon.' }
]},
{ id: 'auto', name: 'AI Ad Autopilot', bot: 'dash-chart', blurb: '6 slides · 3 phases', slides: [
  { ch: 'Intro', title: true, html: () => `<div class="s-kick">AI Ad Autopilot</div><h2 class="s-h xl">Your ads, watched every morning</h2><p class="s-sub">An AI that checks your Meta and Google ads daily, tells you what’s wrong, and fixes the safe stuff.</p>${bot('dash-stats', 'lg')}`,
    notes: 'This is the AI Ad Autopilot. Every morning it checks your Meta and Google ads, tells you in plain English what’s working and what’s wasting money, and with your OK, fixes the safe stuff.' },
  { ch: 'Problem', steps: 3, html: () => `<div class="s-kick">The problem</div><h2 class="s-h">Ads don’t break loudly. They leak quietly.</h2>
    <div class="lostlist">${['Spend with no leads for days', 'Cost per lead creeping up', 'Same ad shown until people ignore it'].map((t, k) => f(k + 1, `<i>!</i>${t}`)).join('')}</div>${bot('sleep2')}`,
    notes: 'Ads rarely break loudly. They leak quietly: an ad set spends for three days with no leads, your cost per lead creeps up, or the same ad runs until people tune it out. Most owners find out at the end of the month.' },
  { ch: 'The 3 phases', interactive: 'Click a phase', html: s => { const P = [
      ['Phase 1', 'Watch', 'Daily morning check, flags only'], ['Phase 2', 'Suggest', 'Fixes you approve in one tap'], ['Phase 3', 'Act', 'Safe changes on its own, within your limits']], k = s.tab || 0;
    const mock = [
      `<div class="mock"><h4>☀️ Morning check · Ainexbot Ads<small>7:00 am</small></h4><div class="ln"><i class="ok">✓</i>Leads yesterday: 9 at ${money(14)} each, on target</div><div class="ln"><i class="warn">!</i>“Summer promo”: cost per lead up 62% in 3 days</div><div class="ln"><i class="bad">✕</i>“Retarget 30d”: ${money(41)} spent, 0 leads since Monday</div></div>`,
      `<div class="mock"><h4>💬 WhatsApp from Ainexbot<small>7:02 am</small></h4><div class="ln" style="border:0">Pause “Retarget 30d”? It spent ${money(41)} with no leads. Move its budget to “Summer promo B”, your best ad this week.</div><div class="acts"><span>Yes, do it</span><span>Not now</span></div></div>`,
      `<div class="mock"><h4>🛡️ Autopilot limits<small>you set these</small></h4><div class="ln"><i class="ok">✓</i>Pause an ad with spend and no leads after 3 days</div><div class="ln"><i class="ok">✓</i>Move up to 20% of budget to the best ad</div><div class="ln"><i class="bad">✕</i>Never raise total spend or launch new ads</div><div class="ln"><i class="ok">✓</i>Every change logged in your weekly report</div></div>`][k];
    return `<div class="s-kick">Three phases</div><h2 class="s-h">Trust is earned one phase at a time</h2><div class="prail">${P.map((p, i) => `<button type="button" data-x="tab" data-i="${i}" class="${i === k ? 'on' : ''}"><em>${p[0]}</em><b>${p[1]}</b>${p[2]}</button>`).join('')}</div>${mock}${bot(['dash-chart', 'phone', 'thumbs'][k], 'sm')}`; },
    notes: 'It rolls out in three phases. Phase one, Watch: every morning you get a short check that flags problems, nothing changes. Phase two, Suggest: it proposes a fix and you approve it with one tap on WhatsApp. Phase three, Act: it makes small, safe changes on its own, inside limits you set, like pausing an ad that spent with no leads. It never raises your total spend.' },
  { ch: 'Setup', steps: 4, light: true, bot: 'tablet', html: () => `<div class="s-kick">What we need</div><h2 class="s-h">Set up in about a week</h2>
    <div class="tl" style="max-width:68cqw">${[['Ad access', 'View access to Meta and Google Ads'], ['Targets', 'Your goal cost per lead and budget'], ['Phase 1', 'Two weeks of morning checks'], ['Phase 2 → 3', 'Only when you’re happy with it']].map(([b, t], k) => f(k + 1, `<b>${b}</b><span>${t}</span>`, `t" data-n="${k + 1}`)).join('')}</div>`,
    notes: 'Setup takes about a week. You give us view access to your ad accounts and tell us your target cost per lead and budget. We run phase one for two weeks, and only move to suggestions and automatic changes when you’re happy.' },
  { ch: 'Setup', html: () => `<div class="s-kick">Pricing</div><h2 class="s-h">AI Ad Autopilot</h2><div class="plan"><ul class="feats"><li><span class="ck">✓</span>Daily morning check, Meta + Google</li><li><span class="ck">✓</span>One-tap fixes on WhatsApp</li><li><span class="ck">✓</span>Safe automatic changes, your limits</li><li><span class="ck">✓</span>Weekly report in plain English</li></ul>
    <div class="price"><div class="big">${money(499)}</div><div class="per">per month · ${money(1000)} one-time setup</div><div class="best"><b>Best for</b>Businesses spending ${money(1000)}+ a month on ads</div></div></div>`,
    notes: 'The Autopilot is 499 dollars a month with a one-time 1,000 dollar setup. It’s built for businesses spending at least a thousand dollars a month on ads, where one wasted week costs more than the service.' },
  { ch: 'Setup', title: true, html: () => `<div class="s-kick">Next step</div><h2 class="s-h xl">Book a free ad check</h2><p class="s-sub">I’ll look at your last 30 days and show you where the money leaks.</p>${bot('point2', 'lg')}`,
    notes: 'Book a free ad check. I’ll look at your last 30 days and show you exactly where the money is leaking, whether or not you go ahead.' }
]}
];

/* =========================================================
   PRESENT TAB
   ========================================================= */
const P = { d: store.get('deck', 0), i: store.get('slide', 0), step: 0, st: {}, notes: store.get('notes', true), spot: false, nw: null, t0: 0, timer: null, dir: 1 };
let ctx = null, root = null;
const deck = () => DECKS[P.d] || DECKS[0];
const slide = () => deck().slides[P.i] || deck().slides[0];
const sst = () => (P.st[P.d + ':' + P.i] = P.st[P.d + ':' + P.i] || {});

function present(r, c) {
  root = r; ctx = c; if (P.i >= deck().slides.length) P.i = 0;
  const chs = [...new Set(deck().slides.map(s => s.ch))];
  root.innerHTML = `<div class="as-head as-hide-rec"><div><h1>Present</h1><p class="sub">Interactive slides for your Loom videos. Click, tap or use the arrow keys; every slide builds step by step.</p></div>
    <div class="as-row"><select class="f" id="as-cur" aria-label="Currency">${Object.keys(A.CURS || { USD: 1 }).map(k => `<option ${A.cur && A.cur() === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <button class="btn" type="button" id="as-nw">Notes window</button><button class="btn blue" type="button" id="as-rec">● Recording mode</button></div></div>
   <div class="as-decks as-hide-rec">${DECKS.map((d, k) => `<button type="button" class="as-deck ${k === P.d ? 'on' : ''}" data-deck="${k}"><img src="${M(d.bot)}" alt=""><span><b>${d.name}</b><small>${d.blurb}</small></span></button>`).join('')}</div>
   <div class="as-chips as-hide-rec">${chs.map((c2, k) => `<button type="button" class="as-chip ${slide().ch === c2 ? 'on' : ''}" data-ch="${c2}"><i>${k + 1}</i>${c2}</button>`).join('')}</div>
   <div class="stage" id="stage" tabindex="0" aria-label="Slide"><div class="grid-bg"></div><div id="slide-host"></div><div class="spot" id="spot" hidden></div></div>
   <div class="as-prog"><i id="as-prog"></i></div>
   <div class="as-bar"><button class="btn" type="button" id="as-prev">← Back</button><button class="btn dark" type="button" id="as-next">Next →</button>
    <span class="mute" id="as-pos"></span><span class="mute" id="as-hint"></span><span class="sp"></span><span class="mute" id="as-time" title="Time since you started on this deck">0:00</span>
    <button class="btn ${P.notes ? 'on' : ''}" type="button" id="as-notes">Notes</button><button class="btn ${P.spot ? 'on' : ''}" type="button" id="as-spot">Pointer</button><button class="btn" type="button" id="as-fs">Full screen</button></div>
   <div class="as-kbd as-hide-rec" style="margin-top:8px"><kbd>→</kbd><kbd>Space</kbd> next · <kbd>←</kbd> back · <kbd>N</kbd> notes · <kbd>L</kbd> pointer · <kbd>F</kbd> full screen · <kbd>R</kbd> recording mode · <kbd>Esc</kbd> exit</div>
   <div id="as-notesbox"></div>`;
  drawSlide();
  if (!P.timer) P.timer = setInterval(tick, 1000);
}
function drawSlide() {
  const host = document.getElementById('slide-host'); if (!host) return;
  const s = slide(), st = sst(); st.step = P.step;
  const n = deck().slides.length;
  host.innerHTML = `<div class="slide ${s.light ? 'light' : ''} ${s.title ? 'title' : ''} ${P.dir < 0 ? 'back' : ''}">${s.html(st)}${s.bot && !/class="bot/.test(s.html(st)) ? bot(s.bot, 'sm') : ''}${foot(deck().name, P.i, n, s.light)}</div>`;
  showSteps(host);
  document.getElementById('as-pos').textContent = `Slide ${P.i + 1} of ${n}` + (s.steps ? ` · step ${Math.min(P.step, s.steps)}/${s.steps}` : '');
  document.getElementById('as-hint').textContent = s.interactive ? '· ' + s.interactive : '';
  document.getElementById('as-prog').style.width = ((P.i + (s.steps ? Math.min(P.step, s.steps) / (s.steps + 1) : 0)) / (n - 1 || 1) * 100) + '%';
  document.querySelectorAll('.as-chip').forEach(c => c.classList.toggle('on', c.dataset.ch === s.ch));
  const nb = document.getElementById('as-notesbox');
  nb.innerHTML = P.notes && s.notes ? `<div class="as-notes as-hide-rec"><b>What to say</b>${s.notes}</div>` : '';
  syncNotesWindow();
  store.set('deck', P.d); store.set('slide', P.i);
}
function showSteps(host) {
  host.querySelectorAll('[data-f]').forEach(el => { const k = +el.dataset.f; if (k <= P.step) el.classList.add('in'); });
  host.querySelectorAll('[data-count]').forEach(el => countUp(el, +el.dataset.count));
}
function countUp(el, to) {
  if (el.dataset.done) return; el.dataset.done = 1; const t0 = performance.now(), dur = 1400;
  const go = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(go); };
  requestAnimationFrame(go);
}
function next() {
  const s = slide();
  if (s.steps && P.step < s.steps) { P.step++; const host = document.getElementById('slide-host'); if (s.html.length) { drawSoft(); } else showSteps(host); updatePos(); return; }
  if (P.i < deck().slides.length - 1) { P.i++; P.step = 0; P.dir = 1; if (!P.t0) P.t0 = Date.now(); drawSlide(); }
  else ctx.toast('End of the deck');
}
function prev() {
  if (P.step > 0) { P.step--; drawSoft(); return; }
  if (P.i > 0) { P.i--; P.dir = -1; const s = slide(); P.step = s.steps || 0; drawSlide(); }
}
/* re-render without the slide-in animation (for steps and clicks inside a slide) */
function drawSoft() {
  const host = document.getElementById('slide-host'); if (!host) return;
  const s = slide(), st = sst(); st.step = P.step;
  if (s.html.length) {                                    // the slide depends on its state: redraw, keep shown fragments shown
    const tmp = document.createElement('div');
    tmp.innerHTML = `<div class="slide ${s.light ? 'light' : ''} ${s.title ? 'title' : ''}" style="animation:none">${s.html(st)}${s.bot && !/class="bot/.test(s.html(st)) ? bot(s.bot, 'sm') : ''}${foot(deck().name, P.i, deck().slides.length, s.light)}</div>`;
    tmp.querySelectorAll('[data-f]').forEach(el => { if (+el.dataset.f < P.step) el.classList.add('in'); });
    host.innerHTML = tmp.innerHTML;
    requestAnimationFrame(() => showSteps(host));
  } else {
    host.querySelectorAll('[data-f]').forEach(el => el.classList.toggle('in', +el.dataset.f <= P.step));
    showSteps(host);
  }
  updatePos(); syncNotesWindow();
}
function updatePos() {
  const s = slide(), n = deck().slides.length;
  document.getElementById('as-pos').textContent = `Slide ${P.i + 1} of ${n}` + (s.steps ? ` · step ${Math.min(P.step, s.steps)}/${s.steps}` : '');
  document.getElementById('as-prog').style.width = ((P.i + (s.steps ? Math.min(P.step, s.steps) / (s.steps + 1) : 0)) / (n - 1 || 1) * 100) + '%';
}
function tick() {
  const el = document.getElementById('as-time'); if (!el) { clearInterval(P.timer); P.timer = null; return; }
  if (!P.t0) return; const s = Math.floor((Date.now() - P.t0) / 1000); el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function syncNotesWindow() {
  const w = P.nw; if (!w || w.closed) return;
  const s = slide(), nx = deck().slides[P.i + 1];
  w.document.body.innerHTML = `<p style="color:#a16207;font:700 12px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;margin:0 0 6px">${deck().name} · slide ${P.i + 1} of ${deck().slides.length}${s.steps ? ` · step ${Math.min(P.step, s.steps)}/${s.steps}` : ''}</p>
    <p style="font:500 22px/1.55 Inter,system-ui,sans-serif;margin:0 0 22px">${s.notes || ''}</p>${nx ? `<p style="color:#71717a;font:14px/1.5 Inter,sans-serif;border-top:1px solid #e4e4e7;padding-top:12px"><b>Next:</b> ${nx.notes ? nx.notes.slice(0, 140) + '…' : ''}</p>` : '<p style="color:#16a34a;font:700 14px Inter">Last slide</p>'}`;
}
function openNotesWindow() {
  P.nw = window.open('', 'ainexbot-notes', 'width=620,height=520');
  if (!P.nw) { ctx.toast('Allow pop-ups to open the notes window'); return; }
  P.nw.document.title = 'Speaker notes · Ainexbot';
  P.nw.document.body.style.cssText = 'margin:0;padding:24px;background:#fffbea;color:#1c1917';
  syncNotesWindow(); ctx.toast('Notes window open. Keep it off the recorded screen.');
}
function toggleRec(on) {
  const b = document.body; b.classList.toggle('rec', on == null ? !b.classList.contains('rec') : on);
  if (b.classList.contains('rec')) ctx.toast('Recording mode. Press R or Esc to exit');
}
function fullscreen() {
  const st = document.getElementById('stage'); if (!st) return;
  if (document.fullscreenElement) document.exitFullscreen(); else if (st.requestFullscreen) st.requestFullscreen().catch(() => ctx.toast('Full screen isn’t allowed here'));
}

function presentClick(e) {
  const t = e.target;
  const dk = t.closest('[data-deck]'); if (dk) { P.d = +dk.dataset.deck; P.i = 0; P.step = 0; P.t0 = 0; present(root, ctx); return true; }
  const ch = t.closest('[data-ch]'); if (ch) { P.i = deck().slides.findIndex(s => s.ch === ch.dataset.ch); P.step = 0; P.dir = 1; drawSlide(); return true; }
  if (t.closest('#as-next')) { next(); return true; }
  if (t.closest('#as-prev')) { prev(); return true; }
  if (t.closest('#as-notes')) { P.notes = !P.notes; store.set('notes', P.notes); t.closest('button').classList.toggle('on', P.notes); document.getElementById('as-notesbox').innerHTML = P.notes && slide().notes ? `<div class="as-notes as-hide-rec"><b>What to say</b>${slide().notes}</div>` : ''; return true; }
  if (t.closest('#as-spot')) { setSpot(!P.spot); return true; }
  if (t.closest('#as-fs')) { fullscreen(); return true; }
  if (t.closest('#as-rec')) { toggleRec(); return true; }
  if (t.closest('#as-nw')) { openNotesWindow(); return true; }
  const x = t.closest('[data-x]');
  if (x && t.closest('#stage')) {
    const st = sst(), i = +x.dataset.i;
    if (x.dataset.x === 'stair') { st.sel = st.sel === i ? null : i; if ((slide().steps || 0) > P.step) P.step = slide().steps; }
    if (x.dataset.x === 'flip') { st.open = st.open || {}; st.open[i] = !st.open[i]; x.classList.toggle('open', st.open[i]); return true; }
    if (x.dataset.x === 'tick') { st.ticks = st.ticks || {}; st.ticks[i] = !st.ticks[i]; }
    if (x.dataset.x === 'tab') st.tab = i;
    drawSoft(); return true;
  }
  if (t.closest('#stage') && !t.closest('button,a,label,select')) { next(); return true; }
  return false;
}
function setSpot(on) {
  P.spot = on; const st = document.getElementById('stage'), sp = document.getElementById('spot');
  if (st) st.classList.toggle('spot-on', on); if (sp) sp.hidden = !on;
  const b = document.getElementById('as-spot'); if (b) b.classList.toggle('on', on);
}
function presentMove(e) {
  if (!P.spot) return; const st = e.target.closest && e.target.closest('#stage'); if (!st) return;
  const r = st.getBoundingClientRect(), sp = document.getElementById('spot');
  sp.style.left = (e.clientX - r.left) + 'px'; sp.style.top = (e.clientY - r.top) + 'px';
}
function presentKey(e) {
  const k = e.key;
  if (['ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'n' || k === 'N') document.getElementById('as-notes').click();
  else if (k === 'l' || k === 'L') setSpot(!P.spot);
  else if (k === 'f' || k === 'F') fullscreen();
  else if (k === 'r' || k === 'R') toggleRec();
  else if (k === 'Escape') toggleRec(false);
  else if (k === 'Home') { P.i = 0; P.step = 0; drawSlide(); }
}

/* =========================================================
   ONBOARDING TAB — the full process per plan
   ========================================================= */
const ITEMS = [   // mirrors ONB_ITEMS in Onboarding.gs
  ['hours', 1, 'You', 'Set your opening hours and services', 'Booking page → Edit settings', true],
  ['calendar', 1, 'You', 'Connect your calendar', 'Share Google Calendar, or we keep the bookings', true],
  ['brand', 1, 'You', 'Add your logo and brand colour', 'Booking page → Edit settings', true],
  ['review', 1, 'You', 'Add your Google review link', 'Google Business Profile → Ask for reviews', true],
  ['share', 1, 'You', 'Put the booking link on your website, Google profile and socials', 'Copy it from Booking page'],
  ['ghl_access', 2, 'You', 'Tell us if you already use GoHighLevel', 'If yes, invite shuakai15@gmail.com as admin'],
  ['contacts', 2, 'You', 'Send your contact list, logo and photos', 'Dashboard → Send files', true],
  ['ai_info', 3, 'You', 'Send FAQs, prices, service areas and lead rules', 'A Google Doc or voice notes is fine'],
  ['meta', 3, 'You', 'Give view access to your Meta ad account', 'Partner Business ID 1715065170003031', true],
  ['google_ads', 3, 'You', 'Give read-only Google Ads access (if they run them)', 'Admin → Access and security'],
  ['leadform', 1, 'Ainexbot', 'Connect their website enquiry form for instant replies'],
  ['ghl_setup', 2, 'Ainexbot', 'Set up GoHighLevel: pipeline and calendar'],
  ['phone', 2, 'Ainexbot', 'Phone number and SMS registration (A2P)'],
  ['automations', 2, 'Ainexbot', 'Turn on speed-to-lead, missed-call text back, review requests'],
  ['ai_build', 3, 'Ainexbot', 'Build and train their AI agent'],
  ['test', 1, 'Ainexbot', 'Test a booking, the reminders and the review email'],
  ['ai_test', 3, 'Ainexbot', 'Test the AI agent with them before it goes live'],
  ['training', 2, 'Ainexbot', 'Walk them through the GoHighLevel inbox and app'],
  ['reports', 3, 'Ainexbot', 'Switch on the weekly AI summary and ad report'],
  ['live', 1, 'Ainexbot', 'Go-live check and a quick welcome call']
].map(([id, lvl, owner, task, hint, auto]) => ({ id, lvl, owner, task, hint, auto }));
const BUILD = ['leadform', 'ghl_setup', 'phone', 'automations', 'ai_build'], LIVE = ['test', 'ai_test', 'training', 'reports', 'live'];

const OPLANS = [
  { n: 'Free', lvl: 0, live: '3 minutes', m: 0 }, { n: 'Lite', lvl: 1, live: 'Day 2', m: 29, s: 99 },
  { n: 'Pro', lvl: 2, live: 'Day 7', m: 79, s: 199 }, { n: 'Pro + AI', lvl: 3, live: 'Day 10', m: 397, s: 499 }
];
function phases(lvl) {
  const p = OPLANS[lvl];
  if (!lvl) return [
    { t: 'Sign up', when: 'Minute 0', bot: 'wave', say: 'They sign up free with Google or email. No card. I get a ping the moment it happens.',
      client: ['Clicks “Start free” on ainexbot.com', 'Signs in with Google or email'], you: ['Nothing. Watch them appear in Admin → Sign-ins'], auto: ['Account created in Supabase', 'Shows in Sign-ins with name, business and phone'], where: 'ainexbot.com → Start free' },
    { t: 'Booking wizard', when: 'Minutes 1–3', bot: 'calendar', say: 'Three quick questions: business, services and hours. Their booking page is live before the coffee’s done.',
      client: ['Answers business name, services and hours', 'Picks Google Calendar, or lets Ainexbot keep the bookings'], you: ['Optional: send a welcome WhatsApp'], auto: ['Booking page created in the Clients tab', 'Their own link: ainexbot.com/book.html?client=…'], where: 'Dashboard → Booking page' },
    { t: 'Share the link', when: 'Day 1', bot: 'megaphone', say: 'They paste the link on their website, Google profile and socials. Every booking gets a confirmation and a reminder the day before.',
      client: ['Copies the link to their site, Google profile and Instagram'], you: ['Check the first booking came through'], auto: ['Confirmation emails to both sides', 'Reminder the day before', 'Booking added to Bookings tab'], where: 'Dashboard → Booking page → Copy link', mail: ['Booking confirmed: Tue 10:00 am', 'You’re booked with Hana Sushi Bar. We’ll remind you the day before.'] },
    { t: 'Grow into a plan', when: 'When they’re busy', bot: 'growth', say: 'At 15 bookings a month, or when no-shows start to hurt, the dashboard nudges them to Lite. One click gets them an invoice.',
      client: ['Hits the 15-booking limit, or wants fewer no-shows', 'Clicks a plan in Plan & billing'], you: ['Follow up personally on WhatsApp'], auto: ['Upgrade prompt in the dashboard', 'Invoice created the moment they ask'], where: 'Dashboard → Plan & billing' }
  ];
  const mine = ITEMS.filter(i => i.lvl <= lvl);
  return [
    { t: 'Pick a plan', when: 'Day 0', bot: 'point', say: `They click ${p.n} in Plan & billing. The invoice is made instantly, in their currency, with Wise and the QR codes on it.`,
      client: ['Dashboard → Plan & billing → picks ' + p.n, lvl === 2 ? 'Ticks “host GoHighLevel for me” if they don’t have it' : 'Chooses their currency', 'Clicks “Get my invoice”'], you: ['Nothing. You get an email copy'],
      auto: [`Invoice INV-2026-#### for ${money(p.m)}/mo + ${money(p.s)} setup`, 'Emailed with the Wise button, Wisetag, GCash and BPI QR', 'Shows in Admin → Invoices as Waiting'], where: 'Dashboard → Plan & billing',
      mail: [`Your Ainexbot ${p.n} invoice`, `Total today ${money(p.m + p.s)}. Pay with Wise, or scan our GCash / BPI InstaPay QR. Send the screenshot on WhatsApp or email.`] },
    { t: 'Payment', when: 'Day 0–1', bot: 'thumbs', say: 'They pay, send the screenshot on WhatsApp, and I click Mark paid. That one click switches their plan on.',
      client: ['Pays with Wise, or scans GCash / BPI QR', 'Sends the screenshot on WhatsApp or email'], you: ['Check the money arrived', 'Admin → Invoices → Mark paid'],
      auto: ['Plan switched on in Supabase', 'Paid-until date set', 'Receipt email with a link to their Setup checklist', 'If unpaid after the due date: one reminder'], where: 'Admin → Invoices',
      mail: ['Payment received. Welcome to ' + p.n, 'Your plan is on. Open your Setup checklist to get started: it takes about 15 minutes.'] },
    { t: 'Kickoff', when: 'Day 1', bot: 'wave2', say: 'Their Setup checklist appears in the dashboard, and I get an “Onboarding started” email with my to-do list.',
      client: ['Opens Dashboard → Setup checklist', 'Watches the onboarding video'], you: ['Send a welcome WhatsApp', lvl >= 2 ? 'Book a 20-minute kickoff call' : 'Answer any questions'],
      auto: [`${mine.length} checklist rows created in the Onboarding tab`, 'Email to you: “Onboarding started”'], where: 'Dashboard → Setup checklist · Sheet → Onboarding' },
    { t: 'Their steps', when: 'Days 1–3', bot: 'tablet', say: 'About 15 minutes of their time. Some steps tick themselves the moment the data shows up, like their logo or review link.',
      items: mine.filter(i => i.owner === 'You'), client: ['Works through their checklist'], you: ['Nudge on WhatsApp if nothing moves in 2 days'], auto: ['Auto-ticks when the data is there', 'Email to you when they finish their part'], where: 'Dashboard → Setup checklist' },
    { t: 'Build', when: lvl === 1 ? 'Day 1–2' : lvl === 2 ? 'Days 2–6' : 'Days 2–8', bot: 'dash-overview', say: lvl === 3 ? 'Now it’s my turn: GoHighLevel, the phone number, automations, and training their AI agent on their FAQs.' : lvl === 2 ? 'My turn: GoHighLevel, the phone number and A2P, and the three automations.' : 'My turn: I connect their enquiry form so every lead gets an instant reply.',
      items: mine.filter(i => BUILD.includes(i.id)), client: ['Nothing, just watch the progress'], you: ['Tick each step in the Onboarding sheet as you finish'], auto: ['Their checklist updates live as you tick'], where: 'Sheet → Onboarding → done column' },
    { t: 'Test & go live', when: p.live, bot: 'celebrate', say: `We test everything together and go live on ${p.live.toLowerCase()}. ${lvl === 3 ? 'The AI agent only goes live after they’ve chatted with it.' : 'Then a quick welcome call.'}`,
      items: mine.filter(i => LIVE.includes(i.id)), client: ['Makes a test booking', lvl === 3 ? 'Chats with their AI agent' : 'Checks the emails look right'], you: ['Run the go-live check', 'Welcome call'], auto: ['Checklist shows 100%', 'Client health in Overview turns green'], where: 'Admin → Overview → Client health' },
    { t: 'Every week after', when: 'Ongoing', bot: 'dash-chart', say: `Every Monday they get a report${lvl === 3 ? ', with their Meta ad results in plain English' : ''}. Renewal invoices go out three days before the month ends. I just click Mark paid.`,
      client: ['Reads the Monday report', lvl >= 2 ? 'Requests their monthly website change' : 'Requests builds when needed'], you: ['Mark renewal invoices paid', lvl === 3 ? '2 hours of changes a month + priority WhatsApp' : 'Answer requests'],
      auto: ['Weekly report every Monday', lvl === 3 ? 'Meta ad report every Monday 9 am' : 'Review requests after each job', 'Renewal invoice 3 days before the period ends', 'One reminder if a renewal is overdue'], where: 'Email · Admin → Invoices' }
  ];
}
const O = { lvl: store.get('obLvl', 2), ph: 0, play: false, timer: null, ticks: store.get('obTicks', {}), typing: null };
function onboarding(r, c) {
  root = r; ctx = c;
  const PH = phases(O.lvl); if (O.ph >= PH.length) O.ph = 0;
  const p = OPLANS[O.lvl], ph = PH[O.ph];
  const all = ITEMS.filter(i => i.lvl <= O.lvl && O.lvl), done = all.filter(i => O.ticks[O.lvl + ':' + i.id]).length;
  const C = 2 * Math.PI * 26, key = O.lvl + '-' + O.ph, anim = O.last !== key; O.last = key;
  const B = c.biz(), clients = B.data && (B.data.clients || []).filter(x => x.onboarding);
  if (!B.data && !B.loading && !B.err) c.loadBiz();
  root.innerHTML = `<div class="as-head as-hide-rec"><div><h1>Onboarding</h1><p class="sub">The whole journey for each plan: what the client does, what you do, and what runs on its own. Press Play to walk through it on camera.</p></div>
    <div class="as-row"><button class="btn" type="button" id="ob-reset">Reset ticks</button><button class="btn blue" type="button" id="as-rec">● Recording mode</button></div></div>
   <div class="ob-plans">${OPLANS.map((x, k) => `<button type="button" data-lvl="${k}" class="${k === O.lvl ? 'on' : ''}">${x.n}<small>${x.m ? money(x.m) + '/mo · live ' + x.live.toLowerCase() : 'Free · live in 3 minutes'}</small></button>`).join('')}</div>
   <div class="ob-hero"><div class="ob-top"><div class="bot2"><img src="${M(ph.bot)}" alt=""></div><div class="ob-bubble" id="ob-say"></div>
     <div class="meta"><b>${p.live}</b><small>${O.lvl ? 'to go live' : 'to a live booking page'}</small><div style="margin-top:8px"><button class="btn" type="button" id="ob-play">${O.play ? '❚❚ Pause' : '▶ Play'}</button></div></div></div>
    <div class="ob-rail"><span class="fill" style="width:calc(${PH.length > 1 ? O.ph / (PH.length - 1) : 0} * (100% - 48px))"></span>${PH.map((x, k) => `<button type="button" class="ob-ph ${k < O.ph ? 'done' : ''} ${k === O.ph ? 'on' : ''}" data-ph="${k}"><span class="n">${k < O.ph ? '✓' : k + 1}</span><span><b>${x.t}</b><small>${x.when}</small></span></button>`).join('')}</div></div>
   <div class="ob-grid"><div class="card ob-card ${anim ? 'anim' : ''}"><span class="when">${ph.when}</span><h2>${O.ph + 1}. ${ph.t}</h2>
      <div class="ob-who"><section class="h-client"><h3><i>👤</i>The client</h3><ul>${ph.client.map(x => `<li>${x}</li>`).join('')}</ul></section>
       <section class="h-you"><h3><i>⭐</i>You</h3><ul>${ph.you.map(x => `<li>${x}</li>`).join('')}</ul></section>
       <section class="h-auto"><h3><i>⚡</i>Runs on its own</h3><ul>${ph.auto.map(x => `<li>${x}</li>`).join('')}</ul></section></div>
      <p class="ob-where">Where: <code>${ph.where}</code></p>
      ${ph.mail ? `<div class="ob-mail"><div class="mh">Email preview · <b>${ph.mail[0]}</b></div><div class="mb">${ph.mail[1]}</div></div>` : ''}</div>
    <div class="card ob-card ${anim ? 'anim' : ''}">${O.lvl ? `<div class="ob-ring"><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="26"/><circle class="fg" cx="32" cy="32" r="26" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - done / Math.max(1, all.length))}"/></svg><div><b>${done}/${all.length}</b><div class="mute">${p.n} checklist (demo ticks, for your video)</div></div></div>` : `<h2>No checklist on Free</h2><p class="mute">Free clients set themselves up in the booking wizard. The checklist starts when they pay for Lite, Pro or Pro + AI.</p>`}
      ${ph.items && ph.items.length ? `<h3 style="margin:14px 0 0;font-size:14px">Checklist steps in this phase</h3><div class="ob-items">${ph.items.map(i => obItem(i)).join('')}</div>`
        : O.lvl ? `<p class="mute" style="margin-top:14px">No checklist steps in this phase. Click <b>Their steps</b>, <b>Build</b> or <b>Test &amp; go live</b> to tick them.</p>` : ''}
      ${clientsBox(clients, B)}</div></div>`;
  typeSay(ph.say);
}
function obItem(i) {
  const on = O.ticks[O.lvl + ':' + i.id];
  return `<div class="ob-item ${on ? 'done' : ''}" data-tick="${i.id}" role="checkbox" aria-checked="${!!on}" tabindex="0"><span class="box">${on ? '✓' : ''}</span><span><b>${i.task}</b>${i.hint || i.auto ? `<small>${i.hint || ''}${i.auto ? ' · <span class="tag auto">ticks itself</span>' : ''}</small>` : ''}</span><span class="tag ${i.owner === 'You' ? 'you' : 'us'}">${i.owner === 'You' ? 'Client' : 'You'}</span></div>`;
}
function clientsBox(list, B) {
  if (B.err) return '';
  if (!B.data) return '<div class="ob-live"><p class="mute">Loading clients in onboarding…</p></div>';
  return `<div class="ob-live"><h3 style="margin:18px 0 4px;font-size:14px">Clients onboarding now ${ctx.sample ? '<span class="mute">(sample)</span>' : ''}</h3>${list && list.length ? list.map(c => `<div class="row"><span><b>${ctx.esc(c.business || c.email)}</b><br><small class="mute">${ctx.esc(c.plan || '')}</small></span><span><span class="pbar big"><i style="width:${Math.round(c.onboarding.done / Math.max(1, c.onboarding.total) * 100)}%"></i></span></span><small class="mute">${c.onboarding.done}/${c.onboarding.total} steps${c.onboarding.done >= c.onboarding.total ? ' · ready to go live' : ''}</small></div>`).join('') : '<p class="mute">Nobody is onboarding right now.</p>'}</div>`;
}
function typeSay(text) {
  const el = document.getElementById('ob-say'); if (!el) return;
  clearInterval(O.typing); let n = 0;
  O.typing = setInterval(() => { n += 2; el.innerHTML = ctx.esc(text.slice(0, n)) + (n < text.length ? '<span class="cur"></span>' : ''); if (n >= text.length) clearInterval(O.typing); }, 22);
}
function obGo(k) { const n = phases(O.lvl).length; O.ph = Math.max(0, Math.min(n - 1, k)); onboarding(root, ctx); }
function obPlay(on) {
  O.play = on == null ? !O.play : on; clearInterval(O.timer);
  if (O.play) { if (O.ph >= phases(O.lvl).length - 1) O.ph = -1; const step = () => { if (O.ph >= phases(O.lvl).length - 1) { obPlay(false); return; } obGo(O.ph + 1); }; step(); O.timer = setInterval(step, 7000); }
  else onboarding(root, ctx);
}
function onbClick(e) {
  const t = e.target;
  const l = t.closest('[data-lvl]'); if (l) { O.lvl = +l.dataset.lvl; O.ph = 0; store.set('obLvl', O.lvl); obPlay(false); return true; }
  const ph = t.closest('[data-ph]'); if (ph) { if (O.play) { O.play = false; clearInterval(O.timer); } obGo(+ph.dataset.ph); return true; }
  const tk = t.closest('[data-tick]'); if (tk) { const k = O.lvl + ':' + tk.dataset.tick; O.ticks[k] = !O.ticks[k]; store.set('obTicks', O.ticks); const say = document.getElementById('ob-say').innerHTML; onboarding(root, ctx); clearInterval(O.typing); document.getElementById('ob-say').innerHTML = say; return true; }
  if (t.closest('#ob-play')) { obPlay(); return true; }
  if (t.closest('#ob-reset')) { Object.keys(O.ticks).forEach(k => { if (k.startsWith(O.lvl + ':')) delete O.ticks[k]; }); store.set('obTicks', O.ticks); onboarding(root, ctx); return true; }
  if (t.closest('#as-rec')) { toggleRec(); return true; }
  return false;
}
function onbKey(e) {
  const k = e.key;
  if (k === 'ArrowRight') { e.preventDefault(); obGo(O.ph + 1); }
  else if (k === 'ArrowLeft') { e.preventDefault(); obGo(O.ph - 1); }
  else if (k === ' ') { e.preventDefault(); obPlay(); }
  else if (k === 'r' || k === 'R') toggleRec();
  else if (k === 'Escape') toggleRec(false);
  else if (/^[1-4]$/.test(k) && e.altKey) { O.lvl = +k - 1; O.ph = 0; store.set('obLvl', O.lvl); onboarding(root, ctx); }
}


/* =========================================================
   CHATBOTS TAB: who can use the Bot Studio, and Meta connections
   ========================================================= */
const BOTS = { list: null, err: '', loading: false };
const SAMPLE_BOTS = () => ({ bots: [
  { client_id: 'mk-sushi', business: 'MK Sushi Bar', email: 'kim@mksushi.ph', plan: 'Ainexbot Pro + AI', allowed: 'auto', access: true, name: 'Miko', level: 100, page_id: '104928374651234', ig_id: '17841400000000001', on: true, chats: 38, cost: 0.42 },
  { client_id: 'coolbreeze', business: 'Coolbreeze Aircon', email: 'dean@coolbreeze.au', plan: 'Ainexbot Pro', allowed: 'auto', access: true, name: 'Breezy', level: 50, page_id: '', ig_id: '', on: false, chats: 0, cost: 0 },
  { client_id: 'hana', business: 'Hana Salon', email: 'hana@salon.ph', plan: 'Ainexbot Lite', allowed: 'on', access: true, name: '', level: 0, page_id: '', ig_id: '', on: false, chats: 0, cost: 0 },
  { client_id: 'bright', business: 'Bright Smiles Dental', email: 'ops@brightsmiles.com', plan: 'Ainexbot Free', allowed: 'auto', access: false, name: '', level: 0, page_id: '', ig_id: '', on: false, chats: 0, cost: 0 }] });
async function botsLoad() {
  if (BOTS.loading) return; BOTS.loading = true; BOTS.err = '';
  try { BOTS.list = (ctx.sample ? SAMPLE_BOTS() : await ctx.lite('adminBots')).bots; } catch (e) { BOTS.err = e.message; }
  BOTS.loading = false; bots(root, ctx);
}
function bots(r, c) {
  root = r; ctx = c;
  if (!BOTS.list && !BOTS.err && !BOTS.loading) botsLoad();
  const L = BOTS.list || [], live = L.filter(b => b.on).length, open = L.filter(b => b.access).length, cost = L.reduce((a, b) => a + (+b.cost || 0), 0);
  root.innerHTML = `<h1>Chatbots</h1><p class="sub">Who can open the Bot Studio, and which Facebook Pages and Instagram accounts are connected. <b>Auto</b> opens it for Pro and Pro + AI as soon as they pay. <b>On</b> or <b>Off</b> overrides the plan.</p>
    ${c.sample ? '<div class="note"><b>Sample data.</b> On ainexbot.com you’ll see your real clients.</div>' : ''}
    ${BOTS.err ? `<div class="card gate"><h2>Couldn’t load chatbots</h2><p class="mute">${c.esc(BOTS.err)}</p><button class="btn" type="button" id="bots-retry">Try again</button></div>` : ''}
    ${!BOTS.list && !BOTS.err ? '<div class="card" style="padding:20px">Loading chatbots…</div>' : ''}
    ${BOTS.list ? `<div class="kpis"><div class="card kpi"><small>Studio open</small><b>${open}</b><span>clients can teach a bot</span></div><div class="card kpi"><small>Live bots</small><b>${live}</b><span>answering on Meta</span></div><div class="card kpi"><small>Chats (30 days)</small><b>${L.reduce((a, b) => a + (+b.chats || 0), 0)}</b><span>all clients</span></div><div class="card kpi"><small>Claude cost (30 days)</small><b>$${cost.toFixed(2)}</b><span>estimate</span></div></div>
    <div class="card"><div class="tools"><h2>Clients <span class="mute" style="font-weight:500">(${L.length})</span></h2><a class="btn" href="bot.html?demo=1" target="_blank" rel="noopener">Preview the Bot Studio ↗</a></div>
    <div class="tablewrap"><table><thead><tr><th>Client</th><th>Plan</th><th>Studio</th><th>Bot</th><th>Facebook Page ID</th><th>Instagram ID</th><th>Live</th><th>Chats</th><th></th></tr></thead><tbody>
    ${L.length ? L.map(b => `<tr data-bot="${c.esc(b.client_id)}"><td><div class="client"><span><b>${c.esc(b.business || '—')}</b><small>${c.esc(b.email)}</small></span></div></td>
      <td>${c.esc(String(b.plan).replace(/^Ainexbot /, ''))}</td>
      <td><select class="f" data-f="allowed" aria-label="Studio access">${[['auto', 'Auto (plan)'], ['on', 'On'], ['off', 'Off']].map(([v, n]) => `<option value="${v}" ${b.allowed === v ? 'selected' : ''}>${n}</option>`).join('')}</select><br><span class="badge ${b.access ? 'b-ok' : 'b-g'}" style="margin-top:4px">${b.access ? 'Open' : 'Locked'}</span></td>
      <td style="min-width:130px"><div>${b.name ? `<b>${c.esc(b.name)}</b>` : '<span class="mute">Not named</span>'}</div><div class="pbar" style="display:block;width:110px;margin:5px 0 2px" title="Training ${b.level}%"><i style="width:${b.level}%"></i></div><small class="mute">${b.level}% trained</small></td>
      <td><input class="f" data-f="page_id" value="${c.esc(b.page_id)}" placeholder="e.g. 1049283746…" inputmode="numeric" style="width:150px"></td>
      <td><input class="f" data-f="ig_id" value="${c.esc(b.ig_id)}" placeholder="e.g. 178414…" inputmode="numeric" style="width:150px"></td>
      <td><label style="display:flex;align-items:center;gap:6px;white-space:nowrap"><input type="checkbox" data-f="on" ${b.on ? 'checked' : ''} onchange="this.nextElementSibling.textContent=this.checked?'On':'Off'"> <span>${b.on ? 'On' : 'Off'}</span></label></td>
      <td>${b.chats || 0}<br><small class="mute">$${(+b.cost || 0).toFixed(2)}</small></td>
      <td><button class="btn blue" type="button" data-botsave="${c.esc(b.client_id)}">Save</button></td></tr>`).join('') : '<tr><td colspan="9" class="empty">No clients yet.</td></tr>'}
    </tbody></table></div></div>
    <div class="card" style="padding:18px 20px;margin-top:16px"><h2 style="margin-top:0">Connecting a client’s Page</h2><ol style="margin:0;padding-left:20px;line-height:1.8">
      <li>The client adds your Business ID <code>1715065170003031</code> as a <b>Partner</b> with access to their Page and Instagram, and turns on <b>Allow access to messages</b> in Instagram.</li>
      <li>In your Meta app, generate their Page token and add it in Apps Script → Script properties as <code>PAGE_TOKEN_&lt;Page ID&gt;</code>.</li>
      <li>Paste the Page ID and Instagram ID here, tick <b>Live</b>, and click <b>Save</b>. They see “Live” in their Bot Studio.</li></ol></div>` : ''}`;
}
async function botSave(btn) {
  const tr = btn.closest('tr'), id = btn.dataset.botsave, v = k => tr.querySelector(`[data-f="${k}"]`);
  const d = { client_id: id, allowed: v('allowed').value, page_id: v('page_id').value.trim(), ig_id: v('ig_id').value.trim(), on: v('on').checked };
  if ((d.page_id && !/^\d{5,25}$/.test(d.page_id)) || (d.ig_id && !/^\d{5,25}$/.test(d.ig_id))) { ctx.toast('Page and Instagram IDs are numbers only'); return; }
  if (d.on && !d.page_id && !d.ig_id) { ctx.toast('Add a Page or Instagram ID before switching it on'); return; }
  btn.disabled = true;
  try {
    if (ctx.sample) { const b = BOTS.list.find(x => x.client_id === id); Object.assign(b, d, { access: d.allowed === 'on' || (d.allowed === 'auto' && /\bpro\b/i.test(b.plan)) }); ctx.toast('Saved (sample only)'); }
    else { BOTS.list = (await ctx.lite('adminBotSet', d)).bots; ctx.toast('Saved'); }
    bots(root, ctx);
  } catch (e) { ctx.toast(e.message); btn.disabled = false; }
}

/* ---------- wiring (admin.html calls these) ---------- */
function stop() { clearInterval(O.timer); O.play = false; clearInterval(O.typing); document.body.classList.remove('rec'); }
window.AdminStudio = {
  present, onboarding, stop, bots, reloadBots() { BOTS.list = null; BOTS.err = ''; bots(root, ctx); },
  click(tab, e) {
    if (tab === 'bots') { const b = e.target.closest('[data-botsave]'); if (b) { botSave(b); return true; } if (e.target.closest('#bots-retry')) { BOTS.err = ''; botsLoad(); return true; } return false; }
    return tab === 'present' ? presentClick(e) : tab === 'onboarding' ? onbClick(e) : false; },
  key(tab, e) {
    if (e.target.closest && e.target.closest('input,select,textarea')) return;
    if (e.metaKey || e.ctrlKey) return;
    if (tab === 'present') presentKey(e); else if (tab === 'onboarding') onbKey(e);
  },
  move(tab, e) { if (tab === 'present') presentMove(e); },
  change(tab, e) { if (e.target.id === 'as-cur' && A.setCur) { A.setCur(e.target.value); drawSoft(); return true; } return false; }
};
})();
