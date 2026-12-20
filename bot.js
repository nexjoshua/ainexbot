/* =========================================================
   Ainexbot · Bot Studio (bot.html)
   Clients teach their AI chatbot to speak for their business,
   lesson by lesson, and test it live. Talks to the Ainexbot Lite
   Apps Script (BotStudio.gs): botGet · botSave · botTest · botLive.
   Add ?demo=1 to the address to try it with sample data.
   ========================================================= */
let T = null; // 3D engine, loaded in start() so the studio still works without it

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const set = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); ks.reduce((a, k) => (a[k] = a[k] || {}), o)[last] = v; };
const AX = window.AINEX || {};
const Q = new URLSearchParams(location.search);
const DEMO = Q.has('demo') || !(window.Auth && window.Auth.live);
const WA = (AX.contact && AX.contact.wa) || '639696171479';

const LESSONS = [
  { id: 'identity', ic: '🙂', t: 'Who am I' }, { id: 'voice', ic: '🎙️', t: 'Voice' }, { id: 'knowledge', ic: '📚', t: 'Knowledge' },
  { id: 'examples', ic: '💬', t: 'Examples' }, { id: 'rules', ic: '🛡️', t: 'Rules' }, { id: 'test', ic: '🧪', t: 'Test' }, { id: 'live', ic: '🚀', t: 'Go live' }
];
const ORB_KEYS = ['identity', 'voice', 'knowledge', 'examples', 'rules', 'test'];
const COLORS = ['#5eead4', '#60a5fa', '#a78bfa', '#f472b6', '#fb923c', '#facc15'];
const S = { data: null, cfg: null, lesson: 0, chat: [], channel: 'fb', busy: false, dirty: {}, saving: false };
let scene = null;

/* =========================================================
   API (real or demo)
   ========================================================= */
async function api(action, data) {
  if (DEMO) return demoApi(action, data);
  const c = await Auth.client(); const { data: ses } = await c.auth.getSession();
  if (!ses.session) { location.replace('login.html'); throw new Error('Please sign in again.'); }
  let r;
  try { r = await fetch(AX.LITE_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: ses.session.access_token, data }) }); }
  catch (e) { throw new Error('Can’t reach Ainexbot right now. Check your connection and try again.'); }
  const j = await r.json().catch(() => ({ ok: false, error: 'Unexpected reply. Please try again.' }));
  if (!j.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}

const DEMO_STATE = {
  access: { ok: Q.get('demo') !== 'locked', mode: 'auto', why: Q.get('demo') === 'locked' ? 'Part of Lite, Pro, Pro + AI and Elite' : 'Included in your Pro + AI plan' }, plan: 'Ainexbot Pro + AI',
  business: { name: 'MK Sushi Bar', hours: 'Mon-Sun 10:00-21:00', services: 'Dine-in, Takeout, Party trays', address: 'Taytay, Rizal', phone: '0917 000 0000', booking: 'https://ainexbot.com/book.html?client=mk-sushi' },
  config: { identity: { color: '#5eead4', language: 'auto' }, voice: { warmth: 4, formality: 2, length: 2, emoji: 1, po: true }, knowledge: { faqs: [] }, examples: [], rules: { booking: true, leads: true, followup: true } },
  level: { done: {}, pct: 0 }, live: { messenger: false, instagram: false, on: false }, stats: { chats: 0, leads: 0, bookings: 0 }, ready: true
};
function demoLevel(c) {
  const k = c.knowledge || {}, d = {
    identity: !!(c.identity.name && c.identity.greeting), voice: !!c.voice.set,
    knowledge: (String(k.about || '') + (k.offers || '') + (k.payment || '')).length >= 60 || (k.faqs || []).filter(f => f.q && f.a).length >= 2,
    examples: (c.examples || []).filter(e => e.c && e.r).length >= 3, rules: !!c.rules.set, test: !!c.tested };
  return { done: d, pct: Math.round(Object.values(d).filter(Boolean).length / 6 * 100) };
}
async function demoApi(action, d) {
  await new Promise(r => setTimeout(r, action === 'botTest' ? 900 : 350));
  const st = DEMO_STATE;
  if (action === 'botGet') return clone(st);
  if (action === 'botSave') { Object.keys(d.config).forEach(k => { const v = d.config[k]; st.config[k] = v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, st.config[k], v) : v; }); st.level = demoLevel(st.config); return clone(st); }
  if (action === 'botLive') { if (d.web != null) st.live.web = !!d.web; else st.live.on = !!d.on; st.live.key = 'mk-sushi'; return clone(st); }
  if (action === 'botTest') {
    st.config.tested = true; st.level = demoLevel(st.config);
    const c = d.config || st.config, m = d.messages[d.messages.length - 1].text.toLowerCase(), k = c.knowledge || {}, po = c.voice && c.voice.po ? ' po' : '';
    const first = s => String(s || '').split('\n').find(x => x.trim()) || '';
    if (/bot ka|robot|real person|tao ka/.test(m)) return { reply: `Virtual assistant${po} ako ng ${st.business.name} 😊 Pero kung gusto niyo${po}, may team member na pwedeng mag-reply.`, did: [] };
    if (/discount|tawad|less/.test(m)) return { reply: `Ask ko${po} muna sa team about that. May magme-message${po} sa inyo shortly!`, did: ['handover'] };
    if (/hm|magkano|price|how much|presyo/.test(m)) return { reply: (first(k.offers) || `Our sushi platter is ₱899${po}, good for 2–3 people.`) + ` Dine-in${po} ba or takeout?`, did: [] };
    if (/avail|bukas|book|reserve|reserba|table/.test(m)) return { reply: `Available pa${po}! Bukas we have 12:00, 1:00 or 6:30 PM free. Ano${po}ng time ang okay?`, did: ['get_open_times'] };
    if (/loc|saan|where|address/.test(m)) return { reply: first(k.place) || `Nasa ${st.business.address}${po} kami. Open daily 10am to 9pm!`, did: [] };
    if (/\d{4}/.test(m)) return { reply: `Reserved na${po}! See you tomorrow 6:30 PM 🍣`, did: ['book_appointment', 'save_lead'] };
    return { reply: c.identity.greeting || `Hi${po}! Thanks for messaging ${st.business.name}. Ano${po}ng maitutulong ko?`, did: [] };
  }
  throw new Error('Unknown');
}

/* =========================================================
   3D bot
   ========================================================= */
function createScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const mobile = matchMedia('(max-width: 980px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.6 : 2));
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 100);
  cam.position.set(0, -.15, 8.4); cam.lookAt(0, -.4, 0);

  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const glow = (color, size, op) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; };

  let botColor = new T.Color('#5eead4');
  const shell = new T.MeshPhysicalMaterial({ color: '#eef2ff', roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .14 });
  const navy = new T.MeshPhysicalMaterial({ color: '#1d3280', roughness: .3, metalness: .45, clearcoat: .6 });
  const screen = new T.MeshStandardMaterial({ color: '#070d2b', roughness: .18, metalness: .7 });
  const lightMat = new T.MeshBasicMaterial({ color: botColor });
  const gold = new T.MeshBasicMaterial({ color: '#ffd65a' });

  const bot = new T.Group(); sc.add(bot);
  const head = new T.Group(); bot.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(1, 64, 48), shell); skull.scale.set(1.15, 1, 1.05); head.add(skull);
  const face = new T.Mesh(new T.SphereGeometry(1, 64, 48, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .58, 1.12), screen); face.scale.set(1.15 * 1.01, 1.01, 1.05 * 1.01); head.add(face);
  const eyes = [-1, 1].map(s => { const e = new T.Mesh(new T.CapsuleGeometry(.085, .14, 8, 16), lightMat); e.position.set(s * .36, .12, 1.0); e.rotation.y = s * .33; head.add(e);
    const g = glow(botColor, .7, .55); g.position.copy(e.position); g.position.z += .05; head.add(g); return { e, g, bx: s * .36 }; });
  const mouth = [];
  for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.BoxGeometry(.05, .035, .03), lightMat); const x = (i - 2) * .075; b.position.set(x, -.3, 1.0 - Math.abs(x) * .12); b.rotation.y = x * .9; head.add(b); mouth.push(b); }
  [-1, 1].forEach(s => { const ear = new T.Mesh(new T.CylinderGeometry(.22, .22, .16, 40), navy); ear.rotation.z = Math.PI / 2; ear.position.set(s * 1.16, .02, 0); head.add(ear);
    const ring = new T.Mesh(new T.TorusGeometry(.15, .028, 12, 40), lightMat); ring.rotation.y = Math.PI / 2; ring.position.set(s * 1.25, .02, 0); head.add(ring); });
  const stalk = new T.Mesh(new T.CylinderGeometry(.025, .03, .42, 16), navy); stalk.position.y = 1.16; head.add(stalk);
  const tip = new T.Mesh(new T.SphereGeometry(.09, 24, 16), gold); tip.position.y = 1.42; head.add(tip);
  const tipGlow = glow('#ffc93c', .9, .7); tipGlow.position.y = 1.42; head.add(tipGlow);
  const collar = new T.Mesh(new T.TorusGeometry(.5, .06, 16, 64), lightMat); collar.rotation.x = Math.PI / 2; collar.position.y = -1.04; bot.add(collar);
  const torso = new T.Mesh(new T.SphereGeometry(.78, 48, 32), shell); torso.scale.set(1, .72, .82); torso.position.y = -1.6; bot.add(torso);
  const chest = new T.Mesh(new T.CircleGeometry(.14, 32), lightMat); chest.position.set(0, -1.55, .64); bot.add(chest);
  const chestGlow = glow(botColor, .8, .5); chestGlow.position.set(0, -1.55, .7); bot.add(chestGlow);
  const aura = glow(botColor, 6.2, .22); aura.position.set(0, -.2, -1.2); sc.add(aura);
  const base = new T.Mesh(new T.RingGeometry(.7, 1.05, 64), new T.MeshBasicMaterial({ color: botColor, transparent: true, opacity: .35, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }));
  base.rotation.x = -Math.PI / 2; base.position.y = -2.45; sc.add(base);

  // knowledge orbs, one per lesson
  const orbit = new T.Group(); orbit.rotation.set(.38, 0, -.18); orbit.position.y = -.35; sc.add(orbit);
  const orbs = ORB_KEYS.map((k, i) => { const a = i / ORB_KEYS.length * Math.PI * 2, m = new T.Mesh(new T.SphereGeometry(.1, 20, 14), new T.MeshBasicMaterial({ color: '#3a4680' }));
    m.position.set(Math.cos(a) * 2.05, 0, Math.sin(a) * 2.05); orbit.add(m); const g = glow('#ffc93c', .75, 0); m.add(g); return { m, g, on: false }; });
  const orbitLine = new T.Mesh(new T.TorusGeometry(2.05, .006, 6, 160), new T.MeshBasicMaterial({ color: '#7c8cff', transparent: true, opacity: .25 })); orbitLine.rotation.x = Math.PI / 2; orbit.add(orbitLine);

  // star dust
  const N = mobile ? 160 : 320, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2.6 + Math.random() * 3.4, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1); pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.cos(ph) * .7; pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 1; }
  const dustG = new T.BufferGeometry(); dustG.setAttribute('position', new T.BufferAttribute(pos, 3));
  const dust = new T.Points(dustG, new T.PointsMaterial({ color: '#a5b4fc', size: .035, transparent: true, opacity: .7, depthWrite: false })); sc.add(dust);
  // learning burst
  const B = 90, bpos = new Float32Array(B * 3), bvel = []; const burstG = new T.BufferGeometry(); burstG.setAttribute('position', new T.BufferAttribute(bpos, 3));
  const burst = new T.Points(burstG, new T.PointsMaterial({ color: '#ffd65a', size: .07, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); sc.add(burst);

  sc.add(new T.HemisphereLight('#c7d6ff', '#0b1236', 1.1));
  const key = new T.DirectionalLight('#ffffff', 1.9); key.position.set(3, 4, 5); sc.add(key);
  const rim = new T.PointLight(botColor, 14, 12); rim.position.set(-3, 1.5, -1.5); sc.add(rim);
  const warm = new T.PointLight('#ffb340', 6, 10); warm.position.set(2.5, -2, 2.5); sc.add(warm);

  const st = { mode: 'idle', mx: 0, my: 0, speakUntil: 0, pulse: 0, blinkAt: 1.5, sleep: false, burstT: -1 };
  addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); st.mx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.4))); st.my = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * .42)) / (r.height / 1.4))); }, { passive: true });

  const resize = () => { const r = canvas.parentElement.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height);
    cam.position.z = cam.aspect < .9 ? 8.4 / Math.max(.62, cam.aspect / .9) : 8.4; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(canvas.parentElement); resize();

  const clock = new T.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, sp = st.sleep ? .35 : 1;
    bot.position.y = Math.sin(t * 1.3 * sp) * .09;
    const lean = st.mode === 'listening' ? .12 : 0, up = st.mode === 'thinking' ? -.25 : 0;
    head.rotation.y += ((st.sleep ? -.25 : st.mx * .5) - head.rotation.y) * .06;
    head.rotation.x += ((st.sleep ? .28 : st.my * .28 + lean + up * .6) - head.rotation.x) * .06;
    head.rotation.z = Math.sin(t * .7) * .03 + (st.sleep ? .12 : 0);
    // blink / sleep
    let ey = 1;
    if (st.sleep) ey = .12; else if (t > st.blinkAt) { const k = (t - st.blinkAt) / .14; ey = k < 1 ? Math.abs(1 - 2 * k) * .9 + .1 : 1; if (k >= 1) st.blinkAt = t + 2.2 + Math.random() * 3.2; }
    eyes.forEach(o => { o.e.scale.y = ey * (st.mode === 'listening' ? 1.15 : 1); o.e.position.x = o.bx + st.mx * .05; o.e.position.y = .12 + (st.mode === 'thinking' ? .06 : -st.my * .03); o.g.position.x = o.e.position.x; o.g.position.y = o.e.position.y; o.g.material.opacity = st.sleep ? .12 : .55; });
    const talking = performance.now() < st.speakUntil;
    mouth.forEach((b, i) => { const target = talking ? 1 + Math.abs(Math.sin(t * 14 + i * 1.7)) * (2.5 + Math.sin(t * 5 + i) * 1.5) : (st.sleep ? .6 : 1); b.scale.y += (target - b.scale.y) * .35; });
    tip.scale.setScalar(1 + (st.mode === 'thinking' ? Math.abs(Math.sin(t * 9)) * .5 : Math.sin(t * 2) * .08));
    tipGlow.material.opacity = st.sleep ? .15 : st.mode === 'thinking' ? .6 + Math.abs(Math.sin(t * 9)) * .4 : .55 + Math.sin(t * 2) * .15;
    orbit.rotation.y += dt * (st.mode === 'thinking' ? 1.6 : st.sleep ? .05 : .22);
    orbs.forEach((o, i) => { const tg = o.on ? .9 + Math.sin(t * 3 + i) * .15 : 0; o.g.material.opacity += (tg - o.g.material.opacity) * .08; o.m.scale.setScalar(o.on ? 1.25 + Math.sin(t * 3 + i) * .08 : 1); });
    st.pulse *= .965;
    aura.material.opacity = (st.sleep ? .08 : .2) + st.pulse * .55; aura.scale.setScalar(6.2 + st.pulse * 2.2);
    base.material.opacity = .25 + Math.sin(t * 2) * .08 + st.pulse * .4; base.scale.setScalar(1 + Math.sin(t * 1.3) * .04 + st.pulse * .3);
    dust.rotation.y += dt * .03;
    // burst: sparks fly from the orbit into the head
    if (st.burstT >= 0) {
      st.burstT += dt; const k = Math.min(1, st.burstT / 1.1), e = 1 - Math.pow(1 - k, 3);
      for (let i = 0; i < B; i++) { const v = bvel[i]; bpos[i * 3] = v.x * (1 - e); bpos[i * 3 + 1] = v.y * (1 - e) + Math.sin(e * Math.PI) * v.w; bpos[i * 3 + 2] = v.z * (1 - e) + .6 * e; }
      burstG.attributes.position.needsUpdate = true; burst.material.opacity = k < .85 ? 1 : (1 - k) / .15;
      if (k >= 1) { st.burstT = -1; burst.material.opacity = 0; st.pulse = 1; }
    }
    renderer.render(sc, cam);
  })();

  return {
    setColor(hex) { try { botColor.set(hex); lightMat.color.set(hex); aura.material.color.set(hex); chestGlow.material.color.set(hex); base.material.color.set(hex); eyes.forEach(o => o.g.material.color.set(hex)); rim.color.set(hex); } catch (e) {} },
    setLevel(done) { ORB_KEYS.forEach((k, i) => { orbs[i].on = !!(done && done[k]); }); },
    mode(m) { st.mode = m; },
    speak(ms) { st.speakUntil = performance.now() + ms; },
    sleep(on) { st.sleep = !!on; },
    learn() {
      for (let i = 0; i < B; i++) { const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 1.6; bvel[i] = { x: Math.cos(a) * r, y: (Math.random() - .5) * 2.4 - .3, z: Math.sin(a) * r * .6, w: Math.random() * .8 }; }
      st.burstT = 0;
    },
    headScreen() { const v = new T.Vector3(0, .1, .8).applyMatrix4(head.matrixWorld).project(cam), r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
  };
}

