/* Ainexbot — login.js : log-in page behaviour and mascot reactions */
(async () => {
'use strict';
const $ = s => document.querySelector(s);
const bot = Mascot.mount($('#bot'), { size: '190px', greet: 'Hi again!', lines: ['Welcome back!', 'Your leads missed you.', 'Ready when you are.'] });
const email = $('#email'), pw = $('#password'), err = $('#err');
if (!Auth.live) $('#modeNote').hidden = false;

/* already logged in? go straight to the dashboard */
if (await Auth.session()) { location.replace('app.html'); return; }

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
    else { bot.set('happy').say('Welcome back!', 0); setTimeout(() => location.href = 'app.html', 800); return; }
  } catch (x) { err.textContent = x.message; bot.set('sad', 1800); }
  btn.disabled = false; btn.textContent = 'Log in';
});
})();
