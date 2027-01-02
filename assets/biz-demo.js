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
  // 'Your site is ready' links (picture 450 #2, Dec 22, 2026): a sample site can carry a business's own name (n) and city (c)
  // from the link. Only shown in this tab; nothing is saved, and the strip says it's a sample.
  var QP = new URLSearchParams(location.search);
  var NAME_IN = /[?&]src=sample/.test(location.search) ? (QP.get('n') || '').replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  var CITY_IN = NAME_IN ? (QP.get('c') || '').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  if (NAME_IN.length < 2) NAME_IN = '';
  if (NAME_IN) window.CV_NAMED_SAMPLE = true; // a named sample is never shown as 'Verified by Carvessa'
  var KIND_IN = NAME_IN || /[?&]src=sample/.test(location.search) ? (QP.get('k') || '') : '';  // Jan 2, 2027: sample sites of the new templates pick their kind with k=
  var escH = function (t) { return String(t).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  var hrs = function (h) { return new Date(Date.now() - h * 36e5).toISOString(); };
  var car = function (o) { return Object.assign({ id: uid(), business_id: BIZ, vin: null, trim: null, body: null, color: null, photos: [], clean: {}, note: null, live: true, sold_at: null, source: 'owner', created_at: ago(3), updated_at: ago(1) }, o); };
  var D1 = 'demo-driver-1', D2 = 'demo-driver-2', D3 = 'demo-driver-3';
  var chat = function (o) { return Object.assign({ id: uid(), business_id: BIZ, status: 'open', created_at: hrs(30), last_at: hrs(2), driver_seen_at: hrs(2), biz_seen_at: null, request_id: null, started_by_business: false, driver_stop: false, car_id: null, wants: null, miles: null }, o); };
  var msg = function (c, fromBiz, body, h, extra) { return Object.assign({ id: uid(), chat_id: c.id, sender: fromBiz ? 'demo-user' : c.driver, from_business: fromBiz, body: body, photos: [], price: null, price_note: null, created_at: hrs(h), offer: null, offer_status: null, offer_at: null }, extra || {}); };
  var cars = SHOP ? [] : [
    car({ year: 2021, make: 'Honda', model: 'CR-V', trim: 'EX-L', miles: 48200, price: 23900, color: 'Black', vin: '7FARW2H80ME000001', photos: ['demo/crv.jpg'] }),
    car({ year: 2020, make: 'Toyota', model: 'Camry', trim: 'SE', miles: 41000, price: 20495, color: 'Silver', photos: ['demo/camry.jpg'] }),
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
      msg(c1, true, 'We’re looking at your 2017 Toyota Corolla now.', 0.35, { card: { type: 'stage', stage: 'looking', step: 2, service: 'Front brake pads', car: '2017 Toyota Corolla' } }),
      msg(c1, true, 'Here’s your check report: 3 items.', 0.3, { card: { type: 'report', title: 'Check report', car: '2017 Toyota Corolla', items: [{ t: 'Front brake pads', s: 'now', note: '2 mm left', p: 189, photo: 'demo/w2.jpg' }, { t: 'Rear tires', s: 'soon', note: '4/32 in tread', p: 420, photo: 'demo/w4.jpg' }, { t: 'Battery', s: 'good', note: 'Tested good', p: null, photo: null }] }, card_answer: null }),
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
  if (NAME_IN) name = NAME_IN;
  var KMAP = { tires: 'tires', body: 'body', detail: 'detail', towing: 'tow', tow: 'tow', wash: 'wash', mobile_wash: 'mobile_wash', glass: 'glass', mobile_mech: 'mobile_mech', tint: 'tint', repair: 'repair', other: 'other' };
  var sv = function (n, p, m, note, i) { return { id: uid(), business_id: BIZ, name: n, price_from: p, minutes: m, bookable: true, sort: i, note: note || null }; };
  // Sample services for the new templates' sample sites (Jan 2, 2027). Sample prices on a sample business, like the rest of the demo.
  var KSVC = {
    tires: function () { return [sv('All-season tire, installed', 129, 45, 'per tire', 0), sv('All-terrain tire, installed', 189, 45, 'per tire', 1), sv('Flat repair', 25, 20, null, 2), sv('Tire rotation', 30, 20, null, 3)]; },
    wash: function () { return [sv('Basic wash', 10, 10, null, 0), sv('Shine wash', 18, 12, 'wax + tire shine', 1), sv('Ultimate wash', 25, 15, 'inside vacuum too', 2)]; },
    mobile_wash: function () { return [sv('Outside wash', 45, 45, null, 0), sv('Inside + outside', 95, 90, null, 1), sv('Full detail', 180, 180, null, 2)]; },
    glass: function () { return [sv('Chip repair', 60, 30, null, 0), sv('Windshield replacement', 289, 90, null, 1), sv('Side window', 199, 60, null, 2)]; },
    body: function () { return [sv('Dent repair', 150, 120, null, 0), sv('Bumper repair', 350, 240, null, 1), sv('Paint touch-up', 120, 90, null, 2)]; },
    other: function () { return [sv('Hybrid battery service', 199, 120, null, 0), sv('EV brakes and tires', 149, 60, null, 1), sv('Battery health check', 49, 30, null, 2)]; }
  };
  if (SHOP && KMAP[KIND_IN]) BK = KMAP[KIND_IN];
  var KNAME = { tires: 'Sample Tire Co. (demo)', wash: 'Sample Wash (demo)', mobile_wash: 'Sample Driveway Detail (demo)', glass: 'Sample Auto Glass (demo)', body: 'Sample Collision (demo)', other: 'Sample EV & Hybrid (demo)', tow: 'Sample Towing (demo)', detail: 'Sample Detail (demo)' };
  if (SHOP && !NAME_IN && KNAME[BK]) name = KNAME[BK];
  var DB = {
    businesses: [{ id: BIZ, owner: USER.id, slug: SHOP ? 'demo-auto-repair' : 'demo-motors', name: name, kind: BK, status: 'live', city: CITY_IN || 'Marietta, GA', state: 'GA', address: '1 Example Way', phone: '(555) 010-0100', website: /[?&]web=1/.test(location.search) ? 'exampleautorepair.com' : null,
      hours: 'Mon–Fri 8 AM–6 PM · Sat 9 AM–2 PM', about: DK === 'lender' ? 'A member-owned credit union. Car loans for every credit history, in English and Spanish.' : DK === 'insurance' ? 'Local agency. Car insurance quotes in English and Spanish.' : SHOP ? 'Family shop since 2009. Brakes, tires, oil changes and pre-purchase checks. Hablamos español.' : 'Hand-picked used cars, honest prices. Every car shows Carvessa’s fair-price check.',
      offer: null, photos: SHOP && DK !== 'lender' ? ['demo/w1.jpg', 'demo/w2.jpg', 'demo/w3.jpg', 'demo/w4.jpg', 'demo/w5.jpg', 'demo/w6.jpg'] : [], extra: DK === 'lender' ? { rates: [{ label: 'Used car', apr: 5.49, months: 72 }, { label: 'New car', apr: 4.99, months: 84 }, { label: 'Refinance', apr: 5.25, months: 72 }], rates_on: 'Dec 2026', join: ['Live or work in Cobb County', 'Family of a member'] } : DK === 'insurance' ? { cover: ['Car insurance', 'Rideshare drivers', 'New drivers', 'SR-22', 'Home & renters'], team: [{ n: 'Maria', r: 'Licensed agent' }] } : {}, founding: true, site_design: (/[?&]design=([a-z0-9_]+)/.exec(location.search) || [])[1] || null, since_year: 2009, photo_style: null, photo_which: 'first', stock_photos: true, plan: /[?&]pro=1/.test(location.search) ? 'pro' : 'free', pro_until: null, brand_color: '#1F5FBF', hq_dark: false, lat: 33.95, lon: -84.55, notify_email: true, created_at: ago(40), updated_at: ago(1), agreed_at: ago(40), since_year: 2009, customer_parts: 'ask', social: {}, header: null, logo: null, trust_score: 80, trust_checks: {} }],
    dealer_cars: cars,
    biz_chats: chats,
    biz_messages: msgs,
    business_services: DK === 'lender' ? [
      { id: uid(), business_id: BIZ, name: 'Used car loans', price_from: null, minutes: null, bookable: false, sort: 0, note: 'Ask about current rates' },
      { id: uid(), business_id: BIZ, name: 'New car loans', price_from: null, minutes: null, bookable: false, sort: 1, note: null },
      { id: uid(), business_id: BIZ, name: 'Refinance my car loan', price_from: null, minutes: null, bookable: false, sort: 2, note: null }] : DK === 'insurance' ? [
      { id: uid(), business_id: BIZ, name: 'Car insurance quote', price_from: null, minutes: null, bookable: false, sort: 0, note: 'English y Español' },
      { id: uid(), business_id: BIZ, name: 'Rideshare driver coverage', price_from: null, minutes: null, bookable: false, sort: 1, note: null }] : SHOP && KSVC[BK] ? KSVC[BK]() : SHOP ? [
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
    business_stats: (function () { var o = []; for (var d = 0; d < 30; d++) { var day = ago(d).slice(0, 10); o.push({ business_id: BIZ, day: day, kind: 'view', n: 3 + ((d * 7) % 9) }); if (d % 2 === 0) o.push({ business_id: BIZ, day: day, kind: 'website', n: 1 + (d % 3) }); if (d % 3 === 0) o.push({ business_id: BIZ, day: day, kind: 'call', n: 1 + (d % 2) }); if (d % 4 === 0) o.push({ business_id: BIZ, day: day, kind: 'directions', n: 1 }); } return o; })(),
    business_replies: [],
    business_price_ranges: SHOP && !DK.match(/lender|insurance/) ? [
      { business_id: BIZ, service: 'Front brake pads', car_lo: 149, car_hi: 189, big_lo: 179, big_hi: 229, lux_lo: 219, lux_hi: 289, extra: 'Rotors, if they’re worn: +$90–$140', updated_at: new Date().toISOString() },
      { business_id: BIZ, service: 'Oil change (synthetic)', car_lo: 69, car_hi: 89, big_lo: 89, big_hi: 109, lux_lo: null, lux_hi: null, extra: 'Some cars need more oil', updated_at: new Date().toISOString() }] : [],
    business_line: SHOP ? [{ id: 'demo-line-1', business_id: BIZ, driver: D3, driver_name: 'Ana', car: '2016 Nissan Altima', status: 'waiting', created_at: new Date(Date.now() - 12 * 60e3).toISOString() }, { id: 'demo-line-2', business_id: BIZ, driver: 'demo-dee', driver_name: 'Dee', car: '2019 Honda Accord', status: 'waiting', created_at: new Date(Date.now() - 4 * 60e3).toISOString() }] : [],
    service_reminders: SHOP ? [{ id: uid(), business_id: BIZ, driver: D2, service: 'Oil change', car: '2019 Honda Accord', due_on: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10), status: 'waiting', created_at: ago(140) },
      { id: uid(), business_id: BIZ, driver: D3, service: 'Tire rotation', car: '2016 Nissan Altima', due_on: new Date(Date.now() + 95 * 864e5).toISOString().slice(0, 10), status: 'waiting', created_at: ago(85) }] : [],
    appointments: SHOP ? [{ id: 'demo-appt-today', business_id: BIZ, driver: D1, driver_name: 'Maria', service: 'Front brake pads', minutes: 90, starts_at: new Date(Date.now() - 3600e3).toISOString(), car: '2017 Toyota Corolla', note: 'Squeals when I stop', remind: true, status: 'confirmed', stage: 'looking', stage_at: new Date(Date.now() - 20 * 60e3).toISOString(), created_at: ago(2), updated_at: ago(0) }, { id: uid(), business_id: BIZ, driver: D2, driver_name: 'James', service: 'Oil change (synthetic)', minutes: 30, starts_at: new Date(Date.now() + 2 * 864e5).toISOString(), car: '2019 Honda Accord', note: null, remind: true, status: 'confirmed', created_at: ago(1), updated_at: ago(1) }] : []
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
  // Team logins (picture 426, Dec 18, 2026): &role=front|manager shows Business HQ as a team member; the sample team lives in memory.
  var ROLE = (location.search.match(/[?&]role=(front|manager)/) || [])[1] || null;
  var TEAM = [
    { id: uid(), email: 'marcus@example.com', role: 'manager', name: 'Marcus', user_id: 'demo-marcus', accepted_at: ago(20), expires_at: ago(13), created_at: ago(21), location_id: /[?&]locs=1/.test(location.search) ? 'demo-loc-0' : null },
    { id: uid(), email: 'jada@example.com', role: 'front', name: 'Jada', user_id: 'demo-jada', accepted_at: ago(6), expires_at: ago(-1), created_at: ago(7) },
    { id: uid(), email: 'new.hire@example.com', role: 'front', name: null, user_id: null, accepted_at: null, expires_at: ago(-5), created_at: ago(2) }];
  var bad = function (m) { return { __error: m }; };
  var RPC = {
    // Picture 541 A demo: "Confirm your business" (code 123456 works).
    proof_status: function () { var P = DB.__proof || (DB.__proof = {}); return { domain: /[?&]web=1/.test(location.search) ? 'exampleautorepair.com' : null, signin: USER.email, photo_code: '7K3Q', email: P.email || null, phone_proof: P.phone || { ready: true, done_at: null }, photo: P.photo || { target: null, done_at: null }, done: 0 }; },
    proof_email_send: function (a) { DB.__proof = DB.__proof || {}; DB.__proof.email = { target: a.addr, weak: true, sent_at: new Date().toISOString(), done_at: null }; return { sent: a.addr, weak: true }; },
    proof_check: function (a) { if (String(a.c).replace(/\D/g, '') !== '123456') return false; DB.__proof = DB.__proof || {}; var o = a.k === 'email' ? (DB.__proof.email || {}) : {}; o.done_at = new Date().toISOString(); DB.__proof[a.k] = o; return true; },
    proof_photo_done: function (a) { DB.__proof = DB.__proof || {}; DB.__proof.photo = { target: a.path, done_at: new Date().toISOString() }; return true; },
    // &where=decatur: the member works at the Decatur sample location only (with &locs=1).
    line_count: function () { return DB.business_line.filter(function (l) { return l.status === 'waiting'; }).length; },
    line_mine: function () { var l = DB.business_line.filter(function (x) { return x.driver === USER.id && x.status === 'waiting'; })[0]; return l ? { id: l.id, car: l.car, pos: DB.business_line.filter(function (x) { return x.status === 'waiting' && x.created_at <= l.created_at; }).length } : null; },
    line_join: function (a) { DB.business_line.push({ id: uid(), business_id: BIZ, driver: USER.id, driver_name: 'Demo', car: a.car || null, status: 'waiting', created_at: now() }); return { pos: DB.business_line.filter(function (x) { return x.status === 'waiting'; }).length }; },
    line_leave: function () { DB.business_line.forEach(function (x) { if (x.driver === USER.id) x.status = 'left'; }); return null; },
    line_shop: function (a) { var l = DB.business_line.filter(function (x) { return x.id === a.l; })[0]; if (!l) return bad('This spot isn’t in the line any more.'); l.status = a.action === 'call' ? 'waiting' : a.action === 'here' ? 'here' : 'removed'; if (a.action === 'here') DB.appointments.push({ id: uid(), business_id: BIZ, driver: l.driver, driver_name: l.driver_name, service: 'Walk-in', minutes: 30, starts_at: now(), car: l.car, status: 'confirmed', stage: 'checked_in', stage_at: now(), created_at: now(), updated_at: now() }); return { ok: true }; },
    customer_list: function () { if (DB.businesses[0].plan !== 'pro') return bad('Customer cards come with Pro.'); return DB.biz_chats.map(function (c, i) { return { driver: c.driver, name: c.driver_name, car: c.car, last_at: c.last_at, visits: i === 0 ? 2 : 0, has_note: i === 0 }; }); },
    customer_card: function (a) { var c = DB.biz_chats.filter(function (x) { return x.driver === a.d; })[0] || {};
      return { visits: DB.appointments.filter(function (x) { return x.driver === a.d; }).map(function (x) { return { at: x.starts_at, service: x.service, car: x.car, status: x.status, stage: x.stage }; }),
        reports: DB.biz_messages.filter(function (m) { return m.chat_id === c.id && m.card && m.card.type === 'report'; }).map(function (m) { return { at: m.created_at, items: m.card.items, answer: m.card_answer }; }),
        reminders: DB.service_reminders.filter(function (r) { return r.driver === a.d; }).map(function (r) { return { service: r.service, due: r.due_on, status: r.status }; }),
        offers: DB.biz_messages.filter(function (m) { return m.chat_id === c.id && m.offer; }).map(function (m) { return { at: m.created_at, title: m.offer.title, total: m.offer.total, status: m.offer_status }; }),
        chat: c.id, follows: false, note: (DB.notes = DB.notes || {})[a.d] || (c === DB.biz_chats[0] ? 'Prefers texts after 5 PM.' : ''), first: ago(40) }; },
    customer_note_save: function (a) { (DB.notes = DB.notes || {})[a.d] = a.txt; return null; },
    appt_busy: function () { return []; },
    biz_set_google_review: function (a) { var u = (a.url || '').trim() || null; if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; if (u && !/^https:\/\/((www\.)?google\.[a-z.]+\/(maps|search)|search\.google\.com\/local\/writereview|g\.page\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|g\.co\/kgs\/)/i.test(u)) return bad('That doesn’t look like a Google review link. Copy it from your Google Business Profile › Ask for reviews.'); DB.businesses[0].google_review = u; return u; },
    biz_pro_trial: function () { var b = DB.businesses[0]; if (b.pro_trial_at) return bad('You already used your free Pro week.'); var u = new Date(Date.now() + 7 * 864e5).toISOString(); b.plan = 'pro'; b.pro_until = u; b.pro_trial_at = now(); return u; },
    biz_set_closed: function (a) { var t = new Date(), td = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'), seen = {};
      var out = (a.days || []).filter(function (x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && x.d >= td && !seen[x.d] && (seen[x.d] = 1); }).map(function (x) { return { d: x.d, n: (x.n || '').trim().slice(0, 60) || null }; }).sort(function (x, y) { return x.d < y.d ? -1 : 1; });
      DB.businesses.forEach(function (b) { if (b.id === a.b) b.closed_days = out; }); return out; },
    biz_set_wait: function (a) { var b = DB.businesses[0]; b.wait_min = a.m; b.wait_at = a.m == null ? null : now(); return b.wait_at; },
    appt_stage: function (a) {
      var ap = DB.appointments.filter(function (x) { return x.id === a.a; })[0]; if (!ap) return bad('Appointment not found.');
      ap.stage = a.st; ap.stage_at = now(); var n = ['checked_in', 'looking', 'working', 'ready'].indexOf(a.st) + 1;
      var ch = DB.biz_chats.filter(function (c) { return c.driver === ap.driver; })[0];
      if (ch) DB.biz_messages.push({ id: uid(), chat_id: ch.id, sender: USER.id, from_business: true, body: ['', 'We checked in your ', 'We’re looking at your ', 'We’re working on your ', 'Ready for pickup: your '][n] + (ap.car || 'car') + '.', photos: [], created_at: now(), card: { type: 'stage', stage: a.st, step: n, service: ap.service, car: ap.car } });
      return { ok: true, told: !!ch };
    },
    remind_for_appt: function (a) { if (DB.businesses[0].plan !== 'pro') return bad('Service reminders come with Pro.'); var ap = DB.appointments.filter(function (x) { return x.id === a.a; })[0]; var d = new Date(); d.setMonth(d.getMonth() + a.months); DB.service_reminders.push({ id: uid(), business_id: BIZ, driver: ap.driver, service: a.svc || ap.service, car: ap.car, due_on: d.toISOString().slice(0, 10), status: 'waiting', created_at: now() }); return uid(); },
    remind_add: function (a) { if (DB.businesses[0].plan !== 'pro') return bad('Service reminders come with Pro.'); var d = new Date(); d.setMonth(d.getMonth() + a.months); DB.service_reminders.push({ id: uid(), business_id: BIZ, driver: a.d, service: a.svc, car: a.car, due_on: d.toISOString().slice(0, 10), status: 'waiting', created_at: now() }); return uid(); },
    remind_cancel: function (a) { DB.service_reminders.forEach(function (r) { if (r.id === a.r) r.status = 'canceled'; }); return null; },
    remind_stop: function () { return null; },
    biz_report_answer: function (a) {
      var m = DB.biz_messages.filter(function (x) { return x.id === a.m; })[0]; if (!m) return bad('Not your report.'); if (m.card_answer) return bad('You already answered this report.');
      m.card_answer = { yes: a.picks, at: now() };
      var names = a.picks.map(function (i) { var it = m.card.items[i]; return it.t + (it.p != null ? ' ($' + it.p + ')' : ''); }).join(', ');
      DB.biz_messages.push({ id: uid(), chat_id: m.chat_id, sender: 'driver', from_business: false, body: names ? '✓ Yes, please fix: ' + names + '.' : 'Thanks for the report. Not now.', photos: [], created_at: now() });
      return null;
    },
    my_teams: function () { return ROLE ? [{ business_id: BIZ, role: ROLE, location_id: /[?&]where=decatur/.test(location.search) ? 'demo-loc-0' : null }] : []; },
    team_set_location: function (a) { TEAM.forEach(function (m) { if (m.id === a.mid) m.location_id = a.loc; }); return null; },
    team_list: function () { var own = !ROLE; return TEAM.map(function (m) { return Object.assign({}, m, { email: own ? m.email : null }); }); },
    team_invite: function (a) {
      if (ROLE) return bad('Only the owner can add people.');
      if (DB.businesses[0].plan !== 'pro') return bad('Team logins are a Pro feature.');
      var e = String(a.mail || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('Please check the email.');
      if (e === USER.email) return bad('That’s your own email.');
      var had = TEAM.filter(function (m) { return m.email === e; })[0];
      if (had) { had.role = a.r; return had.id; }
      if (TEAM.length >= 4) return bad('Pro holds up to 4 people besides you.');
      var m = { id: uid(), email: e, role: a.r, name: null, user_id: null, accepted_at: null, expires_at: ago(-7), created_at: now() }; TEAM.push(m); return m.id;
    },
    team_set_role: function (a) { TEAM.forEach(function (m) { if (m.id === a.mid) m.role = a.r; }); return null; },
    team_remove: function (a) { TEAM = TEAM.filter(function (m) { return m.id !== a.mid; }); return null; },
    team_invite_info: function () { return { business: DB.businesses[0].name, role: 'front', expired: false, used: false, mine: true }; },
    team_accept: function () { return BIZ; },
    feature_open: function () { return true; },
    preview_user: function () { return true; },
    set_business_plan: function (a) { var b = DB.businesses[0]; b.plan = a.p; b.pro_until = a.until; return null; },
    business_is_pro: function () { var b = DB.businesses[0]; return b.plan === 'pro'; },
    business_count_src: function () { return null; },
    // Sample monthly report (picture 425). Same shape as the database function; numbers are made up for the demo.
    business_report: function (a) {
      var p = String(a.m || '').split('-'), y = +p[0], mo = +p[1] - 1, today = new Date(), last = new Date(y, mo + 1, 0).getDate();
      var cur = y === today.getFullYear() && mo === today.getMonth(), end = cur ? today.getDate() : last, f = function (n) { return y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(n).padStart(2, '0'); };
      var daily = []; for (var i = 1; i <= end; i++) { var wd = new Date(y, mo, i).getDay(); daily.push({ d: f(i), v: 30 + ((i * 7) % 13) + (wd === 6 ? 55 : wd === 5 ? 20 : 0) }); }
      var views = daily.reduce(function (t, x) { return t + x.v; }, 0), k = end / 30;
      return { from: f(1), to: f(end), full: !cur, prev_from: '', prev_to: '', now: { view: views, call: Math.round(76 * k), directions: Math.round(52 * k) }, before: { view: Math.round(views * 0.85), call: Math.round(68 * k), directions: Math.round(52 * k) },
        chats: Math.round(36 * k), chats_before: Math.round(28 * k), bookings: Math.round(23 * k), bookings_before: Math.round(19 * k), reviews: 5, stars: 4.8, followers_new: 19, followers: 148, sales: 3420, sales_n: 9, daily: daily,
        sources: { app: 52, google: 28, carvessa: 12, qr: 5, direct: 3 }, asked: SHOP ? [{ t: 'Front brake pads', n: 9 }, { t: 'Oil change', n: 7 }, { t: 'Check engine light', n: 5 }, { t: 'Pre-purchase check', n: 3 }] : [{ t: '2021 Honda CR-V EX-L', n: 6 }, { t: '2020 Toyota Camry SE', n: 4 }, { t: 'Trade-in', n: 3 }],
        deals: [{ title: SHOP ? '$20 off brake pads this week' : 'Free oil change with every car this month', taken: 16, used: 12 }] };
    },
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
    business_followers: function () { return window.BZ_DEMO_FOLLOWERS === 0 ? 0 : 14; },
    business_count: function () { return 37; }
  };
  if (ROLE) { DB.businesses[0].owner = 'demo-owner'; DB.businesses[0].plan = 'pro'; }
  if (/[?&]book=1/.test(location.search)) DB.business_booking = [{ business_id: BIZ, active: true, slot_min: 30, capacity: 1, auto_confirm: false, tz: 'America/New_York', blocks: [] }];
  if (/[?&]greview=1/.test(location.search)) DB.businesses[0].google_review = 'https://g.page/r/demo-example/review';
  if (/[?&]closed=1/.test(location.search)) { var cdT = new Date(), cdD = cdT.getFullYear() + '-' + String(cdT.getMonth() + 1).padStart(2, '0') + '-' + String(cdT.getDate()).padStart(2, '0'); DB.businesses[0].closed_days = [{ d: cdD, n: 'Family day' }, { d: cdT.getFullYear() + '-12-31', n: 'New Year’s Eve' }].filter(function (x) { return x.d >= cdD; }); }
  var WQ = /[?&]wait=(-1|0|15|30|45|60)/.exec(location.search); if (WQ) { DB.businesses[0].wait_min = +WQ[1]; DB.businesses[0].wait_at = new Date(Date.now() - 8 * 60e3).toISOString(); }
  if (/[?&]as=driver/.test(location.search)) USER.user_metadata.my_cars = [{ year: 2019, make: 'Honda', model: 'Accord', miles: 61000 }];
  if (/[?&]as=driver/.test(location.search) && SHOP) { DB.businesses[0].owner = 'someone-else'; DB.businesses[0].plan = 'pro'; DB.biz_chats[0].driver = USER.id; DB.biz_messages.forEach(function (m) { if (m.chat_id === DB.biz_chats[0].id && !m.from_business) m.sender = USER.id; }); }
  // Sample site (Dec 19, 2026, Loudjier: 'add a better and fuller site… they need to see why they need us'): &src=sample from the
  // home page and /business/ shows what CUSTOMERS see (no owner notes, no Edit), open, with a live wait and a line.
  var SAMPLE = /[?&]src=sample/.test(location.search);
  if (SAMPLE) { var SB = DB.businesses[0]; SB.owner = 'someone-else'; SB.plan = 'pro'; SB.status = 'live'; SB.hours = 'Mon–Sat 8 AM–7 PM · Sun 10 AM–5 PM'; SB.google_review = 'https://g.page/r/demo-example/review';
    if (SHOP && DK !== 'lender' && DK !== 'insurance') { SB.wait_min = 15; SB.wait_at = new Date(Date.now() - 6 * 60e3).toISOString(); } }
  // Picture 543 (Jan 2, 2027, Loudjier: 'Build picture 543'): a sample made FOR a real business we visit (named: n=).
  // It uses their public details from our list (p phone, a address, c town) and picks services from the words in their
  // name ('Tire and Emission' → tires + the Georgia emissions test). Nothing made up: no years, followers, line or wait.
  if (SAMPLE && NAME_IN && SHOP) (function () {
    var SB = DB.businesses[0];
    var PH_IN = (QP.get('p') || '').replace(/[^\d]/g, '').slice(-10), AD_IN = (QP.get('a') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    SB.phone = PH_IN.length === 10 ? '(' + PH_IN.slice(0, 3) + ') ' + PH_IN.slice(3, 6) + '-' + PH_IN.slice(6) : null;
    SB.address = AD_IN || null;
    SB.since_year = null; SB.founding = false; SB.wait_min = null; SB.wait_at = null;
    DB.business_line = [];
    var W = NAME_IN.toLowerCase(), picks = [], seen = {}, i = 0;
    var add = function (n, p, m, note) { if (seen[n]) return; seen[n] = 1; picks.push(sv(n, p, m, note, i++)); };
    if (/emission/.test(W)) add('Georgia emissions test', 25, 15, 'usually $25 or less');
    if (/tire|tyre|llanta/.test(W)) { add('Used tires, installed', 50, 30, 'per tire'); add('New tires, installed', 129, 45, 'per tire'); add('Flat tire repair', 25, 20); add('Tire rotation and balance', 40, 30); }
    if (/align/.test(W)) add('Wheel alignment', 99, 60);
    if (/brake/.test(W)) add('Front brake pads', 149, 60);
    if (/oil|lube/.test(W)) add('Oil change (synthetic)', 69, 30);
    if (/glass|windshield/.test(W)) { add('Windshield chip repair', 60, 30); add('Windshield replacement', 289, 90); }
    if (/tint/.test(W)) { add('Window tint, full car', 199, 120); add('Front windows only', 99, 60); }
    if (/body|collision|paint|dent/.test(W)) { add('Dent repair', 150, 120); add('Bumper repair', 350, 240); }
    if (/wash/.test(W)) { add('Basic wash', 10, 10); add('Full wash and vacuum', 25, 20); }
    if (/detail/.test(W)) { add('Inside and outside detail', 150, 180); }
    if (/tow/.test(W)) { add('Local tow', 95, 45); add('Jump start or lockout', 60, 30); }
    if (/battery/.test(W)) add('Battery test and replacement', 0, 20, 'test is free');
    if (/transmission/.test(W)) add('Transmission check', 0, 30);
    if (/muffler|exhaust/.test(W)) add('Exhaust and muffler check', 0, 30);
    if (/a\/?c\b|air condition/.test(W)) add('A/C check and recharge', 129, 60);
    if (picks.length) DB.business_services = picks;
    var town = (CITY_IN || '').split(',')[0].trim();
    if (town && SB.address) SB.address = SB.address.replace(new RegExp(',\\s*' + town.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b.*$', 'i'), '');
    var words = [[/emission/, 'emissions tests'], [/tire|tyre|llanta/, 'tires'], [/align/, 'alignments'], [/brake/, 'brakes'], [/oil|lube/, 'oil changes'], [/glass|windshield/, 'windshields'],
      [/tint/, 'window tint'], [/body|collision|paint|dent/, 'body work'], [/wash/, 'car washes'], [/detail/, 'detailing'], [/tow/, 'towing'], [/battery/, 'batteries']].filter(function (x) { return x[0].test(W); }).map(function (x) { return x[1]; });
    SB.about = NAME_IN + (town ? ' in ' + town : '') + (words.length ? ': ' + words.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : '.') + ' Stop by or ask for a price.';
    var first = DB.business_services[0];
    if (DB.business_posts && DB.business_posts[0] && first) { DB.business_posts[0].title = 'Sample deal: $5 off your ' + first.name.replace(/^Georgia /, '').toLowerCase(); DB.business_posts[0].body = 'An example deal. They set their own, or none.'; }
    window.BZ_DEMO_FOLLOWERS = 0;
  })();
  // More than one location (picture 427 A): &locs=1 adds two sample locations to the main page.
  if (/[?&]locs=1/.test(location.search)) {
    var M = DB.businesses[0]; M.loc_name = 'Marietta'; M.plan = 'pro';
    [['Decatur', '88 Church St', 'Decatur, GA', '(555) 010-0102', 'live'], ['Smyrna', '15 Atlanta Rd', 'Smyrna, GA', '(555) 010-0103', 'pending']].forEach(function (l, i) {
      DB.businesses.push(Object.assign({}, M, { id: 'demo-loc-' + i, group_id: M.id, loc_name: l[0], slug: M.slug + '-' + l[0].toLowerCase(), address: l[1], city: l[2], phone: l[3], status: l[4], photos: [], created_at: ago(5 - i) }));
    });
  }
  // Who answered: one reply came from Jada (front desk) so the label shows in the demo.
  (function () { var b = DB.biz_messages.filter(function (m) { return m.from_business; }); if (b.length > 1) b[b.length - 1].sender = 'demo-jada'; })();
  var PH = window.BZ_DEMO_PH = {};
  // Money tab (picture 539): sample receipts, money in, bills and trips. Receipt pictures are drawn here and say EXAMPLE.
  (function () {
    var rc = function (store, lines, total, date) { var t = lines.length; return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect width="300" height="420" fill="#FDFCF8"/><text x="150" y="44" font-family="monospace" font-size="17" font-weight="700" text-anchor="middle">' + store + '</text><text x="150" y="66" font-family="monospace" font-size="11" text-anchor="middle" fill="#555">EXAMPLE RECEIPT · NOT REAL</text><text x="20" y="108" font-family="monospace" font-size="12">' + date + '</text>' + lines.map(function (l, i) { return '<text x="20" y="' + (140 + i * 24) + '" font-family="monospace" font-size="13">' + l[0] + '</text><text x="280" y="' + (140 + i * 24) + '" font-family="monospace" font-size="13" text-anchor="end">' + l[1] + '</text>'; }).join('') + '<text x="20" y="' + (178 + t * 24) + '" font-family="monospace" font-size="15" font-weight="700">TOTAL</text><text x="280" y="' + (178 + t * 24) + '" font-family="monospace" font-size="15" font-weight="700" text-anchor="end">' + total + '</text></svg>'); };
    var day = function (d) { return ago(d).slice(0, 10); };
    var m = function (o) { return Object.assign({ id: uid(), business_id: BIZ, amount: null, miles: null, grp: null, often: 'once', remind_days: null, receipts: [], note: null, by_user: USER.id, by_name: 'Owner', created_at: now() }, o); };
    var nd = function (n) { var d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
    window.BZ_DEMO_MONEY = function (PH) {
      PH['demo/rc1.jpg'] = rc('EXAMPLE AUTO PARTS', [['Brake pads (front)', '$64.99'], ['Rotors x2', '$98.00'], ['Brake fluid', '$11.99'], ['Tax', '$11.44']], '$186.42', 'EXAMPLE');
      PH['demo/rc2.jpg'] = rc('EXAMPLE GAS', [['Regular 14.2 gal', '$41.18']], '$41.18', 'EXAMPLE');
      PH['demo/rc3.jpg'] = rc('EXAMPLE TOOLS', [['Torque wrench', '$72.00']], '$72.00', 'EXAMPLE');
      return [
        m({ kind: 'out', what: 'Example Auto Parts', amount: 186.42, grp: 'parts', on_date: day(1), receipts: ['demo/rc1.jpg'], by_name: 'Jada' }),
        m({ kind: 'out', what: 'Example Gas', amount: 41.18, grp: 'gas', on_date: day(2), receipts: ['demo/rc2.jpg'] }),
        m({ kind: 'out', what: 'Example Tools', amount: 72, grp: 'tools', on_date: day(4), receipts: ['demo/rc3.jpg'] }),
        m({ kind: 'out', what: 'Shop rent', amount: 1500, grp: 'rent', on_date: day(3), note: 'Bill paid' }),
        m({ kind: 'in', what: 'Cash customer, tire patch', amount: 35, on_date: day(2) }),
        m({ kind: 'bill', what: 'Shop rent', amount: 1500, grp: 'rent', often: 'monthly', remind_days: 3, on_date: nd(2) }),
        m({ kind: 'bill', what: 'Business insurance', amount: 410, grp: 'insurance', often: 'monthly', remind_days: 3, on_date: nd(16) }),
        m({ kind: 'miles', what: 'Road call, battery jump in Smyrna', miles: 18, on_date: day(3) })];
    };
  })();
  // Builder preview (picture 424, Dec 18, 2026): /business/try shows the real site page with what the owner typed
  // (kept only in this browser under carvessa:bstart:v1). Sample photos, reviews and services stay until they sign up.
  var PREVIEW = /[?&]preview=1/.test(location.search);
  if (PREVIEW) {
    var pv = null; try { pv = JSON.parse(localStorage.getItem('carvessa:bstart:v1') || 'null'); } catch (e) { pv = null; }
    var bz = DB.businesses[0]; bz.owner = 'someone-else';
    // Picture 468 A (Dec 24, 2026): the preview of the owner's own site shows only true things: no 'Verified by Carvessa'
    // (we haven't checked them yet), their city or none (not our sample's), and no Open/Closed or wait chip until they add hours.
    window.CV_NAMED_SAMPLE = true; bz.city = ''; window.CV_PV_NOHOURS = !(pv && pv.hours);
    if (pv) {
      if (pv.name) bz.name = String(pv.name).slice(0, 80);
      if (pv.city) bz.city = String(pv.city).slice(0, 60);
      if (pv.address) bz.address = String(pv.address).slice(0, 120);
      if (pv.phone) bz.phone = String(pv.phone).slice(0, 30);
      if (pv.hours) bz.hours = String(pv.hours).slice(0, 200);
      if (/^#[0-9A-Fa-f]{6}$/.test(pv.color || '')) bz.brand_color = pv.color;
      if (/^(bold|clean|night)$/.test(pv.theme || '')) bz.page_theme = pv.theme;
      if (/^(repair|tires|body|detail|tow|wash|mobile_wash|mobile_mech|glass|tint)$/.test(pv.kind || '') && SHOP) bz.kind = pv.kind;
      if (/^mobile_/.test(bz.kind)) bz.extra = Object.assign({}, bz.extra || {}, { area: { miles: 15, base: bz.city || 'your town', towns: [] } });
      if (/^data:image\//.test(pv.logo || '')) { PH['preview/logo'] = pv.logo; bz.logo = 'preview/logo'; }
    }
  }
  PH['demo/crv.jpg'] = '/assets/biz-photos/demo-crv.jpg'; ['brake-disc', 'brake-rotor', 'engine-bay', 'open-hood', 'under-car', 'mechanic-engine'].forEach(function (f, i) { PH['demo/w' + (i + 1) + '.jpg'] = '/assets/photos/' + f + '.jpg'; }); PH['demo/camry.jpg'] = '/assets/biz-photos/demo-camry.jpg';  // sample lot photos (credits in the banner)
  DB.business_money = SHOP && !/lender|insurance/.test(DK || '') ? window.BZ_DEMO_MONEY(PH) : [];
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
    rpc: function (n, a) { var f = RPC[n], v = f ? f(a) : []; return Promise.resolve(v && v.__error ? { data: null, error: { message: v.__error } } : { data: v, error: null }); },
    channel: function () { return chan; }, removeChannel: function () {},
    functions: { invoke: function () { return Promise.resolve({ data: null, error: { message: 'Not in the demo' } }); } },
    storage: { from: function () { return {
      upload: function (path, blob) { try { PH[path] = URL.createObjectURL(blob); } catch (e) {} return Promise.resolve({ data: { path: path }, error: null }); },
      getPublicUrl: function (p) { return { data: { publicUrl: PH[p] || '' } }; },
      remove: function () { return Promise.resolve({ data: [], error: null }); },
      createSignedUrls: function (ps) { return Promise.resolve({ data: (ps || []).map(function (p) { return { path: p, signedUrl: PH[p] || null }; }), error: null }); },
      download: function (p) { return fetch(PH[p]).then(function (r) { return r.blob(); }).then(function (b) { return { data: b, error: null }; }, function () { return { data: null, error: { message: 'demo' } }; }); }
    }; } },
    auth: {
      getSession: function () { return Promise.resolve({ data: { session: PREVIEW ? null : session }, error: null }); },
      getUser: function () { return Promise.resolve({ data: { user: PREVIEW ? null : USER }, error: null }); },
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
    if (PREVIEW) { b.style.background = '#1F5FBF'; b.innerHTML = /[?&]lang=es\b/.test(location.search) ? 'VISTA PREVIA · así podría verse su sitio. Las fotos, reseñas y precios son de muestra hasta que agregue los suyos. Nada es público.' : 'PREVIEW · how your site could look. Photos, reviews and prices are samples until you add yours. Nothing is public.'; document.body.insertBefore(b, document.body.firstChild); return; }
    var sd = (/[?&]design=([a-z0-9_]+)/.exec(location.search) || [])[1] || '', sk = BK;
    b.innerHTML = SAMPLE && NAME_IN ? '<span class="dm-s"><b>Made for ' + escH(NAME_IN) + '</b> · a sample, not live yet. Words, photos, prices and reviews are examples until you add yours.</span><a class="dm-go" href="/business/try/?design=' + sd + '&kind=' + sk + '&from=sample&name=' + encodeURIComponent(NAME_IN) + (/^[a-z0-9]{10}$/.test(QP.get('r') || '') ? '&r=' + QP.get('r') : '') + '">Make it mine, free →</a>' + (SHOP ? '' : ' <small>Car photos: Alexander-93 and MercurySable99, Wikimedia Commons, CC BY-SA 4.0.</small>')
      : SAMPLE ? '<span class="dm-s"><b>SAMPLE SITE</b> · A template with a sample business. Look around: this is what your customers see.</span><a class="dm-go" href="/business/try/?design=' + sd + '&kind=' + sk + '&from=sample">Get this site, free →</a>' + (SHOP ? '' : ' <small>Car photos: Alexander-93 and MercurySable99, Wikimedia Commons, CC BY-SA 4.0.</small>')
      : 'DEMO · a sample business with sample customers. Nothing is saved or sent. Reload to start over.' + (SHOP ? '' : ' <small>Sample car photos: Alexander-93 and MercurySable99, Wikimedia Commons, CC BY-SA 4.0.</small>');
    if (SAMPLE) b.className += ' dm-sample';
    if (/[?&]lang=es\b/.test(location.search)) { // opened from the Spanish business page (Dec 22, 2026)
      var h = b.innerHTML;
      [['<b>SAMPLE SITE</b> · A template with a sample business. Look around: this is what your customers see.', '<b>SITIO DE MUESTRA</b> · Una plantilla con un negocio de muestra. Mire: así lo ven sus clientes.'],
       ['Get this site, free →', 'Quiero este sitio, gratis →'], ['Make it mine, free →', 'Hacerlo mío, gratis →'],
       [' · a sample, not live yet. Words, photos, prices and reviews are examples until you add yours.', ' · una muestra, todavía no está publicada. Las palabras, fotos, precios y reseñas son ejemplos hasta que agregue los suyos.'],
       ['<b>Made for ', '<b>Hecho para '], ['Car photos: ', 'Fotos de carros: '], ['href="/business/try/?', 'href="/es/negocios/empezar/?']].forEach(function (p) { h = h.split(p[0]).join(p[1]); });
      b.innerHTML = h;
    }
    document.body.insertBefore(b, document.body.firstChild);
    // Picture 464 A (Dec 23, 2026, Loudjier: 'Build the owner bar and the wait fix and publish'): on sample links the bottom bar
    // is the OWNER's bar ('Make it mine' always in reach); the drivers' Quote/Call/Go bar (.sp-bar) is hidden on samples only.
    var go = SAMPLE && b.querySelector('.dm-go');
    if (go) {
      var es = /[?&]lang=es\b/.test(location.search), ob = document.createElement('div');
      ob.className = 'dm-owner'; ob.setAttribute('role', 'region'); ob.setAttribute('aria-label', es ? 'Su sitio de muestra' : 'Your sample site');
      ob.innerHTML = '<div><b>' + (es ? 'Su sitio de muestra' : 'Your sample site') + '</b><span>' + (NAME_IN ? (es ? 'Hecho para ' : 'Made for ') + escH(NAME_IN) : (es ? 'Una plantilla con un negocio de muestra' : 'A template with a sample business')) + '</span></div><a href="' + go.getAttribute('href') + '">' + go.textContent + '</a>';
      var st = document.createElement('style');
      st.textContent = '.sp-bar{display:none!important}body{padding-bottom:calc(80px + env(safe-area-inset-bottom))!important}.dm-owner{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;align-items:center;gap:10px;background:#1F5FBF;color:#fff;padding:10px 16px calc(10px + env(safe-area-inset-bottom));font:500 13px/1.3 Manrope,system-ui,sans-serif;box-shadow:0 -6px 18px rgba(16,21,27,.15)}.dm-owner div{flex:1;min-width:0;max-width:760px;margin-left:auto}.dm-owner b{display:block;font-size:15px;font-weight:800}.dm-owner span{opacity:.95;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dm-owner a{flex:none;background:#fff;color:#1F5FBF;font-weight:800;font-size:15px;border-radius:12px;padding:12px 14px;text-decoration:none;margin-right:auto}.dm-owner a:focus-visible{outline:3px solid #FFD27A;outline-offset:2px}@media(max-width:360px){.dm-owner a{font-size:14px;padding:11px 10px}.dm-owner b{font-size:14px}}';
      document.head.appendChild(st); document.body.appendChild(ob);
    }
  });
})();
