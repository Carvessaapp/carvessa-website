// Page builder before sign-up (picture 326, Dec 2, 2026, Loudjier: 'build everything').
// Everything stays on this device (localStorage) until the owner taps "Keep my page": then it moves into the
// sign-up form's own draft (carvessa:pagedraft:v1) plus the extra sections and photos, so nothing is typed twice.
(function () {
  'use strict';
  var root = document.getElementById('tp'); if (!root) return;
  var KEY = 'carvessa:trypage:v1';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var KINDS = [['repair', 'Repair shop', '#B91C1C', 'repair'], ['tires', 'Tire shop', '#B91C1C', 'tires'], ['dealer', 'Car dealer', '#14213D', 'dealer'], ['credit_union', 'Credit union', '#0F766E', 'credit_union'], ['insurance', 'Insurance', '#7A5A1E', 'insurance'], ['body', 'Body shop', '#B91C1C', 'body'], ['detail', 'Detailing', '#1F5FBF', 'detail'], ['tow', 'Towing', '#C2410C', 'tow']];
  var KOF = {}; KINDS.forEach(function (k) { KOF[k[0]] = k; });
  var SVC = {
    repair: [['Oil change', 49], ['Check-engine light scan', 0], ['Brake pads (per axle)', 149], ['Battery test & install', ''], ['Alignment', ''], ['A/C recharge', '']],
    tires: [['Tire patch', 25], ['Tire rotation', 29], ['Mount & balance (4 tires)', 80], ['Alignment', ''], ['Used tires', '']],
    dealer: [['Oil change at our service desk', 39.95], ['Free trade-in appraisal', 0], ['Car inspection', '']],
    credit_union: [['Used car loan', ''], ['New car loan', ''], ['Refinance my car loan', '']],
    insurance: [['Car insurance quote', 0], ['Rideshare coverage', ''], ['SR-22', '']],
    body: [['Dent repair', ''], ['Bumper repair', ''], ['Paint touch-up', '']],
    detail: [['Interior detail', ''], ['Exterior wash & wax', ''], ['Full detail', '']],
    tow: [['Local tow', ''], ['Jump start', ''], ['Lockout', '']]
  };
  var COLORS = ['#B91C1C', '#14213D', '#0F766E', '#7A5A1E', '#1F5FBF', '#6D28D9', '#C2410C', '#111827'];
  var LANGS = ['English', 'Spanish', 'Vietnamese', 'Korean', 'Chinese', 'Haitian Creole', 'French', 'Portuguese'];
  var PAY = ['Cash', 'Cards', 'Apple Pay / Google Pay', 'Zelle', 'Financing available'];
  var AMEN = ['Free coffee', 'Wi-Fi', 'Waiting room', 'Local shuttle', 'Loaner car', 'Drop-off key box'];
  var q = new URLSearchParams(location.search), qk = q.get('kind');
  var S = load() || {};
  if (!S.kind || (qk && KOF[qk] && !S.name)) S.kind = KOF[qk] ? qk : (S.kind || 'repair');
  S.svcs = S.svcs || SVC[S.kind].map(function (s) { return { name: s[0], price: s[1] === '' ? '' : String(s[1]) }; });
  S.color = S.color || KOF[S.kind][2]; S.photos = S.photos || []; S.langs = S.langs || []; S.pay = S.pay || []; S.amen = S.amen || []; S.team = S.team || []; S.faq = S.faq || []; S.visit = S.visit || 'both';
  var tab = 'page', mob = 'edit';
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && Date.now() - (x.at || 0) < 30 * 864e5 ? x : null; } catch (e) { return null; } }
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { var m = root.querySelector('#tpSaveNote'); if (m) m.textContent = 'This device is full; photos may not be kept.'; } }
  var money = function (v) { var n = Number(String(v).replace(/[^\d.]/g, '')); return v === '' || v == null || isNaN(n) ? 'Ask us' : n === 0 ? 'Free' : 'from $' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var initials = function (n) { return (String(n || 'Your Business').match(/\b[A-Za-z0-9]/g) || ['Y', 'B']).slice(0, 2).join('').toUpperCase(); };
  function strength() {
    var c = [['Business name and address', !!(S.name && S.address)], ['Hours', !!S.hours], ['A headline and your story', !!(S.headline && S.about)], ['3 photos', S.photos.length >= 3], ['Services with prices', S.svcs.filter(function (s) { return s.name && s.price !== ''; }).length >= 3], ['Languages and ways to pay', S.langs.length > 0 && S.pay.length > 0], ['Meet the team', S.team.some(function (t) { return t.n; })], ['Questions customers ask', S.faq.some(function (f) { return f.q && f.a; })]];
    return { list: c, pct: Math.round(c.filter(function (x) { return x[1]; }).length / c.length * 100) };
  }
  // ---------- editor ----------
  function chips(key, list) { return '<div class="tp-chips" data-key="' + key + '">' + list.map(function (v) { return '<button type="button" data-v="' + esc(v) + '" class="' + (S[key].indexOf(v) >= 0 ? 'on' : '') + '">' + esc(v) + '</button>'; }).join('') + '</div>'; }
  function rows(key, f1, f2, max) {
    return '<div class="tp-rows" data-rows="' + key + '">' + S[key].map(function (r, i) { return '<div class="tp-row"><input data-i="' + i + '" data-f="' + f1[0] + '" placeholder="' + esc(f1[1]) + '" maxlength="' + f1[2] + '" value="' + esc(r[f1[0]] || '') + '"><input data-i="' + i + '" data-f="' + f2[0] + '" placeholder="' + esc(f2[1]) + '" maxlength="' + f2[2] + '" value="' + esc(r[f2[0]] || '') + '"' + (f2[0] === 'price' ? ' inputmode="decimal"' : '') + '><button type="button" data-del="' + i + '" aria-label="Remove">✕</button></div>'; }).join('') + (S[key].length < max ? '<button type="button" class="tp-add" data-add="' + key + '">+ Add</button>' : '') + '</div>';
  }
  function editor() {
    var st = strength();
    return '<div class="tp-meter"><b>Page strength: ' + st.pct + '%</b><i><em style="width:' + st.pct + '%"></em></i><div class="tp-ck">' + st.list.map(function (c) { return '<span class="' + (c[1] ? 'y' : '') + '">' + (c[1] ? '✓ ' : '+ ') + c[0] + '</span>'; }).join('') + '</div></div>' +
      '<h4>YOUR BUSINESS</h4><div class="tp-kinds">' + KINDS.map(function (k) { return '<button type="button" data-kind="' + k[0] + '" class="' + (S.kind === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<label class="tp-f"><span>Business name</span><input id="tpName" maxlength="80" autocomplete="organization" placeholder="Start typing your business name" value="' + esc(S.name || '') + '"></label><div id="tpSug" class="tp-sug" hidden></div>' +
      '<div class="tp-two"><label class="tp-f"><span>Address</span><input id="tpAddr" maxlength="120" value="' + esc(S.address || '') + '"></label><label class="tp-f"><span>City</span><input id="tpCity" maxlength="60" value="' + esc(S.city || '') + '"></label></div>' +
      '<div class="tp-two"><label class="tp-f"><span>Phone</span><input id="tpPhone" maxlength="30" inputmode="tel" value="' + esc(S.phone || '') + '"></label><label class="tp-f"><span>Website (optional)</span><input id="tpWeb" maxlength="200" inputmode="url" value="' + esc(S.website || '') + '"></label></div>' +
      '<label class="tp-f"><span>Hours</span><input id="tpHours" maxlength="120" placeholder="Mon–Fri 8 AM–6 PM · Sat 8 AM–2 PM" value="' + esc(S.hours || '') + '"></label>' +
      '<h4>MAKE IT YOURS</h4><div class="tp-photos">' + S.photos.map(function (p, i) { return '<div class="tp-ph" style="background-image:url(' + esc(p) + ')"><button type="button" data-delph="' + i + '" aria-label="Remove photo">✕</button></div>'; }).join('') + (S.photos.length < 6 ? '<label class="tp-ph add">+ Photo<input type="file" accept="image/*" id="tpFile" multiple hidden></label>' : '') + '</div><p class="tp-fine">Your own photos only: the shop, your work, your team. Up to 6 here; more after sign-up.</p>' +
      '<div class="tp-f"><span>Color</span><div class="tp-dots">' + COLORS.map(function (c) { return '<button type="button" data-color="' + c + '" class="' + (S.color === c ? 'on' : '') + '" style="background:' + c + '" aria-label="Color ' + c + '"></button>'; }).join('') + '</div></div>' +
      '<label class="tp-f"><span>Headline</span><input id="tpHead" maxlength="80" placeholder="Honest tire and brake work in Doraville." value="' + esc(S.headline || '') + '"></label>' +
      '<label class="tp-f"><span>Your story</span><textarea id="tpAbout" maxlength="500" placeholder="Family-owned since 2009. We tell you the price before we start.">' + esc(S.about || '') + '</textarea></label>' +
      (S.kind === 'credit_union' || S.kind === 'insurance' ? '' : '<div class="tp-f"><span>How customers come in</span><div class="tp-chips one" data-one="visit">' + [['walk', 'Walk-ins'], ['appt', 'Appointments'], ['both', 'Both']].map(function (v) { return '<button type="button" data-v="' + v[0] + '" class="' + (S.visit === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</div></div>') +
      '<label class="tp-f"><span>This week’s offer (optional)</span><input id="tpOffer" maxlength="80" placeholder="Free tire check" value="' + esc(S.offer || '') + '"></label>' +
      '<h4>SERVICES AND PRICES</h4>' + rows('svcs', ['name', 'Service', 80], ['price', 'From $', 8], 15) + '<p class="tp-fine">You set the prices. They show as “from $X”. Leave empty for “Ask us”, 0 for “Free”.</p>' +
      '<h4>GOOD TO KNOW</h4><div class="tp-f"><span>Languages you speak</span>' + chips('langs', LANGS) + '</div><div class="tp-f"><span>Ways to pay</span>' + chips('pay', PAY) + '</div>' +
      (S.kind === 'credit_union' || S.kind === 'insurance' ? '' : '<div class="tp-f"><span>While customers wait</span>' + chips('amen', AMEN) + '</div>') +
      '<h4>MEET THE TEAM</h4>' + rows('team', ['n', 'First name', 30], ['r', 'Role', 50], 6) +
      '<h4>QUESTIONS CUSTOMERS ASK</h4>' + rows('faq', ['q', 'Question', 120], ['a', 'Answer', 300], 8) +
      '<p class="tp-fine" id="tpSaveNote">🔒 Only you can see this. It’s saved on this device until you keep it.</p>';
  }
  // ---------- preview ----------
  function pagePreview() {
    var k = KOF[S.kind], cover = S.photos[0] || '/assets/biz-photos/' + k[3] + '.jpg', ini = initials(S.name);
    var visit = { walk: 'Walk-ins welcome', appt: 'By appointment', both: 'Walk-ins or appointments' }[S.visit];
    var svcs = S.svcs.filter(function (s) { return s.name; });
    var facts = [S.langs.length ? ['🗣', 'We speak ' + S.langs.join(', ')] : null, S.pay.length ? ['💳', S.pay.join(' · ')] : null, S.phone ? ['📞', S.phone] : null].filter(Boolean);
    return '<div class="pv-site"><div class="pv-cover" style="background-image:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.4)),url(' + esc(cover) + ')">' + (S.photos[0] ? '' : '<span class="pv-ex">Example photo until you add yours</span>') + '</div>' +
      '<div class="pv-head"><div class="pv-logo">' + esc(ini) + '</div><div class="pv-hn"><h2>' + esc(S.name || 'Your Business Name') + '</h2><div class="pv-m">' + esc(k[1]) + (S.city ? ' · ' + esc(S.city) : '') + (S.hours ? ' · ' + esc(S.hours) : '') + '</div>' +
      '<div class="pv-badges"><span>✓ Checked by Carvessa after you join</span>' + (visit ? '<span>' + visit + '</span>' : '') + '</div></div>' +
      '<div class="pv-acts"><span class="p">' + (S.kind === 'dealer' ? 'See cars' : S.kind === 'credit_union' ? 'Check rates' : 'Get a quote') + '</span><span>Message</span><span>Call</span><span>♡ Follow</span></div></div>' +
      '<div class="pv-tabs"><span class="on">Home</span><span>Services</span><span>Sales</span><span>Photos</span><span>Reviews</span><span>About</span></div>' +
      '<div class="pv-body"><div>' +
        '<div class="pv-card"><h3>About us</h3><p>' + (S.headline ? '<b>' + esc(S.headline) + '</b> ' : '') + esc(S.about || 'Tell drivers what makes you different. It shows here.') + '</p>' + facts.map(function (f) { return '<div class="pv-fact"><i>' + f[0] + '</i>' + esc(f[1]) + '</div>'; }).join('') + '</div>' +
        (S.team.some(function (t) { return t.n; }) ? '<div class="pv-card"><h3>Meet the team</h3><div class="pv-team">' + S.team.filter(function (t) { return t.n; }).map(function (t, i) { return '<div><i style="background:' + (i ? COLORS[(i + 1) % 8] : S.color) + '">' + esc(t.n.slice(0, 1).toUpperCase()) + '</i><b>' + esc(t.n) + '</b><small>' + esc(t.r || '') + '</small></div>'; }).join('') + '</div></div>' : '') +
        (S.amen.length ? '<div class="pv-card"><h3>While you wait</h3><div class="pv-chips">' + S.amen.map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') + '</div></div>' : '') +
        '<div class="pv-card"><h3>Hours</h3><p>' + esc(S.hours || 'Add your hours so drivers see “Open now”.') + '</p></div>' +
      '</div><div>' +
        (S.offer ? '<div class="pv-card pv-offer"><small>THIS WEEK</small><b>' + esc(S.offer) + '</b></div>' : '') +
        '<div class="pv-card"><h3>Services and prices</h3>' + (svcs.length ? svcs.map(function (s) { return '<div class="pv-svc"><span>' + esc(s.name) + '</span><b>' + money(s.price) + '</b></div>'; }).join('') : '<p>Add your services.</p>') + '<p class="pv-note">Prices set by the business.</p></div>' +
        (S.photos.length > 1 ? '<div class="pv-card"><h3>Photos</h3><div class="pv-gal">' + S.photos.map(function (p) { return '<div style="background-image:url(' + esc(p) + ')"></div>'; }).join('') + '</div></div>' : '') +
        (S.faq.some(function (f) { return f.q; }) ? '<div class="pv-card"><h3>Questions customers ask</h3>' + S.faq.filter(function (f) { return f.q; }).map(function (f) { return '<div class="pv-faq"><b>' + esc(f.q) + '</b>' + esc(f.a || '') + '</div>'; }).join('') + '</div>' : '') +
        '<div class="pv-card"><h3>Reviews</h3><p>No reviews yet. Real customers can review you after you join. We never add fake reviews.</p></div>' +
      '</div></div></div>';
  }
  function appPreview() {
    var k = KOF[S.kind], ph = S.photos[0] || '/assets/biz-photos/' + k[3] + '.jpg';
    return '<div class="pv-phone"><div class="pv-ps"><div class="pv-pt">‹ ' + (S.kind === 'dealer' ? 'Cars for sale near you' : S.kind === 'credit_union' ? 'Ways to pay' : S.kind === 'insurance' ? 'Compare insurance' : 'Shops near you') + '</div>' +
      '<div class="pv-cv" style="--c:' + S.color + '"><div class="pv-cvp" style="background-image:url(' + esc(ph) + ')"><span>Sponsored · 2.1 mi</span></div><div class="pv-cvb"><div class="pv-cvi"><i>' + esc(initials(S.name)) + '</i><div><b>' + esc(S.name || 'Your Business Name') + '</b><small>✓ Checked by Carvessa after you join</small></div></div>' +
      (S.offer ? '<div class="pv-tix"><small>OFFER</small>' + esc(S.offer) + '</div>' : '') + '<div class="pv-main">' + (S.visit === 'walk' || S.kind === 'tow' ? 'Get directions' : S.kind === 'credit_union' ? 'Check my rate' : S.kind === 'insurance' ? 'Get my quote' : 'Book a visit') + '</div></div></div>' +
      '<p class="pv-note" style="text-align:center;margin-top:10px">How drivers see you in the Carvessa app (example spot)</p></div></div>';
  }
  function numbersPreview() {
    return '<div class="pv-nums"><h3>Your weekly report</h3><p>What you get every week in Business HQ.</p><div class="pv-ex2"><span class="pv-stamp">EXAMPLE</span><div class="pv-kp"><div><b>120</b><span>drivers saw you</span></div><div><b>18</b><span>tapped your page</span></div><div><b>6</b><span>came in with a code</span></div><div><b>$45</b><span>you paid (6 × $7.50)</span></div></div>' +
      '<div class="pv-lim"><b>Monthly limit $100</b> · $45 used</div><div class="pv-bar"><i></i></div></div><p class="pv-note">These numbers are an example to show how the report works. Your real numbers start after you join. No code, no charge.</p></div>';
  }
  function draw(keepFocus) {
    var fid = keepFocus && document.activeElement && document.activeElement.id, pos = fid ? document.activeElement.selectionStart : null;
    var ed = root.querySelector('#tpEd'), y = ed ? ed.scrollTop : 0;
    root.querySelector('#tpEd').innerHTML = editor(); root.querySelector('#tpEd').scrollTop = y;
    preview();
    if (fid) { var e = root.querySelector('#' + fid); if (e) { e.focus(); try { e.setSelectionRange(pos, pos); } catch (er) { /* fine */ } } }
  }
  function preview() {
    root.style.setProperty('--tc', S.color);
    root.querySelector('#tpPv').innerHTML = tab === 'page' ? pagePreview() : tab === 'app' ? appPreview() : numbersPreview();
    [].forEach.call(root.querySelectorAll('.tp-tabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); });
    var st = strength(), m = root.querySelector('.tp-meter'); if (m) { m.querySelector('b').textContent = 'Page strength: ' + st.pct + '%'; m.querySelector('em').style.width = st.pct + '%'; }
  }
  root.innerHTML = '<div class="tp-top"><div class="tp-tabs" role="tablist"><button type="button" data-tab="page" class="on">Your page</button><button type="button" data-tab="app">In the app</button><button type="button" data-tab="numbers">Your numbers</button></div><span class="tp-priv">🔒 Only you can see this · saved on this device</span></div>' +
    '<div class="tp-mob"><button type="button" data-mob="edit" class="on">Edit</button><button type="button" data-mob="pv">Preview</button></div>' +
    '<div class="tp-split" data-mob="edit"><div class="tp-ed" id="tpEd"></div><div class="tp-pv" id="tpPv"></div></div>' +
    '<div class="tp-keep"><div><b>Like it? Keep your page.</b><span>Free page · first month free · no contract. Everything you made comes with you.</span></div><button type="button" id="tpKeep">Keep my page · sign up free →</button></div>';
  draw();
  // ---------- events ----------
  var FIELD = { tpName: 'name', tpAddr: 'address', tpCity: 'city', tpPhone: 'phone', tpWeb: 'website', tpHours: 'hours', tpHead: 'headline', tpAbout: 'about', tpOffer: 'offer' };
  var sugT;
  root.addEventListener('input', function (e) {
    var t = e.target;
    if (FIELD[t.id]) { S[FIELD[t.id]] = t.value; save(); preview(); if (t.id === 'tpName') { clearTimeout(sugT); sugT = setTimeout(suggest, 600); } return; }
    var box = t.closest('.tp-rows'); if (box) { S[box.getAttribute('data-rows')][+t.getAttribute('data-i')][t.getAttribute('data-f')] = t.value; save(); preview(); }
  });
  root.addEventListener('change', function (e) { if (e.target.id === 'tpFile') addPhotos(e.target.files); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; preview(); return; }
    if (b.dataset.mob) { mob = b.dataset.mob; root.querySelector('.tp-split').setAttribute('data-mob', mob); [].forEach.call(root.querySelectorAll('.tp-mob button'), function (x) { x.classList.toggle('on', x.dataset.mob === mob); }); window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' }); return; }
    if (b.dataset.kind) { var nk = b.dataset.kind, fresh = S.svcs.every(function (s, i) { var d = SVC[S.kind][i]; return d && s.name === d[0]; }); S.kind = nk; if (fresh) S.svcs = SVC[nk].map(function (s) { return { name: s[0], price: s[1] === '' ? '' : String(s[1]) }; }); if (COLORS.indexOf(S.color) < 0 || KINDS.some(function (k) { return k[2] === S.color; })) S.color = KOF[nk][2]; save(); draw(); return; }
    if (b.dataset.color) { S.color = b.dataset.color; save(); draw(); return; }
    var ch = b.closest('.tp-chips'); if (ch) { if (ch.dataset.one) { S[ch.dataset.one] = b.dataset.v; } else { var key = ch.dataset.key, at = S[key].indexOf(b.dataset.v); if (at >= 0) S[key].splice(at, 1); else S[key].push(b.dataset.v); } save(); draw(); return; }
    if (b.dataset.add) { S[b.dataset.add].push({}); save(); draw(); var rr = root.querySelectorAll('[data-rows="' + b.dataset.add + '"] .tp-row'); if (rr.length) rr[rr.length - 1].querySelector('input').focus(); return; }
    if (b.dataset.del != null && b.closest('.tp-rows')) { S[b.closest('.tp-rows').dataset.rows].splice(+b.dataset.del, 1); save(); draw(); return; }
    if (b.dataset.delph != null) { S.photos.splice(+b.dataset.delph, 1); save(); draw(); return; }
    if (b.dataset.pick != null) { pick(+b.dataset.pick); return; }
    if (b.id === 'tpKeep') keep();
  });
  // Name search: OpenStreetMap (free). Fills address, phone, website and hours when the map has them.
  var found = [];
  async function suggest() {
    var box = root.querySelector('#tpSug'), qv = (S.name || '').trim(); if (qv.length < 3) { box.hidden = true; return; }
    try {
      var r = await fetch('https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=5&countrycodes=us&viewbox=-84.75,34.1,-84.0,33.5&q=' + encodeURIComponent(qv));
      found = (await r.json()).filter(function (x) { return x.name; });
    } catch (er) { found = []; }
    if (!found.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<small>Is this your business? Tap it to fill in the rest.</small>' + found.map(function (x, i) { var a = x.address || {}; return '<button type="button" data-pick="' + i + '"><b>' + esc(x.name) + '</b><span>' + esc([[a.house_number, a.road].filter(Boolean).join(' '), a.city || a.town || a.suburb || a.county].filter(Boolean).join(', ')) + '</span></button>'; }).join('') + '<small>Not listed? Just keep typing; you can fill it in yourself.</small>';
  }
  function pick(i) {
    var x = found[i]; if (!x) return; var a = x.address || {}, t = x.extratags || {};
    S.name = x.name; S.address = [a.house_number, a.road].filter(Boolean).join(' ') || S.address; S.city = [a.city || a.town || a.suburb || a.county, a.state === 'Georgia' ? 'GA' : a.state].filter(Boolean).join(', ') || S.city;
    S.phone = t.phone || t['contact:phone'] || S.phone; S.website = t.website || t['contact:website'] || S.website;
    if (t.opening_hours && !S.hours) S.hours = niceHours(t.opening_hours);
    save(); draw();
  }
  function niceHours(oh) {
    var D = { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'Holidays' };
    var tm = function (h, m) { h = +h; var ap = h >= 12 && h < 24 ? 'PM' : 'AM', hh = h % 12 || 12; return hh + (m !== '00' ? ':' + m : '') + ' ' + ap; };
    return oh.split(/\s*;\s*/).map(function (part) {
      return part.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, function (d) { return D[d]; }).replace(/-/g, '–').replace(/(\d{2}):(\d{2})/g, function (x, h, m) { return tm(h, m); }).replace(/\boff\b/i, 'Closed');
    }).join(' · ');
  }
  // Photos from this device: shrunk to about 900 px so they fit in the browser's storage.
  function addPhotos(files) {
    [].slice.call(files || [], 0, 6 - S.photos.length).forEach(function (f) {
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () { var s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); S.photos.push(c.toDataURL('image/jpeg', 0.72)); save(); draw(); };
      img.src = url;
    });
  }
  // Keep my page: hand everything to the sign-up form's own draft, then open the sign-up.
  function keep() {
    var v = { fName: S.name || '', fAddr: S.address || '', fCity: S.city || '', fPhone: S.phone || '', fWeb: S.website || '', fHours: S.hours || '', fAbout: [S.headline, S.about].filter(Boolean).join(' ').slice(0, 500), fOffer: S.offer || '' };
    var svcs = S.svcs.filter(function (s) { return s.name; }).map(function (s) { var n = String(s.price).replace(/[^\d.]/g, ''); return { name: s.name, price: n, minutes: '' }; });
    var extra = {}; if (S.langs.length) extra.langs = S.langs; if (S.pay.length) extra.pay = S.pay; if (S.amen.length) extra.amen = S.amen;
    var team = S.team.filter(function (t) { return t.n; }); if (team.length) extra.team = team;
    var faq = S.faq.filter(function (f) { return f.q && f.a; }); if (faq.length) extra.faq = faq;
    try {
      localStorage.setItem('carvessa:pagedraft:v1', JSON.stringify({ at: Date.now(), v: v, kind: S.kind, header: null, logo: null, photos: [], svcs: svcs.length ? svcs : null, step: 0, seen: 0 }));
      localStorage.setItem('carvessa:pagedraft:more', JSON.stringify({ at: Date.now(), extra: extra, photos: S.photos.filter(function (p) { return /^data:image/.test(p); }), visit: S.visit }));
    } catch (er) { /* private mode: the sign-up still works, they type it again */ }
    location.href = '/business/join/?kind=' + encodeURIComponent(S.kind) + '&src=page-builder&color=' + encodeURIComponent(S.color);
  }
})();
