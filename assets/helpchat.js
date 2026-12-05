// Home page help chat (picture 363, built Dec 5, 2026). Tap answers only, no typing, no AI.
// Steps come from the app's checked flows (app/src/data/light-help.ts), put in the page at build time as #hcdata.
// Every action is a real link: Google Maps "near me" searches, the carmaker's owner's manual, our help pages, early access.
(function () {
  var dataEl = document.getElementById('hcdata'), log = document.getElementById('msgs');
  if (!dataEl || !log) return;
  var D = JSON.parse(dataEl.textContent), FL = D.flows, ES = D.es;
  var lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  var MAP = { tire: 'tire', oil: 'oil', batt: 'battery', hot: 'temp' };
  var HELP = { tire: 'tire-pressure-light', oil: 'oil-pressure-light', battery: 'battery-light', temp: 'engine-overheating-light' };
  var UI = {
    en: { safe: 'SAFETY FIRST', step: 'STEP', app: 'Get the full chat in the app →', all: 'See all the steps', again: 'Start over',
      fine: 'General help, not a diagnosis. A mechanic can tell you for sure. Costs are rough estimates.',
      acts: { tow: 'Find a tow truck', shop: 'Find a repair shop', parts: 'Find an auto parts store', tires: 'Find a tire shop', air: 'Find air near me', gas: 'Find gas', dealer: 'Find a dealer', nhtsa: 'Check recalls', mycar: 'My car' } },
    es: { safe: 'PRIMERO LA SEGURIDAD', step: 'PASO', app: 'Abre el chat completo en la app →', all: 'Ver todos los pasos', again: 'Empezar de nuevo',
      fine: 'Ayuda general, no un diagnóstico. Un mecánico te lo puede confirmar. Los costos son estimados.',
      acts: { tow: 'Buscar una grúa', shop: 'Buscar un taller', parts: 'Buscar una tienda de repuestos', tires: 'Buscar una llantera', air: 'Buscar aire cerca', gas: 'Buscar gasolina', dealer: 'Buscar un concesionario', nhtsa: 'Revisar llamados a revisión', mycar: 'Mi carro' } }
  }[lang];
  var Q = { tow: 'tow truck', shop: 'auto repair shop', parts: 'auto parts store', tires: 'tire shop', air: 'air pump for tires', gas: 'gas station', dealer: 'car dealer service' };
  var CARS = { 'Toyota': ['Corolla', 'RAV4', 'Camry', 'Tacoma', 'Highlander', 'Sienna'], 'Honda': ['Civic', 'CR-V', 'Accord', 'Odyssey'], 'Chevy': ['Trax', 'Equinox', 'Silverado'], 'Ford': ['Maverick', 'Bronco', 'F-150'], 'Nissan': ['Versa'], 'Hyundai': ['Elantra', 'Kona'], 'Kia': ['K4', 'Telluride'], 'Subaru': ['Outback'], 'Jeep': ['Wrangler'], 'Ram': ['1500'], 'Buick': ['Encore GX'], 'Mitsubishi': ['Mirage'], 'Lexus': ['RX'], 'Cadillac': ['Escalade'], 'BMW': ['X5'], 'Mercedes-Benz': ['GLE', 'G-Class'], 'Land Rover': ['Range Rover'], 'Porsche': ['911'], 'Tesla': ['Model 3', 'Model Y'] };
  // Owner's manual pages checked Dec 5, 2026; other makes open a search for that car's manual.
  var MAN = { 'Toyota': 'https://www.toyota.com/owners/warranty-owners-manuals/', 'Honda': 'https://owners.honda.com/vehicle-information/manuals', 'Chevy': 'https://www.chevrolet.com/support/vehicle/manuals-guides', 'Nissan': 'https://www.nissanusa.com/owners/ownership/manuals-guides.html', 'Hyundai': 'https://owners.hyundaiusa.com/us/en/resources/manuals-warranties.html', 'Kia': 'https://owners.kia.com/content/owners/en/manuals.html', 'Subaru': 'https://www.subaru.com/owners/vehicle-resources.html', 'Mercedes-Benz': 'https://www.mbusa.com/en/owners/manuals', 'Buick': 'https://www.buick.com/support/vehicle/manuals-guides', 'Cadillac': 'https://www.cadillac.com/support/vehicle/manuals-guides' };
  var NODIP = { 'BMW': 1, 'Mercedes-Benz': 1, 'Porsche': 1, 'Land Rover': 1 };
  var CT = {
    en: { q: 'Which car is it? Tap the make.', m: 'Which model?', other: 'Other car', man: 'Open the owner’s manual', found: 'Found it', cant: 'I still can’t check',
      dip: function (c) { return ['On most ' + c + 's the dipstick has a bright yellow or orange loop handle. It sits near the front of the engine, often a little to one side.', 'Your owner’s manual shows the exact spot and the right oil (often printed on the oil cap too).']; },
      nodip: function (c) { return ['Most newer ' + c + 's have no dipstick. The oil level shows on the dashboard screen or in the car’s settings menu, with the engine running or right after.', 'Your owner’s manual shows exactly how to check it.']; },
      ev: function (c) { return ['The ' + c + ' is electric, so it has no engine oil to check. A red warning on the screen should be checked by Tesla Service. Don’t keep driving if the car tells you to stop.']; },
      gen: ['The dipstick usually has a bright yellow or orange loop handle near the front of the engine. Some newer cars have no dipstick and show the oil level on the dashboard instead.', 'Your owner’s manual shows the exact spot.'] },
    es: { q: '¿Qué carro es? Toca la marca.', m: '¿Qué modelo?', other: 'Otro carro', man: 'Abrir el manual del dueño', found: 'Lo encontré', cant: 'Todavía no puedo revisarlo',
      dip: function (c) { return ['En la mayoría de los ' + c + ' la varilla tiene un mango de aro amarillo o naranja. Está cerca del frente del motor, muchas veces un poco a un lado.', 'Tu manual del dueño muestra el lugar exacto y el aceite correcto (muchas veces también viene en la tapa del aceite).']; },
      nodip: function (c) { return ['La mayoría de los ' + c + ' más nuevos no tienen varilla. El nivel de aceite aparece en la pantalla del tablero o en el menú del carro, con el motor encendido o justo después.', 'Tu manual del dueño muestra exactamente cómo revisarlo.']; },
      ev: function (c) { return ['El ' + c + ' es eléctrico, así que no tiene aceite de motor que revisar. Una alerta roja en la pantalla la debe revisar el servicio de Tesla. No sigas manejando si el carro te dice que te detengas.']; },
      gen: ['La varilla casi siempre tiene un mango de aro amarillo o naranja cerca del frente del motor. Algunos carros nuevos no tienen varilla y muestran el nivel en el tablero.', 'Tu manual del dueño muestra el lugar exacto.'] }
  }[lang];
  var cur = null, n = 0, myMake = '';
  function t(s) { return lang === 'es' && ES[s] ? ES[s] : s; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function link(href, text, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(text) + ' ↗</a>'; }
  function maps(x) {
    if (x === 'nhtsa') return 'https://www.nhtsa.gov/recalls';
    var q = x === 'dealer' && myMake ? myMake + ' dealer service' : (Q[x] || 'auto repair shop');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + ' near me');
  }
  function manUrl(mk, md) { return MAN[mk] || ('https://www.google.com/search?q=' + encodeURIComponent((mk + ' ' + (md || '')).trim() + ' owner’s manual check engine oil')); }
  function tap(btnText, after) { return function (o) { return function () { o.remove(); log.appendChild(el('div', 'hc-me', esc(btnText))); after(); }; }; }
  function stepLabel() { n++; log.appendChild(el('div', 'hc-stp', UI.step + ' ' + n)); }
  function start() {
    var f = FL[cur]; n = 0; myMake = ''; log.innerHTML = '';
    if (f.safety) log.appendChild(el('div', 'hc-safe', '<b>' + UI.safe + '</b>' + esc(t(f.safety))));
    show(f.start);
  }
  function show(id) {
    if (cur === 'oil' && id === 'find') return askCar();
    var s = FL[cur].steps[id]; if (!s) return;
    stepLabel();
    log.appendChild(el('div', 'hc-bot' + (s.warn ? ' warn' : ''), (s.say || []).map(function (x) { return '<p>' + esc(t(x)) + '</p>'; }).join('')));
    if (s.acts && s.acts.length) log.appendChild(el('div', 'hc-acts', s.acts.filter(function (x) { return x !== 'mycar'; }).map(function (x) { return link(maps(x), UI.acts[x], x === 'tow' ? 'tow' : ''); }).join('')));
    if (s.options && s.options.length) {
      var o = el('div', 'hc-opts');
      s.options.forEach(function (op) { var b = el('button', null, esc(t(op.label))); b.type = 'button'; b.onclick = tap(t(op.label), function () { show(op.next); })(o); o.appendChild(b); });
      log.appendChild(o);
    } else end();
  }
  function end() {
    var e = el('div', 'hc-end');
    e.innerHTML = link(lang === 'es' ? '/es/#join' : '/#join', UI.app, 'a1').replace(' ↗', '').replace('target="_blank" rel="noopener"', '') +
      link((lang === 'es' ? '/es/ayuda/' : '/help/') + HELP[cur] + '/', UI.all, 'a2').replace(' ↗', '').replace('target="_blank" rel="noopener"', '');
    var again = el('button', 'a2', esc(UI.again)); again.type = 'button'; again.onclick = start; e.appendChild(again);
    log.appendChild(e); log.appendChild(el('div', 'hc-fine', esc(UI.fine)));
  }
  function askCar() {
    stepLabel(); log.appendChild(el('div', 'hc-bot', '<p>' + esc(CT.q) + '</p>'));
    var w = el('div', 'hc-cars');
    Object.keys(CARS).concat([CT.other]).forEach(function (mk) {
      var b = el('button', null, esc(mk)); b.type = 'button';
      b.onclick = tap(mk, function () { if (mk === CT.other) carAnswer('', ''); else pickModel(mk); })(w); w.appendChild(b);
    });
    log.appendChild(w);
  }
  function pickModel(mk) {
    var ms = CARS[mk];
    if (ms.length === 1) { log.lastChild.textContent = mk + ' ' + ms[0]; return carAnswer(mk, ms[0]); }
    log.appendChild(el('div', 'hc-bot', '<p>' + esc(CT.m) + '</p>'));
    var w = el('div', 'hc-cars');
    ms.forEach(function (m) { var b = el('button', null, esc(m)); b.type = 'button'; b.onclick = tap(mk + ' ' + m, function () { carAnswer(mk, m); })(w); w.appendChild(b); });
    log.appendChild(w);
  }
  function carAnswer(mk, md) {
    myMake = mk; var name = (mk + ' ' + md).trim();
    var say = !mk ? CT.gen : mk === 'Tesla' ? CT.ev(name) : NODIP[mk] ? CT.nodip(name) : CT.dip(name);
    log.appendChild(el('div', 'hc-bot', say.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('')));
    log.appendChild(el('div', 'hc-acts', link(manUrl(mk, md), CT.man + (mk ? ' · ' + mk : ''))));
    if (mk === 'Tesla') {
      log.appendChild(el('div', 'hc-acts', link(maps('tow'), UI.acts.tow, 'tow') + link('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Tesla service near me'), 'Tesla Service')));
      return end();
    }
    var o = el('div', 'hc-opts');
    [[CT.found, 'wait'], [CT.cant, 'cantcheck']].forEach(function (p) { var b = el('button', null, esc(p[0])); b.type = 'button'; b.onclick = tap(p[0], function () { show(p[1]); })(o); o.appendChild(b); });
    log.appendChild(o);
  }
  function play(k) {
    cur = MAP[k] || 'tire';
    document.querySelectorAll('#lights button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === k)); });
    start();
  }
  window.cvHelpPlay = play;
  document.getElementById('lights').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) play(b.getAttribute('data-l')); });
  var on = document.querySelector('#lights button[aria-pressed="true"]');
  play(on ? on.getAttribute('data-l') : 'tire');
})();