/* =========================================================
   page
   ========================================================= */
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'bs-toast show' + (err ? ' err' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = 'bs-toast'; }, 3200); }
function say(html, ms) { const b = $('#botSay'); if (!html) { b.classList.remove('show'); return; } b.innerHTML = html; b.classList.add('show'); clearTimeout(say.t); if (ms) say.t = setTimeout(() => b.classList.remove('show'), ms); }
const botName = () => (S.cfg && S.cfg.identity.name) || 'your bot';
const biz = () => (S.data && S.data.business && S.data.business.name) || 'your business';

function setColor(hex) { document.documentElement.style.setProperty('--bot', hex); scene && scene.setColor(hex); }
function renderMeter() {
  const lv = S.data.level || { done: {}, pct: 0 };
  $('#lvPct').textContent = lv.pct + '%'; $('#lvRing').style.strokeDashoffset = 119.4 * (1 - lv.pct / 100);
  $('#lvText').textContent = lv.pct >= 100 ? botName() + ' is fully trained ✨' : lv.pct >= 50 ? botName() + ' is learning fast' : 'Let’s teach ' + botName();
  $('#lvOrbs').innerHTML = ORB_KEYS.map(k => `<span class="${lv.done[k] ? 'on' : ''}" title="${LESSONS.find(l => l.id === k).t}"></span>`).join('');
  scene && scene.setLevel(lv.done);
  $('#topName').textContent = S.cfg.identity.name ? S.cfg.identity.name + ' · ' + biz() : 'Your AI chatbot';
  const L = S.data.live || {}, pill = $('#livePill'), conn = L.messenger || L.instagram;
  pill.className = 'bs-live' + (conn && L.on ? ' on' : conn ? ' paused' : '');
  pill.querySelector('span').textContent = conn && L.on ? 'Live on ' + [L.messenger && 'Messenger', L.instagram && 'Instagram'].filter(Boolean).join(' + ') : conn ? 'Paused' : 'Not live yet';
}
function renderRail() {
  const done = (S.data.level || {}).done || {};
  $('#rail').innerHTML = LESSONS.map((l, i) => `<button type="button" class="bs-step ${i === S.lesson ? 'on' : ''} ${done[l.id] ? 'done' : ''} ${S.dirty[l.id] ? 'dirty' : ''}" data-go="${i}" aria-current="${i === S.lesson}"><span class="n">${done[l.id] ? '✓' : l.ic}</span>${l.t}</button>`).join('');
}

