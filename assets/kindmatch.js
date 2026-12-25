/* "Other" kind of business (Dec 25, 2026, Loudjier: 'add an Other option… whatever they enter we will match it
   with the correct icon or at least try'). match(text) → { icon, kind, label }:
   - icon: one of our drawn icons (ours below, or a built-in kind icon); 'other' only when nothing fits
   - kind: a kind we already have when the words clearly mean it (so we can offer "Pick Repair shop?"), else null
   Words in English and Spanish, typos up to 1–2 letters. Used by bstart.js (builder) and biz.js (Business HQ).
   Saved as businesses.extra.kind_text + extra.kind_icon with kind 'other'. */
(function (root) {
  var ic = function (p, bg, fg) { return [p, bg, fg]; };
  // Our own line drawings (24×24, stroke), same style as the kind icons.
  var ICONS = {
    parts: ic('<path d="M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3z"/><path d="M4.5 7.3L12 11.6l7.5-4.3M12 11.6V21"/>', '#ECEEF2', '#2B3440'),
    oil: ic('<path d="M3 11h9l6-3 3 1.5-6 5.5H5a2 2 0 0 1-2-2z"/><path d="M7 11V8h4v3M20.5 14.5c0 1-.8 1.8-.8 2.6a.8.8 0 0 0 1.6 0c0-.8-.8-1.6-.8-2.6z"/>', '#FFF1D6', '#8A6420'),
    key: ic('<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/><circle cx="8" cy="15" r="1"/>', '#FFF1D6', '#8A6420'),
    audio: ic('<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M13 10h5M13 12.5h5M13 15h3"/>', '#F1E8FF', '#6A3FC0'),
    wrap: ic('<path d="M4 18V6a2 2 0 0 1 2-2h9l5 5v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M15 4v5h5M4 14c4-3 8 1 16-3"/>', '#F1E8FF', '#6A3FC0'),
    paint: ic('<path d="M5 3h11v6H5z"/><path d="M16 6h3v5h-7v3"/><rect x="10.5" y="14" width="3" height="7" rx="1"/>', '#FDE7E7', '#B3412F'),
    rental: ic('<path d="M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11"/><rect x="3.5" y="11" width="17" height="6" rx="2"/><path d="M6 17v2.2M18 17v2.2"/><path d="M15 2.5h5v3h-5z" /><path d="M17.5 5.5V8"/>', '#E3ECFA', '#1F5FBF'),
    ev: ic('<rect x="4" y="3" width="10" height="18" rx="2"/><path d="M10 7l-3 5h4l-3 5M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8l-2-2"/>', '#E7F6EE', '#1C6B43'),
    fuel: ic('<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10"/><path d="M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>', '#FFEBD9', '#B4500C'),
    parking: ic('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>', '#E3ECFA', '#1F5FBF'),
    school: ic('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M3.5 12H10M14 12h6.5M12 14v6.5"/>', '#E3F6F2', '#0F766E'),
    title: ic('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14h7M9 17h4"/>', '#ECEEF2', '#2B3440'),
    inspect: ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5l2 2 4-4"/>', '#E7F6EE', '#1C6B43'),
    moto: ic('<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16l4-6h5l4 6M9.5 10L8 7H5.5M14.5 10l1.5-3h2.5"/>', '#FFEBD9', '#B4500C'),
    rv: ic('<path d="M2 17V7a1.5 1.5 0 0 1 1.5-1.5H17l4.5 5V17z"/><path d="M5 9h4v3H5zM12 9h3v3h-3zM17 5.5V11h4.5"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/>', '#E3F6F2', '#0F766E'),
    battery: ic('<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5h3v2M14 7V5h3v2M7 13h3M15.5 11.5v3M14 13h3"/>', '#E7F6EE', '#1C6B43'),
    seat: ic('<path d="M8 3h5a2 2 0 0 1 2 2l-1 8H8.5L7 5a2 2 0 0 1 1-2z"/><path d="M6 13h11l1 4H7zM9 17v4M15 17v4"/>', '#F1E8FF', '#6A3FC0'),
    ship: ic('<path d="M2 16V8h10v8M12 11h5l3 3v2h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="16" cy="17.5" r="2"/>', '#FFEBD9', '#B4500C'),
    store: ic('<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 11v9h14v-9M10 20v-5h4v5"/>', '#E3ECFA', '#1F5FBF'),
    wheel: ic('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5V10M12 14v6.5M4 9.5l6.2 1.8M13.8 12.7L20 14.5M4 14.5l6.2-1.8M13.8 11.3L20 9.5"/>', '#ECEEF2', '#2B3440'),
  };
  // [icon, kind we already have (or null), words…]. Earlier rows win when two match equally.
  var RULES = [
    ['oil', 'repair', 'oil change', 'oil', 'lube', 'quick lube', 'cambio de aceite', 'aceite', 'lubricentro'],
    ['inspect', 'repair', 'emissions', 'emission', 'inspection', 'smog', 'emisiones', 'inspeccion', 'diagnostic', 'diagnostico'],
    ['battery', 'repair', 'battery', 'batteries', 'bateria', 'baterias', 'alternator', 'starter'],
    ['wheel', 'tires', 'rims', 'wheels', 'rines', 'alignment', 'alineacion', 'balanceo'],
    ['paint', 'body', 'paint', 'painting', 'pintura', 'collision', 'colision', 'dent', 'dents', 'paintless', 'hojalateria', 'enderezado'],
    ['wrap', null, 'wrap', 'vinyl', 'ppf', 'paint protection', 'clear bra', 'graphics', 'vinil', 'rotulacion'],
    [null, 'repair', 'mechanic', 'mechanics', 'auto repair', 'brakes', 'brake', 'transmission', 'muffler', 'exhaust', 'engine', 'ac repair', 'radiator', 'suspension', 'mecanico', 'taller', 'frenos', 'transmision', 'mofles', 'motor', 'garage'],
    [null, 'tires', 'tire', 'tires', 'tyre', 'llanta', 'llantas', 'llantera', 'gomeria'],
    [null, 'tow', 'tow', 'towing', 'wrecker', 'roadside', 'grua', 'gruas', 'remolque'],
    [null, 'detail', 'detailing', 'detail', 'ceramic', 'ceramic coating', 'detallado', 'pulido'],
    [null, 'wash', 'car wash', 'wash', 'lavado', 'autolavado', 'car spa'],
    [null, 'glass', 'windshield', 'auto glass', 'parabrisas', 'vidrios', 'cristales'],
    [null, 'tint', 'tint', 'tinting', 'polarizado', 'window film'],
    [null, 'dealer', 'dealer', 'dealership', 'used cars', 'car lot', 'buy here pay here', 'auto sales', 'concesionario', 'agencia', 'venta de carros', 'autos usados'],
    [null, 'credit_union', 'credit union', 'auto loans', 'car loans', 'lender', 'bank', 'financing', 'prestamos', 'cooperativa', 'financiamiento'],
    [null, 'insurance', 'insurance', 'insurer', 'seguro', 'seguros', 'aseguranza'],
    ['parts', null, 'parts', 'auto parts', 'junkyard', 'salvage', 'pull a part', 'used parts', 'scrap', 'yonke', 'deshuesadero', 'refacciones', 'autopartes', 'repuestos'],
    ['key', null, 'locksmith', 'keys', 'key', 'key fob', 'cerrajero', 'cerrajeria', 'llaves'],
    ['audio', null, 'audio', 'stereo', 'car audio', 'speakers', 'remote start', 'alarm', 'alarms', 'electronics', 'radio', 'sonido', 'alarmas', 'electronica'],
    ['seat', null, 'upholstery', 'interior', 'seats', 'leather', 'tapiceria', 'vestiduras', 'asientos'],
    ['rental', null, 'rental', 'rent a car', 'car rental', 'renta de carros', 'renta', 'alquiler', 'car sharing', 'lease'],
    ['ev', null, 'ev charging', 'charging', 'charger', 'electric', 'ev', 'carga electrica', 'cargador'],
    ['fuel', null, 'gas station', 'fuel', 'gas', 'gasolinera', 'gasolina', 'diesel'],
    ['parking', null, 'parking', 'storage', 'estacionamiento', 'parqueadero', 'valet'],
    ['school', null, 'driving school', 'driving lessons', 'driving', 'escuela de manejo', 'clases de manejo', 'manejo'],
    ['title', null, 'title', 'tag', 'tags', 'registration', 'notary', 'dmv', 'placas', 'titulo', 'notario', 'registro'],
    ['moto', null, 'motorcycle', 'motorcycles', 'scooter', 'atv', 'moped', 'motos', 'motocicletas', 'cuatrimoto'],
    ['rv', null, 'rv', 'camper', 'trailer', 'trailers', 'boat', 'boats', 'casa rodante', 'remolques'],
    ['ship', null, 'car shipping', 'auto transport', 'transport', 'shipping', 'hauling', 'transporte', 'envio de carros'],
    ['store', null, 'store', 'shop', 'tienda'],
  ];
  var plain = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  // Letters apart (stops early after 2).
  var near = function (a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    var p = []; for (var j = 0; j <= b.length; j++) p[j] = j;
    for (var i = 1; i <= a.length; i++) { var c = [i], lo = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); lo = Math.min(lo, c[j]); } if (lo > 2) return 3; p = c; }
    return p[b.length];
  };
  // How well one rule word fits the text: whole phrase 3 (longer phrases score more), close typo 1.5–2.
  function fit(t, words, w) {
    if (!w) return 0;
    if ((' ' + t + ' ').indexOf(' ' + w + ' ') >= 0) return 3 + w.split(' ').length;
    if (w.indexOf(' ') < 0 && w.length >= 4) {
      for (var i = 0; i < words.length; i++) {
        var x = words[i]; if (x.length < 4) continue;
        if (x === w + 's' || x === w + 'es' || w === x + 's') return 3;
        var d = near(x, w); if (d === 1 && w.length >= 5) return 2; if (d === 2 && w.length >= 8) return 1.5;
      }
    }
    return 0;
  }
  // Words other businesses already typed (Loudjier, Dec 25, 2026: 'save them for next time another member types something
  // familiar'). Read from live (Carvessa-checked) businesses with kind 'other': their extra.kind_text + extra.kind_icon.
  // A phrase that is the same, 1 letter off, or inside what's typed gives its icon first. Public data only; no new table.
  var LEARNED = [];
  function learn(list) {
    (list || []).forEach(function (x) {
      var w = plain(x && x.t), i = x && x.i;
      if (w.length >= 3 && i && i !== 'other' && !LEARNED.some(function (l) { return l[0] === w; })) LEARNED.push([w, i]);
    });
  }
  var SB = 'https://psviaekoxhmwdijdnjjw.supabase.co/rest/v1/businesses?select=t:extra->>kind_text,i:extra->>kind_icon&kind=eq.other&status=eq.live&limit=500';
  var KEYP = 'sb_publishable_VWz6f0GXImnAGm-swjz30A_9XEjzb5F'; // public by design (the database rules decide what it can read)
  var loading = null;
  function loadLearned() {
    if (loading || typeof fetch === 'undefined') return loading;
    loading = fetch(SB, { headers: { apikey: KEYP } }).then(function (r) { return r.ok ? r.json() : []; }).then(learn).catch(function () { /* the built-in words still work */ });
    return loading;
  }
  function fromLearned(t, words) {
    var best = null, bs = 0;
    LEARNED.forEach(function (l) {
      var w = l[0], sc = 0;
      if (w === t) sc = 10;
      else if (w.length >= 5 && near(w, t) === 1) sc = 8;
      else if (w.length >= 4 && (' ' + t + ' ').indexOf(' ' + w + ' ') >= 0) sc = 4 + w.split(' ').length;
      else if (words.length && w.indexOf(' ') < 0 && w.length >= 5) words.forEach(function (x) { if (x.length >= 5 && near(x, w) === 1) sc = Math.max(sc, 4); });
      if (sc > bs) { bs = sc; best = l; }
    });
    return best ? { icon: best[1], score: bs } : null;
  }
  function match(text) {
    var t = plain(text), words = t.split(' ').filter(Boolean), best = null, bs = 0;
    if (!t) return { icon: 'other', kind: null, label: '' };
    var lr = fromLearned(t, words);
    RULES.forEach(function (r) {
      var s = 0; for (var i = 2; i < r.length; i++) s = Math.max(s, fit(t, words, r[i]));
      if (s > bs) { bs = s; best = r; }
    });
    var label = String(text).trim().replace(/\s+/g, ' ').slice(0, 40);
    // A saved phrase wins over a weaker built-in guess; the kind suggestion still comes from our own words.
    if (lr && (lr.score >= 8 || lr.score > bs)) return { icon: lr.icon, kind: best ? best[1] : null, label: label };
    if (!best) return { icon: 'other', kind: null, label: label };
    return { icon: best[0] || best[1], kind: best[1], label: label };
  }
  var api = { ICONS: ICONS, RULES: RULES, match: match, learn: learn, loadLearned: loadLearned };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { root.CVKind = api; loadLearned(); }
})(this);
