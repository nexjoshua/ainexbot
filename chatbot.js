/* Animated Messenger demo (homepage + chatbot.html) and the currency switch on chatbot.html */
(function () {
  var SCRIPTS = [
    [['u', 'hm po yung haircut?'], ['b', 'Hi Ana! 😊 Haircut po ay ₱250, with blow-dry ₱350. Gusto niyo po bang mag-book?'], ['u', 'sige po bukas ng hapon'], ['b', 'May free slots po bukas: 1:00, 2:30 at 4:00 PM. Alin po ang okay sa inyo?'], ['u', '2:30 po'], ['ev', '✓ Booked · Tomorrow 2:30 PM'], ['b', 'Done po! Booked na kayo bukas 2:30 PM. Ire-remind ko po kayo bago ang appointment 💇‍♀️']],
    [['u', 'Hi, do you deliver to Pasig?'], ['b', 'Hi! Yes, we deliver to Pasig via Lalamove. The fee depends on distance, usually ₱80–₱150.'], ['u', 'how much is the party tray?'], ['b', 'The party tray for 10 is ₱2,499. Please order 1 day ahead. Can I get your name and mobile number to reserve one?'], ['u', 'Mark, 0917 123 4567'], ['ev', '✓ Lead saved · Owner notified'], ['b', 'Thanks Mark! Our team will confirm your order shortly. 🍣']],
    [['u', 'bot ka ba?'], ['b', 'Opo, virtual assistant po ako ng shop 😊 Kung gusto niyo po, pwede ko kayong ikonek sa team namin.'], ['u', 'pwede discount?'], ['b', 'Si Ma’am Kim na po ang sasagot dito, saglit lang po! 🙏'], ['ev', '👤 Handed over to the owner']]
  ];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-aic-chat]').forEach(function (box) {
    var s = 0, i = 0, timer = null, visible = false;
    function add(kind, text) {
      var m = document.createElement('div'); m.className = 'aic-m ' + kind;
      if (kind === 't') m.innerHTML = '<i></i><i></i><i></i>'; else m.textContent = text;
      box.appendChild(m); while (box.children.length > 7) box.removeChild(box.firstChild); return m;
    }
    function step() {
      if (!visible) { timer = null; return; }
      var sc = SCRIPTS[s];
      if (i >= sc.length) { timer = setTimeout(function () { box.innerHTML = ''; s = (s + 1) % SCRIPTS.length; i = 0; step(); }, 3200); return; }
      var row = sc[i++];
      if (row[0] === 'b') { var t = add('t'); timer = setTimeout(function () { t.remove(); add('b', row[1]); timer = setTimeout(step, 1500); }, 900); }
      else { add(row[0], row[1]); timer = setTimeout(step, row[0] === 'ev' ? 1200 : 1000); }
    }
    if (reduce) { SCRIPTS[0].forEach(function (r) { add(r[0], r[1]); }); return; }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !timer) step(); }, { threshold: .25 }).observe(box);
  });

  var cur = document.querySelector('.cb-cur');
  if (cur) {
    var set = function (c) {
      cur.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === c); b.setAttribute('aria-pressed', b.dataset.c === c); });
      document.querySelectorAll('[data-php]').forEach(function (el) { el.textContent = el.dataset[c]; });
      try { localStorage.setItem('ainexbot.cbcur', c); } catch (e) {}
    };
    cur.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.c); });
    var saved = null; try { saved = localStorage.getItem('ainexbot.cbcur'); } catch (e) {}
    if (!saved) { var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} saved = tz === 'Asia/Manila' ? 'php' : 'usd'; }
    set(saved);
  }
})();