/* ---------- lessons ---------- */
const head = (i, h, lead) => `<div class="bs-kick">Lesson ${i + 1} of ${LESSONS.length}</div><h1>${h}</h1><p class="lead">${lead}</p>`;
const field = (k, label, opt = {}) => { const v = get(S.cfg, k) || ''; const input = opt.area ? `<textarea class="in" data-k="${k}" rows="${opt.rows || 3}" placeholder="${esc(opt.ph || '')}" maxlength="${opt.max || 2000}">${esc(v)}</textarea>` : `<input class="in" data-k="${k}" value="${esc(v)}" placeholder="${esc(opt.ph || '')}" maxlength="${opt.max || 200}">`;
  return `<label class="f"><span>${label}${opt.em ? ` <em>${opt.em}</em>` : ''}</span>${input}${opt.hint ? `<small class="hint">${opt.hint}</small>` : ''}</label>`; };
const teachBar = (canNext = true) => `<div class="acts"><button class="btn teach" type="button" data-teach>Teach ${esc(botName())} this ✨</button><span class="sp"></span>${canNext ? '<button class="btn ghost" type="button" data-next>Next lesson →</button>' : ''}</div>`;
const tg = (k, title, sub) => `<div class="toggle ${get(S.cfg, k) ? 'on' : ''}" data-tg="${k}" role="switch" aria-checked="${!!get(S.cfg, k)}" tabindex="0"><div><b>${title}</b><small>${sub}</small></div><span class="sw2"></span></div>`;

const VOICE = {
  warmth: ['Warmth', ['', 'Calm', 'Professional', 'Friendly', 'Warm', 'Bubbly'], 'Calm', 'Bubbly', 1, 5],
  formality: ['Formality', ['', 'Super casual', 'Casual', 'Balanced', 'Polite', 'Formal'], 'Casual', 'Formal', 1, 5],
  length: ['Reply length', ['', 'One line', 'Short', 'Medium', 'Longer', 'Detailed'], 'Short', 'Detailed', 1, 5],
  emoji: ['Emojis', ['None', 'A little', 'Some', 'Lots'], 'None', 'Lots', 0, 3]
};
function voicePreview() {
  const v = S.cfg.voice, po = v.po ? ' po' : '', lines = String(S.cfg.knowledge.offers || '').split('\n').map(x => x.replace(/^[\s\-•*]+/, '').trim()).filter(Boolean), offer = lines.find(x => /[₱$]\s?\d|\d\s?(php|pesos?)/i.test(x)) || lines.find(x => x.length < 90 && /[a-z]/.test(x));
  const hi = v.formality >= 4 ? (v.po ? 'Magandang araw po!' : 'Good day!') : v.warmth >= 5 ? (v.po ? 'Hiii po!' : 'Hiii!') : (v.po ? 'Hi po!' : 'Hi!');
  let s = hi + ' ' + (offer ? offer.trim().replace(/\.?$/, '.') : `Our best seller is ₱899${po}.`);
  if (v.length >= 2) s += v.formality >= 4 ? ' Would you like me to reserve a slot for you?' : ` Gusto niyo${po} bang mag-book?`;
  if (v.length >= 4) s += v.formality >= 4 ? ' We are open daily, and I can check the available times for you.' : ` Open kami daily, check ko${po} agad yung free times!`;
  const em = ['', ' 😊', ' 😊✨', ' 😊✨🙌'][v.emoji || 0]; return s + em;
}

