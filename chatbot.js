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

  /* prices in the visitor's currency (the site's currency picker) */
  var A = window.AINEX || {}, money = A.money || function (u) { return '$' + u; };
  document.querySelectorAll('[data-usd]').forEach(function (el) { el.textContent = money(+el.dataset.usd); });
  var box = document.getElementById('cbPlans');
  if (box && A.PLANS) {
    var P = function (id) { return A.PLANS.find(function (p) { return p.id === id; }) || {}; }, lite = P('lite'), pro = P('pro'), E = A.ELITE || {};
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var card = function (o) {
      return '<div class="card cb-plan rv' + (o.hot ? ' hot' : '') + '">' + (o.badge ? '<span class="badge">' + o.badge + '</span>' : '') + '<h3>' + esc(o.name) + '</h3><p class="for">' + esc(o.for) + '</p>' +
        '<div class="amt">' + money(o.m) + '<small>/month</small></div><p class="setup">+ ' + money(o.s) + ' one-time setup' + (o.extra ? '<br>' + esc(o.extra) : '') + '</p>' +
        '<ul>' + o.feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<a class="btn ' + (o.hot ? 'cta' : 'sec') + ' lg block" href="' + o.href + '">' + esc(o.cta) + '</a></div>';
    };
    box.innerHTML = [
      card({ name: 'Lite', for: 'Your AI chatbot, answering 24/7', m: lite.monthly || 29, s: lite.setup || 99, href: 'signup.html?plan=lite', cta: 'Start Lite',
        feats: ['Messenger + Instagram DMs', 'Trained on your prices and FAQs', 'Taglish, English, Tagalog, Bisaya', 'Saves leads + email alerts', 'One friendly follow-up', 'Hands over to you', 'Your own 3D Bot Studio', 'Up to 500 chats a month'] }),
      card({ name: 'Pro', for: 'It books, texts and follows up too', m: pro.monthly || 79, s: pro.setup || 199, hot: true, badge: 'Most popular', href: 'signup.html?plan=pro', cta: 'Start Pro',
        feats: ['Everything in Lite', 'Books into your calendar + reminders', 'Unlimited chats', 'SMS + missed-call text back (GoHighLevel)', 'Leads, pipeline and inbox in one place', 'Weekly report'] }),
      card({ name: 'Elite', for: 'Ads, creatives and every system', m: E.monthly || 1499, s: E.setup || 999, extra: 'Ad spend paid by you · 3-month minimum', href: 'call.html', cta: 'Book a strategy call',
        feats: ['Everything in Pro + AI', 'Meta + Google ads run for you', '8 ad images + 4 short videos a month', 'Premium website or funnel', 'Messenger, Instagram and WhatsApp in one inbox', 'Monthly strategy call'] })
    ].join('');
    box.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  }
})();
