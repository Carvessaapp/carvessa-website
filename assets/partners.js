/* Partner spots on the website (picture 516 A, Dec 27, 2026, Loudjier: 'Start with the partner spots').
   Same table and rules as the app (partner_offers, migration 101): the public can only read rows that are switched on and
   have a link, so nothing shows until Loudjier signs up with a partner. One box after the answer, labeled PARTNER +
   'Carvessa may earn money', a 'Why this partner?' note, and a free choice. We send nothing personal: one anonymous
   tap count (app_events, screen 'partner:<id>', ver 'site'). Put <div class="pspot" data-spot="refi|preapproval|insurance|history"></div>
   where it goes; a page can hide or show it with CVP.gate(spot, on, note). */
(function () {
  var URL = 'https://psviaekoxhmwdijdnjjw.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_VWz6f0GXImnAGm-swjz30A_9XEjzb5F';
  var es = (document.documentElement.lang || '').indexOf('es') === 0;
  var W = function (en, sp) { return es ? sp : en; };
  var EARN = {
    refi: W('Carvessa may earn money if you get a loan. It never changes our estimates.', 'Carvessa puede ganar dinero si obtienes un préstamo. Nunca cambia nuestros estimados.'),
    preapproval: W('Carvessa may earn money if you get a loan. Any bank or credit union works.', 'Carvessa puede ganar dinero si obtienes un préstamo. Cualquier banco o cooperativa sirve.'),
    insurance: W('Carvessa may earn money for a quote. Your own insurer is fine too.', 'Carvessa puede ganar dinero por una cotización. Tu propia aseguradora también sirve.'),
    history: W('Carvessa may earn money if you buy a report. Many dealers give one free: ask first.', 'Carvessa puede ganar dinero si compras un reporte. Muchos concesionarios dan uno gratis: pregunta primero.')
  };
  var OTHER = {
    refi: W('Or call your own credit union and ask for a refinance quote.', 'O llama a tu propia cooperativa y pide una cotización para refinanciar.'),
    preapproval: W('Or ask your own bank or credit union for a pre-approval.', 'O pide una preaprobación a tu propio banco o cooperativa.'),
    insurance: W('Or ask your own insurer for a GAP quote.', 'O pide a tu propia aseguradora una cotización de GAP.'),
    history: W('Or ask the seller for a free history report.', 'O pide al vendedor un reporte de historial gratis.')
  };
  var WHY = W(['They pay Carvessa a small fee when you sign up. That keeps Carvessa free.', 'It never changes our numbers, picks or fair-price tags.', 'You can always use your own bank, insurer or dealer instead.', 'We don’t send them your name or details. You type them on their site.'],
              ['Le pagan a Carvessa una pequeña comisión cuando te registras. Así Carvessa sigue gratis.', 'Nunca cambia nuestros números, recomendaciones ni etiquetas de precio justo.', 'Siempre puedes usar tu propio banco, aseguradora o concesionario.', 'No les enviamos tu nombre ni tus datos. Tú los escribes en su sitio.']);

  var offers = null, gates = {}, notes = {};
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function pick(spot) {
    if (!offers) return null;
    var l = offers.filter(function (o) { return o.spot === spot && /^https:\/\//.test(o.url) && !(o.states && o.states.length); });
    l.sort(function (a, b) { return a.sort - b.sort; });
    return l[0] || null;
  }

  function device() {
    var k = 'carvessa:site-device', d = '';
    try { d = localStorage.getItem(k) || ''; } catch (e) { /* private mode */ }
    if (!/^[a-z0-9]{8,32}$/.test(d)) {
      d = Array.from({ length: 16 }, function () { return 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; }).join('');
      try { localStorage.setItem(k, d); } catch (e) { /* fine */ }
    }
    return d;
  }

  function count(id) {
    try {
      fetch(URL + 'app_events', { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ device: device(), session: device().slice(0, 12), platform: 'web', kind: 'tap', screen: ('partner:' + id).slice(0, 80), lang: es ? 'es' : 'en', ver: 'site' }) }).catch(function () {});
    } catch (e) { /* counting never blocks the link */ }
  }

  function draw() {
    document.querySelectorAll('.pspot[data-spot]').forEach(function (el) {
      var spot = el.getAttribute('data-spot'), o = pick(spot);
      if (!o || gates[spot] === false) { el.hidden = true; el.innerHTML = ''; return; }
      var t = es && o.title_es ? o.title_es : o.title, s = es && o.sub_es ? o.sub_es : o.sub, c = es && o.cta_es ? o.cta_es : o.cta;
      el.hidden = false;
      el.innerHTML = '<span class="ptag">' + W('PARTNER', 'SOCIO') + '</span>' +
        (notes[spot] ? '<p class="pnote">' + esc(notes[spot]) + '</p>' : '') +
        '<b class="pt">' + esc(t) + '</b>' + (s ? '<p class="ps">' + esc(s) + '</p>' : '') +
        '<a class="pb" href="' + esc(o.url) + '" target="_blank" rel="sponsored noopener">' + esc(c || o.name) + ' ↗</a>' +
        '<p class="pe">' + esc(EARN[spot] || '') + '</p>' +
        '<details class="pw"><summary>' + W('Why this partner?', '¿Por qué este socio?') + '</summary><ul>' + WHY.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>' +
        '<p class="po">' + esc(OTHER[spot] || '') + '</p>';
      el.querySelector('.pb').addEventListener('click', function () { count(o.id); });
    });
  }

  window.CVP = {
    /** Show or hide a spot from the page's own math (e.g. refinance only when it could save money), with an optional line. */
    gate: function (spot, on, note) { gates[spot] = !!on; notes[spot] = on ? note || '' : ''; draw(); }
  };

  (window.CVPq || []).forEach(function (g) { gates[g[0]] = !!g[1]; notes[g[0]] = g[1] ? g[2] || '' : ''; });
  if (!document.querySelector('.pspot[data-spot]')) return;
  fetch(URL + 'partner_offers?select=id,spot,name,title,sub,cta,url,states,title_es,sub_es,cta_es,sort&order=sort', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (l) { offers = Array.isArray(l) ? l : []; draw(); })
    .catch(function () { offers = []; draw(); });
})();