const VIEWS = {
  identity: i => head(i, 'Who am I?', `Give your bot a name and a first hello. This is how customers meet ${esc(biz())}, even at 2am.`) +
    `<div class="row2">${field('identity.name', 'Bot name', { ph: 'e.g. Miko', max: 40 })}${field('identity.role', 'Role', { ph: `virtual assistant of ${biz()}`, max: 120, em: 'optional' })}</div>` +
    field('identity.greeting', 'First hello', { area: 1, rows: 3, max: 400, ph: `Hi po! 👋 Si Miko po ito from ${biz()}. Ano pong maitutulong ko?`, hint: 'It adapts this naturally for each customer.' }) +
    `<div class="f"><span>Glow colour</span><div class="swatches">${COLORS.map(c => `<button type="button" class="sw ${S.cfg.identity.color === c ? 'on' : ''}" data-color="${c}" style="background:${c};color:${c}" aria-label="Colour ${c}"></button>`).join('')}<label class="sw sw-custom" aria-label="Custom colour"><input type="color" data-k="identity.color" value="${esc(S.cfg.identity.color || '#5eead4')}"></label></div></div>` +
    `<div class="f"><span>Language</span><div class="seg" data-seg="identity.language">${[['auto', 'Match the customer'], ['taglish', 'Taglish'], ['english', 'English'], ['tagalog', 'Tagalog'], ['bisaya', 'Bisaya']].map(([k, t]) => `<button type="button" data-v="${k}" class="${(S.cfg.identity.language || 'auto') === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>` + teachBar(),
  voice: i => head(i, 'How do I talk?', 'Slide until it sounds like your team. The preview updates as you go.') +
    Object.keys(VOICE).map(k => { const [lab, words, a, b, lo, hi] = VOICE[k], v = S.cfg.voice[k] ?? (k === 'emoji' ? 1 : 3);
      return `<div class="slider"><div class="lab">${lab}<em data-word="${k}">${words[v]}</em></div><input type="range" min="${lo}" max="${hi}" step="1" value="${v}" data-k="voice.${k}" data-num aria-label="${lab}"><div class="ends"><span>${a}</span><span>${b}</span></div></div>`; }).join('') +
    tg('voice.po', 'Say “po” and “opo”', 'Polite Filipino touch, especially when the customer uses it') +
    `<div class="preview"><small>How I’d answer “hm po?” (a rough preview; your bot writes its own replies)</small><div class="brow"><span class="bub c">hm po?</span></div><div class="brow r"><span class="bub b" id="vPrev">${esc(voicePreview())}</span></div></div>` +
    field('voice.notes', 'Anything else about how we talk?', { area: 1, rows: 2, max: 600, em: 'optional', ph: 'e.g. Call customers “ma’am/sir”. Sound like a friendly kuya. No slang.' }) + teachBar(),
  knowledge: i => { const b = S.data.business || {};
    return head(i, 'What do I know?', 'Everything customers ask about. I only answer from this, so I never guess prices.') +
    `<div class="preview"><small>Already from your dashboard</small><b>${esc(b.name || '')}</b><br><span style="color:var(--mute);font-size:13px">${esc([b.services, b.hours, b.address, b.phone].filter(Boolean).join(' · '))}</span> <a href="app.html#booking" style="font-size:13px;color:var(--bot)">Edit</a></div>` +
    field('knowledge.offers', 'Products, services and prices', { area: 1, rows: 5, max: 4000, ph: 'Sushi platter (good for 2–3): ₱899\nMaki set: ₱349\nParty tray for 10: ₱2,499, order 1 day ahead' }) +
    field('knowledge.about', 'About us', { area: 1, rows: 3, max: 2000, em: 'optional', ph: 'Family-owned Japanese fusion restaurant since 2019. Known for our aburi salmon.' }) +
    `<div class="row2">${field('knowledge.place', 'Location and directions', { area: 1, rows: 3, max: 800, ph: 'Beside 7-Eleven, Ortigas Ave Ext. Parking for 6 cars.' })}${field('knowledge.payment', 'Payment, delivery, policies', { area: 1, rows: 3, max: 1200, ph: 'Cash, GCash, card. Delivery via Grab/Lalamove. Reservations held 15 mins.' })}</div>` +
    `<div class="f"><span>Frequently asked questions</span><div class="faqs" id="faqs">${(S.cfg.knowledge.faqs || []).map((f, n) => pairHtml('faq', n, f.q, f.a)).join('')}</div><button class="btn ghost small" type="button" data-add="faq">+ Add a question</button></div>` + teachBar(); },
  examples: i => head(i, 'Talk like us', 'Show me how your team really replies. Copy a few from your Messenger inbox: this is what makes me sound human.') +
    `<div class="chips">${['hm po?', 'avail pa?', 'loc po?', 'pa-reserve po', 'pwede pa-deliver?', 'thank you!'].map(c => `<button type="button" class="chip" data-quick="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>` +
    `<div class="pairs" id="pairs">${(S.cfg.examples || []).map((e, n) => pairHtml('ex', n, e.c, e.r)).join('') || '<p class="hint" id="pairsEmpty">No examples yet. Tap a chip above to start.</p>'}</div>` +
    `<button class="btn ghost small" type="button" data-add="ex">+ Add an example</button><small class="hint">Aim for 5 to 20. I learn your style, not just the words.</small>` + teachBar(),
  rules: i => head(i, 'My rules', 'What I’m allowed to do, and when to call a person.') +
    (S.data.tier === 'lite' ? `<div class="toggle locked" aria-disabled="true"><div><b>Book appointments and reservations <span class="pro-pill">Pro</span></b><small>On Lite I share your booking link. Upgrade to Pro and I book them in the chat myself. <a href="app.html#packages">See Pro</a></small></div><span class="sw2"></span></div>` : tg('rules.booking', 'Book appointments and reservations', 'I check your real free times and book them in')) +
    tg('rules.leads', 'Save leads', 'I get their name and mobile number and add them to your leads') +
    tg('rules.followup', 'Follow up once', 'If they go quiet, one friendly nudge a few hours later') +
    field('rules.handover_when', 'Call a person when…', { area: 1, rows: 2, max: 800, ph: 'Big party orders over 30 pax, complaints, refunds, custom requests' }) +
    field('rules.never', 'Never say or do', { area: 1, rows: 2, max: 1200, ph: 'Never give discounts. Never promise delivery times. Don’t talk about competitors.' }) +
    field('rules.handover_msg', 'What I say when I hand over', { max: 300, ph: 'Si Ma’am Kim na po ang magre-reply, saglit lang po! 🙏' }) +
    `<small class="hint">If a customer sincerely asks if I’m a bot, I always say I’m your virtual assistant and offer a person. That keeps trust (and Meta happy).</small>` + teachBar(),
  test: i => head(i, 'Test me', 'Chat as a customer. I use your latest edits, even unsaved ones, and nothing is really booked.') +
    (S.data.ready === false ? '<div class="preview" style="border-color:var(--gold)"><b>Almost there.</b> Ainexbot is switching on my brain. Testing will work very soon.</div>' : '') +
    `<div class="ph-tools"><div class="seg" data-ch>${[['fb', 'Messenger'], ['ig', 'Instagram']].map(([k, t]) => `<button type="button" data-chan="${k}" class="${S.channel === k ? 'on' : ''}">${t}</button>`).join('')}</div><span style="flex:1"></span><button class="btn ghost small" type="button" data-reset>↺ New chat</button></div>` +
    `<div class="phone ${S.channel === 'ig' ? 'ig' : ''}"><div class="ph-top"><span class="av"><i></i></span><div><b>${esc(biz())}</b><small>${S.channel === 'ig' ? 'Instagram' : 'Messenger'} · ${esc(botName())} replies instantly</small></div></div>
     <div class="ph-msgs" id="msgs">${chatHtml()}</div><form class="ph-in" id="chatForm"><input id="chatIn" placeholder="Type like a customer…" autocomplete="off" maxlength="600" aria-label="Message"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form></div>
     <div class="tries">${['Hi!', 'hm po?', 'avail pa bukas?', 'saan kayo?', 'bot ka ba?', 'pwede discount?'].map(c => `<button type="button" class="chip" data-try="${esc(c)}">${esc(c)}</button>`).join('')}</div>`,
  live: i => { const L = S.data.live || {}, st = S.data.stats || {}, conn = L.messenger || L.instagram;
    const wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(`Hi Joshua! ${botName()} is trained. Please connect my Facebook Page and Instagram for ${biz()}.`);
    return head(i, 'Go live', conn ? `${esc(botName())} answers your customers on Messenger and Instagram.` : `Once your Page is connected, ${esc(botName())} answers every message, day and night.`) +
    `<div class="lv"><div><b><span class="dotc ${L.messenger ? 'ok' : ''}"></span>Messenger</b><small>${L.messenger ? 'Connected' : 'Not connected yet'}</small></div><div><b><span class="dotc ${L.instagram ? 'ok' : ''}"></span>Instagram</b><small>${L.instagram ? 'Connected' : 'Not connected yet'}</small></div></div>` +
    (conn ? `<div class="toggle ${L.on ? 'on' : ''}" data-live role="switch" aria-checked="${!!L.on}" tabindex="0"><div><b>${L.on ? esc(botName()) + ' is answering' : esc(botName()) + ' is paused'}</b><small>${L.on ? 'Turn off to reply to everyone yourself' : 'Turn on to let ' + esc(botName()) + ' reply again'}</small></div><span class="sw2"></span></div>
      ${S.data.cap ? `<p class="hint">Lite plan: ${S.data.cap.used} of ${S.data.cap.limit} chats used this month. <a href="app.html#packages">Unlimited on Pro</a></p>` : ''}<div class="stats3"><div><b>${st.chats || 0}</b><small>chats (30 days)</small></div><div><b>${st.leads || 0}</b><small>leads saved</small></div><div><b>${st.bookings || 0}</b><small>bookings</small></div></div>`
    : `<ol class="steps"><li><b>Finish your lessons</b> and test ${esc(botName())} until you love the replies.</li>
      <li>In <b>Meta Business Suite → Settings → Partners</b>, add Ainexbot’s Business ID <code>1715065170003031</code> and give access to your Page and Instagram.</li>
      <li>In the <b>Instagram app → Settings → Messages → Connected tools</b>, turn on <b>Allow access to messages</b>.</li>
      <li>Message us. We connect it and switch ${esc(botName())} on, usually within a day.</li></ol>
      <div class="acts" style="border:0;padding-top:0"><a class="btn teach" href="${wa}" target="_blank" rel="noopener">Ask Ainexbot to connect my Page</a></div>`) + webHtml(); }
};
/* website chat bubble: same bot, on the client's own website */
function webCode() { return `<script src="https://ainexbot.com/widget.js" data-bot="${(S.data.live || {}).key || 'your-bot-key'}" async></script>`; }
function webHtml() {
  const L = S.data.live || {}, on = !!L.web;
  return `<h3 class="webh">💬 Chat on your website</h3>
  <p class="hint" style="margin-top:0">${esc(botName()).replace(/^./, x => x.toUpperCase())} can also answer visitors on your own website. The chats land in <a href="app.html#conversations">Conversations</a>, where you can reply.</p>
  <div class="toggle ${on ? 'on' : ''}" data-web role="switch" aria-checked="${on}" tabindex="0"><div><b>${on ? 'Website chat is on' : 'Website chat is off'}</b><small>${on ? 'Visitors can chat with ' + esc(botName()) + ' on your website' : 'Turn on, then paste the code below on your website'}</small></div><span class="sw2"></span></div>
  <div class="webcode"><code>${esc(webCode())}</code><button type="button" class="btn ghost small" data-copyweb>Copy code</button></div>
  <ol class="steps"><li>Paste it just before <code>&lt;/body&gt;</code> on every page. In GoHighLevel: <b>Settings → Tracking code → Footer</b>. In WordPress: a footer-code plugin. On Wix: <b>Settings → Custom code → Body end</b>.</li>
    <li>Your logo, business name and brand colour come from your booking page settings.</li>
    <li>Optional: add <code>data-whatsapp="639…"</code> to show a WhatsApp link too.</li></ol>`;
}
function pairHtml(kind, n, a, b) {
  return kind === 'faq'
    ? `<div class="pair" data-row="faq" data-n="${n}"><input class="in" data-faq="q" value="${esc(a)}" placeholder="Question, e.g. Do you deliver to Antipolo?" maxlength="300"><textarea class="in r-in" data-faq="a" rows="2" placeholder="Answer" maxlength="800">${esc(b)}</textarea><button type="button" class="x" data-del="faq" aria-label="Remove">✕</button></div>`
    : `<div class="pair" data-row="ex" data-n="${n}"><input class="in c-in" data-ex="c" value="${esc(a)}" placeholder="Customer says…" maxlength="300"><textarea class="in r-in" data-ex="r" rows="2" placeholder="We reply…" maxlength="600">${esc(b)}</textarea><button type="button" class="x" data-del="ex" aria-label="Remove">✕</button></div>`;
}
function chatHtml() {
  if (!S.chat.length) return `<div class="ph-empty">Say hi like a customer would. Try “hm po?” or “bot ka ba?”</div>`;
  const NAMES = { get_open_times: 'Checked open times', book_appointment: 'Would book it (test)', save_lead: 'Would save the lead', handover: 'Would call a person' };
  return S.chat.map(m => m.role === 'user' ? `<div class="row-c"><span class="bub c">${esc(m.text)}</span></div>`
    : `<div class="row-b"><span class="bub b">${esc(m.text)}</span></div>${m.did && m.did.length ? `<div class="did">${m.did.map(d => `<span>⚡ ${NAMES[d] || d}</span>`).join('')}</div>` : ''}`).join('') + (S.busy ? '<div class="row-b"><span class="typing"><i></i><i></i><i></i></span></div>' : '');
}

