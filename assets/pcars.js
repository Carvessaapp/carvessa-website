// Partner foundation (picture 411, Dec 14, 2026): "Real cars from Atlanta partner dealers" on the home page.
// Shows ONLY when partner dealers have live cars (public rule in the database); otherwise nothing appears.
// Our fair-price tag uses the same rule as the app (see biz.js fairOf) with /assets/fair.json.
(function () {
  var box = document.getElementById('pcars'); if (!box) return;
  var URL = 'https://psviaekoxhmwdijdnjjw.supabase.co', KEY = 'sb_publishable_VWz6f0GXImnAGm-swjz30A_9XEjzb5F';
  var es = (document.documentElement.lang || '').slice(0, 2) === 'es';
  var T = es ? { h: 'Carros reales de concesionarios socios en Atlanta', sub: 'Cada precio lo revisa Carvessa: se ve justo, bajo o alto. Pide el precio final por escrito, gratis.', fair: 'Se ve justo', low: 'Se ve bajo', high: 'Se ve alto', mi: 'mi', fine: 'Los socios le pagan a Carvessa por compradores listos. Nunca cambian nuestra etiqueta de precio justo. Precios y pagos son estimados, no ofertas.', p: 'Socio' }
    : { h: 'Real cars from Atlanta partner dealers', sub: 'Every price checked by Carvessa: Looks fair, low or high. Ask for the out-the-door price in writing, free.', fair: 'Looks fair', low: 'Looks low', high: 'Looks high', mi: 'mi', fine: 'Partners pay Carvessa for ready buyers. They never change our fair-price tag. Prices and payments are estimates, not offers.', p: 'Partner' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return '$' + Number(n).toLocaleString('en-US'); };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/chevrolet/, 'chevy').replace(/[^a-z0-9]/g, ''); };
  function fairOf(f, c) {
    if (!f) return null; var mk = norm(c.make), md = norm(c.model), car = null;
    for (var i = 0; i < f.cars.length; i++) { var x = f.cars[i]; if (norm(x.make) === mk && md.indexOf(norm(x.model)) === 0) { car = x; break; } }
    var base = car && car.p[c.year]; if (!base) return null;
    var age = Math.max(1, f.year - c.year), v = base;
    if (c.miles > 0) v *= 1 + Math.max(-0.25, Math.min(0.25, ((age * 12000 - c.miles) / 10000) * 0.04));
    var r = function (n) { return Math.round(n / 500) * 500; }, lo = r(v * 0.88), hi = r(v * 1.12);
    return c.price < lo * 0.95 ? 'low' : c.price > hi * 1.05 ? 'high' : 'fair';
  }
  function carId(f, c) { if (!f) return null; var mk = norm(c.make), md = norm(c.model); for (var i = 0; i < f.cars.length; i++) { var x = f.cars[i]; if (norm(x.make) === mk && md.indexOf(norm(x.model)) === 0) return x.id; } return null; }
  var q = URL + '/rest/v1/dealer_cars?select=id,year,make,model,trim,miles,price,photos,businesses(name,slug,city,stock_photos)&live=eq.true&order=updated_at.desc&limit=8';
  Promise.all([
    fetch(q, { headers: { apikey: KEY } }).then(function (r) { return r.ok ? r.json() : []; }),
    fetch('/assets/fair.json').then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (res) {
    var cars = (res[0] || []).filter(function (c) { return c.businesses && c.businesses.slug; }), f = res[1];
    if (!cars.length) return;
    box.innerHTML = '<div class="h2row"><h2 class="t">' + T.h + ' <span class="pc-pt">' + T.p + '</span></h2></div><p class="pc-sub">' + T.sub + '</p><div class="pc-grid">' + cars.map(function (c) {
      var name = [c.year, c.make, c.model, c.trim].filter(Boolean).join(' '), t = fairOf(f, c), b = c.businesses;
      var ph = c.photos && c.photos[0] ? URL + '/storage/v1/object/public/business-photos/' + c.photos[0].split('/').map(encodeURIComponent).join('/') : '';
      return '<a class="pc-card" href="/shops/?b=' + encodeURIComponent(b.slug) + '#car-' + c.id + '"><div class="pc-img">' + (ph ? '<img src="' + ph + '" alt="" loading="lazy">' : carId(f, c) && b.stock_photos !== false ? '<img class="cut" src="/assets/cutouts/' + carId(f, c) + '.webp" alt="" loading="lazy">' : '<span aria-hidden="true">🚗</span>') + '</div><div class="pc-b"><b>' + esc(name) + '</b>' +
        (c.miles != null ? '<small>' + Number(c.miles).toLocaleString('en-US') + ' ' + T.mi + '</small>' : '') + '<div class="pc-p">' + money(c.price) + '</div>' +
        (t ? '<span class="pc-tag ' + t + '">' + (t === 'fair' ? '✓ ' : t === 'high' ? '↑ ' : '! ') + T[t] + '</span>' : '') + '<small class="pc-who">' + esc(b.name) + (b.city ? ' · ' + esc(b.city) : '') + '</small></div></a>';
    }).join('') + '</div><p class="pc-fine">' + T.fine + '</p>';
    box.hidden = false;
  }).catch(function () {});
})();
