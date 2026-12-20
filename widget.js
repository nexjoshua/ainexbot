/* =====================================================================
   Ainexbot website chat: one line on any website
     <script src="https://ainexbot.com/widget.js" data-bot="YOUR-BOT-KEY" async></script>
   Optional: data-whatsapp="639xxxxxxxxx"  data-position="left"  data-open="1"
   The same AI chatbot as Messenger and Instagram answers, and every chat
   shows up in the Ainexbot dashboard \u2192 Conversations.
   ===================================================================== */
(() => {
  if (window.__ainexbotChat) return; window.__ainexbotChat = true;
  const me = document.currentScript || document.querySelector('script[src*="widget.js"][data-bot]');
  const ds = (me && me.dataset) || {};
  const BOT = String(ds.bot || '').trim();
  if (!BOT) { console.warn('[Ainexbot chat] add data-bot="your bot key" to the script tag'); return; }
  const API = ds.api || 'https://script.google.com/macros/s/AKfycbyVeRQPA_er2ATa6HB_AbSaCmZrlFsldA7af5aoPXon2rFDkscyGbADUPJONwao7-Q/exec';
  const WA = String(ds.whatsapp || '').replace(/\D/g, '');
  const LEFT = ds.position === 'left';
  const KEY = 'ainexbot.chat.' + BOT;

  /* ---------- storage (works even when the browser blocks it) ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const st = Object.assign({ visitor: '', msgs: [], seen: '', unread: 0 }, load());
  if (!/^[a-z0-9_-]{12,64}$/i.test(st.visitor)) st.visitor = 'v-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 14));
  const save = () => { st.msgs = st.msgs.slice(-80); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  save();

  const call = async (action, data) => {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, bot: BOT, visitor: st.visitor }, data || {})) });
    const j = await r.json().catch(() => ({ ok: false, error: 'Something went wrong. Please try again.' }));
    if (!j.ok) throw new Error(j.error || 'Something went wrong.');
    return j;
  };

  /* ---------- UI (shadow DOM keeps the site's CSS out) ---------- */
  const host = document.createElement('ainexbot-chat'); host.id = 'ainexbot-chat';   // its own tag, so the site's div rules can't reach it
  const root = host.attachShadow({ mode: 'open' });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const link = s => esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
  const time = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  root.innerHTML = `<style>
  :host{all:initial;display:block!important;font-size:14px!important;line-height:1.4!important;color:#0f1733!important}
  *{box-sizing:border-box;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  .fab{position:fixed;${LEFT ? 'left' : 'right'}:20px;bottom:20px;z-index:2147483000;width:60px;height:60px;border-radius:50%;border:0;cursor:pointer;background:var(--c);color:#fff;display:grid;place-items:center;box-shadow:0 10px 30px rgba(15,23,51,.28);transition:transform .2s}
  .fab:hover{transform:scale(1.06)} .fab svg{width:27px;height:27px}
  .fab .dot{position:absolute;top:2px;right:2px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#e5484d;color:#fff;font-size:12px;font-weight:700;display:none;place-items:center;border:2px solid #fff}
  .fab .dot.on{display:grid}
  .peek{position:fixed;${LEFT ? 'left' : 'right'}:20px;bottom:92px;z-index:2147483000;max-width:260px;background:#fff;color:#0f1733;border-radius:16px;padding:12px 32px 12px 14px;font-size:14px;line-height:1.4;box-shadow:0 10px 30px rgba(15,23,51,.18);cursor:pointer;animation:up .35s ease}
  .peek button{position:absolute;top:6px;right:6px;border:0;background:none;font-size:16px;color:#8a94a6;cursor:pointer;width:22px;height:22px}
  .box{position:fixed;${LEFT ? 'left' : 'right'}:20px;bottom:92px;z-index:2147483001;width:380px;height:min(620px,calc(100vh - 120px));background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(15,23,51,.3);display:flex;flex-direction:column;overflow:hidden;animation:up .25s ease}
  .box[hidden],.peek[hidden]{display:none}
  @keyframes up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  .hd{background:var(--c);color:#fff;padding:16px 16px 14px;display:flex;gap:12px;align-items:center}
  .av{font-size:15px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;font-weight:700;flex:none;overflow:hidden}
  .av img{width:100%;height:100%;object-fit:contain;background:#fff}
  .hd b{display:block;font-size:16px} .hd small{display:flex;align-items:center;gap:6px;font-size:12.5px;opacity:.9;margin-top:2px}
  .hd small i{width:8px;height:8px;border-radius:50%;background:#3ddc84;display:inline-block}
  .x{margin-left:auto;border:0;background:rgba(255,255,255,.15);color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px;flex:none}
  .ms{flex:1;overflow-y:auto;padding:16px;background:#f6f7fb;display:flex;flex-direction:column;gap:8px}
  .m{max-width:82%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;word-wrap:break-word;white-space:normal}
  .m a{color:inherit;text-decoration:underline}
  .b{align-self:flex-start;background:#fff;color:#0f1733;border:1px solid #e6e9f2;border-bottom-left-radius:5px}
  .h{align-self:flex-start;background:#fff;color:#0f1733;border:1px solid var(--c);border-bottom-left-radius:5px}
  .h .who{display:block;font-size:11.5px;font-weight:700;color:var(--c);margin-bottom:2px}
  .u{align-self:flex-end;background:var(--c);color:#fff;border-bottom-right-radius:5px}
  .t{font-size:11px;color:#8a94a6;align-self:center;margin:4px 0}
  .err{align-self:center;font-size:12.5px;color:#b42318;background:#fff1f0;border-radius:10px;padding:6px 10px}
  .typing{align-self:flex-start;background:#fff;border:1px solid #e6e9f2;border-radius:16px;padding:12px 14px;display:flex;gap:4px}
  .typing i{width:7px;height:7px;border-radius:50%;background:#a3abbd;animation:bl 1.2s infinite}
  .typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}
  @keyframes bl{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
  form{display:flex;gap:8px;padding:12px;border-top:1px solid #eef0f5;background:#fff}
  textarea{flex:1;resize:none;border:1px solid #dfe3ec;border-radius:14px;padding:10px 12px;font-size:15px;line-height:1.4;max-height:110px;outline:none;color:#0f1733;background:#fff}
  textarea:focus{border-color:var(--c)}
  .send{border:0;background:var(--c);color:#fff;width:44px;height:44px;border-radius:50%;cursor:pointer;flex:none;display:grid;place-items:center;align-self:flex-end}
  .send:disabled{opacity:.5;cursor:default} .send svg{width:19px;height:19px}
  .ft{display:flex;justify-content:space-between;gap:8px;padding:0 14px 10px;background:#fff;font-size:11.5px;color:#8a94a6}
  .ft a{color:#8a94a6;text-decoration:none} .ft a:hover{text-decoration:underline}
  @media(max-width:520px){.box{left:0;right:0;bottom:0;top:0;width:auto;height:auto;border-radius:0}.fab.open{display:none}}
  </style>
  <div class="peek" hidden><button type="button" aria-label="Close">&times;</button><span></span></div>
  <div class="box" hidden role="dialog" aria-label="Chat">
    <div class="hd"><span class="av"></span><div><b class="nm">Chat with us</b><small><i></i>Usually replies instantly</small></div><button class="x" type="button" aria-label="Close chat">&times;</button></div>
    <div class="ms" aria-live="polite"></div>
    <form><textarea rows="1" maxlength="1000" placeholder="Type a message\u2026" aria-label="Message"></textarea><button class="send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form>
    <div class="ft"><span>AI assistant \u00b7 a person can take over</span>${WA ? `<a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp us</a>` : '<a href="https://ainexbot.com/chatbot.html" target="_blank" rel="noopener">\u26a1 by Ainexbot</a>'}</div>
  </div>
  <button class="fab" type="button" aria-label="Open chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/></svg><span class="dot"></span></button>`;
  const $ = s => root.querySelector(s);
  const box = $('.box'), fab = $('.fab'), ms = $('.ms'), form = $('form'), ta = $('textarea'), sendBtn = $('.send'), peek = $('.peek'), dot = $('.dot');
  host.style.setProperty('--c', '#13235c'); root.host.style.cssText = '--c:#13235c';
  let info = null, busy = false, typing = false, err = '', pollT = 0;

  const render = () => {
    const greet = info && info.greeting ? `<div class="m b">${link(info.greeting)}</div>` : '';
    let lastDay = '';
    ms.innerHTML = greet + st.msgs.map(m => {
      const d = new Date(m.at).toDateString(), sep = d !== lastDay && st.msgs.length > 1 ? `<div class="t">${esc(new Date(m.at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }))}</div>` : '';
      lastDay = d;
      return sep + (m.r === 'u' ? `<div class="m u" title="${esc(time(m.at))}">${link(m.text)}</div>`
        : m.r === 'h' ? `<div class="m h" title="${esc(time(m.at))}"><span class="who">${esc((info && info.business) || 'Team')}</span>${link(m.text)}</div>`
        : `<div class="m b" title="${esc(time(m.at))}">${link(m.text)}</div>`);
    }).join('') + (typing ? '<div class="typing"><i></i><i></i><i></i></div>' : '') + (err ? `<div class="err">${esc(err)}</div>` : '');
    ms.scrollTop = ms.scrollHeight;
    dot.textContent = st.unread; dot.classList.toggle('on', st.unread > 0 && box.hidden);
  };
  const addTeam = list => {
    let n = 0;
    (list || []).forEach(m => { if (!st.msgs.some(x => x.r === 'h' && x.at === m.at && x.text === m.text)) { st.msgs.push({ r: 'h', text: m.text, at: m.at }); n++; } });
    if (list && list.length) st.seen = list[list.length - 1].at > (st.seen || '') ? list[list.length - 1].at : st.seen;
    if (n && box.hidden) st.unread += n;
    if (n) save();
    return n;
  };
  const lastAt = () => st.seen || (st.msgs.length ? st.msgs[st.msgs.length - 1].at : new Date().toISOString());

  const open = () => {
    box.hidden = false; peek.hidden = true; fab.classList.add('open'); st.unread = 0; save(); render();
    setTimeout(() => ta.focus(), 60); poll(); schedule();
  };
  const close = () => { box.hidden = true; fab.classList.remove('open'); render(); schedule(); };
  fab.onclick = () => box.hidden ? open() : close();
  $('.x').onclick = close;
  peek.onclick = e => { if (e.target.closest('button')) { peek.hidden = true; try { sessionStorage.setItem(KEY + '.peek', '1'); } catch (x) {} } else open(); };
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px'; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.onsubmit(e); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });

  form.onsubmit = async e => {
    e.preventDefault();
    const text = ta.value.trim(); if (!text || busy) return;
    busy = true; err = ''; sendBtn.disabled = true; ta.value = ''; ta.style.height = 'auto';
    const sentAt = new Date().toISOString(), after = lastAt();
    st.msgs.push({ r: 'u', text, at: sentAt }); save(); typing = true; render();
    try {
      const r = await call('web_chat', { text, after, page: location.href.slice(0, 200) });
      addTeam(r.team);
      if (r.reply) st.msgs.push({ r: 'b', text: r.reply, at: new Date().toISOString() });
      save();
    } catch (x) { err = x.message || 'Couldn\u2019t send. Please try again.'; ta.value = text; st.msgs.pop(); save(); }
    typing = false; busy = false; sendBtn.disabled = false; render(); ta.focus(); schedule();
  };

  const poll = async () => {
    if (busy || !st.msgs.length) return;
    try { const r = await call('web_poll', { after: lastAt() }); if (addTeam(r.team)) render(); } catch (e) {}
  };
  const schedule = () => {   // check for replies from the team: often while open, now and then while closed
    clearTimeout(pollT);
    if (!st.msgs.length) return;
    const recent = Date.now() - new Date(st.msgs[st.msgs.length - 1].at).getTime() < 24 * 36e5;
    if (!recent) return;
    pollT = setTimeout(async () => { if (!document.hidden) await poll(); schedule(); }, box.hidden ? 45000 : 8000);
  };

  const start = async () => {
    document.body.appendChild(host);
    render();
    try {
      info = await call('web_info');
      root.host.style.cssText = '--c:' + (/^#[0-9a-f]{6}$/i.test(info.color) ? info.color : '#13235c');
      $('.nm').textContent = info.business || 'Chat with us';
      const av = $('.av'); av.innerHTML = info.logo ? `<img src="${esc(info.logo)}" alt="">` : esc((info.business || 'C').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());
      render();
      try { window.dispatchEvent(new CustomEvent('ainexbot-chat-ready')); } catch (x) {}
      let peeked = false; try { peeked = !!sessionStorage.getItem(KEY + '.peek'); } catch (x) {}
      if (ds.open === '1' && !st.msgs.length) open();
      else if (!st.msgs.length && !peeked) setTimeout(() => { if (box.hidden) { $('.peek span').innerHTML = link(info.greeting); peek.hidden = false; } }, 4000);
      schedule();
    } catch (e) {
      console.warn('[Ainexbot chat]', e.message);
      host.remove();      // chat switched off or wrong key: show nothing
    }
  };
  window.AinexbotChat = { open: () => { if (host.isConnected) open(); }, close };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
