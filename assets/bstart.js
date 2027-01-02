// Carvessa for Business builder (picture 424 B, Dec 18, 2026). 4 steps: find your business → pick a design →
// color and logo → live preview of the REAL site page (biz-demo.js preview mode reads carvessa:bstart:v1).
// Everything stays in this browser until "Make it mine, free": then it goes into the sign-up draft (same keys as try.js).
(function () {
  'use strict';
  var root = document.getElementById('bt'); if (!root) return;
  // Dark glass builder with a live phone (picture 493 A, Dec 25, 2026, Loudjier: 'Build the dark glass builder with the live phone').
  document.documentElement.classList.add('btdark');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, FX = '';
  (function () {
    if (RM) return; var g = document.createElement('div'); g.className = 'bt-pglow'; g.setAttribute('aria-hidden', 'true'); document.body.insertBefore(g, document.body.firstChild);
    var raf = 0, px = 0, py = 0, upd = function () { raf = 0; g.style.setProperty('--px', px + 'px'); g.style.setProperty('--py', py + 'px'); };
    var mv = function (x, y) { px = x; py = y; if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('pointermove', function (e) { mv(e.clientX, e.clientY); }, { passive: true }); addEventListener('pointerdown', function (e) { mv(e.clientX, e.clientY); }, { passive: true });
  })();
  var D = JSON.parse(root.getAttribute('data-designs') || '[]');  // [id, name, for, free]
  var DOF = {}; D.forEach(function (d) { DOF[d[0]] = d; });
  var KEY = 'carvessa:bstart:v1', q = new URLSearchParams(location.search);
  // Their own web address (Dec 19, 2026): empty = made from the name; else 3-40 letters, numbers or dashes (the database checks it again).
  var slugAuto = function (n) { return (n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50); };
  var slugClean = function (v) { return (v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').replace(/-{2,}/g, '-').slice(0, 40); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // Spanish (picture 450 #1, Dec 22, 2026): /es/negocios/empezar/ is the same builder with <html lang="es">.
  var ES = document.documentElement.lang === 'es';
  var ESW = [['What’s your business called?', '¿Cómo se llama su negocio?'], ['We look it up on the map and fill in the rest. Nothing is public until you sign up.', 'Lo buscamos en el mapa y llenamos el resto. Nada es público hasta que se registre.'],
    ['>Business name<', '>Nombre del negocio<'], ['What kind of business?', '¿Qué tipo de negocio?'], ['Your web address (optional: pick your own, shorter one)', 'Su dirección web (opcional: elija una propia, más corta)'],
    ['Leave it empty to use your name. 3 to 40 letters, numbers or dashes.', 'Déjela vacía para usar su nombre. De 3 a 40 letras, números o guiones.'], ['At least 3 letters or numbers.', 'Al menos 3 letras o números.'], ['Your page: ', 'Su página: '],
    ['City (optional)', 'Ciudad (opcional)'], ['Phone (optional)', 'Teléfono (opcional)'], ['Next: pick a design ›', 'Siguiente: elija un diseño ›'], ['‹ Back', '‹ Atrás'],
    ['<h1>Pick a design</h1>', '<h1>Elija un diseño</h1>'], ['>Made for you<', '>Hechos para usted<'], ['>More designs<', '>Más diseños<'],
    [' is a Pro design.</b> Try it here. It goes live with Pro ($99 a year for shops, $199 for dealers). Until then your site uses ', ' es un diseño Pro.</b> Pruébelo aquí. Se publica con Pro ($99 al año para talleres, $199 para concesionarios). Hasta entonces su sitio usa '],
    [', and you can switch any time.</p>', ', y puede cambiarlo cuando quiera.</p>'], ['Next: color and logo ›', 'Siguiente: color y logo ›'], ['Your color and logo', 'Su color y logo'],
    ['One color for your buttons and header. We keep the words easy to read.', 'Un color para sus botones y el encabezado. Mantenemos las letras fáciles de leer.'],
    ['Any color ', 'Cualquier color '], ['Logo (optional)', 'Logo (opcional)'], ['＋ Add your logo', '＋ Agregue su logo'], ['>Remove<', '>Quitar<'], ['alt="Your logo"', 'alt="Su logo"'],
    ['>Look<', '>Estilo<'], ['>Bold<', '>Fuerte<'], ['>Clean<', '>Limpio<'], ['>Night<', '>Noche<'], ['Some designs have their own dark look (', 'Algunos diseños tienen su propio estilo oscuro ('],
    ['See my site ›', 'Ver mi sitio ›'], ['<h1>Your site</h1>', '<h1>Su sitio</h1>'], ['(your address after sign-up)', '(su dirección después de registrarse)'],
    ['>Computer<', '>Computadora<'], ['>Phone<', '>Teléfono<'], ['title="Preview of your site"', 'title="Vista previa de su sitio"'], ['Like it? Make it yours.', '¿Le gusta? Hágalo suyo.'],
    ['Free · sign up in a minute · we confirm you’re the owner, then it goes live.', 'Gratis · regístrese en un minuto · confirmamos que usted es el dueño y se publica.'], ['Make it mine, free →', 'Hacerlo mío, gratis →'],
    ['Is this your business? Tap it to fill in the rest.', '¿Es este su negocio? Tóquelo para llenar el resto.'], ['Not listed? Just keep typing and tap Next.', '¿No aparece? Siga escribiendo y toque Siguiente.'],
    ['aria-label="Live preview of your site"', 'aria-label="Vista previa en vivo de su sitio"'], ['>Live preview<', '>Vista previa en vivo<'], ['">Call</span>', '">Llamar</span>'], ['<span>Directions</span>', '<span>Cómo llegar</span>'], ['<span>Website</span>', '<span>Sitio web</span>'],
    ['<b>Open today</b>', '<b>Abierto hoy</b>'], ['<b>Services</b>', '<b>Servicios</b>'], ['Your services and prices', 'Sus servicios y precios'], ['<b>★ Founding Atlanta Shop</b>One of the first on Carvessa', '<b>★ Negocio fundador de Atlanta</b>Uno de los primeros en Carvessa'],
    ['Design: <b>', 'Diseño: <b>'], [' · you’ll see it full size in step 4', ' · lo verá en tamaño completo en el paso 4'],
    ['>FREE<', '>GRATIS<'], ['What kind of business is it?', '¿Qué tipo de negocio es?'], ['placeholder="Oil change, locksmith, car audio…"', 'placeholder="Cambio de aceite, cerrajero, audio para carro…"'], ['>Your business<', '>Su negocio<'], [' · <b>', ' · <b>']];
  var tx = function (h) {
    if (!ES) return h;
    h = h.replace(/aria-label="Step (\d) of 4"/, 'aria-label="Paso $1 de 4"').replace(/Made for a (.*?) first\. You’ll see it with your name in step 4, and you can switch any time\./, 'Primero, los hechos para: $1. Lo verá con su nombre en el paso 4 y puede cambiarlo cuando quiera.');
    ESW.forEach(function (p) { h = h.split(p[0]).join(p[1]); });
    return h;
  };
  var KINDS = [['repair', 'Repair shop'], ['tires', 'Tire shop'], ['dealer', 'Car dealer'], ['body', 'Body shop'], ['tow', 'Towing'], ['detail', 'Detailing'], ['wash', 'Car wash'], ['mobile_wash', 'Mobile car wash'], ['mobile_mech', 'Mobile mechanic'], ['glass', 'Auto glass'], ['tint', 'Window tint'], ['credit_union', 'Credit union'], ['insurance', 'Insurance'], ['other', 'Other']];
  // Business-kind icons (picture 482 A, Dec 24, 2026): our own line drawings in soft color squares.
  var KICON = {"repair": ["<path d=\"M14.5 5.5a4 4 0 0 0-5 5L4 16l1.8 1.8 2.2 2.2 5.5-5.5a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z\"/>", "#E3ECFA", "#1F5FBF"], "tires": ["<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3.5v5.5M12 15v5.5M3.5 12H9M15 12h5.5M6 6l3.9 3.9M14.1 14.1L18 18M18 6l-3.9 3.9M9.9 14.1L6 18\"/>", "#ECEEF2", "#2B3440"], "dealer": ["<g transform=\"translate(0 6) scale(0.72)\" stroke-width=\"2.64\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M14 2.5h7v7l-5.5 5.5-7-7z\"/><circle cx=\"18.2\" cy=\"5.3\" r=\".7\"/>", "#FFF1D6", "#8A6420"], "body": ["<g transform=\"translate(0 6) scale(0.72)\" stroke-width=\"2.64\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M17.5 2.5l3.5 3.5-4.5 4.5-3.5-3.5zM19.3 4.3l2.2-2.2M13.5 8.5l-2.5 1 1-2.5\"/>", "#FDE7E7", "#B3412F"], "tow": ["<path d=\"M2 17V9h7l3 4h3v4\"/><path d=\"M15 13l5-7 2 2\"/><path d=\"M20 6v6\"/><path d=\"M20 12a1.5 1.5 0 1 1-1.5 1.5\"/><circle cx=\"6\" cy=\"17.5\" r=\"2\"/><circle cx=\"13\" cy=\"17.5\" r=\"2\"/><path d=\"M8 17.5h3M2 17.5h2\"/>", "#FFEBD9", "#B4500C"], "detail": ["<g transform=\"translate(1.2 5) scale(0.9)\" stroke-width=\"2.11\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M18.5 1.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8zM5.5 1.8l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z\"/>", "#F1E8FF", "#6A3FC0"], "wash": ["<g transform=\"translate(1.2 5) scale(0.9)\" stroke-width=\"2.11\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M7 1.5c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4zM12 1c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4zM17 1.5c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4z\"/>", "#DDF3FB", "#0E7490"], "mobile_wash": ["<path d=\"M2 16V8a1.5 1.5 0 0 1 1.5-1.5H14l4 4.5h2.5A1.5 1.5 0 0 1 22 12.5V16z\"/><path d=\"M14 6.5V11h4\"/><circle cx=\"6.5\" cy=\"17\" r=\"2\"/><circle cx=\"17.5\" cy=\"17\" r=\"2\"/><path d=\"M7 9.5c0 .9-.9 1.4-.9 2.1a.9.9 0 0 0 1.8 0c0-.7-.9-1.2-.9-2.1zM10.5 9.5c0 .9-.9 1.4-.9 2.1a.9.9 0 0 0 1.8 0c0-.7-.9-1.2-.9-2.1z\"/>", "#DDF3FB", "#0E7490"], "mobile_mech": ["<path d=\"M2 16V8a1.5 1.5 0 0 1 1.5-1.5H14l4 4.5h2.5A1.5 1.5 0 0 1 22 12.5V16z\"/><path d=\"M14 6.5V11h4\"/><circle cx=\"6.5\" cy=\"17\" r=\"2\"/><circle cx=\"17.5\" cy=\"17\" r=\"2\"/><path d=\"M10.5 8.3a2 2 0 0 0-2.5 2.5l-2.2 2.2.9.9 2.2-2.2a2 2 0 0 0 2.5-2.5l-1.2 1.2-.9-.3-.3-.9z\"/>", "#E3ECFA", "#1F5FBF"], "glass": ["<path d=\"M3.5 8.5C7 6.5 17 6.5 20.5 8.5L19 17H5z\"/><path d=\"M12 9.5l-1.2 2.5 2 1-1.5 2.5M12.8 12l2 .5\"/>", "#E3F6F2", "#0F766E"], "tint": ["<path d=\"M3.5 8.5C7 6.5 17 6.5 20.5 8.5L19 17H5z\"/><path d=\"M4.3 12.5h15.4\" /><path d=\"M5 17l.4-4.5h13.2L19 17z\" fill=\"currentColor\" fill-opacity=\".35\" stroke=\"none\"/><path d=\"M8 9.5l2-1.5M12 9.5l2-1.5\"/>", "#ECEEF2", "#2B3440"], "credit_union": ["<path d=\"M3 9l9-5 9 5\"/><path d=\"M4 9h16M5 9v8M9.5 9v8M14.5 9v8M19 9v8M3 17h18M2 20h20\"/>", "#E7F6EE", "#1C6B43"], "insurance": ["<path d=\"M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>", "#E7F6EE", "#1C6B43"], "other": ["<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 8v8M8 12h8\"/>", "#ECEEF2", "#556274"]};
  var kIcon = function (k, s) { var ik = k === 'other' && S && S.ki ? S.ki : k, x = KICON[ik] || (KM && KM.ICONS[ik]) || KICON[k] || KICON.other; s = s || 20; return '<span class="kic" style="background:' + x[1] + ';color:' + x[2] + '"><svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[0] + '</svg></span>'; };

  // "Other" (Dec 25, 2026): they type what they do; kindmatch.js picks the closest icon and, when the words mean a kind
  // we have, offers that kind so drivers' requests reach them. Saved as extra.kind_text + extra.kind_icon.
  var KM = window.CVKind || null;
  if (!KM) { var kms = document.createElement('script'); kms.src = '/assets/kindmatch.js?v=2'; kms.onload = function () { KM = window.CVKind || null; if (S.kind === 'other') { if (S.kt) S.ki = KM.match(S.kt).icon; draw(); } var lw = KM && KM.loadLearned(); if (lw) lw.then(function () { if (S.kind === 'other' && S.kt) { S.ki = KM.match(S.kt).icon; draw(); } }); }; document.head.appendChild(kms); }
  var kLabel = function () { return S.kind === 'other' ? (S.kt && S.kt.trim() ? S.kt.trim() : (ES ? 'Negocio' : 'Business')) : (KN[S.kind] || (ES ? 'Negocio' : 'Business')); };
  // Spanish kind names for the "Other" helper (Dec 26, 2026 2 AM run), lower case as they sit in a sentence.
  var KES = { repair: 'taller', tires: 'llantera', dealer: 'concesionario', body: 'taller de carrocería', tow: 'grúa', detail: 'detallado de carros', wash: 'lavado de carros', mobile_wash: 'lavado de carros a domicilio', mobile_mech: 'mecánico a domicilio', glass: 'vidrios para carro', tint: 'polarizado', credit_union: 'cooperativa de crédito', insurance: 'seguros' };
  function kmHtml() {
    var t = (S.kt || '').trim(); if (!t) return ES ? '<small>Escríbalo en sus palabras, como “Cambio de aceite”, “Cerrajero” o “Audio para carro”. Le escogemos un ícono.</small>' : '<small>Type it in your words, like “Oil change”, “Locksmith” or “Car audio”. We pick an icon for you.</small>';
    var m = KM ? KM.match(t) : { icon: 'other', kind: null };
    var kn = m.kind ? (ES ? (KES[m.kind] || '') : (KN[m.kind] || '').toLowerCase()) : '';
    var line = m.icon === 'other' ? (ES ? 'Usaremos este ícono para <b>' + esc(t) + '</b>.' : 'We’ll use this icon for <b>' + esc(t) + '</b>.') : (ES ? 'Su ícono para <b>' + esc(t) + '</b>.' : 'Your icon for <b>' + esc(t) + '</b>.');
    return '<div class="bt-kmi">' + kIcon('other', 18) + '<span>' + line + '</span></div>' +
      (m.kind ? '<button type="button" class="bt-btn soft bt-kmk" data-k="' + m.kind + '">' + (ES ? 'Parece: ' + esc(kn) + '. Elegir eso' : 'Sounds like a ' + esc(kn) + '. Pick that') + '</button><small>' + (ES ? 'Así los conductores que le pidan a Carvessa un servicio de ' + esc(kn) + ' lo pueden encontrar.' : 'Then drivers who ask Carvessa for a ' + esc(kn) + ' can reach you.') + '</small>' : '');
  }
  if (ES) KINDS = KINDS.map(function (k) { return [k[0], { repair: 'Taller mecánico', tires: 'Llantera', dealer: 'Concesionario', credit_union: 'Cooperativa de crédito', insurance: 'Seguros', body: 'Carrocería', detail: 'Detallado', tow: 'Grúa', wash: 'Lavado de carros', mobile_wash: 'Lavado a domicilio', mobile_mech: 'Mecánico a domicilio', glass: 'Vidrios para carros', tint: 'Polarizado', other: 'Otro' }[k[0]] || k[1]]; });
  var KN = {}; KINDS.forEach(function (k) { KN[k[0]] = k[1]; });
  var REC = { repair: ['clean_shop', 'family', 'garage_night', 'mobile', 'quick_lane', 'volt'], tires: ['tire_wall', 'quick_lane', 'clean_shop', 'street', 'family'], dealer: ['glass_showroom', 'bold_lot', 'clean_compare', 'lot', 'showroom', 'sales_service'], credit_union: ['calm_rates', 'finance_bento', 'dark_fintech', 'trust'], insurance: ['calm_trust', 'friendly_chat', 'coverage_bento', 'trust'], body: ['claim_ready', 'clear_view', 'before_after', 'clean_shop'], detail: ['shine', 'street', 'wash_club', 'driveway'], tow: ['open247', 'clean_shop'], wash: ['wash_club', 'shine', 'street'], mobile_wash: ['driveway', 'wash_club', 'shine', 'mobile'], mobile_mech: ['mobile', 'clean_shop', 'volt'], glass: ['clear_view', 'claim_ready', 'before_after', 'clean_shop'], tint: ['street', 'shine'] };
  var freeFor = function (k) { return k === 'dealer' ? 'glass_showroom' : k === 'credit_union' ? 'calm_rates' : k === 'insurance' ? 'calm_trust' : 'clean_shop'; };
  var fits = function (d, k) { return d && (!d[4] || d[4].indexOf(k) >= 0); }; // d[4] = the kinds a design is made for (picture 437)
  var COLORS = [['#1F5FBF', 'Blue'], ['#B91C1C', 'Red'], ['#0F766E', 'Teal'], ['#14213D', 'Navy'], ['#B4500C', 'Orange'], ['#6D28D9', 'Purple'], ['#1A7F4B', 'Green'], ['#10151B', 'Black']];
  if (ES) COLORS = COLORS.map(function (c) { return [c[0], { Blue: 'Azul', Red: 'Rojo', Teal: 'Verde azulado', Navy: 'Azul marino', Orange: 'Naranja', Purple: 'Morado', Green: 'Verde', Black: 'Negro' }[c[1]]]; });
  var S = load() || { step: 0, name: '', kind: 'repair', design: '', color: '#1F5FBF', theme: 'bold', logo: '', city: '', address: '', phone: '', hours: '', website: '' };
  if (KN[q.get('kind')]) S.kind = q.get('kind');
  if (q.get('slug')) S.slug = slugClean(q.get('slug')).replace(/-+$/, '');
  if (q.get('pro') === '1') S.pro = 1; // from the Pro card: sign-up ends on 'Start my free Pro week'
  if (q.get('name') && q.get('name').trim().length >= 2) { S.name = q.get('name').trim().slice(0, 60); S.step = 0; }
  if (q.get('addr') || q.get('city')) { S.address = (q.get('addr') || '').slice(0, 120); S.city = (q.get('city') || '').slice(0, 80); S.phone = (q.get('phone') || S.phone || '').slice(0, 30); S.website = (q.get('web') || S.website || '').slice(0, 200); } // picked from the map on the home page // from the 'Your address' box on the home and business pages
  if (DOF[q.get('design')]) { S.design = q.get('design'); if (S.step > 1) S.step = 1; }
  if (q.get('from') === 'sample') S.step = 0; // 'Get this site' on a sample site: start at 'What's your business called?' (Dec 20, 2026)
  if (!fits(DOF[S.design], S.kind)) S.design = freeFor(S.kind);
  var view = (window.matchMedia && matchMedia('(max-width: 700px)').matches) ? 'phone' : 'desktop', // picture 468 A: phones open in Phone view
    found = [], timer = null;

  function load() { try { var x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && Date.now() - (x.at || 0) < 30 * 864e5 ? x : null; } catch (e) { return null; } }
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: preview falls back to samples */ } }
  function go(n) { S.step = Math.max(0, Math.min(3, n)); save(); draw(); scrollTo({ top: 0, behavior: 'smooth' }); }

  function bar() { return '<div class="bt-bar" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + (S.step + 1) + '" aria-label="Step ' + (S.step + 1) + ' of 4">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= S.step ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
  function nav(next, label) {
    return '<div class="bt-nav">' + (S.step ? '<button type="button" class="bt-btn soft" data-go="' + (S.step - 1) + '">‹ Back</button>' : '<span></span>') +
      (next != null ? '<button type="button" class="bt-btn" data-go="' + next + '"' + (S.step === 0 && S.name.trim().length < 2 ? ' disabled' : '') + '>' + label + '</button>' : '') + '</div>';
  }
  function proNote() {
    var d = DOF[S.design]; if (!d || d[3]) return '';
    return '<p class="bt-pro"><b>' + esc(d[1]) + ' is a Pro design.</b> Try it here. It goes live with Pro ($99 a year for shops, $199 for dealers). Until then your site uses ' + esc(DOF[freeFor(S.kind)][1]) + ', and you can switch any time.</p>';
  }
  function card(d) {
    return '<button type="button" class="bt-dz' + (S.design === d[0] ? ' on' : '') + '" data-d="' + d[0] + '" aria-pressed="' + (S.design === d[0]) + '"><img src="/assets/designs/' + d[0] + '.jpg" alt="" loading="lazy"><span class="bt-tag' + (d[3] ? ' f' : '') + '">' + (d[3] ? 'FREE' : 'PRO') + '</span><b>' + esc(d[1]) + '</b><small>' + esc(d[2]) + '</small></button>';
  }
  function frameUrl() {
    var k = S.kind, demo = k === 'dealer' ? '1' : k === 'credit_union' ? 'lender' : k === 'insurance' ? 'insurance' : 'shop';
    return '/shops/?b=' + (k === 'dealer' ? 'demo-motors' : 'demo-auto-repair') + '&demo=' + demo + '&pro=1&preview=1&design=' + S.design + (ES ? '&lang=es' : '') + '&t=' + Date.now();
  }

  // The live phone: a small version of their site, redrawn from what they type and pick (steps 1 to 3).
  var SVC = { repair: 'Brakes · Oil change · Check engine light', tires: 'New tires · Flat repair · Alignment', dealer: 'Used cars · Financing help · Trade-ins', body: 'Collision repair · Paint · Dent removal', tow: '24/7 towing · Jump starts · Lockouts', detail: 'Full detail · Interior · Ceramic coat', wash: 'Express wash · Interior clean · Wax', mobile_wash: 'We come to you · Wash · Interior', mobile_mech: 'We come to you · Brakes · Diagnostics', glass: 'Windshield · Chip repair · Mobile service', tint: 'Window tint · Ceramic film · Clear bra', credit_union: 'Auto loans · Refinance · Low rates', insurance: 'Car insurance · Quotes · Claims help' };
  // Spanish services lines for the live phone (2 AM Spanish run, Dec 25, 2026).
  if (ES) SVC = { repair: 'Frenos · Cambio de aceite · Luz de revisar motor', tires: 'Llantas nuevas · Reparación de ponchaduras · Alineación', dealer: 'Carros usados · Ayuda con financiamiento · Cambios', body: 'Reparación de choques · Pintura · Quitar abolladuras', tow: 'Grúa 24/7 · Pasar corriente · Abrir carros', detail: 'Detallado completo · Interior · Capa cerámica', wash: 'Lavado rápido · Limpieza interior · Cera', mobile_wash: 'Vamos a donde esté · Lavado · Interior', mobile_mech: 'Vamos a donde esté · Frenos · Diagnóstico', glass: 'Parabrisas · Reparación de grietas · Servicio a domicilio', tint: 'Polarizado · Película cerámica · Protector transparente', credit_union: 'Préstamos para carros · Refinanciar · Tasas bajas', insurance: 'Seguro de carro · Cotizaciones · Ayuda con reclamos' };
  function phName() { return S.name && S.name.trim() ? esc(S.name.trim()) : '<span class="bt-ph-ph">' + (ES ? 'Su negocio' : 'Your business') + '</span>'; }
  function phAddr() { return 'carvessa.app/b/' + esc(S.slug || slugAuto(S.name) || (ES ? 'sunegocio' : 'yourshop')); }
  function phone() {
    var d = DOF[S.design], night = S.theme === 'night';
    return '<aside class="bt-ph' + (FX === 'col' ? ' fx-glow' : '') + '" aria-label="Live preview of your site"><div class="bt-ph-cap">Live preview</div><div class="bt-ph-frame"><div class="bt-ph-scr' + (night ? ' night' : '') + '">' +
      '<div class="bt-ph-hd" style="background:' + esc(S.color) + '">' + (S.logo ? '<img class="bt-ph-logo" src="' + S.logo + '" alt="">' : '') + '<div class="bt-ph-nm" id="btPhName">' + phName() + '</div><div class="bt-ph-kd"><span>' + esc(kLabel()) + '</span> · <span id="btPhCity">' + esc(S.city || 'Atlanta, GA') + '</span></div></div>' +
      '<div class="bt-ph-bt"><span style="background:' + esc(S.color) + '">Call</span><span>Directions</span><span>Website</span></div>' +
      '<div class="bt-ph-sec"><b>Open today</b>' + esc(S.hours || '8 AM – 6 PM') + '</div>' +
      '<div class="bt-ph-sec' + (FX === 'kind' ? ' fx-in' : '') + '"><b>Services</b>' + esc(SVC[S.kind] || 'Your services and prices') + '</div>' +
      '<div class="bt-ph-sec"><b>★ Founding Atlanta Shop</b>One of the first on Carvessa</div>' +
      '<div class="bt-ph-ad" id="btPhAddr">' + phAddr() + '</div></div></div>' +
      (d ? '<div class="bt-ph-cap' + (FX === 'design' ? ' fx-in' : '') + '">Design: <b>' + esc(d[1]) + '</b> · you’ll see it full size in step 4</div>' : '') + '</aside>';
  }
  function updPhone() { var n = root.querySelector('#btPhName'), c = root.querySelector('#btPhCity'), a = root.querySelector('#btPhAddr'); if (n) n.innerHTML = phName(); if (c) c.textContent = S.city || 'Atlanta, GA'; if (a) a.innerHTML = phAddr(); }

  function draw() {
    var h = bar();
    if (S.step === 0) {
      h += '<h1>What’s your business called?</h1><p class="bt-lead">We look it up on the map and fill in the rest. Nothing is public until you sign up.</p>' +
        '<label class="bt-f"><span>Business name</span><input id="btName" maxlength="80" autocomplete="off" value="' + esc(S.name) + '" placeholder="Peach Street Auto"></label><div class="bt-sug" id="btSug" hidden></div>' +
        '<span class="bt-l">What kind of business?</span><div class="bt-chips" id="btKind">' + KINDS.map(function (k) { return '<button type="button" data-k="' + k[0] + '" class="kbtn' + (S.kind === k[0] ? ' on' : '') + '">' + kIcon(k[0], 18) + '<span>' + k[1] + '</span></button>'; }).join('') + '</div>' +
        (S.kind === 'other' ? '<div class="bt-other"><label class="bt-f"><span>What kind of business is it?</span><input id="btKt" maxlength="40" autocomplete="off" value="' + esc(S.kt || '') + '" placeholder="Oil change, locksmith, car audio…"></label><div class="bt-km" id="btKm" role="status">' + kmHtml() + '</div></div>' : '') +
        '<label class="bt-f"><span>Your web address (optional: pick your own, shorter one)</span><span class="bt-slug"><i>carvessa.app/b/</i><input id="btSlug" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(S.slug || '') + '" placeholder="' + esc(slugAuto(S.name) || (ES ? 'sunegocio' : 'yourshop')) + '"></span><small class="bt-sh" id="btSh">' + (S.slug ? 'Your page: carvessa.app/b/' + esc(S.slug) : 'Leave it empty to use your name. 3 to 40 letters, numbers or dashes.') + '</small></label>' +
        '<div class="bt-two"><label class="bt-f"><span>City (optional)</span><input id="btCity" maxlength="60" value="' + esc(S.city) + '" placeholder="Marietta, GA"></label><label class="bt-f"><span>Phone (optional)</span><input id="btPhone" maxlength="30" inputmode="tel" value="' + esc(S.phone) + '" placeholder="(404) 555-0123"></label></div>' +
        nav(1, 'Next: pick a design ›');
    } else if (S.step === 1) {
      var rec = REC[S.kind] || [], first = rec.map(function (id) { return DOF[id]; }).filter(Boolean), rest = D.filter(function (d) { return rec.indexOf(d[0]) < 0 && fits(d, S.kind); });
      h += '<h1>Pick a design</h1><p class="bt-lead">Made for a ' + esc(kLabel().toLowerCase()) + ' first. You’ll see it with your name in step 4, and you can switch any time.</p>' +
        '<span class="bt-l">Made for you</span><div class="bt-grid">' + first.map(card).join('') + '</div><span class="bt-l">More designs</span><div class="bt-grid">' + rest.map(card).join('') + '</div>' + proNote() + nav(2, 'Next: color and logo ›');
    } else if (S.step === 2) {
      h += '<h1>Your color and logo</h1><p class="bt-lead">One color for your buttons and header. We keep the words easy to read.</p>' +
        '<span class="bt-l">Color</span><div class="bt-sw" id="btSw">' + COLORS.map(function (c) { return '<button type="button" data-c="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '" class="' + (S.color.toLowerCase() === c[0].toLowerCase() ? 'on' : '') + '"></button>'; }).join('') + '<label class="bt-any">Any color <input type="color" id="btAny" value="' + esc(S.color) + '"></label></div>' +
        '<span class="bt-l">Logo (optional)</span><div class="bt-logo">' + (S.logo ? '<img src="' + S.logo + '" alt="Your logo"><button type="button" class="bt-btn soft" id="btLogoX">Remove</button>' : '<label class="bt-up">＋ Add your logo<input type="file" accept="image/*" id="btLogo" hidden></label>') + '</div>' +
        '<span class="bt-l">Look</span><div class="bt-chips" id="btTheme">' + [['bold', 'Bold'], ['clean', 'Clean'], ['night', 'Night']].map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (S.theme === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<p class="bt-fine">Some designs have their own dark look (Garage Night, Showroom, Street, Glass Showroom, Coverage Bento, Dark Fintech).</p>' + nav(3, 'See my site ›');
    } else {
      h += '<h1>Your site</h1><p class="bt-lead">' + esc(S.name || 'Your business') + ' · <b>carvessa.app/b/' + esc(S.slug || slugAuto(S.name) || (ES ? 'sunegocio' : 'yourshop')) + '</b> (your address after sign-up)</p>' +
        (ES ? '<details class="bt-ready"><summary>Lo próximo: qué tener a mano al registrarse</summary><ul><li><b>Su horario</b> para cada día</li><li><b>Su teléfono</b> para que llamen los conductores</li><li><b>De 3 a 5 servicios</b> con un precio inicial</li><li><b>Unas palabras sobre usted</b></li><li><b>El nombre legal de su negocio</b> para confirmar que es el dueño</li><li><b>Fotos y un logo</b> (opcional, después)</li></ul><p><a href="/es/negocios/como-funciona/">¿Qué pasa después de registrarme?</a></p></details>' : '<details class="bt-ready"><summary>Next: what to have ready when you sign up</summary><ul><li><b>Your hours</b> for each day</li><li><b>Your phone</b> drivers can call</li><li><b>3 to 5 services</b> with a starting price</li><li><b>A few words about you</b></li><li><b>Your business’s legal name</b> for our owner check</li><li><b>Photos and a logo</b> (optional, add later)</li></ul><p><a href="/business/how-it-works/">What happens after I sign up?</a></p></details>') +
        '<div class="bt-tools"><div class="bt-chips" id="btView"><button type="button" data-v="desktop" class="' + (view === 'desktop' ? 'on' : '') + '">Computer</button><button type="button" data-v="phone" class="' + (view === 'phone' ? 'on' : '') + '">Phone</button></div>' +
        '<div class="bt-chips bt-dsw" id="btDsw">' + D.map(function (d) { return '<button type="button" data-d="' + d[0] + '" class="' + (S.design === d[0] ? 'on' : '') + '">' + esc(d[1]) + (d[3] ? '' : ' <em>PRO</em>') + '</button>'; }).join('') + '</div></div>' +
        proNote() + '<div class="bt-frame ' + view + '" id="btFrame"><iframe title="Preview of your site" src="' + frameUrl() + '" loading="lazy"></iframe></div>' +
        '<div class="bt-keep"><div><b>Like it? Make it yours.</b><span>Free · sign up in a minute · we confirm you’re the owner, then it goes live.</span></div><button type="button" class="bt-btn" id="btKeep">Make it mine, free →</button></div>' +
        '<div class="bt-nav"><button type="button" class="bt-btn soft" data-go="2">‹ Back</button><span></span></div>';
    }
    root.innerHTML = '<div class="bt">' + tx(S.step < 3 ? '<div class="bt-live"><div class="bt-form">' + h + '</div>' + phone() + '</div>' : h) + '</div>';
    FX = '';
    if (S.step === 3) fit();
  }
  // Computer view: draw the site at 1280 px wide and scale it down to fit.
  function fit() {
    var f = root.querySelector('#btFrame'); if (!f) return; var ifr = f.querySelector('iframe');
    if (view === 'phone') { ifr.style.transform = ''; ifr.style.width = ''; ifr.style.height = ''; return; }
    var s = Math.min(1, f.clientWidth / 1280); ifr.style.width = '1280px'; ifr.style.height = Math.round(f.clientHeight / s) + 'px'; ifr.style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-go')) { if (!t.disabled) go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-k')) { FX = 'kind'; var old = S.kind; S.kind = t.getAttribute('data-k'); var toOther = S.kind === 'other' && old !== 'other'; if ((DOF[S.design] && DOF[S.design][3] && S.design === freeFor(old)) || !fits(DOF[S.design], S.kind)) S.design = freeFor(S.kind); save(); draw(); if (toOther) { var ki = root.querySelector('#btKt'); if (ki) ki.focus(); } return; }
    if (t.hasAttribute('data-d')) { FX = 'design'; S.design = t.getAttribute('data-d'); save(); draw(); return; }
    if (t.hasAttribute('data-c')) { FX = 'col'; S.color = t.getAttribute('data-c'); save(); draw(); return; }
    if (t.hasAttribute('data-t')) { FX = 'col'; S.theme = t.getAttribute('data-t'); save(); draw(); return; }
    if (t.hasAttribute('data-v')) { view = t.getAttribute('data-v'); draw(); return; }
    if (t.hasAttribute('data-pick')) { pick(+t.getAttribute('data-pick')); return; }
    if (t.id === 'btLogoX') { S.logo = ''; save(); draw(); return; }
    if (t.id === 'btKeep') keep();
  });
  root.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'btName') { S.name = e.target.value; save(); var nx = root.querySelector('[data-go="1"]'); if (nx) nx.disabled = S.name.trim().length < 2; clearTimeout(timer); timer = setTimeout(suggest, 500); }
    if (id === 'btCity') { S.city = e.target.value; save(); }
    if (id === 'btSlug') { var sc = slugClean(e.target.value); if (sc !== e.target.value) e.target.value = sc; S.slug = sc.replace(/-+$/, ''); save(); var sh = root.querySelector('#btSh'); if (sh) sh.textContent = tx(!S.slug ? 'Leave it empty to use your name. 3 to 40 letters, numbers or dashes.' : S.slug.length < 3 ? 'At least 3 letters or numbers.' : 'Your page: carvessa.app/b/' + S.slug); }
    if (id === 'btName') { var si = root.querySelector('#btSlug'); if (si) si.placeholder = slugAuto(e.target.value) || 'yourshop'; }
    if (id === 'btPhone') { S.phone = e.target.value; save(); }
    if (id === 'btKt') {
      S.kt = e.target.value.slice(0, 40); S.ki = KM && S.kt.trim() ? KM.match(S.kt).icon : 'other'; save();
      var kb = root.querySelector('#btKm'), oc = root.querySelector('#btKind [data-k="other"] .kic'), pk = root.querySelector('.bt-ph-kd span');
      if (kb) kb.innerHTML = tx(kmHtml()); if (oc) oc.outerHTML = kIcon('other', 18); if (pk) pk.textContent = kLabel();
    }
    if (id === 'btName' || id === 'btCity' || id === 'btSlug') updPhone();
  });
  root.addEventListener('change', function (e) {
    if (e.target.id === 'btAny') { FX = 'col'; S.color = e.target.value; save(); draw(); }
    if (e.target.id === 'btLogo' && e.target.files && e.target.files[0]) logo(e.target.files[0]);
  });
  // Logo: shrunk to 256 px (PNG keeps a see-through background) so it fits in the browser's storage.
  function logo(f) {
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () { var s = Math.min(1, 256 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); S.logo = c.toDataURL('image/png'); save(); draw(); };
    img.src = url;
  }
  // Name search: OpenStreetMap (free), around Atlanta first.
  async function suggest() {
    var box = root.querySelector('#btSug'), qv = (S.name || '').trim(); if (!box) return; if (qv.length < 3) { box.hidden = true; return; }
    try { var r = await fetch('https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=5&countrycodes=us&viewbox=-84.75,34.1,-84.0,33.5&q=' + encodeURIComponent(qv)); found = (await r.json()).filter(function (x) { return x.name; }); } catch (er) { found = []; }
    box = root.querySelector('#btSug'); if (!box) return;
    if (!found.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = tx('<small>Is this your business? Tap it to fill in the rest.</small>' + found.map(function (x, i) { var a = x.address || {}; return '<button type="button" data-pick="' + i + '"><b>' + esc(x.name) + '</b><span>' + esc([[a.house_number, a.road].filter(Boolean).join(' '), a.city || a.town || a.suburb || a.county].filter(Boolean).join(', ')) + '</span></button>'; }).join('') + '<small>Not listed? Just keep typing and tap Next.</small>');
  }
  function pick(i) {
    var x = found[i]; if (!x) return; var a = x.address || {}, t = x.extratags || {};
    S.name = x.name; S.address = [a.house_number, a.road].filter(Boolean).join(' '); S.city = [a.city || a.town || a.suburb || a.county, a.state === 'Georgia' ? 'GA' : a.state].filter(Boolean).join(', ');
    S.phone = t.phone || t['contact:phone'] || S.phone; S.website = t.website || t['contact:website'] || S.website;
    save(); draw();
  }
  // Make it mine: hand everything to the sign-up form's own draft (like the older builder), then open the sign-up.
  function keep() {
    var v = { fName: S.name || '', fAddr: S.address || '', fCity: S.city || '', fPhone: S.phone || '', fWeb: S.website || '', fHours: '', fAbout: '', fOffer: '' };
    try {
      localStorage.setItem('carvessa:pagedraft:v1', JSON.stringify({ at: Date.now(), v: v, kind: S.kind, header: null, logo: null, photos: [], svcs: null, step: 0, seen: 0 }));
      localStorage.setItem('carvessa:pagedraft:more', JSON.stringify({ at: Date.now(), extra: S.kind === 'other' && (S.kt || '').trim() ? { kind_text: S.kt.trim().slice(0, 40), kind_icon: S.ki || 'other' } : {}, photos: [], logo: S.logo || null }));
    } catch (er) { /* private mode: the sign-up still works, they type it again */ }
    var d = DOF[S.design], live = d && d[3] ? S.design : freeFor(S.kind);
    location.href = '/business/join/?kind=' + encodeURIComponent(S.kind) + '&src=builder&color=' + encodeURIComponent(S.color) + '&design=' + live + '&theme=' + S.theme + (S.pro ? '&trial=1' : '') + (S.slug && S.slug.length >= 3 ? '&slug=' + encodeURIComponent(S.slug) : '') + (ES ? '&lang=es' : '') + (/^[a-z0-9]{10}$/.test(q.get('r') || '') ? '&r=' + q.get('r') : '');
  }
  draw();
})();
