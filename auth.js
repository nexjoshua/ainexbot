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
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
    s.onload = () => { client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey); res(client); };
    s.onerror = () => rej(new Error('Could not load the login service. Check your connection.'));
    document.head.appendChild(s);
  });
}
const fromUser = u => u && ({ id: u.id, email: u.email, ...(u.user_metadata || {}) });
const here = page => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, page);

const Auth = {
  live,
  async signUp({ name, email, password, biz, phone, plan }) {
    email = String(email).trim().toLowerCase();
    if (live) {
      const c = await sb();
      const { data, error } = await c.auth.signUp({ email, password, options: { data: { name, biz, phone, plan }, emailRedirectTo: here('login.html?confirmed=1') } });
      if (error) return { error: error.message };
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
      if (error) return { error: 'That email and password don’t match.' };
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
    return error ? { error: error.message } : { ok: true };
  },
  async session() {
    const s = get(SESSION) || get(SESSION, sessionStorage);
    if (!live || (s && s.demo)) return s;
    const c = await sb();
    const { data } = await c.auth.getSession();
    return data.session ? { ...(s || {}), ...fromUser(data.session.user) } : null;   // account details from Supabase win, so plan changes show up
  },
  update(patch) { const s = get(SESSION) || {}; put(SESSION, { ...s, ...patch }); },
  async signOut() { if (live) { try { (await sb()).auth.signOut(); } catch (e) {} } del(SESSION); },
  /* password reset: the email link opens login.html with #...type=recovery */
  recovering: /type=recovery/.test(location.hash),
  async setPassword(password) {
    const c = await sb();
    const { error } = await c.auth.updateUser({ password });
    return error ? { error: error.message } : { ok: true };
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
  demo() { put(SESSION, { email: 'demo@ainexbot', name: '', biz: '', plan: 'Ainexbot Free', demo: true }); }
};
window.Auth = Auth;
})();
