/* =========================================================
   Ainexbot — auth.js
   One small login/sign-up layer with two modes:
   1) DEMO (default): accounts live in this browser only.
   2) SUPABASE: real accounts, free tier. Add your keys in config.js.
   Pages call: Auth.signUp(), Auth.signIn(), Auth.session(),
               Auth.signOut(), Auth.demo()
   ========================================================= */
(() => {
'use strict';
const cfg = window.AINEX || {};
const live = !!(cfg.supabaseUrl && cfg.supabaseKey);
const USERS = 'ainexbot.users', SESSION = 'ainexbot.session';
const get = (k, store = localStorage) => { try { return JSON.parse(store.getItem(k)); } catch (e) { return null; } };
const put = (k, v, store = localStorage) => { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} };
const del = k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} };

async function hash(text) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h;
}

let client = null;
function sb() {
  if (client) return Promise.resolve(client);
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
    s.onload = () => { client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey); res(client); };
    s.onerror = () => rej(new Error('Could not load the login service. Check your connection.'));
    document.head.appendChild(s);
  });
}
const fromUser = u => u && ({ id: u.id, email: u.email, ...(u.user_metadata || {}), name: (u.user_metadata || {}).name || (u.user_metadata || {}).full_name || '', plan: (u.app_metadata || {}).plan || 'Ainexbot Free' });   // the real plan lives in app metadata (only the admin can set it)
const SOCIAL = {
  google: { name: 'Google', icon: '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' },
  facebook: { name: 'Facebook', icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M15.1 12.8h-2.3V21h-3.3v-8.2H7.9V10h1.6V8.3c0-2.3 1-3.6 3.6-3.6h2.1v2.8h-1.3c-1 0-1.1.4-1.1 1.1V10h2.4l-.1 2.8z"/></svg>' }
};
/* turn Supabase's technical messages into plain ones */
const friendly = (m = '') => {
  if (/rate limit|too many/i.test(m)) return 'Too many emails were sent from Ainexbot in the last hour. Please try again later, or use Google.';
  if (/already registered|already been registered|already exists/i.test(m)) return 'An account with this email already exists. Try logging in instead.';
  if (/not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox and spam folder for the link from Ainexbot.';
  if (/invalid login|invalid credentials/i.test(m)) return 'That email and password don’t match.';
  if (/password.*(short|least|weak)/i.test(m)) return 'Please use a stronger password: at least 8 characters.';
  if (/signups? not allowed|signup.*disabled/i.test(m)) return 'New sign-ups are paused right now. Please message us on WhatsApp.';
  if (/fetch|network|load the login/i.test(m)) return 'We couldn’t reach the login service. Check your connection and try again.';
  return m || 'Something went wrong. Please try again.';
};
const here = page => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, page);

const Auth = {
  live,
  /* where to go after logging in: only pages on this list are allowed */
  next: (new URLSearchParams(location.search).get('next') === 'admin.html') ? 'admin.html' : 'app.html',
  async signUp({ name, email, password, biz, phone, plan, wants }) {
    email = String(email).trim().toLowerCase();
    if (live) {
      const c = await sb();
      const { data, error } = await c.auth.signUp({ email, password, options: { data: { name, biz, phone, plan, wants: wants || '' }, emailRedirectTo: here('login.html?confirmed=1') } });
      if (error) return { error: friendly(error.message) };
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) return { error: friendly('already registered') };   // Supabase hides existing accounts this way
      if (!data.session) return { ok: true, confirm: true };
      put(SESSION, { email, name, biz, phone, plan, fresh: true });
      return { ok: true };
    }
    const users = get(USERS) || {};
    if (users[email]) return { error: 'An account with this email already exists. Try logging in.' };
    const salt = Math.random().toString(36).slice(2);
    users[email] = { name, biz, phone, plan, salt, hash: await hash(salt + password) };
    put(USERS, users);
    put(SESSION, { email, name, biz, phone, plan, fresh: true });
    return { ok: true };
  },
  async signIn(email, password, remember = true) {
    email = String(email).trim().toLowerCase();
    if (live) {
      const c = await sb();
      const { data, error } = await c.auth.signInWithPassword({ email, password });
      if (error) return { error: friendly(error.message) };
      put(SESSION, fromUser(data.user), remember ? localStorage : sessionStorage);
      return { ok: true };
    }
    const u = (get(USERS) || {})[email];
    if (!u || u.hash !== await hash(u.salt + password)) return { error: 'That email and password don’t match.' };
    put(SESSION, { email, name: u.name, biz: u.biz, phone: u.phone, plan: u.plan }, remember ? localStorage : sessionStorage);
    return { ok: true };
  },
  async reset(email) {
    if (!live) return { error: 'Password reset works once real accounts are switched on.' };
    const c = await sb();
    const { error } = await c.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: here('login.html') });
    return error ? { error: friendly(error.message) } : { ok: true };
  },
  async session() {
    const s = get(SESSION) || get(SESSION, sessionStorage);
    if (!live || (s && s.demo)) return s;
    const c = await sb();
    const { data } = await c.auth.getSession();
    return data.session ? { ...(s || {}), ...fromUser(data.session.user) } : null;   // account details from Supabase win, so plan changes show up
  },
  update(patch) { const s = get(SESSION) || {}; put(SESSION, { ...s, ...patch }); },
  async signOut() {
    del(SESSION);
    if (live) { try { await (await sb()).auth.signOut({ scope: 'local' }); } catch (e) {} }
    try { Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}   // make sure the Supabase session is gone even if the call failed
  },
  /* password reset: the email link opens login.html with #...type=recovery */
  recovering: /type=recovery/.test(location.hash),
  async setPassword(password) {
    const c = await sb();
    const { error } = await c.auth.updateUser({ password });
    return error ? { error: friendly(error.message) } : { ok: true };
  },
  /* each user's dashboard data, saved in the "workspaces" table (see supabase-setup.sql) */
  async loadData() {
    if (!live) return null;
    const s = get(SESSION) || get(SESSION, sessionStorage);
    if (s && s.demo) return null;
    const c = await sb();
    const { data: ses } = await c.auth.getSession();
    if (!ses.session) return null;
    const { data, error } = await c.from('workspaces').select('data').eq('user_id', ses.session.user.id).maybeSingle();
    if (error) { console.warn('[auth] load failed:', error.message); return null; }
    return data ? data.data : null;
  },
  async saveData(obj) {
    if (!live) return;
    const s = get(SESSION) || get(SESSION, sessionStorage);
    if (s && s.demo) return;
    const c = await sb();
    const { data: ses } = await c.auth.getSession();
    if (!ses.session) return;
    const { error } = await c.from('workspaces').upsert({ user_id: ses.session.user.id, data: obj, updated_at: new Date().toISOString() });
    if (error) console.warn('[auth] save failed:', error.message);
  },
  /* Google / Facebook sign-in. Turn each one on in Supabase first.
     Which buttons show: AINEX.oauth in config.js, e.g. ['google', 'facebook']. Default: Google only. */
  providers: live ? (Array.isArray(cfg.oauth) ? cfg.oauth : ['google']).filter(p => SOCIAL[p]) : [],
  async oauth(provider) {
    const c = await sb();
    const { error } = await c.auth.signInWithOAuth({ provider, options: { redirectTo: here(Auth.next) } });
    return error ? { error: friendly(error.message) } : { ok: true };
  },
  /* draws the buttons into an element; onError(message) shows problems */
  social(el, label, onError) {
    if (!el || !Auth.providers.length) return false;
    el.innerHTML = Auth.providers.map(p => `<button class="btn sec lg block social-btn" type="button" data-oauth="${p}">${SOCIAL[p].icon}<span>${label} ${SOCIAL[p].name}</span></button>`).join('');
    el.hidden = false;
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-oauth]'); if (!b) return;
      b.disabled = true; b.querySelector('span').textContent = 'Opening ' + SOCIAL[b.dataset.oauth].name + '…';
      try { const r = await Auth.oauth(b.dataset.oauth); if (r.error) throw new Error(r.error); }
      catch (x) { b.disabled = false; b.querySelector('span').textContent = label + ' ' + SOCIAL[b.dataset.oauth].name; if (onError) onError(x.message); }
    });
    return true;
  },
  /* admin page: calls the protected functions from admin-setup.sql */
  async rpc(fn, args) {
    if (!live) return { error: 'Real accounts are not switched on (config.js).' };
    const c = await sb();
    const { data, error } = await c.rpc(fn, args || {});
    return error ? { error: error.message } : { data };
  },
  /* the Supabase client, for the admin Guides tab (private file storage) */
  async client() { return live ? sb() : null; },
  async isAdmin() {
    if (!live) return false;
    const s = await Auth.session();
    if (!s || s.demo) return false;
    const r = await Auth.rpc('is_admin');
    return r.data === true;
  },
  demo() { del(SESSION); put(SESSION, { email: 'demo@ainexbot', name: '', biz: '', plan: 'Ainexbot Free', demo: true }, sessionStorage); }   // demo lasts until the tab is closed
};
window.Auth = Auth;
})();
