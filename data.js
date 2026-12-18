/* =========================================================
   Ainexbot — data.js
   Shared content used by the homepage, the work page and the app.
   - PLANS : package names, prices and features
   - CASES : case studies. Images live in assets/work/ — copy them
             from your ainexdev.com folders using the same file names.
             A missing image simply hides itself.
   ========================================================= */
(() => {
const site = window.AINEX.contact.site;
/* ---------- currency: prices are stored and shown in USD; visitors can switch to their own currency ----------
   Rates are
   fetched once a day from a free rates feed; if that fails, the fixed rates below are used.
   Converted prices are rounded to friendly numbers (A$122 → A$119, ₱1,682 → ₱1,700). */
window.AINEX.CURS = {
  USD: { sym: '$',   name: 'US dollars',          rate: 1 },
  AUD: { sym: 'A$',  name: 'Australian dollars',  rate: 1.52, tz: /^Australia\// },
  PHP: { sym: '₱',   name: 'Philippine pesos',    rate: 58,   tz: /^Asia\/Manila$/ },
  NZD: { sym: 'NZ$', name: 'New Zealand dollars', rate: 1.72, tz: /^(Pacific\/(Auckland|Chatham)|NZ)$/ },
  GBP: { sym: '£',   name: 'British pounds',      rate: 0.75, tz: /^Europe\/(London|Belfast|Guernsey|Isle_of_Man|Jersey)$/ },
  EUR: { sym: '€',   name: 'Euros',               rate: 0.86, tz: /^Europe\/(Dublin|Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Athens|Helsinki|Luxembourg|Malta|Monaco|Bratislava|Ljubljana|Tallinn|Riga|Vilnius|Zagreb|Nicosia)$|^Atlantic\/(Canary|Madeira)$/ },
  CAD: { sym: 'C$',  name: 'Canadian dollars',    rate: 1.38, tz: /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay|Swift_Current|Dawson_Creek)$/ }
};
(() => {   // today's rates, cached for 24 hours on this device
  const K = 'ainexbot.rates', C = window.AINEX.CURS;
  const use = r => Object.keys(C).forEach(k => { if (k !== 'USD' && r && +r[k] > 0) C[k].rate = +r[k]; });
  let cached = null; try { cached = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (cached && cached.rates) use(cached.rates);
  if (!cached || Date.now() - cached.t > 864e5) {
    fetch('https://open.er-api.com/v6/latest/USD').then(r => r.json()).then(j => {
      if (!j || !j.rates) return;
      const pick = {}; Object.keys(C).forEach(k => { pick[k] = j.rates[k]; });
      try { localStorage.setItem(K, JSON.stringify({ t: Date.now(), rates: pick })); } catch (e) {}
      if (!cached) { use(pick); if (window.AINEX.onRates) window.AINEX.onRates(); }   // first visit: redraw with today's rate
    }).catch(() => {});
  }
})();
window.AINEX.cur = () => {
  const C = window.AINEX.CURS;
  try { const c = localStorage.getItem('ainexbot.cur'); if (C[c]) return c; } catch (e) {}
  return 'USD';   // US dollars by default; visitors can switch on the pricing page
};
/* the visitor's likely home currency (from the time zone), used to suggest a switch and to put the PH QR codes first */
window.AINEX.homeCur = () => {
  const C = window.AINEX.CURS;
  try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; for (const k in C) if (C[k].tz && C[k].tz.test(tz)) return k; } catch (e) {}
  return 'USD';
};
window.AINEX.inPH = () => window.AINEX.homeCur() === 'PHP' || window.AINEX.cur() === 'PHP';
window.AINEX.setCur = c => { try { localStorage.setItem('ainexbot.cur', c); } catch (e) {} };
window.AINEX.money = usd => {
  usd = +usd || 0;
  const code = window.AINEX.cur(), c = window.AINEX.CURS[code] || window.AINEX.CURS.USD;
  if (code === 'USD') return '$' + Math.round(usd).toLocaleString('en-US');
  const v = usd * c.rate;
  const n = v === 0 ? 0 : v < 20 ? Math.round(v) : v < 1000 ? Math.round(v / 10) * 10 - 1 : v < 20000 ? Math.round(v / 50) * 50 : Math.round(v / 500) * 500;
  return c.sym + n.toLocaleString('en-US');
};

/* Ainexbot Lite web app: the dashboard's booking page, requests and files talk to it (public URL, no secret) */
window.AINEX.LITE_API = 'https://script.google.com/macros/s/AKfycbyVeRQPA_er2ATa6HB_AbSaCmZrlFsldA7af5aoPXon2rFDkscyGbADUPJONwao7-Q/exec';

window.AINEX.PLANS = [
  { id: 'free', name: 'Ainexbot Free', monthly: 0, setup: 0, unit: 'free forever · no card needed', blurb: 'Your own booking page, free forever',
    feats: ['Your own online booking page, live in 3 minutes', 'Checks your Google Calendar, or we keep the bookings for you', 'Confirmation emails to you and your customer, and a reminder the day before', 'Up to 15 bookings a month', 'Your dashboard: bookings, requests, files and project tracker', 'Small “Booked with Ainexbot” badge'],
    cta: 'Get my free booking page' },
  { id: 'lite', name: 'Ainexbot Lite', monthly: 29, setup: 99, blurb: 'Bookings, emails and an AI chatbot',
    feats: ['Everything in Free, with unlimited bookings and no badge', 'AI chatbot for your Facebook Page and Instagram: answers prices and FAQs 24/7 in Taglish or English, and saves leads (up to 500 chats a month)', 'One inbox for Messenger, Instagram and WhatsApp (WhatsApp coming soon)', 'Reminders a day and an hour before, so fewer no-shows', 'An instant email reply to every website enquiry, with your booking link', 'Google review requests and a weekly report', 'We set it up with you · runs on Google, no CRM to pay for · cancel any time'],
    cta: 'Start Lite' },
  { id: 'pro', name: 'Ainexbot Pro', monthly: 79, setup: 199, blurb: 'Your follow-up on autopilot', hot: true,
    note: m => `Already on GoHighLevel? ${m(79)}/mo. We host it for you: ${m(129)}/mo.`,
    feats: ['Everything in Lite, run in GoHighLevel', 'Your AI chatbot also books appointments, with unlimited chats', 'SMS and missed-call text back on your business number (needs GoHighLevel)', 'Your leads, pipeline, inbox and online booking in one place', 'Speed-to-lead and Google review automations, set up and kept running', 'Weekly report, website uptime checks + 1 small change a month', 'Cancel any time'],
    proof: 'North City Roofing: 48 leads and 22 booked appointments in 30 days.', proofCase: 'ncr', cta: 'Start Pro' },
  { id: 'ai', name: 'Ainexbot Pro + AI', monthly: 397, setup: 499, blurb: 'An AI that follows up for you', hook: true,
    note: m => `Launch offer: the first 5 clients pay ${m(297)}/mo for their first 6 months.`,
    feats: ['Everything in Pro', 'One inbox for Messenger, Instagram, WhatsApp and SMS, all answered by your AI', 'An AI agent by SMS or chat that books calls or collects the job details', 'AI weekly summary with your to-do list', 'Google and Meta ad results in plain English', '2 hours of changes a month', 'Priority WhatsApp support', 'Cancel any time'],
    proof: 'Shefer Air: every lead handed to the technician with the job details collected.', proofCase: 'shefer', cta: 'Start Pro + AI' }
];
/* premium, all-in: ads + creatives + every system. Sold on a call, not self-serve. */
window.AINEX.ELITE = { id: 'elite', name: 'Ainexbot Elite', monthly: 1499, setup: 999, blurb: 'Ads, creatives and every system, done for you',
  feats: ['Everything in Pro + AI', 'Meta and Google ads run for you (up to $5,000 a month in ad spend)', '8 ad images and 4 short videos a month, with copy and A/B tests', 'A premium or 3D website or funnel, plus landing pages', 'AI chatbot on Messenger, Instagram and WhatsApp in one inbox, plus SMS and missed-call text back', 'AI agent, automations and GoHighLevel CRM', 'Weekly AI report and a monthly strategy call', 'Priority WhatsApp support, same-day replies'],
  note: '3-month minimum. Ad spend is separate: you pay Meta and Google directly.', cta: 'Book a strategy call' };

/* price line for a plan, in the visitor's currency */
window.AINEX.planPrice = p => p.monthly ? window.AINEX.money(p.monthly) : 'Free';
window.AINEX.planUnit = p => p.monthly ? `per month · ${window.AINEX.money(p.setup)} one-time setup` : p.unit;

/* done-for-you monthly services (on the client's own tools) */
window.AINEX.RETAINERS = [
  { id: 'care', name: 'Care', price: 149, blurb: 'We run your platforms', proof: 'Regas Media: pipeline fixes and sending domains across 17 sub-accounts.',
    feats: ['GoHighLevel, Zapier, Make and n8n managed', 'Up to 5 hours of fixes and changes', 'Broken automations fixed within 48 hours', 'Monthly report'] },
  { id: 'growth', name: 'Growth', price: 349, blurb: 'Care, plus SEO and ads', hot: true, proof: 'North City Roofing: from 0 to 5,620 Google impressions in three months.',
    feats: ['Everything in Care, up to 12 hours', 'Local SEO: Google Business Profile, on-page, 2 posts a month', 'Google or Meta ads managed (ad spend paid by you)', 'Monthly strategy call'] },
  { id: 'partner', name: 'Partner', price: 0, blurb: 'Agencies and white-label',
    feats: ['Dedicated monthly hours', 'White-label builds for your clients', 'Snapshots, funnels and AI agents', 'A direct line to Joshua'] }
];

/* one-time builds. usd = starting price, all negotiable. mo = optional monthly. */
window.AINEX.PROJECTS = [
  { id: 'landing', name: 'Landing page or funnel', usd: 250, from: false, time: '5–7 days', img: 'announce',
    feats: ['One page built to convert', 'Quote form, then booking', 'Connected to your CRM', 'Pixel and tracking set up'] },
  { id: 'site', name: 'Business website', usd: 600, from: true, time: '2–3 weeks', img: 'point',
    feats: ['Up to 6 custom-coded pages', 'Fast, mobile-first and SEO-ready', 'Forms that go straight to your CRM', 'Free hosting setup'] },
  { id: 'site3d', name: 'Premium 3D website', usd: 1500, from: true, time: '3–5 weeks', img: 'growth', hot: true,
    feats: ['Scroll stories and 3D product stages', 'Interactive tools: quizzes, dials, estimators', 'Desktop and phone, both polished', 'Like MK Sushi Bar and Coastal Air'] },
  { id: 'auto', name: 'Automation system', usd: 350, from: true, time: '1–2 weeks', img: 'calendar',
    feats: ['Speed-to-lead replies and missed-call text back', 'Reminders, review requests and nurture', 'Pipeline and tags set up properly', 'GHL, Zapier, Make or n8n'] },
  { id: 'agent', name: 'AI booking agent', usd: 500, mo: 79, from: false, time: '1–2 weeks', img: 'phone',
    feats: ['SMS or chat agent that books in the conversation', 'Trained on your services and FAQs', 'Hands off to a person when needed', 'Monthly tuning included'] },
  { id: 'dash', name: 'Project dashboard', usd: 900, from: true, time: '2–4 weeks', img: 'tablet',
    feats: ['Your jobs, team and numbers on one screen', 'Owner and team views', 'Live sync with your CRM', 'Exports and reports'] },
  { id: 'app', name: 'Custom installable app', usd: 1500, from: true, time: '4–8 weeks', img: 'thumbs2',
    feats: ['Installs from the browser, no app store', 'Your logo, colours and icon', 'Built around how your team works', 'Works on iPhone, Android and desktop'] },
  { id: 'autopilot', name: 'AI Ad Autopilot', usd: 1000, mo: 499, from: false, time: '2–4 weeks', img: 'megaphone2',
    feats: ['Up to 5 ad accounts, then $79/mo per extra account', 'Every ad account checked every morning', 'Creative briefs and new ads, built paused', 'Nothing spends without your approval', 'Judged on booked jobs, not cheap leads'] }
];
window.AINEX.EXTRA = { hour: 20, seo: 199, ads: 249 };

/* video: 'assets/videos/name.mp4' can be added to any case */
window.AINEX.CASES = [
  { id: 'shefer', title: 'Shefer Air: a details-first quote funnel', kicker: 'Case study · Dec 2026', isNew: true,
    client: 'Shefer Air, air conditioning on the Gold Coast and in Northern NSW', stack: 'GoHighLevel · Appointwise V2 · custom code pages',
    problem: 'The funnel pushed every lead from the quiz straight into booking a call, the team alerts said “call them ASAP”, and the AI follow-up agent was built to chase a booking. The team wanted the job details first.',
    did: ['Postcode gate and a short quiz (system, property, timeframe, postcode) that posts to a GHL webhook and creates the contact.', 'The calendar step replaced with a confirmation page: our tech will be in touch to finalise your quote. Duplicate tracking event removed.', 'Lead SMS rewritten from “call them ASAP” to a clean summary with the name and phone number.', 'The Appointwise agent rebuilt: a Collect Details step replaces Book Call, the booking tool is off, every branch is rewritten, and the platform conflict check passes.'],
    stats: [['0', 'calls, times or links pushed'], ['6', 'steps, ad to job details'], ['1', 'conversion counted per lead'], ['4', 'parts reworked']],
    ba: ['Quiz → calendar → “call them ASAP” → an AI agent chasing a booked call.', 'Quiz → confirmation page → clean team alert → an AI agent that collects the job details, one question at a time.'],
    imgs: [['assets/work/shefer-agent-flow.webp', 'The rebuilt agent: every yes ends at Collect Details', 'https://ainexdev.com/assets/case-studies/shefer-air/shefer-agent-flow.webp'], ['assets/work/shefer-agent-branches.webp', 'Route Reply: six branches with plain-English AI rules', 'https://ainexdev.com/assets/case-studies/shefer-air/shefer-agent-branches.webp']],
    link: site + '/assets/case-studies/shefer-air/shefer-air-case-study.pdf' },
  { id: 'booking-agent', title: 'Rebuilding an AI booking agent that actually books', kicker: 'Case study · Dec 2026',
    client: 'Lead-generation agency serving Australian aircon and roofing businesses', stack: 'GoHighLevel · Appointwise AI',
    problem: 'An SMS “booking chaser” agent, copied between client accounts, texted “grab a time here:” with no link, named another client’s owner, and could only send a link, even when a lead said “tomorrow arvo works”.',
    did: ['Found three causes: two custom values for the booking link, a caller name carried over from the first client, and a prompt that told the agent never to book.', 'Rebuilt the agent so every “yes” leads to one Book Appointment step that offers real open times over the next 7 days.', 'Six-way reply routing, with opt-outs, wrong numbers and out-of-area leads checked before anything that books.', 'Packaged as Aircon V2 and Roofing V1 snapshot templates, so a new client takes about six fields.'],
    stats: [['5', 'client accounts live the same day'], ['2', 'snapshot templates'], ['6', 'reply branches'], ['~6', 'fields per new client']],
    ba: ['Texted “grab a time here:” with no link, named another client’s owner, and sent the link again for “tomorrow arvo works”.', 'Offers real open times and books in the chat, only says “our technician” or “our roofer”, and routes every reply.'],
    imgs: [['assets/work/booking-chaser-before.webp', 'Before: every branch ended by sending a booking link'], ['assets/work/booking-chaser-after.webp', 'After: every “yes” path ends at one Book Call step', 'https://ainexdev.com/assets/case-studies/ai-booking-agent/agent-canvas-final.webp']],
    note: 'Booking-rate figures will be added once there is enough lead volume.', link: site + '/assets/case-studies/ai-booking-agent/ai-booking-agent-case-study.pdf', flow: 'chaser' },
  { id: 'ncr', title: 'North City Roofing: from first click to signed job', kicker: 'Case study · Oct 2026', client: 'North City Roofing, Santa Clara County, CA', stack: 'GoHighLevel · Zapier · JobNimbus · React · Supabase',
    problem: 'Website and Yelp leads waited on callbacks, were retyped into JobNimbus by hand, and sat across five disconnected tools with 43,000 duplicate contacts.',
    did: ['17 live GoHighLevel workflows and 100+ custom fields answer and route every lead in seconds.', 'Yelp leads flow into the CRM through Zapier, with a bot replying even after hours.', 'An installable team app replaces five tools, with a 6-step inspection wizard and instant qualification.', 'Qualified leads reach JobNimbus automatically, with tag guards against duplicates.'],
    stats: [['48', 'Yelp leads in 30 days'], ['22', 'appointments booked'], ['~$64', 'cost per lead'], ['$32,500', 'in qualified work']],
    imgs: [['assets/work/ncr-dashboard-desktop.webp', 'Owner dashboard with team KPIs and 90-day analytics', 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-dashboard-desktop.webp'], ['assets/work/ncr-yelp-leads.webp', 'Yelp leads from launch to now', 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-yelp-leads.webp']],
    note: 'Figures from the last 30 days, Nov–Dec 2026.', link: site + '/assets/case-studies/north-city-roofing/north-city-roofing-case-study.pdf' },
  { id: 'jobnimbus', title: 'The JobNimbus handoff: qualified leads, zero retyping', kicker: 'Featured automation · North City Roofing', client: 'North City Roofing, Santa Clara County, CA', stack: 'GoHighLevel · custom code · webhooks · JobNimbus',
    problem: 'Every qualified lead was copied into JobNimbus by hand, where the sales team runs its jobs. Slow, easy to get wrong, and the same lead could be sent twice.',
    did: ['Trigger: a contact is tagged qualified, or its pipeline stage changes.', 'Duplicate guard: if the contact already carries the sent_to_jobnimbus tag, the flow stops.', 'Custom code builds the payload, and a branch checks the Yelp Lead ID so Yelp and website leads each arrive with the right data.', 'The contact is tagged as sent, a webhook creates the lead in JobNimbus, and the team gets an SMS.'],
    stats: [['18', 'jobs moved into JobNimbus'], ['$32,500', 'in qualified work'], ['0', 'retyping'], ['0', 'duplicate sends']],
    imgs: [['assets/work/ncr-ghl-jobnimbus-workflow.webp', 'The JobNimbus handoff workflow in GoHighLevel', 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-ghl-jobnimbus-workflow.webp'], ['assets/work/ncr-workflows-yelp.webp', 'The 7 Yelp workflows that feed it', 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-workflows-yelp.webp']],
    note: 'Part of the 17 live GoHighLevel workflows behind North City Roofing.', link: site + '/assets/case-studies/north-city-roofing/north-city-roofing-case-study.pdf' },
  { id: 'servicem8', title: 'Getting new leads to the right person, instantly', kicker: 'Case study · Oct 2026', client: 'HVAC and refrigeration business, Newcastle, NSW', stack: 'LeadConnector (GHL) · Zapier · ServiceM8 API',
    problem: 'Leads reached ServiceM8 with no notification, repeat customers broke the run, and new enquiries were mixed in with every other job.',
    did: ['Two custom API actions allocate each job to the owner, which fires ServiceM8’s push alert.', 'Every lead lands in a dedicated Leads queue.', 'The workflow was reordered so a duplicate client name no longer stops anything.'],
    stats: [['1', 'afternoon to a live, tested fix'], ['Instant', 'owner alerts'], ['0', 'leads lost to duplicate names']],
    link: site + '/assets/case-studies/servicem8/crm-servicem8-case-study.pdf' },
  { id: 'aircon', title: 'Turning aircon quote requests into booked calls', kicker: 'Case study · Dec 2026 · built for Regas Media', client: 'Dean Rae Refrigeration (Riverina, NSW) · Fusion Heating & Cooling (Melbourne)', stack: 'GoHighLevel · AppointWise AI · Meta Pixel',
    problem: 'Leads filled in the quote form but left without booking a call.',
    did: ['A 2-step funnel: quote form, then a prefilled booking page.', 'Chloe, an AI SMS agent, texts anyone who didn’t book within about 3 minutes.', '12 swappable headlines for ad testing and deduplicated Meta Pixel events.', 'For Fusion, Chloe went from 5+ questions to booking in 3 messages.'],
    stats: [['~3 min', 'to the first follow-up'], ['5+ → 3', 'messages to booking'], ['0', 'leads chased after booking']],
    imgs: [['assets/work/deanrae-chloe-canvas-zoom.webp', 'Chloe in the AppointWise conversation builder', 'https://ainexdev.com/assets/case-studies/aircon/deanrae-chloe-canvas-zoom.webp'], ['assets/work/fusion-chloe-test.webp', 'Test chat: booking question reached in 3 messages', 'https://ainexdev.com/assets/case-studies/aircon/fusion-chloe-test.webp']],
    link: site + '/assets/case-studies/aircon/dean-rae-funnel-case-study.pdf', flow: 'speed' },
  { id: 'vds', title: 'OpenTable → Make.com → GoHighLevel reservation campaigns', kicker: 'Featured automation', client: 'Valle Del Sol Cabo · Torote restaurant', stack: 'OpenTable · Make.com · GoHighLevel',
    problem: 'Reservations needed reminders and confirmations across several channels without manual work.',
    did: ['Each OpenTable reservation creates or updates the guest in GoHighLevel.', 'A 7-day, 24-hour and 2-minute countdown branches on the guest’s reply.', 'WhatsApp, email, SMS and a team alert, with delivery tracked on every channel.'],
    stats: [['3-stage', 'countdown sequence'], ['4', 'channels'], ['24/7', 'fully automated']],
    imgs: [['assets/work/vds-opentable-make.webp', 'The Make.com scenario syncing OpenTable into GoHighLevel', 'https://ainexdev.com/images/vds-automation-opentable-make-scenario.jpg']], link: site },
  { id: 'coolabah', title: 'A hiring pipeline that sorts every applicant', kicker: 'Hiring automation', client: 'Cool-A-Bah, Tweed Heads', stack: 'GoHighLevel · Facebook Lead Forms',
    problem: 'Every Facebook applicant had to be read, sorted and chased by hand.',
    did: ['Applicants are sorted into Priority, Potential or Unsuitable automatically.', 'A follow-up form collects experience, equipment and qualifications.', 'A 7-day chase: day 2 SMS, day 5 email, day 7 close-out.'],
    stats: [['5', 'published workflows'], ['3', 'applicant categories'], ['7-day', 'automatic chase']],
    imgs: [['assets/work/coolabah-wf1-intake-sort.webp', 'Workflow 1: intake and sort, with five branches', 'https://ainexdev.com/automations/coolabah/wf1-intake-sort.png']], link: site },
  { id: 'mk-sushi', title: 'MK Sushi Bar: a sushi platter that comes apart as you scroll', kicker: 'Featured 3D website', client: 'MK Sushi Bar, an Asian fusion restaurant concept in Taytay and Antipolo, Rizal', stack: 'HTML · CSS · JavaScript',
    problem: 'A restaurant site where the food does the selling, instead of a menu template that looks like every other one.',
    did: ['Five pages, hand-coded in HTML, CSS and JavaScript.', 'Six signature dishes: each platter spins in while the ingredients scatter and the page changes colour.', 'A 120-frame scroll sequence lifts the sashimi rose off its plate.', 'Made for phones too: swipe between dishes, with menu, call and order always in reach.'],
    stats: [['5', 'hand-coded pages'], ['6', 'signature dishes'], ['120', 'scroll frames']],
    imgs: [['assets/work/mksushi-crimson.jpg', 'The hero: the Crimson platter', 'https://ainexdev.com/assets/mk-sushi/mksushi-crimson.jpg'], ['assets/work/mksushi-exploded.jpg', 'The scroll sequence: the platter comes apart', 'https://ainexdev.com/assets/mk-sushi/mksushi-exploded.jpg']],
    link: 'https://nexjoshua.github.io/mk-sushi/', linkText: 'Open the live site' }
];

/* =========================================================
   TESTIMONIALS — clients and partners, in their own words
   (same wording as ainexdev.com; *asterisks* highlight words)
   ========================================================= */
window.AINEX.TESTIMONIALS = [
  { name: 'Rudy McGraw', role: 'Owner', company: 'North City Roofing', url: 'https://northcityroofing.com', photo: 'assets/testimonials/rudy-mcgraw.webp', tag: 'Grateful',
    q: 'I’m *grateful to have Joshua*. He built our whole system, and whenever something technical comes up, he’s *always ready to help*.', work: 'AI lead engine, 17 GHL workflows, the JobNimbus handoff and the field-team app', case: 'ncr' },
  { name: 'Cam Davis', role: 'Owner', company: 'Regas Media', url: 'https://regasmedia.com', photo: 'assets/testimonials/cam-davis.webp', tag: 'Legend',
    q: '*Legend!* Well done, Josh.', work: 'Client onboarding: the intake survey forms and the workflows behind them', case: 'aircon' },
  { name: 'Adriana Slattery', role: 'Co-owner', company: 'Regas Media', url: 'https://regasmedia.com', photo: 'assets/testimonials/adriana-slattery.webp', tag: 'Like a robot',
    q: 'Josh is *fast*. He works *like a robot*.', work: 'Pipeline fixes, package switches and sending domains across 17 sub-accounts', case: 'booking-agent' },
  { name: 'Mackenzie Davis', role: 'Owner', company: 'Regas Media', url: 'https://regasmedia.com', photo: 'assets/testimonials/mackenzie-davis.webp', tag: 'Always ready',
    q: 'I’m grateful for how many workflows Josh takes on. He’s *always ready* to answer our clients, troubleshoot, and run the *onboarding* with them.', work: 'Workflows, client support, troubleshooting and onboarding', case: 'aircon' },
  { name: 'Chetana Gandhara', role: 'Owner', company: 'eDigiShark', url: 'https://edigishark.com/', photo: '', tag: 'One-man team',
    q: 'Josh is a true professional who takes pride in his work and is easy to work with. He helped with GoHighLevel, building websites, and creating Meta and Google Ads, always bringing a *positive, can-do attitude* to every project. I enjoyed having him work for me and would *happily recommend him*.', work: 'GHL funnels, automations, CRM, web development, ads and design' },
  { name: 'Russell Sage', role: 'Owner', company: 'Thumber Academy', url: 'https://thumberacademy.com/', photo: 'assets/testimonials/russell-sage.webp', tag: 'Great work',
    q: '*Great work*, Josh. We’re really *happy with the website*.', work: 'A proof-first GHL website with a Typeform application funnel' },
  { name: 'Ken', role: 'Owner', company: 'Pinnacle Energy Partners', url: '', photo: 'assets/testimonials/ken.webp', tag: 'Great to work with',
    q: 'I liked the work, so I can tell them *how great you were to work with*.', work: 'SEO rank-and-rent websites, plus logo and branding' }
];

/* =========================================================
   AUTOMATIONS — the explorer on the homepage and work page.
   steps: [title, detail]. The last step is the outcome.
   ========================================================= */
window.AINEX.AUTOMATIONS = [
  { id: 'appointwise', name: 'AI booking agent', tool: 'Appointwise + GHL', client: 'Aircon and roofing lead-gen agency · 5 client accounts', hot: true,
    title: 'An AI text agent that books the call inside the conversation',
    steps: [['Lead goes quiet', 'A quote lead hasn’t booked, so GHL starts the agent with a tag.'], ['Intro text', 'A friendly first message from “our technician”, never a wrong name.'], ['Route Reply', 'Every reply is sorted six ways: book, question, price, person, not interested, already booked.'], ['Book Call', 'Offers real open times over the next 7 days from the live calendar.'], ['Booked', 'The slot is in the calendar and every follow-up stops.']],
    stats: [['5', 'accounts live the same day'], ['6', 'reply branches'], ['~6', 'fields per new client']], img: 'assets/work/booking-chaser-after.webp', remote: 'https://ainexdev.com/assets/case-studies/ai-booking-agent/agent-canvas-final.webp', case: 'booking-agent' },
  { id: 'shefer', name: 'Details-first AI follow-up', tool: 'Appointwise V2 + GHL', client: 'Shefer Air · Gold Coast & Northern NSW', isNew: true,
    title: 'A quote funnel that collects the job details instead of pushing a call',
    steps: [['Ad click', 'The lead lands on the quote page from a Meta ad.'], ['Postcode check', 'Only leads inside the service area can continue.'], ['Quiz to GHL', 'System, property, timeframe and postcode post to a webhook.'], ['Confirmation + team alert', 'No calendar. The team gets a clean SMS with the name and phone.'], ['AI collects details', 'Rooms, install or replace, address and timing, one question at a time.']],
    stats: [['0', 'calls pushed'], ['6', 'steps, ad to details'], ['1', 'conversion per lead']], img: 'assets/work/shefer-agent-flow.webp', remote: 'https://ainexdev.com/assets/case-studies/shefer-air/shefer-agent-flow.webp', case: 'shefer' },
  { id: 'chloe', name: 'Chloe, the booking chaser', tool: 'Appointwise + GHL workflows', client: 'Dean Rae Refrigeration · Fusion Heating & Cooling',
    title: 'Anyone who leaves without booking gets a text in about 3 minutes',
    steps: [['Quote form', 'WF1 tags the lead “landing page”, creates the opportunity and alerts the team.'], ['Prefilled booking page', 'The calendar opens with their name, phone and email filled in.'], ['WF6 · 3-minute check', 'No “lp call booked” tag? It adds “aw - lp chase”.'], ['Chloe texts', 'The booking link goes in her first message. She never quotes a price.'], ['WF4 · Booked', 'The chase tag is removed so Chloe stops, and reminders go out.']],
    stats: [['~3 min', 'to the first follow-up'], ['5+ → 3', 'messages to booking'], ['0', 'leads chased after booking']], img: 'assets/work/deanrae-chloe-canvas-zoom.webp', remote: 'https://ainexdev.com/assets/case-studies/aircon/deanrae-chloe-canvas-zoom.webp', case: 'aircon' },
  { id: 'jobnimbus', name: 'GHL → JobNimbus handoff', tool: 'GHL custom code + webhooks', client: 'North City Roofing · Bay Area, CA',
    title: 'Qualified leads reach the sales team’s job system with zero retyping',
    steps: [['Qualified', 'A contact is tagged qualified, or its pipeline stage changes.'], ['Duplicate guard', 'Already tagged sent_to_jobnimbus? The flow stops.'], ['Format', 'Custom code builds the payload.'], ['Route by source', 'A branch checks the Yelp Lead ID, so each source arrives with the right data.'], ['Sent', 'Tagged as sent, a webhook creates the JobNimbus lead, and the team gets an SMS.']],
    stats: [['18', 'jobs into JobNimbus'], ['$32,500', 'qualified work'], ['0', 'duplicates']], img: 'assets/work/ncr-ghl-jobnimbus-workflow.webp', remote: 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-ghl-jobnimbus-workflow.webp', case: 'jobnimbus' },
  { id: 'yelp', name: 'Yelp + website lead engine', tool: 'GHL · Zapier · AI voice agent', client: 'North City Roofing · Bay Area, CA',
    title: '17 live workflows answer and route every lead in seconds, day or night',
    steps: [['New lead', 'From the 4-step website form, or from Yelp through Zapier with the Yelp Lead ID.'], ['Instant reply', 'A bot engages every Yelp lead, even after hours. An AI voice agent calls urgent repairs.'], ['Assign + tag', 'A team member is assigned, and the lead is tagged by source, property and service.'], ['Recover', 'Leads that go quiet or don’t book are detected and followed up.'], ['Booked + synced', 'Bookings are confirmed, and the field-team app stays in sync.']],
    stats: [['17', 'live workflows'], ['48', 'Yelp leads in 30 days'], ['100%', 'Yelp reply rate']], img: 'assets/work/ncr-workflows-website.webp', remote: 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-workflows-website.webp', case: 'ncr' },
  { id: 'servicem8', name: 'CRM → ServiceM8', tool: 'Zapier + custom API actions', client: 'HVAC & refrigeration · Newcastle, NSW',
    title: 'Every new lead becomes a job, lands in its own queue and pings the owner',
    steps: [['Stage change', 'A lead moves to “Send to ServiceM8” in the CRM.'], ['Job created', 'A ServiceM8 job is created with the customer’s details.'], ['Allocated', 'Assigned to the owner, which fires ServiceM8’s push alert.'], ['Leads queue', 'The job moves into a dedicated queue for new enquiries.'], ['Client record', 'Created last, and only if the client doesn’t already exist.']],
    stats: [['1', 'afternoon to live'], ['Instant', 'owner alerts'], ['0', 'leads lost']], case: 'servicem8' },
  { id: 'opentable', name: 'OpenTable reservations', tool: 'OpenTable · Make.com · GHL', client: 'Valle Del Sol Cabo · Torote restaurant',
    title: 'Every reservation triggers a branching WhatsApp, email and SMS sequence',
    steps: [['Reservation', 'A guest books on OpenTable.'], ['Make.com sync', 'The guest is created or updated in GHL, with cancelled guests skipped.'], ['Countdown', 'Reminders fire 7 days, 24 hours and 2 minutes before.'], ['Branch on reply', '“Yes, walk me through”, “No, just dinner”, or timed out.'], ['Delivered', 'WhatsApp, backup email, SMS and a team alert, tracked on every channel.']],
    stats: [['3-stage', 'countdown'], ['4', 'channels'], ['24/7', 'automated']], img: 'assets/work/vds-opentable-make.webp', remote: 'https://ainexdev.com/images/vds-automation-opentable-make-scenario.jpg', case: 'vds' },
  { id: 'hiring', name: 'Hiring pipeline', tool: 'GHL · Facebook Lead Forms', client: 'Cool-A-Bah · Tweed Heads',
    title: 'Every applicant is sorted, tagged, followed up and chased automatically',
    steps: [['Applies', 'A Facebook lead form comes in and is tagged coolabah-applicant.'], ['Sort', 'Five branches decide Priority, Potential or Unsuitable.'], ['Info request', 'Email and SMS with a branded follow-up form.'], ['7-day chase', 'Day 2 SMS, day 5 email, day 7 close-out.'], ['Ready for review', 'Replies move to Needs Review, and the team is alerted.']],
    stats: [['5', 'workflows'], ['3', 'categories'], ['7-day', 'chase']], img: 'assets/work/coolabah-wf1-intake-sort.webp', remote: 'https://ainexdev.com/automations/coolabah/wf1-intake-sort.png', case: 'coolabah' },
  { id: 'missed', name: 'Missed call + Google reviews', tool: 'GoHighLevel', client: 'Service businesses',
    title: 'A missed call gets a text back, and every finished job asks for a review',
    steps: [['Missed call', 'Nobody could pick up in time.'], ['Instant text', 'The caller gets a text back within seconds, 24/7.'], ['Job complete', 'The job is marked complete in the CRM.'], ['Review request', 'A text with a direct link to the Google listing.'], ['More reviews', 'No app needed, no manual follow-up.']],
    stats: [['Seconds', 'to the text back'], ['24/7', 'running'], ['0', 'manual work']], link: 'blog/missed-call-text-back.html' }
];
window.AINEX.CLIENTS = ['North City Roofing', 'Regas Media', 'eDigiShark', 'Rayanova', 'Shefer Air', 'Dean Rae Refrigeration', 'Fusion Heating & Cooling', 'Valle Del Sol Cabo', 'Cool-A-Bah', 'Thumber Academy', 'Pinnacle Energy Partners', 'MK Sushi Bar'];

/* image fallback: local file first, then the same file on ainexdev.com, then hide */
window.AINEX.imgFallback = (img, removeSel = 'figure') => {
  const r = img.dataset.remote;
  if (r && img.src !== r) { img.src = r; return; }
  const box = img.closest(removeSel); (box || img).remove();
};

/* renders one case study card (used by work.html and the app) */
window.AINEX.caseHTML = (c, opts = {}) => {
  const media = (c.imgs || []).map(([src, cap, remote]) => `<figure class="shot"><img src="${src}" alt="${cap}" loading="lazy" ${remote ? `data-remote="${remote}" ` : ''}onerror="window.AINEX.imgFallback(this)"><figcaption>${cap}</figcaption></figure>`).join('')
    + (c.video ? `<figure class="shot"><video src="${c.video}" controls muted playsinline preload="metadata"></video></figure>` : '');
  const flowBtn = c.flow ? (opts.app ? `<button class="btn sec" type="button" data-flow="${c.flow}">See the flow</button>` : `<a class="btn sec" href="app.html#automation">See the flow</a>`) : '';
  return `<article class="card case" id="${c.id}"><div><span class="small mute">${c.kicker}</span> ${c.isNew ? '<span class="tag dark">New</span>' : ''}<h2>${c.title}</h2>
    <p class="meta"><b>Client:</b> ${c.client}<br><b>Stack:</b> ${c.stack}</p><p><b>The problem.</b> ${c.problem}</p>
    <div class="row-btns"><a class="btn sec" href="${c.link}" target="_blank" rel="noopener">${c.linkText || (c.link.endsWith('.pdf') ? 'Read the case study (PDF)' : 'See it on ' + window.AINEX.contact.siteShow)}</a>${flowBtn}</div>${media}</div>
    <div><div class="st">${c.stats.map(([b, l]) => `<div><b>${b}</b><span class="small mute">${l}</span></div>`).join('')}</div><ul>${c.did.map(x => `<li>${x}</li>`).join('')}</ul>
    ${c.ba ? `<div class="ba"><div><b>Before</b>${c.ba[0]}</div><div><b>After</b>${c.ba[1]}</div></div>` : ''}${c.note ? `<p class="small mute" style="margin-top:12px">${c.note}</p>` : ''}</div></article>`;
};
})();

/* =========================================================
   SHOWCASE — premium & 3D websites (home + work page)
   Videos: copy them from your ainexdev folder into assets/videos/.
   If a local file is missing, the same file is loaded from ainexdev.com.
   ========================================================= */
window.AINEX.SHOWCASE = [
  { id: 'mk-sushi', t: 'MK Sushi Bar', tab: '3D restaurant site', kind: '3D website · Asian fusion restaurant, Taytay & Antipolo, Rizal',
    domain: 'nexjoshua.github.io/mk-sushi', url: 'https://nexjoshua.github.io/mk-sushi/', accent: '#e0565b',
    desktop: 'assets/videos/mksushi-desktop.mp4', desktopR: 'https://ainexdev.com/videos/mksushi-desktop.mp4',
    mobile: 'assets/videos/mksushi-phone.mp4', mobileR: 'https://ainexdev.com/videos/mksushi-phone.mp4',
    poster: 'assets/mk-sushi/mksushi-desktop-poster.jpg', posterR: 'https://ainexdev.com/assets/mk-sushi/mksushi-desktop-poster.jpg',
    d: 'A sushi platter that comes apart as you scroll. Five hand-coded pages where the food does the selling: every dish gets its own colour, its own stage and room to move.',
    feats: ['120-frame scroll sequence lifts the sashimi rose off its plate', 'Six signature dishes, each with its own colour-lit stage', 'Ingredients drift with the mouse, each at its own depth', 'Swipe-first on phones, with menu, call and order in reach'],
    stats: [['120', 'scroll frames'], ['6', 'signature dishes'], ['5', 'hand-coded pages']] },
  { id: 'coastal', t: 'Coastal Air & Electrical', tab: 'Aircon 3D site', kind: 'Air con, electrical & batteries · Seaford, South Australia',
    domain: 'coastalairandelectrical.com.au', url: 'https://coastalairandelectrical.com.au/', accent: '#7fd3e6',
    desktop: 'assets/videos/coastal-video.mp4', desktopR: 'https://ainexdev.com/videos/coastal-video.mp4',
    mobile: 'assets/videos/coastal-phone.mp4', mobileR: 'https://ainexdev.com/videos/coastal-phone.mp4',
    d: 'A cinematic live site for a southern Adelaide air con, electrical and battery team. The homepage tells the install story as you scroll, then lets visitors play with it, and every path leads to a free quote.',
    feats: ['Scroll-told install story, from first bracket to switch-on', 'Drag-to-set temperature dial that changes the room', 'Split-or-ducted finder quiz and myth-vs-fact flip cards', 'Free-quote funnel with a text-your-photos shortcut'],
    stats: [['5.0★', 'Google, 136 reviews'], ['05', 'scroll-driven install steps'], ['22°', 'interactive comfort dial']] },
  { id: 'lovesick', t: 'Lovesick Wedding Photography', tab: 'Photography site', kind: 'Wedding photography + film · Australia',
    domain: 'nexjoshua.github.io/lovesick', url: 'https://nexjoshua.github.io/lovesick/index.html', accent: '#f2a9b8',
    desktop: 'assets/videos/lovesick-video.mp4', desktopR: 'https://ainexdev.com/videos/lovesick-video.mp4',
    mobile: 'assets/videos/lovesick-phone.mp4', mobileR: 'https://ainexdev.com/videos/lovesick-phone.mp4',
    d: 'An editorial site for a wedding photo and film team that feels like looking through the lens: a “loading the lens” intro, a camera-viewfinder hero and a wine-and-cream palette that matches the work.',
    feats: ['Viewfinder hero with a live REC, f-stop and ISO overlay', 'Drag-and-swipe story carousel with a full-screen viewer', 'Photo, Photo + Film and Film collections side by side', '“Is your date still free?” enquiry with a 24-hour reply'],
    stats: [['4K', 'viewfinder-style hero'], ['08', 'frames in the story rail'], ['24h', 'date-check reply']] },
  { id: 'ncr', t: 'North City Roofing', tab: 'Roofing website + app', kind: 'Roofing · Santa Clara & San Jose, California',
    domain: 'northcityroofing.com', url: 'https://northcityroofing.com/', accent: '#f5b83d',
    desktop: 'assets/videos/ncr-website.mov', desktopR: 'https://assets.cdn.filesafe.space/hNOfqrviXSOAm48tJDLo/media/6abdd4a410a2b7bc2b523bcd.mov',
    mobile: 'assets/case-studies/north-city-roofing/ncr-owner-mobile.mp4', mobileR: 'https://ainexdev.com/assets/case-studies/north-city-roofing/ncr-owner-mobile.mp4',
    d: 'A bold, industrial site for a licensed Bay Area roofer, with a 24/7 call bar, a free-estimate CTA, an English/Spanish toggle and an on-site assistant feeding leads into the CRM. Behind it: 17 automations and an installable team app.',
    feats: ['Booking-first estimate form: service, property, address, then the calendar', 'English / Spanish toggle and a 24/7 call bar', 'Website and Yelp leads answered and routed in seconds', 'Installable owner and inspector app replaces five tools'],
    stats: [['48', 'Yelp leads in 30 days'], ['22', 'appointments booked'], ['5.62k', 'Google impressions, from zero']] }
];

/* AD FUNNELS — screenshots: assets/funnels/<id>-desktop.jpg (falls back to ainexdev.com, then to the headline) */
window.AINEX.FUNNELS = [
  { id: 'deanrae', t: 'Dean Rae Refrigeration', where: 'Riverina, NSW', region: 'NSW', url: 'https://deanrae.airconquote.com.au/', case: 'work.html#aircon',
    h: "Free aircon quote from the Riverina's local team.", pts: ['22 years experience', '5-year workmanship warranty', 'AI booking chaser'] },
  { id: 'acg', t: 'ACG Air Conditioning Guys', where: 'Sydney, NSW', region: 'NSW', url: 'https://acg-ac.airconquote.com.au/',
    h: "Claim your free aircon quote from the Sydney team with 25+ years' experience.", pts: ['4.9★ on Facebook (490+)', 'Daikin authorised dealer', '0% interest-free finance'] },
  { id: 'iceageair', t: 'Ice Age Air', where: 'Sydney, NSW', region: 'NSW', url: 'https://iceageair-ac.airconquote.com.au/',
    h: 'Sydney air conditioning, installed right.', pts: ['7-year workmanship guarantee', '100% money-back guarantee', '25+ years experience'] },
  { id: 'alcair', t: 'ALC Air Conditioning', where: 'Central Coast & Newcastle, NSW', region: 'NSW', url: 'https://alcair-ac.airconquote.com.au/quote',
    h: 'Your free air con quote from the family team that does it right, not easy.', pts: ['5.0★ on Google', 'Fixed pricing, no hidden fees', '6 major brands'] },
  { id: 'reftech', t: 'RefTech Industries', where: 'Newcastle & Hunter Valley, NSW', region: 'NSW', url: 'https://reftech-ac.airconquote.com.au/',
    h: 'Free aircon quote, Newcastle & Hunter Valley.', pts: ['Air con, refrigeration & electrical', 'Locally owned', '5.0★ on Google'] },
  { id: 'airflow', t: 'Airflow Air Conditioning & Electrical', where: 'Central Coast, NSW', region: 'NSW', url: 'https://airflow-ac.airconquote.com.au/',
    h: 'Your free air con quote from the team that does it properly.', pts: ['Air con + electrical, one visit', 'Daikin, MHI, Panasonic', 'No hard sell'] },
  { id: 'technicool', t: 'Technicool Air Conditioning', where: 'Brisbane, QLD', region: 'QLD', url: 'https://technicool-ac.airconquote.com.au/',
    h: 'Free aircon quote, Brisbane.', pts: ['28 years in Brisbane', 'Daikin & Mitsubishi Electric', 'Dual licensed, electrical + HVAC'] },
  { id: 'redsell', t: 'Redsell Air Conditioning & Electrical', where: 'Brisbane North, QLD', region: 'QLD', url: 'https://redsell.airconquote.com.au/',
    h: 'Cool, comfortable and wired right the first time.', pts: ['5-year labour warranty', 'Mitsubishi Electric Diamond Dealer', 'AirTouch 5 installer'] },
  { id: 'novacomfort', t: 'Nova Comfort', where: 'Brisbane, QLD', region: 'QLD', url: 'https://novacomfort.airconquote.com.au/quote',
    h: 'Three quick steps: postcode, details, pick a call time.', pts: ['Fixed written price', 'Owner-led from first call', 'Sized to your rooms'] },
  { id: 'sheferair', t: 'Shefer Air', where: 'Gold Coast & Northern NSW', region: 'QLD', url: 'https://sheferair.airconquote.com.au/',
    h: 'Get a free air con quote from a local you can trust.', pts: ['5.0★ on Google', 'Authorised Gree partner', '16+ years on the tools'] },
  { id: 'hunterair', t: 'Hunter Air', where: 'Perth, WA', region: 'WA', url: 'https://hunterair.airconquote.com.au/',
    h: 'Your free air con quote from the team keeping Perth comfortable.', pts: ['Free phone quotes', 'Old system removal', 'Hisense, Samsung, Carrier'] },
  /* --- added Dec 15, 2026 --- */
  { id: 'techair', t: 'Tech Air Solutions & Electrical', where: 'Central Coast, NSW', region: 'NSW', url: 'https://techairsolutions.airconquote.com.au/',
    h: 'Air conditioning, done right the first time.', pts: ['14+ years in the trade', '5-year installation warranty', '100+ five-star reviews'] },
  { id: 'inglisair', t: 'Inglis Air', where: 'Bacchus Marsh & Melbourne West, VIC', region: 'VIC', url: 'https://inglisair.airconquote.com.au/',
    h: 'Warm winters. Cool summers. One local team.', pts: ['Locally owned, owner-operated', 'Split, ducted & evaporative', 'Rebates on eligible upgrades'] },
  { id: 'coolwave', t: 'Cool Wave Services', where: 'Perth, WA', region: 'WA', url: 'https://coolwave.airconquote.com.au/',
    h: 'Beat the Perth heat before summer hits.', pts: ['Split, ducted & evaporative', 'All major brands', 'Clear, upfront pricing'] },
  /* PW Air's page doesn't name its area: set where + region (NSW, QLD, VIC or WA) to show it under a state tab */
  { id: 'pwair', t: 'PW Air', where: 'Australia', region: '', url: 'https://pwair.airconquote.com.au/',
    h: 'What are you after?', pts: ['One question per screen', 'Homes, units & commercial', 'Quote, then a booked call'] },
  { id: 'lanewoods', trade: 'Roofing', t: 'Lanewoods Roofing', where: 'Newcastle & Hunter, NSW', region: 'NSW', url: 'https://lanewoods.aussieroofquote.com/',
    h: 'Old, tired roof? Get it replaced properly.', pts: ['5.0★ on Google', 'Tile to Colorbond re-roofs', 'Fully licensed, $0 callout'] },
  { id: 'advancedroofing', trade: 'Roofing', t: 'Advanced Roofing Victoria', where: 'Melbourne & regional VIC', region: 'VIC', url: 'https://advancedroofingvic.aussieroofquote.com/',
    h: 'Do we cover your property?', pts: ['Postcode check first', 'Colorbond new roofs & re-roofs', 'Free written quote'] },
];

/* any element with data-usd="79" shows that price in the visitor's currency */
document.querySelectorAll('[data-usd]').forEach(el => { el.textContent = (el.dataset.pre || '') + window.AINEX.money(el.dataset.usd) + (el.dataset.suf || ''); });
