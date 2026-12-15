/* =========================================================
   Ainexbot mascot — interactive SVG robot
   Usage:
     const bot = Mascot.mount(element, { lines: ['Hi!'], follow: true });
     bot.set('happy', 1500)   // states: happy, shy, peek, sad, wow, sleep, (none)
     bot.say('Hello!', 2000)
     bot.look(0.5, -0.2)      // -1..1 on each axis
     bot.wave(); bot.shake();
   ========================================================= */
(() => {
'use strict';
const SVG = `
<svg viewBox="0 0 240 262" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="mbShell" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f1f3"/><stop offset="1" stop-color="#d9d9de"/></radialGradient>
    <linearGradient id="mbVisor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1b1f"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <filter id="mbGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <ellipse class="shadow" cx="120" cy="252" rx="58" ry="7" fill="#000" opacity=".16"/>
  <g class="float">
    <!-- body -->
    <ellipse cx="120" cy="200" rx="50" ry="40" fill="#0d0d0e"/>
    <ellipse cx="120" cy="189" rx="50" ry="38" fill="url(#mbShell)"/>
    <circle cx="120" cy="180" r="7.5" fill="#0d0d0e"/>
    <path d="M104 206 h32" stroke="#0d0d0e" stroke-width="3" stroke-linecap="round" opacity=".85"/>
    <rect x="106" y="146" width="28" height="14" rx="6" fill="#0d0d0e"/>
    <!-- head -->
    <g class="head">
      <g class="antenna"><path d="M120 34 V12" stroke="#0d0d0e" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="9" r="9" fill="#0d0d0e"/><circle cx="117" cy="6" r="2.5" fill="#fff" opacity=".5"/></g>
      <circle cx="44" cy="96" r="17" fill="#0d0d0e"/><circle cx="44" cy="96" r="10" fill="none" stroke="#fff" stroke-width="3"/>
      <circle cx="196" cy="96" r="17" fill="#0d0d0e"/><circle cx="196" cy="96" r="10" fill="none" stroke="#fff" stroke-width="3"/>
      <ellipse cx="120" cy="94" rx="78" ry="64" fill="url(#mbShell)"/>
      <path d="M82 42 q38 -16 76 0" stroke="#d4d4d8" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="62" y="58" width="116" height="74" rx="34" fill="url(#mbVisor)"/>
      <path d="M150 64 q20 4 22 22" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".22"/>
      <g class="eyes" filter="url(#mbGlow)" fill="#fff" stroke="#fff" stroke-linecap="round">
        <g class="e-open"><g class="lids" style="transform-box:fill-box;transform-origin:center">
          <rect x="91" y="84" width="14" height="24" rx="7" stroke="none"/><rect x="135" y="84" width="14" height="24" rx="7" stroke="none"/></g></g>
        <g class="e-happy" fill="none" stroke-width="5.5"><path d="M87 102 q11 -16 22 0"/><path d="M131 102 q11 -16 22 0"/></g>
        <g class="e-closed" fill="none" stroke-width="5"><path d="M87 98 q11 8 22 0"/><path d="M131 98 q11 8 22 0"/></g>
        <g class="e-sad" stroke-width="4.5"><path d="M86 84 l20 -5" fill="none"/><path d="M134 79 l20 5" fill="none"/><rect x="92" y="92" width="12" height="15" rx="6" stroke="none"/><rect x="136" y="92" width="12" height="15" rx="6" stroke="none"/></g>
        <g class="e-wow" stroke="none"><circle cx="98" cy="96" r="10"/><circle cx="142" cy="96" r="10"/><circle cx="98" cy="96" r="4" fill="#0d0d0e"/><circle cx="142" cy="96" r="4" fill="#0d0d0e"/></g>
      </g>
      <g class="zz" fill="#0d0d0e" font-family="Inter,system-ui,sans-serif" font-weight="700"><text x="186" y="42" font-size="16">z</text><text x="200" y="26" font-size="22">Z</text></g>
    </g>
    <!-- hands (drawn last so they can cover the visor) -->
    <g class="hand hand-l" style="transform-box:fill-box;transform-origin:center"><circle cx="62" cy="190" r="15" fill="url(#mbShell)" stroke="#d4d4d8"/><path d="M50 199 q12 8 24 0" stroke="#0d0d0e" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g class="hand hand-r" style="transform-box:fill-box;transform-origin:center"><circle cx="178" cy="190" r="15" fill="url(#mbShell)" stroke="#d4d4d8"/><path d="M166 199 q12 8 24 0" stroke="#0d0d0e" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </g>
</svg>`;

const STATES = ['happy', 'shy', 'peek', 'sad', 'wow', 'sleep'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount(host, opts = {}) {
  const el = document.createElement('div');
  el.className = 'mascot';
  if (opts.size) el.style.setProperty('--size', opts.size);
  if (opts.bubble === 'left') el.classList.add('say-left');
  el.innerHTML = `<div class="say" role="status" aria-live="polite"></div>${SVG}`;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', opts.label || 'Ainexbot, the friendly robot mascot');
  host.appendChild(el);
  const svg = el.querySelector('svg'), eyes = el.querySelector('.eyes'), head = el.querySelector('.head'), bubble = el.querySelector('.say');
  let base = '', timer = 0, sayT = 0, locked = false, idle = 0;
  const ac = new AbortController();

  const api = {
    el,
    set(state, ms) {
      clearTimeout(timer);
      STATES.forEach(s => el.classList.remove('is-' + s));
      if (state) el.classList.add('is-' + state);
      if (ms) timer = setTimeout(() => api.set(base), ms); else base = state || '';
      return api;
    },
    say(text, ms = 2600) {
      clearTimeout(sayT); bubble.textContent = text; bubble.classList.add('on');
      if (ms) sayT = setTimeout(() => bubble.classList.remove('on'), ms);
      return api;
    },
    hush() { bubble.classList.remove('on'); return api; },
    look(nx, ny) {
      nx = Math.max(-1, Math.min(1, nx)); ny = Math.max(-1, Math.min(1, ny));
      eyes.style.transform = `translate(${nx * 11}px,${ny * 7}px)`;
      head.style.transform = `translate(${nx * 3}px,${ny * 2}px) rotate(${nx * 4}deg)`;
      return api;
    },
    lock(v) { locked = v; return api; },
    destroy() { ac.abort(); clearTimeout(timer); clearTimeout(sayT); clearTimeout(idle); el.remove(); },
    wave() { el.classList.remove('wave'); void el.offsetWidth; el.classList.add('wave'); setTimeout(() => el.classList.remove('wave'), 1200); return api; },
    shake() { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); return api; },
    /* eyes follow the caret while someone types in an input */
    watch(input) {
      const upd = () => {
        const r = input.getBoundingClientRect(), len = Math.min(1, (input.value.length || 0) / 34);
        lookAtPoint(r.left + 16 + len * (r.width - 32), r.top + r.height / 2);
      };
      input.addEventListener('input', upd); input.addEventListener('focus', () => { locked = true; upd(); });
      input.addEventListener('blur', () => { locked = false; });
      return api;
    }
  };

  function lookAtPoint(x, y) {
    const r = svg.getBoundingClientRect();
    const cx = r.left + r.width * .5, cy = r.top + r.height * .36;
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    api.look(dx / d * k, dy / d * k);
  }
  api.lookAtPoint = lookAtPoint;

  if (opts.follow !== false && !reduce) {
    addEventListener('pointermove', e => {
      if (!locked) lookAtPoint(e.clientX, e.clientY);
      clearTimeout(idle);
      if (el.classList.contains('is-sleep')) api.set(base);
      if (opts.sleep) idle = setTimeout(() => api.set('sleep'), opts.sleep);
    }, { passive: true, signal: ac.signal });
  }
  /* blink every few seconds */
  if (!reduce) (function blink() { setTimeout(() => { if (ac.signal.aborted) return; el.classList.add('blink'); setTimeout(() => { el.classList.remove('blink'); blink(); }, 140); }, 2200 + Math.random() * 3200); })();

  /* click / tap: happy hop + a line */
  const lines = opts.lines || ['Hi! I’m Ainexbot.', 'I reply to leads in seconds.', 'Let’s grow your business!', 'Beep boop. Bookings incoming!'];
  let li = 0;
  svg.addEventListener('click', () => { api.set('happy', 1400).say(lines[li++ % lines.length]); if (opts.onClick) opts.onClick(); });
  el.addEventListener('mouseenter', () => { if (opts.waveOnHover !== false) api.wave(); });
  if (opts.greet) setTimeout(() => { api.wave().say(opts.greet, 3200); }, opts.greetDelay || 700);
  return api;
}
window.Mascot = { mount };
})();