const TIPS = {
  identity: () => S.cfg.identity.greeting ? esc(S.cfg.identity.greeting) : `Hi! I’m ${esc(botName())}. What should I call myself?`,
  voice: () => esc(voicePreview()),
  knowledge: () => 'Teach me your prices and I’ll never guess. Promise.',
  examples: () => 'Show me real replies from your inbox. I’ll pick up your style.',
  rules: () => 'Tell me my limits. When in doubt, I’ll call a person.',
  test: () => 'Go on, message me like a customer! 👀',
  live: () => S.data.live && (S.data.live.messenger || S.data.live.instagram) ? 'I’m on the job. 💪' : 'Ready when you are. Let’s connect your Page!'
};
function renderLesson(anim) {
  const l = LESSONS[S.lesson]; const card = $('#card');
  card.innerHTML = VIEWS[l.id](S.lesson);
  if (anim) { card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; }
  renderRail(); say(TIPS[l.id]());
  scene && scene.mode(l.id === 'test' ? 'listening' : 'idle');
  if (l.id === 'test') { const m = $('#msgs'); m.scrollTop = m.scrollHeight; }
  try { localStorage.setItem('ainexbot.bot.lesson', String(S.lesson)); } catch (e) {}
}
function go(i) { S.lesson = Math.max(0, Math.min(LESSONS.length - 1, i)); renderLesson(true); if (matchMedia('(max-width: 980px)').matches) $('#rail').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

/* ---------- editing ---------- */
function markDirty() { const id = LESSONS[S.lesson].id; if (!S.dirty[id]) { S.dirty[id] = true; renderRail(); } }
function readRows(kind) {
  const out = [];
  document.querySelectorAll(`[data-row="${kind}"]`).forEach(r => {
    if (kind === 'faq') out.push({ q: r.querySelector('[data-faq="q"]').value, a: r.querySelector('[data-faq="a"]').value });
    else out.push({ c: r.querySelector('[data-ex="c"]').value, r: r.querySelector('[data-ex="r"]').value });
  });
  return out;
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.k) {
    const v = t.dataset.num != null ? +t.value : t.value; set(S.cfg, t.dataset.k, v); markDirty();
    if (t.dataset.k === 'identity.color') { setColor(v); document.querySelectorAll('.sw').forEach(s => s.classList.remove('on')); }
    if (t.dataset.k === 'identity.name') { $('#topName').textContent = (v || 'Your AI chatbot') + (v ? ' · ' + biz() : ''); document.querySelectorAll('[data-teach]').forEach(b => { b.textContent = 'Teach ' + (v || 'your bot') + ' this ✨'; }); say(TIPS.identity()); }
    if (t.dataset.k === 'identity.greeting') { say(TIPS.identity()); scene && scene.speak(600); }
    if (t.dataset.k.startsWith('voice.')) { const w = t.closest('.slider') && t.closest('.slider').querySelector('[data-word]'); if (w) w.textContent = VOICE[w.dataset.word][1][v]; const p = $('#vPrev'); if (p) p.textContent = voicePreview(); say(TIPS.voice()); scene && scene.speak(500); }
    if (t.dataset.k === 'knowledge.offers' && $('#vPrev')) $('#vPrev').textContent = voicePreview();
  }
  if (t.dataset.faq) { S.cfg.knowledge.faqs = readRows('faq'); markDirty(); }
  if (t.dataset.ex) { S.cfg.examples = readRows('ex'); markDirty(); }
  if (t.id === 'chatIn') scene && scene.mode(t.value ? 'listening' : 'idle');
});
document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-tg],[data-live],[data-web]'); if (!t) return;
  if (t.dataset.go != null) return go(+t.dataset.go);
  if (t.dataset.next != null) return go(S.lesson + 1);
  if (t.dataset.color) { S.cfg.identity.color = t.dataset.color; setColor(t.dataset.color); markDirty(); document.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', s === t)); return; }
  if (t.dataset.v && t.parentElement.dataset.seg) { set(S.cfg, t.parentElement.dataset.seg, t.dataset.v); markDirty(); t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); return; }
  if (t.dataset.tg) { const v = !get(S.cfg, t.dataset.tg); set(S.cfg, t.dataset.tg, v); t.classList.toggle('on', v); t.setAttribute('aria-checked', v); markDirty(); if (t.dataset.tg === 'voice.po' && $('#vPrev')) $('#vPrev').textContent = voicePreview(); return; }
  if (t.dataset.add) { addRow(t.dataset.add); return; }
  if (t.dataset.quick) { addRow('ex', t.dataset.quick); return; }
  if (t.dataset.del) { t.closest('.pair').remove(); if (t.dataset.del === 'faq') S.cfg.knowledge.faqs = readRows('faq'); else S.cfg.examples = readRows('ex'); markDirty(); return; }
  if (t.dataset.teach != null) return teach(t);
  if (t.dataset.chan) { S.channel = t.dataset.chan; renderLesson(); return; }
  if (t.dataset.reset != null) { S.chat = []; renderLesson(); return; }
  if (t.dataset.try) { $('#chatIn').value = t.dataset.try; sendChat(); return; }
  if (t.dataset.live != null) return liveToggle(t);
  if (t.dataset.web != null) return webToggle(t);
  if (t.dataset.copyweb != null) { try { await navigator.clipboard.writeText(webCode()); toast('Code copied. Paste it on your website.'); } catch (x) { toast('Select the code and copy it.', 1); } return; }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-tg],[data-live],[data-web]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('submit', e => { if (e.target.id === 'chatForm') { e.preventDefault(); sendChat(); } });
