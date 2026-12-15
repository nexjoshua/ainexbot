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
window.AINEX.PLANS = [
  { id: 'free', name: 'Ainexbot Free', price: '$0', monthly: 0, unit: 'forever', blurb: 'Your client portal',
    feats: ['Live project tracker with milestones', 'Files and deliverables in one place', 'Send requests and track them', 'Invoices and messages with Joshua'], cta: 'Start free' },
  { id: 'pro', name: 'Ainexbot Pro', price: '$59', was: '$79', monthly: 59, unit: 'per month · founding price for the first 20 clients', blurb: 'Your business on autopilot', hot: true,
    feats: ['Everything in Free', 'Leads, pipeline, inbox and online booking', '3 automations set up and kept running for you: speed-to-lead, missed-call text back, Google review requests', 'Weekly report: leads, bookings, reviews and website visits', 'Website uptime checks + 1 small change a month', 'No setup fee · cancel any time'], cta: 'Start Pro' },
  { id: 'ai', name: 'Ainexbot Pro + AI', price: '$199', monthly: 199, unit: 'per month', blurb: 'An AI that books for you',
    feats: ['Everything in Pro', 'AI booking agent by SMS or chat', 'AI weekly summary with your to-do list', 'Google and Meta ad results in plain English', '2 hours of changes a month', 'Priority WhatsApp support', 'No setup fee · cancel any time'], cta: 'Start Pro + AI' }
];

/* done-for-you monthly services (on the client's own tools) */
window.AINEX.RETAINERS = [
  { id: 'care', name: 'Care', price: 149, blurb: 'We run your platforms',
    feats: ['GoHighLevel, Zapier, Make and n8n managed', 'Up to 5 hours of fixes and changes', 'Broken automations fixed within 48 hours', 'Monthly report'] },
  { id: 'growth', name: 'Growth', price: 349, blurb: 'Care, plus SEO and ads', hot: true,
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
  { id: 'booking-agent', title: 'Rebuilding an AI booking agent that actually books', kicker: 'Case study · Dec 2026', isNew: true,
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
    imgs: [['assets/work/vds-automation-opentable-make-scenario.jpg', 'The Make.com scenario syncing OpenTable into GoHighLevel', 'https://ainexdev.com/images/vds-automation-opentable-make-scenario.jpg']], link: site },
  { id: 'coolabah', title: 'A hiring pipeline that sorts every applicant', kicker: 'Hiring automation', client: 'Cool-A-Bah, Tweed Heads', stack: 'GoHighLevel · Facebook Lead Forms',
    problem: 'Every Facebook applicant had to be read, sorted and chased by hand.',
    did: ['Applicants are sorted into Priority, Potential or Unsuitable automatically.', 'A follow-up form collects experience, equipment and qualifications.', 'A 7-day chase: day 2 SMS, day 5 email, day 7 close-out.'],
    stats: [['5', 'published workflows'], ['3', 'applicant categories'], ['7-day', 'automatic chase']],
    imgs: [['assets/work/wf1-intake-sort.png', 'Workflow 1: intake and sort, with five branches', 'https://ainexdev.com/automations/coolabah/wf1-intake-sort.png']], link: site },
  { id: 'mk-sushi', title: 'MK Sushi Bar: a sushi platter that comes apart as you scroll', kicker: 'Featured 3D website', client: 'MK Sushi Bar, an Asian fusion restaurant concept in Taytay and Antipolo, Rizal', stack: 'HTML · CSS · JavaScript',
    problem: 'A restaurant site where the food does the selling, instead of a menu template that looks like every other one.',
    did: ['Five pages, hand-coded in HTML, CSS and JavaScript.', 'Six signature dishes: each platter spins in while the ingredients scatter and the page changes colour.', 'A 120-frame scroll sequence lifts the sashimi rose off its plate.', 'Made for phones too: swipe between dishes, with menu, call and order always in reach.'],
    stats: [['5', 'hand-coded pages'], ['6', 'signature dishes'], ['120', 'scroll frames']],
    imgs: [['assets/work/mksushi-crimson.jpg', 'The hero: the Crimson platter', 'https://ainexdev.com/assets/mk-sushi/mksushi-crimson.jpg'], ['assets/work/mksushi-exploded.jpg', 'The scroll sequence: the platter comes apart', 'https://ainexdev.com/assets/mk-sushi/mksushi-exploded.jpg']],
    link: 'https://nexjoshua.github.io/mk-sushi/', linkText: 'Open the live site' }
];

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
