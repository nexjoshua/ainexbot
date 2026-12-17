/* Ainexbot — login.js : log-in page behaviour and mascot reactions */
(async () => {
'use strict';
const $ = s => document.querySelector(s);
const bot = Mascot.mount($('#bot'), { size: '190px', greet: 'Hi again!', lines: ['Welcome back!', 'Your leads missed you.', 'Ready when you are.'] });
const email = $('#email'), pw = $('#password'), err = $('#err');
if (!Auth.live) $('#modeNote').hidden = false;

/* opened from a "reset password" email: ask for a new password first */
if (Auth.live && Auth.recovering) {
  const f = $('#loginForm');
  f.innerHTML = `<h1 style="font-size:28px;text-align:center;margin-bottom:6px">Set a new password</h1><p class="mute" style="text-align:center;margin:0 0 26px">Choose a new password for your Ainexbot account.</p>
    <label class="field">New password<input class="input" id="np1" type="password" minlength="8" autocomplete="new-password" required></label>
    <label class="field">Type it again<input class="input" id="np2" type="password" minlength="8" autocomplete="new-password" required></label>
    <p class="err" id="err2" role="alert"></p><button class="btn lg block cta" id="npGo" type="submit">Save new password</button>`;
  bot.set('happy').say('Let’s get you back in!', 2500);
  f.addEventListener('submit', async e => {
    e.preventDefault(); e.stopImmediatePropagation();
    const a = $('#np1').value, b = $('#np2').value, er = $('#err2');
    if (a.length < 8) { er.textContent = 'Use at least 8 characters.'; return; }
    if (a !== b) { er.textContent = 'Those two passwords don’t match.'; bot.shake(); return; }
    const r = await Auth.setPassword(a);
    if (r.error) { er.textContent = r.error; bot.set('sad', 1600); return; }
    bot.set('happy').say('Saved! Opening your dashboard…', 0);
    setTimeout(() => location.replace(Auth.next), 900);
  }, true);
  return;
}
if (Auth.social) Auth.social($('#social'), 'Continue with', m => { err.textContent = m; bot.set('sad', 1600); });
if (/confirmed=1/.test(location.search)) { err.style.color = '#15803d'; err.textContent = 'Email confirmed! You can log in now.'; bot.set('happy', 2000); }

/* already logged in? go straight to the dashboard */
const already = await Auth.session();
if (already && already.demo) await Auth.signOut();          // leaving the demo: show the real login form
else if (already) {                                          // signed in: say so instead of jumping to the dashboard
  const f = $('#loginForm'), who = already.name || already.email || 'your account';
  f.innerHTML = `<h1 style="font-size:28px;text-align:center;margin-bottom:6px">You're signed in</h1>
    <p class="mute" style="text-align:center;margin:0 0 26px">Signed in as <b></b></p>
    <a class="btn lg block cta" href="${Auth.next}">Open dashboard</a>
    <button class="btn lg block sec" id="outBtn" type="button" style="margin-top:12px">Sign out</button>`;
  f.querySelector('b').textContent = who;
  bot.set('happy').say('Welcome back!', 2500);
  $('#outBtn').addEventListener('click', async e => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Signing out…'; await Auth.signOut(); location.replace('login.html'); });
  return;
}

bot.watch(email);
pw.addEventListener('focus', () => bot.set(pw.type === 'password' ? 'shy' : 'peek').hush());
pw.addEventListener('blur', () => bot.set(''));
$('#showPw').addEventListener('click', e => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  e.currentTarget.textContent = show ? 'Hide' : 'Show';
  e.currentTarget.setAttribute('aria-pressed', show);
  bot.set(show ? 'peek' : 'shy'); pw.focus();
});
$('#forgot').addEventListener('click', async e => {
  e.preventDefault();
  if (!email.value) { err.textContent = 'Type your email first, then tap “Forgot password?”.'; email.focus(); bot.set('wow', 1200); return; }
  const r = await Auth.reset(email.value);
  err.textContent = r.error || 'Check your inbox for a reset link.';
  bot.set(r.error ? 'sad' : 'happy', 1600);
});
$('#demoBtn').addEventListener('click', () => { Auth.demo(); bot.set('happy').say('Let’s take a look!', 0); setTimeout(() => location.href = 'app.html', 700); });
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault(); err.textContent = '';
  if (!/^\S+@\S+\.\S+$/.test(email.value) || !pw.value) { err.textContent = 'Please enter your email and password.'; bot.set('wow', 1200).shake(); return; }
  const btn = $('#go'); btn.disabled = true; btn.textContent = 'Logging in…';
  try {
    const r = await Auth.signIn(email.value, pw.value, $('#remember').checked);
    if (r.error) { err.textContent = r.error; bot.set('sad', 1800).shake().say('Hmm, that didn’t match.'); }
    else { bot.set('happy').say('Welcome back!', 0); setTimeout(() => location.href = Auth.next, 800); return; }
  } catch (x) { err.textContent = x.message; bot.set('sad', 1800); }
  btn.disabled = false; btn.textContent = 'Log in';
});
})();