function addRow(kind, c) {
  const box = kind === 'faq' ? $('#faqs') : $('#pairs'); const empty = $('#pairsEmpty'); if (empty) empty.remove();
  const n = box.querySelectorAll('.pair').length; if (n >= 40) return toast('That’s the most I can hold here.', 1);
  box.insertAdjacentHTML('beforeend', pairHtml(kind, n, c || '', ''));
  const row = box.lastElementChild; (row.querySelector(c ? 'textarea' : 'input') || row).focus();
  if (kind === 'faq') S.cfg.knowledge.faqs = readRows('faq'); else S.cfg.examples = readRows('ex'); markDirty();
}

/* ---------- saving: "teach" ---------- */
const SECTION = { identity: 'identity', voice: 'voice', knowledge: 'knowledge', examples: 'examples', rules: 'rules' };
const LEARNED = { identity: () => `${botName()} knows who they are ✨`, voice: () => `${botName()} learned your voice 🎙️`, knowledge: () => `${botName()} learned your business 📚`, examples: () => `${botName()} learned how you talk 💬`, rules: () => `${botName()} knows the rules 🛡️` };
async function teach(btn) {
  if (S.saving) return;
  const id = LESSONS[S.lesson].id, sec = SECTION[id]; if (!sec) return;
  if (id === 'identity' && !String(S.cfg.identity.name || '').trim()) { toast('Give your bot a name first.', 1); const n = document.querySelector('[data-k="identity.name"]'); n && n.focus(); return; }
  const val = clone(S.cfg[sec]); if (id === 'voice' || id === 'rules') val.set = true;
  S.saving = true; btn.disabled = true; btn.textContent = 'Teaching…'; $('#saveState').hidden = false; $('#saveState').textContent = 'Saving…';
  scene && scene.mode('thinking');
  try {
    const res = await api('botSave', { config: { [sec]: val } });
    sparks(btn);
    const keep = {}; Object.keys(S.dirty).forEach(k => { if (k !== id && S.dirty[k] && SECTION[k]) keep[SECTION[k]] = S.cfg[SECTION[k]]; });
    S.data = res; S.cfg = Object.assign(normal(clone(res.config)), keep); delete S.dirty[id];
    setTimeout(() => { scene && scene.learn(); renderMeter(); renderRail(); say(esc(LEARNED[id]()), 3500); scene && scene.speak(1200); }, 650);
    toast(LEARNED[id]()); $('#saveState').textContent = 'Saved';
  } catch (err) { toast(err.message, 1); $('#saveState').textContent = 'Not saved'; }
  finally { S.saving = false; btn.disabled = false; btn.textContent = 'Teach ' + botName() + ' this ✨'; scene && scene.mode('idle'); }
}
function sparks(from) {
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect(), to = scene.headScreen();
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i'); s.className = 'spark'; document.body.appendChild(s);
    const x0 = a.left + Math.random() * a.width, y0 = a.top + Math.random() * a.height, mx = (x0 + to.x) / 2 + (Math.random() - .5) * 260, my = Math.min(y0, to.y) - 60 - Math.random() * 160;
    s.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 }, { transform: `translate(${mx}px,${my}px) scale(1.4)`, opacity: 1, offset: .5 }, { transform: `translate(${to.x}px,${to.y}px) scale(.3)`, opacity: 0 }],
      { duration: 650 + Math.random() * 250, delay: i * 18, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => s.remove();
    s.style.left = '0'; s.style.top = '0';
  }
}

