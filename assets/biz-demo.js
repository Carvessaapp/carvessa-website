// Business HQ DEMO (Dec 15, 2026, Loudjier: 'I want a demo… to help build on', starting with the dealer's Your cars).
// Loaded only when the page has ?demo=1 (inline check in bizpages.py). Replaces the Supabase client with a pretend one
// that keeps everything in this browser tab: no login, nothing saved, nothing sent. Reload = start over.
(function () {
  var now = function () { return new Date().toISOString(); };
  var ago = function (d) { return new Date(Date.now() - d * 864e5).toISOString(); };
  var uid = function () { return 'demo-' + Math.random().toString(36).slice(2, 10); };
  var USER = { id: 'demo-user', email: 'demo@carvessa.app', user_metadata: { first_name: 'Demo' } };
  var BIZ = 'demo-biz';
  // Two demos: ?demo=1 (or dealer) = a used-car dealer, ?demo=shop = a repair shop.
  var DK = (location.search.match(/[?&]demo=(shop|lender|insurance)/) || [])[1];
  var SHOP = !!DK; // every non-dealer demo uses the shop sample data
  var BK = { shop: 'repair', lender: 'credit_union', insurance: 'insurance' }[DK] || 'dealer';
  var hrs = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); };
  var car = function (o) { return Object.assign({ id: uid(), business_id: BIZ, vin: null, trim: null, body: null, color: null, photos: [], note: null, live: true, sold_at: null, source: 'owner', created_at: ago(3), updated_at: ago(1) }, o); };
  var D1 = 'demo-driver-1', D2 = 'demo-driver-2', D3 = 'demo-driver-3';
  var chat = function (o) { return Object.assign({ id: uid(), business_id: BIZ, status: 'open', created_at: hrs(30), last_at: hrs(2), driver_seen_at: hrs(2), biz_seen_at: null, request_id: null, started_by_business: false, driver_stop: false, car_id: null, wants: null, miles: null }, o); };
  var msg = function (c, fromBiz, body, h, extra) { return Object.assign({ id: uid(), chat_id: c.id, sender: fromBiz ? 'demo-user' : c.driver, from_business: fromBiz, body: body, photos: [], price: null, price_note: null, created_at: hrs(h), offer: null, offer_status: null, offer_at: null }, extra || {}); };
  var cars = SHOP ? [] : [
    car({ year: 2021, make: 'Honda', model: 'CR-V', trim: 'EX-L', miles: 48200, price: 23900, color: 'White', vin: '7FARW2H80ME000001' }),
    car({ year: 2020, make: 'Toyota', model: 'Camry', trim: 'SE', miles: 41000, price: 20495, color: 'Silver' }),
    car({ year: 2019, make: 'Toyota', model: 'Tacoma', trim: 'SR5', miles: 63000, price: 29900, color: 'Red' }),
    car({ year: 2022, make: 'Honda', model: 'Civic', trim: 'LX', miles: 33000, price: 21800, color: 'Red' }),
    car({ year: 2018, make: 'Nissan', model: 'Rogue', trim: 'SV', miles: 71000, price: 13900, color: 'Gray', live: false, sold_at: ago(2) })
  ];
  var c1, c2, c3, chats, msgs;
  if (SHOP) {
    c1 = chat({ driver: D1, driver_name: 'Maria', kind: 'quote', car: '2017 Toyota Corolla', miles: 88400, topic: 'Brakes squeal when I stop', last_at: hrs(1) });
    c2 = chat({ driver: D2, driver_name: 'James', kind: 'message', car: '2019 Honda Accord', topic: 'Oil change Saturday?', last_at: hrs(5), biz_seen_at: hrs(4) });
    c3 = chat({ driver: D3, driver_name: 'Ana', kind: 'quote', car: '2016 Nissan Altima', miles: 112000, topic: 'Check this car before I buy', last_at: hrs(20), biz_seen_at: hrs(19) });
    chats = [c1, c2, c3];
    msgs = [msg(c1, false, 'Hi! My brakes squeal every time I stop. Front I think. How much for pads?', 1.2),
      msg(c2, false, 'Do you have time for an oil change Saturday morning?', 6), msg(c2, true, 'Yes! 9 AM or 11 AM works. Which one?', 5),
      msg(c3, false, 'I’m about to buy this Altima from a private seller. Can you check it before I pay?', 21),
      msg(c3, true, 'Sure. Our pre-purchase check is a test drive, a lift inspection and a code scan, with photos.', 20, { offer: { lines: [{ t: 'Pre-purchase inspection', p: 120 }], total: 120, warranty: null, earliest: 'Tomorrow 10 AM' }, offer_status: 'sent', offer_at: hrs(20) })];
  } else {
    c1 = chat({ driver: D1, driver_name: 'Marcus', kind: 'buyer', car: '2021 Honda CR-V EX-L', miles: 48200, topic: 'Out-the-door price', car_id: cars[0].id, wants: ['Out-the-door price in writing', 'I have a trade-in'], last_at: hrs(1) });
    c2 = chat({ driver: D2, driver_name: 'Lucia', kind: 'buyer', car: '2019 Toyota Tacoma SR5', miles: 63000, topic: 'Is it still there?', car_id: cars[2].id, wants: ['Is it still there?', 'Test drive'], last_at: hrs(26) });
    c3 = chat({ driver: D3, driver_name: 'Andre', kind: 'message', car: null, topic: 'Do you take trade-ins?', last_at: hrs(50), biz_seen_at: hrs(49) });
    chats = [c1, c2, c3];
    msgs = [msg(c1, false, 'Hi! What’s the out-the-door price (with tax and fees, in writing) for the 2021 Honda CR-V EX-L? I’d like: Out-the-door price in writing, I have a trade-in.', 1.1),
      msg(c2, false, 'Is the Tacoma still there? Could I test drive it Saturday?', 27),
      msg(c3, false, 'Do you take trade-ins? I have a 2012 Corolla.', 51), msg(c3, true, 'We do! Bring it by any weekday and we’ll give you a written number.', 50)];
  }
  var name = { shop: 'Sample Auto Repair (demo)', lender: 'Sample Community Credit Union (demo)', insurance: 'Sample Insurance Agency (demo)' }[DK] || 'Sample Motors (demo)';
  var DB = {
    businesses: [{ id: BIZ, owner: USER.id, slug: SHOP ? 'demo-auto-repair' : 'demo-motors', name: name, kind: BK, status: 'live', city: 'Marietta, GA', state: 'GA', address: '1 Example Way', phone: '(555) 010-0100', website: null,
      hours: 'Mon–Fri 8 AM–6 PM · Sat 9 AM–2 PM', about: DK === 'lender' ? 'A member-owned credit union. Car loans for every credit history, in English and Spanish.' : DK === 'insurance' ? 'Local agency. Car insurance quotes in English and Spanish.' : SHOP ? 'Family shop since 2009. Brakes, tires, oil changes and pre-purchase checks. Hablamos español.' : 'Hand-picked used cars, honest prices. Every car shows Carvessa’s fair-price check.',
      offer: null, photos: [], extra: {}, founding: true, brand_color: '#1F5FBF', hq_dark: false, lat: 33.95, lon: -84.55, notify_email: true, created_at: ago(40), updated_at: ago(1), agreed_at: ago(40), since_year: 2009, customer_parts: 'ask', social: {}, header: null, logo: null, trust_score: 80, trust_checks: {} }],
    dealer_cars: cars,
    biz_chats: chats,
    biz_messages: msgs,
    business_services: DK === 'lender' ? [
      { id: uid(), business_id: BIZ, name: 'Used car loans', price_from: null, minutes: null, bookable: false, sort: 0, note: 'Ask about current rates' },
      { id: uid(), business_id: BIZ, name: 'New car loans', price_from: null, minutes: null, bookable: false, sort: 1, note: null },
      { id: uid(), business_id: BIZ, name: 'Refinance my car loan', price_from: null, minutes: null, bookable: false, sort: 2, note: null }] : DK === 'insurance' ? [
      { id: uid(), business_id: BIZ, name: 'Car insurance quote', price_from: null, minutes: null, bookable: false, sort: 0, note: 'English y Español' },
      { id: uid(), business_id: BIZ, name: 'Rideshare driver coverage', price_from: null, minutes: null, bookable: false, sort: 1, note: null }] : SHOP ? [
      { id: uid(), business_id: BIZ, name: 'Oil change (synthetic)', price_from: 69, minutes: 30, bookable: true, sort: 0, note: null },
      { id: uid(), business_id: BIZ, name: 'Front brake pads', price_from: 189, minutes: 90, bookable: true, sort: 1, note: 'per axle' },
      { id: uid(), business_id: BIZ, name: 'Pre-purchase inspection', price_from: 120, minutes: 60, bookable: true, sort: 2, note: 'test drive, lift, code scan, photos' },
      { id: uid(), business_id: BIZ, name: 'Check engine light scan', price_from: 0, minutes: 20, bookable: true, sort: 3, note: 'free with repair' }] : [],
    business_reviews: [
      { id: uid(), business_id: BIZ, author: D1, first_name: SHOP ? 'Keisha' : 'Tony', stars: 5, body: SHOP ? 'Fixed my brakes same day and showed me the old pads. Fair price.' : 'Price on the window was the price I paid. No surprises.', photos: [], status: 'visible', reply: null, created_at: ago(4), updated_at: ago(4) },
      { id: uid(), business_id: BIZ, author: D2, first_name: 'Luis', stars: 4, body: SHOP ? 'Buen servicio, me explicaron todo en español.' : 'Good car, took a little long on paperwork.', photos: [], status: 'visible', reply: 'Thank you, Luis! We’re speeding that up.', reply_at: ago(8), created_at: ago(9), updated_at: ago(8) }],
    business_posts: [{ id: uid(), business_id: BIZ, kind: 'special', title: SHOP ? '$20 off brake pads this week' : 'Free oil change with every car this month', body: SHOP ? 'Show this deal at the counter.' : 'Ask when you come in.', until: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), created_at: ago(3), template: null, price: null, fine: null, who: null, codes: false, alert: false, alerted: 0, photos: [], was_price: null }],
    business_sales: [
      { id: uid(), business_id: BIZ, amount: SHOP ? 189 : 21500, note: SHOP ? 'Brake pads · from Carvessa' : '2020 Camry · Carvessa buyer', day: ago(6).slice(0, 10), created_at: ago(6) },
      { id: uid(), business_id: BIZ, amount: SHOP ? 69 : 15200, note: SHOP ? 'Oil change' : '2017 Escape', day: ago(13).slice(0, 10), created_at: ago(13) }],
    business_stats: (function () { var o = []; for (var d = 0; d < 30; d++) { var day = ago(d).slice(0, 10); o.push({ business_id: BIZ, day: day, kind: 'view', n: 3 + ((d * 7) % 9) }); if (d % 3 === 0) o.push({ business_id: BIZ, day: day, kind: 'call', n: 1 + (d % 2) }); if (d % 4 === 0) o.push({ business_id: BIZ, day: day, kind: 'directions', n: 1 }); } return o; })(),
    appointments: SHOP ? [{ id: uid(), business_id: BIZ, driver: D2, driver_name: 'James', service: 'Oil change (synthetic)', minutes: 30, starts_at: new Date(Date.now() + 2 * 864e5).toISOString(), car: '2019 Honda Accord', note: null, remind: true, status: 'confirmed', created_at: ago(1), updated_at: ago(1) }] : []
  };
  // Car Talk sample (demo only).
  var tp = function (o) { return Object.assign({ id: uid(), author: 'demo-x', author_name: 'Member', topic: 'other', body: null, car: null, status: 'visible', answers: 0, created_at: hrs(5), updated_at: hrs(5) }, o); };
  var P1 = tp({ author_name: 'Derek', topic: 'buying', title: 'Is $18,500 fair for a 2018 CR-V EX with 74k miles?', body: 'Dealer in Marietta. One owner, clean title they say. Out the door they want $21,200.', car: '2018 Honda CR-V EX', answers: 2, created_at: hrs(3) });
  var P2 = tp({ author_name: 'Rosa', topic: 'lights', title: 'Tire light stays on but all 4 tires have 35 PSI', car: '2017 Chevy Trax', answers: 1, created_at: hrs(20) });
  var P3 = tp({ author_name: 'Kim', topic: 'money', title: 'Credit union or dealer financing for my first car?', answers: 0, created_at: hrs(30) });
  DB.talk_posts = [P1, P2, P3];
  DB.talk_answers = [
    { id: uid(), post_id: P1.id, author: 'demo-y', author_name: 'Tony', business_id: null, business_name: null, body: 'Carvessa’s Check a car said fair for that one. Ask what the $2,700 on top is: tax is about 7% in Georgia, the rest is fees. Ask for it in writing.', helpful: 6, status: 'visible', created_at: hrs(2) },
    { id: uid(), post_id: P1.id, author: 'demo-z', author_name: 'Sam', business_id: 'b1', business_name: 'Sample Auto Repair (demo)', body: 'Get it checked before you sign. On 2017–2018 CR-Vs we look for oil that smells like gas (Honda had a fix for it).', helpful: 4, status: 'visible', created_at: hrs(1.5) },
    { id: uid(), post_id: P2.id, author: 'demo-y', author_name: 'Luis', business_id: null, business_name: null, body: 'Mine did that after new tires. The shop had to reset the sensors. Took 10 minutes.', helpful: 3, status: 'visible', created_at: hrs(18) }];
  DB.talk_votes = []; DB.talk_reports = [];
  DB.app_flags = [{ key: 'talk_public', on_: false }, { key: 'find_public', on_: false }];
  // Server lookups the screens use, answered from the sample data.
  var RPC = {
    feature_open: function () { return true; },
    preview_user: function () { return true; },
    talk_moderate: function (a) { var t = DB[a.k === 'post' ? 'talk_posts' : 'talk_answers'].filter(function (x) { return x.id === a.t; })[0]; if (t) t.status = a.s; return null; },
    biz_customers: function () { return chats.map(function (c) { return { driver: c.driver, name: c.driver_name, car: c.car, how: 'wrote' }; }); },
    biz_requests_near: function () {
      if (DK === 'lender') return [
        { id: uid(), driver_name: 'Tasha', kind: 'loan', car: '2020 Toyota Camry SE', need: 'Car loan: Used car around $20,000, about $2,000 down. What rates do you offer?', place: 'Marietta, GA', dist: 2.1, created_at: hrs(2), answers: 0, chat_id: null, photos: [], video: null, miles: 41000, vin: null, own_parts: false },
        { id: uid(), driver_name: 'Victor', kind: 'loan', car: '2019 Honda CR-V', need: 'Car loan: First car, no credit history yet. Can I get a loan with a co-signer?', place: 'Smyrna, GA', dist: 5.4, created_at: hrs(11), answers: 1, chat_id: null, photos: [], video: null, miles: null, vin: null, own_parts: false }];
      if (DK === 'insurance') return [
        { id: uid(), driver_name: 'Carmen', kind: 'insurance', car: '2021 Honda Civic LX', need: 'Insurance quote: One driver, clean record, Marietta. Hablo español.', place: 'Marietta, GA', dist: 1.8, created_at: hrs(4), answers: 0, chat_id: null, photos: [], video: null, miles: 30000, vin: null, own_parts: false }];
      return SHOP ? [
      { id: uid(), driver_name: 'Derek', kind: 'inspect', car: '2018 Honda CR-V EX', need: 'I’m about to buy this car from a dealer. Can you check it before I pay?', place: 'Marietta, GA', dist: 3.2, created_at: hrs(3), answers: 1, chat_id: null, photos: [], video: null, miles: 74000, vin: null, own_parts: false },
      { id: uid(), driver_name: 'Rosa', kind: 'repair', car: '2015 Ford Focus', need: 'Check engine light on, car shakes at stops.', place: 'Smyrna, GA', dist: 6.8, created_at: hrs(9), answers: 0, chat_id: null, photos: [], video: null, miles: 121000, vin: null, own_parts: false }] : []; },
    businesses_near: function (a) {
      var all = [
        { id: 'd1', slug: 'demo-auto-repair', name: 'Sample Auto Repair (demo)', kind: 'repair', city: 'Marietta, GA', phone: '(555) 010-0100', logo: null, brand_color: '#1F5FBF', founding: true, dist: 2.4, stars: 4.8, reviews: 31, services: [{ name: 'Oil change (synthetic)', from: 69 }, { name: 'Front brake pads', from: 189 }, { name: 'Pre-purchase inspection', from: 120 }] },
        { id: 'd2', slug: 'demo-tire-pros', name: 'Sample Tire Pros (demo)', kind: 'tires', city: 'Smyrna, GA', phone: '(555) 010-0101', logo: null, brand_color: '#1A7F4B', founding: false, dist: 4.1, stars: 4.6, reviews: 12, services: [{ name: 'Flat tire repair', from: 25 }, { name: 'Wheel alignment', from: 99 }] },
        { id: 'd3', slug: 'demo-collision', name: 'Sample Collision Center (demo)', kind: 'body', city: 'Kennesaw, GA', phone: '(555) 010-0102', logo: null, brand_color: '#B4500C', founding: true, dist: 6.7, stars: 4.9, reviews: 54, services: [{ name: 'Dent repair', from: 150 }, { name: 'Windshield replacement', from: 280 }] },
        { id: 'd4', slug: 'demo-credit-union', name: 'Sample Community Credit Union (demo)', kind: 'credit_union', city: 'Marietta, GA', phone: '(555) 010-0103', logo: null, brand_color: '#123A78', founding: false, dist: 3.0, stars: null, reviews: 0, services: [{ name: 'Used car loans', from: null }, { name: 'Refinance my car loan', from: null }] },
        { id: 'd5', slug: 'demo-motors', name: 'Sample Motors (demo)', kind: 'dealer', city: 'Marietta, GA', phone: '(555) 010-0104', logo: null, brand_color: '#1F5FBF', founding: true, dist: 5.2, stars: 4.4, reviews: 9, services: [] },
        { id: 'd6', slug: 'demo-repair-2', name: 'Sample Family Garage (demo)', kind: 'repair', city: 'Smyrna, GA', phone: '(555) 010-0105', logo: null, brand_color: '#5A3D6E', founding: false, dist: 7.9, stars: 4.5, reviews: 18, services: [{ name: 'Check engine light scan', from: 0 }, { name: 'A/C recharge', from: 129 }] }
      ];
      return all.filter(function (b) { return !a || !a.k || b.kind === a.k; }).sort(function (x, y) { return x.dist - y.dist; });
    },
    business_followers: function () { return 14; },
    business_count: function () { return 37; }
  };
  var PH = window.BZ_DEMO_PH = {};
  function Q(table) {
    this.t = table; this.f = []; this.op = 'select'; this.val = null; this.one = 0; this.cnt = false; this.head = false; this.ord = []; this.lim = null;
  }
  var P = Q.prototype;
  P.select = function (cols, o) { if (this.op === 'select') this.op = 'select'; this.ret = true; if (o && o.count) this.cnt = true; if (o && o.head) this.head = true; return this; };
  ['eq', 'neq', 'gte', 'lte', 'gt', 'lt', 'in', 'is', 'ilike', 'like', 'contains', 'not', 'or', 'filter', 'match', 'range'].forEach(function (k) {
    P[k] = function (c, v, w) {
      if (k === 'eq') this.f.push(function (r) { return r[c] == v; });
      else if (k === 'neq') this.f.push(function (r) { return r[c] != v; });
      else if (k === 'gte') this.f.push(function (r) { return r[c] >= v; });
      else if (k === 'lte') this.f.push(function (r) { return r[c] <= v; });
      else if (k === 'gt') this.f.push(function (r) { return r[c] > v; });
      else if (k === 'lt') this.f.push(function (r) { return r[c] < v; });
      else if (k === 'in') this.f.push(function (r) { return (v || []).indexOf(r[c]) >= 0; });
      else if (k === 'is') this.f.push(function (r) { return v === null ? r[c] == null : r[c] === v; });
      else if (k === 'match') this.f.push(function (r) { return Object.keys(c).every(function (x) { return r[x] == c[x]; }); });
      return this;
    };
  });
  P.order = function (c, o) { this.ord.push([c, !(o && o.ascending === false)]); return this; };
  P.limit = function (n) { this.lim = n; return this; };
  P.single = function () { this.one = 1; return this; };
  P.maybeSingle = function () { this.one = 2; return this; };
  P.insert = function (v) { this.op = 'insert'; this.val = v; return this; };
  P.upsert = function (v) { this.op = 'insert'; this.val = v; return this; };
  P.update = function (v) { this.op = 'update'; this.val = v; return this; };
  P.delete = function () { this.op = 'delete'; return this; };
  P.run = function () {
    var rows = DB[this.t] || (DB[this.t] = []), f = this.f, hit = function (r) { return f.every(function (g) { return g(r); }); }, out;
    if (this.op === 'insert') {
      var tbl = this.t; out = (Array.isArray(this.val) ? this.val : [this.val]).map(function (v) { var r = Object.assign({ id: uid(), created_at: now(), updated_at: now() }, tbl === 'talk_posts' ? { author: USER.id, author_name: 'Demo', status: 'visible', answers: 0, topic: 'other' } : tbl === 'talk_answers' ? { author: USER.id, author_name: 'Demo', status: 'visible', helpful: 0, business_name: null } : tbl === 'talk_votes' ? { voter: USER.id } : {}, v);
        if (tbl === 'talk_answers') { (DB.talk_posts.filter(function (x) { return x.id === r.post_id; })[0] || {}).answers++; if (r.business_id) r.business_name = name; }
        if (tbl === 'talk_votes') { var an = DB.talk_answers.filter(function (x) { return x.id === r.answer_id; })[0]; if (an) an.helpful++; } if (r.live === false && !r.sold_at) r.sold_at = now(); rows.unshift(r); return r; });
    } else if (this.op === 'update') {
      var v = this.val; out = rows.filter(hit); out.forEach(function (r) { var was = r.live; Object.assign(r, v, { updated_at: now() }); if (was && r.live === false) r.sold_at = now(); if (r.live) r.sold_at = null; });
    } else if (this.op === 'delete') {
      out = rows.filter(hit); DB[this.t] = rows.filter(function (r) { return !hit(r); });
      if (this.t === 'talk_votes') out.forEach(function (v) { var an = DB.talk_answers.filter(function (x) { return x.id === v.answer_id; })[0]; if (an) an.helpful = Math.max(0, an.helpful - 1); });
    } else {
      out = rows.filter(hit);
      this.ord.slice().reverse().forEach(function (o) { out.sort(function (a, b) { var x = a[o[0]], y = b[o[0]]; if (x === y) return 0; if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : -1) * (o[1] ? 1 : -1); }); });
      if (this.lim != null) out = out.slice(0, this.lim);
    }
    out = out.map(function (r) { return Object.assign({}, r); });
    var res = { data: this.head ? null : out, error: null, count: out.length };
    if (this.one) res.data = out[0] || null;
    if (this.one === 1 && !out[0] && this.op === 'select') res.error = { message: 'No rows (demo)' };
    return res;
  };
  P.then = function (a, b) { var self = this; return new Promise(function (r) { setTimeout(function () { r(self.run()); }, 120); }).then(a, b); };
  var session = { user: USER, access_token: 'demo' };
  var chan = { on: function () { return chan; }, subscribe: function () { return chan; }, unsubscribe: function () {} };
  var mock = {
    from: function (t) { return new Q(t); },
    rpc: function (n, a) { var f = RPC[n]; return Promise.resolve({ data: f ? f(a) : [], error: null }); },
    channel: function () { return chan; }, removeChannel: function () {},
    functions: { invoke: function () { return Promise.resolve({ data: null, error: { message: 'Not in the demo' } }); } },
    storage: { from: function () { return {
      upload: function (path, blob) { try { PH[path] = URL.createObjectURL(blob); } catch (e) {} return Promise.resolve({ data: { path: path }, error: null }); },
      getPublicUrl: function (p) { return { data: { publicUrl: PH[p] || '' } }; },
      remove: function () { return Promise.resolve({ data: [], error: null }); }
    }; } },
    auth: {
      getSession: function () { return Promise.resolve({ data: { session: session }, error: null }); },
      getUser: function () { return Promise.resolve({ data: { user: USER }, error: null }); },
      onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; },
      signOut: function () { location.href = '/business/'; return Promise.resolve({ error: null }); },
      updateUser: function () { return Promise.resolve({ data: { user: USER }, error: null }); }
    }
  };
  window.supabase = { createClient: function () { return mock; } };
  // A clear banner so nobody mistakes the demo for a real dealer account.
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.setAttribute('role', 'note');
    b.style.cssText = 'position:relative;z-index:60;background:#B4500C;color:#fff;font:700 14px/1.35 Manrope,system-ui,sans-serif;padding:9px 16px;text-align:center';
    b.innerHTML = 'DEMO · a sample business with sample customers. Nothing is saved or sent. Reload to start over.';
    document.body.insertBefore(b, document.body.firstChild);
  });
})();
