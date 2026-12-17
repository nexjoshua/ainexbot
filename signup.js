/* Ainexbot — signup.js : two-step sign-up with mascot reactions */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const { PLANS, contact } = window.AINEX;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bot = Mascot.mount($('#bot'), { size: 'min(260px,46vw)', greet: 'Let’s set you up!', lines: ['Almost there!', 'I can’t wait to meet your leads.', 'Beep boop!'] });
if (!Auth.live) $('#modeNote').hidden = false;
if (Auth.social && Auth.social($('#social'), 'Sign up with', m => { $('#err').textContent = m; bot.set('sad', 1600); })) $('#socialWrap').hidden = false;

let step = 1;
const want = new URLSearchParams(location.search).get('plan');
let plan = (PLANS.find(p => p.id === want) || PLANS[0]).name;
const f = { biz: $('#biz'), name: $('#name'), email: $('#email'), phone: $('#phone'), pw: $('#password') };
[f.biz, f.name, f.email, f.phone].forEach(i => bot.watch(i));
f.name.addEventListener('blur', () => { const n = f.name.value.trim().split(' ')[0]; if (n) bot.set('happy', 1300).say(`Nice to meet you, ${n}!`); });
f.biz.addEventListener('blur', () => { if (f.biz.value.trim()) bot.say(`${f.biz.value.trim()} sounds great.`); });
f.pw.addEventListener('focus', () => bot.set(f.pw.type === 'password' ? 'shy' : 'peek').hush());
f.pw.addEventListener('blur', () => bot.set(''));
f.pw.addEventListener('input', () => {
  const v = f.pw.value, score = (v.length >= 8) + /[A-Z]/.test(v) + /\d/.test(v) + /[^A-Za-z0-9]/.test(v) + (v.length >= 12);
  $('#strength').textContent = !v ? 'Use 8 or more characters.' : v.length < 8 ? `${8 - v.length} more character${v.length === 7 ? '' : 's'} to go.` : ['Okay password.', 'Okay password.', 'Good password.', 'Strong password.', 'Very strong password.', 'Very strong password.'][score];
});
$('#showPw').addEventListener('click', e => { const s = f.pw.type === 'password'; f.pw.type = s ? 'text' : 'password'; e.currentTarget.textContent = s ? 'Hide' : 'Show'; e.currentTarget.setAttribute('aria-pressed', s); bot.set(s ? 'peek' : 'shy'); f.pw.focus(); });

function render() {
  $('#step1').hidden = step !== 1; $('#step2').hidden = step !== 2; $('#done').hidden = step !== 3;
  $('#st1').classList.toggle('on', step === 1); $('#st2').classList.toggle('on', step >= 2);
  $('#back').hidden = step !== 2;
  $('#next').textContent = ['', 'Next: choose your plan', 'Create my workspace', 'Go to my dashboard'][step];
  if (step === 2) $('#plans').innerHTML = PLANS.map(p => `<label><input type="radio" name="plan" value="${esc(p.name)}" ${plan === p.name ? 'checked' : ''}><span><b>${esc(p.name)}</b><span>${esc(p.feats[0])}</span></span><span class="pr">${esc(window.AINEX.planPrice(p) + (p.monthly ? '/mo' : ''))}</span></label>`).join('');
}
$('#back').addEventListener('click', () => { step = 1; render(); });
document.addEventListener('change', e => { if (e.target.name === 'plan') { plan = e.target.value; bot.set(plan === PLANS[0].name ? 'happy' : 'wow', 900); } });

$('#suForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('#err'); err.textContent = '';
  if (step === 1) {
    if (!f.biz.value.trim() || !f.name.value.trim()) { err.textContent = 'Please add your business name and full name.'; bot.set('wow', 1200).shake(); return; }
    if (!/^\S+@\S+\.\S+$/.test(f.email.value)) { err.textContent = 'Please enter a valid email.'; bot.set('wow', 1200).shake(); f.email.focus(); return; }
    if (f.pw.value.length < 8) { err.textContent = 'Your password needs at least 8 characters.'; bot.set('sad', 1200).shake(); f.pw.focus(); return; }
    step = 2; render(); bot.say('Pick the plan that fits.'); return;
  }
  if (step === 2) {
    const btn = $('#next'); btn.disabled = true; btn.textContent = 'Creating your workspace…';
    try {
      const r = await Auth.signUp({ name: f.name.value.trim(), email: f.email.value, password: f.pw.value, biz: f.biz.value.trim(), phone: f.phone.value.trim(), plan: PLANS[0].name, wants: plan === PLANS[0].name ? '' : plan });   // everyone starts on Free; paid plans switch on after the invoice is paid
      btn.disabled = false;
      if (r.error) { err.textContent = r.error; bot.set('sad', 1800).shake(); step = 1; render(); return; }
      step = 3; render();
      const first = f.name.value.trim().split(' ')[0];
      $('#title').textContent = 'Welcome to Ainexbot!'; $('#lead').textContent = `Your workspace for ${f.biz.value.trim()} is ready.`;
      $('#doneTitle').textContent = `You’re in, ${first}!`;
      $('#doneText').textContent = r.confirm ? 'Check your inbox to confirm your email, then log in.' : plan === PLANS[0].name ? 'Your free workspace is ready.' : `Your free account is ready. Open Plan & billing in your dashboard to get your ${plan} invoice, or message us on WhatsApp.`;
      if (plan !== PLANS[0].name) { const w = $('#waBtn'); w.hidden = false; w.href = `https://wa.me/${contact.wa}?text=${encodeURIComponent(`Hi Ainexbot! I just signed up (${f.biz.value.trim()}) and I'd like to start the ${plan} plan.`)}`; }
      if (r.confirm) { $('#next').textContent = 'Go to log in'; step = 4; }
      bot.set('happy').say('Woohoo! Welcome aboard!', 0);
    } catch (x) { err.textContent = x.message; btn.disabled = false; render(); }
    return;
  }
  location.href = step === 4 ? 'login.html' : 'app.html';
});
render();
})();