/* ---------- test chat ---------- */
async function sendChat() {
  const inp = $('#chatIn'), text = inp.value.trim(); if (!text || S.busy) return;
  inp.value = ''; S.chat.push({ role: 'user', text }); S.busy = true; $('#msgs').innerHTML = chatHtml(); $('#msgs').scrollTop = 1e6;
  scene && scene.mode('thinking'); say('<span class="dots"><i></i><i></i><i></i></span>');
  const draft = {}; Object.keys(SECTION).forEach(k => { draft[SECTION[k]] = S.cfg[SECTION[k]]; });
  try {
    const r = await api('botTest', { messages: S.chat.map(m => ({ role: m.role, text: m.text })), config: draft, channel: S.channel });
    S.chat.push({ role: 'bot', text: r.reply || '…', did: r.did || [] });
    scene && scene.speak(Math.min(5000, 400 + (r.reply || '').length * 35)); say(esc(r.reply), 6000);
    if (!(S.data.level.done || {}).test) { S.data.level.done.test = true; S.data.level.pct = Math.round(Object.values(S.data.level.done).filter(Boolean).length / 6 * 100); renderMeter(); renderRail(); scene && scene.learn(); }
  } catch (err) { S.chat.push({ role: 'bot', text: '⚠️ ' + err.message }); say(''); }
  finally { S.busy = false; const m = $('#msgs'); if (m) { m.innerHTML = chatHtml(); m.scrollTop = 1e6; } scene && scene.mode('listening'); const i2 = $('#chatIn'); i2 && i2.focus(); }
}
async function liveToggle(el) {
  const on = !S.data.live.on; el.style.opacity = .6;
  try { S.data = Object.assign(S.data, await api('botLive', { on })); toast(on ? botName() + ' is answering again 💪' : botName() + ' is paused. You reply yourself.'); renderMeter(); renderLesson(); }
  catch (err) { toast(err.message, 1); el.style.opacity = 1; }
}

async function webToggle(el) {
  const web = !(S.data.live || {}).web; el.style.opacity = .6;
  try { S.data = Object.assign(S.data, await api('botLive', { web })); toast(web ? 'Website chat is on. Paste the code on your site 💬' : 'Website chat is off.'); renderLesson(); }
  catch (err) { toast(err.message, 1); el.style.opacity = 1; }
}

/* ---------- locked / not set up ---------- */
function lockScreen(d) {
  scene && scene.sleep(true); say('<span style="font-size:20px">💤</span> Zzz… wake me up with Pro?');
  const wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi Joshua! I’d like an AI chatbot for my Messenger and Instagram.');
  const L = $('#lock'); L.hidden = false;
  L.innerHTML = d.needsSetup
    ? `<div class="box"><div class="bs-kick">One step first</div><h1>Set up your booking page</h1><p>Your bot learns your business from it: name, services and hours. It takes 3 minutes.</p><div class="acts"><a class="btn teach" href="app.html#booking">Set up my booking page</a></div></div>`
    : `<div class="box"><div class="bs-kick">${esc(d.access.why)}</div><h1>Meet your AI chatbot</h1><p>It answers every Messenger and Instagram message in your voice, day and night, and books customers in.</p>
      <ul><li>Replies in English, Tagalog or Taglish, like your team</li><li>Knows your prices, so it never guesses</li><li>Books appointments and saves every lead</li><li>Calls you in when a person is needed</li></ul>
      <div class="acts"><a class="btn teach" href="app.html#packages">See plans</a><a class="btn ghost" href="${wa}" target="_blank" rel="noopener">Ask Joshua</a></div></div>`;
}

function normal(c) {
  c = c || {}; c.identity = c.identity || {}; c.voice = Object.assign({ warmth: 4, formality: 2, length: 2, emoji: 1, po: true }, c.voice || {});
  c.knowledge = c.knowledge || {}; c.knowledge.faqs = c.knowledge.faqs || []; c.examples = c.examples || [];
  c.rules = Object.assign({ booking: true, leads: true, followup: true }, c.rules || {}); c.identity.color = c.identity.color || '#5eead4';
  return c;
}

/* ---------- start ---------- */
(async function start() {
  try { T = await import('./assets/vendor/three-lite.js'); scene = createScene($('#botCanvas')); } catch (e) { scene = null; $('#botFallback').hidden = false; }
  if (!DEMO) { try { const s = await Auth.session(); if (!s) { location.replace('login.html'); return; } } catch (e) {} }
  let d;
  try { d = await api('botGet'); }
  catch (err) { $('#card').innerHTML = `<h1 style="margin:0 0 8px">Couldn’t load your bot</h1><p class="lead">${esc(err.message)}</p><button class="btn ghost" onclick="location.reload()">Try again</button>`; document.body.classList.remove('is-loading'); return; }
  document.body.classList.remove('is-loading');
  S.data = d;
  if (d.needsSetup || !d.access || !d.access.ok) { S.cfg = normal({}); S.data.level = { done: {}, pct: 0 }; renderMeter(); renderRail(); $('#card').innerHTML = VIEWS.identity(0); lockScreen(d); return; }
  S.cfg = normal(clone(d.config)); setColor(S.cfg.identity.color);
  const saved = +(localStorage.getItem('ainexbot.bot.lesson') || 0);
  S.lesson = Q.get('lesson') ? Math.max(0, LESSONS.findIndex(l => l.id === Q.get('lesson'))) : (saved >= 0 && saved < LESSONS.length ? saved : 0);
  renderMeter(); renderLesson(true);
  if (!S.cfg.identity.name) setTimeout(() => { say('Hi! 👋 I’m your new AI chatbot. Let’s give me a name!', 5000); scene && scene.speak(1500); }, 600);
})();
addEventListener('beforeunload', e => { if (Object.values(S.dirty).some(Boolean)) { e.preventDefault(); e.returnValue = ''; } });
