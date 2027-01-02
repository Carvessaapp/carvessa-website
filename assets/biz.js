// Business pages (pictures 269–281, Nov 18–19, 2026): join (agree → account → page), Business HQ (the owner's
// private dashboard) and the public page. Talks to Supabase with the public key; the database rules decide what
// each person may read or change (migrations 026–028: pages start 'pending', only Carvessa makes them live).
(function () {
  var C = window.BZ || {};
  var sb = window.supabase && window.supabase.createClient(C.url, C.key);
  var root = document.getElementById('bz');
  if (!sb || !root) return;
  var mode = root.getAttribute('data-mode');
  // Live now (Nov 19, 2026): signed-in people say 'I'm here' every 2 minutes while the page is visible.
  // Business HQ counts as 'business'; a driver on a shop page or in messages counts as 'app'. Guests are never counted.
  (function () {
    var kind = mode === 'edit' ? 'business' : 'app';
    var ping = function () {
      if (document.hidden) return;
      sb.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        sb.rpc('presence_ping', { p_kind: kind, p_device: innerWidth < 760 ? 'web-phone' : 'web-computer' }).then(function () {}, function () {});
      });
    };
    setTimeout(ping, 1500); setInterval(ping, 120000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) ping(); });
  })();
  var WALLS = {
    sunset: 'linear-gradient(135deg,#7A2E1F,#C2542F 55%,#E8A15A)',
    ocean: 'linear-gradient(135deg,#123A78,#1F5FBF 60%,#6FB8E0)',
    forest: 'linear-gradient(135deg,#0F4227,#1C6B40 55%,#7CC79A)',
    night: 'linear-gradient(135deg,#0B1026,#1B2F66 60%,#5A3D6E)',
    steel: 'linear-gradient(135deg,#2B3A55,#5E6F8E 60%,#A9B4C6)'
  };
  // Dec 24, 2026 (picture 481 A): car wash, mobile car wash, mobile mechanic, auto glass, window tint (migration 090).
  var KINDS = [['repair', 'Repair shop'], ['tires', 'Tire shop'], ['dealer', 'Car dealer'], ['body', 'Body shop'], ['tow', 'Towing'], ['detail', 'Detailing'], ['wash', 'Car wash'], ['mobile_wash', 'Mobile car wash'], ['mobile_mech', 'Mobile mechanic'], ['glass', 'Auto glass'], ['tint', 'Window tint'], ['credit_union', 'Credit union / lender'], ['insurance', 'Insurance'], ['other', 'Other']];
  // Businesses that come to you: their page shows “Where we go” (extra.area) instead of an address and directions.
  var MOBILE = { mobile_wash: 1, mobile_mech: 1 };
  // Kinds with a place drivers can walk into (the "Do you take walk-ins?" question).
  var WALKIN_KINDS = { repair: 1, tires: 1, body: 1, detail: 1, wash: 1, glass: 1, tint: 1, other: 1 };
  // Badges under the name (picture 481 A). Each one turns on from what the business filled in; "why" says how we know.
  var badgesOf = function (b, svcs) {
    var x = xOf(b), out = [];
    if (arr(x.langs).indexOf('Spanish') >= 0) out.push(['g', 'Se habla español', 'The business listed Spanish as a language they speak.']);
    if (MOBILE[b.kind]) out.push(['b', 'Comes to you', 'A mobile business: they come to where your car is.']);
    else if (x.walkins === true && b.wait_min !== -1) out.push(['b', 'Walk-ins welcome', 'The business said it takes walk-ins.']);
    if ((svcs || []).filter(function (v) { return v.price_from != null; }).length >= 3) out.push(['b', 'Prices on the page', 'At least 3 services on this page show a price.']);
    if (b.founding) out.push(['o', '★ Founding Shop', 'One of the first businesses to join Carvessa, before we open to drivers.']);
    return out;
  };
  var badgesHtml = function (b, svcs) {
    var l = badgesOf(b, svcs);
    return l.length ? '<div class="bdg-row">' + l.map(function (x) { return '<button type="button" class="bdg ' + x[0] + '" data-why="' + esc(x[2]) + '" aria-label="' + esc(x[1] + '. ' + x[2]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div><p class="bdg-why" hidden></p>' : '';
  };
  // Business-kind icons (picture 482 A, Dec 24, 2026): our own line drawings in soft color squares.
  var KICON = {"repair": ["<path d=\"M14.5 5.5a4 4 0 0 0-5 5L4 16l1.8 1.8 2.2 2.2 5.5-5.5a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z\"/>", "#E3ECFA", "#1F5FBF"], "tires": ["<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3.5v5.5M12 15v5.5M3.5 12H9M15 12h5.5M6 6l3.9 3.9M14.1 14.1L18 18M18 6l-3.9 3.9M9.9 14.1L6 18\"/>", "#ECEEF2", "#2B3440"], "dealer": ["<g transform=\"translate(0 6) scale(0.72)\" stroke-width=\"2.64\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M14 2.5h7v7l-5.5 5.5-7-7z\"/><circle cx=\"18.2\" cy=\"5.3\" r=\".7\"/>", "#FFF1D6", "#8A6420"], "body": ["<g transform=\"translate(0 6) scale(0.72)\" stroke-width=\"2.64\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M17.5 2.5l3.5 3.5-4.5 4.5-3.5-3.5zM19.3 4.3l2.2-2.2M13.5 8.5l-2.5 1 1-2.5\"/>", "#FDE7E7", "#B3412F"], "tow": ["<path d=\"M2 17V9h7l3 4h3v4\"/><path d=\"M15 13l5-7 2 2\"/><path d=\"M20 6v6\"/><path d=\"M20 12a1.5 1.5 0 1 1-1.5 1.5\"/><circle cx=\"6\" cy=\"17.5\" r=\"2\"/><circle cx=\"13\" cy=\"17.5\" r=\"2\"/><path d=\"M8 17.5h3M2 17.5h2\"/>", "#FFEBD9", "#B4500C"], "detail": ["<g transform=\"translate(1.2 5) scale(0.9)\" stroke-width=\"2.11\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M18.5 1.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8zM5.5 1.8l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z\"/>", "#F1E8FF", "#6A3FC0"], "wash": ["<g transform=\"translate(1.2 5) scale(0.9)\" stroke-width=\"2.11\"><path d=\"M5 11l1.5-4.2A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.3L19 11\"/><rect x=\"3.5\" y=\"11\" width=\"17\" height=\"6\" rx=\"2\"/><path d=\"M6 17v2.2M18 17v2.2M3.5 11H2M22 11h-1.5\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\"/></g><path d=\"M7 1.5c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4zM12 1c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4zM17 1.5c0 1-1 1.6-1 2.4a1 1 0 0 0 2 0c0-.8-1-1.4-1-2.4z\"/>", "#DDF3FB", "#0E7490"], "mobile_wash": ["<path d=\"M2 16V8a1.5 1.5 0 0 1 1.5-1.5H14l4 4.5h2.5A1.5 1.5 0 0 1 22 12.5V16z\"/><path d=\"M14 6.5V11h4\"/><circle cx=\"6.5\" cy=\"17\" r=\"2\"/><circle cx=\"17.5\" cy=\"17\" r=\"2\"/><path d=\"M7 9.5c0 .9-.9 1.4-.9 2.1a.9.9 0 0 0 1.8 0c0-.7-.9-1.2-.9-2.1zM10.5 9.5c0 .9-.9 1.4-.9 2.1a.9.9 0 0 0 1.8 0c0-.7-.9-1.2-.9-2.1z\"/>", "#DDF3FB", "#0E7490"], "mobile_mech": ["<path d=\"M2 16V8a1.5 1.5 0 0 1 1.5-1.5H14l4 4.5h2.5A1.5 1.5 0 0 1 22 12.5V16z\"/><path d=\"M14 6.5V11h4\"/><circle cx=\"6.5\" cy=\"17\" r=\"2\"/><circle cx=\"17.5\" cy=\"17\" r=\"2\"/><path d=\"M10.5 8.3a2 2 0 0 0-2.5 2.5l-2.2 2.2.9.9 2.2-2.2a2 2 0 0 0 2.5-2.5l-1.2 1.2-.9-.3-.3-.9z\"/>", "#E3ECFA", "#1F5FBF"], "glass": ["<path d=\"M3.5 8.5C7 6.5 17 6.5 20.5 8.5L19 17H5z\"/><path d=\"M12 9.5l-1.2 2.5 2 1-1.5 2.5M12.8 12l2 .5\"/>", "#E3F6F2", "#0F766E"], "tint": ["<path d=\"M3.5 8.5C7 6.5 17 6.5 20.5 8.5L19 17H5z\"/><path d=\"M4.3 12.5h15.4\" /><path d=\"M5 17l.4-4.5h13.2L19 17z\" fill=\"currentColor\" fill-opacity=\".35\" stroke=\"none\"/><path d=\"M8 9.5l2-1.5M12 9.5l2-1.5\"/>", "#ECEEF2", "#2B3440"], "credit_union": ["<path d=\"M3 9l9-5 9 5\"/><path d=\"M4 9h16M5 9v8M9.5 9v8M14.5 9v8M19 9v8M3 17h18M2 20h20\"/>", "#E7F6EE", "#1C6B43"], "insurance": ["<path d=\"M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>", "#E7F6EE", "#1C6B43"], "other": ["<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 8v8M8 12h8\"/>", "#ECEEF2", "#556274"]};
  var kIcon = function (k, s, ik) { var key = k === 'other' && ik ? ik : k, x = KICON[key] || (window.CVKind && window.CVKind.ICONS[key]) || KICON[k] || KICON.other; s = s || 20; return '<span class="kic" style="background:' + x[1] + ';color:' + x[2] + '"><svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[0] + '</svg></span>'; };

  // Free header photos (CC BY, found with Openverse). Credit is shown under the header.
  var FREE = {
    repair: ['Ivan Radic', 'https://www.flickr.com/photos/26344495@N05/51316529244'],
    tires: ['MSVG', 'https://www.flickr.com/photos/13907834@N00/4491986605'],
    dealer: ['Pexels', 'https://www.pexels.com/photo/aerial-photo-of-building-395537/'], // Dec 19, 2026: replaced the old fence photo (cropped so no sign is readable)
    credit_union: ['free pictures of money', 'https://www.flickr.com/photos/126278138@N03/17309004521'],
    insurance: ['Dimitry B', 'https://www.flickr.com/photos/61533954@N00/15001243695'],
    body: ['blastpaintrestore', 'https://www.flickr.com/photos/123973741@N03/14042802437'],
    tow: ['srqpix', 'https://www.flickr.com/photos/85549619@N00/3606871463'],
    detail: ['bark', 'https://www.flickr.com/photos/49503168860@N01/3595680965']
  };
  var freeKind = function (k) { return FREE[k] ? k : 'insurance'; };
  // What each kind of page shows drivers (picture 280).
  var KINFO = {
    repair: { svc: 'Services and prices', tip: ['Bring your mechanic note', 'Used Carvessa’s car help? Tap “What do I tell the mechanic?” and show the note here: car, miles, what happened and your photos.'], first: 'call' },
    tires: { svc: 'Tire services and prices', tip: ['Tire light on?', 'Ask for a free pressure check. If the light stays on with good air, ask them to check the tire sensors.'], first: 'directions' },
    dealer: { svc: 'What they offer', tip: ['Ask for the out-the-door price', 'The total with Georgia tax and fees, in writing, before you go. Carvessa’s car pages show an estimate you can compare.'], first: 'call' },
    credit_union: { svc: 'Loans and services', tip: ['Rates and who can join', 'Rates, terms and membership are set by the credit union. Not an offer from Carvessa.'], first: 'call' },
    insurance: { svc: 'What they cover', tip: ['Before you buy a car', 'Ask what insurance would cost for the exact car you’re looking at, then compare it with your payment.'], first: 'call' },
    body: { svc: 'Services and prices', tip: ['Estimate from photos', 'Take 3 clear photos of the damage (close, middle, far) and send them when you call or message.'], first: 'call' },
    tow: { svc: 'Prices', tip: ['Ask the price before they come', 'Tell them where you are and what happened. If you’re on a highway, stay safe away from traffic.'], first: 'call' },
    detail: { svc: 'Packages', tip: ['Selling or trading your car?', 'A clean car can help when you trade it in or sell it.'], first: 'call' },
    wash: { svc: 'Washes and prices', tip: ['Ask about a monthly plan', 'Many washes have a monthly plan. Ask what it covers before you sign up.'], first: 'directions' },
    mobile_wash: { svc: 'Washes and prices', tip: ['They come to you', 'Tell them where the car is parked and if there’s water and power nearby.'], first: 'call' },
    mobile_mech: { svc: 'Services and prices', tip: ['Bring your mechanic note', 'Used Carvessa’s car help? Send the note so they know what to bring.'], first: 'call' },
    glass: { svc: 'Glass services and prices', tip: ['Chip or crack?', 'A small chip can often be fixed before it spreads. Send a photo with a coin next to it for size.'], first: 'call' },
    tint: { svc: 'Tint and prices', tip: ['Ask about the legal limit', 'Each state has its own tint rules. Ask the shop what’s legal for your windows.'], first: 'call' },
    other: { svc: 'Services and prices', tip: null, first: 'call' }
  };
  // Business HQ looks (picture 278). #1 is the default.
  var LOOKS = [
    ['racing', 'Carvessa Clean', 'The new default', '#0F1B33', '#F4F6FA', '#1F5FBF', '#E63B2E'],
    ['garage', 'Garage Night', 'Dark garage, gold trim', '#0E0F12', '#16181C', '#E8C985', '#FF8A5B'],
    ['cluster', 'Dashboard Cluster', 'Glowing dials', '#06080B', '#0B1118', '#5BC0FF', '#FFB547'],
    ['pit', 'Pit Wall', 'Black, white, racing red', '#111111', '#FFFFFF', '#111111', '#E63B2E'],
    ['showroom', 'Showroom', 'Bright floor, gold', '#FFFFFF', '#FBFAF7', '#9A7535', '#B0362B'],
    ['cu', 'Credit Union', 'Calm green, rate card', '#123B2E', '#F5F2EA', '#1D7A46', '#B07A1F'],
    ['shield', 'Shield', 'Navy and teal', '#0B2545', '#F2F6FA', '#13807A', '#C2410C'],
    ['lot', 'Dealer Lot', 'Window-sticker cards', '#0D1B4C', '#F3F5FB', '#2347D9', '#E5322D'],
    ['workshop', 'Workshop', 'Steel gray, safety orange', '#2B3036', '#ECEEF0', '#E8710A', '#C0392B'],
    ['tread', 'Tire Tread', 'Charcoal and yellow', '#1A1A1A', '#F4F4F2', '#1A1A1A', '#F2B705']
  ];
  var SUGGEST = { credit_union: 'cu', insurance: 'shield', dealer: 'lot', repair: 'workshop', body: 'workshop', tires: 'tread' };
  // 12 site designs (picture 420, Dec 18, 2026). [id, name, made for, free?, built?]. Pro designs show "Coming soon" until built.
  var DESIGNS = [['clean_shop', 'Clean Shop', 'Repair, tires, oil change', true, true], ['lot', 'Lot', 'Used-car dealers', true, true], ['trust', 'Trust', 'Credit unions, insurance, tag & title', true, true],
    ['garage_night', 'Garage Night', 'Performance and specialty', false, true], ['before_after', 'Before & After', 'Body, paint, glass', false, true], ['showroom', 'Showroom', 'Premium dealers', false, true],
    ['shine', 'Shine', 'Detailing and car wash', false, true], ['street', 'Street', 'Tint, wraps, audio', false, true], ['open247', '24/7', 'Towing and roadside', false, true],
    ['mobile', 'Mobile', 'Mobile mechanics', false, true], ['family', 'Family Garage', 'Family-run shops', false, true], ['espanol', 'Español First', 'Spanish first', false, false],
    // Picture 437 (Dec 19, 2026): 3 looks each for dealers, insurance agents and lenders. [5] = the kinds it's made for.
    ['glass_showroom', 'Glass Showroom', 'Dealers: dark glass over your photo', true, true, ['dealer']], ['bold_lot', 'Bold Lot', 'Dealers: big type, prices first', false, true, ['dealer']], ['clean_compare', 'Clean Compare', 'Dealers: white, compare cars', false, true, ['dealer']],
    ['calm_trust', 'Calm Trust', 'Insurance: cream and navy, local agent', true, true, ['insurance']], ['friendly_chat', 'Friendly Chat', 'Insurance: quote in a chat', false, true, ['insurance']], ['coverage_bento', 'Coverage Bento', 'Insurance: coverage tiles', false, true, ['insurance']],
    ['calm_rates', 'Calm Rates', 'Lenders: big rate + calculator', true, true, ['credit_union']], ['finance_bento', 'Finance Bento', 'Lenders: rate tiles', false, true, ['credit_union']], ['dark_fintech', 'Dark Fintech', 'Lenders: dark, glowing rates', false, true, ['credit_union']],
    // Picture 540 board (Jan 2, 2027, Loudjier: 'build ... all 8 templates'): one made for each kind of business that had none of its own.
    ['tire_wall', 'Tire Wall', 'Tire shops: tire size first', false, true, ['tires', 'repair']], ['wash_club', 'Wash Club', 'Car washes: menu and monthly plan', false, true, ['wash', 'detail', 'mobile_wash']],
    ['driveway', 'Driveway', 'Mobile washes and detailers', false, true, ['mobile_wash', 'detail', 'wash']], ['clear_view', 'Clear View', 'Auto glass: chip or crack', false, true, ['glass', 'body']],
    ['claim_ready', 'Claim Ready', 'Collision: estimate and insurance', false, true, ['body', 'glass']], ['sales_service', 'Sales & Service', 'New-car dealers: sales and service', false, true, ['dealer']],
    ['quick_lane', 'Quick Lane', 'Oil change: wait time and menu', false, true, ['repair', 'tires']], ['volt', 'Volt', 'EV and hybrid specialists', false, true, ['repair', 'mobile_mech', 'other']]];
  var designFits = function (d, kind) { return !d[5] || d[5].indexOf(kind) >= 0; };
  var designFor = function (kind) { return kind === 'dealer' ? 'glass_showroom' : kind === 'credit_union' ? 'calm_rates' : kind === 'insurance' ? 'calm_trust' : 'clean_shop'; };
  // The design that shows: their pick if it's built (and theirs to use), else the one that fits their kind.
  var designOf = function (b) {
    var d = DESIGNS.filter(function (x) { return x[0] === b.site_design; })[0];
    return d && d[4] && designFits(d, b.kind) && (d[3] || (b.plan === 'pro' && (!b.pro_until || b.pro_until >= new Date().toISOString().slice(0, 10)))) ? d[0] : designFor(b.kind);
  };
  // Jan 2, 2027: a new page says 'Follow to get their deals first' instead of '0 drivers follow this shop'.
  var folLine = function (n, mine) { return n ? n + ' driver' + (n === 1 ? '' : 's') + ' follow' + (n === 1 ? 's' : '') + ' this shop' + (mine ? ' · you get their deals first' : ' · follow to get their deals first') : (mine ? 'You follow this shop · you get their deals first' : 'Follow to get their deals first'); };
  var PUB = 'id, owner, slug, name, group_id, loc_name, wait_min, wait_at, closed_days, google_review, kind, brand_color, page_theme, customer_parts, address, city, state, phone, website, hours, social, about, offer, wallpaper, photos, logo, header, status, founding, created_at, updated_at, extra, stock_photos, site_design, plan, pro_until, since_year';
  var MINE = PUB + ', pro_trial_at, hq_dark, lat, lon, legal_name, control_no, owner_role, hq_look, notify_email, photo_style, photo_which, report_email';
  // Free and Pro (migration 055): the database enforces the limits; these only show them.
  var PHOTO_MAX = 10;
  // Prices (Loudjier's pricing sheet, Jan 1, 2027): shops = Shop Pro, dealers / credit unions / insurance = Dealer & Finance Pro.
  var PLAN_OF = function (b) { var d = !!b && (b.kind === 'dealer' || b.kind === 'credit_union' || b.kind === 'insurance');
    return d ? { name: 'Dealer & Finance Pro', short: 'Dealer Pro', year: 199, month: 24 } : { name: 'Shop Pro', short: 'Shop Pro', year: 99, month: 12 }; };
  var planPrice = function (b) { var p = PLAN_OF(b); return '$' + p.year + ' a year or $' + p.month + ' a month'; };
  var proOf = function (b) { return !!b && b.plan === 'pro' && (!b.pro_until || new Date(b.pro_until) > new Date()); };
  // Dec 20, 2026 (Loudjier): live wait time + Get in line and the car-ready tracker come with Pro; free pages hold 10 photos.
  var proMini = function (what) { return '<div class="hq-plk"><span class="pro-tag">PRO</span><span>' + what + '</span><button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">Try Pro free for 7 days</button></div>'; };
  var STATES = { alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO', connecticut: 'CT', delaware: 'DE', 'district of columbia': 'DC', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS', missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA', 'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY' };

  // b (optional): an "Other" business shows the words it typed (extra.kind_text, Dec 25, 2026).
  var kindName = function (k, b) { if (k === 'other' && b && xOf(b).kind_text) return xOf(b).kind_text; for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0] === k) return k === 'other' ? 'Business' : KINDS[i][1]; return 'Business'; };
  // kindmatch.js: picks an icon for what an "Other" business typed (loaded once, only when needed).
  var kmLoad = function (cb) { if (window.CVKind) return cb(); var e = document.createElement('script'); e.src = '/assets/kindmatch.js?v=2'; e.onload = cb; document.head.appendChild(e); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return n == null || n === '' ? '' : '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var photoUrl = function (p) { if (window.BZ_DEMO_PH && window.BZ_DEMO_PH[p]) return window.BZ_DEMO_PH[p]; return C.url + '/storage/v1/object/public/business-photos/' + p.split('/').map(encodeURIComponent).join('/'); };

  // ---------- Partner foundation (pictures 411 + 412, Dec 14, 2026): dealer cars with our fair-price tag ----------
  // Same rule as the app (app/src/data/check.ts estimateRange + verdictFor), prices from /assets/fair.json (built from the app).
  var FAIR = null;
  function loadFair() { if (!FAIR) FAIR = fetch('/assets/fair.json').then(function (r) { return r.json(); }).catch(function () { return null; }); return FAIR; }
  var normCar = function (s) { return String(s || '').toLowerCase().replace(/chevrolet/, 'chevy').replace(/[^a-z0-9]/g, ''); };
  function fairOf(f, c) {
    if (!f || !c || !c.price) return null;
    var mk = normCar(c.make), md = normCar(c.model), car = null;
    for (var i = 0; i < f.cars.length; i++) { var x = f.cars[i]; if (normCar(x.make) === mk && md.indexOf(normCar(x.model)) === 0) { car = x; break; } }
    var base = car && car.p[c.year]; if (!base) return null;
    var age = Math.max(1, f.year - c.year), v = base;
    if (c.miles > 0) v *= 1 + Math.max(-0.25, Math.min(0.25, ((age * 12000 - c.miles) / 10000) * 0.04));
    var r = function (n) { return Math.round(n / 500) * 500; }, lo = r(v * 0.88), hi = r(v * 1.12);
    return { lo: lo, hi: hi, id: car.id, tag: c.price < lo * 0.95 ? 'low' : c.price > hi * 1.05 ? 'high' : 'fair' };
  }
  var TAGW = { low: 'Looks low', fair: 'Looks fair', high: 'Looks high' };
  function tagHtml(t) { return t ? '<span class="dc-tag ' + t.tag + '">' + (t.tag === 'fair' ? '✓ ' : t.tag === 'high' ? '↑ ' : '! ') + TAGW[t.tag] + '</span>' : '<span class="dc-tag none">No estimate yet</span>'; }
  var carName = function (c) { return [c.year, c.make, c.model, c.trim].filter(Boolean).join(' '); };
  var niceWord = function (w) { return String(w || '').trim().split(/\s+/).map(function (t) { return /\d/.test(t) || /^[A-Z]{1,3}(-[A-Z0-9]{1,3})?$/.test(t) ? t : t.toLowerCase().replace(/(^|-)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }).join(' '); };
  async function decodeVin(vin) {
    try {
      var r = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/' + encodeURIComponent(vin) + '?format=json');
      var j = await r.json(), x = j && j.Results && j.Results[0];
      if (!x || !x.ModelYear || !x.Make) return null;
      return { year: Number(x.ModelYear), make: niceWord(x.Make), model: niceWord(x.Model), trim: x.Trim ? niceWord(x.Trim).slice(0, 40) : null, body: x.BodyClass ? String(x.BodyClass).slice(0, 30) : null };
    } catch (e) { return null; }
  }
  var initials = function (n) { return (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); };
  var hex = function (c, d) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : d; };
  var q = new URLSearchParams(location.search);

  // The header drivers see: a free photo for their kind (default), their own photo, their colors, or nothing.
  function headerOf(b) {
    var h = b.header || {}, s = h.style || 'photo';
    if (s === 'own' && h.photo) return { css: 'url("' + photoUrl(h.photo) + '") center/cover' };
    if (s === 'color') {
      var a = hex(h.c1, '#1F3F9F'), z = hex(h.c2, '#5B8DEF'), p = h.pattern || 'fade';
      if (p === 'solid') return { css: a };
      if (p === 'stripes') return { css: 'repeating-linear-gradient(90deg,' + a + ' 0 22px,' + z + ' 22px 30px,' + a + ' 30px 38px,' + z + ' 38px 46px,' + a + ' 46px 70px)' };
      if (p === 'checker') return { css: 'repeating-conic-gradient(' + a + ' 0 25%,' + z + ' 0 50%) 0 0/28px 28px' };
      return { css: 'linear-gradient(120deg,' + a + ',' + z + ')' };
    }
    if (s === 'none') return { css: 'linear-gradient(120deg,#E3ECFA,#F4F6FA)' };
    if (s === 'legacy' && WALLS[b.wallpaper]) return { css: WALLS[b.wallpaper] };
    var k = freeKind(b.kind);
    return { css: 'url("/assets/biz-photos/' + k + '.jpg") center/cover', credit: FREE[k] };
  }
  function logoHtml(b, cls) {
    return b.logo ? '<div class="' + cls + '"><img src="' + photoUrl(b.logo) + '" alt=""></div>' : '<div class="' + cls + '" aria-hidden="true">' + esc(initials(b.name)) + '</div>';
  }

  // ---------- Line icons (picture 283; no emoji) ----------
  var ICONS = {
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', car: '<path d="M5 16l1.5-5h11L19 16"/><rect x="3" y="13" width="18" height="5" rx="2"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="16.5" cy="18" r="1.5"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', msg: '<path d="M4 5h16v11H8l-4 4z"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    wrench: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2z"/>', post: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/>', pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', check: '<path d="M5 12l5 5 9-10"/>', tag: '<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/>', share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 11l8-4M8 13l8 4"/>',
    snow: '<path d="M12 2v20M4 6l16 12M20 6L4 18"/>', gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.2 1.3 5 4"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>', moon: '<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'
  };
  var icon = function (n, s) { return '<svg class="ic" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; };
  // ---------- Brand color (picture 288 color A: match my logo) ----------
  // Live wait time (picture 428 idea 4): shown only while it's under 2 hours old, so it's never stale.
  var WAIT_KINDS = ['repair', 'tires', 'body', 'detail', 'tow', 'other'];
  // Instant price range (picture 431 A): the shop's own low–high prices, by size. Never our numbers.
  var PR_KINDS = ['repair', 'tires', 'body', 'detail'];
  var PR_SIZES = [['car', 'Car or small SUV'], ['big', 'Big SUV or truck'], ['lux', 'Luxury or European']];
  var LUX_MAKES = /^(bmw|mercedes|mercedesbenz|audi|lexus|acura|infiniti|volvo|porsche|landrover|rangerover|jaguar|genesis|cadillac|lincoln|tesla|mini|volkswagen|vw|alfaromeo|maserati|fiat|saab)$/;
  var BIG_MODELS = /(f150|f250|f350|silverado|sierra|ram|tundra|tacoma|tahoe|suburban|yukon|expedition|explorer|highlander|pilot|4runner|sequoia|durango|traverse|telluride|palisade|pathfinder|armada|grandcherokee|wrangler|colorado|canyon|ranger|frontier|ridgeline|titan|gladiator|odyssey|sienna|pacifica|carnival|atlas|ascent|bronco|acadia|enclave|blazer|passport|santacruz|maverick|transit|promaster|sprinter)/;
  var sizeOf = function (c) { if (!c) return null; var mk = normCar(c.make), md = normCar(c.model); if (!mk) return null; if (LUX_MAKES.test(mk)) return 'lux'; if (BIG_MODELS.test(md)) return 'big'; return md ? 'car' : null; };
  var prSpan = function (r) { var lo = null, hi = null; PR_SIZES.forEach(function (z) { var a = r[z[0] + '_lo'], b2 = r[z[0] + '_hi']; if (a != null) { lo = lo == null ? +a : Math.min(lo, +a); hi = hi == null ? +b2 : Math.max(hi, +b2); } }); return lo == null ? null : [lo, hi]; };
  var prText = function (lo, hi) { return lo === hi ? money(lo) : money(lo) + '–' + money(hi); };
  // Closed days (picture 430 idea 4): [{d: 'YYYY-MM-DD', n: 'note'}], the shop's own calendar days.
  var closedOn = function (b, d) { return ((b && b.closed_days) || []).filter(function (x) { return x.d === d; })[0] || null; };
  var closedToday = function (b) { return closedOn(b, today()); };
  // U.S. federal holidays (picture 434 idea 3), from the official rules (fixed dates or 'nth weekday of the month').
  var usHolidays = function (y) {
    var ymd = function (m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); };
    var nth = function (m, wd, n) { var first = new Date(y, m - 1, 1).getDay(), d = 1 + ((wd - first + 7) % 7) + (n - 1) * 7; return ymd(m, d); };
    var last = function (m, wd) { var dl = new Date(y, m, 0).getDate(), w = new Date(y, m - 1, dl).getDay(); return ymd(m, dl - ((w - wd + 7) % 7)); };
    return [[ymd(1, 1), 'New Year’s Day'], [nth(1, 1, 3), 'Martin Luther King Jr. Day'], [nth(2, 1, 3), 'Presidents’ Day'], [last(5, 1), 'Memorial Day'], [ymd(6, 19), 'Juneteenth'], [ymd(7, 4), 'Independence Day'],
      [nth(9, 1, 1), 'Labor Day'], [nth(10, 1, 2), 'Columbus Day'], [ymd(11, 11), 'Veterans Day'], [nth(11, 4, 4), 'Thanksgiving'], [ymd(12, 25), 'Christmas']];
  };
  var holidaysSoon = function (days) { var t = today(), z = addDays(days || 120), y = +t.slice(0, 4); return usHolidays(y).concat(usHolidays(y + 1)).filter(function (h) { return h[0] >= t && h[0] <= z; }); };
  var closedSoon = function (b) { var t = today(), z = addDays(30); return ((b && b.closed_days) || []).filter(function (x) { return x.d >= t && x.d <= z; }); };
  // Picture 468 A (Dec 24, 2026): the builder preview has no Open/Closed or wait chip until the owner adds their own hours.
  var openOf = function (b) { if (window.CV_PV_NOHOURS) return null; var c = closedToday(b); return c ? { open: false, text: 'Closed today' + (c.n ? ' · ' + c.n : '') } : openNow(b.hours); };
  var waitOf = function (b) {
    if (window.CV_PV_NOHOURS) return null;
    if (!b || b.wait_min == null || !b.wait_at || closedToday(b) || !proOf(b)) return null; // Pro since Dec 20, 2026
    var on = b.hours ? openNow(b.hours) : null; if (on && on.open === false) return null; // Dec 23, 2026: no wait time or line while closed by the normal hours
    var age = (Date.now() - new Date(b.wait_at).getTime()) / 60000; if (age > 120 || age < -5) return null;
    var ago = age < 2 ? 'just now' : Math.round(age) + ' min ago';
    var m = b.wait_min;
    return { text: m === -1 ? 'Not taking walk-ins right now' : m === 0 ? 'No wait right now' : m >= 60 ? 'Wait now: over an hour' : 'Wait now: about ' + m + ' min', cls: m === -1 ? 'no' : m === 0 ? 'zero' : m >= 45 ? 'long' : 'some', ago: 'Updated ' + ago + ' by the shop' };
  };
  var lineOpen = function (b) { var w = waitOf(b); return !!w && b.wait_min !== -1 && WAIT_KINDS.indexOf(b.kind) >= 0 && b.status === 'live'; };
  var KIND_COLOR = { repair: '#C0362C', tires: '#1D7A46', dealer: '#0D1B4C', credit_union: '#123B2E', insurance: '#13807A', body: '#B8560A', tow: '#D63A2F', detail: '#6E3FA8', other: '#1F5FBF' };
  var SWATCH = [['#1F5FBF', 'Blue'], ['#C0362C', 'Red'], ['#1D7A46', 'Green'], ['#0F1B33', 'Navy'], ['#E8710A', 'Orange'], ['#6E3FA8', 'Purple'], ['#13807A', 'Teal'], ['#9A7535', 'Gold'], ['#111111', 'Black'], ['#C2185B', 'Pink']];
  var rgb = function (h) { h = hex(h, '#1F5FBF'); return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var toHex = function (c) { return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var lum = function (h) { return rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); };
  var contrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var shade = function (h, f) { return toHex(rgb(h).map(function (v) { return v * (1 - f); })); };
  var onColor = function (h) { return contrast(h, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#10151B'; };
  var readable = function (h, bg) { bg = bg || '#FFFFFF'; var c = hex(h, '#1F5FBF'), n = 0; while (contrast(c, bg) < 4.5 && n++ < 12) c = shade(c, 0.12); return c; };
  var brandOf = function (b) { return hex(b.brand_color, KIND_COLOR[b.kind] || KIND_COLOR.other); };
  // Colors in a logo: small canvas, count bright colors, skip near-white, near-black and grays, top 3 that differ.
  function logoColors(url) {
    return new Promise(function (ok) {
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64);
          var d = g.getImageData(0, 0, 64, 64).data, box = {}, gray = {};
          for (var i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 128) continue;
            var r = d[i], gg = d[i + 1], bb = d[i + 2], mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb);
            var key = [r >> 5, gg >> 5, bb >> 5].join(',');
            var tgt = (mx > 235 && mn > 215) || mx < 22 ? null : (mx - mn < 28 ? gray : box);
            if (!tgt) continue; (tgt[key] = tgt[key] || { n: 0, r: 0, g: 0, b: 0 }); tgt[key].n++; tgt[key].r += r; tgt[key].g += gg; tgt[key].b += bb;
          }
          var pick = function (m) { return Object.keys(m).map(function (k) { var v = m[k]; return { n: v.n, c: toHex([v.r / v.n, v.g / v.n, v.b / v.n]) }; }).sort(function (a, b) { return b.n - a.n; }); };
          var out = []; pick(box).concat(pick(gray)).forEach(function (x) { if (out.length < 3 && out.every(function (o) { return contrast(o, x.c) > 1.6; })) out.push(x.c); });
          ok(out);
        } catch (err) { ok([]); }
      };
      img.onerror = function () { ok([]); };
      img.src = url;
    });
  }
  var shortDay = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // "Mon–Fri 8 AM–6 PM · Sat 9 AM–2 PM · Closed Sunday" → open now? (the driver's clock; null when we can't tell)
  function openNow(hours, at) {
    if (!hours) return null;
    var D = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], now = at || new Date(), day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    var di = function (w) { return D.indexOf(String(w).slice(0, 3).toLowerCase()); };
    var tm = function (t) { var m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(t.trim()); if (!m) return null; var h = +m[1] % 12; if (/pm/i.test(m[3] || '')) h += 12; if (!m[3] && +m[1] < 7) h += 12; return h * 60 + (+m[2] || 0); };
    var nice = function (t) { return t.trim().replace(/\s+/g, ' ').toUpperCase().replace(/(\d)(AM|PM)/, '$1 $2'); };
    var found = null;
    hours.split(/\s*[·;\n]\s*/).forEach(function (seg) {
      var c = /^closed\s+(\w+)/i.exec(seg) || /^(\w+)\w*\s*:?\s*closed$/i.exec(seg);
      if (c && di(c[1]) === day) { found = { closed: true }; return; }
      var m = /^(\w{3})\w*(?:\s*[–-]\s*(\w{3})\w*)?\s*:?\s+(\d[^–-]*?)\s*[–-]\s*(\d.*)$/i.exec(seg);
      if (!m) return;
      var a = di(m[1]), z = m[2] ? di(m[2]) : a; if (a < 0 || z < 0) return;
      var inR = a <= z ? day >= a && day <= z : day >= a || day <= z;
      if (inR) { var o = tm(m[3]), e = tm(m[4]); if (o != null && e != null) found = { o: o, e: e, on: nice(m[3]), off: nice(m[4]) }; }
    });
    if (!found) return null;
    if (found.closed) return { open: false, text: 'Closed today' };
    if (mins >= found.o && mins < found.e) return { open: true, text: 'Open now · until ' + found.off };
    if (mins < found.o) return { open: false, text: 'Closed · opens ' + found.on };
    return { open: false, text: 'Closed now' };
  }
  var addDays = function (n) { var d = new Date(Date.now() + n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // ---------- Deals (picture 284): templates, the deal card, the share kit ----------
  var TPL = {
    price: { name: 'Price special', k: 'PRICE SPECIAL', ic: 'wrench', bg: ['#1F5FBF', '#0F2F6B'], price: 1, title: 'Oil change', body: 'Up to 5 qt conventional. Most cars.' },
    sale: { name: 'Sale', k: 'SALE', ic: 'tag', bg: ['#D9342A', '#A51B2A'], title: '20% off brakes', body: 'All brake jobs this week.' },
    free: { name: 'Free check', k: 'FREE CHECK', ic: 'check', bg: ['#1D7A46', '#0E4E2C'], title: 'Free tire check', body: 'Pressure, tread and a sensor look. No cost, no catch.' },
    season: { name: 'Seasonal', k: 'SEASON', ic: 'snow', bg: ['#2F6FB5', '#16407A'], title: 'Winter ready', body: 'Battery test, wipers and tire pressure in one stop.' },
    bundle: { name: 'Bundle', k: 'BUNDLE', ic: 'gift', bg: ['#6E3FA8', '#3D1F6B'], price: 1, title: 'Oil change + tire rotation', body: 'Both for one price.' },
    new_customer: { name: 'New customer', k: 'NEW CUSTOMERS', ic: 'user', bg: ['#0F1B33', '#2A3A5C'], title: '$15 off your first visit', body: 'Show your code at the counter.', who: 'new' },
    holiday: { name: 'Holiday', k: 'HOLIDAY', ic: 'flag', bg: ['#D2552C', '#A8380B'], title: 'Holiday weekend sale', body: 'Open Friday to Sunday.' },
    new_service: { name: 'New service', k: 'NEW', ic: 'bolt', bg: ['#8A6A2C', '#5E4718'], title: 'Now doing EV service', body: 'Tires, brakes and A/C on electric cars.', news: 1 },
    news: { name: 'News', k: 'NEWS', ic: 'post', bg: ['#2B3A55', '#4E5F7E'], title: 'Open Sundays starting this week', body: '', news: 1 },
    before_after: { name: 'Before & after', k: 'BEFORE & AFTER', ic: 'eye', bg: ['#374151', '#111827'], title: 'Brakes done the same day', body: 'Pads were down to metal. New pads and rotors, and we showed the owner the old parts.', news: 1 },
    tip: { name: 'Car tip', k: 'CAR TIP', ic: 'bolt', bg: ['#0F766E', '#0B4F4A'], title: 'Cold mornings drop your tire pressure', body: 'About 1 PSI for every 10°F. Stop by for a free check.', news: 1 }
  };
  // Per kind of business: better starting words for a few templates.
  var TPL_KIND = {
    tires: { price: ['Tire rotation', 'All 4 tires, pressure set.'], sale: ['$40 off a set of 4 tires', 'Mounting and balancing included.'] },
    dealer: { price: ['Oil change at our service desk', 'Most cars.'], sale: ['Weekend sale event', 'Ask for the out-the-door price in writing.'], free: ['Free trade-in appraisal', 'Bring your car, get a written number.'], new_customer: ['First-time buyer welcome', 'We explain every line of the paperwork.'] },
    body: { price: ['Small dent repair', 'From one panel, no paint.'], free: ['Free estimate from photos', 'Send 3 photos, get a written estimate.'] },
    detail: { price: ['Full detail', 'Inside and out.'], sale: ['20% off interior detail', 'This week only.'] },
    tow: { price: ['Local tow', 'Up to 5 miles.'], free: ['Free jump start for members', 'In our service area.'] },
    credit_union: { free: ['Free car loan check-up', 'Bring your current loan, we take a look.'], news: ['New branch hours', ''] },
    insurance: { free: ['Free quote review', 'Bring your current policy, we compare it.'], season: ['Winter driving check-up', 'Make sure your coverage fits.'] }
  };
  var LENDING = /\b(apr|a\.p\.r|interest|financ\w*|per month|\/\s*mo\b|monthly|down payment|\d+\s*%\s*(off\s+)?(rate|apr))\b/i;
  var tplOf = function (p) { return TPL[p.template] || (p.kind === 'special' ? TPL.price : TPL.news); };
  var endText = function (p) { return p.until ? 'Ends ' + shortDay(p.until) : 'No end date'; };
  function dealCard(p, b, cls) {
    var t = tplOf(p);
    return '<div class="dl ' + (cls || '') + '" style="background:linear-gradient(150deg,' + t.bg[0] + ',' + t.bg[1] + ')"><div class="dl-k">' + icon(t.ic, 14) + t.k + (p.who === 'new' ? ' · NEW CUSTOMERS' : '') + '</div>' +
      ((p.photos || []).length ? '<div class="dl-ph n' + Math.min(p.photos.length, 4) + '">' + p.photos.slice(0, 4).map(function (ph, i) { return '<img src="' + photoUrl(ph) + '" alt="" loading="lazy">' + (p.template === 'before_after' && p.photos.length === 2 ? '<em class="dl-ba' + i + '">' + (i ? 'After' : 'Before') + '</em>' : ''); }).join('') + '</div>' : '') +
      '<h3>' + esc(p.title || t.title) + '</h3>' + (p.price != null && p.price !== '' ? '<div class="dl-p">' + money(p.price) + (p.was_price != null && p.was_price !== '' && Number(p.was_price) > Number(p.price) ? ' <s>' + money(p.was_price) + '</s>' : '') + '</div>' : '') + (p.body ? '<p>' + esc(p.body) + '</p>' : '') + (p.fine ? '<small class="dl-fine">' + esc(p.fine) + '</small>' : '') +
      '<div class="dl-ft">' + logoHtml(b, 'dl-lo') + '<span>' + esc(b.name) + '</span><em>' + endText(p) + '</em></div></div>';
  }
  // ---------- Fuller business pages (pictures 327 + 329, Dec 2, 2026) ----------
  // businesses.extra holds what drivers asked to see: languages, makes, payment, amenities, certifications, team,
  // FAQ, warranty, reply promise; plus kind sections: dealer cars, credit union rates/branches/who can join,
  // insurance coverage/claims. Everything is written by the business and labeled that way.
  var MX = {
    langs: ['English', 'Spanish', 'Vietnamese', 'Korean', 'Chinese', 'Haitian Creole', 'French', 'Portuguese', 'Amharic', 'Arabic'],
    pay: ['Cash', 'Cards', 'Apple Pay / Google Pay', 'Zelle', 'Checks', 'Financing available'],
    amen: ['Free coffee', 'Wi-Fi', 'Waiting room', 'Local shuttle', 'Loaner car', 'Drop-off key box', 'Kid-friendly', 'Free car wash'],
    cover: ['Car insurance', 'Rideshare drivers', 'New drivers', 'SR-22', 'Home & renters', 'Motorcycle', 'Commercial auto', 'Roadside help', 'Life insurance']
  };
  var MXI = { 'Car insurance': '🚗', 'Rideshare drivers': '🚕', 'New drivers': '🔰', 'SR-22': '🧾', 'Home & renters': '🏠', 'Motorcycle': '🏍', 'Commercial auto': '🚚', 'Roadside help': '🛟', 'Life insurance': '🛡' };
  var xOf = function (b) { var x = b && b.extra; return x && typeof x === 'object' ? x : {}; };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  // Page strength: what's filled in (shown in Business HQ, picture 327).
  function moreChecks(b) {
    var x = xOf(b), k = b.kind;
    var c = [['Languages and ways to pay', arr(x.langs).length > 0 && arr(x.pay).length > 0], ['Meet the team', arr(x.team).length > 0], ['Certifications or warranty', arr(x.certs).length > 0 || !!x.warranty], ['Questions customers ask', arr(x.faq).length > 0]];
    if (k === 'dealer') c.push(['Cars on your lot', arr(x.cars).length > 0]);
    if (k === 'credit_union') c.push(['Your auto loan rates', arr(x.rates).length > 0]);
    if (k === 'insurance') c.push(['What you cover', arr(x.cover).length > 0]);
    return c;
  }
  // The driver-facing sections. Returns pieces the page puts in its main column, side column, tabs and hero chips.
  function moreHtml(b, talk) {
    var x = xOf(b), k = b.kind, main = '', end = '', side = '', tabs = [], chips = [];
    arr(x.certs).slice(0, 2).forEach(function (c) { if (c && c.t) chips.push(c.t); });
    if (x.warranty) chips.push(x.warranty);
    if (k === 'dealer' && arr(b._cars).length) {
      var ga2 = /\bGA\b|georgia/i.test([b.state, b.city].join(' '));
      tabs.push(['cars', 'Cars · ' + b._cars.length]);
      main += '<section id="cars" class="s2-o2"><div class="shop-card"><h2>Cars for sale <span class="rv-sum">' + b._cars.length + '</span></h2><p class="shop-note" style="margin-top:0">Every price checked by Carvessa: Looks fair, low or high. Our tag never changes because a dealer is a partner.</p><div class="mx-cars">' + b._cars.map(function (c) {
        var name = carName(c), t = fairOf(b._fair, c);
        return '<div class="mx-car" id="car-' + c.id + '">' + ((c.photos || [])[0] ? '<img src="' + photoUrl(c.photos[0]) + '" alt="' + esc(name) + '" loading="lazy">' : t && t.id && b.stock_photos !== false ? '<img class="mx-cut" src="/assets/cutouts/' + t.id + '.webp" alt="' + esc(name) + ' (similar car)" loading="lazy"><span class="mx-sim">Similar car</span>' : '<div class="mx-noph">' + icon('car', 28) + '<small>Photos coming soon</small></div>') + '<div class="mx-ct"><b>' + esc(name) + '</b>' + (c.miles != null ? '<small>' + Number(c.miles).toLocaleString('en-US') + ' mi' + (c.color ? ' · ' + esc(c.color) : '') + '</small>' : '') +
          '<div class="mx-pr">' + money(c.price) + ' ' + tagHtml(t) + '</div>' + (t ? '<small>Fair ' + money(t.lo) + '–' + money(t.hi) + ' (Carvessa estimate)</small>' : '') +
          (ga2 ? '<small>Out the door ≈ ' + money(Math.round(c.price * 1.07 + 899)) + ' (estimate: 7% Georgia TAVT + about $899 fees)</small>' : '') + (c.note ? '<small>' + esc(c.note) + '</small>' : '') +
          (talk ? '<button type="button" class="sp-btn soft mx-ask" data-chat-kind="buyer" data-car-id="' + c.id + '" data-car="' + esc(name) + '">Ask for the out-the-door price</button>' : '') +
          '<a class="mx-insp" href="/ask/?kind=inspect&car=' + encodeURIComponent(String(name).slice(0, 80)) + (c.vin ? '&vin=' + encodeURIComponent(c.vin) : '') + (c.miles ? '&miles=' + c.miles : '') + '">Have a shop check it before you buy ›</a></div></div>';
      }).join('') + '</div><p class="shop-note">Prices are set by the dealer; our tags and out-the-door totals are estimates, not offers. Ask for the out-the-door price in writing.</p></div></section>';
    } else if (k === 'dealer' && arr(x.cars).length) {
      var ga = /\bGA\b|georgia/i.test([b.state, b.city].join(' '));
      tabs.push(['cars', 'Cars · ' + x.cars.length]);
      main += '<section id="cars" class="s2-o2"><div class="shop-card"><h2>Cars on our lot <span class="rv-sum">' + x.cars.length + '</span></h2><div class="mx-cars">' + x.cars.slice(0, 40).map(function (c) {
        var name = [c.y, c.mk, c.md, c.trim].filter(Boolean).join(' ');
        return '<div class="mx-car">' + (c.ph ? '<img src="' + photoUrl(c.ph) + '" alt="' + esc(name) + '" loading="lazy">' : '<div class="mx-noph">' + icon('car', 28) + '</div>') + '<div class="mx-ct"><b>' + esc(name) + '</b>' + (c.mi ? '<small>' + Number(c.mi).toLocaleString('en-US') + ' mi</small>' : '') +
          (c.pr ? '<div class="mx-pr">' + money(c.pr) + '</div>' + (ga ? '<small>Out the door ≈ ' + money(Math.round(c.pr * 1.07 + 899)) + ' (estimate: 7% Georgia TAVT + about $899 fees)</small>' : '') : '') +
          (talk ? '<button type="button" class="sp-btn soft mx-ask" data-chat-kind="message" data-pre="dealer" data-car="' + esc(name) + '">Ask about this car</button>' : '') + '</div></div>';
      }).join('') + '</div><p class="shop-note">Cars and prices are set by the dealer. Ask for the out-the-door price in writing.</p></div></section>';
    }
    if (k === 'credit_union' && arr(x.rates).length) {
      tabs.push(['rates', 'Rates']);
      var r0 = x.rates[0];
      main += '<section id="rates" class="s2-o2"><div class="shop-card"><h2>Auto loan rates' + (x.rates_on ? ' <span class="rv-sum">Updated ' + esc(x.rates_on) + '</span>' : '') + '</h2><div class="mx-rates"><div><span>Loan</span><span>Rate from</span><span>Up to</span></div>' + x.rates.slice(0, 8).map(function (r) {
        return '<div><span>' + esc(r.label || '') + '</span><b>' + esc(String(r.apr || '')) + '% APR</b><span>' + (r.months ? esc(String(r.months)) + ' months' : '') + '</span></div>';
      }).join('') + '</div><p class="shop-note">Rates are set by the credit union and depend on credit. Apply on their own website; Carvessa never takes loan applications.</p>' +
        '<div class="mx-calc" data-apr="' + esc(String(r0.apr || '')) + '"><label class="bz-f"><span>Car price</span><input class="mxP" inputmode="numeric" value="20000"></label><label class="bz-f"><span>Months</span><input class="mxM" inputmode="numeric" value="' + esc(String(r0.months || 60)) + '"></label><div class="mx-res">≈ <b class="mxR"></b> a month<small>Estimate at ' + esc(String(r0.apr || '')) + '% APR, not an offer</small></div></div></div></section>';
      if (arr(x.join).length) side += '<div class="shop-card s2-o7"><h2>Who can join</h2>' + x.join.map(function (j) { return '<div class="mx-li">✓ ' + esc(j) + '</div>'; }).join('') + '</div>';
      if (arr(x.branches).length) side += '<div class="shop-card s2-o7"><h2>Branches</h2>' + x.branches.map(function (br) { return '<div class="shop-svc"><span>' + esc(br.n || '') + '</span><b>' + esc(br.h || '') + '</b></div>'; }).join('') + '</div>';
    }
    if (k === 'insurance' && arr(x.cover).length) {
      tabs.push(['cover', 'Coverage']);
      main += '<section id="cover" class="s2-o2"><div class="shop-card"><h2>What we cover</h2><div class="mx-cov">' + x.cover.map(function (c) { return '<div><i>' + (MXI[c] || '✓') + '</i><b>' + esc(c) + '</b></div>'; }).join('') + '</div><p class="shop-note">Prices come from the agent, not from Carvessa. We never sell your information.</p></div>' +
        (x.claims ? '<div class="shop-card"><h2>If you have an accident</h2><p>' + esc(x.claims) + '</p></div>' : '') + '</section>';
    }
    var facts = [];
    if (arr(x.langs).length) facts.push(['🗣', 'We speak ' + x.langs.join(', ')]);
    if (x.makes) facts.push(['🚗', x.makes]);
    if (arr(x.pay).length) facts.push(['💳', x.pay.join(' · ')]);
    if (x.reply) facts.push(['🕘', x.reply]);
    if (facts.length) side += '<div class="shop-card s2-o7"><h2>Good to know</h2>' + facts.map(function (f) { return '<div class="mx-fact"><i>' + f[0] + '</i><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>';
    if (arr(x.certs).length || x.warranty) side += '<div class="shop-card s2-o7"><h2>Certifications</h2><div class="mx-certs">' + arr(x.certs).map(function (c) { return '<div><b>' + esc(c.t || '') + '</b><small>' + esc(c.n || '') + (c.n ? ' · ' : '') + 'shared by the business</small></div>'; }).join('') + (x.warranty ? '<div><b>Warranty</b><small>' + esc(x.warranty) + '</small></div>' : '') + '</div></div>';
    if (arr(x.team).length) side += '<div class="shop-card s2-o7"><h2>Meet the team</h2><div class="mx-team">' + x.team.slice(0, 9).map(function (t, i) { var n = String(t.n || '').trim(); return '<div><i style="background:' + ['var(--brand)', '#14213D', '#0F766E', '#7A5A1E', '#6D28D9'][i % 5] + '">' + esc(n.slice(0, 1).toUpperCase() || '·') + '</i><b>' + esc(n) + '</b><small>' + esc(t.r || '') + '</small></div>'; }).join('') + '</div></div>';
    if (arr(x.amen).length) side += '<div class="shop-card s2-o7"><h2>While you wait</h2><div class="mx-chips">' + x.amen.map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') + '</div></div>';
    if (arr(x.faq).length) { tabs.push(['faq', 'Questions']); end += '<section id="faq" class="s2-o6"><div class="shop-card"><h2>Questions customers ask</h2>' + x.faq.slice(0, 10).map(function (f) { return '<details class="mx-faq"><summary>' + esc(f.q || '') + '</summary><p>' + esc(f.a || '') + '</p></details>'; }).join('') + '</div></section>'; }
    return { main: main, end: end, side: side, tabs: tabs, chips: chips };
  }
  function wireMore(root) {
    [].forEach.call(root.querySelectorAll('.mx-calc'), function (c) {
      var apr = Number(c.getAttribute('data-apr')) || 0, run = function () {
        var P = Number(c.querySelector('.mxP').value.replace(/[^\d.]/g, '')) || 0, n = Math.max(1, Math.min(120, Number(c.querySelector('.mxM').value) || 60)), r = apr / 1200;
        var pay = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n; c.querySelector('.mxR').textContent = P ? money(Math.round(pay)) : '—';
      };
      c.addEventListener('input', run); run();
    });
  }
  // Business HQ editor for the extra sections (in My page).
  function moreEditor(host, cur, saved) {
    var x = JSON.parse(JSON.stringify(xOf(cur))), k = cur.kind;
    var chipSet = function (key, list) { var on = arr(x[key]); return '<div class="bz-chips mx-pick" data-key="' + key + '">' + list.map(function (v) { return '<button type="button" data-v="' + esc(v) + '" class="' + (on.indexOf(v) >= 0 ? 'on' : '') + '">' + esc(v) + '</button>'; }).join('') + '</div>'; };
    var ROWS = { certs: [['t', 'Name (e.g. ASE Certified)', 60], ['n', 'Detail (e.g. 3 technicians)', 80]], team: [['n', 'First name', 30], ['r', 'Role (e.g. ASE tech, 10 yrs)', 50]], faq: [['q', 'Question', 120], ['a', 'Answer', 300]],
      cars: [['y', 'Year', 4], ['mk', 'Make', 20], ['md', 'Model', 30], ['trim', 'Trim', 30], ['mi', 'Miles', 7], ['pr', 'Price $', 7]], rates: [['label', 'Loan (e.g. Used car)', 40], ['apr', 'APR %', 6], ['months', 'Up to months', 3]], branches: [['n', 'Branch', 40], ['h', 'Hours', 40]] };
    var MAXR = { certs: 6, team: 9, faq: 10, cars: 40, rates: 8, branches: 8 };
    var rowsHtml = function (key) {
      var f = ROWS[key], list = arr(x[key]);
      return '<div class="mx-rows" data-rows="' + key + '">' + list.map(function (r, i) {
        return '<div class="mx-row">' + f.map(function (ff) { return '<input data-i="' + i + '" data-f="' + ff[0] + '" maxlength="' + ff[2] + '" placeholder="' + esc(ff[1]) + '" aria-label="' + esc(ff[1]) + '" value="' + esc(r[ff[0]] == null ? '' : String(r[ff[0]])) + '"' + (/^(y|mi|pr|apr|months)$/.test(ff[0]) ? ' inputmode="decimal"' : '') + '>'; }).join('') +
          (key === 'cars' && (cur.photos || []).length ? '<select data-i="' + i + '" data-f="ph" aria-label="Photo"><option value="">Photo…</option>' + cur.photos.map(function (p, j) { return '<option value="' + esc(p) + '"' + (r.ph === p ? ' selected' : '') + '>Your photo ' + (j + 1) + '</option>'; }).join('') + '</select>' : '') +
          '<button type="button" data-del="' + i + '" aria-label="Remove">✕</button></div>';
      }).join('') + (list.length < MAXR[key] ? '<button type="button" class="bz-btn soft bz-small" data-add="' + key + '">+ Add</button>' : '') + '</div>';
    };
    function draw() {
      host.innerHTML = '<div class="hq-card mx-ed" id="hqXtra"><h3>More about your business</h3><p class="hq-fine">Pages with photos, prices, a team and answers get more taps. Everything here shows on your page as written by you.</p>' +
        '<div class="bz-f"><span>Languages you speak</span>' + chipSet('langs', MX.langs) + '</div>' +
        (WALKIN_KINDS[k] ? '<div class="bz-f"><span>Do you take walk-ins?</span><div class="mx-yn" id="mxWalk"><button type="button" data-yn="1" class="' + (x.walkins === true ? 'on' : '') + '">Yes</button><button type="button" data-yn="0" class="' + (x.walkins === false ? 'on' : '') + '">No, by appointment</button></div><small>“Yes” shows a “Walk-ins welcome” badge on your page.</small></div>' : '') +
        (MOBILE[k] ? '<h4 class="hq-k" style="margin-top:14px">WHERE WE GO</h4><div class="bz-two"><label class="bz-f"><span>How far do you go? (miles)</span><select id="mxMiles">' + [5, 10, 15, 20, 25, 30, 40, 50].map(function (n) { return '<option' + (Number((x.area || {}).miles || 15) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="bz-f"><span>From (your town, not your home address)</span><input id="mxBase" maxlength="60" placeholder="Chamblee" value="' + esc((x.area || {}).base || cur.city || '') + '"></label></div><label class="bz-f"><span>Towns you cover (one per line)</span><textarea id="mxTowns" maxlength="400" placeholder="Doraville\nBrookhaven\nDunwoody">' + esc(arr((x.area || {}).towns).join('\n')) + '</textarea></label><p class="hq-fine">Your page shows this instead of a street address and directions.</p>' : '') +
        '<label class="bz-f"><span>Cars you work on or sell</span><input id="mxMakes" maxlength="120" placeholder="All makes · Toyota, Honda, Ford, Hyundai" value="' + esc(x.makes || '') + '"></label>' +
        '<div class="bz-f"><span>Ways to pay</span>' + chipSet('pay', MX.pay) + '</div>' +
        (k === 'credit_union' || k === 'insurance' ? '' : '<div class="bz-f"><span>While customers wait</span>' + chipSet('amen', MX.amen) + '</div>') +
        '<div class="bz-two"><label class="bz-f"><span>Warranty (optional)</span><input id="mxWar" maxlength="80" placeholder="12 months / 12,000 miles" value="' + esc(x.warranty || '') + '"></label><label class="bz-f"><span>When you reply to messages</span><input id="mxRep" maxlength="80" placeholder="Message us any time; we reply by 9 AM" value="' + esc(x.reply || '') + '"></label></div>' +
        '<h4 class="hq-k" style="margin-top:14px">CERTIFICATIONS</h4>' + rowsHtml('certs') + '<p class="hq-fine">Shows as “shared by the business” until we check it. Only list what’s true.</p>' +
        '<h4 class="hq-k" style="margin-top:14px">MEET THE TEAM</h4>' + rowsHtml('team') + '<p class="hq-fine">First names only. Ask your team before you add them.</p>' +
        (k === 'dealer' ? '<h4 class="hq-k" style="margin-top:14px">CARS ON YOUR LOT</h4>' + rowsHtml('cars') + '<p class="hq-fine">Real cars and real prices only. Pick one of your page photos for each car (add photos above first).</p>' : '') +
        (k === 'credit_union' ? '<h4 class="hq-k" style="margin-top:14px">AUTO LOAN RATES</h4>' + rowsHtml('rates') + '<p class="hq-fine">Lowest rate for each loan. We show the date you saved them.</p><h4 class="hq-k" style="margin-top:14px">BRANCHES</h4>' + rowsHtml('branches') +
          '<label class="bz-f"><span>Who can join (one per line)</span><textarea id="mxJoin" maxlength="400" placeholder="Live or work in metro Atlanta">' + esc(arr(x.join).join('\n')) + '</textarea></label>' : '') +
        (k === 'insurance' ? '<div class="bz-f"><span>What you cover</span>' + chipSet('cover', MX.cover) + '</div><label class="bz-f"><span>If a customer has an accident</span><textarea id="mxClaims" maxlength="400" placeholder="Make sure everyone is safe. Take photos. Message us here and we start your claim the same day.">' + esc(x.claims || '') + '</textarea></label>' : '') +
        '<h4 class="hq-k" style="margin-top:14px">QUESTIONS CUSTOMERS ASK</h4>' + rowsHtml('faq') +
        '<div class="bz-row"><button type="button" class="bz-btn" id="mxSave">Save</button></div><div class="bz-msg" id="mxMsg" role="status"></div></div>';
    }
    function read() {
      var v = function (id) { var e = host.querySelector('#' + id); return e ? e.value.trim() : undefined; };
      if (v('mxMakes') !== undefined) x.makes = v('mxMakes');
      x.warranty = v('mxWar'); x.reply = v('mxRep');
      if (v('mxJoin') !== undefined) x.join = v('mxJoin').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
      if (v('mxClaims') !== undefined) x.claims = v('mxClaims');
      var yn = host.querySelector('#mxWalk .on'); if (yn) x.walkins = yn.getAttribute('data-yn') === '1';
      if (v('mxBase') !== undefined) x.area = { miles: Number(v('mxMiles')) || 15, base: v('mxBase'), towns: v('mxTowns').split('\n').map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 20) };
      [].forEach.call(host.querySelectorAll('.mx-rows'), function (box) {
        var key = box.getAttribute('data-rows');
        [].forEach.call(box.querySelectorAll('[data-f]'), function (inp) { var i = +inp.getAttribute('data-i'), f = inp.getAttribute('data-f'), val = inp.value.trim(); x[key][i][f] = /^(y|mi|pr|months)$/.test(f) ? (val.replace(/[^\d]/g, '') ? Number(val.replace(/[^\d]/g, '')) : '') : f === 'apr' ? (val.replace(/[^\d.]/g, '') ? Number(val.replace(/[^\d.]/g, '')) : '') : val; });
      });
    }
    draw();
    host.addEventListener('click', async function (e) {
      var ynb = e.target.closest('#mxWalk button'); if (ynb) { [].forEach.call(ynb.parentNode.children, function (c) { c.classList.toggle('on', c === ynb); }); return; }
      var pb = e.target.closest('.mx-pick button');
      if (pb) { read(); var key = pb.parentNode.getAttribute('data-key'), val = pb.getAttribute('data-v'), on = arr(x[key]).slice(); var at = on.indexOf(val); if (at >= 0) on.splice(at, 1); else on.push(val); x[key] = on; pb.classList.toggle('on'); return; }
      var add = e.target.getAttribute('data-add'); if (add) { read(); x[add] = arr(x[add]).concat([{}]); draw(); var r = host.querySelectorAll('[data-rows="' + add + '"] .mx-row'); if (r.length) r[r.length - 1].querySelector('input').focus(); return; }
      var del = e.target.getAttribute('data-del'); if (del != null && e.target.closest('.mx-rows')) { read(); var k2 = e.target.closest('.mx-rows').getAttribute('data-rows'); x[k2].splice(+del, 1); draw(); return; }
      if (e.target.id !== 'mxSave') return;
      read();
      ['certs', 'team', 'faq', 'cars', 'rates', 'branches'].forEach(function (kk) {
        if (!x[kk]) return;
        x[kk].forEach(function (r) { Object.keys(r).forEach(function (f) { if (r[f] === '' || r[f] == null) delete r[f]; }); });
        x[kk] = x[kk].filter(function (r) { return Object.keys(r).some(function (f) { return f !== 'ph' && r[f] !== '' && r[f] != null; }); });
        if (!x[kk].length) delete x[kk];
      });
      Object.keys(x).forEach(function (kk) { if (x[kk] === '' || (Array.isArray(x[kk]) && !x[kk].length)) delete x[kk]; });
      if (x.rates) x.rates_on = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); else delete x.rates_on;
      var m = host.querySelector('#mxMsg'); m.className = 'bz-msg'; m.textContent = 'Saving…';
      var kx = xOf(cur); if (kx.kind_text) { x.kind_text = kx.kind_text; x.kind_icon = kx.kind_icon; } else { delete x.kind_text; delete x.kind_icon; }
      var r = await sb.from('businesses').update({ extra: x }).eq('id', cur.id).select('extra').single();
      if (r.error) { m.className = 'bz-msg bad'; m.textContent = /too large|check/.test(r.error.message) ? 'That’s a lot of text. Please make it a bit shorter.' : 'That didn’t save. Please try again.'; return; }
      cur.extra = r.data.extra; m.className = 'bz-msg good'; m.textContent = 'Saved. It shows on your page now.';
      if (saved) saved();
    });
  }

  // ---------- Chat box at the bottom right (picture 328, Dec 2, 2026) ----------
  // Opens over the business page, stays while they scroll, minimizes to a bar with a red number. New replies
  // show as a computer pop-up (only after the driver says yes) and in the tab title.
  var DOCK = null, dockUnread = 0, baseTitle = document.title;
  function chatDock(b) {
    if (!DOCK) {
      baseTitle = document.title.replace(/^\(\d+\) /, '');
      DOCK = document.createElement('div'); DOCK.className = 'chd'; DOCK.setAttribute('role', 'dialog'); DOCK.setAttribute('aria-label', 'Messages with ' + b.name);
      DOCK.style.setProperty('--brand', brandOf(b)); DOCK.style.setProperty('--brandInk', onColor(brandOf(b)));
      DOCK.innerHTML = '<div class="chd-h" tabindex="0">' + logoHtml(b, 'chd-lo') + '<div class="chd-t"><b>' + esc(b.name) + '</b><small>' + esc(xOf(b).reply || 'Messages stay here while you look around') + '</small></div><em class="chd-n" hidden></em>' +
        '<button type="button" class="chd-min" aria-label="Minimize">–</button><button type="button" class="chd-x" aria-label="Close">✕</button></div><div class="chd-ask" hidden></div><div class="chd-b"></div>';
      document.body.appendChild(DOCK);
      var setMin = function (v) { DOCK.classList.toggle('min', v); DOCK.querySelector('.chd-min').textContent = v ? '⌃' : '–'; DOCK.querySelector('.chd-min').setAttribute('aria-label', v ? 'Open' : 'Minimize'); if (!v) clearUnread(); };
      DOCK._min = setMin;
      DOCK.querySelector('.chd-min').onclick = function (e) { e.stopPropagation(); setMin(!DOCK.classList.contains('min')); };
      DOCK.querySelector('.chd-h').onclick = function (e) { if (DOCK.classList.contains('min') && !e.target.closest('.chd-x')) setMin(false); };
      DOCK.querySelector('.chd-x').onclick = function (e) { e.stopPropagation(); DOCK.classList.add('closed'); };
      DOCK.addEventListener('ch:new', function (e) {
        var away = DOCK.classList.contains('min') || DOCK.classList.contains('closed') || document.hidden;
        if (DOCK.classList.contains('closed')) { DOCK.classList.remove('closed'); setMin(true); }
        if (!away) return;
        dockUnread++; var n = DOCK.querySelector('.chd-n'); n.hidden = false; n.textContent = dockUnread + ' new'; document.title = '(' + dockUnread + ') ' + baseTitle;
        if (document.hidden && window.Notification && Notification.permission === 'granted') {
          try { var nt = new Notification('New message · ' + b.name, { body: String(e.detail.body || '').slice(0, 140), icon: '/assets/img/apple-touch-icon.png', tag: 'chat-' + e.detail.chat }); nt.onclick = function () { window.focus(); setMin(false); nt.close(); }; } catch (err) { /* some browsers only allow this from a service worker */ }
        }
      });
      DOCK.addEventListener('ch:sent', function () {
        if (!window.Notification || Notification.permission !== 'default') return;
        try { if (localStorage.getItem('carvessa:askedping')) return; } catch (err) { /* fine */ }
        var a = DOCK.querySelector('.chd-ask'); a.hidden = false;
        a.innerHTML = '<b>Get a ping when they reply?</b><span>On this computer or phone. Only messages you’re part of, never ads.</span><div><button type="button" class="chd-yes">Yes, notify me</button><button type="button" class="chd-no">Not now</button></div>';
        a.onclick = async function (ev) {
          var y = ev.target.closest('.chd-yes'), no = ev.target.closest('.chd-no'); if (!y && !no) return;
          try { localStorage.setItem('carvessa:askedping', '1'); } catch (err) { /* fine */ }
          if (y) { var res = await Notification.requestPermission(); if (res === 'granted' && window.webPushSubscribe) window.webPushSubscribe(); a.innerHTML = res === 'granted' ? '<b>✓ You’ll get a ping when they reply.</b>' : '<b>No problem.</b><span>You can turn pings on later in your browser settings.</span>'; setTimeout(function () { a.hidden = true; }, 2500); }
          else a.hidden = true;
        };
      });
      document.addEventListener('visibilitychange', function () { if (!document.hidden && DOCK && !DOCK.classList.contains('min') && !DOCK.classList.contains('closed')) clearUnread(); });
    }
    DOCK.classList.remove('closed'); DOCK._min(false);
    return DOCK.querySelector('.chd-b');
  }
  // Browser push (picture 328): sign this browser up for message alerts after the person said yes.
  // Needs a login (alerts are tied to the account). Works on computers and Android; iPhone only for Home Screen web apps.
  window.webPushSubscribe = async function () {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || Notification.permission !== 'granted') return false;
      var u = (await sb.auth.getSession()).data.session; if (!u) return false;
      var reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.getSubscription();
      if (!sub) {
        var k = await (await fetch(C.url + '/functions/v1/web-push-key')).json();
        var raw = atob(k.key.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((k.key.length + 3) % 4)), key = new Uint8Array(raw.length);
        for (var i = 0; i < raw.length; i++) key[i] = raw.charCodeAt(i);
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      }
      var j = sub.toJSON(); var r = await sb.rpc('web_push_save', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
      return !r.error;
    } catch (err) { return false; }
  };
  // Already said yes on this browser before? Keep the sign-up fresh (it can change).
  if (window.Notification && Notification.permission === 'granted') setTimeout(function () { window.webPushSubscribe(); }, 4000);
  function clearUnread() { dockUnread = 0; document.title = baseTitle; if (DOCK) DOCK.querySelector('.chd-n').hidden = true; }
  // Share kit: a square post, a story, a flyer with a QR code, and text to copy. Every link goes to the Carvessa page.
  // Short links (Nov 20, 2026): carvessa.app/b/<link> (the 404 page sends it to /shops/?b=).
  var shortUrl = function (slug) { return 'https://carvessa.app/b/' + slug; };
  function dealUrl(p, b) { return shortUrl(b.slug) + '?deal=' + p.id; }
  function dealText(p, b) { return b.name + ': ' + p.title + (p.price != null ? ' · ' + money(p.price) : '') + (p.until ? ' · until ' + shortDay(p.until) : '') + '.' + (p.body ? ' ' + p.body : '') + ' See it on Carvessa: ' + dealUrl(p, b); }
  function wrapText(g, text, x, y, maxW, lh, maxLines) {
    var words = String(text || '').split(/\s+/), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var tryL = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(tryL).width > maxW && line) { g.fillText(line, x, y); y += lh; n++; line = words[i]; if (n >= maxLines - 1) { var rest = words.slice(i).join(' '); while (g.measureText(rest + '…').width > maxW && rest.length) rest = rest.slice(0, -1); g.fillText(rest + (rest.length < words.slice(i).join(' ').length ? '…' : ''), x, y); return y + lh; } }
      else line = tryL;
    }
    if (line) { g.fillText(line, x, y); y += lh; }
    return y;
  }
  async function drawDeal(p, b, w, h) {
    try { await Promise.all([document.fonts.load('800 60px Manrope'), document.fonts.load('700 30px Manrope')]); } catch (e) { /* system font is fine */ }
    var t = tplOf(p), c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, w * 0.6, h); gr.addColorStop(0, t.bg[0]); gr.addColorStop(1, t.bg[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    var pad = w * 0.08, y = h > w ? h * 0.14 : pad + 40;
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '800 ' + Math.round(w * 0.03) + 'px Manrope, sans-serif'; g.fillText(t.k.split('').join(String.fromCharCode(8202)), pad, y);
    y += w * 0.1; g.fillStyle = '#fff'; g.font = '800 ' + Math.round(w * 0.085) + 'px Manrope, sans-serif';
    y = wrapText(g, p.title, pad, y, w - pad * 2, w * 0.095, 3);
    if (p.price != null) { g.font = '800 ' + Math.round(w * 0.13) + 'px Manrope, sans-serif'; y += w * 0.06; g.fillText(money(p.price), pad, y); y += w * 0.05; }
    if (p.body) { g.font = '700 ' + Math.round(w * 0.038) + 'px Manrope, sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)'; y += w * 0.03; y = wrapText(g, p.body, pad, y, w - pad * 2, w * 0.05, 3); }
    // Footer: name, end date, Carvessa
    var fy = h - pad - w * 0.06;
    g.fillStyle = '#fff'; g.font = '800 ' + Math.round(w * 0.042) + 'px Manrope, sans-serif'; g.fillText(b.name, pad, fy);
    g.font = '700 ' + Math.round(w * 0.032) + 'px Manrope, sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)';
    g.fillText(endText(p) + '  ·  Find us on Carvessa', pad, fy + w * 0.055);
    return c;
  }
  function shareKit(host, p, b) {
    var url = dealUrl(p, b);
    host.innerHTML = '<div class="hq-card sk-card"><h4>SHARE IT</h4><p class="hq-fine">Every share links to your Carvessa page, so your customers find you there, follow you and get your next deal.</p><div class="sk">' +
      '<button type="button" class="sk-b" data-sk="post">' + icon('down') + '<b>Post picture</b><small>Instagram, Facebook</small></button>' +
      '<button type="button" class="sk-b" data-sk="story">' + icon('down') + '<b>Story picture</b><small>Stories, WhatsApp status</small></button>' +
      '<a class="sk-b" href="/business/flyer/?p=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">' + icon('print') + '<b>Flyer with QR</b><small>Counter, window</small></a>' +
      '<button type="button" class="sk-b" data-sk="copy">' + icon('copy') + '<b>Copy text</b><small>Google, texts</small></button>' +
      (navigator.share ? '<button type="button" class="sk-b" data-sk="share">' + icon('share') + '<b>Share…</b><small>Any app</small></button>' : '') +
      '</div><div class="bz-msg" role="status"></div></div>';
    var m = host.querySelector('.bz-msg');
    host.querySelector('.sk').onclick = async function (e) {
      var k = e.target.closest('[data-sk]'); if (!k) return; k = k.getAttribute('data-sk');
      if (k === 'copy') { try { await navigator.clipboard.writeText(dealText(p, b)); m.className = 'bz-msg good'; m.textContent = 'Copied. Paste it in Google, a text or a post.'; } catch (err) { prompt('Copy this text:', dealText(p, b)); } return; }
      if (k === 'share') { try { await navigator.share({ title: b.name, text: dealText(p, b), url: url }); } catch (err) { /* closed */ } return; }
      var c = await drawDeal(p, b, 1080, k === 'story' ? 1920 : 1080);
      c.toBlob(async function (blob) {
        var name = (b.slug + '-' + (k === 'story' ? 'story' : 'post') + '.png');
        var file = new File([blob], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] }) && /Mobi|Android|iPhone/i.test(navigator.userAgent)) { try { await navigator.share({ files: [file], text: dealText(p, b) }); return; } catch (err) { /* fall back to download */ } }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
        m.className = 'bz-msg good'; m.textContent = 'Saved the picture. Add the link ' + url.replace('https://', '') + ' when you post it.';
      }, 'image/png');
    };
  }

  // ---------- Follow a business (picture 285) ----------
  function followSheet(host, b, f, onChange) {
    var row = function (k, t, s) { return '<label class="fw-row"><span>' + t + '<small>' + s + '</small></span><input type="checkbox" class="fw-sw" data-k="' + k + '"' + (f[k] ? ' checked' : '') + '></label>'; };
    host.innerHTML = '<div class="fw-sheet" role="dialog" aria-label="Follow settings"><div class="fw-ok">' + icon('check', 16) + ' You follow ' + esc(b.name) + '</div><h3>What should we tell you?</h3>' +
      row('deals', 'New deals and specials', 'Price specials, sales, free checks') + row('news', 'News from the shop', 'New service, holiday hours') +
      row('messages', 'Messages from this shop', 'They can write to you here, like a price or “your car is ready”. Stop any time.') + row('push', 'Phone alert', 'In the Carvessa app, signed in with this account') + row('email', 'Email too', 'One email, never more than 1 a week per shop') +
      '<p class="rv-fine">At most 2 phone alerts a week from one shop, and none from 9 PM to 8 AM. The shop sees how many people follow it, never who.</p>' +
      '<div class="bz-row"><button type="button" class="bz-btn" data-fw="done">Done</button><button type="button" class="bz-btn soft" data-fw="mute">Mute 30 days</button><button type="button" class="bz-btn red" data-fw="unfollow">Unfollow</button></div><div class="bz-msg" role="status"></div><p class="rv-fine"><a href="/following/">All shops I follow ›</a></p></div>';
    var m = host.querySelector('.bz-msg');
    host.querySelector('.fw-sheet').onchange = async function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      var v = e.target.checked, up = {}; up[k] = v;
      var x = await sb.from('business_follows').update(up).eq('business_id', b.id).eq('user_id', f.user_id);
      if (x.error) { e.target.checked = !v; m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
      f[k] = v; m.className = 'bz-msg good'; m.textContent = 'Saved.';
    };
    host.querySelector('.fw-sheet').onclick = async function (e) {
      var a = e.target.getAttribute('data-fw'); if (!a) return;
      if (a === 'done') { host.innerHTML = ''; onChange(f); return; }
      if (a === 'mute') { var until = new Date(Date.now() + 30 * 864e5).toISOString(); await sb.from('business_follows').update({ muted_until: until }).eq('business_id', b.id).eq('user_id', f.user_id); f.muted_until = until; m.className = 'bz-msg good'; m.textContent = 'Muted for 30 days. Their deals still show on their page.'; return; }
      if (a === 'unfollow') { await sb.from('business_follows').delete().eq('business_id', b.id).eq('user_id', f.user_id); host.innerHTML = ''; onChange(null); }
    };
  }


  // Photo → smaller JPEG (max 1600 px) so it stays well under the 3 MB limit.
  function shrink(file, max) {
    return new Promise(function (ok, bad) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, (max || 1600) / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : bad(new Error('photo')); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { bad(new Error('photo')); };
      img.src = url;
    });
  }
  async function upload(uid, file, max) {
    var blob = await shrink(file, max);
    var path = uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    var r = await sb.storage.from('business-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (r.error) throw r.error;
    return path;
  }

  // ---------- Name search: free OpenStreetMap search near the person, tap to fill the boxes ----------
  var OSMKIND = { car_repair: 'repair', tyres: 'tires', car: 'dealer', car_parts: 'repair', car_wash: 'detail', insurance: 'insurance', bank: 'credit_union' };
  function niceHours(oh) {
    if (!oh || oh.length > 120) return oh || '';
    var D = { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun' };
    var t = function (x) { var m = /^(\d{1,2}):(\d{2})$/.exec(x); if (!m) return x; var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m[2] !== '00' ? ':' + m[2] : '') + ' ' + ap; };
    return oh.split(/\s*;\s*/).map(function (part) {
      return part.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, function (d) { return D[d]; }).replace(/-/g, '–').replace(/(\d{1,2}:\d{2})–(\d{1,2}:\d{2})/g, function (_, a, b) { return t(a) + '–' + t(b); }).replace(/\boff\b/, 'Closed');
    }).join(' · ');
  }
  function nameSearch(st, $, onPick) {
    var inp = $('fName'), box = $('fSug'), timer = null, last = '';
    inp.setAttribute('autocomplete', 'off');
    inp.addEventListener('input', function () {
      clearTimeout(timer);
      var v = inp.value.trim();
      if (v.length < 3 || st.picked === v) { box.hidden = true; return; }
      timer = setTimeout(async function () {
        if (v === last) return; last = v;
        try {
          var r = await fetch('https://photon.komoot.io/api/?limit=6&lat=33.75&lon=-84.39&q=' + encodeURIComponent(v));
          var d = await r.json();
          var hits = (d.features || []).filter(function (f) { var p = f.properties || {}; return p.name && /^(shop|amenity|craft|office)$/.test(p.osm_key || '') && (p.countrycode || 'US') === 'US'; }).slice(0, 4);
          if (inp.value.trim() !== v) return;
          box.innerHTML = '<div class="bz-sug-h">Is this you? Tap to fill your details</div>' + hits.map(function (f, i) {
            var p = f.properties; return '<button type="button" data-i="' + i + '"><b>' + esc(p.name) + '</b><small>' + esc([[p.housenumber, p.street].filter(Boolean).join(' '), p.city, STATES[(p.state || '').toLowerCase()] || p.state].filter(Boolean).join(', ')) + '</small></button>';
          }).join('') + '<div class="bz-sug-f">' + (hits.length ? 'Not listed? Keep typing and fill it in yourself.' : 'No match on the map. Just fill it in yourself.') + ' Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.</div>';
          box.hidden = false;
          box.onclick = async function (e) {
            var btn = e.target.closest('button[data-i]'); if (!btn) return;
            var hit = hits[+btn.getAttribute('data-i')], p = hit.properties, gc = (hit.geometry && hit.geometry.coordinates) || []; box.hidden = true; st.picked = p.name;
            var info = { name: p.name, address: [p.housenumber, p.street].filter(Boolean).join(' '), city: [p.city || p.county, STATES[(p.state || '').toLowerCase()] || p.state].filter(Boolean).join(', '), kind: OSMKIND[p.osm_value], lat: gc[1], lon: gc[0] };
            if (info.kind === 'credit_union' && !/credit union|\bcu\b|federal/i.test(p.name)) info.kind = undefined;
            try {
              var t = { N: 'N', W: 'W', R: 'R' }[p.osm_type];
              if (t) {
                var x = await fetch('https://nominatim.openstreetmap.org/lookup?format=json&extratags=1&osm_ids=' + t + p.osm_id); var j = (await x.json())[0];
                var ex = (j && j.extratags) || {};
                info.phone = ex.phone || ex['contact:phone'] || ''; info.website = ex.website || ex['contact:website'] || ''; info.hours = niceHours(ex.opening_hours);
              }
            } catch (err) { /* the map details are a bonus */ }
            onPick(info);
          };
        } catch (err) { box.hidden = true; }
      }, 350);
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target) && e.target !== inp) box.hidden = true; });
  }

  // ---------- Picture 294: day-by-day hours and social links ----------
  // Hours are saved as text in a form openNow() reads ("Mon–Fri 8 AM–6 PM · Sat 9 AM–2 PM · Closed Sun").
  var WDAYS = [['mon', 'Mon', 'Monday'], ['tue', 'Tue', 'Tuesday'], ['wed', 'Wed', 'Wednesday'], ['thu', 'Thu', 'Thursday'], ['fri', 'Fri', 'Friday'], ['sat', 'Sat', 'Saturday'], ['sun', 'Sun', 'Sunday']];
  var JSDAY = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  var hm = function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap; };
  function parseWeek(text) {
    var w = {}, any = false; WDAYS.forEach(function (d) { w[d[0]] = { s: 'unset', o: 480, c: 1080 }; });
    if (!text) return { week: w, any: false };
    var D = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    var di = function (x) { return D.indexOf(String(x).slice(0, 3).toLowerCase()); };
    var tm = function (t) { var m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(t.trim()); if (!m) return null; var h = +m[1] % 12; if (/pm/i.test(m[3] || '')) h += 12; if (!m[3] && +m[1] < 7) h += 12; return h * 60 + (+m[2] || 0); };
    text.split(/\s*[·;\n]\s*/).forEach(function (seg) {
      var c = /^closed\s+(\w+)(?:\s*[–-]\s*(\w+))?/i.exec(seg) || /^(\w+)\w*(?:\s*[–-]\s*(\w+))?\s*:?\s*closed$/i.exec(seg);
      var m = c ? null : /^(\w{3})\w*(?:\s*[–-]\s*(\w{3})\w*)?\s*:?\s+(\d[^–-]*?)\s*[–-]\s*(\d.*)$/i.exec(seg);
      var src = c || m; if (!src) return;
      var a = di(src[1]), z = src[2] ? di(src[2]) : a; if (a < 0 || z < 0) return;
      for (var k = 0; k < 7; k++) {
        var inR = a <= z ? k >= a && k <= z : k >= a || k <= z; if (!inR) continue;
        if (c) { w[D[k]] = { s: 'closed', o: 480, c: 1080 }; any = true; }
        else { var o = tm(m[3]), e = tm(m[4]); if (o != null && e != null && e > o) { w[D[k]] = { s: 'open', o: o, c: e }; any = true; } }
      }
    });
    return { week: w, any: any };
  }
  function weekText(w) {
    var out = [], i = 0;
    while (i < 7) {
      var d = w[WDAYS[i][0]];
      if (d.s === 'unset') { i++; continue; }
      if (d.s === 'closed') { out.push('Closed ' + WDAYS[i][1]); i++; continue; }
      var j = i; while (j + 1 < 7 && w[WDAYS[j + 1][0]].s === 'open' && w[WDAYS[j + 1][0]].o === d.o && w[WDAYS[j + 1][0]].c === d.c) j++;
      out.push(WDAYS[i][1] + (j > i ? '–' + WDAYS[j][1] : '') + ' ' + hm(d.o) + '–' + hm(d.c)); i = j + 1;
    }
    return out.join(' · ');
  }
  var SOCIAL = [['instagram', 'Instagram', '@yourshop'], ['facebook', 'Facebook', 'facebook.com/yourshop'], ['tiktok', 'TikTok', '@yourshop'], ['youtube', 'YouTube', '@yourshop'], ['google', 'Google Business', 'Paste your Google Maps link']];
  // What the owner typed → the full link, null when empty, false when we can't read it.
  function socialUrl(k, v) {
    v = String(v || '').trim(); if (!v) return null;
    var bare = v.replace(/^https?:\/\//i, '').replace(/^(www\.|m\.)/i, '');
    if (k === 'instagram' || k === 'tiktok') {
      var h = bare.replace(/^(instagram|tiktok)\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
      return /^[A-Za-z0-9_.]{1,40}$/.test(h) ? (k === 'instagram' ? 'https://instagram.com/' : 'https://tiktok.com/@') + h : false;
    }
    if (k === 'youtube') {
      if (/^youtube\.com\//i.test(bare)) { var yp = bare.replace(/^youtube\.com\//i, '').replace(/[?#].*$/, ''); return /^[A-Za-z0-9_.@\-/]{1,120}$/.test(yp) ? 'https://youtube.com/' + yp : false; }
      var yh = bare.replace(/^@/, ''); return /^[A-Za-z0-9_.\-]{1,60}$/.test(yh) ? 'https://youtube.com/@' + yh : false;
    }
    if (k === 'facebook') {
      var fp = /^facebook\.com\//i.test(bare) ? bare.replace(/^facebook\.com\//i, '') : bare.replace(/^@/, '');
      fp = fp.replace(/#.*$/, ''); return /^[A-Za-z0-9_.\-/?=&]{2,120}$/.test(fp) ? 'https://facebook.com/' + fp : false;
    }
    if (k === 'google') { var gu = 'https://' + bare; return /^https:\/\/(g\.page|maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.com\/maps|maps\.google\.com|business\.google\.com)\/[^\s<>"]{1,200}$/.test(gu) ? gu : false; }
    return false;
  }
  function socialShow(k, url) {
    if (!url) return '';
    if (k === 'instagram') return '@' + url.replace(/^https:\/\/instagram\.com\//, '');
    if (k === 'tiktok') return url.replace(/^https:\/\/tiktok\.com\//, '');
    if (k === 'youtube') return url.replace(/^https:\/\/youtube\.com\//, '');
    if (k === 'facebook') return url.replace(/^https:\/\//, '');
    return url;
  }
  var SOC_SVG = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
    facebook: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6.5v3.5H9V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
    google: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'
  };
  function socialRow(social, cls) {
    if (!social) return '';
    var html = SOCIAL.filter(function (x) { return social[x[0]]; }).map(function (x) {
      return '<a class="' + (cls || 'sp-soc') + '" href="' + esc(social[x[0]]) + '" target="_blank" rel="noopener nofollow" aria-label="' + x[1] + '" title="' + x[1] + '" data-c="social"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SOC_SVG[x[0]] + '</svg></a>';
    }).join('');
    return html ? '<div class="sp-socs">' + html + '</div>' : '';
  }

  // ---------- Appointments (picture 295): drivers book, shops confirm ----------
  var APCOLS = 'id, business_id, driver_name, service, minutes, starts_at, offered_at, car, note, remind, status, shop_note, created_at, updated_at, stage, stage_at';
  // "Your car is ready" tracker (picture 428 idea 1): the 4 steps a front desk taps; each one messages the driver.
  var STAGES = [['checked_in', 'Checked in'], ['looking', 'Looking at it'], ['working', 'Working on it'], ['ready', 'Ready for pickup']];
  var TZS = [['America/New_York', 'Eastern'], ['America/Chicago', 'Central'], ['America/Denver', 'Mountain'], ['America/Phoenix', 'Arizona'], ['America/Los_Angeles', 'Pacific'], ['America/Anchorage', 'Alaska'], ['Pacific/Honolulu', 'Hawaii']];
  function tzParts(d, tz) {
    var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(d).forEach(function (x) { o[x.type] = x.value; });
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, dow: String(o.weekday).slice(0, 3).toLowerCase(), date: o.year + '-' + o.month + '-' + o.day };
  }
  // A wall-clock time at the shop (date + minutes after midnight) → the real moment.
  function zoned(date, mins, tz) {
    var a = date.split('-').map(Number), guess = Date.UTC(a[0], a[1] - 1, a[2], Math.floor(mins / 60), mins % 60);
    for (var i = 0; i < 2; i++) { var p = tzParts(new Date(guess), tz), seen = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); guess += Date.UTC(a[0], a[1] - 1, a[2], Math.floor(mins / 60), mins % 60) - seen; }
    return new Date(guess);
  }
  function whenText(iso, tz, short) { var d = new Date(iso); return d.toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }) + (short ? ' ' : ' · ') + d.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }); }
  function shopDays(tz, n) { var out = [], seen = {}; for (var i = 0; out.length < n && i < n + 3; i++) { var p = tzParts(new Date(Date.now() + i * 864e5), tz); if (!seen[p.date]) { seen[p.date] = 1; out.push(p); } } return out; }
  // Open start times for one day: inside the shop's hours, outside blocked times, at least 30 min from now, room for one more car.
  function daySlots(k, week, day, mins, busy) {
    var w = week[day.dow]; if (!w || w.s !== 'open' || (k.closed || []).indexOf(day.date) >= 0) return null;
    var out = [], slot = k.slot_min || 30, cap = k.capacity || 1, soon = Date.now() + 30 * 60000;
    for (var m = w.o; m + mins <= w.c; m += slot) {
      var blocked = (k.blocks || []).some(function (x) { var f = hmToMin(x.f), t = hmToMin(x.t); return (x.d === day.dow || x.d === day.date) && f != null && t != null && m < t && m + mins > f; });
      if (blocked) continue;
      var st = zoned(day.date, m, k.tz), en = st.getTime() + mins * 60000;
      if (st.getTime() < soon) continue;
      var n = (busy || []).filter(function (x) { var a = new Date(x.starts_at).getTime(); return a < en && a + x.minutes * 60000 > st.getTime(); }).length;
      out.push({ m: m, iso: st.toISOString(), full: n >= cap });
    }
    return out;
  }
  var hmToMin = function (v) { var mm = /^(\d{1,2}):(\d{2})/.exec(v || ''); return mm ? +mm[1] * 60 + +mm[2] : null; };
  var minToHm = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  function icsFile(a, b, tz) {
    var f = function (d) { return new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }, e = function (t) { return String(t || '').replace(/[\\,;]/g, '\\$&').replace(/\n/g, ' '); };
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Carvessa//Appointments//EN', 'BEGIN:VEVENT', 'UID:' + a.id + '@carvessa.app', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(a.starts_at), 'DTEND:' + f(new Date(a.starts_at).getTime() + a.minutes * 60000),
      'SUMMARY:' + e(a.service + ' · ' + b.name), 'LOCATION:' + e([b.address, b.city].filter(Boolean).join(', ')), 'DESCRIPTION:' + e('Booked on Carvessa. Change or cancel up to 2 hours before: https://carvessa.app/appointments/'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var url = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })), l = document.createElement('a'); l.href = url; l.download = 'carvessa-appointment.ics'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function bkSheet() {
    var ov = document.createElement('div'); ov.className = 'bk-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="bk-box"><button type="button" class="bk-x" aria-label="Close">✕</button><div class="bk-in"></div></div>';
    document.body.appendChild(ov); document.body.classList.add('bk-open');
    var close = function () { ov.remove(); document.body.classList.remove('bk-open'); };
    ov.querySelector('.bk-x').onclick = close; ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc2); } });
    return { el: ov.querySelector('.bk-in'), close: close };
  }
  // The driver's booking flow. opts.change = an appointment to move (service stays the same).
  async function bookFlow(b, k, opts) {
    opts = opts || {};
    var sh = bkSheet(), host = sh.el, week = parseWeek(b.hours).week; k = Object.assign({}, k, { closed: (b.closed_days || []).map(function (x) { return x.d; }) });
    host.innerHTML = '<p class="lead">Loading open times…</p>';
    var sv = opts.change ? { data: [] } : await sb.from('business_services').select('name, price_from, minutes, bookable').eq('business_id', b.group_id || b.id).order('sort');
    var list = (sv.data || []).filter(function (x) { return x.bookable !== false; });
    var days = shopDays(k.tz, 14), from = zoned(days[0].date, 0, k.tz).toISOString(), to = zoned(days[days.length - 1].date, 1439, k.tz).toISOString();
    var busy = (await sb.rpc('appt_busy', { b: b.id, d0: from, d1: to })).data || [];
    if (opts.change) busy = busy.filter(function (x) { return !(x.starts_at === opts.change.starts_at && x.minutes === opts.change.minutes); });
    var st = { svc: opts.change ? { name: opts.change.service, minutes: opts.change.minutes } : null, other: '', day: null, slot: null, car: '', note: '', remind: true };
    var hasHours = WDAYS.some(function (d) { return week[d[0]].s === 'open'; });
    function draw() {
      var mins = st.svc ? st.svc.minutes : 30;
      var dayHtml = days.map(function (d, i) { var sl = daySlots(k, week, d, mins, busy), open = sl && sl.some(function (x) { return !x.full; }), lab = new Date(zoned(d.date, 720, k.tz)).toLocaleDateString('en-US', { timeZone: k.tz, weekday: 'short' });
        return '<button type="button" data-day="' + i + '" class="bk-day' + (st.day === i ? ' on' : '') + '"' + (open ? '' : ' disabled') + '><small>' + lab + '</small><b>' + d.d + '</b><em>' + (sl ? (open ? '' : 'Full') : 'Closed') + '</em></button>'; }).join('');
      var slots = st.day != null ? daySlots(k, week, days[st.day], mins, busy) || [] : [];
      host.innerHTML = '<p class="bk-k">' + (opts.change ? 'CHANGE YOUR TIME' : 'BOOK A TIME') + '</p><h2 class="bk-h">' + esc(b.name) + '</h2>' +
        (!hasHours ? '<div class="bz-msg bad">This business hasn’t set its hours yet, so online booking isn’t open. Message or call them instead.</div>' :
        (opts.change ? '<p class="bk-sub">' + esc(st.svc.name) + ' · now ' + esc(whenText(opts.change.starts_at, k.tz)) + '</p>' :
          '<h3 class="bk-s"><i>1</i>What do you need?</h3><div class="bk-svcs">' + list.map(function (x, i) { var mn = x.minutes || 30; return '<button type="button" data-svc="' + i + '" class="bk-svc' + (st.svc && st.svc.i === i ? ' on' : '') + '"><b>' + esc(x.name) + '</b><span>' + (mn >= 60 ? (mn / 60) + ' hr' : mn + ' min') + (x.price_from != null ? ' · from $' + Number(x.price_from).toLocaleString('en-US') : '') + '</span></button>'; }).join('') +
          '<button type="button" data-svc="other" class="bk-svc' + (st.svc && st.svc.i === 'other' ? ' on' : '') + '"><b>Something else</b><span>Tell them below</span></button></div>') +
        (st.svc ? '<h3 class="bk-s"><i>' + (opts.change ? 1 : 2) + '</i>Pick a day</h3><div class="bk-days">' + dayHtml + '</div>' : '') +
        (st.day != null ? '<h3 class="bk-s"><i>' + (opts.change ? 2 : 3) + '</i>Pick a time</h3>' + (slots.length ? '<div class="bk-slots">' + slots.map(function (x, i) { return '<button type="button" data-slot="' + i + '" class="bk-slot' + (st.slot === i ? ' on' : '') + '"' + (x.full ? ' disabled aria-label="' + hm(x.m) + ', full"' : '') + '>' + hm(x.m) + '</button>'; }).join('') + '</div>' : '<p class="bk-sub">No open times left that day.</p>') : '') +
        (st.slot != null && !opts.change ? '<h3 class="bk-s"><i>4</i>Your car and a note</h3><div class="bz-two"><label class="bz-f"><span>Your car</span><input id="bkCar" maxlength="80" placeholder="2018 Chevy Trax" value="' + esc(st.car) + '"></label><label class="bz-f"><span>Miles (optional)</span><input id="bkMi" maxlength="9" inputmode="numeric" placeholder="84,200"></label></div>' +
          '<label class="bz-f"><span>' + (st.svc.i === 'other' ? 'What do you need?' : 'Anything they should know? (optional)') + '</span><textarea id="bkNote" maxlength="400" placeholder="Tire light came on too. Can you check?">' + esc(st.note) + '</textarea></label>' +
          '<label class="bz-ck"><input type="checkbox" id="bkRem"' + (st.remind ? ' checked' : '') + '><span>Remind me the day before and 1 hour before</span></label>' +
          '<p class="rv-fine">The shop sees your first name, car and note. Your phone and email stay private unless you share them. No payment on Carvessa.</p>' : '') +
        (st.slot != null ? '<div class="bz-row"><button type="button" class="bz-btn" id="bkGo">' + (opts.change ? 'Change to ' : k.auto_confirm ? 'Book ' : 'Ask for ') + esc(whenText(slots[st.slot].iso, k.tz, true)) + '</button></div><div class="bz-msg" id="bkM" role="status"></div><div id="bkAcct"></div>' : ''));
    }
    draw();
    host.addEventListener('input', function (e) { if (e.target.id === 'bkCar') st.car = e.target.value; if (e.target.id === 'bkNote') st.note = e.target.value; });
    host.addEventListener('change', function (e) { if (e.target.id === 'bkRem') st.remind = e.target.checked; });
    host.addEventListener('click', async function (e) {
      var t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.hasAttribute('data-svc')) { var v = t.getAttribute('data-svc'); st.svc = v === 'other' ? { i: 'other', name: 'Something else', minutes: Math.max(k.slot_min || 30, 60) } : { i: +v, name: list[+v].name, minutes: list[+v].minutes || 30 }; st.slot = null; draw(); return; }
      if (t.hasAttribute('data-day')) { st.day = +t.getAttribute('data-day'); st.slot = null; draw(); var sl = host.querySelector('.bk-slots'); if (sl) sl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      if (t.hasAttribute('data-slot')) { st.slot = +t.getAttribute('data-slot'); draw(); var go = host.querySelector('#bkGo'); if (go) go.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      if (t.id !== 'bkGo') return;
      var slot = daySlots(k, week, days[st.day], st.svc.minutes, busy)[st.slot], m = host.querySelector('#bkM');
      if (!opts.change && st.svc.i === 'other' && st.note.trim().length < 3) { m.className = 'bz-msg bad'; m.textContent = 'Please tell them what you need.'; return; }
      var u = (await sb.auth.getUser()).data.user;
      var send = async function () {
        m.className = 'bz-msg'; m.textContent = 'Sending…'; t.disabled = true;
        var mi = host.querySelector('#bkMi'), car = (st.car.trim() + (mi && mi.value.trim() ? ' · ' + mi.value.replace(/[^\d,]/g, '') + ' mi' : '')).slice(0, 80);
        var r = opts.change ? await sb.rpc('appt_driver', { a: opts.change.id, action: 'change', new_st: slot.iso })
          : await sb.rpc('appt_book', { b: b.id, svc: st.svc.i === 'other' ? 'Something else' : st.svc.name, mins: st.svc.minutes, st: slot.iso, car_t: car || null, note_t: st.note.trim() || null, rem: st.remind });
        t.disabled = false;
        if (r.error) { m.className = 'bz-msg bad'; m.textContent = (r.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t go through. Please try again.'; if (/filled up/.test(r.error.message || '')) { busy.push({ starts_at: slot.iso, minutes: 1e4 }); } return; }
        var auto = !opts.change && k.auto_confirm;
        host.innerHTML = '<div class="bk-done"><span class="bk-ok">' + icon('check', 28) + '</span><h2 class="bk-h">' + (opts.change ? 'Time changed' : auto ? 'You’re booked' : 'Request sent') + '</h2>' +
          '<p class="bk-sub">' + esc(st.svc.name) + ' · ' + esc(whenText(slot.iso, k.tz)) + ' · ' + esc(b.name) + '</p>' +
          '<p>' + (auto || (opts.change && k.auto_confirm) ? 'It’s confirmed. We’ll remind you the day before and 1 hour before.' : 'The shop confirms it here and we email you. If they can’t, they can offer another time.') + '</p>' +
          '<div class="bz-row"><a class="bz-btn" href="/appointments/">See my appointments</a><button type="button" class="bz-btn soft" id="bkDone">Close</button></div></div>';
        host.querySelector('#bkDone').onclick = function () { sh.close(); };
        if (opts.onDone) opts.onDone();
      };
      if (u) { send(); return; }
      // Not logged in yet: sign in right here, then send. Everything they picked stays.
      m.className = 'bz-msg'; m.textContent = 'Last step: log in or create a free account, so the shop can confirm and we can remind you.';
      account(function () { host.querySelector('#bkAcct').innerHTML = ''; send(); }, host.querySelector('#bkAcct'));
    });
  }
  // Business HQ › Appointments
  async function hqAppts(el, cur, head, go) {
    var k = (await sb.from('business_booking').select('*').eq('business_id', cur.id).maybeSingle()).data;
    var kk = k || { active: false, slot_min: 30, capacity: 1, auto_confirm: false, tz: 'America/New_York', blocks: [] };
    var since = new Date(Date.now() - 3 * 864e5).toISOString();
    var r = await sb.from('appointments').select(APCOLS).eq('business_id', cur.id).gte('starts_at', since).order('starts_at').limit(400);
    var all = r.data || [], now = Date.now(), tz = kk.tz, week = parseWeek(cur.hours).week, hasHours = WDAYS.some(function (d) { return week[d[0]].s === 'open'; });
    var reqs = all.filter(function (a) { return a.status === 'requested'; }), offered = all.filter(function (a) { return a.status === 'offered'; });
    var coming = all.filter(function (a) { return a.status === 'confirmed' && new Date(a.starts_at).getTime() > now - 3 * 3600e3; });
    var unmarked = all.filter(function (a) { return a.status === 'confirmed' && new Date(a.starts_at).getTime() <= now - 3 * 3600e3 && !a.stage; });
    // In the shop today: booked for the next 12 hours or the last 12, or already moving through the tracker today.
    var dayAgo = now - 16 * 3600e3, inShop = all.filter(function (a) { var t = new Date(a.starts_at).getTime(); return (a.status === 'confirmed' || a.status === 'came') && ((t > dayAgo && t < now + 12 * 3600e3) || (a.stage_at && new Date(a.stage_at).getTime() > dayAgo)); });
    coming = coming.filter(function (a) { return inShop.indexOf(a) < 0; });
    var trackerBtns = function (a) { if (!proOf(cur)) return proMini('Car-ready tracker: tell the customer “checked in”, “working on it” and “ready” in one tap.'); var at = STAGES.map(function (x) { return x[0]; }).indexOf(a.stage);
      return '<div class="ap-trk" role="group" aria-label="Tell ' + esc(a.driver_name) + ' where their car is">' + STAGES.map(function (x, i) { return '<button type="button" class="ap-st' + (i <= at ? ' done' : '') + (i === at ? ' now' : '') + '" data-act="stage" data-st="' + x[0] + '"' + (i === at ? ' aria-current="step"' : '') + '><i>' + (i < at || (i === at) ? '✓' : i + 1) + '</i>' + x[1] + '</button>'; }).join('') + '</div>'; };
    var remindBtn = function (a) { return a.status === 'came' || a.stage === 'ready' ? B('remind', proOf(cur) ? 'Remind them when it’s due' : 'Remind when due · Pro', 'soft') : ''; };
    var card = function (a, btns) {
      return '<div class="ap-c" data-a="' + a.id + '"><div class="ap-t"><b>' + esc(whenText(a.starts_at, tz)) + '</b><span>' + esc(a.minutes >= 60 ? a.minutes / 60 + ' hr' : a.minutes + ' min') + '</span></div>' +
        '<div class="ap-w"><b>' + esc(a.driver_name) + ' · ' + esc(a.service) + '</b>' + (a.car ? '<span>' + esc(a.car) + '</span>' : '') + (a.note ? '<q>' + esc(a.note) + '</q>' : '') +
        (a.status === 'offered' && a.offered_at ? '<span class="ap-off">You offered ' + esc(whenText(a.offered_at, tz)) + '. Waiting for ' + esc(a.driver_name) + '.</span>' : '') + '</div>' +
        '<div class="ap-b">' + btns + B('chat', 'Message', 'soft') + '</div><div class="ap-x"></div><div class="bz-msg" role="status"></div></div>';
    };
    var B = function (act, lab, cls) { return '<button type="button" class="bz-btn bz-small ' + (cls || '') + '" data-act="' + act + '">' + lab + '</button>'; };
    var byDay = {}; coming.forEach(function (a) { var d = whenText(a.starts_at, tz).split(' · ')[0]; (byDay[d] = byDay[d] || []).push(a); });
    el.innerHTML = head('APPOINTMENTS', kk.active ? (reqs.length ? reqs.length + ' new request' + (reqs.length > 1 ? 's' : '') : 'Your week') : 'Let drivers book a time', kk.active ? 'On' : '') +
      (!kk.active ? '<div class="hq-card"><p>Drivers pick a service, a day and an open time from your hours. You confirm each one (or turn on auto-confirm). They get reminders, so fewer no-shows. No payment on Carvessa.</p></div>' : '') +
      (kk.active && !hasHours ? '<div class="bz-msg bad">Set your hours first (My page › Hours). Without hours, drivers can’t see open times.</div>' : '') +
      (reqs.length ? '<h3 class="ap-h">New requests</h3>' + reqs.map(function (a) { return card(a, B('confirm', 'Confirm') + B('offer', 'Offer another time', 'soft') + B('decline', 'Decline', 'soft')); }).join('') : '') +
      (offered.length ? '<h3 class="ap-h">Waiting for the driver</h3>' + offered.map(function (a) { return card(a, B('decline', 'Cancel it', 'soft')); }).join('') : '') +
      (inShop.length ? '<h3 class="ap-h">In the shop today</h3><p class="hq-fine" style="margin-top:-4px">Tap where each car is. The driver gets a message each time, so they don’t have to call.</p>' + inShop.map(function (a) { return card(a, trackerBtns(a) + remindBtn(a) + (a.status === 'came' || a.stage === 'ready' ? B('askrv', 'Ask for a review', 'soft') : '')); }).join('') : '') +
      (unmarked.length ? '<h3 class="ap-h">Did they come in?</h3>' + unmarked.map(function (a) { return card(a, B('came', 'Came in') + B('noshow', 'No-show', 'soft')); }).join('') : '') +
      (kk.active ? '<h3 class="ap-h">Coming up</h3>' + (coming.length ? Object.keys(byDay).map(function (d) { return '<p class="ap-d">' + esc(d) + '</p>' + byDay[d].map(function (a) { return card(a, (new Date(a.starts_at).getTime() < now + 12 * 3600e3 ? B('came', 'Came in') + B('noshow', 'No-show', 'soft') : '') + B('offer', 'Move it', 'soft') + B('decline', 'Cancel it', 'soft')); }).join(''); }).join('') : '<p class="hq-fine">Nothing booked yet. Share your page link so drivers can book.</p>') : '') +
      '<h3 class="ap-h">Booking settings</h3><div class="hq-card ap-set">' +
        '<label class="bz-ck"><input type="checkbox" id="apOn"' + (kk.active ? ' checked' : '') + '><span><b>Open for booking</b> (drivers see “Book a time” on your page)</span></label>' +
        '<div class="bz-two"><label class="bz-f"><span>Time slots</span><select id="apSlot">' + [15, 30, 60].map(function (n) { return '<option value="' + n + '"' + (kk.slot_min === n ? ' selected' : '') + '>Every ' + n + ' min</option>'; }).join('') + '</select></label>' +
        '<label class="bz-f"><span>Cars at the same time</span><select id="apCap">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option' + (kk.capacity === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' +
        '<label class="bz-ck"><input type="checkbox" id="apAuto"' + (kk.auto_confirm ? ' checked' : '') + '><span>Confirm automatically (no tap needed)</span></label>' +
        '<label class="bz-f"><span>Time zone</span><select id="apTz">' + TZS.map(function (z) { return '<option value="' + z[0] + '"' + (kk.tz === z[0] ? ' selected' : '') + '>' + z[1] + '</option>'; }).join('') + '</select></label>' +
        '<div class="bz-f"><span>Blocked times (lunch, days off)</span><div id="apBlocks"></div><div class="ap-add"><select id="apBd" aria-label="Day to block"><option value="">Every…</option>' + WDAYS.map(function (d) { return '<option value="' + d[0] + '">Every ' + d[2] + '</option>'; }).join('') + '</select><input type="date" id="apBdt" aria-label="Or one date"><input type="time" id="apBf" value="12:00" aria-label="From"><input type="time" id="apBt" value="13:00" aria-label="To"><button type="button" class="bz-btn soft bz-small" id="apBadd">Add</button></div></div>' +
        '<p class="hq-fine">Open times come from your hours (My page › Hours). How long each service takes: My page › Services and prices.</p>' +
        '<div class="bz-row"><button type="button" class="bz-btn" id="apSave">Save settings</button></div><div class="bz-msg" id="apM" role="status"></div></div>';
    var blocks = (kk.blocks || []).slice();
    var drawBlocks = function () { el.querySelector('#apBlocks').innerHTML = blocks.length ? blocks.map(function (x, i) { var d = WDAYS.filter(function (w) { return w[0] === x.d; })[0]; return '<div class="ap-bl"><span>' + esc(d ? 'Every ' + d[2] : new Date(x.d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + ' · ' + hm(hmToMin(x.f)) + '–' + hm(hmToMin(x.t)) + '</span><button type="button" data-rmb="' + i + '" aria-label="Remove">✕</button></div>'; }).join('') : '<p class="hq-fine">None yet.</p>'; };
    drawBlocks();
    el.querySelector('#apBlocks').onclick = function (e) { var i = e.target.getAttribute('data-rmb'); if (i != null) { blocks.splice(+i, 1); drawBlocks(); } };
    el.querySelector('#apBadd').onclick = function () {
      var d = el.querySelector('#apBdt').value || el.querySelector('#apBd').value, f = el.querySelector('#apBf').value, t = el.querySelector('#apBt').value, m = el.querySelector('#apM');
      if (!d || !f || !t || hmToMin(t) <= hmToMin(f)) { m.className = 'bz-msg bad'; m.textContent = 'Pick a day (or a date) and a time where “to” is after “from”.'; return; }
      blocks.push({ d: d, f: f, t: t }); drawBlocks(); m.textContent = '';
    };
    el.querySelector('#apSave').onclick = async function () {
      var m = el.querySelector('#apM'), row = { business_id: cur.id, active: el.querySelector('#apOn').checked, slot_min: +el.querySelector('#apSlot').value, capacity: +el.querySelector('#apCap').value, auto_confirm: el.querySelector('#apAuto').checked, tz: el.querySelector('#apTz').value, blocks: blocks, updated_at: new Date().toISOString() };
      m.className = 'bz-msg'; m.textContent = 'Saving…';
      var x = k ? await sb.from('business_booking').update(row).eq('business_id', cur.id) : await sb.from('business_booking').insert(row);
      if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
      hqAppts(el, cur, head, go);
    };
    el.onclick = async function (e) {
      var bt = e.target.closest('[data-act]'); if (!bt) return;
      var c = bt.closest('.ap-c'), id = c.getAttribute('data-a'), act = bt.getAttribute('data-act'), m = c.querySelector('.bz-msg'), a = all.filter(function (x) { return x.id === id; })[0];
      if (act === 'stage') {
        bt.disabled = true; m.className = 'bz-msg'; m.textContent = 'Telling ' + a.driver_name + '…';
        var sx = await sb.rpc('appt_stage', { a: id, st: bt.getAttribute('data-st') });
        if (sx.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = (sx.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save.'; return; }
        a.stage = bt.getAttribute('data-st'); a.stage_at = new Date().toISOString();
        var st2 = STAGES.filter(function (x) { return x[0] === a.stage; })[0][1];
        await hqAppts(el, cur, head, go);
        var c2 = el.querySelector('.ap-c[data-a="' + id + '"] .bz-msg'); if (c2) { c2.className = 'bz-msg good'; c2.textContent = sx.data && sx.data.told === false ? 'Saved. ' + a.driver_name + ' turned off messages from you, so we didn’t tell them.' : '“' + st2 + '” sent to ' + a.driver_name + '.'; }
        return;
      }
      if (act === 'askrv') {
        if (cur.status !== 'live') { m.className = 'bz-msg bad'; m.textContent = 'Your page must be live to get reviews.'; return; }
        bt.disabled = true; m.className = 'bz-msg'; m.textContent = 'Sending…';
        var ck = await sb.rpc('appt_chat', { a: id });
        var sx2 = ck.error ? ck : await sb.from('biz_messages').insert({ chat_id: ck.data, body: reviewAsk(cur) });
        if (sx2.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = /stopped messages/.test(sx2.error.message || '') ? a.driver_name + ' turned off messages from you.' : 'That didn’t send. Please try again.'; return; }
        bt.textContent = '✓ Review asked'; m.className = 'bz-msg good'; m.textContent = 'Sent to ' + a.driver_name + ' in their Carvessa messages.';
        return;
      }
      if (act === 'remind') {
        if (!proOf(cur)) { if (go) go('plan'); return; }
        var rx = c.querySelector('.ap-x');
        rx.innerHTML = '<div class="ap-rem"><label class="bz-f"><span>Remind them about</span><input data-rs maxlength="80" value="' + esc(a.service) + '"></label><label class="bz-f"><span>When</span><select data-rm><option value="3">In 3 months</option><option value="6" selected>In 6 months</option><option value="12">In 1 year</option></select></label><button type="button" class="bz-btn bz-small" data-act="remind-go">Save reminder</button></div><p class="hq-fine">We send it in their Carvessa messages and by email, at most once a month. They can stop it any time.</p>';
        return;
      }
      if (act === 'remind-go') {
        bt.disabled = true;
        var ry = await sb.rpc('remind_for_appt', { a: id, svc: c.querySelector('[data-rs]').value, months: +c.querySelector('[data-rm]').value });
        bt.disabled = false;
        if (ry.error) { m.className = 'bz-msg bad'; m.textContent = (ry.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save.'; return; }
        c.querySelector('.ap-x').innerHTML = ''; m.className = 'bz-msg good'; m.textContent = 'Saved. We’ll remind ' + a.driver_name + ' when it’s due. See all reminders in Customers.';
        return;
      }
      if (act === 'chat') { bt.disabled = true; var ch = await sb.rpc('appt_chat', { a: id }); bt.disabled = false; if (ch.error) { m.className = 'bz-msg bad'; m.textContent = (ch.error.message || '').replace(/^.*?:\s*/, ''); return; } if (go) go('messages', ch.data); return; }
      if (act === 'offer') {
        var days = shopDays(tz, 14), x = c.querySelector('.ap-x');
        x.innerHTML = '<div class="ap-pick"><select data-od><option value="">Pick a day</option>' + days.map(function (d, i) { return '<option value="' + i + '">' + new Date(zoned(d.date, 720, tz)).toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }) + '</option>'; }).join('') + '</select><select data-ot disabled><option>Time</option></select><input data-om maxlength="200" placeholder="Short note (optional)"><button type="button" class="bz-btn bz-small" data-act="offer-go">Send this time</button></div>';
        var busy = ((await sb.rpc('appt_busy', { b: cur.id, d0: zoned(days[0].date, 0, tz).toISOString(), d1: zoned(days[13].date, 1439, tz).toISOString() })).data || []).filter(function (y) { return y.starts_at !== a.starts_at; });
        x.querySelector('[data-od]').onchange = function () { var sl = this.value === '' ? [] : daySlots(kk, week, days[+this.value], a.minutes, busy) || [], ot = x.querySelector('[data-ot]'); ot.disabled = !sl.length; ot.innerHTML = sl.length ? sl.filter(function (z) { return !z.full; }).map(function (z) { return '<option value="' + z.iso + '">' + hm(z.m) + '</option>'; }).join('') : '<option>No open times</option>'; };
        return;
      }
      var arg = { a: id, action: act === 'offer-go' ? 'offer' : act };
      if (act === 'offer-go') { var ot = c.querySelector('[data-ot]'); if (!ot || ot.disabled || !ot.value || !/T/.test(ot.value)) { m.className = 'bz-msg bad'; m.textContent = 'Pick a day and a time.'; return; } arg.new_st = ot.value; arg.msg = c.querySelector('[data-om]').value || null; }
      if (act === 'decline') { var why = prompt('Tell ' + a.driver_name + ' why (optional). They’ll get an email.', ''); if (why === null) return; arg.msg = why || null; }
      bt.disabled = true; m.className = 'bz-msg'; m.textContent = 'Saving…';
      var res = await sb.rpc('appt_shop', arg);
      if (res.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = (res.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save.'; return; }
      if (act === 'came' && res.data && res.data.stamped) alert('Added a loyalty stamp for ' + a.driver_name + '.');
      hqAppts(el, cur, head, go);
    };
  }

  // ---------- The business form (join step 3 and My page) ----------
  function form(b, svcs, onSave, host) {
    host = host || root.querySelector('#bzForm');
    var h = b.header || { style: b.id && WALLS[b.wallpaper] && !b.header ? 'legacy' : 'photo' };
    var st = { kt: xOf(b).kind_text || '', ki: xOf(b).kind_icon || 'other', kind: b.kind || 'repair', header: { style: h.style || 'photo', pattern: h.pattern || 'fade', c1: hex(h.c1, '#1F3F9F'), c2: hex(h.c2, '#5B8DEF'), photo: h.photo || null }, logo: b.logo || null, photos: (b.photos || []).slice(), svcs: svcs.length ? svcs.map(function (s) { return { name: s.name, price: s.price_from == null ? '' : s.price_from, minutes: s.minutes || '' }; }) : [{ name: '', price: '', minutes: '' }] };
    var f = function (id, label, val, extra) { return '<label class="bz-f"><span>' + label + '</span><input id="' + id + '" value="' + esc(val) + '" ' + (extra || '') + '></label>'; };
    var STEPS = [
      ['Find you', 'Type your business name. We look it up on the map and fill in what we can.'],
      ['Basics', 'Check what drivers will see.'],
      ['Hours', 'Pick each day. Drivers see “Open now” or “Closed”.'],
      ['About and links', 'Tell drivers why they should pick you. Add the places they already follow you.'],
      ['Your look', 'Header, logo and photos. All optional, you can change them later.'],
      ['Services and prices', 'You set them. Prices show as “from $X”.'],
      ['Owner check', 'We confirm every business before its page goes live. Drivers never see this.']];
    var sec = function (n, inner) { return '<section class="pf-sec" data-step="' + n + '"' + (n ? ' hidden' : '') + '><h3 class="pf-h">' + STEPS[n][0] + '</h3><p class="pf-sub">' + STEPS[n][1] + '</p>' + inner + '</section>'; };
    var soc = b.social || {};
    host.innerHTML = '<div class="pf"><div class="pf-main">' +
      '<ol class="pf-steps" id="fSteps">' + STEPS.map(function (x, n) { return '<li><button type="button" data-go="' + n + '"><i>' + (n + 1) + '</i><span>' + x[0] + '</span></button></li>'; }).join('') + '</ol>' +
      '<div class="bz-msg" id="fDraft" role="status" hidden></div>' +
      '<details class="pf-pvm"><summary>See your page as you go</summary><div class="pf-pv" id="fPv2"></div></details>' +
      sec(0, '<div class="bz-f bz-namebox"><span>Business name</span><input id="fName" maxlength="80" value="' + esc(b.name) + '" placeholder="Start typing, we’ll look you up"><div class="bz-sug" id="fSug" hidden></div></div>' +
        '<div class="bz-found" id="fFound" hidden></div>') +
      sec(1, '<div class="bz-f"><span>What kind of business?</span><div class="bz-chips" id="fKind"></div><div id="fKo"></div></div>' +
        f('fAddr', 'Street address', b.address, 'maxlength="160" autocomplete="street-address"') +
        f('fCity', 'City and state', b.city, 'maxlength="60" placeholder="Atlanta, GA"') +
        f('fPhone', 'Phone', b.phone, 'maxlength="30" inputmode="tel" autocomplete="tel"')) +
      sec(2, '<input type="hidden" id="fHours" value="' + esc(b.hours) + '"><div class="bz-msg" id="fHoursOld" hidden></div><div class="pf-week" id="fWeek"></div>' +
        '<button type="button" class="bz-btn soft bz-small" id="fCopy">Same hours every weekday? Copy Monday to Tue–Fri</button><small class="pf-small">Holidays can change hours. Post a “Hours change” update in Business HQ when they do.</small>') +
      sec(3, '<label class="bz-f"><span>About your business</span><textarea id="fAbout" maxlength="600" placeholder="Family shop since 2009. Tires, brakes and oil changes, most same day. Hablamos español.">' + esc(b.about) + '</textarea><small>Tip: what you do best, how long you’ve been open, languages you speak.</small></label>' +
        f('fWeb', 'Website (optional)', b.website, 'maxlength="200" inputmode="url" placeholder="yourshop.com"') +
        '<div class="bz-f"><span>Social media (optional)</span><div class="pf-socs">' + SOCIAL.map(function (x) { return '<label class="pf-soc"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SOC_SVG[x[0]] + '</svg></i><input id="fS_' + x[0] + '" maxlength="220" placeholder="' + x[2] + '" value="' + esc(socialShow(x[0], soc[x[0]])) + '" aria-label="' + x[1] + '"></label>'; }).join('') + '</div><small>They show as round buttons on your page. Make sure each one opens your page.</small></div>' +
        '<label class="bz-f"><span>One offer (optional)</span><input id="fOffer" maxlength="120" value="' + esc(b.offer) + '" placeholder="Free tire check"><small>Shown at the top of your page.</small></label>') +
      sec(4, '<div class="bz-f"><span>Header (optional)</span><div class="bz-hopts" id="fHopt"></div><div id="fHpanel"></div><div class="bz-hprev" id="fHprev"></div></div>' +
        '<div class="bz-f"><span>Logo (optional)</span><div class="bz-logo-row" id="fLogo"></div></div>' +
        '<div class="bz-f"><span>Photos (optional, up to ' + PHOTO_MAX + ')</span><div class="bz-pics" id="fPics"></div><small>Your shop, your work, your team. They show as a gallery on your page. No customers’ license plates please.</small></div>') +
      sec(5, '<div class="bz-f"><span id="fSvcLab">Services and prices (you set them)</span><div id="fSvcs"></div><button type="button" class="bz-btn soft bz-small" id="fAddSvc">+ Add a service or item</button><small>Leave the price empty if it depends. “How long?” is used for appointments.</small></div>') +
      sec(6, '<div class="bz-check" style="margin-top:0"><p>These help us find your business record fast.</p>' +
        f('fLegal', 'Legal name, as registered with your state', b.legal_name, 'maxlength="120" placeholder="Tony’s Auto Shop LLC"') +
        '<div class="bz-two">' + f('fRegState', 'State where it’s registered', b.state || '', 'maxlength="30" placeholder="Georgia"') + f('fCtrl', 'State control or file number (optional)', b.control_no, 'maxlength="30" placeholder="Helps us find you"') + '</div>' +
        '<div class="bz-two"><label class="bz-f"><span>Your role</span><select id="fRole">' + ['Owner', 'Co-owner', 'Manager', 'Other'].map(function (r) { return '<option' + (b.owner_role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' + f('fSince', 'In business since (year)', b.since_year || '', 'inputmode="numeric" maxlength="4" placeholder="2014"') + '</div></div>') +
      '<div class="bz-row pf-nav"><button type="button" class="bz-btn soft" id="fBack">Back</button><button type="button" class="bz-btn" id="fNext">Next</button><button type="button" class="bz-btn" id="fSave">' + (b.id ? 'Save changes' : 'Send my page for the check') + '</button></div><div class="bz-msg" id="fMsg" role="status"></div>' +
      '</div><aside class="pf-side" aria-label="Live preview"><div class="pf-lab">LIVE PREVIEW · YOUR PAGE</div><div class="pf-pv" id="fPv"></div></aside></div>';
    var $ = function (id) { return host.querySelector('#' + id); };
    // Keeps every other extra section; adds or removes what an "Other" business typed.
    function kindExtra() {
      var x = JSON.parse(JSON.stringify(xOf(b))), t = (st.kt || '').trim();
      if (st.kind === 'other' && t) { x.kind_text = t.slice(0, 40); x.kind_icon = st.ki || 'other'; } else { delete x.kind_text; delete x.kind_icon; }
      return Object.keys(x).length ? x : null;
    }
    function drawKinds() {
      $('fKind').innerHTML = KINDS.map(function (k) { return '<button type="button" data-k="' + k[0] + '" class="kbtn' + (st.kind === k[0] ? ' on' : '') + '">' + kIcon(k[0], 18, st.ki) + '<span>' + k[1] + (MOBILE[k[0]] ? '<small>Comes to you</small>' : '') + '</span></button>'; }).join('');
      $('fSvcLab').textContent = (KINFO[st.kind] || KINFO.other).svc + ' (you set them)';
      var ko = $('fKo');
      if (st.kind !== 'other') ko.innerHTML = '';
      else if (!ko.querySelector('#fKt')) { ko.innerHTML = '<div class="bz-other"><label class="bz-f"><span>What kind of business is it?</span><input id="fKt" maxlength="40" autocomplete="off" value="' + esc(st.kt) + '" placeholder="Oil change, locksmith, car audio…"></label><div class="bz-km" id="fKm" role="status"></div></div>'; drawKm(); kmLoad(function () { drawKm(); var lw = window.CVKind && window.CVKind.loadLearned(); if (lw) lw.then(drawKm); }); }
    }
    // "Other": the icon we picked for their words, and the kind we have when the words mean one.
    function drawKm() {
      var box = $('fKm'); if (!box) return; var t = (st.kt || '').trim(), m = window.CVKind && t ? window.CVKind.match(t) : { icon: 'other', kind: null };
      st.ki = t ? m.icon : 'other';
      var oc = $('fKind').querySelector('[data-k="other"] .kic'); if (oc) oc.outerHTML = kIcon('other', 18, st.ki);
      box.innerHTML = !t ? '<small>Type it in your words, like “Oil change”, “Locksmith” or “Car audio”. We pick an icon for you.</small>' :
        '<div class="bz-kmi">' + kIcon('other', 18, st.ki) + '<span>' + (st.ki === 'other' ? 'We’ll use this icon for <b>' + esc(t) + '</b>.' : 'Your icon for <b>' + esc(t) + '</b>.') + '</span></div>' +
        (m.kind ? '<button type="button" class="bz-btn soft bz-small" data-k="' + m.kind + '">Sounds like a ' + esc(kindName(m.kind).toLowerCase()) + '. Pick that</button><small>Then drivers who ask Carvessa for a ' + esc(kindName(m.kind).toLowerCase()) + ' can reach you.</small>' : '');
    }
    function drawSvcs() {
      var MINS = [['', 'How long?'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hr'], [90, '1½ hr'], [120, '2 hr'], [180, '3 hr'], [240, '4 hr'], [480, 'All day']];
      $('fSvcs').innerHTML = st.svcs.map(function (s, i) { return '<div class="bz-svc"><input data-i="' + i + '" data-f="name" maxlength="80" placeholder="Oil change" value="' + esc(s.name) + '" aria-label="Service name"><input data-i="' + i + '" data-f="price" inputmode="decimal" placeholder="From $" value="' + esc(s.price) + '" aria-label="Price from"><select data-i="' + i + '" data-f="minutes" aria-label="How long it takes">' + MINS.map(function (m) { return '<option value="' + m[0] + '"' + (String(s.minutes || '') === String(m[0]) ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select><button type="button" data-del="' + i + '" aria-label="Remove">✕</button></div>'; }).join('');
    }
    var HOPTS = [['photo', 'Free photo'], ['color', 'My colors'], ['own', 'My photo'], ['none', 'No picture']];
    var SW = ['#1F3F9F', '#5B8DEF', '#0F1B33', '#E63B2E', '#1D7A46', '#C9A45E', '#E8710A', '#13807A', '#6E3FA8', '#111111'];
    function drawHeader() {
      var hs = st.header;
      $('fHopt').innerHTML = HOPTS.map(function (o) { return '<button type="button" data-h="' + o[0] + '" class="' + (hs.style === o[0] || (o[0] === 'photo' && hs.style === 'legacy') ? 'on' : '') + '">' + o[1] + '</button>'; }).join('');
      var p = '';
      if (hs.style === 'color') {
        p = '<div class="bz-chips bz-pat">' + [['fade', 'Fade'], ['solid', 'Solid'], ['stripes', 'Stripes'], ['checker', 'Checker']].map(function (x) { return '<button type="button" data-p="' + x[0] + '" class="' + (hs.pattern === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          '<div class="bz-colors"><label>Color 1 <input type="color" id="fC1" value="' + hs.c1 + '"></label>' + (hs.pattern === 'solid' ? '' : '<label>Color 2 <input type="color" id="fC2" value="' + hs.c2 + '"></label>') + '</div>' +
          '<div class="bz-sw">' + SW.map(function (c) { return '<button type="button" data-sw="' + c + '" style="background:' + c + '" aria-label="Use ' + c + '"></button>'; }).join('') + '</div><small>Tap a color square to open the color picker, or tap a ready color.</small>';
      } else if (hs.style === 'own') {
        p = '<label class="bz-btn soft bz-small" style="margin-top:8px">' + (hs.photo ? 'Change photo' : 'Choose a photo') + '<input type="file" accept="image/*" id="fHFile" hidden></label>';
      } else if (hs.style === 'photo' || hs.style === 'legacy') {
        p = '<small>A free photo that matches your kind of business. Change it any time.</small>';
      }
      $('fHpanel').innerHTML = p;
      var hv = headerOf({ header: hs, kind: st.kind, wallpaper: b.wallpaper });
      $('fHprev').style.background = hv.css;
      $('fHprev').innerHTML = (st.logo ? '<span class="lg"><img src="' + photoUrl(st.logo) + '" alt=""></span>' : '<span class="lg">' + esc(initials($('fName').value || b.name || 'Your Shop')) + '</span>') + (hv.credit ? '<em>Photo: ' + esc(hv.credit[0]) + (hv.credit[0] === 'Pexels' ? '' : ' · CC BY') + '</em>' : '');
    }
    function drawLogo() {
      $('fLogo').innerHTML = (st.logo ? '<span class="bz-logo"><img src="' + photoUrl(st.logo) + '" alt="Your logo"></span><button type="button" class="bz-btn soft bz-small" id="fLogoRm">Remove</button>' : '<span class="bz-logo">' + esc(initials($('fName').value || b.name || '?')) + '</span>') +
        '<label class="bz-btn soft bz-small">' + (st.logo ? 'Change logo' : 'Upload a logo') + '<input type="file" accept="image/*" id="fLogoFile" hidden></label><small>Square works best. No logo? We show your initials.</small>';
    }
    function drawPics() {
      $('fPics').innerHTML = st.photos.map(function (p, i) { return '<div class="p"><img src="' + photoUrl(p) + '" alt="Photo ' + (i + 1) + '"><button type="button" data-rm="' + i + '" aria-label="Remove photo">✕</button></div>'; }).join('') +
        (st.photos.length < PHOTO_MAX ? '<label aria-label="Add a photo">+<input type="file" accept="image/*" id="fPicFile" hidden></label>' : '<small class="rv-fine">' + (PHOTO_MAX > 10 ? 'That’s the most photos for now.' : 'Free pages hold 10 photos. Pro holds 200.') + '</small>');
    }
    drawKinds(); drawSvcs(); drawHeader(); drawLogo(); drawPics();

    // Hours, day by day (picture 294).
    var pw = parseWeek(b.hours); st.week = pw.week;
    if (b.hours && !pw.any) { $('fHoursOld').hidden = false; $('fHoursOld').textContent = 'Your old hours: “' + b.hours + '”. Pick them below so “Open now” works.'; }
    var TOPTS = []; for (var tmn = 0; tmn < 1440; tmn += 30) TOPTS.push(tmn);
    var tsel = function (day, which, val) { return '<select data-d="' + day + '" data-w="' + which + '" aria-label="' + (which === 'o' ? 'Opens' : 'Closes') + '">' + TOPTS.map(function (m) { return '<option value="' + m + '"' + (m === val ? ' selected' : '') + '>' + hm(m) + '</option>'; }).join('') + '</select>'; };
    function drawWeek() {
      $('fWeek').innerHTML = WDAYS.map(function (d) {
        var x = st.week[d[0]];
        return '<div class="pf-day"><b>' + d[1] + '</b><select data-d="' + d[0] + '" data-w="s" aria-label="' + d[2] + '"><option value="unset"' + (x.s === 'unset' ? ' selected' : '') + '>Not set</option><option value="open"' + (x.s === 'open' ? ' selected' : '') + '>Open</option><option value="closed"' + (x.s === 'closed' ? ' selected' : '') + '>Closed</option></select>' +
          (x.s === 'open' ? '<span class="pf-tm">' + tsel(d[0], 'o', x.o) + '<em>to</em>' + tsel(d[0], 'c', x.c) + '</span>' : '<span class="pf-tm pf-off">' + (x.s === 'closed' ? 'Closed all day' : '') + '</span>') + '</div>';
      }).join('');
    }
    function syncHours() { $('fHours').value = weekText(st.week); }
    drawWeek(); if (pw.any) syncHours();
    $('fWeek').onchange = function (e) {
      var d = e.target.getAttribute('data-d'), w = e.target.getAttribute('data-w'); if (!d) return;
      var x = st.week[d];
      if (w === 's') { x.s = e.target.value; drawWeek(); }
      else { x[w] = +e.target.value; if (x.c <= x.o) { x.c = Math.min(x.o + 60, 1410); drawWeek(); } }
      syncHours(); pv();
    };
    $('fCopy').onclick = function () { var m = st.week.mon; ['tue', 'wed', 'thu', 'fri'].forEach(function (k) { st.week[k] = { s: m.s, o: m.o, c: m.c }; }); drawWeek(); syncHours(); pv(); };

    // Live preview: the page drivers will see, updating as they type.
    function pv() {
      var name = $('fName').value.trim() || 'Your business', kindL = (KINDS.filter(function (k) { return k[0] === st.kind; })[0] || [0, ''])[1];
      var hv = headerOf({ header: st.header, kind: st.kind, wallpaper: b.wallpaper }), hrs = $('fHours').value, os = openNow(hrs);
      var social = {}; SOCIAL.forEach(function (x) { var u = socialUrl(x[0], $('fS_' + x[0]).value); if (u) social[x[0]] = u; });
      var svc = st.svcs.filter(function (x) { return String(x.name || '').trim(); }).slice(0, 4);
      var html = '<div class="pv-hd" style="background:' + hv.css.replace(/"/g, "'") + '"><span class="pv-lg">' + (st.logo ? '<img src="' + photoUrl(st.logo) + '" alt="">' : esc(initials(name))) + '</span></div>' +
        '<div class="pv-b"><b class="pv-n">' + esc(name) + '</b><span class="pv-k">' + esc([kindL, $('fCity').value.trim()].filter(Boolean).join(' · ')) + '</span>' +
        (hrs ? '<div class="pv-card"><b>Hours</b>' + (os ? '<span class="pv-os ' + (os.open ? 'on' : '') + '">' + esc(os.text) + '</span>' : '') + hrs.split(' · ').map(function (h) { return '<div class="pv-hr">' + esc(h) + '</div>'; }).join('') + '</div>' : '<div class="pv-card pv-empty">Hours show here</div>') +
        ($('fAbout').value.trim() ? '<div class="pv-card"><b>About</b><p>' + esc($('fAbout').value.trim()) + '</p></div>' : '') +
        socialRow(Object.keys(social).length ? social : null, 'sp-soc pv-soc') +
        (svc.length ? '<div class="pv-card"><b>' + esc((KINFO[st.kind] || KINFO.other).svc) + '</b>' + svc.map(function (x) { var pr = String(x.price || '').replace(/[^\d.]/g, ''); return '<div class="pv-sv"><span>' + esc(x.name) + '</span><em>' + (pr ? 'from $' + esc(pr) : '') + '</em></div>'; }).join('') + '</div>' : '') +
        ($('fAddr').value.trim() ? '<div class="pv-card pv-addr">' + esc([$('fAddr').value.trim(), $('fCity').value.trim()].filter(Boolean).join(', ')) + '</div>' : '') +
        '</div><div class="pv-bar"><span class="on">Message</span><span>Call</span><span>Go</span></div>';
      $('fPv').innerHTML = html; $('fPv2').innerHTML = html;
    }
    var pvT = 0; host.addEventListener('input', function () { cancelAnimationFrame(pvT); pvT = requestAnimationFrame(pv); });
    host.addEventListener('click', function () { cancelAnimationFrame(pvT); pvT = requestAnimationFrame(pv); });

    // Steps: one short step at a time. New pages keep a draft on this device; My page saves on each Next.
    var stepNow = 0, seen = b.id ? 6 : 0, DKEY = 'carvessa:pagedraft:v1';
    var FIELDS = ['fName', 'fAddr', 'fCity', 'fPhone', 'fWeb', 'fHours', 'fAbout', 'fOffer', 'fLegal', 'fRegState', 'fCtrl', 'fRole', 'fSince'].concat(SOCIAL.map(function (x) { return 'fS_' + x[0]; }));
    function saveDraft() {
      if (b.id) return;
      var v = {}; FIELDS.forEach(function (id) { v[id] = $(id).value; });
      try { localStorage.setItem(DKEY, JSON.stringify({ at: Date.now(), v: v, kind: st.kind, header: st.header, logo: st.logo, photos: st.photos, svcs: st.svcs, week: st.week, step: stepNow, seen: seen })); } catch (err) { /* private mode: fine */ }
    }
    if (!b.id) {
      try {
        var dr = JSON.parse(localStorage.getItem(DKEY) || 'null');
        if (dr && Date.now() - dr.at < 14 * 864e5 && dr.v && dr.v.fName) {
          FIELDS.forEach(function (id) { if (dr.v[id] != null) $(id).value = dr.v[id]; });
          st.kind = dr.kind || st.kind; st.header = dr.header || st.header; st.logo = dr.logo || null; st.photos = dr.photos || []; st.svcs = dr.svcs && dr.svcs.length ? dr.svcs : st.svcs; if (dr.week) st.week = dr.week;
          st.picked = dr.v.fName; seen = dr.seen || 0;
          drawKinds(); drawSvcs(); drawHeader(); drawLogo(); drawPics(); drawWeek();
          $('fDraft').hidden = false; $('fDraft').className = 'bz-msg good'; $('fDraft').innerHTML = '✓ We kept what you typed last time. <button type="button" class="pf-link" id="fClear">Start over</button>';
          $('fDraft').querySelector('#fClear').onclick = function () { try { localStorage.removeItem(DKEY); } catch (err) { /* fine */ } location.reload(); };
          stepNow = Math.min(dr.step || 0, 6);
        }
      } catch (err) { /* a broken draft is skipped */ }
    }
    function checkStep(n) {
      var m = $('fMsg'); m.className = 'bz-msg bad'; m.textContent = '';
      if (n === 0 && $('fName').value.trim().length < 2) { m.textContent = 'Please type your business name.'; return false; }
      if (n === 1) {
        if ($('fCity').value.trim().length < 2) { m.textContent = 'Please type your city and state.'; return false; }
        if (!/\d{7,}/.test($('fPhone').value.replace(/\D/g, ''))) { m.textContent = 'Please type a phone number we can call to confirm you’re the owner.'; return false; }
      }
      if (n === 3) { for (var k = 0; k < SOCIAL.length; k++) { if (socialUrl(SOCIAL[k][0], $('fS_' + SOCIAL[k][0]).value) === false) { m.textContent = 'We can’t read your ' + SOCIAL[k][1] + ' link. ' + (SOCIAL[k][0] === 'google' ? 'Paste the link from Google Maps (Share › Copy link).' : 'Type it like ' + SOCIAL[k][2] + '.'); return false; } } }
      return true;
    }
    function goStep(n) {
      stepNow = n; seen = Math.max(seen, n);
      host.querySelectorAll('.pf-sec').forEach(function (x) { x.hidden = +x.getAttribute('data-step') !== n; });
      host.querySelectorAll('#fSteps button').forEach(function (bt) { var k = +bt.getAttribute('data-go'); bt.className = k === n ? 'on' : k <= seen ? 'done' : ''; bt.disabled = k > seen; if (k === n) bt.setAttribute('aria-current', 'step'); else bt.removeAttribute('aria-current'); });
      $('fBack').hidden = n === 0;
      $('fNext').hidden = n === 6;
      $('fNext').textContent = n < 6 ? 'Next: ' + STEPS[n + 1][0].toLowerCase() : 'Next';
      $('fSave').hidden = !b.id && n !== 6;
      saveDraft(); pv();
    }
    host._go = function (fieldId) { var el = host.querySelector('#' + fieldId); var sc = el && el.closest('.pf-sec'); if (sc) goStep(+sc.getAttribute('data-step')); return el; };
    $('fSteps').onclick = function (e) { var bt = e.target.closest('[data-go]'); if (bt && !bt.disabled) { var n = +bt.getAttribute('data-go'); if (n <= stepNow || checkStep(stepNow)) goStep(n); } };
    $('fBack').onclick = function () { if (stepNow > 0) { goStep(stepNow - 1); host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
    $('fNext').onclick = async function () {
      if (!checkStep(stepNow)) return;
      if (b.id) { var ok = await doSave(true); if (!ok) return; }
      goStep(stepNow + 1); host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    host.addEventListener('change', function () { saveDraft(); });
    nameSearch(st, $, function (info) {
      var put = function (id, v) { if (v && !$(id).value.trim()) { $(id).value = v; return 1; } return 0; };
      var n = 0;
      $('fName').value = info.name; n += put('fAddr', info.address) + put('fCity', info.city) + put('fPhone', info.phone) + put('fWeb', info.website) + put('fHours', info.hours);
      if (info.hours) { var pw2 = parseWeek($('fHours').value); if (pw2.any) { st.week = pw2.week; drawWeek(); syncHours(); } }
      if (info.kind) { st.kind = info.kind; drawKinds(); n++; }
      if (!$('fRegState').value && /, GA$/.test(info.city || '')) $('fRegState').value = 'Georgia';
      if (info.lat != null) st.spot = { lat: info.lat, lon: info.lon, key: [$('fAddr').value.trim(), $('fCity').value.trim()].join('|') };
      $('fFound').hidden = false;
      $('fFound').textContent = n ? '✓ We filled in ' + n + ' thing' + (n > 1 ? 's' : '') + ' from OpenStreetMap (© OpenStreetMap contributors). Check them and fix anything that’s off.' : 'Found you on the map, but there were no extra details. Please fill in the rest.';
      drawHeader(); drawLogo();
    });
    $('fKind').onclick = function (e) { var b0 = e.target.closest('[data-k]'), k = b0 && b0.getAttribute('data-k'); if (k) { st.kind = k; drawKinds(); drawHeader(); if (k === 'other') { var ki = $('fKt'); if (ki) ki.focus(); } } };
    $('fKo').onclick = function (e) { var b0 = e.target.closest('[data-k]'); if (b0) { st.kind = b0.getAttribute('data-k'); drawKinds(); drawHeader(); } };
    $('fKo').oninput = function (e) { if (e.target.id === 'fKt') { st.kt = e.target.value.slice(0, 40); drawKm(); } };
    $('fSvcs').oninput = $('fSvcs').onchange = function (e) { var i = e.target.getAttribute('data-i'); if (i != null) st.svcs[+i][e.target.getAttribute('data-f')] = e.target.value; };
    $('fSvcs').onclick = function (e) { var i = e.target.getAttribute('data-del'); if (i != null) { st.svcs.splice(+i, 1); if (!st.svcs.length) st.svcs.push({ name: '', price: '', minutes: '' }); drawSvcs(); } };
    $('fAddSvc').onclick = function () { if (st.svcs.length < 30) { st.svcs.push({ name: '', price: '', minutes: '' }); drawSvcs(); } };
    $('fHopt').onclick = function (e) { var s = e.target.getAttribute('data-h'); if (s) { st.header.style = s; drawHeader(); } };
    $('fHpanel').onclick = function (e) {
      var p = e.target.getAttribute('data-p'), c = e.target.getAttribute('data-sw');
      if (p) { st.header.pattern = p; drawHeader(); }
      if (c) { if (st.header.pattern === 'solid' || st._next !== 2) { st.header.c1 = c; st._next = 2; } else { st.header.c2 = c; st._next = 1; } drawHeader(); }
    };
    $('fHpanel').oninput = function (e) { if (e.target.id === 'fC1') st.header.c1 = e.target.value; if (e.target.id === 'fC2') st.header.c2 = e.target.value; var hv = headerOf({ header: st.header, kind: st.kind }); $('fHprev').style.background = hv.css; };
    $('fName').addEventListener('input', function () { if (!st.logo) { drawLogo(); var l = $('fHprev').querySelector('.lg'); if (l) l.textContent = initials($('fName').value || 'Your Shop'); } });
    $('fLogo').onclick = function (e) { if (e.target.id === 'fLogoRm') { st.logo = null; drawLogo(); drawHeader(); } };
    host.addEventListener('change', async function (e) {
      var id = e.target.id; if (['fHFile', 'fPicFile', 'fLogoFile'].indexOf(id) < 0) return;
      var file = e.target.files && e.target.files[0]; if (!file) return;
      var me = (await sb.auth.getUser()).data.user; if (!me) return;
      $('fMsg').className = 'bz-msg'; $('fMsg').textContent = 'Uploading…';
      try {
        var p = await upload(me.id, file, id === 'fLogoFile' ? 600 : 1600);
        if (id === 'fHFile') { st.header.photo = p; st.header.style = 'own'; drawHeader(); }
        else if (id === 'fLogoFile') { st.logo = p; drawLogo(); drawHeader(); }
        else { st.photos.push(p); drawPics(); }
        $('fMsg').textContent = '';
      } catch (err) { $('fMsg').className = 'bz-msg bad'; $('fMsg').textContent = 'That photo didn’t upload. Try a JPG or PNG photo.'; }
    });
    $('fPics').onclick = function (e) { var i = e.target.getAttribute('data-rm'); if (i != null) { st.photos.splice(+i, 1); drawPics(); } };
    $('fSave').onclick = function () { doSave(false); };
    async function doSave(quiet) {
      var name = $('fName').value.trim(), phone = $('fPhone').value.trim(), msg = $('fMsg');
      msg.className = 'bz-msg bad';
      for (var cs = 0; cs < 4; cs++) { if (!checkStep(cs)) { goStep(cs); return false; } }
      var since = parseInt($('fSince').value, 10);
      if ($('fSince').value && !(since >= 1900 && since <= new Date().getFullYear())) { msg.textContent = 'Please type the year you started, like 2014.'; goStep(6); return false; }
      var hs = st.header, header = { style: hs.style === 'legacy' ? 'legacy' : hs.style };
      if (hs.style === 'color') { header.pattern = hs.pattern; header.c1 = hs.c1; header.c2 = hs.c2; }
      if (hs.style === 'own') { if (!hs.photo) { msg.textContent = 'Choose a photo for your header, or pick another header option.'; goStep(4); return false; } header.photo = hs.photo; }
      var social = {}; SOCIAL.forEach(function (x) { var u = socialUrl(x[0], $('fS_' + x[0]).value); if (u) social[x[0]] = u; });
      var row = { name: name, kind: st.kind, address: $('fAddr').value.trim() || null, city: $('fCity').value.trim(), phone: phone, website: $('fWeb').value.trim() || null,
        hours: $('fHours').value.trim() || null, about: $('fAbout').value.trim() || null, offer: $('fOffer').value.trim() || null, photos: st.photos, header: header, logo: st.logo,
        social: Object.keys(social).length ? social : null,
        extra: kindExtra(),
        legal_name: $('fLegal').value.trim() || null, state: $('fRegState').value.trim() || null, control_no: $('fCtrl').value.trim() || null, owner_role: $('fRole').value, since_year: since || null };
      // Map spot for "Deals near you": from the name search, else look the address up (OpenStreetMap).
      var addrKey = [row.address || '', row.city].join('|');
      if (st.spot && st.spot.key === addrKey) { row.lat = st.spot.lat; row.lon = st.spot.lon; }
      else if (addrKey !== [b.address || '', b.city || ''].join('|') || b.lat == null) {
        try { var gq = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=' + encodeURIComponent([row.address, row.city].filter(Boolean).join(', '))); var gj = (await gq.json())[0]; if (gj) { row.lat = +gj.lat; row.lon = +gj.lon; } } catch (err) { /* the spot is a bonus */ }
      }
      var list = st.svcs.map(function (s) { var n = String(s.name || '').trim(); var pr = String(s.price || '').replace(/[^\d.]/g, ''); return n ? { name: n, price_from: pr ? Number(pr) : null, minutes: +s.minutes || null } : null; }).filter(Boolean);
      $('fSave').disabled = true; $('fNext').disabled = true; msg.className = 'bz-msg'; msg.textContent = 'Saving…';
      var okSave = true;
      try { await onSave(row, list, quiet); if (!b.id) { try { localStorage.removeItem(DKEY); } catch (err) { /* fine */ } } } catch (err) { okSave = false; msg.className = 'bz-msg bad'; msg.textContent = (err && err.message && /up to 3/.test(err.message)) ? 'You can have up to 3 business pages.' : (err && err.message && /social_ok/.test(err.message)) ? 'One of your social links didn’t look right. Check step 4.' : 'That didn’t save. Please try again.'; }
      $('fSave').disabled = false; $('fNext').disabled = false;
      return okSave;
    }
    goStep(stepNow);
  }
  async function saveServices(id, svcs) {
    var d = await sb.from('business_services').delete().eq('business_id', id); if (d.error) throw d.error;
    if (svcs.length) { var r = await sb.from('business_services').insert(svcs.map(function (s, i) { return { business_id: id, name: s.name, price_from: s.price_from, minutes: s.minutes || null, sort: i }; })); if (r.error) throw r.error; }
  }


  // ---------- Reviews (picture 269–271): stars, the write form and the report box ----------
  var REASONS = [['fake', 'Fake or not a real customer'], ['not_a_visit', 'Not about a visit to this business'], ['paid', 'Paid for or given for a discount'], ['insult', 'Insults, hate or threats'], ['private_info', 'Private information (phone, address, plate)'], ['off_topic', 'Off-topic'], ['other', 'Something else']];
  var starRow = function (n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '">★</i>'; return '<span class="rv-stars" aria-label="' + n + ' out of 5 stars">' + s + '</span>'; };
  var ago = function (d) { var t = new Date(d); return t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: t.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
  function reportBox(host, reviewId, done) {
    host.innerHTML = '<div class="rv-report"><b>Report this review</b><p>We check it against our <a href="/business/review-rules/" target="_blank">Review Rules</a>. We never remove a review because it’s negative.</p>' +
      REASONS.map(function (r, i) { return '<label class="bz-ck" style="font-weight:600;margin:6px 0"><input type="radio" name="rr" value="' + r[0] + '"' + (i === 0 ? ' checked' : '') + '><span>' + r[1] + '</span></label>'; }).join('') +
      '<label class="bz-f"><span>Anything we should know? (optional)</span><input id="rrN" maxlength="300"></label><div class="bz-row"><button type="button" class="bz-btn bz-small" id="rrGo">Send report</button><button type="button" class="bz-btn soft bz-small" id="rrX">Cancel</button></div><div class="bz-msg" id="rrM" role="status"></div></div>';
    host.querySelector('#rrX').onclick = function () { host.innerHTML = ''; };
    host.querySelector('#rrGo').onclick = async function () {
      var m = host.querySelector('#rrM'), reason = (host.querySelector('input[name=rr]:checked') || {}).value;
      var x = await sb.from('business_review_reports').insert({ review_id: reviewId, reason: reason, note: host.querySelector('#rrN').value.trim() || null });
      if (x.error && !/duplicate|unique/i.test(x.error.message)) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t send. Please try again.'; return; }
      host.innerHTML = '<div class="bz-msg good">Thanks. We’ll check it against our Review Rules.</div>'; if (done) done();
    };
  }
  function reviewForm(host, b, mine, onDone) {
    var st = { stars: mine ? mine.stars : 0, photos: mine ? (mine.photos || []).slice() : [] };
    host.innerHTML = '<div class="rv-form"><h3>' + (mine ? 'Edit your review' : 'Write a review') + '</h3><p class="rv-fine">Only your first name shows. Write about a real visit.</p>' +
      '<div class="rv-pick" id="rS" role="radiogroup" aria-label="Your stars"></div>' +
      '<label class="bz-f"><span>What happened? (optional)</span><textarea id="rB" maxlength="1000" placeholder="What did they fix, how long did it take, did the price match?">' + esc(mine ? mine.body : '') + '</textarea></label>' +
      '<div class="bz-f"><span>Photos (optional, up to 4)</span><div class="bz-pics" id="rP"></div><small>About your visit only. No faces of other people and no license plates. Photos show after our check.</small></div>' +
      '<label class="bz-ck"><input type="checkbox" id="rOk"' + (mine ? ' checked' : '') + '><span>This is about my own visit. Nobody paid me or gave me a discount or gift for this review.</span></label>' +
      '<div class="bz-row"><button type="button" class="bz-btn" id="rGo">' + (mine ? 'Save my review' : 'Post my review') + '</button><button type="button" class="bz-btn soft" id="rX">Cancel</button></div><div class="bz-msg" id="rM" role="status"></div></div>';
    var $ = function (id) { return host.querySelector('#' + id); };
    var LBL = ['', 'Bad', 'Not good', 'OK', 'Good', 'Great'];
    function drawS() { var h = ''; for (var i = 1; i <= 5; i++) h += '<button type="button" role="radio" aria-checked="' + (i === st.stars) + '" data-s="' + i + '" class="' + (i <= st.stars ? 'on' : '') + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">★</button>'; $('rS').innerHTML = h + '<span>' + (LBL[st.stars] || 'Tap the stars') + '</span>'; }
    function drawP() { $('rP').innerHTML = st.photos.map(function (p, i) { return '<div class="p"><img src="' + photoUrl(p) + '" alt="Photo ' + (i + 1) + '"><button type="button" data-rm="' + i + '" aria-label="Remove photo">✕</button></div>'; }).join('') + (st.photos.length < 4 ? '<label aria-label="Add a photo">+<input type="file" accept="image/*" id="rF" hidden></label>' : ''); }
    drawS(); drawP();
    $('rS').onclick = function (e) { var n = e.target.getAttribute('data-s'); if (n) { st.stars = +n; drawS(); } };
    $('rP').onclick = function (e) { var i = e.target.getAttribute('data-rm'); if (i != null) { st.photos.splice(+i, 1); drawP(); } };
    host.addEventListener('change', async function (e) {
      if (e.target.id !== 'rF') return; var f = e.target.files && e.target.files[0]; if (!f) return;
      var me = (await sb.auth.getUser()).data.user; if (!me) return;
      $('rM').className = 'bz-msg'; $('rM').textContent = 'Uploading…';
      try { st.photos.push(await upload(me.id, f, 1400)); drawP(); $('rM').textContent = ''; } catch (err) { $('rM').className = 'bz-msg bad'; $('rM').textContent = 'That photo didn’t upload. Try a JPG or PNG photo.'; }
    });
    $('rX').onclick = function () { host.innerHTML = ''; };
    $('rGo').onclick = async function () {
      var m = $('rM'); m.className = 'bz-msg bad';
      if (!st.stars) { m.textContent = 'Tap 1 to 5 stars.'; return; }
      if (!$('rOk').checked) { m.textContent = 'Please tick the box: reviews must be about your own visit, with no payment or discount.'; return; }
      var row = { stars: st.stars, body: $('rB').value.trim() || null, photos: st.photos };
      $('rGo').disabled = true; m.className = 'bz-msg'; m.textContent = 'Saving…';
      var x = mine ? await sb.from('business_reviews').update(row).eq('id', mine.id) : await sb.from('business_reviews').insert(Object.assign({ business_id: b.id }, row));
      $('rGo').disabled = false;
      if (x.error) { m.className = 'bz-msg bad'; m.textContent = /own business/.test(x.error.message) ? 'You can’t review your own business.' : /duplicate|unique/i.test(x.error.message) ? 'You already reviewed this business. You can edit your review.' : /isn.t taking/.test(x.error.message) ? 'This business isn’t taking reviews yet.' : 'That didn’t save. Please try again.'; return; }
      onDone();
    };
  }


  // ---------- Messages + quote requests (step 4): one chat thread, used by drivers and by the business ----------
  var QUOTE_KINDS = { repair: 1, tires: 1, body: 1, detail: 1, tow: 1, insurance: 1, other: 1, wash: 1, mobile_wash: 1, mobile_mech: 1, glass: 1, tint: 1 };
  var when = function (d) { var t = new Date(d), n = new Date(); return t.toDateString() === n.toDateString() ? t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  // ---------- Offers in the chat (picture 293 part 2): a price card the driver can accept. Pay at the shop. ----------
  // Picture 428 cards in a chat (Dec 19, 2026): tracker steps, a due reminder, a photo check report.
  var STAGE_WORDS = ['Checked in', 'Looking', 'Working', 'Ready'];
  var RPT = { now: ['Fix now', 'r'], soon: ['Soon', 'y'], good: ['Good', 'g'] };
  function cardHtml(m, asBusiness) {
    var c = m.card || {};
    if (c.type === 'stage') {
      var n = +c.step || 1;
      return '<div class="cc-stage" role="img" aria-label="' + esc((c.car || 'Car') + ': step ' + n + ' of 4, ' + STAGE_WORDS[n - 1]) + '"><b>' + esc(c.car || 'Your car') + (c.service ? ' · ' + esc(c.service) : '') + '</b>' +
        '<div class="cc-steps">' + STAGE_WORDS.map(function (w, i) { return '<span class="' + (i < n ? 'd' : '') + (i === n - 1 ? ' n' : '') + '"><i>' + (i < n ? '✓' : i + 1) + '</i><small>' + w + '</small></span>'; }).join('') + '</div></div>';
    }
    if (c.type === 'reminder') {
      return '<div class="cc-rem"><b>' + icon('cal', 15) + ' ' + esc(c.service || 'Service') + ' reminder</b>' + (asBusiness ? '<small>Sent by Carvessa on the day it was due.</small>' :
        '<div class="cc-acts"><a class="bz-btn bz-small" href="/shops/?b=' + encodeURIComponent(c.slug || '') + '&book=1&src=carvessa">Book with them</a><button type="button" class="bz-btn soft bz-small" data-rstop="' + esc(c.business || '') + '">Stop these reminders</button></div>') + '</div>';
    }
    if (c.type === 'report') {
      var ans = m.card_answer, yes = ans && ans.yes ? ans.yes : [], open = !asBusiness && !ans;
      return '<div class="cc-rpt" data-rpt="' + m.id + '"><b>' + esc(c.title || 'Check report') + (c.car ? ' · ' + esc(c.car) : '') + '</b><small>' + (c.items || []).length + ' item' + ((c.items || []).length === 1 ? '' : 's') + ' checked</small>' +
        (c.items || []).map(function (it, i) { var t = RPT[it.s] || RPT.good, picked = yes.indexOf(i) >= 0;
          return '<div class="cc-it">' + (it.photo ? '<a href="' + photoUrl(it.photo) + '" target="_blank" rel="noopener" class="cc-ph"><img src="' + photoUrl(it.photo) + '" alt="Photo: ' + esc(it.t) + '" loading="lazy"></a>' : '<span class="cc-ph none" aria-hidden="true"></span>') +
            '<div class="cc-tx"><b>' + esc(it.t) + '</b>' + (it.note ? '<small>' + esc(it.note) + '</small>' : '') + (it.p != null ? '<small>' + money(it.p) + ' · estimate</small>' : '') + '</div>' +
            '<span class="cc-tag ' + t[1] + '">' + t[0] + '</span>' +
            (open && it.s !== 'good' ? '<label class="cc-pick"><input type="checkbox" data-pi="' + i + '"' + (it.s === 'now' ? ' checked' : '') + '><span>Fix this</span></label>' : '') +
            (ans && picked ? '<span class="cc-yes">✓ Yes</span>' : '') + '</div>';
        }).join('') +
        (open ? '<div class="cc-acts"><button type="button" class="bz-btn bz-small" data-rp="yes">Yes, fix the ones I picked</button><button type="button" class="bz-btn soft bz-small" data-rp="no">Not now</button></div><p class="rv-fine">Prices are the shop’s estimates. You pay at the shop, not here.</p>'
          : ans ? '<small class="cc-done">' + (yes.length ? 'Answered: yes to ' + yes.length + ' item' + (yes.length === 1 ? '' : 's') + '.' : 'Answered: not now.') + '</small>' : '<small class="cc-done">Waiting for the driver’s answer.</small>') + '</div>';
    }
    return '';
  }
  // The link a business shares to ask for reviews (opens their page with the review form open).
  var reviewUrl = function (b, src) { return 'https://carvessa.app/shops/?b=' + encodeURIComponent(b.slug) + '&review=1&src=' + (src || 'direct'); };
  var reviewAsk = function (b) { return b.google_review ? 'Thanks for choosing ' + b.name + '! Would you leave us a quick review? It helps other drivers find an honest shop. On Carvessa: ' + reviewUrl(b, 'direct') + ' · On Google: ' + b.google_review : 'Thanks for choosing ' + b.name + '! Would you leave us a quick review on Carvessa? It helps other drivers find an honest shop. ' + reviewUrl(b, 'direct'); };
  function offerCard(m, asBusiness) {
    var o = m.offer || {}, ended = o.until && o.until < today(), stt = m.offer_status || 'open';
    var tag = stt === 'accepted' ? '<span class="of-tag ok">✓ Accepted</span>' : stt === 'declined' ? '<span class="of-tag">No thanks</span>' : ended ? '<span class="of-tag">Ended</span>' : '<span class="of-tag new">Good until ' + new Date(o.until + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</span>';
    return '<div class="of-card"><div class="of-k">OFFER ' + tag + '</div><b class="of-t">' + esc(o.title || 'Offer') + '</b>' +
      (o.lines || []).map(function (l) { return '<div class="of-l"><span>' + esc(l.t) + '</span><span>' + money(l.p) + '</span></div>'; }).join('') +
      '<div class="of-l of-tot"><span>Total before tax</span><span>' + money(o.total) + '</span></div>' + (o.warranty || o.earliest ? '<div class="of-we">' + (o.warranty ? '<span>' + icon('shield', 14) + 'Warranty: ' + esc(o.warranty) + '</span>' : '') + (o.earliest ? '<span>' + icon('bell', 14) + 'Earliest: ' + esc(o.earliest) + '</span>' : '') + '</div>' : '') + (o.note ? '<p class="of-n">' + esc(o.note) + '</p>' : '') +
      '<small class="of-f">Price set by the business. You pay at the shop. Carvessa doesn’t take payments.</small>' +
      (!asBusiness && stt === 'open' && !ended ? '<div class="of-b"><button type="button" class="bz-btn green" data-ofa="accept" data-of="' + m.id + '">Accept</button><button type="button" class="bz-btn soft" data-ofa="ask" data-of="' + m.id + '">Ask a question</button><button type="button" class="bz-btn soft" data-ofa="decline" data-of="' + m.id + '">No thanks</button></div>' : '') + '</div>';
  }
  function offerBuilder(host, send, opts) {
    opts = opts || {};
    var d7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), max = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    var line = function () { return '<div class="of-row"><input class="of-in-t" maxlength="80" placeholder="What (e.g. Brake pads)"><label class="of-in-p">$<input inputmode="decimal" placeholder="0"></label><button type="button" class="of-x" aria-label="Remove line">✕</button></div>'; };
    host.innerHTML = '<div class="of-ed"><b>Offer with a price</b><label class="bz-f"><span>Title</span><input id="ofT" maxlength="80" placeholder="Front brake pads + rotors"></label>' +
      '<div class="of-rows">' + line() + line() + '</div><button type="button" class="bz-btn soft bz-small" id="ofAdd">＋ Add a line</button>' +
      '<div class="of-l of-tot"><span>Total before tax</span><span id="ofSum">$0</span></div>' +
      '<div class="bz-two"><label class="bz-f"><span>Warranty (optional)</span><input id="ofW" maxlength="60" placeholder="12 months / 12,000 miles"></label><label class="bz-f"><span>Earliest time (optional)</span><input id="ofE" maxlength="60" placeholder="Tomorrow 8 AM"></label></div>' +
      '<div class="bz-two"><label class="bz-f"><span>Good until</span><input type="date" id="ofU" value="' + d7 + '" min="' + today() + '" max="' + max + '"></label><label class="bz-f"><span>Note (optional)</span><input id="ofN" maxlength="160" placeholder="Includes old parts back"></label></div>' +
      '<p class="rv-fine">Real prices only. The driver can accept, ask or say no thanks. They pay at your shop.</p>' +
      '<div class="bz-row"><button type="button" class="bz-btn" id="ofGo">' + (opts.button || 'Send offer') + '</button>' + (opts.noCancel ? '' : '<button type="button" class="bz-btn soft" id="ofX">Cancel</button>') + '</div><div class="bz-msg" id="ofM" role="status"></div></div>';
    var $ = function (q) { return host.querySelector(q); };
    if (opts.title) $('#ofT').value = opts.title;
    if (opts.first) host.querySelector('.of-in-t').value = opts.first;
    var lines = function () { return [].map.call(host.querySelectorAll('.of-row'), function (r) { return { t: r.querySelector('.of-in-t').value.trim(), p: parseFloat((r.querySelector('.of-in-p input').value || '').replace(/[^\d.]/g, '')) }; }).filter(function (l) { return l.t && !isNaN(l.p); }); };
    var sum = function () { $('#ofSum').textContent = money(lines().reduce(function (a, l) { return a + l.p; }, 0)); };
    host.addEventListener('input', sum);
    host.addEventListener('click', function (e) { if (e.target.classList.contains('of-x')) { var r = e.target.closest('.of-row'); if (host.querySelectorAll('.of-row').length > 1) r.remove(); sum(); } });
    $('#ofAdd').onclick = function () { if (host.querySelectorAll('.of-row').length < 8) $('.of-rows').insertAdjacentHTML('beforeend', line()); };
    if ($('#ofX')) $('#ofX').onclick = function () { host.hidden = true; host.innerHTML = ''; };
    if (opts.title) $('#ofT').value = opts.title;
    $('#ofGo').onclick = async function () {
      var L = lines(), m = $('#ofM'); m.className = 'bz-msg bad';
      if (!L.length) { m.textContent = 'Add at least one line with a price.'; return; }
      this.disabled = true; m.className = 'bz-msg'; m.textContent = 'Sending…';
      var err = await send({ title: $('#ofT').value.trim() || L[0].t, lines: L, until: $('#ofU').value, note: $('#ofN').value.trim(), warranty: $('#ofW').value.trim(), earliest: $('#ofE').value.trim() });
      if (err) { this.disabled = false; m.className = 'bz-msg bad'; m.textContent = err; }
    };
    return { lines: lines, extra: function () { return { warranty: $('#ofW').value.trim(), earliest: $('#ofE').value.trim(), until: $('#ofU').value, note: $('#ofN').value.trim(), title: $('#ofT').value.trim() }; } };
  }
  var videoUrl = function (p) { return C.url + '/storage/v1/object/public/request-videos/' + p.split('/').map(encodeURIComponent).join('/'); };
  function mediaHtml(x) {
    var ph = x.photos || [];
    if (!ph.length && !x.video) return '';
    return '<div class="rq-media">' + ph.map(function (p, i) { return '<a href="' + photoUrl(p) + '" target="_blank" rel="noopener"><img src="' + photoUrl(p) + '" alt="Photo ' + (i + 1) + ' from the driver" loading="lazy"></a>'; }).join('') +
      (x.video ? '<video src="' + videoUrl(x.video) + '" controls preload="metadata" playsinline aria-label="Video from the driver"></video>' : '') + '</div>';
  }
  var PARTS_SHOP = { yes: 'Installs parts you bring', no: 'Uses its own parts', ask: 'Ask about your own parts' };
  function chatThread(host, chat, asBusiness, title, who, opts) {
    opts = opts || {};
    var st = { photos: [], timer: null, seen: 0 };
    host.innerHTML = '<div class="ch"><div class="ch-head"><b>' + esc(title) + '</b>' + (chat.kind === 'quote' ? '<span class="hq-tag">Quote request</span>' : '') + '</div>' +
      (chat.kind === 'quote' || chat.car ? '<div class="ch-quote">' + (chat.car ? '<b>' + esc(chat.car) + '</b>' : '') + (chat.miles != null ? ' · ' + Number(chat.miles).toLocaleString('en-US') + ' mi' : '') + (chat.topic ? '<div>' + esc(chat.topic) + '</div>' : '') + '</div>' : '') +
      '<div class="ch-list" aria-live="polite"></div>' +
      (chat.status === 'blocked' && !asBusiness ? '<div class="bz-msg bad">This business isn’t taking messages from you.</div>' :
      '<div class="ch-pics"></div><div class="of-build" hidden></div>' + (asBusiness && chat.kind === 'quote' ? '<div class="ch-price"><label>Price $<input id="chP" inputmode="decimal" placeholder="129"></label><input id="chPN" maxlength="120" placeholder="What it covers / when (e.g. Today before 4 PM)"></div>' : '') +
      '<div class="ch-box"><label class="ch-add" aria-label="Add a photo">+<input type="file" accept="image/*" id="chF" hidden></label><textarea id="chT" maxlength="1000" rows="2" placeholder="' + (asBusiness ? 'Write a reply…' : 'Write a message…') + '"></textarea><button type="button" class="bz-btn" id="chGo">Send</button></div>' +
      (asBusiness && opts.bizId ? '<div class="qr-box"><button type="button" class="linkish qr-tg" id="chQr" aria-expanded="false">Quick replies ⌄</button><div class="qr-list" id="chQrL" hidden></div></div>' : '') +
      (asBusiness ? '<div class="bz-row"><button type="button" class="bz-btn soft bz-small" id="chOf">＋ Offer with a price</button><button type="button" class="bz-btn soft bz-small" id="chRp">＋ Photo check report' + (opts.pro ? '' : ' · Pro') + '</button></div><div class="rp-build" hidden></div>' : '') +
      (asBusiness && chat.driver_stop ? '<div class="bz-msg bad">This driver stopped messages from your business. They can still write to you.</div>' : '') +
      '<p class="rv-fine">' + (asBusiness ? 'The driver’s phone and email stay private unless they share them.' : 'Only your first name shows. Don’t share card numbers or passwords.') + '</p>' +
      (!asBusiness ? '<p class="rv-fine ch-stop">' + (chat.driver_stop ? 'You stopped messages from this business. Writing to them turns messages back on.' : '<button type="button" class="linkish" id="chStop">Stop messages from this business</button> · <button type="button" class="linkish" id="chRep">Report</button>') + '</p>' : '')) +
      '<div class="bz-msg" id="chM" role="status"></div></div>';
    var $ = function (s) { return host.querySelector(s); };
    async function load() {
      var r = await sb.from('biz_messages').select('*').eq('chat_id', chat.id).order('created_at').limit(300);
      var list = r.data || []; if (list.length === st.seen && st.seen) return; var prevN = st.seen; st.seen = list.length;
      if (prevN && list.length > prevN && list[list.length - 1].from_business !== asBusiness) { var lm = list[list.length - 1]; host.dispatchEvent(new CustomEvent('ch:new', { bubbles: true, detail: { body: lm.body || ((lm.photos || []).length ? 'Sent a photo' : lm.offer ? 'Sent an offer' : 'New message'), chat: chat.id } })); }
      $('.ch-list').innerHTML = list.length ? list.map(function (m) {
        var mine = m.from_business === asBusiness;
        return '<div class="ch-m ' + (mine ? 'me' : 'them') + (m.offer ? ' has-of' : '') + (m.card ? ' has-card' : '') + '">' + (m.offer ? offerCard(m, asBusiness) : '') + (m.card ? cardHtml(m, asBusiness) : '') + (m.price != null ? '<div class="ch-pr">Price: ' + money(m.price) + (m.price_note ? ' · ' + esc(m.price_note) : '') + '<small>Set by the business. Ask for a written quote.</small></div>' : '') + (m.body ? '<div>' + esc(m.body).replace(/\n/g, '<br>') + '</div>' : '') +
          ((m.photos || []).length ? '<div class="rv-pics">' + m.photos.map(function (p) { return '<a href="' + photoUrl(p) + '" target="_blank" rel="noopener"><img src="' + photoUrl(p) + '" alt="Photo" loading="lazy"></a>'; }).join('') + '</div>' : '') + '<small>' + (who && m.from_business ? '<b class="ch-who">' + esc(who(m.sender)) + '</b> · ' : '') + when(m.created_at) + '</small></div>';
      }).join('') : '<p class="rv-fine">No messages yet.</p>';
      var L = $('.ch-list'); L.scrollTop = L.scrollHeight;
      sb.from('biz_chats').update(asBusiness ? { biz_seen_at: new Date().toISOString() } : { driver_seen_at: new Date().toISOString() }).eq('id', chat.id).then(function () {});
    }
    host.addEventListener('click', async function (e) {
      var rs = e.target.closest('[data-rstop]'), rp = e.target.closest('[data-rp]'), mm = $('#chM');
      if (rs) {
        if (!confirm('Stop service reminders from this business? You can still message them.')) return;
        var z = await sb.rpc('remind_stop', { b: rs.getAttribute('data-rstop') });
        mm.className = z.error ? 'bz-msg bad' : 'bz-msg good'; mm.textContent = z.error ? 'That didn’t work. Please try again.' : 'Done. No more reminders from this business.'; if (!z.error) rs.remove(); return;
      }
      if (rp) {
        var box = rp.closest('[data-rpt]'), picks = rp.getAttribute('data-rp') === 'yes' ? [].map.call(box.querySelectorAll('[data-pi]:checked'), function (x) { return +x.getAttribute('data-pi'); }) : [];
        if (rp.getAttribute('data-rp') === 'yes' && !picks.length) { mm.className = 'bz-msg bad'; mm.textContent = 'Tick “Fix this” on what you want fixed, or tap Not now.'; return; }
        rp.disabled = true;
        var z2 = await sb.rpc('biz_report_answer', { m: box.getAttribute('data-rpt'), picks: picks });
        if (z2.error) { rp.disabled = false; mm.className = 'bz-msg bad'; mm.textContent = /already/.test(z2.error.message) ? 'You already answered this report.' : 'That didn’t go through. Please try again.'; return; }
        mm.className = 'bz-msg good'; mm.textContent = picks.length ? 'Done. The shop knows what to fix. You pay at the shop.' : 'Done. We told the shop “not now”.'; st.seen = 0; load(); return;
      }
      var a = e.target.closest('[data-ofa]'); if (!a) return;
      var id = a.getAttribute('data-of'), v = a.getAttribute('data-ofa'), m = $('#chM');
      if (v === 'ask') { var t = $('#chT'); if (t) { t.value = 'About your offer: '; t.focus(); } return; }
      if (v === 'accept' && !confirm('Accept this offer? The shop gets a message. You pay at the shop, not here.')) return;
      a.disabled = true;
      var x = await sb.rpc('biz_offer_answer', { m: id, answer: v });
      if (x.error) { a.disabled = false; m.className = 'bz-msg bad'; m.textContent = /ended/.test(x.error.message) ? 'This offer has ended. Ask the shop for a new one.' : /already/.test(x.error.message) ? 'You already answered this offer.' : 'That didn’t go through. Please try again.'; return; }
      m.className = 'bz-msg good'; m.textContent = v === 'accept' ? 'Done. The shop knows you accepted. You pay at the shop.' : 'Done. We told the shop “no thanks”.'; st.seen = 0; load();
    });
    if ($('#chStop')) $('#chStop').onclick = async function () {
      if (!confirm('Stop messages from this business? They won’t be able to write to you. You can still write to them.')) return;
      var x = await sb.from('biz_chats').update({ driver_stop: true }).eq('id', chat.id);
      if (x.error) { $('#chM').className = 'bz-msg bad'; $('#chM').textContent = 'That didn’t save. Please try again.'; return; }
      chat.driver_stop = true; this.closest('.ch-stop').textContent = 'Done. This business can’t write to you anymore. Writing to them turns messages back on.';
    };
    if ($('#chRep')) $('#chRep').onclick = async function () {
      var why = prompt('What’s wrong? (spam, pushy selling, rude, something else)'); if (!why) return;
      await sb.from('feedback').insert({ mood: 'confused', message: ('[Chat report] chat=' + chat.id + ' | ' + why).slice(0, 1000), screen: 'messages' });
      $('#chM').className = 'bz-msg good'; $('#chM').textContent = 'Thanks. A person on our team will look at it. You can also stop messages from this business.';
    };
    // Quick replies (picture 430 idea 3, FREE): tap a saved answer to put it in the box; save what you wrote for next time.
    var QR_START = ['Thanks for reaching out! We’ll get back to you shortly.', 'We’re open today. Bring it in, no appointment needed.', 'The price depends on your car. Can you share the year, make and model (or the VIN)?', 'Your car is ready for pickup.', 'Can you send a photo of the problem?'];
    if ($('#chQr')) {
      var qrList = [];
      var qrDraw = function () {
        var L = $('#chQrL'), mine = qrList.length;
        L.innerHTML = (mine ? qrList.map(function (r) { return '<span class="qr-it"><button type="button" class="bz-chip" data-qr="' + esc(r.body) + '">' + esc(r.body.length > 60 ? r.body.slice(0, 58) + '…' : r.body) + '</button><button type="button" class="qr-x" data-qrx="' + r.id + '" aria-label="Delete this quick reply">✕</button></span>'; }).join('')
            : '<p class="rv-fine" style="margin:0 0 6px">Ideas to start. Tap one, change it, send. Save your own below.</p>' + QR_START.map(function (t) { return '<button type="button" class="bz-chip" data-qr="' + esc(t) + '">' + esc(t.length > 60 ? t.slice(0, 58) + '…' : t) + '</button>'; }).join('')) +
          '<div class="qr-acts"><button type="button" class="linkish" id="chQrSave">＋ Save what I wrote as a quick reply</button></div>';
      };
      var qrLoad = async function () { var r = await sb.from('business_replies').select('id, body').eq('business_id', opts.bizId).order('created_at'); qrList = r.data || []; qrDraw(); };
      $('#chQr').onclick = function () { var L = $('#chQrL'); L.hidden = !L.hidden; this.setAttribute('aria-expanded', String(!L.hidden)); this.textContent = L.hidden ? 'Quick replies ⌄' : 'Quick replies ⌃'; if (!L.hidden) qrLoad(); };
      $('#chQrL').onclick = async function (e) {
        var t = e.target.closest('[data-qr]'), x = e.target.closest('[data-qrx]'), m = $('#chM');
        if (t) { var ta = $('#chT'); ta.value = t.getAttribute('data-qr'); ta.focus(); return; }
        if (x) { await sb.from('business_replies').delete().eq('id', x.getAttribute('data-qrx')); qrLoad(); return; }
        if (e.target.id === 'chQrSave') {
          var v = $('#chT').value.trim(); m.className = 'bz-msg bad';
          if (v.length < 2) { m.textContent = 'Write the answer in the box first, then save it.'; return; }
          var y = await sb.from('business_replies').insert({ business_id: opts.bizId, body: v.slice(0, 500) });
          if (y.error) { m.textContent = qrList.length >= 20 ? 'You have 20 quick replies. Delete one first.' : 'That didn’t save. Please try again.'; return; }
          m.className = 'bz-msg good'; m.textContent = 'Saved as a quick reply.'; qrLoad();
        }
      };
    }
    // Photo check report builder (picture 428 idea 2, Pro): items with Fix now / Soon / Good, a photo, a note and a price.
    if ($('#chRp')) $('#chRp').onclick = function () {
      var b = $('.rp-build');
      if (!opts.pro) { $('#chM').className = 'bz-msg bad'; $('#chM').innerHTML = 'Photo check reports come with Pro. ' + (opts.goPlan ? '<button type="button" class="linkish" id="chRpPro">See Pro</button>' : ''); var gp = $('#chRpPro'); if (gp) gp.onclick = opts.goPlan; return; }
      if (!b.hidden) { b.hidden = true; b.innerHTML = ''; return; }
      b.hidden = false;
      var rows = [{ t: '', s: 'now', p: '', note: '', photo: null }];
      var draw = function () {
        b.innerHTML = '<div class="rp-hd"><b>Photo check report</b><small>Show the driver what you found. They tick what to fix.</small></div>' +
          '<label class="bz-f"><span>Car</span><input id="rpCar" maxlength="80" value="' + esc(chat.car || '') + '" placeholder="2017 Toyota Corolla"></label>' +
          rows.map(function (r, i) { return '<div class="rp-row" data-ri="' + i + '"><div class="rp-ph">' + (r.photo ? '<img src="' + photoUrl(r.photo) + '" alt="">' : '') + '<label class="bz-btn soft bz-small">' + (r.photo ? 'Change' : '＋ Photo') + '<input type="file" accept="image/*" data-rph hidden></label></div>' +
            '<div class="rp-f"><input data-rk="t" maxlength="80" placeholder="What you checked (e.g. Front brake pads)" value="' + esc(r.t) + '" aria-label="Item ' + (i + 1) + '">' +
            '<div class="rp-s" role="group" aria-label="How it looks">' + ['now', 'soon', 'good'].map(function (k) { return '<button type="button" data-rs="' + k + '" class="' + (r.s === k ? 'on ' + RPT[k][1] : '') + '" aria-pressed="' + (r.s === k) + '">' + RPT[k][0] + '</button>'; }).join('') + '</div>' +
            '<input data-rk="note" maxlength="160" placeholder="Note (e.g. 2 mm left)" value="' + esc(r.note) + '" aria-label="Note for item ' + (i + 1) + '">' +
            (r.s !== 'good' ? '<label class="rp-p">$<input data-rk="p" inputmode="decimal" placeholder="Price to fix" value="' + esc(r.p) + '" aria-label="Price for item ' + (i + 1) + '"></label>' : '') + '</div>' +
            (rows.length > 1 ? '<button type="button" class="linkish" data-rrm aria-label="Remove item ' + (i + 1) + '">Remove</button>' : '') + '</div>'; }).join('') +
          '<div class="bz-row">' + (rows.length < 12 ? '<button type="button" class="bz-btn soft bz-small" id="rpAdd">＋ Another item</button>' : '') + '<button type="button" class="bz-btn" id="rpGo">Send report</button></div>';
      };
      draw();
      b.oninput = function (e) { var k = e.target.getAttribute('data-rk'), row = e.target.closest('[data-ri]'); if (k && row) rows[+row.getAttribute('data-ri')][k] = e.target.value; };
      b.onchange = async function (e) {
        if (!e.target.hasAttribute('data-rph')) return;
        var f = e.target.files && e.target.files[0], i = +e.target.closest('[data-ri]').getAttribute('data-ri'); if (!f) return;
        var me = (await sb.auth.getUser()).data.user; if (!me) return;
        $('#chM').className = 'bz-msg'; $('#chM').textContent = 'Uploading…';
        try { rows[i].photo = await upload(me.id, f, 1400); $('#chM').textContent = ''; draw(); } catch (err) { $('#chM').className = 'bz-msg bad'; $('#chM').textContent = 'That photo didn’t upload.'; }
      };
      b.onclick = async function (e) {
        var row = e.target.closest('[data-ri]'), sBtn = e.target.closest('[data-rs]');
        if (sBtn && row) { rows[+row.getAttribute('data-ri')].s = sBtn.getAttribute('data-rs'); draw(); return; }
        if (e.target.closest('[data-rrm]') && row) { rows.splice(+row.getAttribute('data-ri'), 1); draw(); return; }
        if (e.target.id === 'rpAdd') { rows.push({ t: '', s: 'soon', p: '', note: '', photo: null }); draw(); var ins = b.querySelectorAll('[data-rk="t"]'); ins[ins.length - 1].focus(); return; }
        if (e.target.id !== 'rpGo') return;
        var items = rows.filter(function (r) { return r.t.trim(); }).map(function (r) { var p = parseFloat(String(r.p).replace(/[^0-9.]/g, '')); return { t: r.t.trim(), s: r.s, note: r.note.trim(), photo: r.photo, p: r.s === 'good' || !isFinite(p) ? null : p }; });
        if (!items.length) { $('#chM').className = 'bz-msg bad'; $('#chM').textContent = 'Write at least one thing you checked.'; return; }
        e.target.disabled = true;
        var x = await sb.from('biz_messages').insert({ chat_id: chat.id, body: 'Here’s your check report: ' + items.length + ' item' + (items.length === 1 ? '' : 's') + '.', card: { type: 'report', title: 'Check report', car: b.querySelector('#rpCar').value.trim(), items: items } });
        e.target.disabled = false;
        if (x.error) { $('#chM').className = 'bz-msg bad'; $('#chM').textContent = /Pro/.test(x.error.message) ? 'Photo check reports come with Pro.' : /Now, Soon or Good|prices|item/.test(x.error.message) ? (x.error.message || '').replace(/^.*?:\s*/, '') : 'That didn’t send. Please try again.'; return; }
        b.hidden = true; b.innerHTML = ''; $('#chM').className = 'bz-msg good'; $('#chM').textContent = 'Report sent. The driver gets an email and can tick what to fix.'; st.seen = 0; load();
      };
    };
    if ($('#chOf')) $('#chOf').onclick = function () {
      var b = $('.of-build'); if (!b.hidden) { b.hidden = true; b.innerHTML = ''; return; }
      b.hidden = false; offerBuilder(b, async function (offer) {
        var x = await sb.from('biz_messages').insert({ chat_id: chat.id, body: $('#chT').value.trim() || null, offer: offer });
        if (x.error) return /stopped/.test(x.error.message) ? 'This driver stopped messages from your business.' : /60 days/.test(x.error.message) ? 'Good until must be within the next 60 days.' : 'That didn’t send. Check the prices and try again.';
        $('#chT').value = ''; b.hidden = true; b.innerHTML = ''; st.seen = 0; load();
        var cm = $('#chM'); if (cm) { cm.className = 'bz-msg'; cm.innerHTML = ''; cm.onclick = null; }
        if (opts.prOk && opts.bizId) prFromOffer(offer); return null;
      });
    };
    // Save a quote as your price range (picture 434 idea 5): after an offer, one tap widens that service's range.
    async function prFromOffer(offer) {
      var total = (offer.lines || []).reduce(function (a, l) { return a + (+l.p || 0); }, 0); if (!(total > 0)) return;
      var sv = (await sb.from('business_services').select('name').eq('business_id', opts.bizId).order('sort')).data || [];
      var t = String(offer.title || '').toLowerCase(), svc = sv.filter(function (x) { var n = x.name.toLowerCase(); return n && (t.indexOf(n) >= 0 || n.indexOf(t) >= 0); })[0];
      if (!svc) return;
      var cw = String(chat.car || '').trim().split(/\s+/), carObj = /^\d{4}$/.test(cw[0] || '') ? { make: cw[1], model: cw.slice(2).join(' ') } : null;
      var cur0 = (await sb.from('business_price_ranges').select('*').eq('business_id', opts.bizId).eq('service', svc.name).maybeSingle()).data;
      var pick = sizeOf(carObj) || 'car', m = $('#chM');
      var draw = function () {
        var lo = cur0 && cur0[pick + '_lo'] != null ? +cur0[pick + '_lo'] : null, hi = cur0 && cur0[pick + '_hi'] != null ? +cur0[pick + '_hi'] : null;
        var nlo = lo == null ? total : Math.min(lo, total), nhi = hi == null ? total : Math.max(hi, total), same = lo != null && nlo === lo && nhi === hi;
        m.className = 'bz-msg pr-ask'; m.innerHTML = '<b>Add this price to your page?</b><span>' + esc(svc.name) + ' · ' + money(total) + (lo == null ? ' · no range yet' : ' · now ' + prText(lo, hi)) + '</span>' +
          '<div class="bz-chips" role="group" aria-label="Car size">' + PR_SIZES.map(function (z) { return '<button type="button" data-prz="' + z[0] + '" class="' + (z[0] === pick ? 'on' : '') + '" aria-pressed="' + (z[0] === pick) + '">' + esc(z[1]) + '</button>'; }).join('') + '</div>' +
          (same ? '<span>Already inside your range. Nothing to change.</span><button type="button" class="linkish" data-pra2="no">OK</button>' : '<div class="bz-row"><button type="button" class="bz-btn bz-small" data-pra2="yes">Yes, make it ' + prText(nlo, nhi) + '</button><button type="button" class="linkish" data-pra2="no">No thanks</button></div>') +
          '<small>Your page shows it as “Estimate from this shop”.</small>';
        m.onclick = async function (e) {
          var z = e.target.closest('[data-prz]'); if (z) { pick = z.getAttribute('data-prz'); draw(); return; }
          var a = e.target.closest('[data-pra2]'); if (!a) return;
          if (a.getAttribute('data-pra2') === 'no') { m.className = 'bz-msg'; m.innerHTML = ''; m.onclick = null; return; }
          a.disabled = true; var row = {}; row[pick + '_lo'] = nlo; row[pick + '_hi'] = nhi; row.updated_at = new Date().toISOString();
          var x = cur0 ? await sb.from('business_price_ranges').update(row).eq('business_id', opts.bizId).eq('service', svc.name) : await sb.from('business_price_ranges').insert(Object.assign({ business_id: opts.bizId, service: svc.name }, row));
          m.onclick = null; m.className = x.error ? 'bz-msg bad' : 'bz-msg good'; m.textContent = x.error ? 'That didn’t save. You can set prices in My page › Price ranges.' : 'Saved. ' + svc.name + ' now shows ' + prText(nlo, nhi) + ' for ' + PR_SIZES.filter(function (zz) { return zz[0] === pick; })[0][1] + ' on your page.';
        };
      };
      draw();
    }
    function drawPics() { var b = $('.ch-pics'); if (b) b.innerHTML = st.photos.map(function (p, i) { return '<span class="p"><img src="' + photoUrl(p) + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Remove">✕</button></span>'; }).join(''); }
    load();
    st.timer = setInterval(function () { if (!document.body.contains(host.querySelector('.ch'))) { clearInterval(st.timer); return; } if (!document.hidden) load(); }, 12000);
    if (!$('#chGo')) return;
    host.querySelector('.ch-pics').onclick = function (e) { var i = e.target.getAttribute('data-rm'); if (i != null) { st.photos.splice(+i, 1); drawPics(); } };
    $('#chF').onchange = async function (e) {
      var f = e.target.files && e.target.files[0]; if (!f || st.photos.length >= 3) return;
      var me = (await sb.auth.getUser()).data.user; if (!me) return;
      $('#chM').className = 'bz-msg'; $('#chM').textContent = 'Uploading…';
      try { st.photos.push(await upload(me.id, f, 1400)); drawPics(); $('#chM').textContent = ''; } catch (err) { $('#chM').className = 'bz-msg bad'; $('#chM').textContent = 'That photo didn’t upload.'; }
      e.target.value = '';
    };
    $('#chGo').onclick = async function () {
      var body = $('#chT').value.trim(), pr = $('#chP') ? $('#chP').value.replace(/[^\d.]/g, '') : '', m = $('#chM');
      if (!body && !pr && !st.photos.length) return;
      var row = { chat_id: chat.id, body: body || null, photos: st.photos };
      if (pr) { row.price = Number(pr); row.price_note = $('#chPN').value.trim() || null; }
      $('#chGo').disabled = true;
      var x = await sb.from('biz_messages').insert(row); $('#chGo').disabled = false;
      if (x.error) { m.className = 'bz-msg bad'; m.textContent = /lot of messages/.test(x.error.message) ? 'You’re sending a lot of messages. Please wait a few minutes.' : /isn.t taking/.test(x.error.message) ? 'This business isn’t taking messages from you.' : 'That didn’t send. Please try again.'; return; }
      $('#chT').value = ''; if ($('#chP')) { $('#chP').value = ''; $('#chPN').value = ''; } st.photos = []; drawPics(); m.textContent = ''; st.seen = 0; load();
      host.dispatchEvent(new CustomEvent('ch:sent', { bubbles: true }));
    };
  }
  // A driver starts a chat or a quote request with one business.
  function startChat(host, b, kind, onOpen, pre) {
    if (kind === 'buyer' && pre && pre.carId) return startBuyer(host, b, onOpen, pre);
    var st = { photos: [] }, q = kind === 'quote';
    host.innerHTML = '<div class="rv-form"><h3>' + (q ? 'Get a quote from ' : 'Message ') + esc(b.name) + '</h3><p class="rv-fine">' + (q ? 'Tell them about your car and the problem. They answer with a price here.' : 'They answer right here. Only your first name shows.') + '</p>' +
      (q ? '<div class="bz-two"><label class="bz-f"><span>Your car</span><input id="sCar" maxlength="80" placeholder="2016 Toyota Corolla"></label><label class="bz-f"><span>Miles (optional)</span><input id="sMi" inputmode="numeric" placeholder="84,000"></label></div>' : '') +
      '<label class="bz-f"><span>' + (q ? 'What’s going on?' : 'Your message') + '</span><textarea id="sB" maxlength="1000" placeholder="' + (q ? 'Tire light is on, air looks fine (35 PSI). Light stays steady.' : 'Hi! Are you open Saturday?') + '"></textarea><small>' + (q ? 'Used Carvessa’s car help? Paste your “What do I tell the mechanic?” note here.' : 'Don’t share card numbers or passwords.') + '</small></label>' +
      (q ? '<div class="bz-f"><span>Photos (optional, up to 3)</span><div class="bz-pics" id="sP"></div></div>' : '') +
      '<div class="bz-row"><button type="button" class="bz-btn" id="sGo">' + (q ? 'Send quote request' : 'Send') + '</button><button type="button" class="bz-btn soft" id="sX">Cancel</button></div><div class="bz-msg" id="sM" role="status"></div></div>';
    var $ = function (s) { return host.querySelector(s); };
    if (pre) { if (pre.car && $('#sCar')) $('#sCar').value = pre.car; if (pre.body) { $('#sB').value = pre.body; setTimeout(function () { var t = $('#sB'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 50); } }
    function drawP() { if ($('#sP')) $('#sP').innerHTML = st.photos.map(function (p, i) { return '<div class="p"><img src="' + photoUrl(p) + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Remove">✕</button></div>'; }).join('') + (st.photos.length < 3 ? '<label aria-label="Add a photo">+<input type="file" accept="image/*" id="sF" hidden></label>' : ''); }
    drawP();
    if ($('#sP')) $('#sP').onclick = function (e) { var i = e.target.getAttribute('data-rm'); if (i != null) { st.photos.splice(+i, 1); drawP(); } };
    host.addEventListener('change', async function (e) {
      if (e.target.id !== 'sF') return; var f = e.target.files && e.target.files[0]; if (!f) return;
      var me = (await sb.auth.getUser()).data.user; if (!me) return;
      try { st.photos.push(await upload(me.id, f, 1400)); drawP(); } catch (err) { $('#sM').className = 'bz-msg bad'; $('#sM').textContent = 'That photo didn’t upload.'; }
    });
    $('#sX').onclick = function () { host.innerHTML = ''; };
    $('#sGo').onclick = async function () {
      var body = $('#sB').value.trim(), m = $('#sM'); m.className = 'bz-msg bad';
      if (q && !$('#sCar').value.trim()) { m.textContent = 'Please type your car (year, make, model).'; return; }
      if (body.length < 2) { m.textContent = q ? 'Please tell them what’s going on.' : 'Please type your message.'; return; }
      $('#sGo').disabled = true; m.className = 'bz-msg'; m.textContent = 'Sending…';
      var c = await sb.from('biz_chats').insert({ business_id: b.id, kind: kind, car: q ? $('#sCar').value.trim() : null, miles: q && $('#sMi').value ? parseInt($('#sMi').value.replace(/\D/g, ''), 10) || null : null, topic: q ? body.slice(0, 120) : null }).select('*').single();
      if (c.error) { $('#sGo').disabled = false; m.className = 'bz-msg bad'; m.textContent = /own business/.test(c.error.message) ? 'You can’t message your own business.' : /Too many/.test(c.error.message) ? 'Too many new chats today. Please try again tomorrow.' : /isn.t taking/.test(c.error.message) ? 'This business isn’t taking messages yet.' : 'That didn’t send. Please try again.'; return; }
      var x = await sb.from('biz_messages').insert({ chat_id: c.data.id, body: body, photos: st.photos });
      if (x.error) { $('#sGo').disabled = false; m.className = 'bz-msg bad'; m.textContent = 'That didn’t send. Please try again.'; return; }
      onOpen(c.data); host.dispatchEvent(new CustomEvent('ch:sent', { bubbles: true }));
    };
  }

  // Picture 411 (3): ask a partner dealer about one car. A 'buyer' chat; the dealer is told right away (biz-notify).
  function startBuyer(host, b, onOpen, pre) {
    var WANTS = ['Out-the-door price in writing', 'Is it still there?', 'Test drive', 'I have a trade-in'], picked = ['Out-the-door price in writing'];
    host.innerHTML = '<div class="rv-form"><h3>Ask ' + esc(b.name) + '</h3><p class="rv-fine">About the ' + esc(pre.car || 'car') + '. They answer right here, and only see your first name until you share more.</p>' +
      '<div class="bz-f"><span>What do you want? (pick any)</span><div class="bz-chips" id="sW">' + WANTS.map(function (w) { return '<button type="button" data-w="' + esc(w) + '" class="' + (picked.indexOf(w) >= 0 ? 'on' : '') + '">' + esc(w) + '</button>'; }).join('') + '</div></div>' +
      '<label class="bz-f"><span>Your message</span><textarea id="sB" maxlength="1000"></textarea></label>' +
      '<div class="bz-row"><button type="button" class="bz-btn" id="sGo">Send to ' + esc(b.name) + '</button><button type="button" class="bz-btn soft" id="sX">Cancel</button></div><div class="bz-msg" id="sM" role="status"></div>' +
      '<p class="rv-fine">We send your message and this car to this dealer only. Never sold.</p></div>';
    var $ = function (s2) { return host.querySelector(s2); };
    $('#sB').value = pre.body || '';
    $('#sW').onclick = function (e) { var w = e.target.closest('[data-w]'); if (!w) return; var v = w.getAttribute('data-w'), i = picked.indexOf(v); if (i >= 0) picked.splice(i, 1); else picked.push(v); w.classList.toggle('on', i < 0); };
    $('#sX').onclick = function () { host.innerHTML = ''; };
    $('#sGo').onclick = async function () {
      var body = $('#sB').value.trim(), m = $('#sM'); m.className = 'bz-msg bad';
      if (body.length < 2) { m.textContent = 'Please type your message.'; return; }
      $('#sGo').disabled = true; m.className = 'bz-msg'; m.textContent = 'Sending…';
      var c = await sb.from('biz_chats').insert({ business_id: b.id, kind: 'buyer', car_id: pre.carId, wants: picked.slice(0, 6), topic: picked.length ? picked.join(', ').slice(0, 120) : null }).select().single();
      if (c.error) { $('#sGo').disabled = false; m.className = 'bz-msg bad'; m.textContent = /own business/.test(c.error.message) ? 'You can’t message your own business.' : /Too many/.test(c.error.message) ? 'Too many new chats today. Please try again tomorrow.' : /isn.t for sale/.test(c.error.message) ? 'This car isn’t for sale any more.' : 'That didn’t send. Please try again.'; return; }
      var full = (picked.length ? 'I’d like: ' + picked.join(', ') + '.\n' : '') + body;
      var x = await sb.from('biz_messages').insert({ chat_id: c.data.id, body: full.slice(0, 1000), photos: [] });
      if (x.error) { $('#sGo').disabled = false; m.className = 'bz-msg bad'; m.textContent = 'That didn’t send. Please try again.'; return; }
      onOpen(c.data); host.dispatchEvent(new CustomEvent('ch:sent', { bubbles: true }));
    };
  }

  // ---------- Sign in / create account ----------
  function account(next, boxEl) {
    var box = boxEl || root.querySelector('#bzAcct');
    sb.auth.getSession().then(function (r) {
      var u = r.data.session && r.data.session.user;
      if (u) {
        if (mode === 'edit' || mode === 'inbox' || mode === 'ask' || mode === 'following' || mode === 'appts' || mode === 'shop' || mode === 'profile' || mode === 'settings' || mode === 'talk') { next(u); return; }
        box.innerHTML = '<div class="bz-sec">Signed in as <b>' + esc(u.email) + '</b>. <a href="#" id="aOut">Not you?</a></div><div class="bz-row"><button class="bz-btn" id="aGo">Continue</button></div>';
        box.querySelector('#aGo').onclick = function () { next(u); };
        box.querySelector('#aOut').onclick = function (e) { e.preventDefault(); sb.auth.signOut().then(function () { account(next, boxEl); }); };
        return;
      }
      // Picture 343 B: a page that needs an account also offers Google's one-tap sign-in card.
      (function () {
        var ask = function () { window.CarvessaOneTap.ask({ why: 'account', force: true }); };
        if (window.CarvessaOneTap) ask();
        else if (!document.getElementById('cvot')) { var s = document.createElement('script'); s.id = 'cvot'; s.src = '/assets/onetap.js'; s.onload = ask; document.head.appendChild(s); }
      })();
      var tab = mode === 'join' ? 'join' : 'login';
      // Google works where Supabase allows the return link (/business/, /shops/ and /messages/, added Nov 19).
      var googleOk = /^\/(business|shops|messages)\//.test(location.pathname);
      function google() {
        sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname + location.search } });
      }
      // Forgot password: a 6-digit code by email, then a new password (same as the app).
      function reset(email) {
        box.innerHTML = '<h3 style="margin:4px 0">Reset your password</h3><p class="lead" style="font-size:15px">We’ll email you a 6-digit code.</p>' +
          '<label class="bz-f"><span>Email</span><input id="rsE" type="email" autocomplete="email" inputmode="email" value="' + esc(email || '') + '"></label>' +
          '<div class="bz-row"><button class="bz-btn" id="rsGo">Send me a code</button><button type="button" class="bz-btn soft" id="rsBack">Back to log in</button></div><div class="bz-msg" id="rsM" role="status"></div>';
        box.querySelector('#rsBack').onclick = function () { tab = 'login'; draw(); };
        box.querySelector('#rsGo').onclick = async function () {
          var em = box.querySelector('#rsE').value.trim().toLowerCase(), m = box.querySelector('#rsM'); m.className = 'bz-msg bad';
          if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(em)) { m.textContent = 'Please type your email.'; return; }
          m.className = 'bz-msg'; m.textContent = 'Sending…';
          var r = await sb.auth.resetPasswordForEmail(em);
          if (r.error && /rate|seconds|limit/i.test(r.error.message)) { m.className = 'bz-msg bad'; m.textContent = 'Please wait a minute before asking for another code.'; return; }
          code(em);
        };
      }
      function code(em) {
        box.innerHTML = '<h3 style="margin:4px 0">Check your email</h3><p class="lead" style="font-size:15px">If <b>' + esc(em) + '</b> has a Carvessa account, we sent a 6-digit code. It can take a minute. Check spam too.</p>' +
          '<label class="bz-f"><span>6-digit code</span><input id="rsC" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="letter-spacing:6px;font-size:22px;font-weight:800"></label>' +
          '<label class="bz-f"><span>New password (8 or more characters)</span><input id="rsP" type="password" autocomplete="new-password"></label>' +
          '<label class="bz-ck" style="font-weight:600"><input type="checkbox" id="rsS"><span>Show password</span></label>' +
          '<div class="bz-row"><button class="bz-btn" id="rsOk">Save new password</button><button type="button" class="bz-btn soft" id="rsAgain">Send a new code</button></div><div class="bz-msg" id="rsM" role="status"></div>';
        box.querySelector('#rsS').onchange = function () { box.querySelector('#rsP').type = this.checked ? 'text' : 'password'; };
        box.querySelector('#rsAgain').onclick = function () { reset(em); };
        box.querySelector('#rsOk').onclick = async function () {
          var c = box.querySelector('#rsC').value.replace(/\D/g, ''), pw = box.querySelector('#rsP').value, m = box.querySelector('#rsM'); m.className = 'bz-msg bad';
          if (c.length !== 6) { m.textContent = 'Type the 6-digit code from the email.'; return; }
          if (pw.length < 8) { m.textContent = 'Your new password needs 8 or more characters.'; return; }
          m.className = 'bz-msg'; m.textContent = 'Checking…';
          var v = await sb.auth.verifyOtp({ email: em, token: c, type: 'recovery' });
          if (v.error) { m.className = 'bz-msg bad'; m.textContent = 'That code didn’t work or expired. Tap “Send a new code”.'; return; }
          var u2 = await sb.auth.updateUser({ password: pw });
          if (u2.error) { m.className = 'bz-msg bad'; m.textContent = /different|same/i.test(u2.error.message) ? 'Pick a password you haven’t used before.' : 'That didn’t save. Please try again.'; return; }
          m.className = 'bz-msg good'; m.textContent = 'Password changed. You’re logged in.';
          setTimeout(function () { next(v.data.user || u2.data.user); }, 700);
        };
      }
      function draw() {
        box.innerHTML = '<div class="bz-tabs"><button type="button" data-tab="join" class="' + (tab === 'join' ? 'on' : '') + '">Create account</button><button type="button" data-tab="login" class="' + (tab === 'login' ? 'on' : '') + '">Log in</button></div>' +
          '<p class="lead" style="font-size:15px">' + (tab === 'join' ? 'Your page belongs to this account. Use an email you check.' : 'Use the email and password of your Carvessa account.') + '</p>' +
          (googleOk ? '<button type="button" class="bz-google" id="aG"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.2-8.5 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><div class="bz-or"><span>or use your email (Gmail, Yahoo, Outlook, any email)</span></div>' : '') +
          '<label class="bz-f"><span>Email</span><input id="aEmail" type="email" autocomplete="email" inputmode="email"></label>' +
          '<label class="bz-f"><span>Password' + (tab === 'join' ? ' (8 or more characters)' : '') + '</span><input id="aPw" type="password" autocomplete="' + (tab === 'join' ? 'new-password' : 'current-password') + '"></label>' +
          '<div class="bz-row"><button class="bz-btn" id="aDo">' + (tab === 'join' ? 'Create account' : 'Log in') + '</button>' + (tab === 'login' ? '<button type="button" class="bz-link" id="aForgot">Forgot password?</button>' : '') + '</div><div class="bz-msg" id="aMsg" role="status"></div>';
        if (box.querySelector('#aG')) box.querySelector('#aG').onclick = google;
        if (box.querySelector('#aForgot')) box.querySelector('#aForgot').onclick = function () { reset(box.querySelector('#aEmail').value.trim()); };
        box.querySelector('.bz-tabs').onclick = function (e) { var t = e.target.getAttribute('data-tab'); if (t) { tab = t; draw(); } };
        box.querySelector('#aDo').onclick = async function () {
          var em = box.querySelector('#aEmail').value.trim().toLowerCase(), pw = box.querySelector('#aPw').value, m = box.querySelector('#aMsg');
          m.className = 'bz-msg bad';
          if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(em)) { m.textContent = 'Please type a real email.'; return; }
          if (pw.length < 8) { m.textContent = 'Your password needs 8 or more characters.'; return; }
          m.className = 'bz-msg'; m.textContent = tab === 'join' ? 'Creating your account…' : 'Logging in…';
          var r = tab === 'join' ? await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.origin + location.pathname + location.search } }) : await sb.auth.signInWithPassword({ email: em, password: pw });
          if (r.error) { m.className = 'bz-msg bad'; m.textContent = /registered|exists/i.test(r.error.message) ? 'That email already has an account. Tap Log in.' : /invalid/i.test(r.error.message) ? 'Email or password is wrong.' : 'That didn’t work. Please try again.'; return; }
          if (!r.data.session) { m.className = 'bz-msg good'; m.textContent = 'Almost done: we sent you an email. Tap the link in it, then come back to this page and log in.'; return; }
          next(r.data.session.user);
        };
      }
      draw();
    });
  }

  // ---------- Join: agree → account → page ----------
  if (mode === 'join') {
    var agreedAt = null;
    var steps = root.querySelectorAll('.bz-steps span'), panes = [root.querySelector('#bzP1'), root.querySelector('#bzP2'), root.querySelector('#bzP3'), root.querySelector('#bzP4')];
    // 'Links I sent' (Dec 22, 2026): remember the sample-link code (30 days, this browser) so a finished sign-up counts for Lisa's link.
    var sampleCode = function () { var r = q.get('r') || ''; try { if (/^[a-z0-9]{10}$/.test(r)) { localStorage.setItem('carvessa:samplecode', JSON.stringify({ r: r, at: Date.now() })); return r; } var x = JSON.parse(localStorage.getItem('carvessa:samplecode') || 'null'); return x && Date.now() - x.at < 30 * 864e5 ? x.r : ''; } catch (e) { return /^[a-z0-9]{10}$/.test(r) ? r : ''; } };
    sampleCode();
    // Picture 469 B (Dec 24, 2026, Loudjier: 'Build the saved site card with design picture and publish'): coming from the builder,
    // steps 1 and 2 show the site they just made (name, address, design + its picture) so sign-up never feels like starting over.
    // Everything comes from what the builder saved on this phone (carvessa:pagedraft:v1) and the link; nothing is sent anywhere.
    var savedCard = (function () {
      if (q.get('src') !== 'builder') return null;
      var dr = null; try { dr = JSON.parse(localStorage.getItem('carvessa:pagedraft:v1') || 'null'); } catch (e) { dr = null; }
      var nm = dr && dr.v && dr.v.fName ? String(dr.v.fName).slice(0, 80) : '';
      if (!nm) return null;
      var dz = DESIGNS.filter(function (d) { return d[0] === q.get('design'); })[0];
      var sl = (q.get('slug') || '').toLowerCase();
      if (!/^[a-z0-9-]{3,40}$/.test(sl)) sl = nm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
      var es = /[?&]lang=es\b/.test(location.search) || document.documentElement.lang === 'es';
      var ini = nm.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
      var el = document.createElement('div'); el.className = 'bz-saved';
      el.innerHTML = (dz ? '<img src="/assets/designs/' + dz[0] + '.jpg" alt="" width="64" height="64">' : '<span class="bz-sv-i" aria-hidden="true">' + esc(ini) + '</span>') +
        '<div class="bz-sv-t"><b>' + esc(nm) + '</b><span>' + (sl.length >= 3 ? 'carvessa.app/b/<wbr>' + esc(sl) : '') + (dz ? (sl.length >= 3 ? ' · ' : '') + esc(dz[1]) : '') + '</span>' +
        '<span class="bz-sv-ok">' + icon('check', 13) + '<span>Your site is saved on this phone.</span></span></div>' +
        '<a class="bz-sv-c" href="' + (es ? '/es/negocios/empezar/' : '/business/try/') + '">Change</a>';
      var st = root.querySelector('.bz-steps'); if (st) st.parentNode.insertBefore(el, st.nextSibling);
      return el;
    })();
    var show = function (n) { if (savedCard) savedCard.hidden = n > 1; panes.forEach(function (p, i) { p.hidden = i !== n; }); steps.forEach(function (s, i) { s.className = i === Math.min(n, 2) ? 'on' : ''; }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    // Planned pilot prices per kind + monthly limit (Dec 1, 2026, picture 322 demo). Estimates, nothing charged yet.
    var PRICES = {
      shop: { name: 'Repair or tire shop', price: '$5–$10', unit: 'per new customer who walks in', pays: ['A new customer walks in and shows their Carvessa code at the counter', 'The code proves they came from Carvessa, so you never pay for a guess'], other: 'Google or Yelp ads often cost $20–$50+ per new customer (estimate).' },
      dealer: { name: 'Car dealer', price: '$15–$25', unit: 'per ready buyer', pays: ['A driver who knows their budget asks you about a car', 'Only ready buyers count, not people just looking'], other: 'Other car sites: about $38–$225 per lead (estimate).' },
      lender: { name: 'Credit union or lender', price: '$50–$100', unit: 'per funded loan', pays: ['A driver applies on your own website and the loan is funded', 'We never collect loan applications ourselves'], other: 'Affiliate programs: about $150–$300 per funded loan (estimate).', legal: true },
      insurance: { name: 'Insurance', price: '$5–$10', unit: 'per quote request', pays: ['A driver asks you for a quote', 'Only real requests count'], other: 'Quote sites: about $10–$15 per lead (estimate).', legal: true }
    };
    var GROUP = { repair: 'shop', tires: 'shop', body: 'shop', tow: 'shop', detail: 'shop', other: 'shop', dealer: 'dealer', credit_union: 'lender', insurance: 'insurance' };
    var GROUP_KIND = { shop: 'repair', dealer: 'dealer', lender: 'credit_union', insurance: 'insurance' };
    var qk = q.get('kind'), jk = GROUP[qk] || (PRICES[qk] ? qk : 'shop'), cap = 100, capOther = false;
    var drawPrice = function () {
      var k = PRICES[jk];
      root.querySelector('#jKind').innerHTML = Object.keys(PRICES).map(function (x) { return '<button type="button" data-k="' + x + '" aria-pressed="' + (x === jk) + '">' + esc(PRICES[x].name) + '</button>'; }).join('');
      root.querySelector('#jPrice').innerHTML = '<h3>Your price</h3><div class="big">' + esc(k.price) + '<small>' + esc(k.unit) + '</small></div>' +
        '<ul>' + k.pays.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<p class="bz-fine">Pilot price, planned. We agree on the exact amount with you before you pay anything.' + (k.legal ? ' We start charging lenders and insurance only after a lawyer checks the Georgia rules.' : '') + '</p>' +
        '<p class="bz-fine"><b>' + esc(k.other) + '</b></p>';
      var std = [50, 100, 200, 0].indexOf(cap) >= 0 && !capOther;
      root.querySelector('#jCap').innerHTML = [[50, '$50'], [100, '$100'], [200, '$200'], [0, 'No limit']].map(function (c) { return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (std && c[0] === cap) + '">' + c[1] + '</button>'; }).join('') +
        '<button type="button" data-c="other" aria-pressed="' + !std + '">Other amount</button>' +
        (!std ? '<label class="bz-f j-capo"><span>Your monthly limit ($10 to $10,000)</span><input id="jCapIn" inputmode="numeric" maxlength="6" value="' + (cap || '') + '" placeholder="75"></label>' : '');
      var ci = root.querySelector('#jCapIn'); if (ci) ci.oninput = function () { var v = Math.round(+this.value.replace(/[^\d]/g, '')); if (v >= 10 && v <= 10000) { cap = v; root.querySelector('#jCapNote').textContent = 'You never pay more than $' + cap + ' a month. When you reach it, your card still shows, just without the Sponsored spot, until next month. Pause any time in Business HQ.'; } else root.querySelector('#jCapNote').textContent = 'Type a whole amount from $10 to $10,000.'; };
      root.querySelector('#jCapNote').textContent = (cap ? 'You never pay more than $' + cap + ' a month. When you reach it, your card still shows, just without the Sponsored spot, until next month.' : 'No limit: your Sponsored spot stays on all month.') + ' Pause any time in Business HQ.';
    };
    root.querySelector('#jKind').onclick = function (e) { var b = e.target.closest('button'); if (b) { jk = b.dataset.k; drawPrice(); } };
    root.querySelector('#jCap').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.c === 'other') { capOther = true; if ([50, 100, 200, 0].indexOf(cap) >= 0) cap = 75; drawPrice(); var i2 = root.querySelector('#jCapIn'); if (i2) { i2.focus(); i2.select(); } return; } capOther = false; cap = +b.dataset.c; drawPrice(); };
    drawPrice();
    var c1 = root.querySelector('#ck1'), c2 = root.querySelector('#ck2'), go1 = root.querySelector('#go1');
    var upd = function () { go1.disabled = !(c1.checked && c2.checked); };
    c1.onchange = upd; c2.onchange = upd; upd();
    go1.onclick = function () {
      agreedAt = new Date().toISOString(); show(1);
      account(async function () {
        show(2);
        // From the page builder (picture 326): upload its photos and put them in the sign-up draft first.
        var more = null; try { more = JSON.parse(localStorage.getItem('carvessa:pagedraft:more') || 'null'); } catch (err) { more = null; }
        if (more && (more.photos || []).length) {
          var fh0 = root.querySelector('#bzForm'); if (fh0) fh0.innerHTML = '<p class="lead">Adding your photos…</p>';
          try {
            var me0 = (await sb.auth.getUser()).data.user, paths = [];
            for (var pi = 0; pi < Math.min(6, more.photos.length); pi++) { var bl = await (await fetch(more.photos[pi])).blob(); paths.push(await upload(me0.id, new File([bl], 'photo.jpg', { type: 'image/jpeg' }), 1400)); }
            var dr0 = JSON.parse(localStorage.getItem('carvessa:pagedraft:v1') || 'null'); if (dr0) { dr0.photos = paths; localStorage.setItem('carvessa:pagedraft:v1', JSON.stringify(dr0)); }
            more.photos = []; localStorage.setItem('carvessa:pagedraft:more', JSON.stringify(more));
          } catch (err) { /* photos are a bonus: they can add them in the form */ }
        }
        // From the Carvessa for Business builder (picture 424): their logo goes into the sign-up draft too.
        if (more && more.logo && /^data:image\//.test(more.logo)) {
          try {
            var me1 = (await sb.auth.getUser()).data.user, lb = await (await fetch(more.logo)).blob(), lp = await upload(me1.id, new File([lb], 'logo.png', { type: 'image/png' }), 600);
            var dr1 = JSON.parse(localStorage.getItem('carvessa:pagedraft:v1') || 'null'); if (dr1) { dr1.logo = lp; localStorage.setItem('carvessa:pagedraft:v1', JSON.stringify(dr1)); }
            more.logo = null; localStorage.setItem('carvessa:pagedraft:more', JSON.stringify(more));
          } catch (err) { /* the logo is a bonus: they can add it in the form */ }
        }
        var pk = GROUP[qk] === jk ? qk : GROUP_KIND[jk], pre = { name: (q.get('name') || '').slice(0, 80), offer: (q.get('offer') || '').slice(0, 120), kind: KINDS.some(function (k) { return k[0] === pk; }) ? pk : undefined };
        if (more && more.extra && more.extra.kind_text) pre.extra = { kind_text: more.extra.kind_text, kind_icon: more.extra.kind_icon };
        form(pre, [], async function (row, svcs) {
          row.agreed_at = agreedAt; row.terms_version = C.terms; row.source = (q.get('src') || 'website').slice(0, 60);
          row.hq_look = 'racing'; row.monthly_cap = cap;
          if (more && more.extra && Object.keys(more.extra).length) row.extra = Object.assign({}, more.extra, row.extra || {});
          var bc = q.get('color') || ''; if (/^#[0-9A-Fa-f]{6}$/.test(bc)) row.brand_color = bc; // card color picked in the /partners preview (picture 316)
          // Picked in the builder (picture 424). Only free designs start the page; Pro ones wait for Pro.
          var qd = q.get('design') || ''; if (DESIGNS.some(function (d) { return d[0] === qd && d[3] && d[4] && designFits(d, row.kind); })) row.site_design = qd;
          var qt = q.get('theme') || ''; if (/^(bold|clean|night)$/.test(qt)) row.page_theme = qt;
          var qs = (q.get('slug') || '').toLowerCase(); if (/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(qs) && qs.indexOf('--') < 0) row.slug = qs; // their own shorter address (migration 073 checks it again)
          var r = await sb.from('businesses').insert(row).select('id, slug').single(); if (r.error) throw r.error;
          await saveServices(r.data.id, svcs);
          root.querySelector('#bzDoneLink').href = '/shops/?b=' + encodeURIComponent(r.data.slug);
          if (q.get('trial') === '1') { var dh = root.querySelector('#bzDoneHq'); if (dh) { dh.href = '/business/edit/?trial=1'; dh.textContent = 'Start my free Pro week →'; dh.className = 'bz-btn'; } } // from the Pro card on /business/
          try { localStorage.removeItem('carvessa:pagedraft:more'); localStorage.removeItem('carvessa:trypage:v1'); } catch (err) { /* fine */ }
          var sc = sampleCode(); if (sc) { sb.rpc('sample_link_hit', { p_r: sc, p_what: 'signup' }).then(function () {}, function () {}); try { localStorage.removeItem('carvessa:samplecode'); } catch (err) { /* fine */ } }
          show(3);
        });
      });
    };
    return;
  }

  // ---------- Business HQ: the owner's private dashboard ----------
  if (mode === 'edit') {
    var STATUS = { pending: 'Waiting for our check', live: 'Live', hidden: 'Hidden', rejected: 'Not approved', blocked: 'Blocked' };
    // Team logins (picture 426): Front desk answers customers; Manager also runs the page; only the owner sees the plan and the team.
    var HIDE = { front: ['page', 'cars', 'posts', 'report', 'plan', 'team', 'locations'], manager: ['plan', 'team', 'locations'] };
    var HIDE_LOC = ['team', 'plan', 'posts'];
    var allowed = function (b, t) { if (b && b.group_id && HIDE_LOC.indexOf(t) >= 0) return false; return !b || !HIDE[b.role] || HIDE[b.role].indexOf(t) < 0; };
    var navFor = function (b) { var out = []; NAV.forEach(function (n) { out.push(n); if (n[0] === 'page' && b && b.kind === 'dealer') out.push(['cars', 'Your cars', 'car']); }); return out.filter(function (n) { return allowed(b, n[0]) && (n[0] !== 'today' || (b && WAIT_KINDS.indexOf(b.kind) >= 0)); }); };
    var ROLE_NAME = { owner: 'Owner', manager: 'Manager', front: 'Front desk' };
    var NAV = [['overview', 'Home', 'home'], ['today', 'Today', 'bell'], ['messages', 'Messages', 'msg'], ['requests', 'Requests', 'inbox'], ['customers', 'Customers', 'users'], ['reviews', 'Reviews', 'star'], ['appointments', 'Appointments', 'cal'], ['page', 'My page', 'wrench'], ['posts', 'Deals and posts', 'tag'], ['sales', 'Sales', 'cash'], ['money', 'Money', 'cash'], ['report', 'Monthly report', 'eye'], ['locations', 'Locations', 'pin'], ['team', 'Your team', 'users'], ['plan', 'Your plan', 'star'], ['account', 'Settings', 'gear']];
    var pageName = function (p) { return p.name + (p.loc_name ? ' · ' + p.loc_name : ''); };
    account(async function (u) {
      root.querySelector('#bzAcct').hidden = true;
      var joinId = q.get('join'), joinMsg = '';
      if (joinId && /^[0-9a-f-]{36}$/i.test(joinId)) {
        var ji = (await sb.rpc('team_invite_info', { mid: joinId })).data;
        var ja = await sb.rpc('team_accept', { mid: joinId });
        if (ja.error) {
          root.querySelector('#bzAcct').hidden = false;
          root.querySelector('#bzAcct').innerHTML = '<div class="bz-sec tm-join"><h3>' + (ji && ji.business ? 'Join ' + esc(ji.business) : 'Team invite') + '</h3><div class="bz-msg bad" role="alert">' + esc(/another email/.test(ja.error.message) ? 'This invite is for another email. You’re signed in as ' + u.email + '. Log out and log in with the email the invite was sent to.' : /expired/.test(ja.error.message) ? 'This invite expired. Ask the owner to send a new one.' : /already used/.test(ja.error.message) ? 'This invite was already used.' : /own this page/.test(ja.error.message) ? 'You already own this page.' : 'This invite isn’t valid any more. Ask the owner to send a new one.') + '</div><div class="bz-row"><a class="bz-btn soft" href="/business/edit/">Go to Business HQ</a><button type="button" class="bz-btn soft" id="tmOut">Log out</button></div></div>';
          root.querySelector('#tmOut').onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); };
          return;
        }
        joinMsg = 'Welcome to the team' + (ji && ji.business ? ' at ' + ji.business : '') + '! You’re ' + (ji && ji.role === 'manager' ? 'a Manager' : 'on the Front desk') + '.';
        try { history.replaceState(null, '', location.pathname); } catch (e) { /* fine */ }
      }
      var r = await sb.from('businesses').select(MINE).eq('owner', u.id).order('created_at');
      var pages = (r.data || []).map(function (p) { p.role = 'owner'; return p; });
      var tm = (await sb.rpc('my_teams')).data || [];
      if (tm.length) {
        // A member works at every location (location_id null) or at one page of the group (picture 427 A: 'Decatur only').
        var roleOf = function (p) { var t = tm.filter(function (x) { return x.business_id === (p.group_id || p.id) && (!x.location_id || x.location_id === p.id); })[0]; return t && t.role; };
        var tr = await sb.from('businesses').select(MINE).in('id', tm.map(function (t) { return t.location_id || t.business_id; }));
        var everyMain = tm.filter(function (t) { return !t.location_id; }).map(function (t) { return t.business_id; });
        var tl = everyMain.length ? await sb.from('businesses').select(MINE).in('group_id', everyMain) : { data: [] };
        (tr.data || []).concat(tl.data || []).forEach(function (p) { if (pages.some(function (x) { return x.id === p.id; })) return; var rl = roleOf(p); if (!rl) return; p.role = rl; pages.push(p); });
      }
      // Locations (picture 427 A) sit right under their main page in the switcher.
      var sortPages = function () {
        var gOf = function (p) { return p.group_id || p.id; }, firstAt = {};
        pages.forEach(function (p, i) { if (!(gOf(p) in firstAt)) firstAt[gOf(p)] = i; });
        pages.sort(function (a, b) { return firstAt[gOf(a)] - firstAt[gOf(b)] || (a.group_id ? 1 : 0) - (b.group_id ? 1 : 0) || String(a.loc_name || '').localeCompare(String(b.loc_name || '')); });
      };
      sortPages();
      if (!pages.length) { root.querySelector('#bzAcct').hidden = false; root.querySelector('#bzAcct').innerHTML = '<div class="bz-sec">Signed in as <b>' + esc(u.email) + '</b>. You don’t have a business page yet. <a href="/business/join/">Create your free page</a></div>'; return; }
      var cur = pages[0];
      if (joinMsg) cur = pages.filter(function (p) { return p.role !== 'owner'; }).slice(-1)[0] || cur;
      var tab = navFor(cur).some(function (n) { return n[0] === q.get('tab'); }) ? q.get('tab') : q.get('trial') === '1' && allowed(cur, 'plan') ? 'plan' : 'overview';
      var team = [], teamFor = null;
      // Names for "who answered" on messages: the owner, each team member, or "You".
      async function loadTeam() { if (teamFor === cur.id) return team; var x = proOf(cur) ? await sb.rpc('team_list', { b: cur.id }) : { data: [] }; team = x.data || []; teamFor = cur.id; return team; }
      function whoSent(sender) {
        if (!sender) return '';
        if (sender === u.id) return 'You';
        if (sender === cur.owner) return 'Owner';
        var m = team.filter(function (t) { return t.user_id === sender; })[0];
        return m ? (m.name || 'Team member') + ' · ' + ROLE_NAME[m.role] : 'Your team';
      }
      var shell = document.createElement('div'); shell.className = 'hq'; root.innerHTML = ''; root.appendChild(shell); root.classList.add('hq-wrap');
      // Business HQ opens full screen, like its own app: no Carvessa website menu, footer or city (Dec 17, 2026, Loudjier).
      document.documentElement.classList.add('bz-hqfull');
      PHOTO_MAX = proOf(cur) ? 200 : 10;
      // 'See Pro' buttons inside a page (locks, messages) open Your plan.
      shell.addEventListener('click', function (e) { var t = e.target.closest('.pro-lock [data-tab], .bz-msg [data-tab], .rp-go[data-tab]'); if (t) { e.preventDefault(); go(t.getAttribute('data-tab')); } });
      // Day or night follows the site switch (Day / Night / Auto in Settings and the account menu; Dec 29, 2026).
      function hqNight() { return document.documentElement.getAttribute('data-theme') === 'night'; }
      function look() {
        var dk = hqNight();
        shell.setAttribute('data-look', dk ? 'dark' : 'racing');
        var br = brandOf(cur), acc = dk ? br : readable(br);
        if (dk && contrast(acc, '#16181C') < 4.5) { var c2 = acc, n = 0; while (contrast(c2, '#16181C') < 4.5 && n++ < 12) c2 = toHex(rgb(c2).map(function (v) { return v + (255 - v) * 0.15; })); acc = c2; }
        shell.style.setProperty('--acc', acc); shell.style.setProperty('--onAcc', onColor(acc)); shell.style.setProperty('--sideOnInk', acc);
        shell.style.setProperty('--sideOn', dk ? 'rgba(255,255,255,.08)' : 'color-mix(in srgb, ' + acc + ' 12%, #fff)');
        shell.style.setProperty('--soft', dk ? 'rgba(255,255,255,.08)' : 'color-mix(in srgb, ' + acc + ' 12%, #fff)');
        shell.style.setProperty('--heroA', shade(br, 0.55)); shell.style.setProperty('--heroB', shade(br, 0.1));
      }
      new MutationObserver(function () { look(); var mt = document.getElementById('hqDN'); if (mt) mt.innerHTML = dnLabel(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      var counts = { msg: 0, rev: 0, req: 0, appt: 0 };
      // Counts for the badges + bell. Re-checked every 30 s so owners get a pop-up and a (N) in the tab for new messages (picture 328).
      var lastMsg = null, hqTitle = document.title, pingT = null;
      function refreshCounts() {
        return Promise.all([
          sb.from('biz_chats').select('last_at, biz_seen_at').eq('business_id', cur.id).limit(200),
          sb.from('business_reviews').select('id', { count: 'exact', head: true }).eq('business_id', cur.id).eq('status', 'visible').is('reply', null),
          sb.rpc('biz_requests_near', { b: cur.id }),
          sb.from('appointments').select('id', { count: 'exact', head: true }).eq('business_id', cur.id).eq('status', 'requested')
        ]).then(function (r) {
          counts.appt = r[3].count || 0;
          counts.msg = (r[0].data || []).filter(function (c) { return !c.biz_seen_at || c.last_at > c.biz_seen_at; }).length; counts.rev = r[1].count || 0;
          counts.req = (r[2].data || []).filter(function (x) { return !x.chat_id; }).length;
          [].forEach.call(shell.querySelectorAll('[data-b]'), function (el) { var k = el.getAttribute('data-b'), n = k === 'messages' ? counts.msg : k === 'reviews' ? counts.rev : k === 'requests' ? counts.req : k === 'appointments' ? counts.appt : 0; el.hidden = !n; el.textContent = n || ''; });
          var bn = shell.querySelector('#hqBellN'), n = counts.msg + counts.rev + counts.req + counts.appt; bn.hidden = !n; bn.textContent = n;
          if (lastMsg != null && counts.msg > lastMsg && document.hidden && window.Notification && Notification.permission === 'granted') {
            try { var nt = new Notification('New message for ' + cur.name, { body: 'A customer wrote to you on Carvessa. Tap to answer.', icon: '/assets/img/apple-touch-icon.png', tag: 'hq-msg' }); nt.onclick = function () { window.focus(); go('messages'); nt.close(); }; } catch (err) { /* fine */ }
          }
          lastMsg = counts.msg; document.title = (counts.msg ? '(' + counts.msg + ') ' : '') + hqTitle.replace(/^\(\d+\) /, '');
          if (window.Notification && Notification.permission === 'default' && !shell.querySelector('.hq-ping')) {
            var asked = false; try { asked = !!localStorage.getItem('carvessa:hqping'); } catch (err) { /* fine */ }
            if (!asked) { var pg = document.createElement('div'); pg.className = 'hq-ping'; pg.innerHTML = '<b>Get a pop-up when a customer writes?</b><span>On this computer, while Business HQ is open. 68% of people who can’t reach a business don’t try again.</span><div><button type="button" class="hq-ping-y">Turn on</button><button type="button" class="hq-ping-n">Not now</button></div>'; shell.appendChild(pg);
              pg.onclick = async function (e) { var y = e.target.closest('.hq-ping-y'), no = e.target.closest('.hq-ping-n'); if (!y && !no) return; try { localStorage.setItem('carvessa:hqping', '1'); } catch (err) { /* fine */ } if (y) { var res = await Notification.requestPermission(); if (res === 'granted' && window.webPushSubscribe) window.webPushSubscribe(); } pg.remove(); }; }
          }
        });
      }
      setInterval(function () { if (shell.isConnected) refreshCounts(); }, 30000);
      function go(t, extra) { tab = allowed(cur, t) ? t : 'overview'; frame(extra); }
      function frame(extra) {
        look();
        var badge = function (k) { var n = k === 'messages' ? counts.msg : k === 'reviews' ? counts.rev : k === 'requests' ? counts.req : k === 'appointments' ? counts.appt : 0; return '<span class="hq-badge" data-b="' + k + '"' + (n ? '' : ' hidden') + '>' + (n || '') + '</span>'; };
        var pub = '/shops/?b=' + encodeURIComponent(cur.slug);
        shell.innerHTML = '<header class="hq-top"><a class="hq-logo" href="/business/edit/" aria-label="Business HQ home">CAR<i>V</i>essa <span>BUSINESS HQ</span></a>' +
          (pages.length > 1 ? '<select class="hq-pick" id="hqPick" aria-label="Your pages">' + pages.map(function (p, i) { return '<option value="' + i + '"' + (p === cur ? ' selected' : '') + '>' + esc(pageName(p)) + (p.role !== 'owner' ? ' (' + ROLE_NAME[p.role] + ')' : '') + '</option>'; }).join('') + '</select>' : '<a class="hq-pick" href="' + pub + '" target="_blank" rel="noopener">' + esc(pageName(cur)) + icon('chev', 14) + '</a>') +
          '<div class="hq-tr"><button type="button" class="hq-bell" id="hqBell" aria-label="What needs you">' + icon('bell') + '<em id="hqBellN" hidden></em></button>' +
          '<button type="button" class="hq-me" id="hqMe" aria-label="Account menu" aria-expanded="false">' + esc(initials(cur.name).slice(0, 1)) + '</button>' +
          '<div class="hq-menu" id="hqMenu" hidden><a href="' + pub + '" target="_blank" rel="noopener">' + icon('globe', 18) + 'View my page</a><button type="button" data-go="account">' + icon('gear', 18) + 'Settings</button><button type="button" data-go="account:hqIdea">' + icon('msg', 18) + 'Send us an idea</button><button type="button" id="hqDN">' + dnLabel() + '</button><button type="button" id="hqOut">' + icon('out', 18) + 'Log out</button></div></div></header>' +
          '<div class="hq-body"><aside class="hq-side"><nav class="hq-nav" aria-label="Business HQ">' + navFor(cur).map(function (n) { return '<button type="button" data-tab="' + n[0] + '" class="' + (tab === n[0] ? 'on' : '') + '"' + (tab === n[0] ? ' aria-current="page"' : '') + '>' + icon(n[2], 18) + '<span>' + n[1] + '</span>' + badge(n[0]) + '</button>'; }).join('') + '</nav>' +
          '<div class="hq-status"><span class="hq-st ' + esc(cur.status) + '">' + (STATUS[cur.status] || cur.status) + '</span><small>' + esc(kindName(cur.kind, cur)) + '</small>' + (cur.role !== 'owner' ? '<small class="hq-role">You’re ' + (cur.role === 'manager' ? 'a Manager' : 'on the Front desk') + '</small>' : '') + '</div>' +
          '</aside>' +
          '<main class="hq-main" id="hqBody"></main></div>' +
          '<nav class="hq-tabs" aria-label="Business HQ">' + [['overview', 'Home', 'home'], ['messages', 'Messages', 'msg'], ['requests', 'Requests', 'inbox'], ['posts', 'Deals', 'tag'], ['more', 'More', 'gear']].filter(function (n) { return allowed(cur, n[0]); }).map(function (n) { var on = n[0] === tab || (n[0] === 'more' && ['today', 'cars', 'page', 'sales', 'money', 'account', 'reviews', 'customers', 'appointments', 'report', 'team', 'plan', 'locations'].indexOf(tab) >= 0); return '<button type="button" data-tab="' + n[0] + '" class="' + (on ? 'on' : '') + '">' + icon(n[2], 20) + '<span>' + n[1] + '</span>' + badge(n[0]) + '</button>'; }).join('') + '</nav>' +
          '<div class="hq-more" id="hqMore" hidden>' + (cur.kind === 'dealer' ? [['cars', 'Your cars', 'car']] : WAIT_KINDS.indexOf(cur.kind) >= 0 ? [['today', 'Today (front desk)', 'bell']] : []).concat([['appointments', 'Appointments', 'cal'], ['customers', 'Customers', 'users'], ['reviews', 'Reviews', 'star'], ['page', 'My page', 'wrench'], ['sales', 'Sales', 'cash'], ['money', 'Money', 'cash'], ['report', 'Monthly report', 'eye'], ['locations', 'Locations', 'pin'], ['team', 'Your team', 'users'], ['plan', 'Your plan', 'star'], ['account', 'Settings', 'gear'], ['account:hqIdea', 'Send us an idea', 'msg']]).filter(function (n) { return allowed(cur, n[0].split(':')[0]); }).map(function (n) { return '<button type="button" data-tab="' + n[0] + '">' + icon(n[2], 18) + n[1] + '</button>'; }).join('') + '<a href="' + pub + '" target="_blank" rel="noopener">' + icon('globe', 18) + 'View my page</a></div>';
        var navClick = function (e) {
          var b = e.target.closest('[data-tab],[data-go]'); if (!b) return;
          var t = b.getAttribute('data-tab') || b.getAttribute('data-go');
          if (t === 'more') { var mo = shell.querySelector('#hqMore'); mo.hidden = !mo.hidden; return; }
          var tp = t.split(':'); go(tp[0], tp[1]);
        };
        shell.querySelector('.hq-nav').onclick = navClick; shell.querySelector('.hq-tabs').onclick = navClick; shell.querySelector('#hqMore').onclick = navClick; shell.querySelector('#hqMenu').onclick = navClick;
        shell.querySelector('#hqDN').onclick = function () { if (window.__cvTheme) window.__cvTheme(hqNight() ? 'day' : 'night'); };
        shell.querySelector('#hqOut').onclick = function () { sb.auth.signOut().then(function () { location.reload(); }); };
        var me = shell.querySelector('#hqMe'), menu = shell.querySelector('#hqMenu');
        me.onclick = function () { menu.hidden = !menu.hidden; me.setAttribute('aria-expanded', String(!menu.hidden)); };
        shell.querySelector('#hqBell').onclick = function () { go(counts.appt ? 'appointments' : counts.req ? 'requests' : counts.msg ? 'messages' : counts.rev ? 'reviews' : 'overview'); };
        var pk = shell.querySelector('#hqPick'); if (pk && pk.tagName === 'SELECT') pk.onchange = function () { cur = pages[+pk.value]; PHOTO_MAX = proOf(cur) ? 200 : 10; tab = 'overview'; frame(); };
        refreshCounts();

        var body = shell.querySelector('#hqBody');
        // Team members: hide buttons that lead to screens their role can't open.
        var hideBlocked = function () { if (cur.role === 'owner') return; [].forEach.call(body.querySelectorAll('[data-go],[data-tab]'), function (b) { var t = (b.getAttribute('data-go') || b.getAttribute('data-tab')).split(':')[0]; if (!allowed(cur, t)) b.style.display = 'none'; }); };
        if (tab === 'messages') messages(body, extra); else Promise.resolve(({ overview: overview, page: myPage, cars: hqCars, report: hqReport, team: hqTeam, locations: hqLocations, plan: hqPlan, posts: posts, sales: sales, money: moneyTab, reviews: reviews, account: settings, requests: requests, customers: customers, today: todayScreen, appointments: function (el) { hqAppts(el, cur, head, go); } })[tab](body, extra)).then(hideBlocked);
        var y = shell.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
      }
      function dnLabel() { var n = document.documentElement.getAttribute('data-theme') === 'night'; return '<span aria-hidden="true" style="width:18px;display:inline-flex;justify-content:center;font-size:16px">' + (n ? '☀' : '☾') + '</span>' + (n ? 'Day look' : 'Night look'); }
function head(k, title, badge) { return '<small class="hq-k">' + k + '</small><h2 class="hq-h">' + title + (badge ? ' <em>' + badge + '</em>' : '') + '</h2>'; }
      var sparkline = function (pts) {
        var m = Math.max.apply(null, pts.concat([1])), w = 100;
        return '<svg class="hq-spark" viewBox="0 0 ' + w + ' 30" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2.2" vector-effect="non-scaling-stroke" points="' + pts.map(function (v, i) { return (i * w / Math.max(1, pts.length - 1)).toFixed(1) + ',' + (28 - 24 * v / m).toFixed(1); }).join(' ') + '"/></svg>';
      };
      var CITY = '<svg class="hq-city" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V60h20V40h14v20h12V30h18v30h10V50h16v40h12V45h20v45h8V35h22v55h10V55h16v35h14V25h20v65h10V50h18v40h12V40h24v50h16V58h20v32z" fill="rgba(255,255,255,.08)"/></svg>';
      async function sharePage() {
        var url = shortUrl(cur.slug);
        if (navigator.share) { try { await navigator.share({ title: cur.name, text: cur.name + ' on Carvessa', url: url }); return; } catch (e) { return; } }
        try { await navigator.clipboard.writeText(url); alert('Link copied: ' + url); } catch (e) { prompt('Copy your page link:', url); }
      }
      // Picture 541 A (Jan 2, 2027): "Confirm your business". 3 proofs, do any 2: email code, phone code, shop photo.
      // Server: migration 109 (proof_status / proof_email_send / proof_check / proof_photo_done) + edge function biz-proof.
      async function proofCard(box) {
        var r = await sb.rpc('proof_status', { b: cur.id });
        if (r.error || !r.data) { box.innerHTML = ''; return; }
        var d = r.data, em = d.email || {}, ph = d.phone_proof || {}, pt = d.photo || {};
        var n = (em.done_at ? 1 : 0) + (ph.done_at ? 1 : 0) + (pt.done_at ? 1 : 0);
        if (n >= 2 && cur.status === 'live') { box.innerHTML = '<div class="bpf-okline">' + icon('check', 16) + 'Business confirmed · ' + n + ' of 3 proofs</div>'; return; }
        var ok = function (t) { return '<span class="bpf-n ok">' + icon('check', 14) + '</span><b>' + t + '</b>'; };
        var num = function (i, t) { return '<span class="bpf-n">' + i + '</span><b>' + t + '</b>'; };
        var dom = d.domain, suggest = dom ? 'you@' + dom : (d.signin || '');
        var emailHtml = em.done_at
          ? '<div class="bpf-w done"><div class="bpf-h">' + ok('Email code') + '</div><p>Confirmed with ' + esc(em.target) + '.' + (em.weak ? ' (Your sign-in email. A work email at your website counts more.)' : '') + '</p></div>'
          : '<div class="bpf-w"><div class="bpf-h">' + num(1, 'Email code') + '</div><p>' + (dom ? 'We email a code to an address that ends with <b>@' + esc(dom) + '</b>. That shows you run this business.' : 'We email a code to the email you signed in with. Add your website on My page to use a work email.') + '</p>' +
            (em.sent_at && !em.done_at ? '<p class="bpf-sent">Code sent to ' + esc(em.target) + '. Check Spam too. It works for 30 minutes.</p>' +
              '<div class="bpf-row"><input class="bpf-in bpf-code" id="pfEC" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6-digit code" aria-label="Email code"><button type="button" class="bz-btn bz-small" data-pf="echeck">Confirm</button></div>' : '') +
            '<div class="bpf-row"><input class="bpf-in" id="pfEA" type="email" value="' + esc(em.target || suggest) + '" aria-label="Email for the code"><button type="button" class="bz-btn soft bz-small" data-pf="esend">' + (em.sent_at ? 'Send a new code' : 'Send code') + '</button></div></div>';
        var phoneHtml = ph.done_at
          ? '<div class="bpf-w done"><div class="bpf-h">' + ok('Phone code') + '</div><p>Confirmed on our call.</p></div>'
          : '<div class="bpf-w"><div class="bpf-h">' + num(2, 'Phone code') + '</div><p>We call the number Google shows for your business and read you 6 numbers. Type them here.' + (ph.ready ? '' : ' We’ll call you soon, during your open hours.') + '</p>' +
            '<div class="bpf-row"><input class="bpf-in bpf-code" id="pfPC" inputmode="numeric" maxlength="6" placeholder="6 numbers from our call" aria-label="Phone code"><button type="button" class="bz-btn bz-small" data-pf="pcheck">Confirm</button></div></div>';
        var photoHtml = pt.done_at
          ? '<div class="bpf-w done"><div class="bpf-h">' + ok('Photo at your business') + '</div><p>Photo sent. Only the Carvessa team sees it.</p></div>'
          : '<div class="bpf-w"><div class="bpf-h">' + num(3, 'Photo at your business') + '</div><p>Write <b class="bpf-pc">' + esc(d.photo_code) + '</b> on paper. Take a photo of it with your sign, your bays or your lot. Only the Carvessa team sees it.</p>' +
            '<label class="bz-btn soft bz-small bpf-up">' + icon('camera', 16) + 'Take or choose a photo<input type="file" accept="image/*" capture="environment" id="pfFile" hidden></label></div>';
        var dueHtml = '';
        if (cur.status === 'pending' && cur.created_at) {
          // 7 business days (Mon–Fri) after sign-up, Atlanta time. Same rule as HQ (migration 110).
          var d0 = new Date(new Date(cur.created_at).toLocaleString('en-US', { timeZone: 'America/New_York' })); d0.setHours(12, 0, 0, 0);
          var due = new Date(d0), left = 7; while (left > 0) { due.setDate(due.getDate() + 1); if (due.getDay() % 6) left--; }
          var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); now.setHours(12, 0, 0, 0);
          var dueTxt = due.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
          dueHtml = '<p class="bpf-due' + (now > due ? ' late' : '') + '">' + (now > due ? 'Please finish soon. It was due ' + esc(dueTxt) + '. Questions? Email hello@carvessa.app.' : 'Please finish by <b>' + esc(dueTxt) + '</b> (7 business days after you signed up).') + '</p>';
        }
        box.innerHTML = '<section class="bpf-card"><div class="bpf-top"><div><b class="bpf-t">Confirm your business</b><p>Do any 2 of these. About 3 minutes. It helps us approve your page, and drivers trust a confirmed business more.</p>' + dueHtml + '</div><span class="bpf-cnt">' + n + ' of 3 done</span></div>' +
          '<div class="bpf-bar"><i style="width:' + Math.round(Math.min(n, 2) / 2 * 100) + '%"></i></div>' +
          '<div id="pfMsg" class="bpf-msg" role="status"></div>' + emailHtml + phoneHtml + photoHtml +
          '<p class="bpf-never">We never ask for your Social Security number, EIN, bank or tax papers.</p></section>';
        var say = function (t, bad) { var m = box.querySelector('#pfMsg'); if (!m) return; m.textContent = t; m.className = 'bpf-msg ' + (bad ? 'bad' : 'good'); };
        var errText = function (e) { return String((e && e.message) || e || 'Something went wrong.').replace(/^.*?:\s*/, ''); };
        box.onclick = async function (e) {
          var b = e.target.closest('[data-pf]'); if (!b) return;
          var a = b.getAttribute('data-pf'); b.disabled = true;
          try {
            if (a === 'esend') {
              var addr = box.querySelector('#pfEA').value.trim();
              var x = await sb.rpc('proof_email_send', { b: cur.id, addr: addr });
              if (x.error) { say(errText(x.error), true); b.disabled = false; return; }
              await proofCard(box); say('Code sent to ' + addr + '. Check Spam too.'); return;
            }
            if (a === 'echeck' || a === 'pcheck') {
              var k = a === 'echeck' ? 'email' : 'phone', c = box.querySelector(k === 'email' ? '#pfEC' : '#pfPC').value;
              var y = await sb.rpc('proof_check', { b: cur.id, k: k, c: c });
              if (y.error) { say(errText(y.error), true); b.disabled = false; return; }
              if (!y.data) { say('That code doesn’t match. Check the numbers and try again.', true); b.disabled = false; return; }
              await proofCard(box); say('✓ Confirmed. Thank you!'); return;
            }
          } catch (er) { say(errText(er), true); }
          b.disabled = false;
        };
        var f = box.querySelector('#pfFile');
        if (f) f.onchange = async function () {
          var file = f.files && f.files[0]; if (!file) return;
          if (/heic|heif/i.test(file.type)) { say('Please use a JPG or PNG photo.', true); return; }
          say('Sending your photo…');
          try {
            var blob = await shrink(file, 1600), path = cur.id + '/proof-' + Date.now() + '.jpg';
            var up = await sb.storage.from('business-proofs').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
            if (up.error) throw up.error;
            var z = await sb.rpc('proof_photo_done', { b: cur.id, path: path });
            if (z.error) throw z.error;
            await proofCard(box); say('✓ Photo sent. Thank you!');
          } catch (er) { say('The photo didn’t send. ' + errText(er), true); }
        };
      }

      async function overview(el) {
        el.innerHTML = '<div class="hq-load">Loading…</div>';
        var since = addDays(-29), days = []; for (var i = 29; i >= 0; i--) days.push(addDays(-i));
        var [s, ps, sl, svc, rvs, chs, fol, rv] = await Promise.all([
          sb.from('business_stats').select('kind, n, day').eq('business_id', cur.id).gte('day', since),
          sb.from('business_posts').select('id, kind').eq('business_id', cur.id).limit(50),
          sb.from('business_sales').select('amount, day').eq('business_id', cur.id).gte('day', since),
          sb.from('business_services').select('id', { count: 'exact', head: true }).eq('business_id', cur.id),
          sb.from('business_reviews').select('id', { count: 'exact', head: true }).eq('business_id', cur.id).eq('status', 'visible').is('reply', null),
          sb.from('biz_chats').select('id, driver_name, car, topic, kind, last_at, biz_seen_at').eq('business_id', cur.id).order('last_at', { ascending: false }).limit(50),
          sb.rpc('business_followers', { b: cur.id }),
          sb.from('business_reviews').select('stars').eq('business_id', cur.id).eq('status', 'visible')
        ]);
        var t = { view: 0, call: 0, directions: 0, website: 0 }, per = { view: {}, call: {}, directions: {}, website: {}, sales: {} };
        (s.data || []).forEach(function (x) { t[x.kind] = (t[x.kind] || 0) + x.n; if (per[x.kind]) per[x.kind][x.day] = (per[x.kind][x.day] || 0) + x.n; });
        var sales = sl.data || [], total = sales.reduce(function (a, x) { per.sales[x.day] = (per.sales[x.day] || 0) + (Number(x.amount) || 0); return a + (Number(x.amount) || 0); }, 0);
        var chats = chs.data || [], newMsg = chats.filter(function (c) { return !c.biz_seen_at || c.last_at > c.biz_seen_at; }).length;
        var stars = (rv.data || []).map(function (x) { return x.stars; }), avg = stars.length ? stars.reduce(function (a, x) { return a + x; }, 0) / stars.length : 0;
        var hasSpecial = (ps.data || []).some(function (p) { return p.kind === 'special'; });
        var hr = new Date().getHours(), hello = hr < 12 ? 'GOOD MORNING' : hr < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
        var checks = [['Add your hours', !!cur.hours, 'fHours'], ['Add services and prices', svc.count > 0, 'fSvcLab'], ['Add a logo', !!cur.logo, 'fLogo'], ['Add 3 photos', (cur.photos || []).length >= 3, 'fPics'], ['Say what makes you different', !!cur.about, 'fAbout'], ['Post your first special', hasSpecial, 'posts']].concat(moreChecks(cur).map(function (c) { return [c[0], c[1], 'hqXtra']; }));
        var done = checks.filter(function (c) { return c[1]; }).length, pct = Math.round(done / checks.length * 100);
        var KPI = [['view', 'eye', 'Views', t.view, 'Drivers who opened your page'], ['call', 'phone', 'Calls', t.call, 'Taps on Call'], ['directions', 'pin', 'Directions', t.directions, 'Taps on Directions']].concat(cur.website ? [['website', 'globe', 'Website visits', t.website, 'Drivers Carvessa sent to your website']] : []).concat([['sales', 'cash', 'Sales you marked', money(total || 0), sales.length + ' customer' + (sales.length === 1 ? '' : 's')]]);
        // Picture 486 A (Dec 24, 2026): proof of the visitors Carvessa sends to their own website (last 30 days, 4 weekly bars).
        var wk = [0, 0, 0, 0]; days.forEach(function (d, i) { wk[Math.min(3, Math.floor((i - 2) / 7) < 0 ? 0 : Math.floor((i - 2) / 7))] += per.website[d] || 0; });
        var wkMax = Math.max.apply(null, wk.concat([1]));
        var webHost = String(cur.website || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
        var proofHtml = cur.website
          ? '<div class="hq-web"><b class="hq-web-n">' + (t.website || 0) + '</b><div class="hq-web-t"><b>' + (t.website === 1 ? 'visitor' : 'visitors') + ' Carvessa sent to your website in the last 30 days</b><small>Drivers who tapped “Website” on your Carvessa page · ' + esc(webHost) + '</small></div><div class="hq-web-bars" aria-hidden="true">' + wk.map(function (n) { return '<i style="height:' + Math.max(8, Math.round(n / wkMax * 100)) + '%"></i>'; }).join('') + '</div></div>'
          : '<div class="hq-noweb"><b>No website? Your Carvessa page is your website.</b><span>' + (t.view || 0) + ' driver' + (t.view === 1 ? '' : 's') + ' opened it in the last 30 days. Share ' + esc(shortUrl(cur.slug).replace(/^https?:\/\//, '')) + ' on Google, Instagram and your receipts. Want your own .com on it? That’s in Pro.</span></div>';
        el.innerHTML =
          '<section class="hq-hero"><div><small>' + hello + '</small><h2>' + esc(cur.name) + '</h2><div class="hq-chips"><span class="hq-c ' + (cur.status === 'live' ? 'live' : 'wait') + '">' + (cur.status === 'live' ? '● Live' : STATUS[cur.status] || cur.status) + '</span>' + (cur.status === 'live' ? '<span class="hq-c">Verified by Carvessa</span>' : '') + (stars.length ? '<span class="hq-c">' + avg.toFixed(1) + ' stars · ' + stars.length + ' review' + (stars.length > 1 ? 's' : '') + '</span>' : '') + '<span class="hq-c">' + (fol.data || 0) + ' follower' + (fol.data === 1 ? '' : 's') + '</span></div></div>' +
          '<div class="hq-hb"><button type="button" class="hq-w ghost hq-link2" data-go="account:hqLink" title="Your page link">carvessa.app/b/' + esc(cur.slug) + '</button><a class="hq-w" href="/shops/?b=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">' + icon('globe', 16) + 'View my page</a><button type="button" class="hq-w ghost" id="hqShare">' + icon('share', 16) + 'Share my page</button></div>' + CITY + '</section>' +
          (cur.status !== 'live' ? '<div class="hq-note">' + (cur.status === 'pending' ? 'Your page is waiting for our check. Only you can see it. We’ll email you to confirm you’re the owner. Counts start when it’s live.' : 'Your page isn’t showing to drivers right now. Questions? Write to hello@carvessa.app.') + '</div>' : '') +
          '<div class="hq-kpis">' + KPI.map(function (k) { return '<button type="button" class="hq-kpi" data-kpi="' + k[0] + '"><span class="kh">' + icon(k[1], 18) + k[2] + icon('chev', 16) + '</span><b>' + k[3] + '</b><small>' + (k[0] === 'sales' ? k[4] : 'last 30 days') + '</small>' + sparkline(days.map(function (d) { return per[k[0]][d] || 0; })) + '</button>'; }).join('') + '</div>' +
          '<div id="hqProof"></div><div id="hqKpiD"></div>' + proofHtml +
          (WAIT_KINDS.indexOf(cur.kind) >= 0 ? '<button type="button" class="hq-today-lk" data-go="today">' + icon('bell', 18) + '<span><b>Open the Today screen</b><small>Line, today’s cars, wait and closed in one place. Good on a tablet by the counter.</small></span>' + icon('chev', 16) + '</button><div class="hq-card hq-wait" id="hqWait"></div><div class="hq-card hq-line" id="hqLine"></div>' : '') + '<div class="hq-card hq-closed" id="hqClosed"></div>' +
          '<h3 class="hq-sec">Quick actions</h3><div class="hq-qas">' +
            [['messages', 'msg', 'blue', 'Answer messages', newMsg ? newMsg + ' waiting for you' : 'All caught up', newMsg], ['posts', 'tag', 'green', 'Post a special', 'Your followers get an alert', 0], ['page:fSvcLab', 'wrench', 'orange', 'Edit services and prices', svc.count ? svc.count + ' service' + (svc.count > 1 ? 's' : '') : 'Add your first one', 0], ['reviews', 'star', 'gold', 'Reply to reviews', rvs.count ? rvs.count + ' need' + (rvs.count > 1 ? '' : 's') + ' a reply' : 'All replied', rvs.count]].map(function (q) {
              return '<button type="button" class="hq-qa" data-go="' + q[0] + '"><span class="qi ' + q[2] + '">' + icon(q[1], 22) + '</span><b>' + q[3] + '</b><small>' + q[4] + '</small>' + (q[5] ? '<em>' + q[5] + '</em>' : '') + '</button>';
            }).join('') + '</div>' +
          '<div class="hq-two"><div class="hq-card"><div class="hq-ch"><b>Latest messages</b><button type="button" class="hq-lk" data-go="messages">See all</button></div>' +
            (chats.length ? chats.slice(0, 4).map(function (c) { var un = !c.biz_seen_at || c.last_at > c.biz_seen_at; return '<button type="button" class="hq-mrow' + (un ? ' new' : '') + '" data-chat="' + c.id + '"><span class="av">' + esc((c.driver_name || '?')[0]) + '</span><span class="tx"><b>' + esc(c.driver_name || 'Driver') + (c.car ? ' · ' + esc(c.car) : '') + '</b><small>' + (c.kind === 'quote' ? 'Quote · ' : '') + esc(c.topic || 'Message') + '</small></span><span class="tm">' + when(c.last_at) + '</span>' + icon('chev', 16) + '</button>'; }).join('') : '<p class="hq-fine">No messages yet. When drivers tap Message or Get a quote on your page, it shows up here.</p>') + '</div>' +
          '<div class="hq-card"><div class="hq-ch"><b>Make your page great</b><span class="hq-pct">' + pct + '%</span></div><div class="hq-prog"><i style="width:' + pct + '%"></i></div>' +
            checks.map(function (c) { return c[1] ? '<div class="hq-ck done"><i>' + icon('check', 12) + '</i>' + c[0] + '</div>' : '<button type="button" class="hq-ck" data-go="' + (c[2] === 'posts' ? 'posts' : 'page:' + c[2]) + '"><i></i>' + c[0] + icon('chev', 14) + '</button>'; }).join('') + '</div></div>' +
          // Picture 470 A (Dec 24, 2026, Loudjier: 'Build the plan card with your pick and publish'): the same plan story as sign-up and the Plan tab.
          (function () {
            var pro = proOf(cur), trial = pro && cur.pro_trial_at && cur.pro_until, left = trial ? Math.max(1, Math.ceil((new Date(cur.pro_until) - new Date()) / 864e5)) : 0;
            var t = pro ? (trial ? 'Pro trial' : 'Pro') : 'Free';
            var w = !pro ? 'Your site, deals, reviews and messages are free, with no card. ' + PLAN_OF(cur).name + ' (' + planPrice(cur) + ') adds ' + (WAIT_KINDS.indexOf(cur.kind) >= 0 ? 'the wait time, the line, ' : '') + 'more designs and tools. It’s optional.'
              : trial ? '<b class="hq-pl-left">' + left + ' day' + (left > 1 ? 's' : '') + ' left</b> of your free week. Nothing is charged; after that you go back to Free by yourself and keep what you built.'
              : (cur.pro_until ? 'Pro until ' + esc(new Date(cur.pro_until).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) + '.' : 'You’re on Pro.');
            return '<div class="hq-card hq-plan"><b>Your plan · ' + t + '</b><p class="hq-fine" style="margin:4px 0 0">' + w + '</p>' +
              (allowed(cur, 'plan') ? '<button type="button" class="bz-btn soft bz-small" style="margin-top:10px" data-go="plan">See plans ›</button>' : '') + '</div>';
          })() +
          // Picture 513 A + C (Dec 27, 2026): counter card + ready text message that bring drivers back, once the page is live.
          (cur.status === 'live' ? (function () {
            var u = 'carvessa.app/b/' + cur.slug, en = 'Your car is ready! Free tip: check your car’s recalls and next service on Carvessa (English y español): ' + u + '?src=text',
              es = '¡Su carro está listo! Revise gratis los llamados a revisión y su próximo servicio en Carvessa: ' + u + '?src=text';
            return '<div class="hq-card hq-cc"><b>Bring customers back for free</b><p class="hq-fine" style="margin:4px 0 0">Put a counter card on your front desk, or add one line to the text you send when a car is ready. Drivers check their car for free and find you again. Your report counts them (no names).</p>' +
              '<div class="bz-row" style="margin-top:10px"><a class="bz-btn soft bz-small" href="/business/flyer/?card=' + encodeURIComponent(cur.slug) + '">' + icon('print', 16) + 'Print counter card</a></div>' +
              '<label class="bz-f" style="margin-top:12px"><span>Text message · English</span><textarea class="cc-t" readonly rows="3">' + esc(en) + '</textarea></label><button type="button" class="bz-btn soft bz-small" data-cc="0">Copy English text</button>' +
              '<label class="bz-f" style="margin-top:10px"><span>Text message · Spanish</span><textarea class="cc-t" readonly rows="3" lang="es">' + esc(es) + '</textarea></label><button type="button" class="bz-btn soft bz-small" data-cc="1">Copy Spanish text</button></div>';
          })() : '') +
          // Picture 484 piece 1: the Founding Shop window sign, once the page is live.
          (cur.founding && cur.status === 'live' ? '<div class="hq-card hq-fsg"><b>★ You’re a Founding Atlanta Shop</b><p class="hq-fine" style="margin:4px 0 0">Print your “Find us on Carvessa” sign for your door or counter. Its QR code opens your page, in English and Spanish.</p><a class="bz-btn soft bz-small" style="margin-top:10px" href="/business/flyer/?founding=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">' + icon('print', 16) + 'Print my Founding Shop sign</a></div>' : '');
        el.querySelector('#hqShare').onclick = sharePage;
        var pbox = el.querySelector('#hqProof'); if (pbox && !cur.group_id && cur.role !== 'front' && cur.source !== 'demo') proofCard(pbox);
        var wbox = el.querySelector('#hqWait'); if (wbox) waitCard(wbox);
        var lbox = el.querySelector('#hqLine'); if (lbox) lineCard(lbox);
        closedCard(el.querySelector('#hqClosed'));
        el.onclick = function (e) {
          var cc = e.target.closest('[data-cc]'); if (cc) { var ta = el.querySelectorAll('.cc-t')[Number(cc.getAttribute('data-cc'))]; var done = function () { cc.textContent = '✓ Copied'; setTimeout(function () { cc.textContent = cc.getAttribute('data-cc') === '0' ? 'Copy English text' : 'Copy Spanish text'; }, 1600); };
            if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand('copy'); done(); }); else { ta.select(); document.execCommand('copy'); done(); } return; }
          var c = e.target.closest('[data-chat]'); if (c) { go('messages', c.getAttribute('data-chat')); return; }
          var k = e.target.closest('[data-kpi]');
          if (k) {
            var key = k.getAttribute('data-kpi'); if (key === 'sales') { go('sales'); return; }
            var d = el.querySelector('#hqKpiD'), m = Math.max.apply(null, days.map(function (x) { return per[key][x] || 0; }).concat([1]));
            if (d.getAttribute('data-k') === key) { d.innerHTML = ''; d.removeAttribute('data-k'); return; }
            d.setAttribute('data-k', key);
            d.innerHTML = '<div class="hq-card"><div class="hq-ch"><b>' + ({ view: 'Views', call: 'Calls', directions: 'Directions' })[key] + ' · last 30 days</b><button type="button" class="hq-lk" data-close>Close</button></div><div class="hq-bars">' + days.map(function (x) { var v = per[key][x] || 0; return '<i title="' + shortDay(x) + ': ' + v + '" style="height:' + Math.max(3, Math.round(v / m * 100)) + '%"></i>'; }).join('') + '</div><div class="hq-bx"><span>' + shortDay(days[0]) + '</span><span>Today</span></div><p class="hq-fine">Counts only, never names. Your own visits never count.</p></div>';
            return;
          }
          if (e.target.closest('[data-close]')) { var d2 = el.querySelector('#hqKpiD'); d2.innerHTML = ''; d2.removeAttribute('data-k'); return; }
          var g = e.target.closest('[data-go]'); if (!g) return;
          var v = g.getAttribute('data-go').split(':'); go(v[0], v[1]);
        };
      }
      // One box for every code a driver shows: deal codes (TONY-4821) and loyalty cards (TONY-C123).
      function codeBox(id) {
        return '<div class="hq-card" id="' + id + '"><h4>CHECK A CODE</h4><div class="cc-row"><input class="ccIn" maxlength="14" placeholder="TONY-4821" autocapitalize="characters" aria-label="Code from the driver’s phone"><button type="button" class="bz-btn ccGo">Check</button></div><div class="bz-msg ccM" role="status"></div><p class="hq-fine">Deal codes get marked used. Loyalty card codes get a stamp (and the reward when the card is full).</p></div>';
      }
      function wireCode(box) {
        var inp = box.querySelector('.ccIn'), m = box.querySelector('.ccM');
        box.onclick = async function (e) {
          var give = e.target.closest('[data-give]');
          if (!e.target.closest('.ccGo') && !give) return;
          var c = give ? give.getAttribute('data-give') : inp.value.trim(); m.className = 'bz-msg bad';
          if (c.length < 4) { m.textContent = 'Type the code from the driver’s phone.'; return; }
          if (/-C[0-9A-Z]{3,5}$/i.test(c)) {
            var y = await sb.rpc('loyalty_stamp', { b: cur.id, c: c, give: !!give });
            if (y.error) { m.textContent = 'That didn’t work. Please try again.'; return; }
            var l = y.data;
            if (l.ok && l.gave) { m.className = 'bz-msg good'; m.textContent = '✓ Reward given to ' + l.name + ': ' + l.reward + '. Their card starts over.'; inp.value = ''; return; }
            if (l.ok) { m.className = 'bz-msg good'; m.textContent = '✓ Stamp added for ' + l.name + ': ' + l.stamps + ' of ' + l.of + (l.full ? '. Card full: next visit gets “' + l.reward + '”.' : '.'); inp.value = ''; return; }
            if (l.why === 'reward_ready') { m.className = 'bz-msg good'; m.innerHTML = esc(l.name) + '’s card is full. <button type="button" class="bz-btn bz-small" data-give="' + esc(c.toUpperCase()) + '">Give the reward: ' + esc(l.reward) + '</button>'; return; }
            m.textContent = l.why === 'today' ? 'Already stamped today for ' + l.name + ' (' + l.stamps + ' of ' + l.of + ').' : l.why === 'off' ? 'Turn on your loyalty card in Customers first.' : 'We can’t find that card code.';
            return;
          }
          var x = await sb.rpc('deal_code_use', { b: cur.id, c: c });
          if (x.error) { m.textContent = 'That didn’t work. Please try again.'; return; }
          var d = x.data;
          if (d.ok) { m.className = 'bz-msg good'; m.textContent = '✓ Good code for “' + d.title + '”. Marked used.' + (d.expired ? ' Note: this deal has ended, so it’s your call.' : ''); inp.value = ''; }
          else m.textContent = d.why === 'used' ? 'This code was already used on ' + new Date(d.used_at).toLocaleDateString('en-US') + ' (“' + d.title + '”).' : 'We can’t find that code. Check the letters and numbers.';
        };
      }
      // Loyalty card + Remind my customers (picture 292 ideas 2 + 3).
      async function customers(el) {
        el.innerHTML = '<div class="hq-load">Loading…</div>';
        var [lr, cr] = await Promise.all([sb.from('business_loyalty').select('*').eq('business_id', cur.id).maybeSingle(), sb.from('loyalty_cards').select('code, stamps, rewards, remind, car, first_name, last_visit, last_reminded, created_at').eq('business_id', cur.id).order('last_visit', { ascending: false, nullsFirst: false }).limit(500)]);
        var L = lr.data || { active: false, stamps: 5, reward: TPL_KIND[cur.kind] && cur.kind === 'tires' ? 'Free tire rotation' : 'Free oil change' }, cards = cr.data || [];
        var month = Date.now() - 30 * 864e5, ok = cards.filter(function (c) { return c.remind && (!c.last_reminded || new Date(c.last_reminded).getTime() < month); });
        var due = function (c) { return c.last_visit && Date.now() - new Date(c.last_visit).getTime() > 90 * 864e5; };
        el.innerHTML = head('CUSTOMERS', 'Bring them back', cards.length ? cards.length + ' card' + (cards.length > 1 ? 's' : '') : '') +
          '<div id="ccBox"></div>' + codeBox('cuCode') +
          '<div class="hq-card"><h4>LOYALTY CARD</h4><label class="bz-ck" style="margin:4px 0"><input type="checkbox" id="lyOn"' + (L.active ? ' checked' : '') + '><span>Give drivers a stamp card on my page</span></label>' +
            '<div class="bz-two"><label class="bz-f"><span>Visits to fill the card</span><select id="lyN">' + [3, 4, 5, 6, 8, 10, 12].map(function (n) { return '<option' + (n === L.stamps ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="bz-f"><span>The reward</span><input id="lyR" maxlength="80" value="' + esc(L.reward) + '"></label></div>' +
            '<div class="ly-prev">' + Array.from({ length: L.stamps }, function (_, i) { return '<i class="' + (i < 2 ? 'f' : '') + '">' + (i < 2 ? icon('check', 14) : i + 1) + '</i>'; }).join('') + '<span>' + esc(L.reward) + '</span></div>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="lyGo">Save</button></div><div class="bz-msg" id="lyM" role="status"></div><p class="hq-fine">Each visit = one stamp: type the driver’s card code in “Check a code”. A used deal code adds a stamp too. One stamp per visit (12 hours).</p></div>' +
          '<div class="hq-card"><h4>REMIND MY CUSTOMERS</h4><p class="hq-fine" style="margin-top:0">Only drivers who said yes on their card. At most one reminder a month each, by phone and email, never at night.</p>' +
            '<div class="bz-chips" id="rmW">' + ['an oil change', 'a tire rotation', 'a brake check', 'new wipers', 'a state inspection'].map(function (w, i) { return '<button type="button" data-w="' + w + '" class="' + (i === 0 ? 'on' : '') + '">' + w.replace(/^an? /, '').replace(/^./, function (x) { return x.toUpperCase(); }) + '</button>'; }).join('') + '</div>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="rmGo"' + (ok.length ? '' : ' disabled') + '>Send to ' + ok.length + ' customer' + (ok.length === 1 ? '' : 's') + '</button></div><div class="bz-msg" id="rmM" role="status"></div>' +
            (cards.filter(due).length ? '<p class="hq-fine">' + cards.filter(due).length + ' haven’t been back in 3+ months.</p>' : '') + '</div>' +
          '<div id="srBox"></div>' +
          '<h3 class="hq-sec">Your customers</h3>' + (cards.length ? '<div class="hq-card" style="padding:4px 12px">' + cards.map(function (c) {
            return '<div class="cu-row"><span class="av">' + esc((c.first_name || '?')[0]) + '</span><div class="tx"><b>' + esc(c.first_name) + (c.car ? ' · ' + esc(c.car) : '') + '</b><small>' + c.stamps + ' of ' + L.stamps + ' stamps' + (c.rewards ? ' · ' + c.rewards + ' reward' + (c.rewards > 1 ? 's' : '') : '') + ' · ' + (c.last_visit ? 'last visit ' + shortDay(c.last_visit.slice(0, 10)) : 'no visit yet') + '</small></div><span class="hq-c ' + (c.remind ? 'live' : '') + '" style="' + (c.remind ? '' : 'background:var(--bg);color:var(--mut)') + '">' + (c.remind ? 'Reminders on' : 'No reminders') + '</span></div>';
          }).join('') + '</div>' : '<p class="hq-fine">No cards yet. Turn on the loyalty card; drivers get one on your page.</p>');
        wireCode(el.querySelector('#cuCode'));
        serviceReminders(el.querySelector('#srBox'));
        customerCards(el.querySelector('#ccBox'));
        var what = 'an oil change';
        el.querySelector('#rmW').onclick = function (e) { var w = e.target.getAttribute('data-w'); if (w) { what = w; [].forEach.call(this.children, function (b) { b.className = b.getAttribute('data-w') === w ? 'on' : ''; }); } };
        el.querySelector('#lyGo').onclick = async function () {
          var m = el.querySelector('#lyM'), rw = el.querySelector('#lyR').value.trim(); m.className = 'bz-msg bad';
          if (rw.length < 3) { m.textContent = 'Please say what the reward is.'; return; }
          if (el.querySelector('#lyOn').checked && !proOf(cur)) { m.innerHTML = 'Loyalty cards are a Pro feature. <a href="#" data-tab="plan">See Pro</a>'; return; }
          var x = await sb.from('business_loyalty').upsert({ business_id: cur.id, active: el.querySelector('#lyOn').checked, stamps: +el.querySelector('#lyN').value, reward: rw, updated_at: new Date().toISOString() });
          if (x.error) { m.textContent = 'That didn’t save. Please try again.'; return; }
          customers(el);
        };
        el.querySelector('#rmGo').onclick = async function () {
          var m = el.querySelector('#rmM'); if (!confirm('Send “Time for ' + what + '?” to ' + ok.length + ' customer' + (ok.length === 1 ? '' : 's') + '?')) return;
          var x = await sb.rpc('shop_remind', { b: cur.id, what: what });
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = /live/.test(x.error.message) ? 'Your page must be live first.' : 'That didn’t send. Please try again.'; return; }
          m.className = 'bz-msg good'; m.textContent = 'Sent to ' + x.data + ' customer' + (x.data === 1 ? '' : 's') + ' (at night they wait until 8 AM).';
          this.disabled = true;
        };
      }
      // Customer cards (picture 430 idea 2, PRO): every customer, and one page each with visits, reports,
      // reminders, offers and the shop's private note. Built on the server; drivers' emails never reach the page.
      async function customerCards(box, openD) {
        if (!proOf(cur)) { box.innerHTML = '<div class="hq-card"><h4>CUSTOMER CARDS <span class="pro-tag">PRO</span></h4><p class="hq-fine" style="margin-top:0">One page per customer: their car, visits, photo reports, reminders and your own private notes. Your front desk knows who’s calling.</p>' + (cur.role === 'owner' ? '<button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>' : '') + '</div>'; return; }
        box.innerHTML = '<div class="hq-card"><div class="hq-load">Loading your customers…</div></div>';
        var r = await sb.rpc('customer_list', { b: cur.id });
        var all = r.data || [], day = function (iso) { return iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; };
        var listView = function (qtext) {
          var q2 = (qtext || '').toLowerCase(), shown = all.filter(function (c) { return !q2 || (c.name + ' ' + (c.car || '')).toLowerCase().indexOf(q2) >= 0; });
          box.innerHTML = '<div class="hq-card cc-card"><h4>CUSTOMER CARDS · ' + all.length + '</h4>' +
            (all.length ? '<label class="bz-f" style="margin:0 0 8px"><span>Find a customer</span><input id="ccQ" placeholder="Name or car" value="' + esc(qtext || '') + '" autocomplete="off"></label>' +
              shown.slice(0, 60).map(function (c) { return '<button type="button" class="cust-row" data-d="' + c.driver + '"><span class="av">' + esc((c.name || '?')[0]) + '</span><span class="tx"><b>' + esc(c.name) + (c.car ? ' · ' + esc(c.car) : '') + '</b><small>' + (c.visits ? c.visits + ' visit' + (c.visits === 1 ? '' : 's') + ' · ' : '') + 'Last ' + esc(day(c.last_at)) + (c.has_note ? ' · Note' : '') + '</small></span>' + icon('chev', 16) + '</button>'; }).join('') + (shown.length > 60 ? '<p class="hq-fine">Showing 60. Type a name to find more.</p>' : '') + (!shown.length ? '<p class="hq-fine">No one matches.</p>' : '')
              : '<p class="hq-fine" style="margin-top:0">People who message you, book, get in line or follow you with messages on show up here.</p>') + '</div>';
          var qi = box.querySelector('#ccQ'); if (qi) { qi.oninput = function () { var v = this.value, pos = this.selectionStart; listView(v); var n2 = box.querySelector('#ccQ'); n2.focus(); n2.setSelectionRange(pos, pos); }; }
        };
        var cardView = async function (d) {
          var c = all.filter(function (x) { return x.driver === d; })[0]; if (!c) { listView(); return; }
          box.innerHTML = '<div class="hq-card"><div class="hq-load">Loading…</div></div>';
          var x = await sb.rpc('customer_card', { b: cur.id, d: d });
          if (x.error) { box.innerHTML = '<div class="hq-card"><div class="bz-msg bad">That didn’t load. Please try again.</div><button type="button" class="linkish" data-cc="back">‹ All customers</button></div>'; return; }
          var k = x.data || {}, ST = { came: 'Came in', confirmed: 'Booked', requested: 'Asked', offered: 'Time offered', declined: 'Declined', noshow: 'No-show' };
          var tags = function (items) { return (items || []).filter(function (it) { return it.s !== 'good'; }).map(function (it) { return '<span class="cc-tag ' + (it.s === 'now' ? 'r' : 'y') + '">' + esc(it.t) + '</span>'; }).join(' '); };
          box.innerHTML = '<div class="hq-card cc-one"><button type="button" class="linkish" data-cc="back">‹ All customers</button>' +
            '<div class="cc-top"><span class="av">' + esc((c.name || '?')[0]) + '</span><div><h3>' + esc(c.name) + '</h3><small>' + (c.car ? esc(c.car) + ' · ' : '') + (k.first ? 'Customer since ' + esc(new Date(k.first).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })) : '') + ' · ' + (c.visits || 0) + ' visit' + (c.visits === 1 ? '' : 's') + (k.follows ? ' · Follows you' : '') + '</small></div></div>' +
            '<div class="bz-row">' + (k.chat ? '<button type="button" class="bz-btn bz-small" data-cc="msg">Message</button>' : '') + '<button type="button" class="bz-btn soft bz-small" data-cc="remind">Remind them when it’s due</button></div><div class="cc-x"></div>' +
            '<h4>YOUR NOTE <small>only your team sees it</small></h4><label class="bz-f" style="margin:0"><span class="bz-sr">Note about ' + esc(c.name) + '</span><textarea id="ccNote" maxlength="1000" rows="2" placeholder="Prefers texts after 5 PM. Always asks for the old parts back.">' + esc(k.note || '') + '</textarea></label><div class="bz-row"><button type="button" class="bz-btn soft bz-small" data-cc="note">Save note</button></div>' +
            '<h4>VISITS</h4>' + ((k.visits || []).length ? k.visits.slice(0, 20).map(function (v) { return '<div class="est"><span>' + esc(day(v.at)) + ' · ' + esc(v.service) + (v.car ? ' · ' + esc(v.car) : '') + '</span><b>' + esc(v.stage === 'ready' ? 'Ready' : ST[v.status] || v.status) + '</b></div>'; }).join('') : '<p class="hq-fine">No bookings yet.</p>') +
            ((k.reports || []).length ? '<h4>PHOTO REPORTS</h4>' + k.reports.slice(0, 10).map(function (rp) { return '<div class="est"><span>' + esc(day(rp.at)) + ' ' + tags(rp.items) + '</span><b>' + (rp.answer ? (rp.answer.yes || []).length ? 'Yes to ' + rp.answer.yes.length : 'Not now' : 'No answer yet') + '</b></div>'; }).join('') : '') +
            ((k.offers || []).length ? '<h4>OFFERS</h4>' + k.offers.slice(0, 10).map(function (o) { return '<div class="est"><span>' + esc(day(o.at)) + ' · ' + esc(o.title || 'Offer') + ' · ' + money(o.total) + '</span><b>' + esc(o.status === 'accepted' ? 'Accepted' : o.status === 'declined' ? 'No thanks' : 'Open') + '</b></div>'; }).join('') : '') +
            ((k.reminders || []).length ? '<h4>REMINDERS</h4>' + k.reminders.map(function (rm) { return '<div class="est"><span>' + esc(rm.service) + '</span><b>' + (rm.status === 'sent' ? 'Sent' : 'Due ' + esc(day(rm.due + 'T12:00:00'))) + '</b></div>'; }).join('') : '') +
            '<div class="bz-msg" id="ccM" role="status"></div></div>';
          box.onclick = async function (e) {
            var bt = e.target.closest('[data-cc]'); if (!bt) return; var a = bt.getAttribute('data-cc'), m = box.querySelector('#ccM');
            if (a === 'back') { box.onclick = listClick; listView(); return; }
            if (a === 'msg') { go('messages', k.chat); return; }
            if (a === 'note') { var y = await sb.rpc('customer_note_save', { b: cur.id, d: d, txt: box.querySelector('#ccNote').value }); m.className = y.error ? 'bz-msg bad' : 'bz-msg good'; m.textContent = y.error ? 'That didn’t save. Please try again.' : 'Note saved.'; if (!y.error) c.has_note = !!box.querySelector('#ccNote').value.trim(); return; }
            if (a === 'remind') { box.querySelector('.cc-x').innerHTML = '<div class="ap-rem"><label class="bz-f"><span>Remind them about</span><input data-rs maxlength="80" value="Oil change"></label><label class="bz-f"><span>When</span><select data-rm><option value="3">In 3 months</option><option value="6" selected>In 6 months</option><option value="12">In 1 year</option></select></label><button type="button" class="bz-btn bz-small" data-cc="remind-go">Save reminder</button></div>'; return; }
            if (a === 'remind-go') { var y2 = await sb.rpc('remind_add', { b: cur.id, d: d, svc: box.querySelector('[data-rs]').value, car: c.car || null, months: +box.querySelector('[data-rm]').value }); if (y2.error) { m.className = 'bz-msg bad'; m.textContent = (y2.error.message || '').replace(/^.*?:\s*/, ''); return; } cardView(d); return; }
          };
        };
        var listClick = function (e) { var r2 = e.target.closest('[data-d]'); if (r2) cardView(r2.getAttribute('data-d')); };
        box.onclick = listClick;
        if (openD) cardView(openD); else listView();
      }
      // Come back when it's due (picture 428 idea 3, PRO): one reminder per customer and service, sent on the day it's due.
      async function serviceReminders(box) {
        if (!proOf(cur)) { box.innerHTML = '<div class="hq-card"><h4>SERVICE REMINDERS <span class="pro-tag">PRO</span></h4><p class="hq-fine" style="margin-top:0">After a visit, save “Oil change in 6 months”. On that day we send the driver “Time for your next oil change? Book with us.” in their Carvessa messages and by email.</p>' + (cur.role === 'owner' ? '<button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>' : '') + '</div>'; return; }
        var [rr, cu] = await Promise.all([
          sb.from('service_reminders').select('id, driver, service, car, due_on, status, sent_at, created_at').eq('business_id', cur.id).order('due_on').limit(200),
          sb.rpc('biz_customers', { b: cur.id })
        ]);
        var list = rr.data || [], people = cu.data || [], nameOf = {};
        people.forEach(function (p) { nameOf[p.driver] = p.name; });
        var waiting = list.filter(function (r) { return r.status === 'waiting'; }), sent = list.filter(function (r) { return r.status === 'sent'; });
        var day = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
        box.innerHTML = '<div class="hq-card sr-card"><h4>SERVICE REMINDERS</h4><p class="hq-fine" style="margin-top:0">On the day it’s due, we send “Time for your next oil change? Book with us.” in their Carvessa messages and by email. At most one a month per customer. They can stop it any time.</p>' +
          (waiting.length ? waiting.map(function (r) { return '<div class="sr-row"><div><b>' + esc(nameOf[r.driver] || 'Customer') + ' · ' + esc(r.service) + '</b><small>' + (r.car ? esc(r.car) + ' · ' : '') + 'Due ' + esc(day(r.due_on)) + '</small></div><button type="button" class="linkish" data-sr-x="' + r.id + '">Cancel</button></div>'; }).join('') : '<p class="hq-fine">No reminders waiting.</p>') +
          (sent.length ? '<p class="hq-fine">' + sent.length + ' sent so far.</p>' : '') +
          (people.length ? '<details class="sr-add"><summary>＋ Add a reminder</summary><div class="lc-form"><label class="bz-f"><span>Customer</span><select id="srWho"><option value="">Pick a customer</option>' + people.map(function (p, i) { return '<option value="' + i + '">' + esc(p.name) + (p.car ? ' · ' + esc(p.car) : '') + '</option>'; }).join('') + '</select></label>' +
            '<label class="bz-f"><span>Remind them about</span><input id="srSvc" maxlength="80" value="Oil change"></label><label class="bz-f"><span>When</span><select id="srWhen"><option value="3">In 3 months</option><option value="6" selected>In 6 months</option><option value="12">In 1 year</option></select></label></div>' +
            '<div class="bz-row"><button type="button" class="bz-btn bz-small" id="srGo">Save reminder</button></div><div class="bz-msg" id="srM" role="status"></div></details>' : '<p class="hq-fine">Customers who message you, book, or follow you with messages on can get reminders. Bookings: tap “Remind them when it’s due” after they come in.</p>') + '</div>';
        box.onclick = async function (e) {
          var x = e.target.closest('[data-sr-x]');
          if (x) { if (!confirm('Cancel this reminder?')) return; await sb.rpc('remind_cancel', { r: x.getAttribute('data-sr-x') }); serviceReminders(box); return; }
          if (e.target.id !== 'srGo') return;
          var m = box.querySelector('#srM'), i = box.querySelector('#srWho').value; m.className = 'bz-msg bad';
          if (i === '') { m.textContent = 'Pick a customer.'; return; }
          var y = await sb.rpc('remind_add', { b: cur.id, d: people[+i].driver, svc: box.querySelector('#srSvc').value, car: people[+i].car || null, months: +box.querySelector('#srWhen').value });
          if (y.error) { m.textContent = (y.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save.'; return; }
          serviceReminders(box);
        };
      }
      // Drivers ask, shops answer (Nov 20, 2026): open price requests near this page.
      async function requests(el) {
        el.innerHTML = '<div class="hq-load">Loading…</div>';
        var KW = { repair: 'repair or pre-purchase inspection', tires: 'tire', body: 'body shop', detail: 'detailing', tow: 'towing', insurance: 'insurance quote', dealer: 'car', credit_union: 'car loan' };
        if (cur.status !== 'live') { el.innerHTML = head('PRICE REQUESTS', 'Drivers asking for a price') + '<div class="hq-note">Requests show here once your page is live.</div>'; return; }
        if (cur.lat == null) { el.innerHTML = head('PRICE REQUESTS', 'Drivers asking for a price') + '<div class="hq-note">Add your street address in My page so we can show you requests near you.</div>'; return; }
        var r = await sb.rpc('biz_requests_near', { b: cur.id }), list = r.data || [];
        // Lenders and insurance answer with a message (rates, quote, next steps), never a shop-style price offer
        // (loan and insurance terms have their own rules; Dec 16, 2026).
        var talkOnly = cur.kind === 'credit_union' || cur.kind === 'insurance';
        el.innerHTML = head(talkOnly ? 'REQUESTS' : 'PRICE REQUESTS', cur.kind === 'credit_union' ? 'Drivers asking about a car loan' : cur.kind === 'insurance' ? 'Drivers asking for an insurance quote' : 'Drivers asking for a price', list.length ? list.length + ' near you' : '') +
          '<p class="hq-fine">Drivers near you who need ' + (KW[cur.kind] || 'car') + ' help. You see their first name, car and area, never their phone or email. ' + (talkOnly ? 'Answer with a short message: what you offer and the next step. Send them to your own secure site or branch for applications; never ask for a Social Security number, bank details or documents in Carvessa.' : 'Answer with a price; the first good answer often wins.') + ' Requests stay open 3 days.</p>' +
          (list.length ? list.map(function (x) {
            var hi = 'Hi ' + (x.driver_name === 'Carvessa member' ? 'there' : esc(x.driver_name.split(' ')[0])) + '! ';
            return '<div class="hq-card rq" data-r="' + x.id + '"><div class="hq-ch"><b>' + esc(x.car || 'Car not given') + '</b><small class="hq-fine" style="margin:0">' + esc(x.place || '') + ' · ' + (x.dist < 1 ? 'under 1' : Math.round(x.dist)) + ' mi · ' + when(x.created_at) + '</small></div>' +
              '<div class="rq-tags">' + (x.miles ? '<span>' + Number(x.miles).toLocaleString('en-US') + ' mi</span>' : '') + (x.vin ? '<span>VIN ' + esc(x.vin) + '</span>' : '') + (x.own_parts ? '<span class="own">May bring their own parts</span>' : '') + '</div>' +
              (x.kind === 'inspect' ? '<span class="bz-pill live" style="margin-top:6px;display:inline-block">Check before buying' + (x.vin ? ' · VIN ' + esc(x.vin) : '') + '</span>' : x.kind === 'loan' ? '<span class="bz-pill live" style="margin-top:6px;display:inline-block">Car loan question</span>' : x.kind === 'sell' ? '<span class="bz-pill live" style="margin-top:6px;display:inline-block">Wants to sell this car · make an offer</span>' : '') +
              '<p style="margin:4px 0 6px">' + esc(x.need) + '</p>' + mediaHtml(x) + '<small class="hq-fine">' + esc(x.driver_name) + (x.answers ? ' · ' + x.answers + (talkOnly ? ' business' + (x.answers > 1 ? 'es' : '') : ' shop' + (x.answers > 1 ? 's' : '')) + ' answered' : ' · no answers yet') + ' · sent to the closest ' + (talkOnly ? 'businesses' : 'shops') + ' only</small>' +
              (x.chat_id ? '<div class="bz-row"><button type="button" class="bz-btn soft bz-small" data-chat="' + x.chat_id + '">' + icon('check', 16) + 'You answered · open the chat</button></div>' :
                '<div class="rq-f"><label class="bz-f"><span>Message</span><textarea class="rqB" maxlength="1000">' + hi + (x.kind === 'sell' ? 'We’d like to make an offer on your car. ' : 'We can help with this. ') + '</textarea></label>' +
                (talkOnly ? '' : '<div class="bz-chips rq-how"><button type="button" class="on" data-how="est">' + (x.kind === 'sell' ? 'Send an offer' : 'Send a written estimate') + '</button><button type="button" data-how="msg">Message only (need to see it first)</button></div>') +
                (talkOnly ? '' : '<div class="rq-of"></div>') + '<div class="rq-only"' + (talkOnly ? '' : ' hidden') + '><div class="bz-row"><button type="button" class="bz-btn" data-send="' + x.id + '">Send my message</button></div></div><div class="bz-msg rq-m" role="status"></div></div>') + '</div>';
          }).join('') : '<div class="hq-card"><b>No open requests near you right now.</b><p class="hq-fine" style="margin:4px 0 0">We email you when a driver nearby asks. Keep your ' + (talkOnly ? 'page and services' : 'services and prices') + ' up to date so drivers pick you.</p></div>');
        var fail = function (x) { return /isn.t open/.test(x.error.message) ? 'This request just closed.' : /short answer/.test(x.error.message) ? 'Please write a short answer or a price.' : /line/.test(x.error.message) ? x.error.message : 'That didn’t send. Please try again.'; };
        [].forEach.call(el.querySelectorAll('.rq-of'), function (host) {
          var card = host.closest('.rq'), rid = card.getAttribute('data-r'), it = list.filter(function (y) { return y.id === rid; })[0];
          offerBuilder(host, async function (offer) {
            var x = await sb.rpc('biz_request_answer', { r: rid, b: cur.id, body: card.querySelector('.rqB').value, price: null, note: null, offer: offer });
            if (x.error) return fail(x);
            go('messages', x.data);
          }, { button: 'Send my estimate', noCancel: true, title: it && it.kind === 'inspect' ? 'Pre-purchase inspection' : '', first: it && it.kind === 'inspect' ? 'Inspection: test drive, lift check, code scan, photos' : '' });
        });
        el.onclick = async function (e) {
          var c = e.target.closest('[data-chat]'); if (c) { go('messages', c.getAttribute('data-chat')); return; }
          var hw = e.target.closest('[data-how]');
          if (hw) { var cd = hw.closest('.rq'), est = hw.getAttribute('data-how') === 'est'; [].forEach.call(hw.parentNode.children, function (z) { z.className = z === hw ? 'on' : ''; }); cd.querySelector('.rq-of').hidden = !est; cd.querySelector('.rq-only').hidden = est; return; }
          var sbtn = e.target.closest('[data-send]'); if (!sbtn) return;
          var card = sbtn.closest('.rq'), m = card.querySelector('.rq-m');
          m.className = 'bz-msg'; m.textContent = 'Sending…'; sbtn.disabled = true;
          var x = await sb.rpc('biz_request_answer', { r: sbtn.getAttribute('data-send'), b: cur.id, body: card.querySelector('.rqB').value, price: null, note: null, offer: null });
          sbtn.disabled = false;
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = fail(x); return; }
          go('messages', x.data);
        };
      }
      async function myPage(el, focus) {
        var main = cur.group_id ? pages.filter(function (p) { return p.id === cur.group_id; })[0] : null;
        el.innerHTML = head('MY PAGE', 'What drivers see') + (cur.group_id ? '<div class="hq-card lc-shared"><b>' + esc(cur.loc_name) + ' is one of your locations.</b> Its address, hours, phone and photos are its own. The name, logo, color and design come from your main location' + (main ? ' (' + esc(pageName(main)) + ')' : '') + '. Services and prices are shared: a change here changes every location.' + (main ? '<div class="bz-row"><button type="button" class="bz-btn soft bz-small" id="lcMain">Open the main location</button></div>' : '') + '</div>' : '') + '<p class="hq-fine">Changing your name, address or phone sends your page to us for a quick check.</p><div id="hqForm"></div><div id="hqMoreBox" style="margin-top:16px"></div>';
        if (main) el.querySelector('#lcMain').onclick = function () { cur = main; PHOTO_MAX = proOf(cur) ? 200 : 10; go('page'); };
        var svcBiz = cur.group_id || cur.id;
        var s = await sb.from('business_services').select('*').eq('business_id', svcBiz).order('sort');
        form(cur, s.data || [], async function (row, svcs) {
          var x = await sb.from('businesses').update(row).eq('id', cur.id).select(MINE).single(); if (x.error) throw x.error;
          await saveServices(svcBiz, svcs);
          if (prBox) priceRanges(prBox, svcBiz, svcs);
          var was = cur.status; Object.assign(cur, x.data);
          var m = el.querySelector('#fMsg'); m.className = 'bz-msg good';
          m.textContent = cur.status === 'pending' && was === 'live' ? 'Saved. You changed your name, address or phone, so we’ll check it again before it shows.' : 'Saved.';
          if (arguments[2]) setTimeout(function () { if (m.textContent === 'Saved.') m.textContent = ''; }, 1800);
          var pkEl = shell.querySelector('a.hq-pick'); if (pkEl) pkEl.firstChild.textContent = cur.name;
        }, el.querySelector('#hqForm'));
        moreEditor(el.querySelector('#hqMoreBox'), cur);
        var prBox = null;
        if (PR_KINDS.indexOf(cur.kind) >= 0 && el.querySelector('#hqMoreBox')) { prBox = document.createElement('div'); prBox.id = 'hqPr'; prBox.className = 'hq-card pr-ed'; el.querySelector('#hqMoreBox').insertAdjacentElement('beforebegin', prBox); priceRanges(prBox, svcBiz, s.data || []); }
        if (cur.group_id) { var fn = el.querySelector('#fName'); if (fn) { fn.readOnly = true; fn.title = 'Change the name on your main location.'; } }
        if (focus) setTimeout(function () { var fh = el.querySelector('#hqForm'), f = (focus !== 'hqXtra' && fh && fh._go ? fh._go(focus === 'fHours' ? 'fWeek' : focus) : null) || el.querySelector('#' + focus); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (f.focus && /INPUT|TEXTAREA/.test(f.tagName)) f.focus(); } }, 200);
      }
      // ---------- Your cars (dealers only, picture 412 A + B) ----------
      // ---------- Free and Pro (Dec 18, 2026; picture 419) ----------
      var STYLES = ['white', 'gray', 'showroom', 'brand'], STYLE_NAME = { white: 'White', gray: 'Light gray', showroom: 'Showroom', brand: 'My color' };
      function proLock(why, list) {
        return '<div class="pro-lock"><span class="pro-tag">PRO</span><p>' + why + '</p>' + (list ? '<ul>' + list.map(function (x) { return '<li>✓ ' + x + '</li>'; }).join('') + '</ul>' : '') +
          (cur.role === 'owner' ? '<button type="button" class="bz-btn" data-tab="plan">See ' + PLAN_OF(cur).name + ' · $' + PLAN_OF(cur).year + ' a year</button>' : '<p class="hq-fine">Only the page owner can turn on Pro.</p>') + '</div>';
      }
      // Line today (picture 430 idea 1): drivers who held a spot. Here = check in (starts the car-ready tracker).
      async function lineCard(box) {
        if (!proOf(cur)) { box.innerHTML = '<div class="hq-ch"><b>Line today</b></div>' + proMini('Get in line: walk-ins scan your window sign and hold a spot. You check them in here.'); return; }
        var r = await sb.from('business_line').select('id, driver_name, car, created_at').eq('business_id', cur.id).eq('status', 'waiting').gte('created_at', new Date(Date.now() - 12 * 3600e3).toISOString()).order('created_at');
        var list = r.data || [], t = function (iso) { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
        var on = lineOpen(Object.assign({}, cur, { status: cur.status }));
        // Tell them to print the window sign until they have (Dec 20, 2026): walk-ins only find the line if the sign is on the door.
        var printed = null; try { printed = localStorage.getItem('carvessa:signprinted:' + cur.id); } catch (e) { /* private mode */ }
        var nudge = printed ? '' : '<div class="ls-nudge">' + icon('print', 20) + '<div><b>Step 1: print your window sign</b><small>Walk-ins scan it to get in line. Print it on regular paper and tape it to your door or window.</small></div><a class="bz-btn bz-small" href="/business/flyer/?line=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">Print my sign</a></div>';
        box.innerHTML = nudge + '<div class="hq-ch"><b>Line today' + (list.length ? ' · ' + list.length : '') + '</b><span class="ln-top"><a class="linkish" href="/business/flyer/?line=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">' + icon('print', 14) + ' Window sign</a><button type="button" class="linkish" data-ln="refresh">Refresh</button></span></div>' +
          (list.length ? list.map(function (x, i) { return '<div class="ln-row" data-l="' + x.id + '"><span class="ln-n">' + (i + 1) + '</span><div><b>' + esc(x.driver_name) + (x.car ? ' · ' + esc(x.car) : '') + '</b><small>Held a spot at ' + t(x.created_at) + '</small></div><div class="ln-b"><button type="button" class="bz-btn bz-small" data-ln="here">Here · check in</button><button type="button" class="bz-btn soft bz-small" data-ln="call">Tell them to come in</button><button type="button" class="linkish" data-ln="remove" aria-label="Take ' + esc(x.driver_name) + ' off the line">Remove</button></div></div>'; }).join('')
            : '<p class="hq-fine" style="margin:4px 0 0">' + (on ? 'No one in line. Drivers see “Get in line” on your page while your wait time shows.' : 'Set a wait time above and drivers can hold a spot from your page. “No walk-ins” turns the line off.') + '</p>') +
          '<div class="bz-msg" role="status"></div>';
        box.onclick = async function (e) {
          var bt = e.target.closest('[data-ln]'); if (!bt) return;
          var a = bt.getAttribute('data-ln'), row = bt.closest('[data-l]'), m = box.querySelector('.bz-msg');
          if (a === 'refresh') { lineCard(box); return; }
          if (a === 'remove' && !confirm('Take them off the line?')) return;
          bt.disabled = true;
          var y = await sb.rpc('line_shop', { l: row.getAttribute('data-l'), action: a });
          if (y.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = (y.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t work.'; return; }
          await lineCard(box); if (document.getElementById('tdAppts')) todayAppts(document.getElementById('tdAppts')); var m2 = box.querySelector('.bz-msg');
          m2.className = 'bz-msg good'; m2.textContent = a === 'here' ? (document.getElementById('tdAppts') ? 'Checked in. They’re in Today’s cars: tap each step as you go.' : 'Checked in. Find them in Today (or Appointments) to move the tracker along.') : a === 'call' ? (y.data && y.data.ok === false ? 'They turned off messages from you.' : 'Sent: “We’re ready for you. Come on in!”') : 'Taken off the line.';
        };
      }
      // Price ranges editor (picture 431 A): low–high per service and size, plus 'What changes the price?'.
      async function priceRanges(box, G, svcList) {
        var names = (svcList || []).map(function (x) { return String(x.name || '').trim(); }).filter(Boolean);
        var can = cur.role !== 'front' && !cur.group_id;
        var r = await sb.from('business_price_ranges').select('*').eq('business_id', G), have = {};
        (r.data || []).forEach(function (x) { have[x.service.toLowerCase()] = x; });
        var num = function (v) { return v == null ? '' : String(+v); };
        box.innerHTML = '<h4>' + icon('tag', 16) + ' PRICE RANGES <small>optional · free</small></h4>' +
          '<p class="hq-fine" style="margin-top:0">Drivers want a number before they call. Add your own low–high price; add sizes if the price changes with the car. Your page shows it as “Estimate from this shop” and “final price at the shop”. Carvessa never makes up prices.</p>' +
          (!names.length ? '<p class="hq-fine">Add your services above first, then come back here.</p>' :
          (cur.group_id ? '<p class="hq-fine">Prices are shared by all your locations. Change them on your main location.</p>' : '') +
          names.map(function (n, i) { var h = have[n.toLowerCase()] || {}, any = prSpan(h);
            return '<details class="pr-svc"' + (any ? '' : '') + '><summary><b>' + esc(n) + '</b><span>' + (any ? prText(any[0], any[1]) : 'No range yet') + '</span></summary>' +
              '<div class="pr-grid"><span></span><small>Low $</small><small>High $</small>' + PR_SIZES.map(function (z) { return '<span>' + z[1] + (z[0] === 'car' ? '' : ' <em>(optional)</em>') + '</span><input inputmode="decimal" data-pi="' + i + '" data-pk="' + z[0] + '_lo" value="' + num(h[z[0] + '_lo']) + '" aria-label="' + esc(n) + ', ' + z[1] + ', low price"' + (can ? '' : ' disabled') + '><input inputmode="decimal" data-pi="' + i + '" data-pk="' + z[0] + '_hi" value="' + num(h[z[0] + '_hi']) + '" aria-label="' + esc(n) + ', ' + z[1] + ', high price"' + (can ? '' : ' disabled') + '>'; }).join('') + '</div>' +
              '<label class="bz-f" style="margin:8px 0 0"><span>What changes the price? (optional)</span><input data-pi="' + i + '" data-pk="extra" maxlength="120" placeholder="Rotors, if they’re worn: +$90–$140" value="' + esc(h.extra || '') + '"' + (can ? '' : ' disabled') + '></label></details>'; }).join('') +
          (can ? '<div class="bz-row"><button type="button" class="bz-btn bz-small" id="prSave">Save price ranges</button></div>' : (cur.group_id ? '' : '<p class="hq-fine">Only the owner or a manager can change prices.</p>'))) +
          '<div class="bz-msg" role="status"></div>';
        var sv = box.querySelector('#prSave'); if (!sv) return;
        sv.onclick = async function () {
          var m = box.querySelector('.bz-msg'), rows = [], bad = '';
          names.forEach(function (n, i) {
            var row = { business_id: G, service: n }, get = function (k) { var v = box.querySelector('[data-pi="' + i + '"][data-pk="' + k + '"]').value.replace(/[$,\s]/g, ''); return v === '' ? null : Number(v); };
            PR_SIZES.forEach(function (z) { var lo = get(z[0] + '_lo'), hi = get(z[0] + '_hi');
              if (lo != null && hi == null) hi = lo; if (hi != null && lo == null) lo = hi;
              if ((lo != null && (isNaN(lo) || lo < 0 || lo >= 100000)) || (hi != null && (isNaN(hi) || hi >= 100000))) bad = bad || n + ': use plain numbers, like 149.';
              else if (lo != null && lo > hi) bad = bad || n + ': the low price is higher than the high price.';
              row[z[0] + '_lo'] = lo; row[z[0] + '_hi'] = hi; });
            row.extra = box.querySelector('[data-pi="' + i + '"][data-pk="extra"]').value.trim().slice(0, 120) || null;
            if (prSpan(row)) rows.push(row);
          });
          m.className = 'bz-msg bad'; if (bad) { m.textContent = bad; return; }
          sv.disabled = true;
          var d = await sb.from('business_price_ranges').delete().eq('business_id', G);
          var y = d.error ? d : rows.length ? await sb.from('business_price_ranges').insert(rows) : { error: null };
          sv.disabled = false;
          if (y.error) { m.textContent = 'That didn’t save. Please try again.'; return; }
          await priceRanges(box, G, svcList); var m2 = box.querySelector('.bz-msg'); m2.className = 'bz-msg good'; m2.textContent = rows.length ? 'Saved. ' + rows.length + ' price range' + (rows.length === 1 ? '' : 's') + ' show on your page.' : 'Saved. No price ranges show on your page.';
        };
      }
      // Front desk 'Today' screen (picture 434 idea 1, FREE): line, today's cars with the tracker, wait and closed in one place.
      async function todayScreen(el) {
        el.innerHTML = head('FRONT DESK', 'Today', new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })) +
          '<div class="td-grid"><div class="td-col"><div class="hq-card hq-line" id="hqLine"></div><div class="hq-card td-appts" id="tdAppts"></div></div>' +
          '<div class="td-col"><div class="hq-card hq-wait" id="hqWait"></div><div class="hq-card hq-closed" id="hqClosed"></div></div></div>' +
          '<p class="hq-fine">Updates by itself every minute. Leave it open on a tablet or computer by the counter.</p>';
        waitCard(el.querySelector('#hqWait')); closedCard(el.querySelector('#hqClosed')); lineCard(el.querySelector('#hqLine')); todayAppts(el.querySelector('#tdAppts'));
        var tick = setInterval(function () {
          if (!el.isConnected || !el.querySelector('#tdAppts')) { clearInterval(tick); return; }
          if (el.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; // don't redraw while typing
          lineCard(el.querySelector('#hqLine')); todayAppts(el.querySelector('#tdAppts'));
        }, 60000);
      }
      async function todayAppts(box) {
        var bk = (await sb.from('business_booking').select('tz').eq('business_id', cur.id).maybeSingle()).data, tz = (bk && bk.tz) || 'America/New_York';
        var dayOf = function (iso) { return new Date(iso).toLocaleDateString('en-CA', { timeZone: tz }); }, todayTz = dayOf(new Date().toISOString());
        var r = await sb.from('appointments').select(APCOLS).eq('business_id', cur.id).in('status', ['confirmed', 'came']).gte('starts_at', new Date(Date.now() - 20 * 3600e3).toISOString()).lte('starts_at', new Date(Date.now() + 20 * 3600e3).toISOString()).order('starts_at');
        var list = (r.data || []).filter(function (a) { return dayOf(a.starts_at) === todayTz; }), time = function (iso) { return new Date(iso).toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }); };
        var waiting = list.filter(function (a) { return a.stage !== 'ready'; }).length;
        box.innerHTML = '<div class="hq-ch"><b>Today’s cars' + (list.length ? ' · ' + list.length : '') + '</b>' + (list.length ? '<span class="hq-fine" style="margin:0">' + (waiting ? waiting + ' not ready yet' : 'All ready') + '</span>' : '') + '</div>' +
          (list.length ? list.map(function (a) { var at = STAGES.map(function (x) { return x[0]; }).indexOf(a.stage);
            return '<div class="td-row" data-a="' + a.id + '"><div class="td-who"><b>' + esc(time(a.starts_at)) + ' · ' + esc(a.driver_name) + '</b><small>' + esc(a.service) + (a.car ? ' · ' + esc(a.car) : '') + '</small></div>' +
              (!proOf(cur) ? proMini('Car-ready tracker: one tap tells the customer where their car is.') : '<div class="ap-trk" role="group" aria-label="Tell ' + esc(a.driver_name) + ' where their car is">' + STAGES.map(function (x, i) { return '<button type="button" class="ap-st' + (i <= at ? ' done' : '') + (i === at ? ' now' : '') + '" data-tst="' + x[0] + '" aria-pressed="' + (i === at) + '">' + x[1] + '</button>'; }).join('') + '</div>') + '<div class="bz-msg" role="status"></div></div>'; }).join('')
            : '<p class="hq-fine" style="margin:4px 0 0">No booked cars today. Walk-ins you check in from the line show up here.</p>');
        box.onclick = async function (e) {
          var bt = e.target.closest('[data-tst]'); if (!bt) return;
          var row = bt.closest('[data-a]'), m = row.querySelector('.bz-msg'), a = list.filter(function (x) { return x.id === row.getAttribute('data-a'); })[0];
          bt.disabled = true; m.className = 'bz-msg'; m.textContent = 'Telling ' + a.driver_name + '…';
          var x = await sb.rpc('appt_stage', { a: a.id, st: bt.getAttribute('data-tst') });
          if (x.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = (x.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save.'; return; }
          await todayAppts(box); var r2 = box.querySelector('[data-a="' + a.id + '"] .bz-msg'); if (r2) { r2.className = 'bz-msg good'; r2.textContent = 'Sent to ' + a.driver_name + '.'; }
        };
      }
      // Closed days card on Home (picture 430 idea 4, FREE): 'Closed today' in one tap, or pick future days with a short note.
      function closedCard(box) {
        var list = (cur.closed_days || []).filter(function (x) { return x.d >= today(); }), t = today(), shut = !!closedOn(cur, t);
        box.innerHTML = '<div class="hq-ch"><b>' + icon('cal', 18) + ' Closed days</b>' + (shut ? '<span class="hq-c wait">Closed today</span>' : '') + '</div>' +
          '<p class="hq-fine" style="margin:4px 0 8px">Holiday, family day or bad weather? Your page says “Closed”, booking skips the day' + (WAIT_KINDS.indexOf(cur.kind) >= 0 ? ', and the wait time and line turn off' : '') + '.</p>' +
          '<div class="bz-row"><button type="button" class="bz-btn ' + (shut ? 'soft ' : '') + 'bz-small" data-cd="today">' + (shut ? 'We’re open today after all' : 'We’re closed today') + '</button><button type="button" class="linkish" data-cd="add">＋ Add a closed day</button></div>' +
          (function () { var hs = holidaysSoon(120).filter(function (h) { return !closedOn(cur, h[0]); }).slice(0, 5); return hs.length ? '<div class="cd-hol"><b>Holidays coming up</b><span class="hq-fine">Tap the ones you close for.</span><div class="bz-chips">' + hs.map(function (h) { return '<button type="button" data-hol="' + h[0] + '" data-holn="' + esc(h[1]) + '">' + esc(h[1]) + ' · ' + esc(shortDay(h[0])) + '</button>'; }).join('') + '</div></div>' : ''; })() +
          '<div class="cd-add" hidden><div class="bz-two"><label class="bz-f"><span>Day</span><input type="date" id="cdDay" min="' + t + '" max="' + addDays(400) + '"></label><label class="bz-f"><span>Note (optional)</span><input id="cdNote" maxlength="60" placeholder="Christmas"></label></div><button type="button" class="bz-btn bz-small" data-cd="save">Save closed day</button></div>' +
          (list.length ? '<div class="cd-list">' + list.map(function (x) { return '<div class="cd-it"><span><b>' + esc(x.d === t ? 'Today' : shortDay(x.d)) + '</b>' + (x.n ? ' · ' + esc(x.n) : '') + '</span><button type="button" class="qr-x" data-cdx="' + x.d + '" aria-label="Open again on ' + esc(shortDay(x.d)) + '">✕</button></div>'; }).join('') + '</div>' : '') +
          '<div class="bz-msg" role="status"></div>';
        var save = async function (days, said) {
          var m = box.querySelector('.bz-msg'), x = await sb.rpc('biz_set_closed', { b: cur.id, days: days });
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = (x.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save. Please try again.'; return; }
          cur.closed_days = x.data || []; closedCard(box); var m2 = box.querySelector('.bz-msg'); m2.className = 'bz-msg good'; m2.textContent = said;
          var wb = document.getElementById('hqWait'); if (wb) waitCard(wb); var lb = document.getElementById('hqLine'); if (lb) lineCard(lb);
        };
        box.onclick = function (e) {
          var b2 = e.target.closest('[data-cd],[data-cdx],[data-hol]'); if (!b2) return;
          var a = b2.getAttribute('data-cd'), dx = b2.getAttribute('data-cdx');
          if (b2.hasAttribute('data-hol')) { var hd = b2.getAttribute('data-hol'), hn = b2.getAttribute('data-holn'); save(list.filter(function (x) { return x.d !== hd; }).concat([{ d: hd, n: hn }]), 'Saved. Closed ' + shortDay(hd) + ' · ' + hn + '.'); return; }
          if (dx) { save(list.filter(function (x) { return x.d !== dx; }), 'Open again on ' + (dx === t ? 'today' : shortDay(dx)) + '.'); return; }
          if (a === 'add') { var f = box.querySelector('.cd-add'); f.hidden = !f.hidden; if (!f.hidden) box.querySelector('#cdDay').focus(); return; }
          if (a === 'today') { save(shut ? list.filter(function (x) { return x.d !== t; }) : list.concat([{ d: t }]), shut ? 'You’re open today. Your page shows your hours again.' : 'Done. Your page says “Closed today”.'); return; }
          if (a === 'save') {
            var d = box.querySelector('#cdDay').value, n = box.querySelector('#cdNote').value.trim(), m = box.querySelector('.bz-msg');
            if (!d || d < t) { m.className = 'bz-msg bad'; m.textContent = 'Pick a day from today on.'; return; }
            save(list.filter(function (x) { return x.d !== d; }).concat([{ d: d, n: n }]), 'Saved. Closed ' + (d === t ? 'today' : shortDay(d)) + '.');
          }
        };
      }
      // Live wait time card on Home (picture 428 idea 4, FREE): one tap; drivers see it for 2 hours.
      function waitCard(box) {
        var W = [[0, 'No wait'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60+ min'], [-1, 'No walk-ins']];
        var draw = function () {
          if (!proOf(cur)) { box.innerHTML = '<div class="hq-ch"><b>Wait right now</b></div>' + proMini('Show walk-ins today’s wait on your page, and let them hold a spot in line from their phone.'); return; }
          var w = waitOf(cur);
          if (closedToday(cur)) { box.innerHTML = '<div class="hq-ch"><b>Wait right now</b></div><p class="hq-fine" style="margin:4px 0 0">You marked today as closed, so drivers don’t see a wait time or a line. Tap “We’re open today after all” below to turn them back on.</p>'; return; }
          box.innerHTML = '<div class="hq-ch"><b>Wait right now</b>' + (w ? '<span class="hq-wnow ' + w.cls + '">' + esc(w.text.replace('Wait now: ', '')) + '</span>' : '') + '</div>' +
            '<p class="hq-fine" style="margin:2px 0 8px">' + (w ? esc(w.ago) + '. It hides by itself after 2 hours, so tap again when it changes.' : 'Tap the wait for walk-ins. Drivers see it on your page for 2 hours.') + '</p>' +
            '<div class="bz-chips hq-wchips" role="group" aria-label="Wait right now">' + W.map(function (x) { var on = w && cur.wait_min === x[0]; return '<button type="button" data-w="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + x[1] + '</button>'; }).join('') +
            (w ? '<button type="button" data-w="clear" class="hq-wclr">Hide it</button>' : '') + '</div><div class="bz-msg" role="status"></div>';
        };
        draw();
        box.onclick = async function (e) {
          var t = e.target.closest('[data-w]'); if (!t) return;
          var v = t.getAttribute('data-w'), m = v === 'clear' ? null : +v, msg = box.querySelector('.bz-msg');
          t.disabled = true;
          var x = await sb.rpc('biz_set_wait', { b: cur.id, m: m });
          if (x.error) { t.disabled = false; msg.className = 'bz-msg bad'; msg.textContent = 'That didn’t save. Please try again.'; return; }
          cur.wait_min = m; cur.wait_at = x.data || null; draw();
          var lb = shell.querySelector('#hqLine'); if (lb) lineCard(lb);
          var m2 = box.querySelector('.bz-msg'); m2.className = 'bz-msg good'; m2.textContent = m === null ? 'Hidden from your page.' : 'Saved. Drivers see it now.';
        };
      }
      // ---------- Locations (picture 427 A, Dec 18, 2026): Pro pages add up to 4 more locations ----------
      async function hqLocations(el) {
        var mainId = cur.group_id || cur.id, main = pages.filter(function (p) { return p.id === mainId; })[0] || cur;
        var group = pages.filter(function (p) { return p.id === mainId || p.group_id === mainId; });
        var intro = '<p class="hq-fine">Each location gets its own page with its own address, hours, phone, photos, reviews, bookings and messages. Your name, logo, color, design, services, prices, deals and team are shared.</p>';
        if (!proOf(main)) { el.innerHTML = head('LOCATIONS', 'Your locations', 'PRO') + intro + proLock('Have more than one shop? Pro gives each location its own page, up to 5.', ['Its own address, hours, phone and map pin', 'Its own reviews, bookings and messages', 'Shows on Google as its own business', 'One login, one Pro plan, one team']); return; }
        el.innerHTML = head('LOCATIONS', 'Your locations', group.length + ' of 5') + intro + '<div class="hq-load">Loading…</div>';
        var since = addDays(-29), ids = group.map(function (p) { return p.id; });
        var [st, ch, ap] = await Promise.all([
          sb.from('business_stats').select('business_id, kind, n').in('business_id', ids).in('kind', ['view', 'call', 'directions']).gte('day', since),
          sb.from('biz_chats').select('business_id, last_at, biz_seen_at, created_at').in('business_id', ids).limit(500),
          sb.from('appointments').select('business_id, created_at').in('business_id', ids).gte('created_at', since).limit(1000)
        ]);
        // All locations, last 30 days (picture 427 'All locations'): one row per location + a total.
        var views = {}, unread = {}, T = {};
        var bump = function (id, k, n) { T[id] = T[id] || { view: 0, call: 0, directions: 0, chats: 0, bookings: 0 }; T[id][k] += n; };
        (st.data || []).forEach(function (x) { bump(x.business_id, x.kind, x.n || 0); if (x.kind === 'view') views[x.business_id] = (views[x.business_id] || 0) + (x.n || 0); });
        (ch.data || []).forEach(function (c) { if (c.created_at >= since) bump(c.business_id, 'chats', 1); });
        (ap.data || []).forEach(function (a) { bump(a.business_id, 'bookings', 1); });
        (ch.data || []).forEach(function (c) { if (!c.biz_seen_at || c.last_at > c.biz_seen_at) unread[c.business_id] = (unread[c.business_id] || 0) + 1; });
        var label = function (p) { return p.loc_name || (p.id === mainId ? 'Main location' : 'Location'); };
        el.innerHTML = head('LOCATIONS', 'Your locations', group.length + ' of 5') + intro +
          '<div class="hq-card">' + group.map(function (p, i) {
            return '<div class="lc-hq' + (p.id === cur.id ? ' on' : '') + '"><span class="lc-pin" aria-hidden="true">' + (i + 1) + '</span><div><b>' + esc(label(p)) + (p.id === mainId ? ' <span class="lc-tag">Main</span>' : '') + (p.status !== 'live' ? ' <span class="lc-tag wait">' + esc(STATUS[p.status] || p.status) + '</span>' : '') + '</b>' +
              '<small>' + esc([p.address, p.city].filter(Boolean).join(', ') || 'No address yet') + (p.phone ? ' · ' + esc(p.phone) : '') + '</small><small>carvessa.app/b/' + esc(p.slug) + '</small></div>' +
              '<div class="lc-num"><span><b>' + (views[p.id] || 0) + '</b> visits</span><span><b>' + (unread[p.id] || 0) + '</b> new msg' + (unread[p.id] === 1 ? '' : 's') + '</span>' + (p.id === cur.id ? '<span class="lc-here">Viewing</span>' : '<button type="button" class="bz-btn soft bz-small" data-open="' + p.id + '">Open</button>') + '<button type="button" class="linkish" data-edit="' + p.id + '" aria-label="Edit ' + esc(label(p)) + '">Edit</button></div></div>';
          }).join('') + '</div>' +
          (group.length > 1 ? (function () {
            var K = [['view', 'Visits'], ['call', 'Calls'], ['directions', 'Directions'], ['chats', 'Messages'], ['bookings', 'Bookings']], tot = {};
            K.forEach(function (k) { tot[k[0]] = group.reduce(function (a, p) { return a + ((T[p.id] || {})[k[0]] || 0); }, 0); });
            return '<div class="hq-card lc-all"><h4>ALL LOCATIONS · LAST 30 DAYS</h4><div class="lc-tot">' + K.map(function (k) { return '<div><b>' + tot[k[0]] + '</b><small>' + k[1] + '</small></div>'; }).join('') + '</div>' +
              '<div class="lc-tbl-w"><table class="lc-tbl"><caption class="bz-sr">Numbers for each location, last 30 days</caption><thead><tr><th scope="col">Location</th>' + K.map(function (k) { return '<th scope="col">' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
              group.map(function (p) { return '<tr><th scope="row">' + esc(label(p)) + '</th>' + K.map(function (k) { return '<td>' + ((T[p.id] || {})[k[0]] || 0) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
              '<p class="hq-fine">Counts only, never who the person is. Open a location for its own monthly report.</p></div>';
          })() : '') +
          (group.length < 5 && cur.role === 'owner' ? '<div class="hq-card" id="lcAdd"><h4>ADD A LOCATION</h4><div class="lc-form">' +
            '<label class="bz-f"><span>Short name (the town or area)</span><input id="lcN" maxlength="40" placeholder="Decatur"></label>' +
            '<label class="bz-f"><span>Street address</span><input id="lcA" maxlength="120" placeholder="88 Church St" autocomplete="off"></label>' +
            '<label class="bz-f"><span>City</span><input id="lcC" maxlength="60" placeholder="Decatur, GA"></label>' +
            '<label class="bz-f"><span>Phone</span><input id="lcP" maxlength="30" inputmode="tel" placeholder="(555) 010-0102"></label></div>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="lcGo">Add this location</button></div><div class="bz-msg" id="lcM" role="status"></div>' +
            '<p class="hq-fine">We check each new address before it shows, like your first page. Then add its hours and photos in My page.</p></div>'
            : group.length >= 5 ? '<div class="hq-card"><b>You have 5 locations.</b><p class="hq-fine">That’s the most Pro holds today. Need more? Write to hello@carvessa.app.</p></div>' : '') +
          (!main.loc_name && cur.role === 'owner' ? '<div class="hq-card"><h4>NAME YOUR MAIN LOCATION</h4><p class="hq-fine" style="margin-top:0">Drivers see it in “Our locations”.</p><div class="lc-form"><label class="bz-f"><span>Short name</span><input id="lcMN" maxlength="40" placeholder="' + esc((main.city || 'Marietta').split(',')[0]) + '"></label><div class="bz-row" style="align-self:end"><button type="button" class="bz-btn soft" id="lcMGo">Save</button></div></div><div class="bz-msg" id="lcMM" role="status"></div></div>' : '') +
          '<p class="hq-fine">If Pro ends, your extra locations hide until you renew. Nothing is deleted. Deleting the main location deletes every location.</p>';
        var openP = function (id, t) { var p = pages.filter(function (x) { return x.id === id; })[0]; if (!p) return; cur = p; PHOTO_MAX = proOf(cur) ? 200 : 10; go(t); };
        el.onclick = function (e) { var o = e.target.closest('[data-open]'), ed = e.target.closest('[data-edit]'); if (o) openP(o.getAttribute('data-open'), 'overview'); if (ed) openP(ed.getAttribute('data-edit'), 'page'); };
        var mg = el.querySelector('#lcMGo');
        if (mg) mg.onclick = async function () {
          var v = el.querySelector('#lcMN').value.trim(), m = el.querySelector('#lcMM'); m.className = 'bz-msg bad';
          if (!v) { m.textContent = 'Type a short name, like the town.'; return; }
          var x = await sb.from('businesses').update({ loc_name: v }).eq('id', main.id).select('loc_name').single();
          if (x.error) { m.textContent = 'That didn’t save. Please try again.'; return; }
          main.loc_name = x.data.loc_name; hqLocations(el);
        };
        var add = el.querySelector('#lcGo');
        if (add) add.onclick = async function () {
          var v = function (k) { return el.querySelector(k).value.trim(); }, m = el.querySelector('#lcM'); m.className = 'bz-msg bad';
          if (!v('#lcN')) { m.textContent = 'Give it a short name, like the town.'; el.querySelector('#lcN').focus(); return; }
          if (!v('#lcA') || !v('#lcC')) { m.textContent = 'Add the street address and city.'; return; }
          var nm = v('#lcN'); this.disabled = true; m.className = 'bz-msg'; m.textContent = 'Adding…';
          var x = await sb.from('businesses').insert({ name: main.name, kind: main.kind, group_id: main.id, loc_name: v('#lcN'), address: v('#lcA'), city: v('#lcC'), phone: v('#lcP') || null, state: main.state, agreed_at: main.agreed_at, terms_version: main.terms_version }).select(MINE).single();
          this.disabled = false;
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = /Pro holds/.test(x.error.message) ? 'Pro holds up to 5 locations.' : /come with Pro/.test(x.error.message) ? 'More locations come with Pro.' : /short name/.test(x.error.message) ? 'Give it a short name, like the town.' : 'That didn’t save. Please try again.'; return; }
          x.data.role = 'owner'; pages.push(x.data); sortPages();
          cur = x.data; PHOTO_MAX = proOf(cur) ? 200 : 10; go('page');
          var w = document.createElement('div'); w.className = 'bz-msg good tm-welcome'; w.setAttribute('role', 'status'); w.textContent = nm + ' added. Add its hours and photos here. We’ll check the address before it shows.';
          shell.insertBefore(w, shell.querySelector('.hq-body'));
        };
      }
      // ---------- Your team (picture 426, Dec 18, 2026): Pro owners add up to 4 people ----------
      var ROLE_HELP = {
        manager: ['Manager', 'Runs the page with you.', ['Messages, requests, appointments, sales', 'Edit My page, services and photos', 'Deals and posts, your cars', 'Reply to reviews, monthly report'], ['Your plan and payments', 'Add or remove people', 'Delete the page']],
        front: ['Front desk', 'Answers customers.', ['Messages, requests, appointments', 'Record sales, deal codes, loyalty stamps', 'See reviews and customers'], ['Edit My page, deals or cars', 'Monthly report, plan, team']]
      };
      async function hqTeam(el) {
        el.innerHTML = head('YOUR TEAM', 'Team logins') + '<div class="hq-load">Loading…</div>';
        var intro = '<p class="hq-fine">Give your manager or front desk their own login. They use their own email and password, and you see who answered each message. Nobody needs your password.</p>';
        var roles = '<div class="tm-roles">' + ['manager', 'front'].map(function (k) { var R = ROLE_HELP[k]; return '<div class="tm-role"><b>' + R[0] + '</b><small>' + R[1] + '</small><ul>' + R[2].map(function (x) { return '<li class="yes">' + esc(x) + '</li>'; }).join('') + R[3].map(function (x) { return '<li class="no">' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
        if (!proOf(cur)) { el.innerHTML = head('YOUR TEAM', 'Team logins', 'PRO') + intro + proLock('Add up to 4 people, each with their own login. You choose what they can do.', ['Manager: runs the page with you', 'Front desk: answers customers', 'See who answered each message', 'Remove someone any time']) + roles; return; }
        var x = await sb.rpc('team_list', { b: cur.id }); team = x.data || []; teamFor = cur.id;
        var grp = pages.filter(function (p) { return (p.group_id || p.id) === (cur.group_id || cur.id); });
        var live = team.filter(function (m) { return m.accepted_at || new Date(m.expires_at) > new Date(); });
        var row = function (m) {
          var waiting = !m.accepted_at, old = waiting && new Date(m.expires_at) < new Date(), nm = m.name || (m.email || '').split('@')[0];
          return '<div class="tm-mem" data-mid="' + m.id + '"><span class="tm-av" aria-hidden="true">' + esc(initials(nm).slice(0, 1).toUpperCase()) + '</span><div><b>' + esc(nm) + '</b><small>' + esc(m.email || '') + (old ? ' · Invite expired' : waiting ? ' · Invite sent, not joined yet' : ' · Joined ' + esc(new Date(m.accepted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))) + '</small></div>' +
            '<label class="tm-sel"><select data-role="' + m.id + '" aria-label="Role for ' + esc(nm) + '"><option value="manager"' + (m.role === 'manager' ? ' selected' : '') + '>Manager</option><option value="front"' + (m.role === 'front' ? ' selected' : '') + '>Front desk</option></select></label>' +
            (grp.length > 1 ? '<label class="tm-sel"><select data-loc="' + m.id + '" aria-label="Where ' + esc(nm) + ' works"><option value="">Every location</option>' + grp.map(function (g) { return '<option value="' + g.id + '"' + (m.location_id === g.id ? ' selected' : '') + '>' + esc(g.loc_name || 'Main location') + ' only</option>'; }).join('') + '</select></label>' : '') +
            '<div class="tm-act">' + (waiting ? '<button type="button" class="bz-btn soft bz-small" data-copy="' + m.id + '">' + icon('copy', 14) + (old ? 'New link' : 'Copy invite link') + '</button>' : '') + '<button type="button" class="linkish tm-rm" data-rm="' + m.id + '" aria-label="Remove ' + esc(nm) + '">Remove</button></div></div>';
        };
        el.innerHTML = head('YOUR TEAM', 'Team logins', live.length + 1 + ' of 5') + intro +
          '<div class="hq-card"><h4>PEOPLE ON THIS PAGE</h4><div class="tm-mem tm-you"><span class="tm-av" aria-hidden="true">' + esc((u.user_metadata && u.user_metadata.first_name || u.email).slice(0, 1).toUpperCase()) + '</span><div><b>You</b><small>' + esc(u.email) + '</small></div><span class="tm-tag">Owner</span><div></div></div>' + team.map(row).join('') + '</div>' +
          (live.length < 4 ? '<div class="hq-card" id="tmAdd"><h4>ADD SOMEONE</h4><div class="tm-form"><label class="bz-f"><span>Their email</span><input id="tmE" type="email" autocomplete="off" placeholder="name@example.com"></label><label class="bz-f"><span>Role</span><select id="tmR"><option value="front">Front desk</option><option value="manager">Manager</option></select></label><button type="button" class="bz-btn" id="tmGo">Make invite</button></div><div class="bz-msg" id="tmM" role="status"></div><p class="hq-fine">We email them a link from hello@carvessa.app. They log in or sign up with this same email, and they’re in. The link works for 7 days.</p></div>'
            : '<div class="hq-card"><b>Your team is full.</b><p class="hq-fine">Pro holds you plus 4 people. Remove someone to add another.</p></div>') +
          '<h4 class="tm-h">WHAT EACH ROLE CAN DO</h4>' + roles +
          '<p class="hq-fine">If Pro ends, team logins stop working until you renew. Your team list stays.</p>';
        var link = function (id) { return location.origin + '/business/edit/?join=' + id; };
        var showLink = function (id, mail, box) {
          var L = link(id), mail2 = 'mailto:' + encodeURIComponent(mail || '') + '?subject=' + encodeURIComponent('Join ' + cur.name + ' on Carvessa Business HQ') + '&body=' + encodeURIComponent('Hi! I added you to ' + cur.name + ' on Carvessa Business HQ.\n\nOpen this link and log in (or sign up) with this email:\n' + L + '\n\nThe link works for 7 days.');
          var div = document.createElement('div'); div.className = 'tm-link';
          div.innerHTML = '<input readonly value="' + esc(L) + '" aria-label="Invite link"><button type="button" class="bz-btn bz-small" data-cl>' + icon('copy', 14) + 'Copy</button><a class="bz-btn soft bz-small" href="' + esc(mail2) + '">Email it</a>';
          var old = el.querySelector('.tm-link'); if (old) old.remove();
          box.appendChild(div);
          div.querySelector('[data-cl]').onclick = async function () { try { await navigator.clipboard.writeText(L); this.textContent = 'Copied'; } catch (e) { div.querySelector('input').select(); } };
        };
        var go2 = el.querySelector('#tmGo');
        if (go2) go2.onclick = async function () {
          var m = el.querySelector('#tmM'), e = el.querySelector('#tmE').value.trim(), r = el.querySelector('#tmR').value;
          m.className = 'bz-msg bad'; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { m.textContent = 'Please check the email.'; el.querySelector('#tmE').focus(); return; }
          this.disabled = true; var y = await sb.rpc('team_invite', { b: cur.id, mail: e, r: r }); this.disabled = false;
          if (y.error) { m.textContent = /Pro/.test(y.error.message) ? y.error.message : /own email/.test(y.error.message) ? 'That’s your own email. Use your team member’s email.' : /check the email/.test(y.error.message) ? 'Please check the email.' : /Only the owner/.test(y.error.message) ? 'Only the owner can add people.' : 'That didn’t save. Please try again.'; return; }
          await hqTeam(el);
          var row2 = el.querySelector('[data-mid="' + y.data + '"]'); if (row2) { showLink(y.data, e, row2); var sn = document.createElement('p'); sn.className = 'bz-msg good tm-sent'; sn.setAttribute('role', 'status'); sn.textContent = 'We emailed the invite to ' + e + '. You can also send them this link.'; row2.querySelector('.tm-link').before(sn); row2.querySelector('.tm-link input').focus(); }
        };
        el.onchange = async function (e) {
          var lid = e.target.getAttribute('data-loc');
          if (lid) { var yl = await sb.rpc('team_set_location', { mid: lid, loc: e.target.value || null }); var ml = team.filter(function (t) { return t.id === lid; })[0];
            if (yl.error) { alert('That didn’t save. Please try again.'); if (ml) e.target.value = ml.location_id || ''; return; } if (ml) ml.location_id = e.target.value || null; return; }
          var id = e.target.getAttribute('data-role'); if (!id) return;
          var y = await sb.rpc('team_set_role', { mid: id, r: e.target.value });
          var mem = team.filter(function (t) { return t.id === id; })[0];
          if (y.error) { alert('That didn’t save. Please try again.'); if (mem) e.target.value = mem.role; return; }
          if (mem) mem.role = e.target.value;
        };
        el.onclick = async function (e) {
          var c = e.target.closest('[data-copy]'), rm = e.target.closest('[data-rm]');
          if (c) { var id = c.getAttribute('data-copy'), mem = team.filter(function (t) { return t.id === id; })[0];
            if (mem && new Date(mem.expires_at) < new Date()) { var y2 = await sb.rpc('team_invite', { b: cur.id, mail: mem.email, r: mem.role }); if (y2.error) { alert('That didn’t work. Please try again.'); return; } await hqTeam(el); }
            var row3 = el.querySelector('[data-mid="' + id + '"]'); if (row3) showLink(id, mem && mem.email, row3); return; }
          if (rm) { var id2 = rm.getAttribute('data-rm'), m2 = team.filter(function (t) { return t.id === id2; })[0];
            if (!confirm('Remove ' + ((m2 && (m2.name || m2.email)) || 'this person') + '? They lose access right away. Their past replies stay.')) return;
            var y3 = await sb.rpc('team_remove', { mid: id2 }); if (y3.error) { alert('That didn’t work. Please try again.'); return; } hqTeam(el); }
        };
      }
      // ---------- Pro monthly report (picture 425, Dec 18, 2026) ----------
      var repMonth = null;
      async function hqReport(el) {
        if (!proOf(cur)) {
          el.innerHTML = head('PRO', 'Monthly report') + '<div class="rp-lock"><div class="rp-blur" aria-hidden="true"><div class="rp-tiles">' + ['People who saw your site', 'Calls', 'Messages and quotes', 'Bookings'].map(function (k, i) { return '<div class="rp-tile"><small>' + k + '</small><b>' + [1240, 46, 22, 14][i] + '</b></div>'; }).join('') + '</div></div>' +
            proLock('See who found you, what drivers asked for and which deals worked, every month. Your free weekly email stays.', ['Visits, calls, messages and bookings, compared with last month', 'Where people found you: the app, Google, your QR flyer', 'What drivers asked for most', 'A PDF to save, and an email on the 1st']) + '</div>';
          return;
        }
        var now = new Date(), first = function (d) { return new Date(d.getFullYear(), d.getMonth(), 1); };
        if (!repMonth) repMonth = first(now);
        var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01'; };
        var mName = function (d) { return d.toLocaleDateString('en-US', { month: 'long' }); };
        var months = [2, 1, 0].map(function (k) { return first(new Date(now.getFullYear(), now.getMonth() - k, 1)); });
        el.innerHTML = head('PRO · MONTHLY REPORT', mName(repMonth) + (repMonth.getMonth() === now.getMonth() && repMonth.getFullYear() === now.getFullYear() ? ' so far' : '')) + '<p class="hq-fine">Loading your numbers…</p>';
        var r = await sb.rpc('business_report', { b: cur.id, m: iso(repMonth) });
        if (r.error || !r.data) { el.innerHTML = head('PRO', 'Monthly report') + '<div class="bz-msg bad">We couldn’t load your report. Please try again.</div>'; return; }
        var d = r.data, N = d.now || {}, B = d.before || {}, prevName = mName(new Date(repMonth.getFullYear(), repMonth.getMonth() - 1, 1));
        var dayTxt = function (s) { var x = new Date(s + 'T12:00:00'); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
        // Honest comparisons: small numbers show the difference, never a big percentage.
        var cmp = function (a, b) {
          a = Number(a) || 0; b = Number(b) || 0;
          if (!a && !b) return '<span>none yet</span>';
          if (!b) return '<span class="up">new this month</span>';
          if (a === b) return '<span>same as ' + prevName.slice(0, 3) + '</span>';
          if (b >= 10) { var p = Math.round((a - b) / b * 100); return '<span class="' + (p > 0 ? 'up' : 'dn') + '">' + (p > 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% vs ' + prevName.slice(0, 3) + '</span>'; }
          return '<span class="' + (a > b ? 'up' : 'dn') + '">' + (a > b ? '▲ ' : '▼ ') + Math.abs(a - b) + ' vs ' + prevName.slice(0, 3) + '</span>';
        };
        var tile = function (k, v, sub) { return '<div class="rp-tile"><small>' + k + '</small><b>' + v + '</b>' + sub + '</div>'; };
        var views = Number(N.view) || 0;
        // Busiest weekday (only when there are enough visits to say so).
        var wd = {}, daily = d.daily || []; daily.forEach(function (x) { var w = new Date(x.d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }); wd[w] = (wd[w] || 0) + x.v; });
        var busy = views >= 20 ? Object.keys(wd).sort(function (a, b) { return wd[b] - wd[a]; })[0] : '';
        var max = Math.max.apply(null, daily.map(function (x) { return x.v; }).concat([0]));
        var peak = max ? daily.filter(function (x) { return x.v === max; })[0] : null;
        var chart = max ? '<div class="rp-chart" role="img" aria-label="Visits each day: ' + views + ' in total, most on ' + dayTxt(peak.d) + ' with ' + max + '">' + daily.map(function (x) { return '<i style="height:' + Math.max(2, Math.round(x.v / max * 100)) + '%" title="' + dayTxt(x.d) + ': ' + x.v + ' visit' + (x.v === 1 ? '' : 's') + '"></i>'; }).join('') + '</div>' +
          '<div class="rp-ax"><span>' + dayTxt(d.from) + '</span><span>Most: ' + dayTxt(peak.d) + ' · ' + max + '</span><span>' + dayTxt(d.to) + '</span></div>' +
          '<details class="rp-tbl"><summary>See the numbers</summary><table><tr><th>Day</th><th>Visits</th></tr>' + daily.map(function (x) { return '<tr><td>' + dayTxt(x.d) + '</td><td>' + x.v + '</td></tr>'; }).join('') + '</table></details>'
          : '<p class="hq-fine">No visits yet this month. Share your link on Google, Instagram and your receipts.</p>';
        var SRC = [['app', 'Carvessa app'], ['google', 'Google'], ['carvessa', 'carvessa.app'], ['qr', 'Your QR flyer'], ['card', 'Your counter card'], ['text', 'Your text messages'], ['direct', 'Direct link'], ['other', 'Other websites']];
        var so = d.sources || {}, sTot = SRC.reduce(function (a, x) { return a + (Number(so[x[0]]) || 0); }, 0);
        var srcHtml = sTot ? '<div class="rp-rank">' + SRC.filter(function (x) { return so[x[0]]; }).sort(function (a, b) { return so[b[0]] - so[a[0]]; }).map(function (x) { var p = Math.round(so[x[0]] / sTot * 100); return '<div><span>' + x[1] + '</span><i style="width:' + Math.max(2, p) + '%"></i><b>' + p + '%</b></div>'; }).join('') + '</div><p class="hq-fine">' + sTot + ' visit' + (sTot === 1 ? '' : 's') + ' counted. Only counts, never who the person is.</p>'
          : '<p class="hq-fine">We started counting this on Dec 18, 2026. It fills in as people visit. Only counts, never who the person is.</p>';
        var asked = d.asked || [], aMax = asked.length ? asked[0].n : 0;
        var askHtml = asked.length ? '<div class="rp-rank">' + asked.map(function (x) { return '<div><span>' + esc(x.t) + '</span><i style="width:' + Math.max(4, Math.round(x.n / aMax * 100)) + '%"></i><b>' + x.n + '</b></div>'; }).join('') + '</div>' : '<p class="hq-fine">No price requests or messages yet this month.</p>';
        var deals = d.deals || [];
        var dealHtml = deals.length ? deals.map(function (x) { return '<div class="rp-deal"><span>' + esc(x.title) + '</span><span>' + x.taken + ' code' + (x.taken === 1 ? '' : 's') + ' taken · <b>' + x.used + ' used</b></span></div>'; }).join('') : '<p class="hq-fine">No deals this month. Post one in <button type="button" class="ps-link rp-go" data-tab="posts">Deals and posts</button>.</p>';
        var idea = busy && asked.length ? 'Most visits come on ' + busy + 's and drivers ask about ' + esc(asked[0].t.toLowerCase()) + ' most. A ' + busy + ' ' + esc(asked[0].t.toLowerCase()) + ' special could bring more of them in.'
          : !views ? 'Put your link on Google, Instagram and your receipts, and print the QR flyer for your counter. Visits show up here.'
          : !deals.length ? 'Post a deal: your followers get an alert and drivers nearby see it in “Deals near you”.'
          : 'Answer messages fast: drivers often pick the first business that answers.';
        el.innerHTML = head('PRO · MONTHLY REPORT', mName(repMonth) + (d.full ? '' : ' so far')) +
          '<div class="rp-top"><p class="hq-fine" style="margin:0">' + dayTxt(d.from) + '–' + dayTxt(d.to) + ' · compared with ' + (d.full ? prevName : 'the same days in ' + prevName) + '</p>' +
          '<div class="bz-chips" id="rpM">' + months.map(function (m) { return '<button type="button" data-m="' + iso(m) + '" class="' + (iso(m) === iso(repMonth) ? 'on' : '') + '">' + mName(m).slice(0, 3) + '</button>'; }).join('') + '</div></div>' +
          '<div id="rpOut"><div class="rp-tiles">' +
            tile('People who saw your site', views.toLocaleString('en-US'), cmp(views, B.view)) + tile('Calls (tapped Call)', N.call || 0, cmp(N.call, B.call)) +
            tile('Directions', N.directions || 0, cmp(N.directions, B.directions)) + tile('Messages and quotes', d.chats, cmp(d.chats, d.chats_before)) +
            tile('Bookings', d.bookings, cmp(d.bookings, d.bookings_before)) + tile('New reviews', d.reviews, d.stars ? '<span>average ' + d.stars + ' ★</span>' : '<span>none yet</span>') +
            tile('New followers', d.followers_new, '<span>now ' + d.followers + '</span>') + tile('Sales you reported', money(d.sales) || '$0', '<span>' + (d.sales_n ? 'from ' + d.sales_n + ' customer' + (d.sales_n === 1 ? '' : 's') : 'mark them in Sales') + '</span>') +
          '</div><div class="rp-two"><div class="hq-card"><h4>VISITS EACH DAY</h4>' + (busy ? '<p class="hq-fine" style="margin-top:0">' + busy + 's are your busiest day.</p>' : '') + chart + '</div>' +
          '<div class="hq-card"><h4>WHERE THEY CAME FROM</h4>' + srcHtml + '</div></div>' +
          '<div class="rp-two"><div class="hq-card"><h4>WHAT DRIVERS ASKED FOR</h4>' + askHtml + '</div><div class="hq-card"><h4>YOUR DEALS</h4>' + dealHtml + '</div></div>' +
          '<div class="rp-idea"><b>One idea:</b> ' + idea + '</div></div>' +
          '<div class="bz-row rp-acts"><button type="button" class="bz-btn" id="rpPdf">Save as PDF</button>' +
          '<label class="bz-ck"><input type="checkbox" id="rpMail"' + (cur.report_email !== false ? ' checked' : '') + '><span>Email me this report on the 1st of each month</span></label></div><div class="bz-msg" id="rpMsg" role="status"></div>';
        el.querySelector('#rpM').onclick = function (e) { var t = e.target.closest('[data-m]'); if (!t) return; var p = t.getAttribute('data-m').split('-'); repMonth = new Date(+p[0], +p[1] - 1, 1); hqReport(el); };
        el.querySelector('#rpPdf').onclick = function () { document.body.classList.add('rp-printing'); var done = function () { document.body.classList.remove('rp-printing'); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500); };
        el.querySelector('#rpMail').onchange = async function () {
          var on = this.checked, m = el.querySelector('#rpMsg'), x = await sb.from('businesses').update({ report_email: on }).eq('id', cur.id);
          if (x.error) { this.checked = !on; m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
          cur.report_email = on; m.className = 'bz-msg good'; m.textContent = on ? '✓ We’ll email your report on the 1st.' : 'OK, no monthly email.';
        };
      }
      async function hqPlan(el) {
        var pro = proOf(cur), team = (await sb.rpc('preview_user')).data === true;
        var FREE = ['Your own site in 3 designs, your colors and logo', 'Your own address: carvessa.app/b/' + esc(cur.slug), '10 photos, gallery, before and after', 'Booking calendar with reminders', 'Dealers: up to 100 cars with our fair-price tag', 'Messages, price and inspection requests', 'Reviews and replies', 'Shown in Find car help, verified badge in Car Talk', 'English and Spanish'];
        var PRO = ['Every design (Free has the free ones)', 'Deals and posts, your followers get an alert', 'Your own .com connected', 'Team logins for your staff', 'More than one location', PLAN_OF(cur).year === 199 ? '200 photos and up to 2,000 cars' : '200 photos', 'Live wait time and Get in line for walk-ins', 'Car-ready tracker: “checked in”, “working on it”, “ready”', 'Text-message reminders to customers', 'Monthly report: views, calls, bookings, where customers came from', 'Money: snap receipts (the phone reads them), what Carvessa brought you, bills, miles log, year download for taxes', 'Loyalty cards', 'Printable QR flyers for your counter'];
        if (PLAN_OF(cur).year === 199) PRO = PRO.concat(['Out-the-door fair-price badge on every car', 'Rate and quote templates for lenders and insurance', 'Buyer and pre-approval requests sent straight to you', 'Clean background cut-out for lot photos', 'Team logins for sales reps and loan officers']);
        var li = function (x) { return '<li><i>✓</i>' + x + '</li>'; };
        el.innerHTML = head('YOUR PLAN', pro ? 'You’re on Pro' : 'You’re on Free', pro ? (cur.pro_until ? 'until ' + new Date(cur.pro_until).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pro') : 'Free') +
          '<div class="pl-g"><div class="pl-c' + (pro ? '' : ' on') + '"><h3>Free</h3><div class="pl-p">$0 <small>forever</small></div><ul>' + FREE.map(li).join('') + '</ul>' + (pro ? '' : '<span class="pl-now">Your plan</span>') + '</div>' +
          '<div class="pl-c pro' + (pro ? ' on' : '') + '"><h3>' + PLAN_OF(cur).name + '</h3><div class="pl-p">$' + PLAN_OF(cur).year + ' <small>a year</small></div><p class="hq-fine" style="margin-top:-4px">or $' + PLAN_OF(cur).month + ' a month · save 31% paying yearly</p><p class="hq-fine">Everything in Free, plus:</p><ul>' + PRO.map(li).join('') + '</ul>' +
          (pro ? '<span class="pl-now">Your plan</span>' + (cur.pro_trial_at && cur.pro_until ? '<p class="pl-trial">Free week · ends ' + esc(new Date(cur.pro_until).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + '. Nothing is charged; you go back to Free by yourself and keep what you built.</p>' : '')
            : (cur.role === 'owner' && !cur.pro_trial_at && !cur.group_id ? '<button type="button" class="bz-btn" id="plTry">Try Pro free for 7 days</button><p class="hq-fine" style="margin:6px 0 0">No card needed. Nothing is charged. After 7 days you go back to Free by yourself.</p>' : '') +
              '<button type="button" class="bz-btn' + (cur.role === 'owner' && !cur.pro_trial_at && !cur.group_id ? ' soft' : '') + '" id="plGo">Go ' + PLAN_OF(cur).short + ' · $' + PLAN_OF(cur).year + '/year</button><div class="bz-msg" id="plM" role="status"></div>') + '</div></div>' +
          '<p class="hq-fine">Every plan: no business pays to rank higher. “Page on Carvessa” stays in your footer. Cancel or delete your page anytime. A plan you already paid for isn’t refunded; it just doesn’t renew.</p>' +
          (team ? '<div class="hq-card"><b>Team only</b><p class="hq-fine">Turn Pro on by hand (founding shops, trials) until payments open.</p><div class="bz-row"><button type="button" class="bz-btn soft bz-small" data-pl="pro">Pro for 1 year</button><button type="button" class="bz-btn soft bz-small" data-pl="free">Back to Free</button></div></div>' : '');
        var plGo = el.querySelector('#plGo');
        var plTry = el.querySelector('#plTry');
        if (plTry) { if (q.get('trial') === '1') setTimeout(function () { plTry.scrollIntoView({ block: 'center' }); plTry.focus(); }, 200);
          plTry.onclick = async function () { var m = el.querySelector('#plM'); plTry.disabled = true; var r = await sb.rpc('biz_pro_trial', { b: cur.id });
            if (r.error) { plTry.disabled = false; m.className = 'bz-msg bad'; m.textContent = (r.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t work. Please try again.'; return; }
            cur.plan = 'pro'; cur.pro_until = r.data; cur.pro_trial_at = new Date().toISOString(); PHOTO_MAX = 200; await hqPlan(el);
            var m2 = el.querySelector('#plM') || el.querySelector('.pl-trial'); if (m2) { m2.className = (m2.className || '') + ' good'; } }; }
        if (plGo) plGo.onclick = function () { var m = el.querySelector('#plM'); m.className = 'bz-msg'; m.textContent = 'Pro opens soon. We’ll email you the day it does, and you keep everything you built.'; };
        el.onclick = async function (e) {
          var b2 = e.target.closest('[data-pl]'); if (!b2) return;
          var p = b2.getAttribute('data-pl'), until = p === 'pro' ? new Date(Date.now() + 365 * 864e5).toISOString() : null;
          var r = await sb.rpc('set_business_plan', { b: cur.id, p: p, until: until });
          if (!r.error) { cur.plan = p; cur.pro_until = until; PHOTO_MAX = proOf(cur) ? 200 : 10; hqPlan(el); }
        };
      }
      async function hqCars(el, extra) {
        var since = new Date(Date.now() - 7 * 864e5).toISOString();
        var got = await Promise.all([
          sb.from('dealer_cars').select('*').eq('business_id', cur.id).order('live', { ascending: false }).order('updated_at', { ascending: false }),
          sb.from('biz_chats').select('id', { count: 'exact', head: true }).eq('business_id', cur.id).eq('kind', 'buyer').gte('created_at', since),
          loadFair()
        ]);
        var list = got[0].data || [], buyers = got[1].count || 0, f = got[2];
        var live = list.filter(function (c) { return c.live; }).length;
        var row = function (c) {
          var t = fairOf(f, c), n = (c.photos || []).length;
          return '<div class="dc-row' + (c.live ? '' : ' off') + '" data-id="' + c.id + '" data-q="' + esc((carName(c) + ' ' + (c.vin || '') + ' ' + (c.color || '')).toLowerCase()) + '">' + (n ? '<img src="' + photoUrl(c.photos[0]) + '" alt="" loading="lazy">' : t && t.id && cur.stock_photos !== false ? '<img class="dc-cut" src="/assets/cutouts/' + t.id + '.webp" alt="" loading="lazy" title="Our picture of this model. Add your own photos.">' : '<div class="dc-noph">' + icon('car', 24) + '</div>') +
            '<div class="dc-n"><b>' + esc(carName(c)) + '</b><small>' + (c.miles != null ? Number(c.miles).toLocaleString('en-US') + ' mi · ' : '') + n + ' photo' + (n === 1 ? '' : 's') + (Object.keys(c.clean || {}).length ? ' · ✨ ' + Object.keys(c.clean).length + ' cleaned' : '') + (!c.live && c.sold_at ? ' · off since ' + shortDay(c.sold_at.slice(0, 10)) : '') + '</small></div>' +
            '<div class="dc-p">' + money(c.price) + '</div>' + tagHtml(t) +
            '<label class="dc-sw" title="Show this car to shoppers"><input type="checkbox" data-live="' + c.id + '"' + (c.live ? ' checked' : '') + ' aria-label="Live: ' + esc(carName(c)) + '"><i></i></label>' +
            '<button type="button" class="bz-btn soft bz-small" data-edit="' + c.id + '">Edit</button></div>';
        };
        el.innerHTML = head('PARTNER', 'Your cars', cur.status === 'live' ? '' : 'Not public yet') +
          '<p class="hq-fine">Add the cars on your lot. Shoppers near you see them in the Carvessa app and on carvessa.app with our fair-price check, and can ask you for the out-the-door price. Free during the pilot.' + (cur.status !== 'live' ? ' Shoppers see your cars once your page is live.' : '') + '</p>' +
          '<div class="dc-stats"><div><small>Live in Carvessa</small><b>' + live + '</b></div><div><small>Ready buyers this week</small><b>' + buyers + '</b></div><div><small>Off or sold</small><b>' + (list.length - live) + '</b></div></div>' +
          '<div class="dc-adds"><button type="button" class="dc-add" data-dc="vin"><b>+ Add by VIN</b><span>Type the VIN. We fill in year, make and model.</span></button>' +
          '<button type="button" class="dc-add" data-dc="import"><b>⇪ Import a list</b><span>Paste rows from a Google Sheet or a CSV file.</span></button>' +
          '<button type="button" class="dc-add" data-dc="feed"><b>⟲ Connect your website</b><span>Ask your website company to send your cars to Carvessa.</span></button>' +
          '<button type="button" class="dc-add" data-dc="photos"><b>📷 Photo settings</b><span>' + (cur.photo_style ? 'Clean backgrounds on (' + esc(STYLE_NAME[styleNow()]) + ').' : 'Your real photos, as taken.') + '</span></button></div>' +
          '<div id="dcForm"></div>' +
          '<h3 class="hq-sec">Your cars · ' + list.length + '</h3>' + (list.length > 3 ? '<div class="dc-tools"><input id="dcQ" type="search" placeholder="Search year, make, model or VIN" aria-label="Search your cars"><div class="bz-chips" id="dcF"><button type="button" data-f="all" class="on">All ' + list.length + '</button><button type="button" data-f="live">Live ' + live + '</button><button type="button" data-f="off">Off or sold ' + (list.length - live) + '</button></div></div>' : '') + '<div id="dcList">' + (list.length ? list.map(row).join('') : '<p class="hq-fine">No cars yet. Your first one takes about a minute.</p>') + '</div>' +
          '<p class="hq-fine">Our tag comes from Carvessa’s own price estimate. You can’t edit it; a lower price can change it. Turn a car off when it sells.</p>';
        var $ = function (id) { return el.querySelector('#' + id); };
        var reload = function () { hqCars(el); };
        // Search and Live / Off filter (only shown with 4+ cars).
        var dcF = 'all', dcFilter = function () {
          var qv = ($('dcQ') ? $('dcQ').value : '').trim().toLowerCase(), shown = 0;
          [].forEach.call(el.querySelectorAll('#dcList .dc-row'), function (r) {
            var ok = (!qv || r.getAttribute('data-q').indexOf(qv) >= 0) && (dcF === 'all' || (dcF === 'live') === !r.classList.contains('off'));
            r.hidden = !ok; if (ok) shown++;
          });
          var none = el.querySelector('#dcNone'); if (none) none.hidden = shown > 0;
        };
        if ($('dcQ')) {
          $('dcList').insertAdjacentHTML('beforeend', '<p class="hq-fine" id="dcNone" hidden>No cars match. Try another word or tap All.</p>');
          $('dcQ').oninput = dcFilter;
          $('dcF').onclick = function (e) { var b2 = e.target.closest('[data-f]'); if (!b2) return; dcF = b2.getAttribute('data-f'); [].forEach.call(this.children, function (z) { z.className = z === b2 ? 'on' : ''; }); dcFilter(); };
        }

        function carForm(c) {
          c = c || { photos: [] }; var photos = (c.photos || []).slice(); c.clean = c.clean || {};
          $('dcForm').innerHTML = '<div class="hq-card dc-form"><h3 class="hq-sec" style="margin-top:0">' + (c.id ? 'Edit car' : 'Add a car') + '</h3>' +
            '<div class="dc-vin"><label class="bz-f"><span>VIN (17 letters and numbers)</span><input id="dVin" maxlength="17" autocomplete="off" value="' + esc(c.vin || '') + '" style="text-transform:uppercase"></label><button type="button" class="bz-btn soft" id="dLook">Look it up</button></div><div class="bz-msg" id="dVm" role="status"></div>' +
            '<div class="bz-two"><label class="bz-f"><span>Year</span><input id="dY" inputmode="numeric" maxlength="4" value="' + esc(c.year || '') + '"></label><label class="bz-f"><span>Make</span><input id="dMk" maxlength="30" value="' + esc(c.make || '') + '"></label></div>' +
            '<div class="bz-two"><label class="bz-f"><span>Model</span><input id="dMd" maxlength="40" value="' + esc(c.model || '') + '"></label><label class="bz-f"><span>Version (optional)</span><input id="dT" maxlength="40" placeholder="EX, XLE, LT…" value="' + esc(c.trim || '') + '"></label></div>' +
            '<div class="bz-two"><label class="bz-f"><span>Miles</span><input id="dMi" inputmode="numeric" value="' + (c.miles != null ? Number(c.miles).toLocaleString('en-US') : '') + '"></label><label class="bz-f"><span>Your price</span><input id="dP" inputmode="numeric" placeholder="$23,900" value="' + (c.price ? Number(c.price).toLocaleString('en-US') : '') + '"></label></div>' +
            '<div class="bz-two"><label class="bz-f"><span>Color (optional)</span><input id="dC" maxlength="30" value="' + esc(c.color || '') + '"></label><label class="bz-f"><span>Note (optional)</span><input id="dN" maxlength="300" placeholder="1 owner, new tires" value="' + esc(c.note || '') + '"></label></div>' +
            '<div class="bz-f"><span>Photos (up to 10)</span><div class="dc-phs" id="dPh"></div><input type="file" id="dFile" accept="image/*" multiple hidden></div>' +
            '<div class="dc-prev" id="dPrev"></div>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="dSave">' + (c.id ? 'Save' : 'Put it live') + '</button><button type="button" class="bz-btn soft" id="dCancel">Cancel</button>' + (c.id && c.live ? '<button type="button" class="bz-btn soft" id="dSold">Mark as sold</button>' : '') + (c.id ? '<button type="button" class="bz-btn red bz-small" id="dDel">Delete</button>' : '') + '</div><div class="bz-msg" id="dM" role="status"></div></div>';
          var drawPh = function () {
            $('dPh').innerHTML = photos.map(function (ph, i) {
              var cl = c.clean[ph], can = c.id && cur.photo_style && (cur.photo_which !== 'first' || i === 0);
              return '<div class="dc-ph"><img src="' + photoUrl(ph) + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Remove photo">✕</button>' +
                (cl ? '<button type="button" class="dc-clb on" data-cl="' + i + '" title="Change the style or switch back">✨ Cleaned</button>' : can ? '<button type="button" class="dc-clb" data-cl="' + i + '">✨ Clean up</button>' : '') + '</div>';
            }).join('') + (photos.length < 10 ? '<button type="button" class="dc-ph add" id="dAdd">+</button>' : '');
            var hint = !cur.photo_style && photos.length ? 'Want a clean background? Turn it on in Photo settings. Your photos stay as taken until you choose.' : cur.photo_style && !c.id && photos.length ? 'Save this car first, then you can clean up its photos.' : '';
            $('dPh').insertAdjacentHTML('beforeend', hint ? '<small class="hq-fine dc-hint">' + hint + '</small>' : '');
          };
          var num = function (id) { var v = $(id).value.replace(/[^\d]/g, ''); return v ? Number(v) : null; };
          var read = function () { return { year: num('dY'), make: $('dMk').value.trim(), model: $('dMd').value.trim(), trim: $('dT').value.trim() || null, miles: num('dMi'), price: num('dP'), color: $('dC').value.trim() || null, note: $('dN').value.trim() || null, vin: $('dVin').value.trim().toUpperCase() || null, photos: photos }; };
          var prev = function () { var x = read(), t = fairOf(f, x); $('dPrev').innerHTML = x.price && x.year && x.make ? '<small class="hq-k">HOW SHOPPERS SEE IT</small><div class="dc-pv"><b>' + money(x.price) + '</b>' + tagHtml(t) + '</div>' + (t ? '<small>Fair $' + t.lo.toLocaleString('en-US') + '–$' + t.hi.toLocaleString('en-US') + ' (Carvessa estimate for this year and miles)</small>' : '<small>We don’t have an estimate for this car yet. It still shows, without a tag.</small>') : ''; };
          drawPh(); prev();
          $('dcForm').oninput = prev;
          $('dcForm').onclick = async function (e) {
            var rm = e.target.closest('[data-rm]'); if (rm) { photos.splice(+rm.getAttribute('data-rm'), 1); drawPh(); return; }
            var clb = e.target.closest('[data-cl]'); if (clb) { c.photos = photos; cleanFlow([{ car: c, i: +clb.getAttribute('data-cl') }], function () { photos = c.photos.slice(); drawPh(); }); return; }
            if (e.target.closest('#dAdd')) { $('dFile').click(); return; }
            if (e.target.closest('#dCancel')) { $('dcForm').innerHTML = ''; return; }
            if (e.target.closest('#dLook')) {
              var vin = $('dVin').value.trim().toUpperCase(), m = $('dVm');
              if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) { m.className = 'bz-msg bad'; m.textContent = 'A VIN has 17 letters and numbers (no I, O or Q).'; return; }
              m.className = 'bz-msg'; m.textContent = 'Looking it up…';
              var d = await decodeVin(vin);
              if (!d) { m.className = 'bz-msg bad'; m.textContent = 'We couldn’t find this VIN. Check it, or type the car below.'; return; }
              $('dY').value = d.year; $('dMk').value = d.make; $('dMd').value = d.model; if (d.trim && !$('dT').value) $('dT').value = d.trim;
              m.className = 'bz-msg good'; m.textContent = '✓ Found: ' + [d.year, d.make, d.model, d.trim].filter(Boolean).join(' ') + ' (NHTSA)'; prev(); return;
            }
            if (e.target.closest('#dSold')) {
              // Sold: off for shoppers, kept in the list (the database stamps the day it went off).
              var rs = await sb.from('dealer_cars').update({ live: false }).eq('id', c.id); if (rs.error) { $('dM').className = 'bz-msg bad'; $('dM').textContent = 'That didn’t save. Please try again.'; return; }
              reload(); return;
            }
            if (e.target.closest('#dDel')) {
              if (!confirm('Delete this car from Carvessa?')) return;
              var rd = await sb.from('dealer_cars').delete().eq('id', c.id); if (rd.error) { $('dM').className = 'bz-msg bad'; $('dM').textContent = 'That didn’t delete. Please try again.'; return; }
              reload(); return;
            }
            if (e.target.closest('#dSave')) {
              var x = read(), msg = $('dM');
              if (!x.year || x.year < 1990 || x.year > 2030 || x.make.length < 2 || !x.model) { msg.className = 'bz-msg bad'; msg.textContent = 'Please fill in the year, make and model.'; return; }
              if (!x.price || x.price < 500) { msg.className = 'bz-msg bad'; msg.textContent = 'Please type your price.'; return; }
              if (x.vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(x.vin)) { msg.className = 'bz-msg bad'; msg.textContent = 'Please check the VIN, or leave it empty.'; return; }
              msg.className = 'bz-msg'; msg.textContent = 'Saving…';
              var res = c.id ? await sb.from('dealer_cars').update(x).eq('id', c.id) : await sb.from('dealer_cars').insert(Object.assign({ business_id: cur.id, live: true }, x));
              if (res.error) { msg.className = 'bz-msg bad'; msg.textContent = /duplicate|unique/.test(res.error.message) ? 'This VIN is already in your cars.' : /300/.test(res.error.message) ? res.error.message : 'That didn’t save. Please try again.'; return; }
              reload(); return;
            }
          };
          $('dFile').onchange = async function () {
            var files = [].slice.call($('dFile').files || [], 0, 10 - photos.length), msg = $('dM'), uid = ((await sb.auth.getUser()).data.user || {}).id;
            for (var i = 0; i < files.length; i++) { msg.className = 'bz-msg'; msg.textContent = 'Adding photo ' + (i + 1) + ' of ' + files.length + '…'; try { photos.push(await upload(uid, files[i], 1400)); } catch (err) { msg.className = 'bz-msg bad'; msg.textContent = 'A photo didn’t upload. Please try again.'; } }
            msg.textContent = ''; $('dFile').value = ''; drawPh();
          };
          $('dcForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function importForm() {
          $('dcForm').innerHTML = '<div class="hq-card dc-form"><h3 class="hq-sec" style="margin-top:0">Import a list</h3>' +
            '<p class="hq-fine">Copy the rows from your Google Sheet or CSV and paste them here, with the first row as titles. We read these columns: <b>VIN, Year, Make, Model, Version (or Trim), Miles, Price, Color</b>. A row with only a VIN and a price works too: we look up the rest. Up to 100 rows at a time.</p>' +
            '<label class="bz-f"><span>Paste your rows</span><textarea id="dImp" rows="8" placeholder="VIN	Year	Make	Model	Trim	Miles	Price\n5J6RW2H85ML0XXXXX	2021	Honda	CR-V	EX	48200	23900"></textarea></label>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="dImpGo">Check my list</button><button type="button" class="bz-btn soft" id="dCancel">Cancel</button></div><div class="bz-msg" id="dM" role="status"></div><div id="dImpPrev"></div></div>';
          var rows = [];
          $('dcForm').onclick = async function (e) {
            if (e.target.closest('#dCancel')) { $('dcForm').innerHTML = ''; return; }
            var msg = $('dM');
            if (e.target.closest('#dImpGo')) {
              var lines = $('dImp').value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
              if (lines.length < 2) { msg.className = 'bz-msg bad'; msg.textContent = 'Paste the title row and at least one car.'; return; }
              var sep = lines[0].indexOf('\t') >= 0 ? '\t' : ',';
              var split = function (l) { return l.split(sep).map(function (x) { return x.replace(/^"|"$/g, '').trim(); }); };
              var hd = split(lines[0]).map(function (h) { return h.toLowerCase(); });
              var col = function (names) { for (var i = 0; i < hd.length; i++) for (var j = 0; j < names.length; j++) if (hd[i].indexOf(names[j]) === 0) return i; return -1; };
              var ix = { vin: col(['vin']), year: col(['year', 'yr']), make: col(['make']), model: col(['model']), trim: col(['version', 'trim', 'style']), miles: col(['miles', 'mileage', 'odometer']), price: col(['price', 'asking', 'internet price', 'sale']), color: col(['color', 'exterior']) };
              if (ix.price < 0) { msg.className = 'bz-msg bad'; msg.textContent = 'We need a Price column. Check the title row.'; return; }
              var nums = function (v) { v = String(v || '').replace(/[^\d]/g, ''); return v ? Number(v) : null; };
              rows = lines.slice(1, 101).map(function (l) {
                var c = split(l), g = function (k) { return ix[k] >= 0 ? c[ix[k]] : ''; };
                return { vin: (g('vin') || '').toUpperCase() || null, year: nums(g('year')), make: g('make'), model: g('model'), trim: g('trim') || null, miles: nums(g('miles')), price: nums(g('price')), color: g('color') || null };
              });
              msg.className = 'bz-msg'; msg.textContent = 'Checking ' + rows.length + ' cars…';
              for (var i = 0; i < rows.length; i++) {
                var r0 = rows[i];
                if (r0.vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(r0.vin)) r0.vin = null;
                if (r0.vin && (!r0.year || !r0.make || !r0.model)) { var d = await decodeVin(r0.vin); if (d) { r0.year = r0.year || d.year; r0.make = r0.make || d.make; r0.model = r0.model || d.model; r0.trim = r0.trim || d.trim; } }
                r0.ok = !!(r0.year && r0.year >= 1990 && r0.year <= 2030 && r0.make && r0.make.length >= 2 && r0.model && r0.price && r0.price >= 500);
              }
              var good = rows.filter(function (r) { return r.ok; });
              $('dImpPrev').innerHTML = '<div class="dc-imp">' + rows.map(function (r) { return '<div class="' + (r.ok ? '' : 'bad') + '">' + (r.ok ? '✓ ' : '✕ ') + esc(carName(r) || r.vin || 'Row without a car') + (r.price ? ' · ' + money(r.price) : '') + (r.ok ? ' ' + tagHtml(fairOf(f, r)) : ' <small>missing year, make, model or price</small>') + '</div>'; }).join('') + '</div>' +
                (good.length ? '<div class="bz-row"><button type="button" class="bz-btn" id="dImpAdd">Add ' + good.length + ' car' + (good.length === 1 ? '' : 's') + '</button></div>' : '');
              msg.textContent = good.length + ' of ' + rows.length + ' ready.';
              return;
            }
            if (e.target.closest('#dImpAdd')) {
              var add = rows.filter(function (r) { return r.ok; }).map(function (r) { return { business_id: cur.id, live: true, source: 'import', vin: r.vin, year: r.year, make: r.make, model: r.model, trim: r.trim ? r.trim.slice(0, 40) : null, miles: r.miles, price: r.price, color: r.color ? r.color.slice(0, 30) : null }; });
              msg.className = 'bz-msg'; msg.textContent = 'Adding…';
              var withVin = add.filter(function (r) { return r.vin; }), noVin = add.filter(function (r) { return !r.vin; }), res = { error: null };
              if (withVin.length) {
                var have = await sb.from('dealer_cars').select('id, vin').eq('business_id', cur.id).in('vin', withVin.map(function (r) { return r.vin; }));
                var byVin = {}; (have.data || []).forEach(function (h) { byVin[h.vin] = h.id; });
                for (var wi = 0; wi < withVin.length && !res.error; wi++) { var w = withVin[wi]; res = byVin[w.vin] ? await sb.from('dealer_cars').update({ price: w.price, miles: w.miles, trim: w.trim, color: w.color, live: true }).eq('id', byVin[w.vin]) : await sb.from('dealer_cars').insert(w); }
              }
              if (!res.error && noVin.length) res = await sb.from('dealer_cars').insert(noVin);
              if (res.error) { msg.className = 'bz-msg bad'; msg.textContent = /300/.test(res.error.message) ? res.error.message : 'Some cars didn’t save. Check the list and try again.'; return; }
              reload();
            }
          };
        }

        function feedForm() {
          var note = 'Hi, this is ' + cur.name + '. Please send our used-car inventory feed (daily, with VIN, year, make, model, trim, miles, price and photo links) to our new listing partner Carvessa (carvessa.app). Their contact: hello@carvessa.app. Thank you!';
          $('dcForm').innerHTML = '<div class="hq-card dc-form"><h3 class="hq-sec" style="margin-top:0">Connect your website</h3>' +
            '<p class="hq-fine">Most dealer websites (for example Dealer.com, DealerOn, DealerCenter, Frazer and others) can send a free daily list of your cars to a new listing site. Send this note to your website company, and copy hello@carvessa.app. We connect it and your cars update every day.</p>' +
            '<label class="bz-f"><span>Your note</span><textarea id="dFeed" rows="4">' + esc(note) + '</textarea></label>' +
            '<div class="bz-row"><button type="button" class="bz-btn" id="dCopy">Copy the note</button><a class="bz-btn soft" href="mailto:?cc=hello@carvessa.app&subject=' + encodeURIComponent('Inventory feed for Carvessa') + '&body=' + encodeURIComponent(note) + '">Open in email</a><button type="button" class="bz-btn soft" id="dCancel">Close</button></div><div class="bz-msg" id="dM" role="status"></div></div>';
          $('dcForm').onclick = function (e) {
            if (e.target.closest('#dCancel')) { $('dcForm').innerHTML = ''; return; }
            if (e.target.closest('#dCopy')) { try { navigator.clipboard.writeText($('dFeed').value); $('dM').className = 'bz-msg good'; $('dM').textContent = '✓ Copied.'; } catch (err) { $('dFeed').select(); } }
          };
        }

        // ---------- Photo choices (picture 421, Dec 18, 2026) ----------
        // Their photos show as taken. Clean-up is OFF to start; a cleaned photo only replaces the original on their
        // site after they tap "Use cleaned", and the original path is kept in dealer_cars.clean so they can switch back.
        function styleNow() { var k = cur.photo_style; return k && k !== 'white' && !proOf(cur) ? 'white' : k; }
        function reviewQueue() {
          var w = cur.photo_which || 'first', out = [];
          if (w === 'pick') return out;
          list.filter(function (c) { return c.live; }).forEach(function (c) {
            (c.photos || []).forEach(function (ph, i) { if ((w === 'all' || i === 0) && !(c.clean && c.clean[ph])) out.push({ car: c, i: i }); });
          });
          return out;
        }
        async function revertAll() {
          var bad = false;
          for (var i = 0; i < list.length; i++) {
            var c = list[i], cl = c.clean || {}; if (!Object.keys(cl).length) continue;
            var r = await sb.from('dealer_cars').update({ photos: (c.photos || []).map(function (p) { return cl[p] ? cl[p].o : p; }), clean: {} }).eq('id', c.id);
            if (r.error) bad = true;
          }
          return !bad;
        }
        function photoSettings() {
          var pro = proOf(cur), on = !!cur.photo_style, w = cur.photo_which || 'first', stock = cur.stock_photos !== false, todo = reviewQueue();
          var nClean = list.reduce(function (a, c) { return a + Object.keys(c.clean || {}).length; }, 0);
          $('dcForm').innerHTML = '<div class="hq-card dc-form ps"><h3 class="hq-sec" style="margin-top:0">Photo settings</h3>' +
            '<div class="ps-row"><div><b>Clean up photo backgrounds</b> <span class="ps-def">OFF to start</span><p>We cut the car out and put it on a clean background. Good for a showroom look. Leave it off to show your real lot.</p></div><label class="dc-sw"><input type="checkbox" id="psOn"' + (on ? ' checked' : '') + ' aria-label="Clean up photo backgrounds"><i></i></label></div>' +
            (on ? '<div class="ps-sub"><span class="hq-k">STYLE</span><div class="bz-chips" id="psSt">' + STYLES.map(function (k) {
              var lock = k !== 'white' && !pro;
              return '<button type="button" data-st="' + k + '" class="' + (styleNow() === k ? 'on' : '') + '"><i class="ps-dot ps-' + k + '"' + (k === 'brand' ? ' style="background:' + brandOf(cur) + '"' : '') + '></i>' + STYLE_NAME[k] + (lock ? ' <span class="pro-tag">PRO</span>' : '') + '</button>';
            }).join('') + '</div>' +
              '<span class="hq-k">WHICH PHOTOS</span><div class="bz-chips" id="psW">' + [['first', 'Only the first photo'], ['all', 'Every photo'], ['pick', 'I pick each one']].map(function (x) { return '<button type="button" data-w="' + x[0] + '" class="' + (w === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
              (w === 'pick' ? '<p class="hq-fine">Open a car (Edit) and tap “✨ Clean up” on the photo you want.</p>' : todo.length ? '<button type="button" class="bz-btn" id="psGo" style="margin-top:12px">Review ' + todo.length + ' photo' + (todo.length === 1 ? '' : 's') + ' now</button><p class="hq-fine">You see each one before and after. Nothing goes on your site until you tap “Use cleaned”.</p>' : '<p class="hq-fine">✓ Every photo you picked is done. New photos get a “✨ Clean up” button.</p>') + '</div>' : '') +
            '<div class="ps-row"><div><b>Use Carvessa’s picture when a car has no photos</b> <span class="ps-def">ON to start</span><p>Shows our picture of the same model with a “Similar car” tag until you add your own. Off: “Photos coming soon”.</p></div><label class="dc-sw"><input type="checkbox" id="psStock"' + (stock ? ' checked' : '') + ' aria-label="Use Carvessa’s picture when a car has no photos"><i></i></label></div>' +
            '<div class="ps-keep"><b>✓ Your original is always kept.</b> Switch back any time: open a car and tap “✨ Cleaned”' + (nClean ? ', or switch every car back at once: <button type="button" class="ps-link" id="psBack">Use all my original photos (' + nClean + ')</button>' : '.') + '</div>' +
            '<div class="bz-msg" id="psM" role="status"></div><div class="bz-row"><button type="button" class="bz-btn soft" id="dCancel">Close</button></div></div>';
          var msg = $('psM');
          var save = async function (x) {
            msg.className = 'bz-msg'; msg.textContent = 'Saving…';
            var r = await sb.from('businesses').update(x).eq('id', cur.id);
            if (r.error) { msg.className = 'bz-msg bad'; msg.innerHTML = /Pro styles/.test(r.error.message) ? 'Light gray, Showroom and My color come with Pro. White is free. <button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>' : 'That didn’t save. Please try again.'; return false; }
            Object.assign(cur, x); msg.className = 'bz-msg good'; msg.textContent = '✓ Saved.'; return true;
          };
          $('dcForm').onchange = async function (e) {
            if (e.target.id === 'psOn') {
              var turnOn = e.target.checked;
              if (!(await save({ photo_style: turnOn ? 'white' : null }))) { e.target.checked = !turnOn; return; }
              if (!turnOn && nClean && confirm('Also put your original photos back on every car? (Cancel keeps the cleaned ones you already picked.)')) await revertAll();
              hqCars(el, 'photos'); return;
            }
            if (e.target.id === 'psStock') { if (await save({ stock_photos: e.target.checked })) hqCars(el, 'photos'); else e.target.checked = !e.target.checked; }
          };
          $('dcForm').onclick = async function (e) {
            if (e.target.closest('#dCancel')) { $('dcForm').innerHTML = ''; return; }
            var st = e.target.closest('[data-st]');
            if (st) {
              var k = st.getAttribute('data-st');
              if (k !== 'white' && !pro) { msg.className = 'bz-msg bad'; msg.innerHTML = 'Light gray, Showroom and My color come with Pro. White is free. <button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>'; return; }
              if (await save({ photo_style: k })) photoSettings(); return;
            }
            var ww = e.target.closest('[data-w]'); if (ww) { if (await save({ photo_which: ww.getAttribute('data-w') })) photoSettings(); return; }
            if (e.target.closest('#psGo')) { cleanFlow(reviewQueue(), function (ch) { if (ch) hqCars(el, 'photos'); else photoSettings(); }); return; }
            if (e.target.closest('#psBack')) {
              if (!confirm('Put your original photos back on every car?')) return;
              msg.className = 'bz-msg'; msg.textContent = 'Switching back…';
              if (await revertAll()) hqCars(el, 'photos'); else { msg.className = 'bz-msg bad'; msg.textContent = 'Some didn’t switch back. Please try again.'; }
            }
          };
        }
        function loadClean() {
          if (window.CarvessaClean) return Promise.resolve(window.CarvessaClean);
          return new Promise(function (ok, bad) { var sc = document.createElement('script'); sc.src = '/assets/bgclean.js'; sc.onload = function () { ok(window.CarvessaClean); }; sc.onerror = function () { bad(new Error('load')); }; document.head.appendChild(sc); });
        }
        async function upBlob(uid, blob, ext) {
          var path = uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
          var r = await sb.storage.from('business-photos').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false });
          if (r.error) throw r.error; return path;
        }
        // One window, one photo at a time: as taken | cleaned, 4 styles, "Keep as taken" / "Use cleaned".
        function cleanFlow(queue, done) {
          if (!queue.length) return;
          var ov = document.createElement('div'), n = 0, pro = proOf(cur), style = styleNow() || 'white', cutC = null, changed = false, busy = false;
          ov.className = 'cl-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Clean up photo background');
          document.body.appendChild(ov);
          var onKey = function (e) { if (e.key === 'Escape') close(); };
          var back = document.activeElement;
          var close = function () { ov.remove(); document.removeEventListener('keydown', onKey); try { if (back && back.isConnected) back.focus(); } catch (e2) { /* fine */ } if (done) done(changed); };
          document.addEventListener('keydown', onKey);
          var item = function () { var q = queue[n], car = q.car, ph = car.photos[q.i], cl = (car.clean || {})[ph]; return { q: q, car: car, ph: ph, cl: cl, orig: cl ? cl.o : ph }; };
          var box = function (inner) {
            var hadFocus = ov.contains(document.activeElement) || !ov.firstChild;
            ov.innerHTML = '<div class="cl-box"><button type="button" class="cl-x" aria-label="Close">✕</button><h3>Clean up background' + (queue.length > 1 ? ' <small>' + (n + 1) + ' of ' + queue.length + '</small>' : '') + '</h3>' + inner + '</div>';
            if (hadFocus) ov.querySelector('.cl-x').focus();
          };
          var pair = function (right) { var it = item(); return '<p class="cl-car">' + esc(carName(it.car)) + '</p><div class="cl-pair"><figure><img src="' + photoUrl(it.orig) + '" alt="Your photo as taken"><figcaption>As taken</figcaption></figure><figure>' + right + '<figcaption>Cleaned</figcaption></figure></div>'; };
          async function step() {
            if (n >= queue.length) return close();
            var it = item(); cutC = null;
            if (it.cl && it.cl.s) style = it.cl.s === 'white' || pro ? it.cl.s : 'white';
            box(pair('<div class="cl-wait"><span class="cl-spin" aria-hidden="true"></span><b>Cleaning up…</b><small>' + (window.CarvessaClean ? 'A few seconds.' : 'The first time takes longer: your computer downloads our free tool once (about 55 MB). Then it’s quick.') + '</small></div>'));
            try {
              var CC = await loadClean();
              cutC = it.cl && it.cl.c ? await CC.img(photoUrl(it.cl.c)) : (await CC.cut(photoUrl(it.orig))).canvas;
            } catch (err) { cutC = null; }
            if (!ov.isConnected) return;
            if (!cutC) {
              box(pair('<div class="cl-wait"><b>We couldn’t clean this one.</b><small>We didn’t find a car in it, or the tool didn’t load. Your photo stays as taken.</small></div>') +
                '<div class="bz-row"><button type="button" class="bz-btn" data-act="next">' + (n + 1 < queue.length ? 'Next photo' : 'Done') + '</button></div>');
              return;
            }
            draw();
          }
          function draw() {
            var out = window.CarvessaClean.compose(cutC, style, brandOf(cur)), it = item();
            box(pair('<div id="clC" class="cl-out"></div>') +
              '<div class="cl-sts" role="radiogroup" aria-label="Background style">' + STYLES.map(function (k) {
                var lock = k !== 'white' && !pro;
                return '<button type="button" role="radio" aria-checked="' + (style === k) + '" data-cs="' + k + '" class="' + (style === k ? 'on' : '') + '"><i class="ps-dot ps-' + k + '"' + (k === 'brand' ? ' style="background:' + brandOf(cur) + '"' : '') + '></i>' + STYLE_NAME[k] + (lock ? ' <span class="pro-tag">PRO</span>' : '') + '</button>';
              }).join('') + '</div>' +
              '<div class="bz-row cl-acts"><button type="button" class="bz-btn soft" data-act="keep">Keep as taken</button><button type="button" class="bz-btn" data-act="use">' + (it.cl ? 'Use this style' : 'Use cleaned') + '</button>' + (queue.length > 1 ? '<button type="button" class="bz-btn soft bz-small" data-act="next">Skip</button>' : '') + '</div>' +
              '<div class="bz-msg" id="clM" role="status"></div><p class="hq-fine">Edges look off? Tap “Keep as taken”. We never put a cleaned photo on your site without your tap. Your original is always kept.</p>');
            out.setAttribute('aria-label', 'Your photo with a clean background'); out.setAttribute('role', 'img');
            ov.querySelector('#clC').appendChild(out);
          }
          ov.onclick = async function (e) {
            if (e.target === ov || e.target.closest('.cl-x')) return close();
            if (busy) return;
            var cs = e.target.closest('[data-cs]');
            if (cs) {
              var k = cs.getAttribute('data-cs');
              if (k !== 'white' && !pro) { var m0 = ov.querySelector('#clM'); m0.className = 'bz-msg bad'; m0.textContent = 'Light gray, Showroom and My color come with Pro (Your plan). White is free.'; return; }
              style = k; draw(); return;
            }
            var act = e.target.closest('[data-act]'); if (!act) return;
            var a = act.getAttribute('data-act'), it = item(), m = ov.querySelector('#clM');
            if (a === 'next') { n++; return step(); }
            if (a === 'keep' && !it.cl) { n++; return step(); }
            busy = true; if (m) { m.className = 'bz-msg'; m.textContent = 'Saving…'; }
            var photos2 = it.car.photos.slice(), clean2 = Object.assign({}, it.car.clean || {}), old = [];
            try {
              if (a === 'keep') { photos2[it.q.i] = it.cl.o; delete clean2[it.ph]; old = [it.ph, it.cl.c]; }
              else {
                var CC = window.CarvessaClean, uid = ((await sb.auth.getUser()).data.user || {}).id, cutPath = it.cl && it.cl.c;
                if (!cutPath) {
                  var cb = await CC.blob(cutC, 'image/webp', 0.9); if (cb.type !== 'image/webp') cb = await CC.blob(cutC, 'image/png');
                  if (cb.size > 2.9e6) { var sm = document.createElement('canvas'); sm.width = Math.round(cutC.width * 0.7); sm.height = Math.round(cutC.height * 0.7); sm.getContext('2d').drawImage(cutC, 0, 0, sm.width, sm.height); cb = await CC.blob(sm, cb.type, 0.9); }
                  cutPath = await upBlob(uid, cb, cb.type === 'image/webp' ? 'webp' : 'png');
                }
                var np = await upBlob(uid, await CC.blob(CC.compose(cutC, style, brandOf(cur)), 'image/jpeg', 0.86), 'jpg');
                photos2[it.q.i] = np; delete clean2[it.ph]; clean2[np] = { o: it.orig, c: cutPath, s: style };
                if (it.cl) old = [it.ph];
              }
              var r = await sb.from('dealer_cars').update({ photos: photos2, clean: clean2 }).eq('id', it.car.id);
              if (r.error) throw r.error;
            } catch (err) {
              busy = false; if (m) { m.className = 'bz-msg bad'; m.textContent = /Pro styles/.test(String(err && err.message)) ? 'Light gray, Showroom and My color come with Pro. White is free.' : 'That didn’t save. Please try again.'; }
              return;
            }
            try { var bk = sb.storage.from('business-photos'); if (old.length && bk.remove) bk.remove(old.filter(Boolean)).catch(function () {}); } catch (e2) {}  // tidy up replaced files
            it.car.photos = photos2; it.car.clean = clean2; changed = true; busy = false; n++; step();
          };
          step();
        }
        el.onclick = function (e) {
          var a = e.target.closest('[data-dc]'); if (a) { var k = a.getAttribute('data-dc'); if (k === 'vin') carForm(); else if (k === 'import') importForm(); else if (k === 'photos') photoSettings(); else feedForm(); return; }
          var ed = e.target.closest('[data-edit]'); if (ed) { var c = list.filter(function (x) { return x.id === ed.getAttribute('data-edit'); })[0]; if (c) carForm(c); }
        };
        el.onchange = async function (e) {
          var t = e.target.closest('[data-live]'); if (!t) return;
          var res = await sb.from('dealer_cars').update({ live: t.checked }).eq('id', t.getAttribute('data-live'));
          if (res.error) { t.checked = !t.checked; alert('That didn’t save. Please try again.'); return; }
          var rw = t.closest('.dc-row'); if (rw) rw.classList.toggle('off', !t.checked);
        };
        if (extra === 'add') carForm();
        if (extra === 'photos') photoSettings();
      }
      async function posts(el, justPosted) {
        if (!proOf(cur)) { el.innerHTML = head('PRO', 'Deals and posts') + proLock('Post a special, a sale or news. Your followers get an alert on their phone, and it shows in “Deals near you” in the app.', ['Price specials, sales, free checks, new services', 'Follower alerts on their phone', 'Deal codes so you know who came from Carvessa']); return; }
        var [r, cd, fol] = await Promise.all([
          sb.from('business_posts').select('*').eq('business_id', cur.id).order('created_at', { ascending: false }),
          sb.from('deal_codes').select('post_id, used_at').eq('business_id', cur.id).limit(5000),
          sb.rpc('business_followers', { b: cur.id })
        ]);
        var list = r.data || [], nFol = fol.data || 0, codes = {};
        (cd.data || []).forEach(function (c) { var x = codes[c.post_id] = codes[c.post_id] || { given: 0, used: 0 }; x.given++; if (c.used_at) x.used++; });
        var ex = TPL_KIND[cur.kind] || {}, lend = cur.kind === 'dealer' || cur.kind === 'credit_union';
        var st = { tpl: 'price' };
        var startWords = function (k) { var t = TPL[k], o = ex[k]; return { title: o ? o[0] : t.title, body: o ? o[1] : t.body }; };
        el.innerHTML = head('DEALS AND POSTS', 'Post a special') +
          '<p class="hq-fine">Pick a template, change the words, post. It shows on your page, in “Deals near you” in the app, and your followers get an alert.' + (cur.status !== 'live' ? ' Drivers see it once your page is live.' : '') + '</p>' +
          '<div id="pDone"></div>' +
          codeBox('dlCode') +
          '<div class="pe"><div class="pe-l"><div class="tpl-grid" id="pTpl">' + Object.keys(TPL).map(function (k) { var t = TPL[k]; return '<button type="button" data-tpl="' + k + '" class="tpl-b' + (k === st.tpl ? ' on' : '') + '" style="--a:' + t.bg[0] + ';--b:' + t.bg[1] + '">' + icon(t.ic, 16) + '<span>' + t.name + '</span></button>'; }).join('') + '</div>' +
          '<label class="bz-f"><span>What is it?</span><input id="pT" maxlength="80"></label>' +
          '<div class="bz-two"><label class="bz-f" id="pPw"><span>Your price (optional)</span><input id="pP" inputmode="decimal" placeholder="$39.99"></label><label class="bz-f"><span>Ends on</span><input id="pU" type="date" min="' + today() + '" max="' + addDays(365) + '"></label></div>' +
          '<label class="bz-f" id="pWw"><span>Regular price (optional)</span><input id="pWas" inputmode="decimal" placeholder="$49.99"></label>' +
          ((cur.photos || []).length ? '<div class="bz-f"><span>Photos (optional, up to 4 from your page; 2 = before &amp; after)</span><div class="pph" id="pPh">' + cur.photos.slice(0, 24).map(function (ph) { return '<button type="button" data-ph="' + esc(ph) + '"><img src="' + photoUrl(ph) + '" alt=""></button>'; }).join('') + '</div></div>' : '<p class="hq-fine">Add photos on My page to put them in your posts (before &amp; after works great).</p>') +
          '<label class="bz-f"><span>Details (optional)</span><textarea id="pB" maxlength="300"></textarea></label>' +
          '<label class="bz-f"><span>Small print (optional)</span><input id="pF" maxlength="160" placeholder="Most cars. One per customer."></label>' +
          '<div class="bz-f"><span>Who can use it</span><div class="bz-chips" id="pW"><button type="button" data-w="everyone" class="on">Everyone</button><button type="button" data-w="new">New customers</button></div></div>' +
          '<label class="bz-ck"><input type="checkbox" id="pC" checked><span>Give drivers a counter code (so you see who came from Carvessa)</span></label>' +
          '<label class="bz-ck"><input type="checkbox" id="pA" checked><span>Tell my followers (' + nFol + ' follower' + (nFol === 1 ? '' : 's') + ')</span></label>' +
          (lend ? '<p class="hq-warn">No loan or payment terms in deals (rates, APR, monthly payments, down payments). Federal ad rules need full details for those.</p>' : '') +
          '<p class="hq-fine">Real prices only. Say “was $X” only if you really charged it. Posted at night? Phone alerts wait until 8 AM.</p>' +
          '<div class="bz-row"><button type="button" class="bz-btn" id="pGo">' + (nFol ? 'Post it and tell my followers' : 'Post it') + '</button></div><div class="bz-msg" id="pM" role="status"></div></div>' +
          '<div class="pe-r"><small class="hq-k">PREVIEW</small><div id="pPrev"></div><p class="hq-fine">This is how drivers see it on your page and in the app.</p></div></div>' +
          '<h3 class="hq-sec">Your deals and posts</h3><div id="pL">' + (list.length ? list.map(function (p) {
            var old = p.until && p.until < today(), c = codes[p.id] || { given: 0, used: 0 };
            return '<div class="pr' + (old ? ' old' : '') + '"><div class="pr-card">' + dealCard(p, cur, 'sm') + '</div><div class="pr-info"><b>' + esc(p.title) + '</b><small>' + (old ? 'Ended ' + shortDay(p.until) : p.until ? 'Ends ' + shortDay(p.until) : 'No end date') + ' · posted ' + shortDay(p.created_at.slice(0, 10)) + '</small>' +
              '<div class="pr-n"><span><b>' + (p.alerted || 0) + '</b>followers alerted</span>' + (p.codes ? '<span><b>' + c.given + '</b>codes given</span><span><b>' + c.used + '</b>used at the counter</span>' : '') + '</div>' +
              '<div class="bz-row">' + (old ? '' : '<button type="button" class="bz-btn soft bz-small" data-share="' + p.id + '">' + icon('share', 16) + 'Share</button>') + '<button type="button" class="bz-btn red bz-small" data-del="' + p.id + '">Delete</button></div><div class="pr-sk"></div></div></div>';
          }).join('') : '<p class="hq-fine">No deals yet. Your first one takes about 30 seconds.</p>') + '</div>';
        var $ = function (id) { return el.querySelector('#' + id); };
        function fill(k) {
          st.tpl = k; var t = TPL[k], w = startWords(k);
          $('pT').value = w.title; $('pB').value = w.body; $('pP').value = ''; $('pPw').hidden = !t.price && k !== 'new_customer' && k !== 'sale'; $('pWas').value = ''; $('pWw').hidden = $('pPw').hidden;
          $('pT').placeholder = w.title; $('pU').value = t.news ? '' : addDays(14);
          setWho(t.who || 'everyone'); $('pC').checked = !t.news; $('pC').disabled = !!t.news;
          [].forEach.call($('pTpl').children, function (b) { b.classList.toggle('on', b.getAttribute('data-tpl') === k); });
          prev();
        }
        function setWho(w) { st.who = w; [].forEach.call($('pW').children, function (b) { b.className = b.getAttribute('data-w') === w ? 'on' : ''; }); }
        st.ph = [];
        function row() {
          var pr = $('pP').value.replace(/[^\d.]/g, ''), wp = $('pWas').value.replace(/[^\d.]/g, '');
          return { business_id: cur.id, kind: TPL[st.tpl].news ? 'news' : 'special', template: st.tpl, title: $('pT').value.trim(), body: $('pB').value.trim() || null, price: pr ? Number(pr) : null, fine: $('pF').value.trim() || null, who: st.who, until: $('pU').value || null, codes: $('pC').checked && !TPL[st.tpl].news, alert: $('pA').checked, was_price: wp && pr ? Number(wp) : null, photos: st.ph.length ? st.ph.slice(0, 4) : null };
        }
        function prev() { var p = row(); p.title = p.title || TPL[st.tpl].title; $('pPrev').innerHTML = dealCard(p, cur); }
        fill('price');
        $('pTpl').onclick = function (e) { var b = e.target.closest('[data-tpl]'); if (b) fill(b.getAttribute('data-tpl')); };
        $('pW').onclick = function (e) { var w = e.target.getAttribute('data-w'); if (w) { setWho(w); prev(); } };
        if ($('pPh')) $('pPh').onclick = function (e) { var b = e.target.closest('[data-ph]'); if (!b) return; var v = b.getAttribute('data-ph'), at = st.ph.indexOf(v); if (at >= 0) st.ph.splice(at, 1); else if (st.ph.length < 4) st.ph.push(v); [].forEach.call($('pPh').children, function (x) { var i = st.ph.indexOf(x.getAttribute('data-ph')); x.className = i >= 0 ? 'on' : ''; x.setAttribute('data-n', i >= 0 ? i + 1 : ''); }); prev(); };
        el.querySelector('.pe-l').addEventListener('input', prev);
        $('pGo').onclick = async function () {
          var p = row(), m = $('pM'); m.className = 'bz-msg bad';
          if (p.title.length < 2) { m.textContent = 'Please say what the deal is.'; return; }
          if (p.kind === 'special' && !p.until) { m.textContent = 'Every deal needs an end date.'; return; }
          if (p.was_price != null && !(p.was_price > p.price)) { m.textContent = 'The regular price should be higher than the sale price.'; return; }
          if (lend && LENDING.test([p.title, p.body, p.fine].join(' '))) { m.textContent = 'Please take out loan or payment words (rate, APR, monthly, down payment, financing). Federal ad rules need full details for those.'; return; }
          $('pGo').disabled = true; m.className = 'bz-msg'; m.textContent = 'Posting…';
          var x = await sb.from('business_posts').insert(p).select('*').single();
          $('pGo').disabled = false;
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = /20 posts/.test(x.error.message) ? 'You can keep up to 20 live posts. Delete an old one first.' : /5 posts a day/.test(x.error.message) ? 'You can post up to 5 times a day.' : 'That didn’t post. Please try again.'; return; }
          posts(el, x.data);
        };
        wireCode(el.querySelector('#dlCode'));
        $('pL').onclick = async function (e) {
          var id = e.target.closest('[data-del]'); id = id && id.getAttribute('data-del');
          if (id && confirm('Delete this post? Codes already given stop working.')) { await sb.from('business_posts').delete().eq('id', id); posts(el); return; }
          var sh = e.target.closest('[data-share]'); if (!sh) return;
          var p = list.filter(function (x) { return x.id === sh.getAttribute('data-share'); })[0];
          shareKit(sh.closest('.pr-info').querySelector('.pr-sk'), p, cur);
        };
        if (justPosted) {
          var d = $('pDone');
          d.innerHTML = '<div class="hq-card good"><b>Posted!</b><p class="hq-fine" style="margin:4px 0 0" id="pDn">' + (justPosted.alert && nFol ? 'Sending alerts to your followers…' : cur.status === 'live' ? 'It’s on your page and in “Deals near you”.' : 'Drivers see it once your page is live.') + '</p></div><div id="pDk"></div>';
          shareKit(d.querySelector('#pDk'), justPosted, cur);
          if (justPosted.alert && nFol) setTimeout(async function () { var a = await sb.from('business_posts').select('alerted').eq('id', justPosted.id).single(); var n = (a.data && a.data.alerted) || 0; var t = d.querySelector('#pDn'); if (t) t.textContent = n ? n + ' follower' + (n > 1 ? 's' : '') + ' get an alert (phone alerts wait until 8 AM at night). It’s also on your page and in “Deals near you”.' : 'None of your followers asked for this kind of alert. It’s on your page and in “Deals near you”.'; }, 1500);
          d.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      async function sales(el) {
        var r = await sb.from('business_sales').select('*').eq('business_id', cur.id).order('day', { ascending: false }).limit(100);
        var list = r.data || [], month = new Date().toISOString().slice(0, 7);
        var mon = list.filter(function (x) { return String(x.day).slice(0, 7) === month; }), sum = mon.reduce(function (a, x) { return a + (Number(x.amount) || 0); }, 0);
        var withAmt = mon.filter(function (x) { return x.amount != null; });
        el.innerHTML = head('SALES FROM CARVESSA · ' + new Date().toLocaleString('en-US', { month: 'long' }).toUpperCase(), money(sum) || '$0', 'you reported') +
          '<div class="hq-laps"><div><small>CUSTOMERS FROM CARVESSA</small><b>' + mon.length + '</b></div><div><small>AVERAGE TICKET</small><b>' + (withAmt.length ? money(Math.round(sum / withAmt.length)) : '–') + '</b></div><div><small>WHAT CARVESSA COST YOU</small><b>$0</b></div></div>' +
          '<div class="hq-card"><h4>MARK A CUSTOMER WHO CAME FROM CARVESSA</h4><div class="bz-two"><label class="bz-f"><span>Amount (optional)</span><input id="sA" inputmode="decimal" placeholder="$140"></label><label class="bz-f"><span>What for (optional)</span><input id="sN" maxlength="120" placeholder="Brake pads"></label></div><div class="bz-row"><button type="button" class="bz-btn" id="sGo">✓ Became a customer</button></div><div class="bz-msg" id="sM" role="status"></div><p class="hq-fine">Only you see this. We never see your register. It’s how you know Carvessa is worth it.</p></div>' +
          '<div id="sL">' + list.map(function (x) { return '<div class="hq-row"><span>' + esc(shortDay(x.day)) + '</span><span>' + esc(x.note || 'Customer') + '</span><b>' + (x.amount != null ? money(x.amount) : '–') + '</b><button type="button" class="bz-btn red bz-small" data-del="' + x.id + '" aria-label="Delete">✕</button></div>'; }).join('') + '</div>';
        el.querySelector('#sGo').onclick = async function () {
          var a = el.querySelector('#sA').value.replace(/[^\d.]/g, ''), m = el.querySelector('#sM');
          var x = await sb.from('business_sales').insert({ business_id: cur.id, amount: a ? Number(a) : null, note: el.querySelector('#sN').value.trim() || null });
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
          sales(el);
        };
        el.querySelector('#sL').onclick = async function (e) { var id = e.target.getAttribute('data-del'); if (id && confirm('Delete this sale?')) { await sb.from('business_sales').delete().eq('id', id); sales(el); } };
      }

      // Money (picture 539): receipts, money in, Carvessa brought you, bills, miles, year download. Code in bizmoney.js.
      async function moneyTab(el) {
        el.innerHTML = '<div class="hq-load">Loading…</div>';
        try { if (!window.CVMoney) await new Promise(function (ok, bad) { var sc = document.createElement('script'); sc.src = '/assets/bizmoney.js?v=2'; sc.onload = ok; sc.onerror = bad; document.head.appendChild(sc); }); }
        catch (e) { el.innerHTML = '<p class="bz-msg bad">Money didn’t load. Please refresh the page.</p>'; return; }
        return window.CVMoney.render(el, { sb: sb, cur: cur, esc: esc, money: money, icon: icon, head: head, proOf: proOf, plan: PLAN_OF, go: go, shrink: shrink });
      }

      async function reviews(el, filter) {
        filter = filter || 'all';
        var r = await sb.from('business_reviews').select('*').eq('business_id', cur.id).order('created_at', { ascending: false });
        var all = r.data || [], vis = all.filter(function (x) { return x.status === 'visible'; });
        var avg = vis.length ? (vis.reduce(function (a, x) { return a + x.stars; }, 0) / vis.length) : 0;
        var need = vis.filter(function (x) { return !x.reply; });
        setTimeout(function () {
          var k = el.querySelector('#rvKit'); if (!k) return;
          k.querySelector('#rkCopy').onclick = async function () { var m = k.querySelector('#rkM'); try { await navigator.clipboard.writeText(reviewAsk(cur)); m.className = 'bz-msg good'; m.textContent = 'Copied the message with your link. Paste it in a text or email.'; } catch (e) { prompt('Copy this message:', reviewAsk(cur)); } };
          var sh = k.querySelector('#rkShare'); if (sh) sh.onclick = function () { navigator.share({ title: 'Review ' + cur.name, text: reviewAsk(cur) }).catch(function () {}); };
          var gSave = async function (v) {
            var gm = k.querySelector('#rkGM'), x = await sb.rpc('biz_set_google_review', { b: cur.id, url: v });
            if (x.error) { gm.className = 'bz-msg bad'; gm.textContent = (x.error.message || '').replace(/^.*?:\s*/, '') || 'That didn’t save. Please try again.'; return; }
            cur.google_review = x.data || null; await reviews(el, filter); var g2 = el.querySelector('#rkGM'); if (g2) { g2.className = 'bz-msg good'; g2.textContent = cur.google_review ? 'Saved. Customers can now pick Carvessa or Google.' : 'Removed. Only your Carvessa link is offered.'; }
          };
          var gs = k.querySelector('#rkGSave'); if (gs) gs.onclick = function () { var v = k.querySelector('#rkG').value.trim(); if (!v) { var gm = k.querySelector('#rkGM'); gm.className = 'bz-msg bad'; gm.textContent = 'Paste your Google review link first.'; return; } gSave(v); };
          var gd = k.querySelector('#rkGDel'); if (gd) gd.onclick = function () { gSave(null); };
        }, 0);
        var list = filter === 'need' ? need : filter === 'low' ? vis.filter(function (x) { return x.stars <= 3; }) : all;
        el.innerHTML = head('FROM THE STANDS', 'Reviews', vis.length ? '★ ' + avg.toFixed(1) + ' · ' + vis.length : 'none yet') +
          '<p class="hq-fine">From Carvessa members. You can reply in public and report a review that breaks our <a href="/business/review-rules/" target="_blank">Review Rules</a>. Nobody can edit, hide or buy reviews.</p>' +
          (cur.status === 'live' ? '<div class="hq-card rv-kit" id="rvKit"><h4>GET MORE REVIEWS</h4><p class="hq-fine" style="margin-top:0">Most happy customers forget to write one. Ask every customer after a visit, not only the happy ones. Never offer a discount or gift for a review.</p>' +
            '<div class="lk-show"><b>Your review link <small>opens your page with the review form</small></b><button type="button" class="bz-btn bz-small" id="rkCopy">' + icon('copy', 16) + 'Copy link</button>' + (navigator.share ? '<button type="button" class="bz-btn soft bz-small" id="rkShare">' + icon('share', 16) + 'Share</button>' : '') + '<a class="bz-btn soft bz-small" id="rkSms" href="sms:?&body=' + encodeURIComponent(reviewAsk(cur)) + '">Text it</a></div>' +
            '<div class="bz-row"><a class="bz-btn soft bz-small" href="/business/flyer/?rv=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">' + icon('print', 16) + 'Print a counter card with a QR code</a></div>' +
            '<p class="hq-fine">Booked customers: tap “Ask for a review” in Appointments when their car is ready. It goes to their Carvessa messages.</p><div class="bz-msg" id="rkM" role="status"></div>' +
            '<div class="rk-g"><b>' + icon('star', 16) + ' Google reviews too <small>optional</small></b>' +
              (cur.google_review ? '<p class="hq-fine" style="margin:4px 0 8px">✓ Saved. Your review message, counter card and the thank-you after a Carvessa review also offer Google.</p>' : '<p class="hq-fine" style="margin:4px 0 8px">Add your Google review link and we offer both: “Review us on Carvessa or Google.”</p>') +
              (cur.role === 'front' ? (cur.google_review ? '' : '<p class="hq-fine">Ask the owner or a manager to add it.</p>') :
              '<div class="rk-gf"><label class="bz-f"><span>Your Google review link</span><input id="rkG" inputmode="url" autocomplete="off" maxlength="300" placeholder="https://g.page/r/…/review" value="' + esc(cur.google_review || '') + '"></label><button type="button" class="bz-btn bz-small" id="rkGSave">Save</button>' + (cur.google_review ? '<button type="button" class="linkish" id="rkGDel">Remove</button>' : '') + '</div>' +
              '<details class="rk-how"><summary>Where do I find it?</summary><ol><li>Open <a href="https://business.google.com/" target="_blank" rel="noopener">Google Business Profile</a> (or search your shop name on Google while logged in).</li><li>Tap <b>Ask for reviews</b> (or <b>Get more reviews</b>).</li><li>Copy the link and paste it here.</li></ol><p class="hq-fine">Google’s rules: ask every customer, never only the happy ones, and never give a discount or gift for a review. Carvessa shows the Google button to every reviewer.</p></details>') +
              '<div class="bz-msg" id="rkGM" role="status"></div></div></div>' : '') +
          '<div class="bz-chips" id="rvF">' + [['all', 'All ' + all.length], ['need', 'Need a reply · ' + need.length], ['low', '1–3 stars · ' + vis.filter(function (x) { return x.stars <= 3; }).length]].map(function (f) { return '<button type="button" data-f="' + f[0] + '" class="' + (filter === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</div>' +
          (list.length ? list.map(function (x) {
            var pics = (x.photos || []);
            return '<div class="hq-card rv-item" data-id="' + x.id + '"><div class="rv-top">' + starRow(x.stars) + '<b>' + esc(x.first_name) + '</b><small>' + ago(x.created_at) + (x.updated_at && x.updated_at.slice(0, 16) !== x.created_at.slice(0, 16) ? ' · edited' : '') + '</small></div>' +
              (x.status !== 'visible' ? '<div class="hq-note">Hidden by Carvessa' + (x.removed_reason ? ': ' + esc(x.removed_reason) : '') + '</div>' : '') +
              (x.body ? '<p>' + esc(x.body) + '</p>' : '') +
              (pics.length ? (x.photos_ok ? '<div class="rv-pics">' + pics.map(function (p) { return '<img src="' + photoUrl(p) + '" alt="Review photo" loading="lazy">'; }).join('') + '</div>' : '<p class="hq-fine">' + pics.length + ' photo' + (pics.length > 1 ? 's' : '') + ' waiting for our check.</p>') : '') +
              '<label class="bz-f"><span>' + (x.reply ? 'Your public reply' : 'Reply in public') + '</span><textarea data-r="' + x.id + '" maxlength="600" placeholder="Thank you, ' + esc(x.first_name) + '! …">' + esc(x.reply || '') + '</textarea></label>' +
              '<div class="bz-row"><button type="button" class="bz-btn bz-small" data-save="' + x.id + '">' + (x.reply ? 'Update reply' : 'Post reply') + '</button>' + (x.reply ? '<button type="button" class="bz-btn soft bz-small" data-clear="' + x.id + '">Delete reply</button>' : '') + '<button type="button" class="bz-btn red bz-small" data-rep="' + x.id + '">Report</button></div><div class="rv-rep-box"></div><div class="bz-msg" role="status"></div></div>';
          }).join('') : '<div class="hq-card">' + (all.length ? 'Nothing here.' : 'No reviews yet. Tip: give your customers your page link or QR code and ask them to review you.') + '</div>');
        el.querySelector('#rvF').onclick = function (e) { var f = e.target.getAttribute('data-f'); if (f) reviews(el, f); };
        el.onclick = async function (e) {
          var id = e.target.getAttribute('data-save') || e.target.getAttribute('data-clear'), rep = e.target.getAttribute('data-rep');
          if (rep) { reportBox(e.target.closest('.rv-item').querySelector('.rv-rep-box'), rep); return; }
          if (!id) return;
          var card = e.target.closest('.rv-item'), m = card.querySelector('.bz-msg'), txt = e.target.getAttribute('data-clear') ? '' : card.querySelector('textarea').value.trim();
          var x = await sb.from('business_reviews').update({ reply: txt || null }).eq('id', id);
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
          reviews(el, filter);
        };
      }

      async function messages(el, openId) {
        var r = await sb.from('biz_chats').select('*').eq('business_id', cur.id).order('last_at', { ascending: false }).limit(100);
        var chats = r.data || [], unread = function (c) { return !c.biz_seen_at || c.last_at > c.biz_seen_at; };
        el.innerHTML = head('TEAM RADIO', 'Messages', chats.filter(unread).length ? chats.filter(unread).length + ' new' : '') +
          '<p class="hq-fine">Drivers who wrote to you from Carvessa. Quote requests come with their car and problem. Answer fast: the first good answer often wins the job.</p>' +
          '<div class="bz-row"><button type="button" class="bz-btn" id="nmGo">＋ New message</button></div><div id="nmBox"></div>' +
          (chats.length ? '<div class="ch-wrap"><div class="ch-side">' + chats.map(function (c) { return '<button type="button" data-chat="' + c.id + '" class="' + (c.id === openId ? 'on ' : '') + (unread(c) ? 'new' : '') + '"><b>' + esc(c.driver_name) + (c.car ? ' · ' + esc(c.car) : '') + '</b><small>' + (c.kind === 'quote' ? 'Quote · ' : '') + esc(c.topic || 'Message') + '</small><small>' + when(c.last_at) + (c.status !== 'open' ? ' · ' + c.status : '') + '</small></button>'; }).join('') + '</div><div class="ch-main" id="chMain"><p class="hq-fine">Pick a chat.</p></div></div>'
          : '<div class="hq-card">No messages yet. When your page is live, drivers can message you or ask for a quote from it.</div>');
        function open(id) {
          var c = chats.filter(function (x) { return x.id === id; })[0]; if (!c) return;
          [].forEach.call(el.querySelectorAll('[data-chat]'), function (b) { b.classList.toggle('on', b.getAttribute('data-chat') === id); if (b.getAttribute('data-chat') === id) b.classList.remove('new'); });
          var left = el.querySelectorAll('[data-chat].new').length, bd = shell.querySelector('#hqMsgN'), hm = el.querySelector('.hq-h em');
          if (bd) { bd.hidden = !left; bd.textContent = left; } if (hm) hm.textContent = left ? left + ' new' : 'all read';
          var main = el.querySelector('#chMain'); main.innerHTML = '<div id="chT1"></div><div class="bz-row">' + (c.status === 'open' ? '<button type="button" class="bz-btn soft bz-small" data-st="closed">Mark done</button>' : '<button type="button" class="bz-btn soft bz-small" data-st="open">Reopen</button>') + (c.status !== 'blocked' ? '<button type="button" class="bz-btn red bz-small" data-st="blocked">Block this driver</button>' : '') + '</div>';
          loadTeam().then(function () { chatThread(main.querySelector('#chT1'), c, true, c.driver_name + (c.car ? ' · ' + c.car : ''), team.length ? whoSent : null, { bizId: cur.group_id || cur.id, prOk: PR_KINDS.indexOf(cur.kind) >= 0 && cur.role !== 'front' && !cur.group_id, pro: proOf(cur), goPlan: cur.role === 'owner' ? function () { go('plan'); } : null }); });
          main.onclick = async function (e) {
            var v = e.target.getAttribute('data-st'); if (!v) return;
            if (v === 'blocked' && !confirm('Block this driver? They won’t be able to message you.')) return;
            await sb.from('biz_chats').update({ status: v }).eq('id', c.id); messages(el, c.id);
          };
        }
        el.onclick = function (e) { var b = e.target.closest('[data-chat]'); if (b) open(b.getAttribute('data-chat')); };
        el.querySelector('#nmGo').onclick = function () { var bx = el.querySelector('#nmBox'); if (bx.innerHTML) { bx.innerHTML = ''; return; } writeFirst(bx, function (id) { messages(el, id); }); };
        if (openId) open(openId);
      }
      // A shop writes first (picture 293 part 1): only to people who wrote to it or follow it with messages on.
      async function writeFirst(bx, done) {
        if (cur.status !== 'live') { bx.innerHTML = '<div class="hq-card">You can write to customers once your page is live.</div>'; return; }
        bx.innerHTML = '<div class="hq-card">Loading your customers…</div>';
        var r = await sb.rpc('biz_customers', { b: cur.id }), list = r.data || [], pick = null;
        if (r.error || !list.length) { bx.innerHTML = '<div class="hq-card nm"><b>No customers to write to yet</b><p class="hq-fine">You can write to people who messaged you, asked you for a quote, or follow you with “Messages from this shop” turned on. Never strangers.</p></div>'; return; }
        var QS = ['Your car is ready for pickup.', 'Time for an oil change? Want me to save you a spot?', 'Thanks for coming in! Let us know how everything runs.', 'Here’s the price for what you asked about.'];
        bx.innerHTML = '<div class="hq-card nm"><b>New message</b><p class="hq-fine">Your customers: ' + list.length + ' (wrote to you or follow you with messages on).</p>' +
          '<label class="bz-f"><span>To</span><select id="nmTo"><option value="">Pick a customer</option>' + list.map(function (c, i) { return '<option value="' + i + '">' + esc(c.name) + (c.car ? ' · ' + esc(c.car) : '') + ' · ' + (c.how === 'follower' ? 'follows you' : c.how === 'both' ? 'wrote to you + follows you' : 'wrote to you') + '</option>'; }).join('') + '</select></label>' +
          '<div class="nm-qs">' + QS.map(function (q) { return '<button type="button" class="bz-chip" data-q="' + esc(q) + '">' + esc(q.split(/[.?!]/)[0]) + '</button>'; }).join('') + '</div>' +
          '<label class="bz-f"><span>Message</span><textarea id="nmT" maxlength="1000" rows="3" placeholder="Hi! …"></textarea></label>' +
          '<div class="bz-row"><button type="button" class="bz-btn soft bz-small" id="nmOf">＋ Add an offer with a price</button></div><div class="of-build" hidden></div>' +
          '<div class="bz-row"><button type="button" class="bz-btn" id="nmSend">Send</button></div><div class="bz-msg" id="nmM" role="status"></div>' +
          '<p class="hq-fine">They can reply, stop messages from you or report it. Up to 20 new chats a day, 8 AM–9 PM. Their phone and email stay private.</p></div>';
        var q = function (s) { return bx.querySelector(s); }, ob = null;
        bx.querySelector('.nm-qs').onclick = function (e) { var t = e.target.getAttribute('data-q'); if (t) { q('#nmT').value = t; q('#nmT').focus(); } };
        q('#nmOf').onclick = function () {
          var b = q('.of-build'); if (!b.hidden) { b.hidden = true; b.innerHTML = ''; ob = null; return; }
          b.hidden = false; ob = offerBuilder(b, function () { return 'Tap Send below to send the message with this offer.'; });
          var go = b.querySelector('#ofGo'); if (go) go.remove();
        };
        q('#nmSend').onclick = async function () {
          var m = q('#nmM'), i = q('#nmTo').value, body = q('#nmT').value.trim(), L = ob ? ob.lines() : [], OX = ob ? ob.extra() : {};
          m.className = 'bz-msg bad';
          if (i === '') { m.textContent = 'Pick a customer.'; return; }
          if (!body && !L.length) { m.textContent = 'Write a message or add an offer.'; return; }
          var offer = L.length ? { title: (q('#ofT') && q('#ofT').value.trim()) || L[0].t, lines: L, until: q('#ofU') ? q('#ofU').value : null, note: q('#ofN') ? q('#ofN').value.trim() : '', warranty: OX.warranty || '', earliest: OX.earliest || '' } : null;
          this.disabled = true; m.className = 'bz-msg'; m.textContent = 'Sending…';
          var x = await sb.rpc('biz_write_first', { b: cur.id, d: list[+i].driver, body: body, offer: offer });
          this.disabled = false;
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = /8 AM/.test(x.error.message) ? 'You can write first between 8 AM and 9 PM (Atlanta time).' : /20 new/.test(x.error.message) ? 'Up to 20 new chats a day. Try again tomorrow.' : /isn.t taking/.test(x.error.message) ? 'This driver isn’t taking messages from you.' : /live/.test(x.error.message) ? 'Your page must be live to write to customers.' : 'That didn’t send. Please try again.'; return; }
          done(x.data);
        };
      }
      function soon(el) {
        var rv = tab === 'reviews';
        el.innerHTML = head(rv ? 'FROM THE STANDS' : 'TEAM RADIO', rv ? 'Reviews' : 'Messages', 'Coming next') +
          '<div class="hq-card">' + (rv ? 'Reviews from Carvessa members, with photos, are coming next. You’ll reply in public and can report a review that breaks our <a href="/business/review-rules/" target="_blank">Review Rules</a>. Nobody can buy or hide reviews.' : 'Drivers will message you right here, with their car and their mechanic note from Carvessa’s help. Their phone and email stay private unless they share them. Quote requests come here too.') + '</div>';
      }
      function settings(el, focus) {
        if (focus) setTimeout(function () { var f = el.querySelector('#' + focus); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
        var sug = SUGGEST[cur.kind];
        el.innerHTML = head('ACCOUNT', 'Look and settings') +
          '<div class="hq-card" id="hqLink"><h4>YOUR PAGE LINK</h4><p class="hq-fine" style="margin-top:0">Put it on Instagram, Facebook, Google, your receipts and business cards.</p>' +
            '<div class="lk-show"><b id="lkNow">carvessa.app/b/' + esc(cur.slug) + '</b><button type="button" class="bz-btn bz-small" id="lkCopy">' + icon('copy', 16) + 'Copy</button>' + (navigator.share ? '<button type="button" class="bz-btn soft bz-small" id="lkShare">' + icon('share', 16) + 'Share</button>' : '') + '</div>' +
            '<label class="bz-f"><span>Change it (letters, numbers and dashes)</span><div class="lk-edit"><em>carvessa.app/b/</em><input id="lkIn" maxlength="40" value="' + esc(cur.slug) + '" autocapitalize="none" spellcheck="false"></div></label><div class="bz-row"><button type="button" class="bz-btn soft bz-small" id="lkSave">Save my new link</button></div><div class="bz-msg" id="lkM" role="status"></div><p class="hq-fine">Your old link keeps working too.</p></div>' +
          '<div class="hq-card" id="hqParts"><h4>PARTS CUSTOMERS BRING</h4><p class="hq-fine" style="margin-top:0">Some drivers buy their own parts. Tell them what you do. It shows on your page and next to your quotes.</p><div class="bz-chips" id="cpK">' + [['yes', 'We install them'], ['no', 'We use our own parts'], ['ask', 'Ask us']].map(function (o) { return '<button type="button" data-cp="' + o[0] + '" class="' + (cur.customer_parts === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div><div class="bz-msg" id="cpM" role="status"></div></div>' +
          '<div class="hq-card" id="hqColor"><h4>YOUR COLOR AND PAGE LOOK</h4><p class="hq-fine">One color for your page and Business HQ. We keep button text easy to read.</p>' +
            '<div class="cl-logo">' + logoHtml(cur, 'cl-lg') + '<div><b>' + (cur.logo ? 'Match my logo' : 'No logo yet') + '</b><small>' + (cur.logo ? 'We find the colors in your logo.' : 'Add a logo in My page, then we can match it.') + '</small></div>' + (cur.logo ? '<button type="button" class="bz-btn soft bz-small" id="clMatch">Match my logo</button>' : '') + '</div><div id="clSug"></div>' +
            '<div class="cl-sw">' + SWATCH.map(function (w) { return '<button type="button" data-c="' + w[0] + '" style="background:' + w[0] + '" aria-label="' + w[1] + '" class="' + (brandOf(cur).toLowerCase() === w[0].toLowerCase() ? 'on' : '') + '"></button>'; }).join('') + '<label class="cl-any">Any color <input type="color" id="clAny" value="' + brandOf(cur) + '"></label></div>' +
            '<h4 style="margin-top:14px">YOUR DESIGN</h4><p class="hq-fine" style="margin-top:0">' + (cur.site_design ? 'Your page uses this design with your color and logo.' : 'We picked the design made for your kind of business. Tap another to switch.') + '</p><div class="dz" id="sdPick">' + DESIGNS.filter(function (d) { return designFits(d, cur.kind); }).sort(function (x, y) { return (y[5] ? 1 : 0) - (x[5] ? 1 : 0); }).map(function (d) {
              return '<button type="button" data-sd="' + d[0] + '" class="' + (designOf(cur) === d[0] ? 'on' : '') + (d[4] ? '' : ' soon') + '"><i class="dz-pv dz-' + d[0] + '"></i><b>' + esc(d[1]) + '</b><small>' + esc(d[2]) + '</small><span class="dz-tag ' + (d[3] ? 'free' : 'pro') + '">' + (d[3] ? 'FREE' : d[4] ? 'PRO' : 'PRO · SOON') + '</span></button>';
            }).join('') + '</div>' +
            '<h4 style="margin-top:14px">YOUR PAGE</h4><div class="cl-th" id="clTh">' + [['bold', 'Bold', 'Big color block with your name'], ['clean', 'Clean', 'White, color on buttons'], ['night', 'Night', 'Dark page, bright color']].map(function (t) { return '<button type="button" data-t2="' + t[0] + '" class="' + ((cur.page_theme || 'bold') === t[0] ? 'on' : '') + '"><i class="th-' + t[0] + '"></i><b>' + t[1] + '</b><small>' + t[2] + '</small></button>'; }).join('') + '</div>' +
            '<h4 style="margin-top:14px">BUSINESS HQ LOOK</h4><p class="hq-fine" style="margin-top:0">Day, night, or follow your phone. Saved on this device.</p><div class="bz-chips" id="clHq">' + [['day', '☀ Day'], ['night', '☾ Night'], ['auto', 'Auto']].map(function (o) { return '<button type="button" data-d="' + o[0] + '" class="' + ((window.__cvThemePick ? window.__cvThemePick() : 'auto') === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
            '<div class="bz-row"><a class="bz-btn soft bz-small" href="/shops/?b=' + encodeURIComponent(cur.slug) + '" target="_blank" rel="noopener">See my page</a></div><div class="bz-msg" id="lM" role="status"></div></div>' +
          '<div class="hq-card"><h4>EMAIL ALERTS</h4><label class="bz-ck" style="margin:4px 0"><input type="checkbox" id="nE"' + (cur.notify_email !== false ? ' checked' : '') + '><span>Email me at <b>' + esc(u.email) + '</b> when a driver messages me, asks for a quote or writes a review.</span></label><p class="hq-fine">At most one email per chat every 15 minutes while you haven’t read it. Drivers get an email when you answer.</p><div class="bz-msg" id="nM" role="status"></div></div>' +
          '<div class="hq-card" id="hqIdea"><h4>SEND US AN IDEA OR A TIP</h4><p class="hq-fine">A feature you want, something that isn’t working, or a tip you’d like to share with other shops. We read every one.</p><div class="bz-chips idea-kinds" id="iK"><button type="button" data-ik="new" class="on">A feature I want</button><button type="button" data-ik="broken">Something isn’t working</button><button type="button" data-ik="tip">A tip to share</button></div><label class="bz-f"><span>Your idea</span><textarea id="iT" maxlength="1000" placeholder="I’d like to post a deal for one day only."></textarea></label><div class="bz-row"><button type="button" class="bz-btn" id="iGo">Send</button></div><div class="bz-msg" id="iM" role="status"></div></div>' +
          '<div class="hq-card"><h4>LOGIN</h4>Signed in as <b>' + esc(u.email) + '</b>.<div class="bz-row"><a class="bz-btn soft bz-small" href="/business/terms/" target="_blank">Partner Terms</a><a class="bz-btn soft bz-small" href="mailto:hello@carvessa.app?subject=' + encodeURIComponent('Question about ' + cur.name) + '">Ask Carvessa a question</a></div><p class="hq-fine">You agreed to the Partner Terms version ' + esc(cur.terms_version || '') + (cur.agreed_at ? ' on ' + esc(new Date(cur.agreed_at).toLocaleDateString('en-US')) : '') + '.</p></div>' +
          '<div class="hq-card hq-red"><h4>RED FLAG ZONE</h4><b>Delete this page</b><p class="hq-fine">Removes your page, services, posts and sales. Type DELETE to confirm.</p><div class="bz-two"><label class="bz-f"><span>Type DELETE</span><input id="dT" autocomplete="off"></label><div class="bz-row" style="align-self:end"><button type="button" class="bz-btn red" id="dGo">Delete page</button></div></div><div class="bz-msg" id="dM" role="status"></div><p class="hq-fine">Want to hide your page for a while instead? Write to hello@carvessa.app.</p></div>';
        if (cur.group_id) ['#hqColor', '#hqParts'].forEach(function (k) { var c = el.querySelector(k); if (c) { var n2 = document.createElement('div'); n2.className = 'hq-card lc-shared'; n2.textContent = (k === '#hqColor' ? 'Color, logo and design' : 'Parts customers bring') + ' are shared by all your locations. Change them on your main location.'; c.style.display = 'none'; c.before(n2); } });
        if (cur.group_id) { var rz = el.querySelector('.hq-red'); if (rz) { rz.querySelector('b').textContent = 'Delete this location'; rz.querySelector('.hq-fine').textContent = 'Removes this location’s page, photos and reviews. Your other locations stay. Type DELETE to confirm.'; } }
        else if (pages.some(function (p) { return p.group_id === cur.id; })) { var rz2 = el.querySelector('.hq-red .hq-fine'); if (rz2) rz2.textContent = 'Removes your page, services, posts and sales, AND every one of your other locations. Type DELETE to confirm.'; }
        if (cur.role !== 'owner') {
          // Team members (picture 426): no delete, no owner email alerts; Front desk can't change the page look or link.
          var hideCard = function (c) { if (c) c.style.display = 'none'; };
          hideCard(el.querySelector('.hq-red')); hideCard(el.querySelector('#nE') && el.querySelector('#nE').closest('.hq-card'));
          if (cur.role === 'front') ['#hqLink', '#hqParts', '#hqColor'].forEach(function (k) { hideCard(el.querySelector(k)); });
          var lv = document.createElement('div'); lv.className = 'hq-card'; lv.id = 'hqLeave';
          lv.innerHTML = '<h4>YOUR ROLE</h4><p style="margin-top:0">You’re ' + (cur.role === 'manager' ? 'a <b>Manager</b>' : 'on the <b>Front desk</b>') + ' at ' + esc(cur.name) + '. The owner chooses your role.</p><div class="bz-row"><button type="button" class="bz-btn soft bz-small" id="tmLeave">Leave this team</button></div><div class="bz-msg" id="tmLM" role="status"></div>';
          el.insertBefore(lv, el.querySelector('#hqIdea'));
          lv.querySelector('#tmLeave').onclick = async function () {
            if (!confirm('Leave ' + cur.name + '? You lose access right away. The owner can invite you again.')) return;
            var mine = (await loadTeam()).filter(function (t) { return t.user_id === u.id; })[0];
            var y = mine ? await sb.rpc('team_remove', { mid: mine.id }) : { error: { message: 'missing' } };
            if (y.error) { lv.querySelector('#tmLM').className = 'bz-msg bad'; lv.querySelector('#tmLM').textContent = 'That didn’t work. Please try again.'; return; }
            location.href = '/business/edit/';
          };
        }
        var ik = 'new';
        el.querySelector('#iK').onclick = function (e) { var k = e.target.getAttribute('data-ik'); if (k) { ik = k; [].forEach.call(this.children, function (b) { b.className = b.getAttribute('data-ik') === k ? 'on' : ''; }); } };
        el.querySelector('#iGo').onclick = async function () {
          var t = el.querySelector('#iT').value.trim(), m = el.querySelector('#iM'); m.className = 'bz-msg bad';
          if (t.length < 3) { m.textContent = 'Please type your idea.'; return; }
          var x = await sb.from('feedback').insert({ mood: ik === 'broken' ? 'confused' : 'ok', message: ('[Business idea: ' + ik + '] ' + t + ' — ' + cur.name).slice(0, 1200), screen: 'biz-hq', platform: 'web' });
          if (x.error) { m.textContent = 'That didn’t send. Please try again.'; return; }
          el.querySelector('#iT').value = ''; m.className = 'bz-msg good'; m.textContent = 'Sent. Thank you! We read every idea.';
        };
        el.querySelector('#nE').onchange = async function () {
          var v = this.checked, x = await sb.from('businesses').update({ notify_email: v }).eq('id', cur.id), m = el.querySelector('#nM');
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save.'; this.checked = !v; return; }
          cur.notify_email = v; m.className = 'bz-msg good'; m.textContent = v ? 'Email alerts are on.' : 'Email alerts are off.';
        };
        var lkM = el.querySelector('#lkM'), lkIn = el.querySelector('#lkIn'), lkT;
        el.querySelector('#lkCopy').onclick = async function () { try { await navigator.clipboard.writeText(shortUrl(cur.slug)); lkM.className = 'bz-msg good'; lkM.textContent = 'Copied. Paste it anywhere.'; } catch (e) { prompt('Copy your link:', shortUrl(cur.slug)); } };
        if (el.querySelector('#lkShare')) el.querySelector('#lkShare').onclick = function () { navigator.share({ title: cur.name, url: shortUrl(cur.slug) }).catch(function () {}); };
        lkIn.oninput = function () {
          var v = lkIn.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'); if (v !== lkIn.value) lkIn.value = v;
          clearTimeout(lkT); if (v === cur.slug) { lkM.textContent = ''; return; }
          lkT = setTimeout(async function () { var r = await sb.rpc('business_link_free', { s: v }); lkM.className = 'bz-msg ' + (r.data ? 'good' : 'bad'); lkM.textContent = r.data ? '✓ carvessa.app/b/' + v + ' is free' : (v.length < 3 ? 'At least 3 letters or numbers.' : 'That link is taken or not allowed. Try another.'); }, 350);
        };
        el.querySelector('#lkSave').onclick = async function () {
          var v = lkIn.value.replace(/^-+|-+$/g, ''); if (v === cur.slug) return;
          var r = await sb.rpc('set_business_link', { b: cur.id, s: v });
          if (r.error) { lkM.className = 'bz-msg bad'; lkM.textContent = 'That link isn’t available. Try another.'; return; }
          cur.slug = r.data; el.querySelector('#lkNow').textContent = 'carvessa.app/b/' + cur.slug; lkM.className = 'bz-msg good'; lkM.textContent = 'Saved. Your new link is carvessa.app/b/' + cur.slug + '. Old links still work.';
        };
        el.querySelector('#cpK').onclick = async function (e) {
          var v = e.target.getAttribute('data-cp'); if (!v) return;
          var x = await sb.from('businesses').update({ customer_parts: v }).eq('id', cur.id), m = el.querySelector('#cpM');
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
          cur.customer_parts = v; [].forEach.call(this.children, function (z) { z.className = z.getAttribute('data-cp') === v ? 'on' : ''; }); m.className = 'bz-msg good'; m.textContent = 'Saved. It shows on your page.';
        };
        async function saveLook(up, msg) {
          var x = await sb.from('businesses').update(up).eq('id', cur.id), m = el.querySelector('#lM');
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t save. Please try again.'; return; }
          Object.assign(cur, up); look(); m.className = 'bz-msg good'; m.textContent = msg || 'Saved.';
          [].forEach.call(el.querySelectorAll('.cl-sw button'), function (b) { b.classList.toggle('on', b.getAttribute('data-c').toLowerCase() === brandOf(cur).toLowerCase()); });
          [].forEach.call(el.querySelectorAll('#sdPick button'), function (b) { b.classList.toggle('on', b.getAttribute('data-sd') === designOf(cur)); });
          [].forEach.call(el.querySelectorAll('#clTh button'), function (b) { b.classList.toggle('on', b.getAttribute('data-t2') === (cur.page_theme || 'bold')); });
          [].forEach.call(el.querySelectorAll('#clHq button'), function (b) { b.classList.toggle('on', b.getAttribute('data-d') === (window.__cvThemePick ? window.__cvThemePick() : 'auto')); });
        }
        var colorEl = el.querySelector('#hqColor');
        colorEl.onclick = async function (e) {
          var c = e.target.closest('[data-c]'), t = e.target.closest('[data-t2]'), d = e.target.closest('[data-d]');
          if (c) return saveLook({ brand_color: c.getAttribute('data-c') }, 'Saved. Your page and Business HQ use this color.');
          if (t) return saveLook({ page_theme: t.getAttribute('data-t2') }, 'Saved. Tap “See my page” to look.');
          var sd = e.target.closest('[data-sd]');
          if (sd) {
            var dd = DESIGNS.filter(function (x) { return x[0] === sd.getAttribute('data-sd'); })[0], lm = el.querySelector('#lM');
            if (!dd[4]) { lm.className = 'bz-msg'; lm.innerHTML = esc(dd[1]) + ' is coming soon with Pro. Clean Shop, Lot and Trust are ready now. <button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>'; return; }
            if (!dd[3] && !proOf(cur)) { lm.className = 'bz-msg bad'; lm.innerHTML = esc(dd[1]) + ' comes with Pro. <button type="button" class="bz-btn soft bz-small rp-go" data-tab="plan">See Pro</button>'; return; }
            return saveLook({ site_design: dd[0] }, 'Saved. Your page now uses ' + dd[1] + '.' + (dd[0] === 'before_after' ? ' Your first 2 photos show as before and after.' : dd[0] === 'street' ? ' Your first 6 photos make the photo wall.' : dd[0] === 'showroom' ? ' Your newest car with a photo is the feature.' : dd[0] === 'family' ? ' Add “since” year and your story in My page.' : '') + ' Tap “See my page” to look.');
          }
          if (d) { if (window.__cvTheme) window.__cvTheme(d.getAttribute('data-d')); [].forEach.call(el.querySelectorAll('#clHq button'), function (b) { b.classList.toggle('on', b === d); }); var lm = el.querySelector('#lM'); if (lm) { lm.className = 'bz-msg good'; lm.textContent = 'Saved on this device.'; } return; }
          if (e.target.id === 'clMatch') {
            var box = el.querySelector('#clSug'); box.innerHTML = '<p class="hq-fine">Looking at your logo…</p>';
            var cols = await logoColors(photoUrl(cur.logo));
            box.innerHTML = cols.length ? '<p class="hq-fine" style="margin:6px 0 4px">We found these colors. Tap one:</p><div class="cl-sw">' + cols.map(function (h) { return '<button type="button" data-c="' + h + '" style="background:' + h + '" aria-label="Color ' + h + '"></button>'; }).join('') + '</div>' : '<p class="hq-fine">We couldn’t read colors from this logo. Pick one below.</p>';
          }
        };
        el.querySelector('#clAny').onchange = function () { saveLook({ brand_color: this.value }, 'Saved your color.'); };
        el.querySelector('#dGo').onclick = async function () {
          var m = el.querySelector('#dM'); m.className = 'bz-msg bad';
          if (el.querySelector('#dT').value.trim() !== 'DELETE') { m.textContent = 'Type DELETE in capital letters to confirm.'; return; }
          var x = await sb.from('businesses').delete().eq('id', cur.id);
          if (x.error) { m.textContent = 'That didn’t work. Please write to hello@carvessa.app.'; return; }
          location.reload();
        };
      }
      frame();
      if (joinMsg) { var jm = document.createElement('div'); jm.className = 'bz-msg good tm-welcome'; jm.setAttribute('role', 'status'); jm.textContent = joinMsg; shell.insertBefore(jm, shell.querySelector('.hq-body')); }
    });
    return;
  }


  // ---------- Picture 304: one bar on the driver's own pages ----------
  var MYPAGES = [['profile', '/profile/', 'Profile'], ['appts', '/appointments/', 'Appointments'], ['inbox', '/messages/', 'Messages'], ['following', '/following/', 'Shops I follow'], ['ask', '/ask/', 'Ask for a price']];
  if (mode === 'settings' || MYPAGES.some(function (x) { return x[0] === mode; })) {
    var myBar = document.createElement('nav'); myBar.className = 'my-bar'; myBar.setAttribute('aria-label', 'My Carvessa');
    myBar.innerHTML = MYPAGES.map(function (x) { return '<a href="' + x[1] + '"' + (x[0] === mode ? ' class="on" aria-current="page"' : '') + ' data-my="' + x[0] + '">' + x[2] + '<em hidden></em></a>'; }).join('');
    root.insertBefore(myBar, root.firstChild);
    sb.auth.getSession().then(async function (r) {
      var u = r.data.session && r.data.session.user; if (!u) return;
      var put = function (k, n) { var em = myBar.querySelector('[data-my="' + k + '"] em'); if (em && n) { em.hidden = false; em.textContent = n; } };
      var ch = await sb.from('biz_chats').select('last_at, driver_seen_at').eq('driver', u.id).limit(200);
      put('inbox', (ch.data || []).filter(function (c) { return c.last_at > c.driver_seen_at; }).length);
      var ap = await sb.from('appointments').select('id', { count: 'exact', head: true }).eq('status', 'offered');
      put('appts', ap.count || 0);
    });
  }



  // ---------- Picture 305: My profile + Settings (same account fields as the app: user_metadata) ----------
  var ALERT_DEF = { upkeep: true, price: true, nearby: false, rates: false, email: true };
  function firstName(u) { var m = u.user_metadata || {}; return ((m.name || m.full_name || '').trim().split(/\s+/)[0] || (u.email || '').split('@')[0] || '').slice(0, 40); }
  function avatarHtml(u, size) {
    var m = u.user_metadata || {}, a = m.avatar, art = a && window.CV_AVATARS && window.CV_AVATARS.filter(function (x) { return x.id === a; })[0];
    if (art) return '<span class="pf-av" style="width:' + size + 'px;height:' + size + 'px">' + art.xml + '</span>';
    var g = m.avatar_url || m.picture;
    if (g && a !== 'letter') return '<img class="pf-av" alt="" referrerpolicy="no-referrer" src="' + esc(g) + '" style="width:' + size + 'px;height:' + size + 'px">';
    return '<span class="pf-av pf-lt" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.44) + 'px">' + esc((firstName(u)[0] || '?').toUpperCase()) + '</span>';
  }
  function loadAvatars(done) {
    if (window.CV_AVATARS) { done(); return; }
    var sc = document.createElement('script'); sc.src = '/assets/avatars.js'; sc.onload = done; sc.onerror = done; document.head.appendChild(sc);
  }
  if (mode === 'settings' && q.get('out') === '1') {
    sb.auth.signOut().finally(function () { location.replace('/'); });
    return;
  }
  if (mode === 'profile') {
    account(function (u0) {
      root.querySelector('#bzAcct').innerHTML = '';
      loadAvatars(async function () {
        var u = u0, host = root.querySelector('#bzPro');
        var rv = await sb.from('reviews').select('id', { count: 'exact', head: true }).eq('user_id', u.id);
        function draw() {
          var m = u.user_metadata || {}, cars = m.my_cars || (m.my_car ? [m.my_car] : []);
          var since = new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          host.innerHTML = '<div class="bz-sec pf-top">' + avatarHtml(u, 72) + '<div><div class="pf-nm">' + esc(firstName(u)) + '</div><div class="rv-fine" style="margin:2px 0">Free member since ' + esc(since) + '</div><button type="button" class="ap-lk pf-chg" id="pfPic">Change picture</button></div></div>' +
            '<div class="pf-pick" id="pfPick" hidden></div>' +
            '<div class="bz-sec"><label class="bz-f"><span>First name</span><input id="pfN" autocomplete="given-name" maxlength="40" value="' + esc(firstName(u)) + '"></label>' +
            '<label class="bz-f"><span>ZIP code</span><input id="pfZ" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="' + esc(m.zip || '') + '"></label>' +
            '<label class="bz-f"><span>Email</span><input value="' + esc(u.email || '') + '" readonly class="pf-ro"></label>' +
            '<div class="bz-row"><button class="bz-btn" id="pfSave">Save</button></div><div class="bz-msg" id="pfM" role="status"></div>' +
            '<p class="rv-fine">Your ZIP sets prices, tax and shops near you. Your email can’t be changed here.</p></div>' +
            '<div class="bz-sec pf-list"><div class="pf-rw"><span>My cars</span><i>' + (cars.length ? cars.length + (cars.length === 1 ? ' car' : ' cars') : 'None yet') + ' · in the app</i></div>' +
            '<div class="pf-rw"><span>My reviews</span><i>' + (rv.count || 0) + ' · in the app</i></div>' +
            '<a class="pf-rw" href="/settings/"><span>Settings</span><i>Alerts, language, password ›</i></a></div>';
          host.querySelector('#pfSave').onclick = async function () {
            var n = host.querySelector('#pfN').value.trim(), z = host.querySelector('#pfZ').value.trim(), msg = host.querySelector('#pfM'), bt = this;
            msg.className = 'bz-msg bad';
            if (!n) { msg.textContent = 'Type your first name.'; return; }
            if (z && !/^\d{5}$/.test(z)) { msg.textContent = 'A ZIP code has 5 numbers.'; return; }
            bt.disabled = true; msg.className = 'bz-msg'; msg.textContent = 'Saving…';
            var r = await sb.auth.updateUser({ data: { name: n, zip: z } }); bt.disabled = false;
            if (r.error) { msg.className = 'bz-msg bad'; msg.textContent = 'Couldn’t save. Please try again.'; return; }
            u = r.data.user; draw(); var m2 = host.querySelector('#pfM'); m2.className = 'bz-msg ok'; m2.textContent = '✓ Saved. The app shows it too.';
          };
          host.querySelector('#pfPic').onclick = function () {
            var pk = host.querySelector('#pfPick'), set = 'normal';
            function grid() {
              pk.innerHTML = '<div class="pf-tabs" role="tablist"><button type="button" data-set="normal" class="' + (set === 'normal' ? 'on' : '') + '">Normal</button><button type="button" data-set="fun" class="' + (set === 'fun' ? 'on' : '') + '">Fun</button></div>' +
                '<div class="pf-grid">' + (window.CV_AVATARS || []).filter(function (x) { return x.set === set; }).map(function (x) { return '<button type="button" data-av="' + x.id + '" aria-label="' + esc(x.name) + '" class="' + ((u.user_metadata || {}).avatar === x.id ? 'on' : '') + '">' + x.xml + '</button>'; }).join('') + '</div>' +
                '<div class="bz-row"><button type="button" class="bz-btn soft bz-small" data-av="letter">Just use my first letter</button></div>' +
                '<p class="rv-fine">Want your own photo? Add it in the Carvessa app. It stays on your phone.</p>';
            }
            if (!pk.hidden) { pk.hidden = true; return; }
            grid(); pk.hidden = false;
            pk.onclick = async function (e) {
              var t = e.target.closest('[data-set]'); if (t) { set = t.getAttribute('data-set'); grid(); return; }
              var b = e.target.closest('[data-av]'); if (!b) return;
              var r = await sb.auth.updateUser({ data: { avatar: b.getAttribute('data-av') } });
              if (!r.error) { u = r.data.user; draw(); }
            };
          };
        }
        draw();
      });
    });
    return;
  }
  if (mode === 'settings') {
    account(function (u0) {
      root.querySelector('#bzAcct').innerHTML = '';
      var u = u0, host = root.querySelector('#bzSet');
      var google = (u.app_metadata || {}).provider === 'google';
      var al = Object.assign({}, ALERT_DEF, (u.user_metadata || {}).alerts || {});
      var T = function (k, label, sub) { return '<label class="pf-tg"><span><b>' + label + '</b><small>' + sub + '</small></span><input type="checkbox" class="fw-sw" data-al="' + k + '"' + (al[k] ? ' checked' : '') + '></label>'; };
      host.innerHTML = '<h2 class="pf-h">Alerts</h2><div class="bz-sec pf-list">' +
        T('upkeep', 'Maintenance reminders', 'Oil change coming up, from your miles') +
        T('price', 'Price drops', 'On your saved cars') +
        T('nearby', 'New cars for sale near you', 'That fit your plan') +
        T('rates', 'Loan rate changes', 'When car loan rates move') +
        T('email', 'Also by email', 'Phone alerts come first') +
        '<div class="bz-msg" id="stAm" role="status"></div>' +
        '<p class="rv-fine">Recall alerts and car payment reminders are turned on in the app. Appointment reminders always come. <a href="/following/">Deals from shops I follow ›</a></p></div>' +
        '<h2 class="pf-h">Language</h2><div class="bz-sec"><div class="pf-seg"><a href="/settings/" class="on" aria-current="true">English</a><a href="/es/" lang="es">Español</a></div><p class="rv-fine">In the app, change it on Me › Look &amp; language.</p></div>' +
        '<h2 class="pf-h">Account</h2><div class="bz-sec pf-list">' +
        '<div class="pf-rw"><span>Signed in as</span><i>' + esc(u.email || '') + (google ? ' · with Google' : '') + '</i></div>' +
        (google ? '' : '<button type="button" class="pf-rw" id="stPw"><span>Change password</span><i>›</i></button><div id="stPwBox" hidden></div>') +
        '<a class="pf-rw" href="/privacy/"><span>Privacy</span><i>›</i></a><a class="pf-rw" href="/terms/"><span>Terms</span><i>›</i></a>' +
        '<button type="button" class="pf-rw" id="stOut"><span>Log out</span><i>›</i></button>' +
        '<button type="button" class="pf-rw pf-red" id="stDel"><span>Delete my account</span><i>›</i></button><div id="stDelBox" hidden></div></div>';
      host.onchange = async function (e) {
        var c = e.target.closest('[data-al]'); if (!c) return;
        var k = c.getAttribute('data-al'), m = host.querySelector('#stAm'); al[k] = c.checked;
        var r = await sb.auth.updateUser({ data: { alerts: al } });
        if (r.error) { c.checked = !c.checked; al[k] = c.checked; m.className = 'bz-msg bad'; m.textContent = 'Couldn’t save. Please try again.'; return; }
        u = r.data.user; m.className = 'bz-msg ok'; m.textContent = '✓ Saved';
      };
      var pw = host.querySelector('#stPw');
      if (pw) pw.onclick = function () {
        var bx = host.querySelector('#stPwBox'); if (!bx.hidden) { bx.hidden = true; return; }
        bx.hidden = false;
        bx.innerHTML = '<label class="bz-f"><span>New password (8 or more characters)</span><input id="stP1" type="password" autocomplete="new-password"></label><label class="bz-f"><span>Type it again</span><input id="stP2" type="password" autocomplete="new-password"></label><div class="bz-row"><button class="bz-btn" id="stPs">Save new password</button></div><div class="bz-msg" id="stPm" role="status"></div>';
        bx.querySelector('#stPs').onclick = async function () {
          var a = bx.querySelector('#stP1').value, b2 = bx.querySelector('#stP2').value, m = bx.querySelector('#stPm'); m.className = 'bz-msg bad';
          if (a.length < 8) { m.textContent = 'Use a password with at least 8 characters.'; return; }
          if (a !== b2) { m.textContent = 'The two passwords don’t match.'; return; }
          this.disabled = true; var r = await sb.auth.updateUser({ password: a }); this.disabled = false;
          if (r.error) { m.textContent = /different|same/i.test(r.error.message) ? 'Pick a password you haven’t used here before.' : 'Couldn’t change it. Please try again.'; return; }
          bx.innerHTML = '<div class="bz-msg ok">✓ Password changed.</div>';
        };
      };
      host.querySelector('#stOut').onclick = function () { sb.auth.signOut().finally(function () { location.href = '/'; }); };
      host.querySelector('#stDel').onclick = function () {
        var bx = host.querySelector('#stDelBox'); if (!bx.hidden) { bx.hidden = true; return; }
        bx.hidden = false;
        bx.innerHTML = '<div class="pf-del"><b>Are you sure?</b><p>This deletes your Carvessa account for good: your profile, saved cars, reviews, messages, appointments and alerts, on the website and in the app. It can’t be undone.</p><div class="bz-row"><button type="button" class="bz-btn soft" id="stKeep">Keep my account</button><button type="button" class="bz-btn pf-delbtn" id="stDelGo">Delete for good</button></div><div class="bz-msg" id="stDm" role="status"></div></div>';
        bx.querySelector('#stKeep').onclick = function () { bx.hidden = true; };
        bx.querySelector('#stDelGo').onclick = async function () {
          var m = bx.querySelector('#stDm'); this.disabled = true; m.className = 'bz-msg'; m.textContent = 'Deleting…';
          var r = await sb.rpc('delete_my_account');
          if (r.error) { this.disabled = false; m.className = 'bz-msg bad'; m.textContent = 'Couldn’t delete your account. Please try again, or email hello@carvessa.app.'; return; }
          await sb.auth.signOut({ scope: 'local' }).catch(function () {});
          host.innerHTML = '<div class="bz-sec"><b>Your account is deleted.</b> Thank you for trying Carvessa.</div>';
        };
      };
    });
    return;
  }

  // ---------- My messages (drivers) ----------
  if (mode === 'inbox') {
    account(async function (u) {
      root.querySelector('#bzAcct').innerHTML = '<p class="rv-fine">Signed in as <b>' + esc(u.email) + '</b>.</p>';
      var r = await sb.from('biz_chats').select('*, businesses(name, slug)').eq('driver', u.id).order('last_at', { ascending: false }).limit(100);
      var chats = r.data || [], list = root.querySelector('#bzInbox');
      if (!chats.length) { list.innerHTML = '<div class="bz-sec">No messages yet. Open a business page on Carvessa and tap Message or Get a quote.</div>'; return; }
      var unread = function (c) { return c.last_at > c.driver_seen_at; };
      list.innerHTML = '<div class="ch-wrap"><div class="ch-side">' + chats.map(function (c) { var n = (c.businesses && c.businesses.name) || 'Business'; return '<button type="button" data-chat="' + c.id + '" class="' + (unread(c) ? 'new' : '') + '"><b>' + esc(n) + '</b><small>' + (c.kind === 'quote' ? 'Quote · ' : '') + esc(c.car || c.topic || 'Message') + '</small><small>' + when(c.last_at) + '</small></button>'; }).join('') + '</div><div class="ch-main" id="chMain"><p class="rv-fine">Pick a chat.</p></div></div>';
      list.onclick = function (e) {
        var b = e.target.closest('[data-chat]'); if (!b) return;
        var c = chats.filter(function (x) { return x.id === b.getAttribute('data-chat'); })[0];
        [].forEach.call(list.querySelectorAll('[data-chat]'), function (x) { x.classList.toggle('on', x === b); }); b.classList.remove('new');
        var main = list.querySelector('#chMain'); main.innerHTML = '<div id="chT1"></div>' + (c.businesses ? '<p class="rv-fine"><a href="/shops/?b=' + encodeURIComponent(c.businesses.slug) + '">Open their page ›</a></p>' : '');
        chatThread(main.querySelector('#chT1'), c, false, (c.businesses && c.businesses.name) || 'Business');
      };
      var want = q.get('chat') && list.querySelector('[data-chat="' + CSS.escape(q.get('chat')) + '"]'); if (want) want.click();
    });
    return;
  }

  // ---------- Drivers ask, shops answer (Nov 20, 2026): ask once, shops near you send a price ----------
  var ASK_KINDS = [['tires', 'Tires'], ['repair', 'Repair'], ['inspect', 'Check a car before I buy'], ['body', 'Body work'], ['detail', 'Detailing'], ['wash', 'Car wash'], ['glass', 'Glass'], ['tint', 'Window tint'], ['tow', 'Towing'], ['insurance', 'Insurance'], ['loan', 'Car loan'], ['dealer', 'Buying a car']];
  var ASK_HINT = { tires: 'Price for 4 tires, size 225/65R17, installed.', repair: 'Brakes squeal when I stop. Front pads?', body: 'Dent on the back door, about the size of a fist.', detail: 'Full detail inside and out, dog hair.', tow: 'Car won’t start in my driveway, need a tow to a shop.', insurance: 'Quote for a 2019 RAV4, one driver, clean record.', dealer: 'Looking for a 2019–2021 RAV4 under $22,000 out the door.', wash: 'Hand wash inside and out for a 2019 RAV4, this Saturday.', glass: 'Small chip in the windshield, passenger side.', tint: 'Tint the back windows of a 2021 Civic.', inspect: 'I’m about to buy this car. Can you check it before I pay? The seller is in Marietta.', loan: 'Car loan for a used car around $20,000, about $2,000 down. What rates do you offer?' };
  // Every kind of help, grouped like the big repair chains' menus (Dec 16, 2026, Loudjier: 'list box instead with every
  // type of help… check most of the top repairs what they offer'; from Firestone, Meineke, Pep Boys, Midas, Christian
  // Brothers service menus). Each service goes to one kind of business (request kind → migration 052 routing).
  var SERVICES = [
    ['Buying a car', [['inspect', 'inspect', 'Check a car before I buy'], ['loan', 'loan', 'Car loan'], ['insure', 'insurance', 'Insurance quote'], ['dealer', 'dealer', 'Find a car at a dealer']]],
    ['Maintenance', [['oil', 'repair', 'Oil change'], ['sched', 'repair', 'Scheduled maintenance (30k, 60k, 90k miles)'], ['fluids', 'repair', 'Fluid service (coolant, transmission, power steering)'], ['tuneup', 'repair', 'Tune-up and spark plugs'], ['filters', 'repair', 'Air and cabin filters'], ['wipers', 'repair', 'Wipers and light bulbs']]],
    ['Tires and wheels', [['tires', 'tires', 'New tires'], ['flat', 'tires', 'Flat tire repair'], ['rotate', 'tires', 'Tire rotation and balance'], ['align', 'tires', 'Wheel alignment'], ['tpms', 'tires', 'Tire pressure light or sensor']]],
    ['Brakes', [['brakes', 'repair', 'Brake pads and rotors'], ['brakenoise', 'repair', 'Brake noise or brake check'], ['brakefluid', 'repair', 'Brake fluid flush']]],
    ['Engine and warning lights', [['cel', 'repair', 'Check engine light (diagnostic)'], ['engine', 'repair', 'Engine repair'], ['cooling', 'repair', 'Overheating, radiator or coolant leak'], ['oilleak', 'repair', 'Oil leak'], ['timing', 'repair', 'Timing belt or chain']]],
    ['Battery and electrical', [['battery', 'repair', 'Battery test or new battery'], ['alt', 'repair', 'Alternator or starter'], ['elec', 'repair', 'Electrical problem or lights']]],
    ['Steering and suspension', [['shocks', 'repair', 'Shocks and struts'], ['steer', 'repair', 'Steering or power steering'], ['axle', 'repair', 'CV axle or clunking noise']]],
    ['Transmission', [['trans', 'repair', 'Transmission service or repair'], ['clutch', 'repair', 'Clutch']]],
    ['Heating and A/C', [['ac', 'repair', 'A/C recharge or repair'], ['heat', 'repair', 'Heater not working']]],
    ['Exhaust and emissions', [['exhaust', 'repair', 'Muffler or exhaust'], ['cat', 'repair', 'Catalytic converter'], ['emis', 'repair', 'Emissions test']]],
    ['Hybrid and electric', [['ev', 'repair', 'Hybrid or electric car service']]],
    ['Body and glass', [['dent', 'body', 'Dent, scratch or paint'], ['collision', 'body', 'Collision repair'], ['glass', 'glass', 'Windshield or window glass'], ['tint', 'tint', 'Window tint']]],
    ['Cleaning', [['wash', 'wash', 'Car wash (at a wash or one that comes to you)'], ['detail', 'detail', 'Detailing inside and out']]],
    ['Stuck right now', [['tow', 'tow', 'Tow'], ['jump', 'tow', 'Jump start, lockout or flat tire help']]],
    ['Something else', [['other', 'repair', 'Something else (tell us below)']]]
  ];
  var SVC_HINT = { oil: 'Full synthetic, about 5,000 miles since the last one.', align: 'Car pulls to the right on the highway.', flat: 'Nail in the back tire, still holds air.', tpms: 'Tire light stays on even with good air.', cel: 'Light came on yesterday, car drives normal.', battery: 'Slow to start in the morning.', ac: 'Blows warm air.', brakenoise: 'Squeal when I stop, front side.', cooling: 'Temp gauge goes up in traffic.', dent: 'Dent on the back door, about the size of a fist.', glass: 'Crack in the windshield, about 6 inches.', jump: 'Car won’t start in a parking lot.', emis: 'Need a Georgia emissions test for my tag.' };
  var hintFor = function (svc, kind) { return SVC_HINT[svc] || (kind === 'repair' ? 'What you hear, see or feel, and when it started.' : ASK_HINT[kind] || ''); };
  var SVC = {}; SERVICES.forEach(function (g) { g[1].forEach(function (x) { SVC[x[0]] = { kind: x[1], label: x[2] }; }); });
  // Old links (?kind=tires etc.) still work: pick the first service of that kind.
  var svcForKind = function (k) { for (var id in SVC) if (SVC[id].kind === k || id === k) return id; return 'oil'; };
  var svcSelect = function (cur) { return '<select id="akS" aria-label="What do you need?">' + SERVICES.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[2]) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select>'; };
  // Who answers each request (inspect → repair shops, loan → credit unions and lenders; migration 052).
  var ASK_WHO = function (k) {
    if (k === 'inspect') return '<b>Goes to repair shops near you.</b> A pre-purchase check looks for problems before you pay: ask what it includes (test drive, lift, codes scan, photos). Bring the seller or ask if the shop can meet the car.';
    if (k === 'loan') return '<b>Goes to credit unions and lenders near you.</b> They answer with rates and next steps in a private chat. Never type your Social Security number, bank details or passwords here: a real lender asks for those on its own secure site.';
    if (k === 'insurance') return '<b>Goes to insurance agents near you.</b> They answer with a quote or the questions they need.';
    return '';
  };
  async function placeFor(zip) {
    try { var r = await fetch('https://api.zippopotam.us/us/' + encodeURIComponent(zip)); var j = await r.json(); var p = j.places && j.places[0]; if (!p) return null; return { lat: +p.latitude, lon: +p.longitude, place: p['place name'] + ', ' + p['state abbreviation'] }; } catch (e) { return null; }
  }
  // ---------- Car Talk (Dec 17, 2026, migration 054): questions, answers, helpful votes, reports. Private preview:
  // only the HQ team until app_flags 'talk_public' is on (the database enforces it, not just this page).
  if (mode === 'talk') {
    account(async function (u) {
      root.querySelector('#bzAcct').innerHTML = '';
      var box = root.querySelector('#bzTalk');
      var open = (await sb.rpc('feature_open', { f: 'talk_public' })).data === true;
      var team = (await sb.rpc('preview_user')).data === true;
      if (!open) { box.innerHTML = '<div class="hq-card"><b>Car Talk is coming soon.</b><p class="hq-fine">A place to ask car questions and get answers from car owners and local businesses. We’ll let you know when it opens.</p></div>'; return; }
      var TOPICS = [['all', 'All'], ['buying', 'Buying a car'], ['repairs', 'Repairs'], ['lights', 'Warning lights'], ['tires', 'Tires'], ['money', 'Loans and insurance'], ['ev', 'Hybrid and electric'], ['other', 'Other']];
      var TN = function (k) { return (TOPICS.filter(function (t) { return t[0] === k; })[0] || [0, 'Other'])[1]; };
      var st = { topic: 'all', post: q.get('q') || null };
      var mine = ((await sb.from('businesses').select('id, name, status').eq('owner', u.id)).data || []).filter(function (b) { return b.status === 'live'; });
      var voted = {};
      var cars = (u.user_metadata && (u.user_metadata.my_cars || (u.user_metadata.my_car ? [u.user_metadata.my_car] : []))) || [];
      var myCar = cars[0] ? [cars[0].year, cars[0].make, cars[0].model].filter(Boolean).join(' ') : '';
      var pre = team && !(await sb.from('app_flags').select('on_').eq('key', 'talk_public').maybeSingle()).data?.on_ ? '<div class="tk-pre">Private preview: only the Carvessa team sees Car Talk until it opens.</div>' : '';
      var safety = '<p class="tk-safe">Red warning light, smoke, a gas smell or soft brakes? Pull over safely and see <a href="/help/">our car help steps</a> first. Answers here come from people, not a mechanic who has seen your car.</p>';
      function go(id) { st.post = id; try { history.replaceState(null, '', id ? '?q=' + id : location.pathname); } catch (e) {} draw(); scrollTo(0, 0); }
      async function draw() { if (st.post) return one(st.post); return list(); }
      async function list() {
        box.innerHTML = pre + '<div class="tk-askbar"><button type="button" class="bz-btn" id="tkNew">Ask a question</button><div class="bz-chips" id="tkT">' + TOPICS.map(function (t) { return '<button type="button" data-tk="' + t[0] + '" class="' + (st.topic === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div></div><div id="tkForm"></div><div id="tkList"><p class="rv-fine">Loading…</p></div>';
        var qy = sb.from('talk_posts').select('id, author_name, topic, title, car, answers, created_at, status, author').order('created_at', { ascending: false }).limit(50);
        if (st.topic !== 'all') qy = qy.eq('topic', st.topic);
        var r = await qy, L = (r.data || []).filter(function (x) { return x.status === 'visible' || x.author === u.id; });
        box.querySelector('#tkList').innerHTML = L.length ? L.map(function (x) {
          return '<a class="tk-row" href="?q=' + x.id + '" data-go="' + x.id + '"><b>' + esc(x.title) + '</b><small>' + esc(TN(x.topic)) + (x.car ? ' · ' + esc(x.car) : '') + ' · ' + esc(x.author_name || 'Member') + ' · ' + when(x.created_at) + '</small><span class="tk-n">' + x.answers + ' answer' + (x.answers === 1 ? '' : 's') + '</span></a>';
        }).join('') : '<div class="hq-card"><b>No questions here yet.</b><p class="hq-fine">Be the first: ask what you’d ask a friend who knows cars.</p></div>';
      }
      function askForm() {
        var f = box.querySelector('#tkForm');
        f.innerHTML = '<div class="hq-card tk-form"><label class="bz-f"><span>Your question</span><input id="tkTitle" maxlength="140" placeholder="Is $18,500 fair for a 2018 CR-V with 70k miles?"></label>' +
          '<label class="bz-f"><span>Details (optional)</span><textarea id="tkBody" maxlength="2000" placeholder="What happened, what you tried, what the shop or seller said."></textarea></label>' +
          '<div class="bz-two"><label class="bz-f"><span>Topic</span><select id="tkTopic">' + TOPICS.slice(1).map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></label><label class="bz-f"><span>Your car (optional)</span><input id="tkCar" maxlength="80" value="' + esc(myCar) + '" placeholder="2019 Toyota RAV4"></label></div>' +
          '<p class="rv-fine">Others see your first name, never your email. No phone numbers, addresses or plates, please.</p>' +
          '<div class="bz-row"><button type="button" class="bz-btn" id="tkPost">Post my question</button><button type="button" class="bz-btn soft" id="tkCancel">Cancel</button></div><div class="bz-msg" id="tkM" role="status"></div></div>';
        f.querySelector('#tkCancel').onclick = function () { f.innerHTML = ''; };
        f.querySelector('#tkPost').onclick = async function () {
          var m = f.querySelector('#tkM'), t = f.querySelector('#tkTitle').value.trim(); m.className = 'bz-msg bad';
          if (t.length < 5) { m.textContent = 'Please write your question (5 letters or more).'; return; }
          this.disabled = true; m.className = 'bz-msg'; m.textContent = 'Posting…';
          var x = await sb.from('talk_posts').insert({ title: t, body: f.querySelector('#tkBody').value.trim() || null, topic: f.querySelector('#tkTopic').value, car: f.querySelector('#tkCar').value.trim() || null }).select('id').single();
          if (x.error) { this.disabled = false; m.className = 'bz-msg bad'; m.textContent = /5 questions/.test(x.error.message) ? 'You can ask up to 5 questions a day.' : 'That didn’t post. Please try again.'; return; }
          go(x.data.id);
        };
      }
      async function one(id) {
        box.innerHTML = '<p class="rv-fine">Loading…</p>';
        var p = (await sb.from('talk_posts').select('*').eq('id', id).maybeSingle()).data;
        if (!p) { box.innerHTML = '<div class="hq-card"><b>This question isn’t available.</b><p><a href="#" data-back="1">Back to Car Talk</a></p></div>'; return; }
        var A = ((await sb.from('talk_answers').select('*').eq('post_id', id)).data || []).filter(function (a) { return a.status === 'visible' || a.author === u.id || team; });
        A.sort(function (a, b) { return (b.helpful - a.helpful) || (a.created_at < b.created_at ? -1 : 1); });
        var vv = (await sb.from('talk_votes').select('answer_id').in('answer_id', A.map(function (a) { return a.id; }).concat(['00000000-0000-0000-0000-000000000000']))).data || [];
        voted = {}; vv.forEach(function (v) { voted[v.answer_id] = 1; });
        var ans = function (a) {
          var meA = a.author === u.id;
          return '<div class="tk-a' + (a.status !== 'visible' ? ' off' : '') + '"><div class="tk-ah">' + (a.business_name ? '<span class="tk-biz">✓ ' + esc(a.business_name) + '</span>' : '<b>' + esc(a.author_name || 'Member') + '</b>') + '<small>' + when(a.created_at) + (a.status !== 'visible' ? ' · ' + a.status : '') + '</small></div>' +
            '<p>' + esc(a.body).replace(/\n/g, '<br>') + '</p><div class="tk-act">' +
            (meA ? '' : '<button type="button" class="tk-help' + (voted[a.id] ? ' on' : '') + '" data-vote="' + a.id + '">▲ Helpful · ' + a.helpful + '</button>') + (meA ? '<span class="rv-fine">▲ ' + a.helpful + ' found this helpful</span><button type="button" class="bz-link" data-rm-a="' + a.id + '">Delete</button>' : '<button type="button" class="bz-link" data-rep="answer:' + a.id + '">Report</button>') +
            (team ? '<button type="button" class="bz-link" data-mod="answer:' + a.id + ':' + (a.status === 'visible' ? 'hidden' : 'visible') + '">' + (a.status === 'visible' ? 'Hide (team)' : 'Show (team)') + '</button>' : '') + '</div></div>';
        };
        box.innerHTML = pre + '<p><a href="#" data-back="1">‹ Car Talk</a></p><article class="hq-card tk-q"><small class="tk-top">' + esc(TN(p.topic)) + (p.car ? ' · ' + esc(p.car) : '') + '</small><h2>' + esc(p.title) + '</h2>' + (p.body ? '<p>' + esc(p.body).replace(/\n/g, '<br>') + '</p>' : '') +
          '<small class="rv-fine">' + esc(p.author_name || 'Member') + ' · ' + when(p.created_at) + (p.status !== 'visible' ? ' · ' + p.status : '') + '</small><div class="tk-act">' + (p.author === u.id ? '<button type="button" class="bz-link" data-rm-p="' + p.id + '">Delete my question</button>' : '<button type="button" class="bz-link" data-rep="post:' + p.id + '">Report</button>') +
          (team ? '<button type="button" class="bz-link" data-mod="post:' + p.id + ':' + (p.status === 'visible' ? 'hidden' : 'visible') + '">' + (p.status === 'visible' ? 'Hide (team)' : 'Show (team)') + '</button>' : '') + '</div></article>' + safety +
          '<h3 class="hq-sec">' + A.length + ' answer' + (A.length === 1 ? '' : 's') + '</h3>' + (A.length ? A.map(ans).join('') : '<p class="rv-fine">No answers yet.</p>') +
          (p.status === 'visible' ? '<div class="hq-card tk-form"><label class="bz-f"><span>Your answer</span><textarea id="tkA" maxlength="2000" placeholder="Share what you know. Say if it’s from your own experience."></textarea></label>' +
            (mine.length ? '<label class="bz-f"><span>Answer as</span><select id="tkAs"><option value="">Me (' + esc((u.user_metadata && u.user_metadata.first_name) || 'my first name') + ')</option>' + mine.map(function (b) { return '<option value="' + b.id + '">' + esc(b.name) + ' (verified business)</option>'; }).join('') + '</select></label>' : '') +
            '<p class="rv-fine">Be kind and specific. No prices you can’t stand behind, no ads, no phone numbers.</p><div class="bz-row"><button type="button" class="bz-btn" id="tkSend">Post my answer</button></div><div class="bz-msg" id="tkAM" role="status"></div></div>' : '');
        var sendBtn = box.querySelector('#tkSend');
        if (sendBtn) sendBtn.onclick = async function () {
          var m = box.querySelector('#tkAM'), t = box.querySelector('#tkA').value.trim(); m.className = 'bz-msg bad';
          if (t.length < 2) { m.textContent = 'Please write your answer.'; return; }
          this.disabled = true;
          var as = box.querySelector('#tkAs'), x = await sb.from('talk_answers').insert({ post_id: id, body: t, business_id: as && as.value ? as.value : null });
          if (x.error) { this.disabled = false; m.textContent = /30 answers/.test(x.error.message) ? 'You can answer up to 30 times a day.' : /closed/.test(x.error.message) ? 'This question is closed.' : 'That didn’t post. Please try again.'; return; }
          one(id);
        };
      }
      box.addEventListener('click', async function (e) {
        var t = e.target;
        if (t.closest('[data-back]')) { e.preventDefault(); go(null); return; }
        var g = t.closest('[data-go]'); if (g) { e.preventDefault(); go(g.getAttribute('data-go')); return; }
        if (t.id === 'tkNew') { askForm(); return; }
        var tp = t.closest('[data-tk]'); if (tp) { st.topic = tp.getAttribute('data-tk'); list(); return; }
        var v = t.closest('[data-vote]');
        if (v) { var aid = v.getAttribute('data-vote'); if (voted[aid]) await sb.from('talk_votes').delete().eq('answer_id', aid).eq('voter', u.id); else await sb.from('talk_votes').insert({ answer_id: aid }); one(st.post); return; }
        var rp = t.closest('[data-rep]');
        if (rp) { var pr = rp.getAttribute('data-rep').split(':'), why = prompt('What’s wrong with it? (spam, rude, unsafe advice, personal info…)'); if (why === null) return; var rr = await sb.from('talk_reports').insert({ kind: pr[0], target: pr[1], reason: (why || '').slice(0, 300) }); rp.outerHTML = '<span class="rv-fine">' + (rr.error && !/duplicate/.test(rr.error.message) ? 'That didn’t send.' : '✓ Reported. Thank you.') + '</span>'; return; }
        var md = t.closest('[data-mod]'); if (md) { var mp = md.getAttribute('data-mod').split(':'); await sb.rpc('talk_moderate', { k: mp[0], t: mp[1], s: mp[2] }); one(st.post); return; }
        var ra = t.closest('[data-rm-a]'); if (ra && confirm('Delete your answer?')) { await sb.from('talk_answers').update({ status: 'removed' }).eq('id', ra.getAttribute('data-rm-a')); one(st.post); return; }
        var rq = t.closest('[data-rm-p]'); if (rq && confirm('Delete your question?')) { await sb.from('talk_posts').update({ status: 'removed' }).eq('id', rq.getAttribute('data-rm-p')); go(null); return; }
      });
      draw();
    });
    return;
  }
  // ---------- Find help near you (Dec 16, 2026, migration 053): pick a service, see live businesses near you ----------
  if (mode === 'find') {
    (async function () {
      var box = root.querySelector('#bzFind');
      if ((await sb.rpc('feature_open', { f: 'find_public' })).data !== true) { box.innerHTML = '<div class="hq-card"><b>Coming soon.</b><p class="hq-fine">Browse car businesses near you, with ratings and starting prices. Until then you can <a href="/ask/">ask shops near you for a price</a>.</p></div>'; return; }
      var KINDW = { repair: 'Repair shop', tires: 'Tire shop', body: 'Body shop', dealer: 'Car dealer', credit_union: 'Credit union / lender', insurance: 'Insurance', tow: 'Towing', detail: 'Detailing' };
      var BKIND = function (k) { return k === 'inspect' ? 'repair' : k === 'loan' ? 'credit_union' : k; };
      var st = { svc: SVC[q.get('svc')] ? q.get('svc') : q.get('kind') ? svcForKind(q.get('kind')) : 'oil', spot: null, all: false };
      try { var sv = JSON.parse(localStorage.getItem('carvessa:findSpot') || 'null'); if (sv && sv.lat) st.spot = sv; } catch (e) {}
      box.innerHTML = '<div class="fd-bar"><label class="bz-f ask-svc"><span>What do you need?</span>' + svcSelect(st.svc) + '</label>' +
        '<div class="fd-where"><label class="bz-f"><span>Near</span><input id="fdZip" inputmode="numeric" maxlength="5" placeholder="ZIP code" value="' + esc(st.spot && st.spot.zip || '') + '"></label><button type="button" class="bz-btn" id="fdGo">Search</button></div>' +
        '<button type="button" class="bz-link" id="fdLoc">Use my location</button> <span class="rv-fine" id="fdSpot">' + (st.spot ? 'Near ' + esc(st.spot.place) : '') + '</span></div>' +
        '<div id="fdList" aria-live="polite"></div>';
      var $ = function (id) { return box.querySelector('#' + id); };
      var card = function (b) {
        var sv2 = (b.services || []).map(function (x) { return '<li><span>' + esc(x.name) + '</span>' + (x.from != null && Number(x.from) > 0 ? '<b>from ' + money(x.from) + '</b>' : '') + '</li>'; }).join('');
        var ask = '/ask/?svc=' + encodeURIComponent(st.svc);
        return '<article class="fd-c"><div class="fd-h">' + logoHtml(b, 'fd-lo') + '<div class="fd-n"><a href="/shops/?b=' + encodeURIComponent(b.slug) + '"><b>' + esc(b.name) + '</b></a><small>' + esc(KINDW[b.kind] || '') + (b.city ? ' · ' + esc(b.city) : '') + ' · ' + (b.dist < 1 ? 'under 1 mi' : b.dist.toFixed(1) + ' mi') + '</small>' +
          '<small class="fd-r">' + (b.reviews ? '★ ' + Number(b.stars).toFixed(1) + ' (' + b.reviews + ' review' + (b.reviews > 1 ? 's' : '') + ')' : 'New on Carvessa') + (b.founding ? ' · Founding partner' : '') + '</small></div></div>' +
          (sv2 ? '<ul class="fd-sv">' + sv2 + '</ul>' : '') +
          '<div class="fd-b"><a class="bz-btn bz-small" href="/shops/?b=' + encodeURIComponent(b.slug) + '">See page</a><a class="bz-btn soft bz-small" href="' + ask + '">Ask for a price</a>' + (b.phone ? '<a class="bz-btn soft bz-small" href="tel:' + esc(String(b.phone).replace(/[^\d+]/g, '')) + '">Call</a>' : '') + '</div></article>';
      };
      async function search() {
        var L = $('fdList');
        if (!st.spot) { L.innerHTML = '<p class="rv-fine">Type your ZIP code or tap Use my location.</p>'; return; }
        L.innerHTML = '<p class="rv-fine">Looking near ' + esc(st.spot.place) + '…</p>';
        var k = BKIND(SVC[st.svc].kind), r = await sb.rpc('businesses_near', { la: st.spot.lat, lo: st.spot.lon, k: st.all ? null : k, miles: 25 }), list = r.data || [];
        if (r.error) { L.innerHTML = '<p class="bz-msg bad">That didn’t load. Please try again.</p>'; return; }
        var what = SVC[st.svc].label;
        if (!list.length) {
          L.innerHTML = '<div class="fd-empty"><b>No ' + esc((KINDW[k] || 'business').toLowerCase()) + ' on Carvessa near ' + esc(st.spot.place) + ' yet.</b><p>We’re adding businesses in Atlanta first. You can still ask: we send your request to the closest ones that join.</p>' +
            '<div class="fd-b"><a class="bz-btn bz-small" href="/ask/?svc=' + encodeURIComponent(st.svc) + '">Ask for a price</a>' + (!st.all ? '<button type="button" class="bz-btn soft bz-small" id="fdAll">Show every kind of business</button>' : '') + '</div>' +
            '<p class="rv-fine">Own a car business? <a href="/business/join/">Get your free page</a>.</p></div>';
          return;
        }
        L.innerHTML = '<div class="fd-top"><b>' + list.length + ' near ' + esc(st.spot.place) + '</b><span class="rv-fine">for ' + esc(what) + ' · closest first</span></div>' +
          '<div class="fd-ask"><span>Want prices from several at once?</span><a class="bz-btn bz-small" href="/ask/?svc=' + encodeURIComponent(st.svc) + '">Ask them all for a price</a></div>' +
          '<div class="fd-grid">' + list.map(card).join('') + '</div>' +
          '<p class="rv-fine">Businesses are shown closest first. No business pays to be higher on this list. Prices are “from” prices set by each business; ask for a written quote.</p>';
      }
      $('akS').onchange = function () { st.svc = this.value; st.all = false; try { history.replaceState(null, '', '?svc=' + st.svc); } catch (e) {} search(); };
      $('fdGo').onclick = async function () {
        var z = $('fdZip').value.trim(); if (!/^\d{5}$/.test(z)) { $('fdSpot').textContent = 'Type a 5-digit ZIP code.'; return; }
        $('fdSpot').textContent = 'Finding ' + z + '…'; var sp = await placeFor(z);
        if (!sp) { $('fdSpot').textContent = 'We couldn’t find that ZIP code.'; return; }
        st.spot = Object.assign(sp, { zip: z }); $('fdSpot').textContent = 'Near ' + sp.place; try { localStorage.setItem('carvessa:findSpot', JSON.stringify(st.spot)); } catch (e) {} search();
      };
      $('fdZip').onkeydown = function (e) { if (e.key === 'Enter') $('fdGo').click(); };
      $('fdLoc').onclick = function () {
        if (!navigator.geolocation) { $('fdSpot').textContent = 'Your browser can’t share a location. Type your ZIP.'; return; }
        $('fdSpot').textContent = 'Finding you…';
        navigator.geolocation.getCurrentPosition(function (p) { st.spot = { lat: p.coords.latitude, lon: p.coords.longitude, place: 'you' }; $('fdSpot').textContent = '✓ Using your location (not saved)'; search(); }, function () { $('fdSpot').textContent = 'Location is off. Type your ZIP instead.'; }, { timeout: 15000, maximumAge: 600000 });
      };
      box.addEventListener('click', function (e) { if (e.target.id === 'fdAll') { st.all = true; search(); } });
      search();
    })();
    return;
  }
  if (mode === 'ask') {
    account(async function (u) {
      root.querySelector('#bzAcct').innerHTML = '<p class="rv-fine">Signed in as <b>' + esc(u.email) + '</b>.</p>';
      var svc0 = SVC[q.get('svc')] ? q.get('svc') : q.get('kind') ? svcForKind(q.get('kind')) : 'oil';
      var box = root.querySelector('#bzAsk'), st = { svc: svc0, kind: SVC[svc0].kind, spot: null, photos: [], video: null, own: false };
      var cars = (u.user_metadata && (u.user_metadata.my_cars || (u.user_metadata.my_car ? [u.user_metadata.my_car] : []))) || [];
      var KN = function (k) { return (ASK_KINDS.filter(function (z) { return z[0] === k; })[0] || [0, ''])[1]; };
      async function mine() {
        var r = await sb.from('biz_requests').select('*').eq('driver', u.id).order('created_at', { ascending: false }).limit(20);
        var reqs = r.data || [], ids = reqs.map(function (x) { return x.id; });
        var chats = ids.length ? (await sb.from('biz_chats').select('id, request_id').in('request_id', ids)).data || [] : [];
        var host = root.querySelector('#bzMine');
        host.innerHTML = reqs.length ? '<h2 style="margin:22px 0 8px">My requests</h2>' + reqs.map(function (x) {
          var n = chats.filter(function (c) { return c.request_id === x.id; }).length, open = x.status === 'open' && x.expires_at > new Date().toISOString();
          return '<div class="bz-sec ask-r"><div class="hq-ch" style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(x.car || '') + (x.car ? ' · ' : '') + esc(KN(x.kind)) + '</b><span class="bz-pill ' + (open ? 'live' : 'hidden') + '">' + (open ? 'Open' : 'Closed') + '</span></div><p style="margin:4px 0">' + esc(x.need) + '</p>' + mediaHtml(x) +
            (n ? '<button type="button" class="bz-btn" data-cmp="' + x.id + '">' + (n > 1 ? 'Compare ' + n + ' quotes' : 'See 1 quote') + '</button>' : '<p class="rv-fine">' + (open ? 'Sent to the closest shops near ' + esc(x.place || 'you') + '. We email you when one answers.' : 'No answers.') + '</p>') +
            '<div class="ask-cmp" id="cmp-' + x.id + '"></div>' +
            (open ? '<button type="button" class="bz-link" data-close="' + x.id + '">Close this request</button>' : '') + '</div>';
        }).join('') : '';
        host.onclick = async function (e) {
          var id = e.target.getAttribute('data-close'); if (id && confirm('Close this request? Shops can’t answer anymore.')) { await sb.from('biz_requests').update({ status: 'closed' }).eq('id', id); mine(); return; }
          var cb = e.target.closest('[data-cmp]'); if (cb) { compare(cb.getAttribute('data-cmp')); return; }
          var pk = e.target.closest('[data-pick]');
          if (pk) {
            var rq = pk.getAttribute('data-req');
            if (confirm('Close the request so other shops stop sending prices? (Your chats stay.)')) await sb.from('biz_requests').update({ status: 'closed' }).eq('id', rq);
            location.href = '/messages/?chat=' + pk.getAttribute('data-pick');
          }
        };
        if (q.get('compare') && reqs.some(function (x) { return x.id === q.get('compare'); })) { compare(q.get('compare')); setTimeout(function () { var el = root.querySelector('#cmp-' + q.get('compare')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 400); }
      }
      // Picture 299 step 4: every quote side by side, the best on each line in green.
      async function compare(rid) {
        var host = root.querySelector('#cmp-' + rid); if (!host) return;
        if (host.innerHTML) { host.innerHTML = ''; return; }
        host.innerHTML = '<p class="rv-fine">Loading…</p>';
        var r = await sb.rpc('biz_request_quotes', { r: rid }), L = r.data || [];
        if (!L.length) { host.innerHTML = '<p class="rv-fine">No quotes yet.</p>'; return; }
        var tot = function (x) { return x.offer ? Number(x.offer.total) : x.price != null ? Number(x.price) : null; };
        var best = function (vals, low) { var v = vals.filter(function (z) { return z != null; }); if (v.length < 2) return null; return low ? Math.min.apply(null, v) : Math.max.apply(null, v); };
        var T = L.map(tot), D = L.map(function (x) { return x.dist; }), S = L.map(function (x) { return x.reviews ? Number(x.stars) : null; });
        var bT = best(T, true), bD = best(D, true), bS = best(S, false);
        var cell = function (v, b2, txt) { return '<td' + (v != null && b2 != null && v === b2 ? ' class="best"' : '') + '>' + txt + '</td>'; };
        var rows = [
          ['Total', L.map(function (x, i) { return cell(T[i], bT, T[i] != null ? '<b>' + money(T[i]) + '</b>' + (x.offer ? '<small>before tax</small>' : x.price_note ? '<small>' + esc(x.price_note) + '</small>' : '') : '<small>No price yet</small>'); })],
          ['What’s in it', L.map(function (x) { return '<td>' + (x.offer ? (x.offer.lines || []).map(function (l) { return '<div class="cl">' + esc(l.t) + ' <span>' + money(l.p) + '</span></div>'; }).join('') : x.body ? '<small>' + esc(x.body.slice(0, 120)) + '</small>' : '—') + '</td>'; })],
          ['Warranty', L.map(function (x) { return '<td>' + (x.offer && x.offer.warranty ? esc(x.offer.warranty) : '<small>Ask</small>') + '</td>'; })],
          ['Earliest', L.map(function (x) { return '<td>' + (x.offer && x.offer.earliest ? esc(x.offer.earliest) : '<small>Ask</small>') + '</td>'; })],
          ['Distance', L.map(function (x, i) { return cell(D[i], bD, D[i] != null ? (D[i] < 1 ? 'Under 1 mi' : D[i].toFixed(1) + ' mi') : '—'); })],
          ['Rating', L.map(function (x, i) { return cell(S[i], bS, x.reviews ? '★ ' + Number(x.stars).toFixed(1) + ' <small>(' + x.reviews + ')</small>' : '<small>No reviews yet</small>'); })],
          ['Your own parts', L.map(function (x) { return '<td>' + (x.customer_parts ? PARTS_SHOP[x.customer_parts] : '<small>Ask</small>') + '</td>'; })],
          ['Good until', L.map(function (x) { return '<td>' + (x.offer && x.offer.until ? shortDay(x.offer.until) : '—') + (x.offer_status === 'accepted' ? '<small class="ok">You accepted</small>' : '') + '</td>'; })]
        ];
        host.innerHTML = '<div class="cmp-wrap"><table class="cmp"><thead><tr><th></th>' + L.map(function (x) { return '<th>' + logoHtml(x, 'cmp-lo') + '<a href="/b/' + encodeURIComponent(x.slug) + '" target="_blank" rel="noopener">' + esc(x.name) + '</a></th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r2) { return '<tr><th>' + r2[0] + '</th>' + r2[1].join('') + '</tr>'; }).join('') +
          '<tr><th></th>' + L.map(function (x) { return '<td><button type="button" class="bz-btn bz-small" data-pick="' + x.chat_id + '" data-req="' + rid + '">Pick this shop</button><a class="bz-link" href="/messages/?chat=' + x.chat_id + '">Open chat</a></td>'; }).join('') + '</tr></tbody></table></div>' +
          '<p class="rv-fine">Green = best on that line. The cheapest isn’t always best: check what each price includes. Prices are set by each shop; you pay at the shop.</p>';
      }
      function draw() {
        var c0 = cars[0] || {};
        var carTxt = q.get('car') ? q.get('car').slice(0, 80) : c0.year ? [c0.year, c0.make, c0.model, c0.trim].filter(Boolean).join(' ') : '';
        if (q.get('car')) c0 = { miles: q.get('miles'), vin: q.get('vin') };
        box.innerHTML = '<label class="bz-f ask-svc"><span>What do you need?</span>' + svcSelect(st.svc) + '<small class="rv-fine">Every kind of car help: maintenance, tires, brakes, warning lights, body work, towing, loans and more.</small></label>' +
          (cars.length && !q.get('car') ? '<div class="ask-fill"><small>✓ FROM YOUR CAR IN MY GARAGE</small>' + (cars.length > 1 ? '<select id="akPick" aria-label="Which car">' + cars.map(function (c, i) { return '<option value="' + i + '">' + esc(c.nick || [c.year, c.make, c.model].filter(Boolean).join(' ')) + '</option>'; }).join('') + '</select>' : '') + '<span>Edit below if anything changed.</span></div>' : '') +
          '<label class="bz-f"><span>Your car</span><input id="akCar" maxlength="80" placeholder="2019 Toyota RAV4" value="' + esc(carTxt) + '"></label>' +
          '<div class="bz-two"><label class="bz-f"><span>Miles (optional)</span><input id="akMi" inputmode="numeric" maxlength="7" placeholder="61,400" value="' + (c0.miles ? esc(String(c0.miles)) : '') + '"></label><label class="bz-f"><span>VIN (optional, for the right parts)</span><input id="akVin" maxlength="17" autocapitalize="characters" spellcheck="false" placeholder="17 letters and numbers" value="' + esc(c0.vin || '') + '"></label></div>' +
          '<label class="bz-f"><span>Tell them more (optional)</span><textarea id="akNeed" maxlength="600" placeholder="' + esc(hintFor(st.svc, st.kind)) + '">' + esc((q.get('need') || '').slice(0, 600)) + '</textarea></label>' +
          '<div class="bz-f"><span>Photos or a short video (optional)</span><div class="bz-pics" id="akP"></div><small class="rv-fine">Up to 4 photos and 1 video (20 seconds, sound on helps for noises). Only when parked. No faces or license plates up close.</small></div>' +
          '<div class="bz-f"><span>Parts</span><div class="bz-chips" id="akParts"><button type="button" data-o="0" class="on">Shop’s parts</button><button type="button" data-o="1">I may bring my own</button></div></div>' +
          '<div class="bz-two"><label class="bz-f"><span>Your ZIP code</span><input id="akZip" inputmode="numeric" maxlength="5" placeholder="30030"></label><label class="bz-f"><span>How far</span><select id="akRad"><option value="5">5 miles</option><option value="10" selected>10 miles</option><option value="15">15 miles</option><option value="25">25 miles</option></select></label></div>' +
          '<p class="rv-fine" id="akWho">' + ASK_WHO(st.kind) + '</p>' +
          '<button type="button" class="bz-link" id="akLoc">Use my location instead</button><div class="rv-fine" id="akSpot"></div>' +
          '<p class="rv-fine">It goes to the 10 closest shops of that kind. Each answer is a private chat. Shops see your first name, your car, what you wrote, your photos and your area (about 1 km). Never your phone, email or exact spot. Up to 3 requests a day; each stays open 3 days.</p>' +
          '<div class="bz-row"><button type="button" class="bz-btn" id="akGo">Send to shops near me</button></div><div class="bz-msg" id="akM" role="status"></div>';
        var $ = function (id) { return box.querySelector('#' + id); };
        function drawP() {
          $('akP').innerHTML = st.photos.map(function (p, i) { return '<div class="p"><img src="' + photoUrl(p) + '" alt="Photo ' + (i + 1) + '"><button type="button" data-rm="' + i + '" aria-label="Remove photo">✕</button></div>'; }).join('') +
            (st.video ? '<div class="p v"><video src="' + videoUrl(st.video) + '" muted playsinline></video><span>Video</span><button type="button" data-rmv="1" aria-label="Remove video">✕</button></div>' : '') +
            (st.photos.length < 4 ? '<label aria-label="Add a photo">+<input type="file" accept="image/*" id="akF" hidden></label>' : '') +
            (!st.video ? '<label class="vid" aria-label="Add a short video">' + icon('bolt', 18) + '<small>Video</small><input type="file" accept="video/mp4,video/quicktime,video/webm,video/*" id="akV" hidden></label>' : '');
        }
        drawP();
        if ($('akPick')) $('akPick').onchange = function () { var c = cars[+this.value] || {}; $('akCar').value = [c.year, c.make, c.model, c.trim].filter(Boolean).join(' '); $('akMi').value = c.miles || ''; $('akVin').value = c.vin || ''; };
        $('akP').onclick = function (e) { var i = e.target.getAttribute('data-rm'); if (i != null) { st.photos.splice(+i, 1); drawP(); } if (e.target.getAttribute('data-rmv')) { st.video = null; drawP(); } };
        $('akParts').onclick = function (e) { var o = e.target.getAttribute('data-o'); if (o != null) { st.own = o === '1'; [].forEach.call(this.children, function (z) { z.className = z === e.target ? 'on' : ''; }); } };
        box.addEventListener('change', async function (e) {
          var m = $('akM');
          if (e.target.id === 'akF' && e.target.files[0]) {
            m.className = 'bz-msg'; m.textContent = 'Adding your photo…';
            try { st.photos.push(await upload(u.id, e.target.files[0], 1600)); m.textContent = ''; } catch (err) { m.className = 'bz-msg bad'; m.textContent = 'That photo didn’t upload. Try a JPG or PNG.'; }
            drawP();
          }
          if (e.target.id === 'akV' && e.target.files[0]) {
            var f = e.target.files[0];
            if (f.size > 15 * 1024 * 1024) { m.className = 'bz-msg bad'; m.textContent = 'That video is too big (15 MB most). Record about 10 seconds.'; return; }
            var secs = await new Promise(function (ok) { var v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = function () { ok(v.duration); URL.revokeObjectURL(v.src); }; v.onerror = function () { ok(0); }; v.src = URL.createObjectURL(f); });
            if (secs > 21) { m.className = 'bz-msg bad'; m.textContent = 'Please keep the video to 20 seconds.'; return; }
            m.className = 'bz-msg'; m.textContent = 'Adding your video…';
            var ext = (f.type.split('/')[1] || 'mp4').replace('quicktime', 'mov');
            var path = u.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
            var up = await sb.storage.from('request-videos').upload(path, f, { contentType: f.type || 'video/mp4', upsert: false });
            if (up.error) { m.className = 'bz-msg bad'; m.textContent = 'That video didn’t upload. Try an MP4 under 15 MB.'; return; }
            st.video = path; m.textContent = ''; drawP();
          }
        });
        $('akS').onchange = function () { st.svc = this.value; st.kind = SVC[st.svc].kind; $('akNeed').placeholder = hintFor(st.svc, st.kind); $('akWho').innerHTML = ASK_WHO(st.kind); };
        $('akLoc').onclick = function () {
          var sp = $('akSpot'); sp.textContent = 'Finding you…';
          if (!navigator.geolocation) { sp.textContent = 'Your browser can’t share a location. Type your ZIP.'; return; }
          navigator.geolocation.getCurrentPosition(function (p) { st.spot = { lat: p.coords.latitude, lon: p.coords.longitude, place: 'near you' }; sp.textContent = '✓ Using your location (shops see the area only).'; }, function () { sp.textContent = 'Location is off. Type your ZIP instead.'; }, { timeout: 15000, maximumAge: 600000 });
        };
        $('akGo').onclick = async function () {
          var m = $('akM'), words = $('akNeed').value.trim(), zip = $('akZip').value.trim(); m.className = 'bz-msg bad';
          if (st.svc === 'other' && words.length < 5) { m.textContent = 'Please tell shops what you need.'; return; }
          var need = (SVC[st.svc].label + (words ? ': ' + words : '')).slice(0, 600);
          var vin = $('akVin').value.trim().toUpperCase(), mi = $('akMi').value.replace(/[^\d]/g, '');
          if (vin && !/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) { m.textContent = 'The VIN should be 17 letters and numbers (no I, O or Q), or leave it empty.'; return; }
          var spot = st.spot;
          if (!spot) { if (!/^\d{5}$/.test(zip)) { m.textContent = 'Please type your 5-digit ZIP code.'; return; } m.className = 'bz-msg'; m.textContent = 'Finding your area…'; spot = await placeFor(zip); if (!spot) { m.className = 'bz-msg bad'; m.textContent = 'We couldn’t find that ZIP code.'; return; } }
          m.className = 'bz-msg'; m.textContent = 'Sending…';
          var x = await sb.from('biz_requests').insert({ kind: st.kind, car: $('akCar').value.trim() || null, need: need, lat: spot.lat, lon: spot.lon, place: spot.place, radius: +$('akRad').value, photos: st.photos, video: st.video, miles: mi ? Math.min(999999, +mi) : null, vin: vin || null, own_parts: st.own }).select('id').single();
          if (x.error) { m.className = 'bz-msg bad'; m.textContent = /3 requests/.test(x.error.message) ? 'You can ask up to 3 times a day.' : 'That didn’t send. Please try again.'; return; }
          m.className = 'bz-msg good'; m.textContent = 'Sent to the closest shops! We email you when one answers. Compare the quotes below.';
          $('akNeed').value = ''; st.photos = []; st.video = null; drawP(); mine();
        };
      }
      draw(); mine();
    });
    return;
  }

  // ---------- Shops I follow (drivers) + one-tap stop links from follower emails ----------

  if (mode === 'appts') {
    account(async function (u) {
      var box = root.querySelector('#bzAp');
      root.querySelector('#bzAcct').innerHTML = '<p class="rv-fine">Signed in as <b>' + esc(u.email) + '</b>.</p>';
      async function load() {
        var r = await sb.from('appointments').select(APCOLS).order('starts_at', { ascending: false }).limit(60);
        var list = r.data || [], ids = list.map(function (a) { return a.business_id; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; });
        var bs = ids.length ? (await sb.from('businesses').select('id, name, slug, address, city, phone, hours').in('id', ids)).data || [] : [];
        var ks = ids.length ? (await sb.from('business_booking').select('*').in('business_id', ids)).data || [] : [];
        var bOf = function (id) { return bs.filter(function (x) { return x.id === id; })[0] || { name: 'A business', id: id }; }, kOf = function (id) { return ks.filter(function (x) { return x.business_id === id; })[0] || { tz: 'America/New_York', slot_min: 30, capacity: 1, blocks: [] }; };
        var now = Date.now(), up = list.filter(function (a) { return ['requested', 'confirmed', 'offered'].indexOf(a.status) >= 0 && new Date(a.starts_at).getTime() > now - 3600e3; }).reverse();
        var past = list.filter(function (a) { return up.indexOf(a) < 0; }).slice(0, 12);
        var CH = { requested: ['Waiting for the shop', 'wait'], confirmed: ['Confirmed', 'ok'], offered: ['New time offered', 'off'], declined: ['Not available', 'no'], cancelled: ['Cancelled', 'no'], came: ['Done', 'done'], noshow: ['Missed', 'no'] };
        var one = function (a) {
          var b = bOf(a.business_id), k = kOf(a.business_id), ch = CH[a.status] || [a.status, ''], soon = new Date(a.starts_at).getTime() - now < 2 * 3600e3;
          var maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([b.name, b.address, b.city].filter(Boolean).join(', '));
          var acts = '';
          if (a.status === 'offered' && a.offered_at) acts = '<button type="button" class="bz-btn bz-small" data-x="accept">Yes, ' + esc(whenText(a.offered_at, k.tz, true)) + '</button><button type="button" class="bz-btn soft bz-small" data-x="change">Pick another time</button><button type="button" class="bz-btn soft bz-small" data-x="decline_offer">No thanks</button>';
          else if (a.status === 'requested' || a.status === 'confirmed') acts = '<a class="bz-btn soft bz-small" href="' + maps + '" target="_blank" rel="noopener">Directions</a>' + '<button type="button" class="bz-btn soft bz-small" data-x="chat">Message</button>' + '<button type="button" class="bz-btn soft bz-small" data-x="ics">Add to calendar</button>' + (soon ? '' : '<button type="button" class="bz-btn soft bz-small" data-x="change">Change time</button><button type="button" class="bz-btn soft bz-small" data-x="cancel">Cancel</button>');
          else if (a.status === 'declined' && b.slug) acts = '<a class="bz-btn soft bz-small" href="/shops/?b=' + encodeURIComponent(b.slug) + '&book=1">Pick another time</a>';
          return '<div class="ap-c ap-mine" data-a="' + a.id + '"><span class="ap-st ' + ch[1] + '">' + ch[0] + '</span><div class="ap-t"><b>' + esc(whenText(a.starts_at, k.tz)) + '</b></div>' +
            '<div class="ap-w"><b>' + esc(a.service) + (a.car ? ' · ' + esc(a.car) : '') + '</b><span>' + (b.slug ? '<a class="ap-lk" href="/shops/?b=' + encodeURIComponent(b.slug) + '">' + esc(b.name) + '</a>' : esc(b.name)) + (b.address ? ' · <a class="ap-lk" href="' + maps + '" target="_blank" rel="noopener">' + esc(b.address) + '</a>' : '') + '</span>' + (a.shop_note ? '<q>' + esc(a.shop_note) + '</q>' : '') + (a.status === 'offered' && a.offered_at ? '<span class="ap-off">' + esc(b.name) + ' offered ' + esc(whenText(a.offered_at, k.tz)) + ' instead.</span>' : '') + (a.status === 'requested' ? '<span class="hq-fine">Most shops answer within a few hours. We email you.</span>' : '') + (soon && (a.status === 'requested' || a.status === 'confirmed') ? '<span class="hq-fine">Less than 2 hours away: to change it, call or message the shop.</span>' : '') + '</div>' +
            '<div class="ap-b">' + acts + '</div><div class="bz-msg" role="status"></div></div>';
        };
        box.innerHTML = (up.length ? up.map(one).join('') : '<div class="bz-sec">No upcoming appointments. Book a time on any shop page that shows “Book a time”.</div>') + (past.length ? '<h3 class="ap-h">Earlier</h3>' + past.map(one).join('') : '');
        box.onclick = async function (e) {
          var bt = e.target.closest('[data-x]'); if (!bt) return;
          var c = bt.closest('.ap-c'), a = list.filter(function (x) { return x.id === c.getAttribute('data-a'); })[0], b = bOf(a.business_id), k = kOf(a.business_id), m = c.querySelector('.bz-msg'), x = bt.getAttribute('data-x');
          if (x === 'ics') { icsFile(a, b, k.tz); return; }
          if (x === 'chat') { bt.disabled = true; var ch = await sb.rpc('appt_chat', { a: a.id }); bt.disabled = false; if (ch.error) { m.className = 'bz-msg bad'; m.textContent = (ch.error.message || '').replace(/^.*?:\s*/, ''); return; } location.href = '/messages/?chat=' + ch.data; return; }
          if (x === 'change') { bookFlow(b, k, { change: a, onDone: load }); return; }
          if (x === 'cancel' && !confirm('Cancel ' + a.service + ' at ' + b.name + '?')) return;
          bt.disabled = true; m.className = 'bz-msg'; m.textContent = 'Saving…';
          var res = await sb.rpc('appt_driver', { a: a.id, action: x });
          if (res.error) { bt.disabled = false; m.className = 'bz-msg bad'; m.textContent = (res.error.message || '').replace(/^.*?:\s*/, ''); return; }
          load();
        };
      }
      load();
    });
    return;
  }

  if (mode === 'following') {
    var box = root.querySelector('#bzFol');
    if (q.get('stop') && q.get('u') && q.get('t')) {
      box.innerHTML = '<div class="bz-sec">One moment…</div>';
      fetch(C.url + '/functions/v1/biz-alerts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stop: ['unfollow', 'remind'].indexOf(q.get('stop')) >= 0 ? q.get('stop') : 'email', u: q.get('u'), b: q.get('b'), t: q.get('t') }) })
        .then(function (r) { return r.json(); }).then(function (d) {
          box.innerHTML = d.ok ? '<div class="bz-sec"><h3>Done</h3>' + (q.get('stop') === 'unfollow' ? 'You don’t follow ' + esc(d.name) + ' anymore.' : q.get('stop') === 'remind' ? 'No more reminders from ' + esc(d.name) + '. Your loyalty card stays.' : 'No more emails from ' + esc(d.name) + '. You still follow them in the app.') + '</div><div class="bz-row"><a class="bz-btn soft" href="/following/">See all shops I follow</a></div>' : '<div class="bz-sec">' + esc(d.why || 'This link is not valid') + '. Log in below to change your settings.</div>';
        }).catch(function () { box.innerHTML = '<div class="bz-sec">That didn’t work. Please try again.</div>'; });
      return;
    }
    account(async function (u) {
      root.querySelector('#bzAcct').innerHTML = '<p class="rv-fine">Signed in as <b>' + esc(u.email) + '</b>.</p>';
      var r = await sb.from('business_follows').select('*, businesses(id, name, slug, kind, city, logo)').eq('user_id', u.id).order('created_at', { ascending: false });
      var list = (r.data || []).filter(function (f) { return f.businesses; }), alerts = (u.user_metadata && u.user_metadata.alerts) || {};
      var ids = list.map(function (f) { return f.business_id; });
      var dl = ids.length ? (await sb.from('business_posts').select('id, business_id, kind, template, title, body, price, fine, who, until, codes, created_at').in('business_id', ids).order('created_at', { ascending: false }).limit(20)).data || [] : [];
      var by = {}; list.forEach(function (f) { by[f.business_id] = f.businesses; });
      var sum = function (f) { var muted = f.muted_until && f.muted_until > new Date().toISOString(); return muted ? 'Muted until ' + new Date(f.muted_until).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : [f.deals ? 'Deals' : null, f.news ? 'news' : null, f.messages ? 'messages' : null].filter(Boolean).join(' + ') + ' · ' + [f.push ? 'phone' : null, f.email ? 'email' : null].filter(Boolean).join(' + ') || 'In the app only'; };
      function draw() {
        box.innerHTML = (list.length ? '<div class="fl-list">' + list.map(function (f, i) { var b = f.businesses; return '<div class="fl-it"><div class="fl-row">' + logoHtml(b, 'fl-lo') + '<div class="fl-tx"><a href="/shops/?b=' + encodeURIComponent(b.slug) + '"><b>' + esc(b.name) + '</b></a><small>' + esc(sum(f)) + '</small></div><button type="button" class="bz-btn soft bz-small" data-i="' + i + '">' + icon('bell', 16) + 'Settings</button></div><div class="fl-sheet"></div></div>'; }).join('') + '</div>' : '<div class="bz-sec">You don’t follow any shops yet. Open a shop page on Carvessa and tap Follow to get its deals first.</div>') +
          '<div class="bz-sec"><h3>Quiet hours</h3><label class="bz-ck" style="margin:6px 0"><input type="checkbox" id="flQ"' + (alerts.quiet !== false ? ' checked' : '') + '><span>No phone alerts from shops between 9 PM and 8 AM (Atlanta time)</span></label><div class="bz-msg" id="flM" role="status"></div><p class="rv-fine">Safety recalls still show in the app.</p></div>' +
          (dl.length ? '<h2 style="margin:20px 0 8px">Latest from shops you follow</h2><div class="fl-deals">' + dl.filter(function (p) { return !p.until || p.until >= today(); }).map(function (p) { var b = by[p.business_id]; return '<a class="fl-deal" href="/shops/?b=' + encodeURIComponent(b.slug) + '&deal=' + p.id + '">' + dealCard(p, b, 'sm') + '</a>'; }).join('') + '</div>' : '');
        box.onclick = function (e) {
          var b = e.target.closest('[data-i]'); if (!b) return;
          var f = list[+b.getAttribute('data-i')], host = b.closest('.fl-it').querySelector('.fl-sheet');
          if (host.innerHTML) { host.innerHTML = ''; return; }
          followSheet(host, f.businesses, f, function (nf) { if (!nf) list.splice(list.indexOf(f), 1); draw(); });
        };
        box.querySelector('#flQ').onchange = async function () {
          var v = this.checked, a = Object.assign({}, alerts, { quiet: v }), x = await sb.auth.updateUser({ data: { alerts: a } }), m = box.querySelector('#flM');
          if (x.error) { this.checked = !v; m.className = 'bz-msg bad'; m.textContent = 'That didn’t save.'; return; }
          alerts = a; m.className = 'bz-msg good'; m.textContent = v ? 'Quiet hours are on.' : 'Quiet hours are off.';
        };
      }
      draw();
    });
    return;
  }

  // ---------- Printable flyer with a QR code (share kit, picture 284) ----------
  if (mode === 'flyer' && q.get('line')) {
    // 'Scan to get in line' window sign (picture 434 idea 2): print, tape it to the door. The QR opens the line form.
    (async function () {
      var b = (await sb.from('businesses').select(PUB).eq('slug', q.get('line')).maybeSingle()).data;
      if (!b) { root.innerHTML = '<div class="bz"><h1>This sign isn’t available</h1><p class="lead">Your page must be live first.</p><a class="bz-btn" href="/business/edit/">Open Business HQ</a></div>'; return; }
      var url = 'https://carvessa.app/shops/?b=' + encodeURIComponent(b.slug) + '&line=1&src=qr', qr = window.qrcode ? window.qrcode(0, 'M') : null;
      if (qr) { qr.addData(url); qr.make(); }
      // Print-ready (Dec 20, 2026, Loudjier: 'make it ready and better for them to print so the customer can scan'): one Letter page,
      // a big QR, English + Spanish, a short link for phones without a camera, half-page counter size and a low-ink choice.
      var br = brandOf(b), b1 = shade(br, 0.3), fg = onColor(b1), short = 'carvessa.app/b/' + b.slug, size = q.get('size') === 'half' ? 'half' : 'full', ink = q.get('ink') === 'low';
      var qrSvg = qr ? qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) : '';
      var sign = function () {
        return '<div class="ls-sign"><div class="ls-top" style="background:' + b1 + ';color:' + fg + '">' + logoHtml(b, 'ls-lo') + '<div><b>' + esc(b.name) + '</b><span>WALK-INS WELCOME · SIN CITA</span></div></div>' +
          '<h1 class="ls-h">Scan to get in line</h1><p class="ls-es">Escanee para hacer fila</p>' +
          '<div class="ls-qrw"><div class="ls-qr">' + qrSvg + '</div><p class="ls-cam">Open your phone camera and point it here · Use la cámara de su teléfono</p></div>' +
          '<ol class="ls-steps"><li><b>1</b>Scan<small>Escanee</small></li><li><b>2</b>Tap “Get in line”<small>Toque “Get in line”</small></li><li><b>3</b>Wait in your car. We’ll message you.<small>Le avisamos cuando sea su turno</small></li></ol>' +
          '<p class="ls-alt">No camera? Go to <b>' + esc(short) + '</b></p>' +
          '<div class="ls-foot"><span class="fy-logo">CAR<i>V</i>essa</span><span>Free · Only your first name shows</span></div></div>';
      };
      var link = function (k, v) { var u = new URLSearchParams(location.search); u.set(k, v); return '?' + u.toString(); };
      root.innerHTML = '<div class="fy-tools ls-tools"><div class="ls-tip"><b>Print this sign and tape it to your door or window.</b><span>Regular paper is fine. Put it at eye level, then scan it once with your phone to test it.</span></div>' +
        '<div class="ls-opts"><span>Size</span><a class="' + (size === 'full' ? 'on' : '') + '" href="' + link('size', 'full') + '">Full page · door or window</a><a class="' + (size === 'half' ? 'on' : '') + '" href="' + link('size', 'half') + '">Half page · counter (2 per sheet)</a>' +
        '<a class="' + (ink ? 'on' : '') + '" href="' + link('ink', ink ? 'full' : 'low') + '">' + (ink ? '✓ ' : '') + 'Save ink</a></div>' +
        '<div class="bz-row"><button type="button" class="bz-btn" id="lsPrint">' + icon('print', 18) + 'Print sign</button><a class="bz-btn soft" href="/business/edit/?tab=today">Back to Business HQ</a></div><p class="hq-fine" style="margin:6px 0 0">Want a PDF? Tap Print, then pick “Save as PDF”.</p></div>' +
        '<div class="ls-page ls-' + size + (ink ? ' ls-ink' : '') + '">' + sign() + (size === 'half' ? sign() : '') + '</div>';
      document.body.classList.add('ls-printing');
      var fit = function () { var pg = root.querySelector('.ls-page'); if (pg) pg.style.setProperty('--lsz', Math.min(1, (document.documentElement.clientWidth - 24) / 749).toFixed(3)); }; fit(); addEventListener('resize', fit);
      root.querySelector('#lsPrint').onclick = function () { try { localStorage.setItem('carvessa:signprinted:' + b.id, new Date().toISOString()); } catch (e) { /* private mode */ } window.print(); };
    })();
    return;
  }
  if (mode === 'flyer' && q.get('card')) {
    // Counter card (picture 513 A, Dec 27, 2026): a 4×6 tent card for the front desk. Two copies on one Letter sheet;
    // fold on the line so it stands. The QR opens the shop's page with src=card (counted, no names) and a free-car-check banner.
    (async function () {
      var b = (await sb.from('businesses').select(PUB).eq('slug', q.get('card')).maybeSingle()).data;
      if (!b) { root.innerHTML = '<div class="bz"><h1>This card isn’t available</h1><p class="lead">Your page must be live first.</p><a class="bz-btn" href="/business/edit/">Open Business HQ</a></div>'; return; }
      var url = 'https://carvessa.app/b/' + b.slug + '?src=card', qr = window.qrcode ? window.qrcode(0, 'M') : null;
      if (qr) { qr.addData(url); qr.make(); }
      var qs = qr ? qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) : '';
      var face = function () {
        return '<div class="cc-face"><div class="cc-shop">' + esc(b.name).toUpperCase() + ' RECOMMENDS</div><h1>Check your car for free</h1><p class="cc-es" lang="es">Revise su carro gratis · en español</p>' +
          '<div class="cc-qr">' + qs + '</div><ul><li>Open recalls on your exact car (free repairs)</li><li>What a warning light means, step by step</li><li>When your next oil change is due</li></ul>' +
          '<div class="cc-ft"><span class="fy-logo">CAR<i>V</i>essa</span><span>Scan with your phone camera · Escanee con la cámara</span></div></div>';
      };
      root.innerHTML = '<div class="fy-tools"><div class="ls-tip"><b>Print on regular paper, cut on the outside line, and fold on the middle line so it stands on your counter.</b><span>Scan it once with your phone to test it.</span></div><div class="bz-row"><button type="button" class="bz-btn" onclick="window.print()">' + icon('print', 18) + 'Print card</button><a class="bz-btn soft" href="/business/edit/">Back to Business HQ</a></div><p class="hq-fine" style="margin:6px 0 0">Want a PDF? Tap Print, then pick “Save as PDF”.</p></div>' +
        '<div class="cc-sheet"><div class="cc-half cc-flip">' + face() + '</div><div class="cc-fold">fold here · doble aquí</div><div class="cc-half">' + face() + '</div></div>';
      document.body.classList.add('ls-printing');
    })();
    return;
  }
  if (mode === 'flyer' && q.get('founding')) {
    // Founding Shop window sign (picture 484 piece 1, Dec 24, 2026): "Find us on Carvessa", English and Spanish,
    // the gold Founding Shop badge and a QR code that opens their own page (counted as a QR visit).
    (async function () {
      var b = (await sb.from('businesses').select(PUB).eq('slug', q.get('founding')).maybeSingle()).data;
      if (!b) { root.innerHTML = '<div class="bz"><h1>This sign isn’t available</h1><p class="lead">Your page must be live first.</p><a class="bz-btn" href="/business/edit/">Open Business HQ</a></div>'; return; }
      var url = 'https://carvessa.app/b/' + b.slug + '?src=qr', qr = window.qrcode ? window.qrcode(0, 'M') : null;
      if (qr) { qr.addData(url); qr.make(); }
      root.innerHTML = '<div class="fy-tools"><button type="button" class="bz-btn" onclick="window.print()">' + icon('print', 18) + 'Print</button><a class="bz-btn soft" href="/business/edit/">Back to Business HQ</a></div>' +
        '<div class="fy fsg"><div class="fsg-logo">CAR<i>V</i>essa</div>' + (b.founding ? '<div class="fsg-badge">★ FOUNDING ATLANTA SHOP</div>' : '') +
        '<h1>Find us on Carvessa</h1><p class="fsg-es" lang="es">Encuéntrenos en Carvessa</p>' +
        '<div class="fsg-qr">' + (qr ? qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) : '') + '</div>' +
        '<p class="fsg-url">carvessa.app/b/' + esc(b.slug) + '</p><p class="fsg-what">Prices, hours and messages · <span lang="es">Precios, horario y mensajes</span></p>' +
        '<p class="fsg-scan">Scan with your phone camera · <span lang="es">Escanee con la cámara de su teléfono</span></p>' +
        '<div class="fsg-who"><b>' + esc(b.name) + '</b>' + (b.city ? '<span>' + esc(b.city) + '</span>' : '') + '</div></div>';
    })();
    return;
  }
  if (mode === 'flyer' && q.get('rv')) {
    // Review counter card (picture 428 idea 5): print, put it by the register. The QR opens the review form.
    (async function () {
      var b = (await sb.from('businesses').select(PUB).eq('slug', q.get('rv')).maybeSingle()).data;
      if (!b) { root.innerHTML = '<div class="bz"><h1>This card isn’t available</h1><p class="lead">Your page must be live first.</p><a class="bz-btn" href="/business/edit/">Open Business HQ</a></div>'; return; }
      var url = reviewUrl(b, 'qr'), qr = window.qrcode ? window.qrcode(0, 'M') : null;
      if (qr) { qr.addData(url); qr.make(); }
      var gq = b.google_review && window.qrcode ? window.qrcode(0, 'M') : null; if (gq) { gq.addData(b.google_review); gq.make(); }
      var br = brandOf(b), b1 = shade(br, 0.3), b2 = shade(br, 0.55), fg = onColor(b1);
      root.innerHTML = '<div class="fy-tools"><button type="button" class="bz-btn" onclick="window.print()">' + icon('print', 18) + 'Print</button><a class="bz-btn soft" href="/business/edit/?tab=reviews">Back to Business HQ</a></div>' +
        '<div class="fy rvc"><div class="fy-band" style="background:linear-gradient(150deg,' + b1 + ',' + b2 + ');color:' + fg + '"><div class="rvc-stars" aria-hidden="true">★★★★★</div><h1>How did we do?</h1><p>Scan to leave a quick review on ' + (gq ? 'Carvessa or Google' : 'Carvessa') + '. It takes a minute and helps other drivers.</p></div>' +
        '<div class="fy-b"><div class="fy-who"><b>' + esc(b.name) + '</b><span>' + esc([b.address, b.city].filter(Boolean).join(', ')) + '</span><span>Thank you for choosing us!</span></div>' +
        '<div class="fy-qr' + (gq ? ' two' : '') + '">' + (gq ? '<div><span>Carvessa</span>' : '') + (qr ? qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) : '') + (gq ? '</div><div><span>Google</span>' + gq.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) + '</div>' : '') + '<b>Scan with your phone camera</b></div></div>' +
        '<div class="fy-foot"><span class="fy-logo">CAR<i>V</i>essa</span><span>Honest reviews from real visits.</span><span>carvessa.app/b/' + esc(b.slug) + '</span></div></div>';
    })();
    return;
  }
  if (mode === 'flyer') {
    (async function () {
      var p = (await sb.from('business_posts').select('*').eq('id', q.get('p') || '').maybeSingle()).data;
      var b = p && (await sb.from('businesses').select(PUB).eq('id', p.business_id).maybeSingle()).data;
      if (!p || !b) { root.innerHTML = '<div class="bz"><h1>This flyer isn’t available</h1><p class="lead">Log in to Business HQ first, or the deal has ended.</p><a class="bz-btn" href="/business/edit/">Open Business HQ</a></div>'; return; }
      var url = dealUrl(p, b) + '&src=qr', qr = window.qrcode ? window.qrcode(0, 'M') : null;  // src=qr feeds 'Where they came from' (picture 425)
      if (qr) { qr.addData(url); qr.make(); }
      var t = tplOf(p);
      root.innerHTML = '<div class="fy-tools"><button type="button" class="bz-btn" onclick="window.print()">' + icon('print', 18) + 'Print</button><a class="bz-btn soft" href="/business/edit/">Back to Business HQ</a><p class="rv-fine">Letter size. Put it at the counter or in the window.</p></div>' +
        '<div class="fy"><div class="fy-band" style="background:linear-gradient(150deg,' + t.bg[0] + ',' + t.bg[1] + ')"><div class="dl-k">' + icon(t.ic, 16) + t.k + '</div><h1>' + esc(p.title) + '</h1>' + (p.price != null ? '<div class="fy-p">' + money(p.price) + '</div>' : '') + (p.body ? '<p>' + esc(p.body) + '</p>' : '') + '</div>' +
        '<div class="fy-b"><div class="fy-who"><b>' + esc(b.name) + '</b><span>' + esc([b.address, b.city].filter(Boolean).join(', ')) + '</span><span>' + endText(p) + (p.who === 'new' ? ' · New customers' : '') + '</span>' + (p.fine ? '<small>' + esc(p.fine) + '</small>' : '') + '</div>' +
        '<div class="fy-qr">' + (qr ? qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) : '') + '<b>Scan for the deal and directions</b></div></div>' +
        '<div class="fy-foot"><span class="fy-logo">CAR<i>V</i>essa</span><span>Car trouble? Free help in English and Spanish.</span><span>carvessa.app/b/' + esc(b.slug) + '</span></div></div>';
    })();
    return;
  }

  // ---------- Public page (picture 283 look, 284 deals, 285 follow) ----------
  if (mode === 'shop') {
    // Picture 298: the page is the shop's own site (no Carvessa menu or big footer; one line at the bottom).
    document.documentElement.classList.add('bz-shoppage');
    (async function () {
      // Their own address (Dec 17, 2026): jostirefix.carvessa.app → slug 'jostirefix' (served by infra/subdomains/worker.js).
      var hostSlug = (function () { var m = /^([a-z0-9-]+)\.carvessa\.app$/i.exec(location.hostname); return m && !/^(www|hq|api|mail|try)$/i.test(m[1]) ? m[1].toLowerCase() : ''; })();
      var slug = q.get('b') || hostSlug;
      var r = slug ? await sb.from('businesses').select(PUB).eq('slug', slug).maybeSingle() : { data: null };
      var b = r.data;
      if (!b && slug) { var old = (await sb.from('businesses').select('slug').contains('old_slugs', [slug]).maybeSingle()).data; if (old) { location.replace('/shops/?b=' + encodeURIComponent(old.slug) + (q.get('deal') ? '&deal=' + encodeURIComponent(q.get('deal')) : '')); return; } }
      if (!b) { root.innerHTML = '<div class="bz"><h1>This page isn’t available</h1><p class="lead">It may be waiting for our check, or the link is wrong.</p><a class="bz-btn" href="/partners/">For businesses</a></div>'; return; }
      // More than one location (picture 427 A): services, prices and deals live on the main page; each location has its own page.
      var G = b.group_id || b.id;
      var [s, ps, rv, me, fc, ly, lg, lm, prr] = await Promise.all([
        sb.from('business_services').select('name, price_from, note').eq('business_id', G).order('sort'),
        sb.from('business_posts').select('id, kind, template, title, body, price, fine, who, until, codes, created_at').eq('business_id', G).order('created_at', { ascending: false }).limit(20),
        sb.rpc('business_reviews_public', { b: b.id }),
        sb.auth.getSession(),
        sb.rpc('business_followers', { b: G }),
        sb.from('business_loyalty').select('active, stamps, reward').eq('business_id', b.id).maybeSingle(),
        sb.from('businesses').select('id, slug, loc_name, address, city, phone, hours, status').eq('group_id', G).eq('status', 'live'),
        b.group_id ? sb.from('businesses').select('id, slug, loc_name, address, city, phone, hours, status').eq('id', G).eq('status', 'live') : { data: [b] },
        PR_KINDS.indexOf(b.kind) >= 0 ? sb.from('business_price_ranges').select('*').eq('business_id', G) : { data: [] }
      ]);
      var PRM = {}; (prr.data || []).forEach(function (r) { if (prSpan(r)) PRM[r.service.toLowerCase()] = r; });
      var LOCS = (lm.data || []).concat(lg.data || []).filter(function (x, i, a) { return a.findIndex(function (y) { return y.id === x.id; }) === i; });
      if (LOCS.length < 2) LOCS = [];
      var locLabel = function (x) { return x.loc_name || x.city || 'Main location'; };
      if (LOCS.length && (b.loc_name || b.group_id)) b.name = b.name + ' – ' + locLabel(b);
      var reviews = rv.data || [], user = me.data.session && me.data.session.user, isOwner = user && user.id === b.owner;
      var avg = reviews.length ? reviews.reduce(function (a, x) { return a + x.stars; }, 0) / reviews.length : 0;
      var svcs = s.data || [], posts = (ps.data || []).filter(function (p) { return !p.until || p.until >= today(); });
      var deals = posts.filter(function (p) { return p.kind === 'special'; }), news = posts.filter(function (p) { return p.kind !== 'special'; });
      var nFol = fc.data || 0, myFollow = null, LY = ly.data && ly.data.active ? ly.data : null, myCard = null;
      if (LY && user && !isOwner) myCard = (await sb.from('loyalty_cards').select('code, stamps, rewards, remind, car').eq('business_id', b.id).maybeSingle()).data;
      var lyHtml = function () {
        if (!LY) return '';
        var n = myCard ? myCard.stamps : 0;
        return '<div class="shop-card sp-ly" id="loyalty"><h2>' + icon('star', 18) + ' Loyalty card</h2><p class="rv-fine" style="margin:0 0 8px">' + LY.stamps + ' visits = <b>' + esc(LY.reward) + '</b></p><div class="ly-prev">' + Array.from({ length: LY.stamps }, function (_, i) { return '<i class="' + (i < n ? 'f' : '') + '">' + (i < n ? icon('check', 14) : i + 1) + '</i>'; }).join('') + '</div>' +
          (myCard ? '<div class="sp-cp" style="margin-top:10px"><small>MY CARD · SHOW AT THE COUNTER</small><div class="code">' + esc(myCard.code) + '</div><small>' + (n >= LY.stamps ? 'Card full! Your next visit gets “' + esc(LY.reward) + '”.' : n + ' of ' + LY.stamps + ' stamps') + '</small></div><label class="bz-ck" style="font-weight:600"><input type="checkbox" id="lyRem"' + (myCard.remind ? ' checked' : '') + '><span>Remind me when service is due (at most once a month)</span></label>'
            : talk ? '<label class="bz-ck" style="font-weight:600"><input type="checkbox" id="lyRem"><span>Let ' + esc(b.name) + ' remind me when service is due (at most once a month, by phone or email)</span></label><button type="button" class="sp-btn sp-wide" id="lyJoin">' + icon('qr', 18) + 'Get my card</button>' : '<p class="sp-own">Drivers get a card with a code here.</p>') + '<div class="bz-msg" id="lyM" role="status"></div></div>';
      };
      // Following a location follows the whole business (its main page), where deals are posted.
      if (user && !isOwner) myFollow = (await sb.from('business_follows').select('*').eq('business_id', G).eq('user_id', user.id).maybeSingle()).data;
      var info = KINFO[b.kind] || KINFO.other, hv = headerOf(b), openState = openOf(b);
      document.title = b.name + (b.city ? ' · ' + b.city : '');
      var count = function (k) { if (b.status === 'live') sb.rpc('business_count', { b: b.id, k: k }).then(function () {}, function () {}); };
      count('view');
      // Where they came from (picture 425): one count per visit, never who the person is.
      (function () {
        var sk = 'cv:src:' + b.id; try { if (sessionStorage.getItem(sk)) return; sessionStorage.setItem(sk, '1'); } catch (e) { /* fine */ }
        var sp = (q.get('src') || '').toLowerCase(), ref = document.referrer || '', src = /^(app|qr|card|text)$/.test(sp) ? sp : '';
        if (!src) { if (!ref) src = 'direct'; else { var rh = ''; try { rh = new URL(ref).hostname; } catch (e) { rh = ''; } src = /(^|\.)google\./i.test(rh) ? 'google' : /(^|\.)carvessa\.app$/i.test(rh) ? 'carvessa' : 'other'; } }
        if (b.status === 'live') sb.rpc('business_count_src', { b: b.id, s: src }).then(function () {}, function () {});
      })();
      var maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([b.name, b.address, b.city].filter(Boolean).join(', '));
      var tel = (b.phone || '').replace(/[^\d+]/g, '');
      var web = b.website ? (/^https?:/i.test(b.website) ? b.website : 'https://' + b.website) : '';
      var live = b.status === 'live', talk = live && !isOwner;
      var msgWord = b.kind === 'dealer' ? 'Ask about a car' : b.kind === 'credit_union' || b.kind === 'insurance' ? 'Ask a question' : 'Message';
      var bars = [5, 4, 3, 2, 1].map(function (n) { var c = reviews.filter(function (x) { return x.stars === n; }).length; return '<div><span>' + n + '</span><i><em style="width:' + (reviews.length ? Math.round(c / reviews.length * 100) : 0) + '%"></em></i><small>' + c + '</small></div>'; }).join('');
      var followBtn = function () { return myFollow ? '<button type="button" class="sp-btn soft" data-follow>' + icon('check', 16) + 'Following</button>' : '<button type="button" class="sp-btn" data-follow>' + icon('plus', 16) + 'Follow</button>'; };
      var dealHtml = function (p) { return '<div class="sp-deal" id="deal-' + p.id + '">' + dealCard(p, b) + '<div class="bz-row">' + (p.codes && talk ? '<button type="button" class="sp-btn" data-code="' + p.id + '">' + icon('qr', 16) + 'Get my counter code</button>' : '') + '<button type="button" class="sp-btn soft" data-dshare="' + p.id + '">' + icon('share', 16) + 'Share</button></div><div class="sp-code"></div></div>'; };
      var KP = { special: 'Special', news: 'News', event: 'Event', hours: 'Hours change' };
      var design = designOf(b), theme = /^(garage_night|showroom|street|glass_showroom|dark_fintech|coverage_bento)$/.test(design) ? 'night' : b.page_theme || 'bold', br = brandOf(b), brText = readable(br, theme === 'night' ? '#0E1116' : '#FFFFFF');
      if (theme === 'night') { var nb = br, nn = 0; while (contrast(nb, '#0E1116') < 4.5 && nn++ < 12) nb = toHex(rgb(nb).map(function (v) { return v + (255 - v) * 0.15; })); brText = nb; }
      var idHtml = logoHtml(b, 'sp-lo') + '<div><h1>' + esc(b.name) + '</h1><span>' + esc(kindName(b.kind, b)) + (b.city ? ' · ' + esc(b.city) : '') + '</span></div>';
      // Picture 291: the tool each kind of business needs most, at the top. Uses messages and quotes that already work.
      var KH = {
        repair: ['wrench', 'Something wrong with your car?', 'Tell them what’s going on and get a price here. Used Carvessa’s car help? Paste your mechanic note.', 'Get a quote', 'quote', 'repair'],
        tires: ['search', 'Find tires for my car', 'Type your car and, if you know it, the tire size on the side of the tire.', 'Get tire prices', 'quote', 'tires'],
        dealer: ['tag', 'Ask for the out-the-door price', 'The total with tax and fees, in writing, before you go.', 'Ask for my price', 'message', 'dealer'],
        credit_union: ['cash', 'Free car loan check-up', 'Bring your current loan. They tell you if they can lower your payment. Rates are set by the credit union.', 'Ask for a check-up', 'message', 'credit_union'],
        insurance: ['shield', 'Quote for a car you’re looking at', 'Tell them the car. Your agent answers here; your phone and email stay private until you share them.', 'Ask for a quote', 'quote', 'insurance'],
        body: ['wrench', 'Estimate from 3 photos', 'Close, middle and far away. They answer with a price here.', 'Send photos', 'quote', 'body'],
        detail: ['star', 'Book a detail', 'Tell them your car and when you’d like to come.', 'Ask for a time', 'message', 'detail'],
        wash: ['star', 'Wash prices and times', 'Ask how long the line is or about a monthly plan.', 'Ask a question', 'message', 'detail'],
        mobile_wash: ['star', 'Book a wash where your car is', 'Tell them your car, where it’s parked, and a good time.', 'Ask for a time', 'message', 'detail'],
        mobile_mech: ['wrench', 'Something wrong? They come to you', 'Tell them what’s going on and where the car is. Used Carvessa’s car help? Paste your mechanic note.', 'Get a quote', 'quote', 'repair'],
        glass: ['wrench', 'Chip or crack in the glass?', 'Send a close photo with a coin for size. They answer with a price here.', 'Send photos', 'quote', 'body'],
        tint: ['star', 'Tint prices for your car', 'Tell them your car and which windows. Ask what’s legal in your state.', 'Get tint prices', 'quote', 'detail'],
        tow: ['phone', 'Need a tow now?', 'Tell them where you are and what happened. On a highway, stay in the car with your belt on.', 'Call now', 'call', 'tow']
      }[b.kind];
      var kindHtml = KH ? '<section class="sp-kind"><div class="sp-kh">' + icon(KH[0], 20) + '<b>' + KH[1] + '</b></div><p>' + KH[2] + '</p>' +
        (b.kind === 'tires' && talk ? '<div class="bz-two"><label class="bz-f"><span>Your car</span><input id="kCar" maxlength="80" placeholder="2019 Toyota RAV4"></label><label class="bz-f"><span>Tire size (optional)</span><input id="kSize" maxlength="20" placeholder="225/65R17"></label></div>' : '') +
        (KH[4] === 'call' ? (tel ? '<a class="sp-btn sp-wide" href="tel:' + esc(tel) + '" data-c="call">' + icon('phone', 18) + 'Call now</a>' : '') : talk ? '<button type="button" class="sp-btn sp-wide" data-chat-kind="' + KH[4] + '" data-pre="' + KH[5] + '">' + icon('msg', 18) + KH[3] + '</button>' : '<p class="sp-own">Drivers see a “' + KH[3] + '” button here.</p>') + '</section>' : '';
      if (b.kind === 'dealer') {
        var pc = await Promise.all([sb.from('dealer_cars').select('*').eq('business_id', b.id).eq('live', true).order('updated_at', { ascending: false }).limit(300), loadFair()]);
        b._cars = pc[0].data || []; b._fair = pc[1];
      }
      var mh = moreHtml(b, talk);
      // Design top section (picture 420: 1 Clean Shop, 2 Lot, 3 Trust).
      var leadHtml = '';
      var rgOf = function (x) { var p = PRM[x.name.toLowerCase()]; return p ? prSpan(p) : null; };
      var svcTile = function (x, cls, big) { var rg = rgOf(x); return '<a class="shop-card sd-tile' + (cls ? ' ' + cls : '') + '" href="#svc"><b>' + esc(x.name) + '</b>' + (big ? '<span class="sd-big">' + (rg ? prText(rg[0], rg[1]) : x.price_from != null ? money(x.price_from) : 'Ask') + '</span><small>' + (rg ? 'estimate' : x.price_from != null ? 'from, estimate' : 'for a price') + '</small>' : '<small>' + (rg ? prText(rg[0], rg[1]) + ' est.' : x.price_from != null ? 'from ' + money(x.price_from) + ' est.' : 'Ask for a price') + '</small>') + '</a>'; };
      var bestReview = reviews.slice().sort(function (a2, b2) { return b2.stars - a2.stars || (a2.created_at < b2.created_at ? 1 : -1); }).filter(function (x) { return x.body; })[0];
      var quoteBtn = function (label, cls) { return talk ? '<button type="button" class="sp-btn' + (cls ? ' ' + cls : '') + '" data-chat-kind="quote">' + icon('msg', 16) + label + '</button>' : ''; };
      var ph = (b.photos || []).filter(Boolean);
      if (design === 'clean_shop') {
        var tiles = svcs.slice(0, 3).map(function (x) { return '<a class="shop-card sd-tile" href="#svc"><b>' + esc(x.name) + '</b><small>' + (rgOf(x) ? prText(rgOf(x)[0], rgOf(x)[1]) + ' est.' : x.price_from != null ? 'from ' + money(x.price_from) + ' est.' : 'Ask for a price') + '</small></a>'; }).join('');
        var top = reviews.slice().sort(function (a2, b2) { return b2.stars - a2.stars || (a2.created_at < b2.created_at ? 1 : -1); }).filter(function (x) { return x.body; })[0];
        leadHtml = (tiles || reviews.length || openState) ? '<section class="sd-lead">' + (tiles ? '<div class="sd-tiles">' + tiles + '</div>' : '') +
          (reviews.length ? '<a class="shop-card sd-rate" href="#reviews"><span class="sd-stars">' + '★★★★★'.slice(0, Math.round(avg)) + '</span> <b>' + avg.toFixed(1) + '</b> · ' + reviews.length + ' review' + (reviews.length === 1 ? '' : 's') + (top ? '<small>“' + esc(top.body.length > 90 ? top.body.slice(0, 88) + '…' : top.body) + '” · ' + esc(top.first_name) + '</small>' : '') + '</a>' : '') +
          (openState ? '<a class="sd-open ' + (openState.open ? 'open' : 'closed') + '" href="#ov"><b>' + esc(openState.text) + '</b>' + (b.city ? ' · ' + esc(b.city) : '') + '</a>' : '') + '</section>' : '';
      } else if (design === 'lot' && b.kind === 'dealer') {
        var nc = (b._cars || []).length;
        leadHtml = nc ? '<section class="sd-lead sd-band"><h2>' + nc + ' car' + (nc === 1 ? '' : 's') + '. Fair prices, shown up front.</h2><input type="search" id="sdQ" placeholder="Search make, model or price" aria-label="Search cars">' +
          '<div class="sd-pr" id="sdP" role="group" aria-label="Price"><button type="button" data-p="0-1e9" class="on">Any price</button><button type="button" data-p="0-15000">Under $15K</button><button type="button" data-p="15000-25000">$15K–$25K</button><button type="button" data-p="25000-1e9">$25K+</button></div></section>' : '';
      } else if (design === 'trust') {
        var xr = arr(xOf(b).rates).slice(0, 3);
        leadHtml = '<section class="sd-lead">' + (xr.length ? '<div class="sd-tiles">' + xr.map(function (r) { return '<a class="shop-card sd-tile sd-rt" href="#rates"><small>' + esc(r.label || 'Car loan') + '</small><b>' + esc(String(r.apr || '')) + '%</b><small>APR from' + (r.months ? ' · up to ' + esc(String(r.months)) + ' mo' : '') + '</small></a>'; }).join('') + '</div><p class="shop-note sd-fine">Rates are set by ' + esc(b.name) + ' and depend on credit.</p>' : '') +
          '<div class="sd-safe">' + icon('shield', 16) + '<span>Never send your Social Security number or bank details in a message. ' + esc(b.name) + ' will tell you how to apply safely.</span></div></section>';
      } else if (design === 'garage_night') {
        leadHtml = '<section class="sd-lead">' + (svcs.length ? '<div class="sd-tiles">' + svcs.slice(0, 3).map(function (x) { return svcTile(x); }).join('') + '</div>' : '') +
          '<div class="sd-row">' + quoteBtn('Start your build', 'sd-glow') + (nFol ? '<span class="sd-fol">♥ ' + nFol + ' follower' + (nFol === 1 ? '' : 's') + '</span>' : '') + '</div></section>';
      } else if (design === 'before_after') {
        leadHtml = '<section class="sd-lead">' + (ph.length >= 2 ? '<div class="sd-ba" style="--x:50%"><img src="' + photoUrl(ph[0]) + '" alt="Before"><div class="sd-ba-a"><img src="' + photoUrl(ph[1]) + '" alt="After"></div><i class="sd-ba-line" aria-hidden="true"></i><span class="sd-ba-l">BEFORE</span><span class="sd-ba-r">AFTER</span><input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after"></div><p class="shop-note sd-fine">Drag the line to compare. Real work from ' + esc(b.name) + '.</p>' : '') +
          (talk ? '<div class="shop-card sd-est">' + icon('eye', 20) + '<div><b>Free estimate from photos</b><small>Send 3 photos: close, middle and far away. They answer with a price range here.</small></div>' + quoteBtn('Send photos') + '</div>' : '') + '</section>';
      } else if (design === 'showroom') {
        var feat = (b._cars || []).filter(function (c) { return (c.photos || []).length; })[0] || (b._cars || [])[0], ft = feat && fairOf(b._fair, feat);
        leadHtml = feat ? '<section class="sd-lead sd-stage"><small class="sd-kick">THIS WEEK’S FEATURE</small><h2>' + esc(carName(feat)) + '</h2><div class="sd-stage-pic">' +
          ((feat.photos || [])[0] ? '<img src="' + photoUrl(feat.photos[0]) + '" alt="' + esc(carName(feat)) + '">' : ft && ft.id && b.stock_photos !== false ? '<img class="cut" src="/assets/cutouts/' + ft.id + '.webp" alt="' + esc(carName(feat)) + ' (similar car)">' : '') + '</div>' +
          '<div class="sd-facts"><div><b>' + money(feat.price) + '</b><small>price</small></div>' + (feat.miles != null ? '<div><b>' + Math.round(feat.miles / 1000) + 'K</b><small>miles</small></div>' : '') + (ft ? '<div>' + tagHtml(ft) + '<small>Carvessa check</small></div>' : '') + '</div>' +
          (talk ? '<button type="button" class="sp-btn sd-gold" data-chat-kind="buyer" data-car-id="' + feat.id + '" data-car="' + esc(carName(feat)) + '">Book a private viewing</button>' : '') + '</section>'
          : ph.length ? '<section class="sd-lead sd-stage"><div class="sd-stage-pic"><img src="' + photoUrl(ph[0]) + '" alt="' + esc(b.name) + '"></div></section>' : '';
      } else if (design === 'shine') {
        var pk = svcs.slice(0, 3);
        leadHtml = '<section class="sd-lead">' + (pk.length ? '<div class="sd-tiles">' + pk.map(function (x, i) { return svcTile(x, pk.length === 3 && i === 1 ? 'sd-hot' : '', true); }).join('') + '</div>' : '') +
          (deals[0] ? '<a class="sd-note sd-deal" href="#deals">🏷 <b>Deal:</b> ' + esc(deals[0].title) + '</a>' : '') + (LY ? '<a class="sd-note" href="#loyalty">⭐ <b>Loyalty:</b> ' + LY.stamps + ' visits = ' + esc(LY.reward) + '</a>' : '') + '</section>';
      } else if (design === 'street') {
        leadHtml = '<section class="sd-lead sd-street"><h2>' + esc(b.offer || 'See our work.') + '</h2>' + (ph.length ? '<div class="sd-wall">' + ph.slice(0, 6).map(function (p2, i) { return '<a href="#photos" class="w' + (i % 6) + '"><img src="' + photoUrl(p2) + '" alt="Work photo ' + (i + 1) + '" loading="lazy"></a>'; }).join('') + '</div>' : '') +
          (svcs.length ? '<div class="sd-chips">' + svcs.slice(0, 4).map(function (x) { return '<a href="#svc">' + esc(x.name) + (rgOf(x) ? ' · ' + prText(rgOf(x)[0], rgOf(x)[1]) : x.price_from != null ? ' · from ' + money(x.price_from) : '') + '</a>'; }).join('') + '</div>' : '') + '<div class="sd-row">' + quoteBtn('Get a quote', 'sd-loud') + '</div></section>';
      } else if (design === 'open247') {
        leadHtml = '<section class="sd-lead">' + (tel ? '<a class="sd-call" href="tel:' + esc(tel) + '" data-c="call">' + icon('phone', 22) + 'Call now · ' + esc(b.phone) + '</a>' : '') +
          (svcs.length ? '<div class="sd-tiles sd-four">' + svcs.slice(0, 4).map(function (x) { return svcTile(x); }).join('') + '</div>' : '') +
          (b.city ? '<div class="shop-card sd-area">' + icon('pin', 16) + '<span>Based in <b>' + esc(b.city) + '</b>. Call to check they cover where you are.</span></div>' : '') +
          '<div class="sd-safe">' + icon('shield', 16) + '<span>On a highway? Stay in the car with your seat belt on and hazards on until help arrives.</span></div></section>';
      } else if (design === 'mobile') {
        leadHtml = '<section class="sd-lead sd-mob"><h2>' + icon('pin', 20) + 'They come to you.</h2><ol class="sd-steps"><li><b>What’s wrong</b><small>' + (svcs[0] ? 'For example: ' + esc(svcs[0].name) : 'Oil change, brakes, battery…') + '</small></li><li><b>Where</b><small>Home, work or the road</small></li><li><b>When</b><small>A time that works for you</small></li></ol>' +
          '<div class="sd-row">' + quoteBtn('Book a visit') + (openState ? '<span class="sd-fol">' + esc(openState.text) + '</span>' : '') + '</div></section>';
      } else if (design === 'family') {
        var yrs = b.since_year ? new Date().getFullYear() - b.since_year : 0;
        leadHtml = '<section class="sd-lead sd-fam"><small class="sd-kick">FAMILY OWNED' + (b.since_year ? ' · SINCE ' + b.since_year : '') + '</small>' + (b.about ? '<p class="sd-story">' + esc(b.about.length > 220 ? b.about.slice(0, 218) + '…' : b.about) + '</p>' : '') +
          '<div class="sd-tiles">' + (yrs > 0 ? '<div class="shop-card sd-tile"><span class="sd-big">' + yrs + '</span><small>years in business</small></div>' : '') + (reviews.length ? '<a class="shop-card sd-tile" href="#reviews"><span class="sd-big">' + avg.toFixed(1) + '</span><small>stars from ' + reviews.length + ' review' + (reviews.length === 1 ? '' : 's') + '</small></a>' : '') + (svcs.length ? '<a class="shop-card sd-tile" href="#svc"><span class="sd-big">' + svcs.length + '</span><small>services</small></a>' : '') + '</div>' +
          (bestReview ? '<blockquote class="sd-quote">“' + esc(bestReview.body.length > 140 ? bestReview.body.slice(0, 138) + '…' : bestReview.body) + '” <cite>' + esc(bestReview.first_name) + '</cite></blockquote>' : '') + '</section>';
      } else if (design === 'tire_wall') {
        var tw = svcs.slice(0, 3);
        leadHtml = '<section class="sd-lead sd-tw"><h2>' + esc(b.offer || 'Tires for your car, installed today.') + '</h2>' +
          (tw.length ? '<div class="sd-menu">' + tw.map(function (x) { var rg = rgOf(x); return '<a class="shop-card sd-mi" href="#svc"><b>' + esc(x.name) + '</b><span>' + (rg ? prText(rg[0], rg[1]) + ' est.' : x.price_from != null ? 'from ' + money(x.price_from) + ' est.' : 'Ask for a price') + '</span></a>'; }).join('') + '</div>' : '') +
          '<div class="sd-chips">' + ['Flat repair', 'Rotation', 'Alignment', 'Balancing'].map(function (x) { return '<a href="#svc">' + x + '</a>'; }).join('') + '</div>' +
          '<div class="sd-row">' + quoteBtn('Get tire prices', 'sd-yel') + (openState ? '<span class="sd-fol">' + esc(openState.text) + '</span>' : '') + '</div></section>';
      } else if (design === 'wash_club') {
        var wk = svcs.slice(0, 3), ww = waitOf(b);
        leadHtml = '<section class="sd-lead sd-wc">' + (ww ? '<div class="sd-wait">' + icon('bell', 18) + '<b>' + esc(ww.text) + '</b><small>' + esc(ww.ago) + '</small></div>' : '') + '<h2>' + esc(b.offer || 'Pick your wash. Drive right in.') + '</h2>' +
          (wk.length ? '<div class="sd-tiles">' + wk.map(function (x, i) { return svcTile(x, wk.length === 3 && i === 1 ? 'sd-hot' : '', true); }).join('') + '</div>' : '') +
          (LY ? '<a class="shop-card sd-club" href="#loyalty"><small>WASH CLUB</small><b>' + LY.stamps + ' washes = ' + esc(LY.reward) + '</b><span>Ask about a monthly plan.</span></a>' : talk ? '<div class="shop-card sd-club"><small>WASH CLUB</small><b>Ask about a monthly plan</b>' + quoteBtn('Ask about the club') + '</div>' : '') + '</section>';
      } else if (design === 'driveway') {
        leadHtml = '<section class="sd-lead sd-dw"><h2>' + icon('pin', 20) + esc(b.offer || 'A clean car, right in your driveway.') + '</h2>' +
          '<div class="shop-card sd-area">' + icon('pin', 16) + '<span>' + (b.city ? 'Based in <b>' + esc(b.city) + '</b>. ' : '') + 'Tell them your ZIP code to check they come to you.</span></div>' +
          (svcs.length ? '<div class="sd-menu">' + svcs.slice(0, 3).map(function (x) { var rg = rgOf(x); return '<a class="shop-card sd-mi" href="#svc"><b>' + esc(x.name) + '</b><span>' + (rg ? prText(rg[0], rg[1]) + ' est.' : x.price_from != null ? 'from ' + money(x.price_from) + ' est.' : '') + '</span></a>'; }).join('') + '</div>' : '') +
          '<div class="sd-row">' + quoteBtn('Book a time') + '<span class="sd-fol">They bring what they need.</span></div></section>';
      } else if (design === 'clear_view') {
        leadHtml = '<section class="sd-lead sd-cv"><h2>' + esc(b.offer || 'Chip or crack? They’ll tell you which.') + '</h2><div class="sd-two">' +
          '<div class="shop-card"><b>Small chip</b><small>Smaller than a coin: often a quick repair.</small></div><div class="shop-card"><b>Long crack</b><small>Usually a new windshield.</small></div></div>' +
          (talk ? '<div class="shop-card sd-est">' + icon('eye', 20) + '<div><b>Send one close photo</b><small>Put a coin next to it for size. They answer with a price here.</small></div>' + quoteBtn('Send a photo') + '</div>' : '') +
          '<div class="sd-note">Your car insurance may cover glass. Ask them to help you check.</div></section>';
      } else if (design === 'claim_ready') {
        leadHtml = '<section class="sd-lead sd-cr"><h2>' + esc(b.offer || 'After a crash, they handle the hard part.') + '</h2><ol class="sd-steps"><li><b>Send 3 photos</b><small>Close, middle and far away</small></li><li><b>Get your estimate</b><small>Right here, in writing</small></li><li><b>Your insurance claim</b><small>They work with your insurer</small></li></ol>' +
          '<div class="sd-row">' + quoteBtn('Start my estimate') + (ph.length ? '<a class="sd-fol" href="#photos">See their work ›</a>' : '') + '</div><p class="sd-fine">You choose your shop, not the insurance company.</p></section>';
      } else if (design === 'sales_service' && b.kind === 'dealer') {
        var sc = (b._cars || []), s0 = sc.filter(function (c) { return (c.photos || []).length; })[0] || sc[0], sf = s0 && fairOf(b._fair, s0);
        leadHtml = '<section class="sd-lead sd-ss"><div class="sd-ss-g"><div class="shop-card sd-ss-c"><small class="sd-kick">SALES</small><h2>' + (sc.length ? sc.length + ' car' + (sc.length === 1 ? '' : 's') + ', with the out-the-door price.' : 'Cars with the out-the-door price.') + '</h2>' +
          (s0 ? '<a class="sd-ss-car" href="#car-' + s0.id + '">' + ((s0.photos || [])[0] ? '<img src="' + photoUrl(s0.photos[0]) + '" alt="' + esc(carName(s0)) + '" loading="lazy">' : '') + '<b>' + esc(carName(s0)) + '</b><span>' + money(s0.price) + (sf ? ' · ' + tagHtml(sf) : '') + '</span></a>' : '') +
          (talk ? '<button type="button" class="sp-btn" data-chat-kind="message" data-pre="dealer" data-car="a car on your lot">Ask for my price</button>' : '') + '</div>' +
          '<div class="shop-card sd-ss-c"><small class="sd-kick">SERVICE</small><h2>Service for your car.</h2>' + (svcs.length ? '<div class="sd-chips">' + svcs.slice(0, 4).map(function (x) { return '<a href="#svc">' + esc(x.name) + '</a>'; }).join('') + '</div>' : '<p class="sd-fine">Oil, brakes, tires and recalls.</p>') +
          quoteBtn('Book service') + '</div></div></section>';
      } else if (design === 'quick_lane') {
        var qw = waitOf(b);
        leadHtml = '<section class="sd-lead sd-ql">' + (qw ? '<div class="sd-qw"><span>' + (b.wait_min > 0 ? 'Wait right now' : esc(qw.text)) + '</span>' + (b.wait_min > 0 ? '<b>' + (b.wait_min >= 60 ? '60+' : b.wait_min) + ' min</b>' : '') + '</div>' : '<div class="sd-qw"><span>' + esc(b.offer || 'No appointment needed.') + '</span></div>') +
          (svcs.length ? '<div class="sd-board"><small>MENU</small>' + svcs.slice(0, 6).map(function (x) { var rg = rgOf(x); return '<a href="#svc"><span>' + esc(x.name) + '</span><b>' + (rg && !(rg[1] === 0) ? prText(rg[0], rg[1]) : x.price_from === 0 || rg ? 'Free' : x.price_from != null ? 'from ' + money(x.price_from) : '') + '</b></a>'; }).join('') + '</div>' : '') +
          '<div class="sd-row">' + (lineOpen(b) ? '<a class="sp-btn sd-or" href="#spLine">Get in line</a>' : quoteBtn('Ask a question', 'sd-or')) + (openState ? '<span class="sd-fol">' + esc(openState.text) + '</span>' : '') + '</div></section>';
      } else if (design === 'volt') {
        leadHtml = '<section class="sd-lead sd-vt"><h2>' + esc(b.offer || 'Hybrid and electric car experts.') + '</h2><div class="shop-card sd-bat"><svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="23" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="6"/><circle cx="28" cy="28" r="23" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="116 145" transform="rotate(-90 28 28)"/></svg><div><b>Battery health check</b><small>See how much of its range your battery still has.</small></div></div>' +
          (svcs.length ? '<div class="sd-menu">' + svcs.slice(0, 3).map(function (x) { var rg = rgOf(x); return '<a class="shop-card sd-mi" href="#svc"><b>' + esc(x.name) + '</b><span>' + (rg ? prText(rg[0], rg[1]) + ' est.' : x.price_from != null ? 'from ' + money(x.price_from) + ' est.' : '') + '</span></a>'; }).join('') + '</div>' : '') +
          '<div class="sd-row">' + quoteBtn('Book a battery check', 'sd-volt') + '<span class="sd-fol">Checking a used EV before you buy? Ask them.</span></div></section>';
      } else if (/^(glass_showroom|bold_lot|clean_compare)$/.test(design) && b.kind === 'dealer') {
        // Picture 437 dealers: D1 Glass Showroom, D2 Bold Lot, D3 Clean Compare. Prices are the dealer's own; no payment numbers (ad rules).
        var dc = (b._cars || []), dn = dc.length;
        var carPic = function (c, cls) { var f2 = fairOf(b._fair, c); return (c.photos || [])[0] ? '<img class="' + cls + '" src="' + photoUrl(c.photos[0]) + '" alt="' + esc(carName(c)) + '" loading="lazy">' : f2 && f2.id && b.stock_photos !== false ? '<img class="' + cls + ' cut" src="/assets/cutouts/' + f2.id + '.webp" alt="' + esc(carName(c)) + ' (similar car)" loading="lazy">' : '<span class="' + cls + ' none">' + icon('car', 30) + '</span>'; };
        var under = function (n) { return dc.filter(function (c) { return c.price && c.price < n; }).length; };
        var askBtn = function (c, label, cls) { return talk ? '<button type="button" class="sp-btn' + (cls ? ' ' + cls : '') + '" data-chat-kind="buyer" data-car-id="' + c.id + '" data-car="' + esc(carName(c)) + '">' + label + '</button>' : ''; };
        var srch = '<div class="dg-srch" role="search"><input type="search" id="sdQ" placeholder="Make or model" aria-label="Search cars by make or model"><select id="sdMax" aria-label="Most I want to pay"><option value="1e9">Any price</option><option value="15000">Under $15K</option><option value="20000">Under $20K</option><option value="25000">Under $25K</option><option value="35000">Under $35K</option></select><a class="sp-btn" href="#cars">Search</a></div>';
        if (design === 'glass_showroom') {
          var f0 = dc.filter(function (c) { return (c.photos || []).length; })[0] || dc[0], ff = f0 && fairOf(b._fair, f0);
          leadHtml = '<section class="sd-lead dg-glass"><small class="sd-kick">' + (dn ? dn + ' CAR' + (dn === 1 ? '' : 'S') + ' · ' : '') + 'FAIR-PRICE CHECK ON EVERY CAR</small><h2>Find your next car.</h2>' + (dn ? srch : '') +
            '<div class="dg-bento">' + (f0 ? '<a class="dg-g dg-big" href="#car-' + f0.id + '">' + carPic(f0, 'dg-pic') + '<b>' + esc(carName(f0)) + '</b><span>' + money(f0.price) + (ff ? ' · ' + tagHtml(ff) : '') + '</span></a>' : '') +
              [15000, 25000].filter(function (n) { return under(n) > 0; }).map(function (n) { return '<a class="dg-g" href="#cars" data-max="' + n + '"><b>Under $' + n / 1000 + 'K</b><span>' + under(n) + ' car' + (under(n) === 1 ? '' : 's') + '</span></a>'; }).join('') +
              (talk ? '<button type="button" class="dg-g" data-chat-kind="message" data-pre="dealer" data-car="my trade-in"><b>Trade-in</b><span>Ask for a written offer</span></button>' : '') +
              '<a class="dg-g" href="#cars"><b>Out the door</b><span>Ask for tax and fees in writing</span></a></div></section>';
        } else if (design === 'bold_lot') {
          var u15 = under(15000), top3 = dc.slice().sort(function (x, y) { return (x.price || 9e9) - (y.price || 9e9); }).slice(0, 3);
          leadHtml = '<section class="sd-lead dg-bold"><h2>' + (u15 >= 3 ? 'Cars under<br>$15K.' : dn ? dn + ' cars.<br>Prices up front.' : 'Prices<br>up front.') + '</h2>' +
            '<div class="dg-tags">' + (dn ? '<a href="#cars">Search ' + dn + ' car' + (dn === 1 ? '' : 's') + ' →</a>' : '') + (talk ? '<button type="button" data-chat-kind="message" data-pre="dealer" data-car="a car on your lot">Ask for my price</button>' : '') + '</div>' +
            (top3.length ? '<div class="dg-cars">' + top3.map(function (c) { return '<a href="#car-' + c.id + '">' + carPic(c, 'dg-pic') + '<span class="dg-price">' + money(c.price) + '</span><small>' + esc([c.year, c.make, c.model].filter(Boolean).join(' ')) + (c.miles != null ? ' · ' + Math.round(c.miles / 1000) + 'K mi' : '') + '</small></a>'; }).join('') + '</div>' : '') + '</section>';
        } else {
          var cm = dc.slice(0, 6);
          leadHtml = '<section class="sd-lead dg-cmp"><div class="dg-ch"><div><h2>Shop online,<br>then come see it.</h2>' + (dn ? srch : '') + '</div>' + (cm[0] ? carPic(cm[0], 'dg-hero') : '') + '</div>' +
            (cm.length > 1 ? '<div class="dg-list">' + cm.map(function (c) { var f2 = fairOf(b._fair, c); return '<div class="dg-it">' + carPic(c, 'dg-pic') + '<b>' + esc(carName(c)) + '</b><span>' + money(c.price) + (c.miles != null ? ' · ' + Number(c.miles).toLocaleString('en-US') + ' mi' : '') + '</span>' + (f2 ? tagHtml(f2) : '') + '<label class="dg-ck"><input type="checkbox" data-cmp="' + c.id + '"> Compare</label></div>'; }).join('') + '</div>' +
              '<div class="dg-tray" id="dgTray" hidden><b id="dgN">Pick 2 or 3 cars</b><button type="button" class="sp-btn" id="dgGo">Compare →</button></div><div class="dg-table" id="dgTable" hidden></div>' : '') + '</section>';
        }
      } else if (/^(friendly_chat|calm_trust|coverage_bento)$/.test(design) && b.kind === 'insurance') {
        // Picture 437 insurance: I1 Friendly Chat, I2 Calm Trust, I3 Coverage Bento. No prices; the agent answers with a quote.
        var xi = xOf(b), cov = arr(xi.cover).length ? arr(xi.cover).slice(0, 6) : ['Car insurance', 'Rideshare drivers', 'Home & renters'];
        var agent = arr(xi.team).filter(function (t) { return t && t.n; })[0], who = agent ? String(agent.n).split(' ')[0] : null;
        var qForm = function (id) { return '<div class="di-f"><label class="bz-f"><span>Your car</span><input id="' + id + 'Car" maxlength="60" placeholder="2019 Honda Accord"></label><label class="bz-f"><span>ZIP code</span><input id="' + id + 'Zip" maxlength="5" inputmode="numeric" placeholder="30060"></label></div>'; };
        var qBtn = function (id, label, cls) { return talk ? '<button type="button" class="sp-btn' + (cls ? ' ' + cls : '') + '" data-chat-kind="quote" data-iq="' + id + '">' + label + '</button>' : '<p class="sp-own">Drivers see a “' + label + '” button here.</p>'; };
        var kick = ['LOCAL'].concat(b.since_year ? ['SINCE ' + b.since_year] : [], b.city ? [String(b.city).split(',')[0].toUpperCase()] : []).join(' · ');
        if (design === 'friendly_chat') {
          leadHtml = '<section class="sd-lead di-chat"><h2>Insurance in plain words.</h2><div class="di-bubs"><div class="di-b them"><span class="di-av" aria-hidden="true">' + esc(initials(who || b.name)) + '</span>Hi! ' + (who ? 'I’m ' + esc(who) + ' from ' + esc(b.name) + '.' : 'This is ' + esc(b.name) + '.') + ' What do you drive?</div>' +
            '<div class="di-b me"><input id="iqCar" maxlength="60" placeholder="Type your car, like 2019 Honda Accord" aria-label="Your car"></div><div class="di-b them">Great. And your ZIP code?</div><div class="di-b me"><input id="iqZip" maxlength="5" inputmode="numeric" placeholder="ZIP code" aria-label="ZIP code"></div></div>' +
            '<div class="sd-row">' + qBtn('iq', 'Send for my quote', 'di-go') + '<span class="sd-fol">A real person answers here. Your phone and email stay private.</span></div></section>';
        } else if (design === 'calm_trust') {
          leadHtml = '<section class="sd-lead di-trust"><div><small class="sd-kick">' + esc(kick) + '</small><h2>' + esc(b.offer || 'Car insurance, explained by a local agent.') + '</h2>' +
            (agent || reviews.length ? '<div class="di-agent">' + '<span class="di-av" aria-hidden="true">' + esc(initials(agent ? agent.n : b.name)) + '</span>' + '<div><b>' + esc(agent ? agent.n : b.name) + '</b><small>' + (agent && agent.r ? esc(agent.r) : 'Your agent') + (reviews.length ? ' · ★ ' + avg.toFixed(1) + ' (' + reviews.length + ')' : '') + '</small></div></div>' : '') + '</div>' +
            '<div class="shop-card di-q"><b class="di-qt">Free quote</b><div class="di-cov" role="group" aria-label="Coverage">' + cov.slice(0, 3).map(function (c, i) { return '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-cov="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' + qForm('it') + qBtn('it', 'Get my quote', 'di-go') + '<small class="di-fine">The agent answers here with prices. Carvessa never sells your information.</small></div></section>';
        } else {
          leadHtml = '<section class="sd-lead di-bento"><div class="di-gq"><h2>Get covered today.</h2>' + qForm('ib') + qBtn('ib', 'Start my quote →', 'di-go') + '</div>' +
            cov.map(function (c) { return '<a class="di-g" href="#cover"><i aria-hidden="true">' + (MXI[c] || '✓') + '</i><b>' + esc(c) + '</b></a>'; }).join('') +
            (reviews.length ? '<a class="di-g di-w" href="#reviews"><b>★ ' + avg.toFixed(1) + '</b><span>' + reviews.length + ' review' + (reviews.length === 1 ? '' : 's') + (agent ? ' · ' + esc(agent.n) : '') + '</span></a>' : '') +
            '<a class="di-g di-w" href="#ov"><b>Call · Message · Visit</b><span>' + (openState ? esc(openState.text) : esc(b.city || '')) + '</span></a></section>';
        }
      } else if (/^(calm_rates|finance_bento|dark_fintech)$/.test(design) && b.kind === 'credit_union') {
        // Picture 437 lenders: L1 Calm Rates, L2 Finance Bento, L3 Dark Fintech. Only their own saved rates, with the date; payments are estimates with every term shown.
        var xl = xOf(b), rts = arr(xl.rates).filter(function (r) { return r && r.apr; }), r1 = rts[0], asOf = xl.rates_on ? 'As of ' + xl.rates_on + ' · ' : '';
        var refi = rts.filter(function (r) { return /refi/i.test(r.label || ''); })[0];
        var calc = function (cls) { return r1 ? '<div class="dl-calc ' + (cls || '') + '" data-apr="' + esc(String(r1.apr)) + '" data-mo="' + esc(String(r1.months || 60)) + '"><b class="dl-ct">What would I pay?</b><label class="dl-amt"><span>Loan amount <output class="dlA">$20,000</output></span><input type="range" min="5000" max="60000" step="500" value="20000" aria-label="Loan amount"></label>' +
          '<div class="dl-mos" role="group" aria-label="Months">' + [36, 48, 60, 72, 84].filter(function (m) { return m <= (Number(r1.months) || 72); }).map(function (m) { return '<button type="button" data-m="' + m + '" class="' + (m === Math.min(72, Number(r1.months) || 60) ? 'on' : '') + '">' + m + ' mo</button>'; }).join('') + '</div>' +
          '<div class="dl-pay">≈ <b class="dlP"></b>/mo</div><small class="dl-terms"></small></div>' : ''; };
        var rateBtn = talk ? '<button type="button" class="sp-btn dl-go" data-chat-kind="message" data-pre="dl_rate">' + (design === 'dark_fintech' ? 'Check my rate →' : 'Ask about pre-approval') + '</button>' : '';
        var safe = '<div class="sd-safe">' + icon('shield', 16) + '<span>Never send your Social Security number or bank details in a message. ' + esc(b.name) + ' will tell you how to apply safely.</span></div>';
        var rateCards = rts.slice(0, 3).map(function (r) { return '<a class="dl-rc" href="#rates"><small>' + esc(r.label || 'Car loan') + '</small><b>' + esc(String(r.apr)) + '%</b><span>APR from' + (r.months ? ' · up to ' + esc(String(r.months)) + ' mo' : '') + '</span></a>'; }).join('');
        if (design === 'calm_rates') {
          leadHtml = '<section class="sd-lead dl-calm"><div class="dl-l"><h2>' + esc(b.offer || 'Car loans from people who live here.') + '</h2>' +
            (r1 ? '<small class="dl-lb">' + esc(r1.label || 'Car loan') + ', from</small><div class="dl-rate">' + esc(String(r1.apr)) + '%<span> APR</span></div><small class="dl-asof">' + esc(asOf) + 'depends on credit</small>' : '<p>Ask for today’s rates. They answer here.</p>') + '<div class="sd-row">' + rateBtn + '</div></div>' + calc() + '</section>' + '<div class="sd-lead">' + safe + '</div>';
        } else if (design === 'finance_bento') {
          leadHtml = '<section class="sd-lead dl-bento"><div class="dl-hero"><h2>' + (refi ? 'Lower your car payment.' : esc(b.offer || 'Car loans, made clear.')) + '</h2><span>' + (refi ? 'Refinance from ' + esc(String(refi.apr)) + '% APR' : r1 ? esc(r1.label || 'Car loan') + ' from ' + esc(String(r1.apr)) + '% APR' : 'Ask for today’s rates') + '</span>' + rateBtn + '</div>' + rateCards + calc('dl-tile') +
            '<div class="dl-rc dl-steps"><small>3 steps</small><b>Rate · shop · drive</b><span>Know your rate before you shop</span></div>' +
            (arr(xl.join).length ? '<div class="dl-rc dl-wide"><small>Who can join</small><span>' + xl.join.slice(0, 3).map(esc).join(' · ') + '</span></div>' : '') + '</section><div class="sd-lead">' + (xl.rates_on ? '<p class="shop-note sd-fine">Rates as of ' + esc(xl.rates_on) + ', set by ' + esc(b.name) + ', and depend on credit.</p>' : '') + safe + '</div>';
        } else {
          leadHtml = '<section class="sd-lead dl-dark"><h2>Car loans,<br><span>made simple.</span></h2><div class="sd-row">' + rateBtn + '</div>' + (rateCards ? '<div class="dl-cards">' + rateCards + '</div><p class="dl-asof">' + esc(asOf) + 'rates depend on credit</p>' : '') + calc('dl-tile') + safe + '</section>';
        }
      }
      if (/^(friendly_chat|calm_trust|coverage_bento)$/.test(design) && b.kind === 'insurance') kindHtml = '';
      var tabsList = [(b.photos || []).length ? ['photos', 'Photos'] : null].concat(mh.tabs.filter(function (t) { return t[0] !== 'faq'; }), [deals.length ? ['deals', 'Deals · ' + deals.length] : null, svcs.length ? ['svc', 'Services'] : null, ['reviews', 'Reviews']], mh.tabs.filter(function (t) { return t[0] === 'faq'; }), [['ov', 'Hours & contact']]).filter(Boolean);
      var mainBtn = talk ? (QUOTE_KINDS[b.kind] ? '<button type="button" class="sp-btn" data-chat-kind="quote">' + icon('msg', 16) + 'Get a quote</button>' : '<button type="button" class="sp-btn" data-chat-kind="message">' + icon('msg', 16) + msgWord + '</button>') : '';
      var PARTS = { yes: 'We install parts you bring', no: 'We use our own parts', ask: 'Bringing your own parts? Ask us' };
      var hoursCard = b.hours ? '<div class="shop-card sp-hours" id="hours"><h2>Hours' + (openState ? ' <span class="' + (openState.open ? 'open' : 'closed') + '">' + esc(openState.text) + '</span>' : '') + '</h2>' + (waitOf(b) ? '<div class="sp-wait ' + waitOf(b).cls + '"><b>' + esc(waitOf(b).text) + '</b><small>' + esc(waitOf(b).ago) + '</small></div>' + (lineOpen(b) ? '<div class="sp-line" id="spLine"></div>' : '') : '') + (closedSoon(b).length ? '<div class="sp-closed"><b>Closed days coming up</b>' + closedSoon(b).map(function (x) { return '<span>' + esc(x.d === today() ? 'Today' : shortDay(x.d)) + (x.n ? ' · ' + esc(x.n) : '') + '</span>'; }).join('') + '</div>' : '') + b.hours.split(/\s*·\s*|\s*;\s*|\n/).filter(Boolean).map(function (h) { return '<div class="sp-hr">' + esc(h) + '</div>'; }).join('') + '<div class="shop-note">Hours set by the business. Holidays can change them.</div></div>' : '';
      var contactCard = '<div class="shop-card"><h2>Find us</h2><div class="shop-kv">' + (b.address ? '<span>Address</span><div>' + esc(b.address) + (b.city ? ', ' + esc(b.city) : '') + '</div>' : b.city ? '<span>Area</span><div>' + esc(b.city) + '</div>' : '') + (b.phone ? '<span>Phone</span><div><a href="tel:' + esc(tel) + '" data-c="call">' + esc(b.phone) + '</a></div>' : '') + (web ? '<span>Website</span><div><a href="' + esc(web) + '" target="_blank" rel="noopener nofollow" data-c="website">' + esc(b.website.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a></div>' : '') + '</div>' +
        socialRow(b.social) + '<a class="sp-btn soft sp-wide" style="margin-top:10px" href="' + maps + '" target="_blank" rel="noopener" data-c="directions">' + icon('pin', 16) + 'Directions</a></div>';
      // Mobile businesses (picture 481 A): "Where we go" instead of an address and directions.
      if (MOBILE[b.kind]) {
        var ar = xOf(b).area || {}, mi = Number(ar.miles) || 15, base = ar.base || b.city || '';
        contactCard = '<div class="shop-card sp-area" id="where"><h2>Where we go</h2><p>' + (base ? 'Up to ' + mi + ' miles from ' + esc(base) : 'Up to ' + mi + ' miles') + '</p><div class="sp-ring" aria-hidden="true"><i></i><b></b></div>' +
          (arr(ar.towns).length ? '<div class="mx-chips">' + ar.towns.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="shop-kv" style="margin-top:10px">' + (b.phone ? '<span>Phone</span><div><a href="tel:' + esc(tel) + '" data-c="call">' + esc(b.phone) + '</a></div>' : '') + (web ? '<span>Website</span><div><a href="' + esc(web) + '" target="_blank" rel="noopener nofollow" data-c="website">' + esc(b.website.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a></div>' : '') + '</div>' + socialRow(b.social) +
          '<div class="shop-note">They come to you. Tell them where your car is parked.</div></div>';
      }
      // "Our locations" (picture 427 A): this one first, then the others, each with open now, call, directions and its page.
      var locsCard = LOCS.length ? '<div class="shop-card sp-locs" id="locations"><h2>' + icon('pin', 18) + ' Our ' + LOCS.length + ' locations</h2>' +
        LOCS.slice().sort(function (x, y) { return (y.id === b.id) - (x.id === b.id); }).map(function (x) {
          var os = openOf(x), xt = String(x.phone || '').replace(/[^\d+]/g, ''), here = x.id === b.id;
          var dir = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent([x.address, x.city].filter(Boolean).join(', '));
          return '<div class="lc-row' + (here ? ' here' : '') + '"><div><b>' + esc(locLabel(x)) + (here ? ' <em>You’re here</em>' : '') + '</b><small>' + esc([x.address, x.city].filter(Boolean).join(', ')) + '</small>' + (os ? '<small class="' + (os.open ? 'open' : 'closed') + '">' + esc(os.text) + '</small>' : '') + '</div>' +
            '<div class="lc-acts">' + (xt ? '<a class="sp-btn soft" href="tel:' + esc(xt) + '"' + (here ? ' data-c="call"' : '') + ' aria-label="Call ' + esc(locLabel(x)) + '">' + icon('phone', 15) + 'Call</a>' : '') + '<a class="sp-btn soft" href="' + dir + '" target="_blank" rel="noopener" aria-label="Directions to ' + esc(locLabel(x)) + '">' + icon('pin', 15) + 'Directions</a>' + (here ? '' : '<a class="sp-btn" href="/shops/?b=' + encodeURIComponent(x.slug) + '" aria-label="Open the ' + esc(locLabel(x)) + ' page">Open</a>') + '</div></div>';
        }).join('') + '<div class="shop-note">Same services and prices at every location unless the shop says so.</div></div>' : '';
      // Picture 513 A + C (Dec 27, 2026): drivers who scanned the shop's counter card or tapped the link in its text message
      // see a 'free car check' banner that opens Carvessa (the web app until the store app is out).
      var fromCard = /^(card|text)$/.test((q.get('src') || '').toLowerCase()) && !isOwner;
      var cardBan = fromCard ? '<div class="cc-ban"><div class="s2-in"><div><b>' + esc(b.name) + ' recommends a free car check</b><span lang="es">Revise su carro gratis · en español</span><small>Open recalls on your car, what a warning light means, and when your next oil change is due.</small></div><a class="sp-btn" href="/try/?ref=' + encodeURIComponent(b.slug) + '">Check my car free →</a></div></div>' : '';
      root.innerHTML =
        cardBan + '<header class="s2-top"><div class="s2-in"><a class="s2-brand" href="#top">' + logoHtml(b, 's2-lo') + '<b>' + esc(b.name) + '</b></a>' +
          '<nav class="s2-menu" aria-label="Sections">' + tabsList.map(function (t) { return '<a href="#' + t[0] + '">' + t[1].replace(/ · \d+$/, '') + '</a>'; }).join('') + '</nav>' +
          '<div class="s2-cta">' + (tel ? '<a class="sp-btn soft s2-call" href="tel:' + esc(tel) + '" data-c="call" aria-label="Call ' + esc(b.phone) + '">' + icon('phone', 16) + '<span>' + esc(b.phone) + '</span></a>' : '') + mainBtn + (isOwner ? '<a class="sp-btn" href="/business/edit/">' + icon('wrench', 16) + 'Edit</a>' : '') + '</div></div></header>' +
        '<section class="s2-hero" id="top" style="background:linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.25) 70%),' + hv.css.replace(/"/g, "'") + '"><div class="s2-in"><div class="s2-hid">' +
          logoHtml(b, 's2-hlo') + '<h1>' + esc(b.name) + '</h1>' +
          '<p class="s2-line">' + esc(kindName(b.kind, b)) + (b.city ? ' · ' + esc(b.city) : '') + '</p>' + badgesHtml(b, svcs) +
          '<div class="s2-chips">' + (waitOf(b) ? '<a href="#ov" class="wt ' + waitOf(b).cls + '">' + esc(waitOf(b).text) + '</a>' : '') + (openState ? '<a href="#ov" class="' + (openState.open ? 'open' : 'closed') + '">' + esc(openState.text) + '</a>' : '') + (reviews.length ? '<a href="#reviews">★ ' + avg.toFixed(1) + ' (' + reviews.length + ')</a>' : '') + (live && !window.CV_NAMED_SAMPLE ? '<span class="v">' + icon('check', 13) + 'Verified by Carvessa</span>' : '') + mh.chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
          '<div class="s2-acts">' + mainBtn + (tel ? '<a class="sp-btn s2-glass" href="tel:' + esc(tel) + '" data-c="call">' + icon('phone', 16) + (b.kind === 'tow' ? 'Call now' : 'Call') + '</a>' : '') + (MOBILE[b.kind] ? '' : '<a class="sp-btn s2-glass" href="' + maps + '" target="_blank" rel="noopener" data-c="directions">' + icon('pin', 16) + 'Directions</a>') + (talk ? followBtn() : '') + '<button type="button" class="sp-btn s2-glass" id="spShare" aria-label="Share this page">' + icon('share', 16) + '<span class="s2-sh">Share</span></button></div>' +
        '</div></div>' + (hv.credit ? '<a class="shop-credit" href="' + esc(hv.credit[1]) + '" target="_blank" rel="noopener nofollow">Photo: ' + esc(hv.credit[0]) + (hv.credit[0] === 'Pexels' ? '' : ' · CC BY') + '</a>' : '') + '</section>' +
        '<div class="s2-in s2-body">' +
          (!live ? '<div class="shop-pre">Preview: only you can see this page. It goes live after we confirm you’re the owner (we’ll email you).</div>' : '') +
          (isOwner ? '<p class="sp-own">This is your page. Drivers also see Follow, Message and Get a quote. Add photos, posts and prices in <a href="/business/edit/?tab=page">Business HQ</a>.</p>' : '') +
          (live ? '<p class="sp-fol" id="spFol">' + folLine(nFol, myFollow) + '</p>' : '') +
          leadHtml + '<div id="fwBox"></div>' + kindHtml + '<div id="chBox"></div>' +
          '<nav class="sp-tabs" aria-label="Sections">' + tabsList.map(function (t, i) { return '<a href="#' + t[0] + '" class="' + (i === 0 ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</nav>' +
          '<div class="s2-grid"><div class="s2-main">' +
            ((b.photos || []).length ? '<section id="photos" class="s2-o1"><div class="shop-card"><h2>Photos <span class="rv-sum">' + b.photos.length + '</span></h2><div class="s2-gal' + (b.photos.length === 1 ? ' one' : '') + '">' + b.photos.slice(0, 24).map(function (p, i) { return '<a href="' + photoUrl(p) + '" target="_blank" rel="noopener"' + (i >= 5 ? ' class="more"' : '') + '><img src="' + photoUrl(p) + '" alt="' + esc(b.name) + ' photo ' + (i + 1) + '" loading="lazy"></a>'; }).join('') + '</div>' + (b.photos.length > 5 ? '<button type="button" class="bz-btn soft bz-small" id="s2All" style="margin-top:10px">See all ' + b.photos.length + ' photos</button>' : '') + '</div></section>' : '') +
            mh.main + (b.offer || deals[0] ? '<div class="s2-o2">' + (b.offer ? '<div class="sp-offer"><small>OFFER</small><b>' + esc(b.offer) + '</b><span>Show this page at the counter</span></div>' : '') + '</div>' : '') +
            (deals.length ? '<section id="deals" class="s2-o2"><h2 class="sp-h">Deals</h2>' + deals.map(dealHtml).join('') + '<p class="shop-note">Deals are set by the business. Ask for a written quote.</p></section>' : '') +
            (news.length ? '<section class="s2-o3"><h2 class="sp-h">News</h2>' + news.map(function (p) { return '<div class="shop-card shop-post"><span class="hq-tag">' + (p.template && TPL[p.template] && TPL[p.template].news ? TPL[p.template].name : KP[p.kind] || 'News') + '</span><h2>' + esc(p.title) + '</h2>' + (p.body ? esc(p.body) : '') + ((p.photos || []).length ? '<div class="dl-ph post n' + Math.min(p.photos.length, 4) + '">' + p.photos.slice(0, 4).map(function (ph, i) { return '<img src="' + photoUrl(ph) + '" alt="" loading="lazy">' + (p.template === 'before_after' && p.photos.length === 2 ? '<em class="dl-ba' + i + '">' + (i ? 'After' : 'Before') + '</em>' : ''); }).join('') + '</div>' : '') + (p.until ? '<div class="shop-note">Until ' + shortDay(p.until) + '</div>' : '') + '</div>'; }).join('') + '</section>' : '') +
            '<section id="reviews" class="s2-o6"><div class="shop-card"><h2>Reviews' + (reviews.length ? ' <span class="rv-sum">' + avg.toFixed(1) + ' · ' + reviews.length + '</span>' : '') + '</h2>' + (reviews.length ? '<div class="sp-bars">' + bars + '</div>' : '') + '<p class="rv-fine">From Carvessa members. Only first names show. <a href="/business/review-rules/" target="_blank">Review Rules</a></p>' +
              (talk ? '<div class="bz-row" style="margin:6px 0 10px"><button type="button" class="bz-btn bz-small" id="rvWrite">Write a review</button></div><div id="rvBox"></div>' : '') +
              (reviews.length ? reviews.slice(0, 20).map(function (x) {
                return '<div class="rv-item" data-id="' + x.id + '"><div class="rv-top">' + starRow(x.stars) + '<b>' + esc(x.first_name) + '</b><small>' + ago(x.created_at) + '</small></div>' + (x.body ? '<p>' + esc(x.body) + '</p>' : '') +
                  ((x.photos || []).length ? '<div class="rv-pics">' + x.photos.map(function (p) { return '<img src="' + photoUrl(p) + '" alt="Photo from ' + esc(x.first_name) + '" loading="lazy">'; }).join('') + '</div>' : '') +
                  (x.reply ? '<div class="rv-reply"><b>Reply from ' + esc(b.name) + '</b>' + esc(x.reply) + '</div>' : '') +
                  '<button type="button" class="rv-flag" data-flag="' + x.id + '">Report</button><div class="rv-rep-box"></div></div>';
              }).join('') : '<p>' + (live ? 'No reviews yet. Been here? Be the first.' : 'Reviews start when the page is live.') + '</p>') + '</div></section>' + mh.end +
          '</div><aside class="s2-side">' +
            (svcs.length || b.customer_parts ? '<section id="svc" class="s2-o4"><div class="shop-card"><h2>' + info.svc + '</h2>' + svcs.map(function (x, i) { var pr = PRM[x.name.toLowerCase()], sp = pr && prSpan(pr); return sp ? '<button type="button" class="shop-svc pr-row" data-pr="' + i + '"><span>' + esc(x.name) + '</span><b>' + prText(sp[0], sp[1]) + ' <small>est.</small> ›</b></button>' : '<div class="shop-svc"><span>' + esc(x.name) + '</span><b>' + (x.price_from != null ? 'from ' + money(x.price_from) : 'Ask') + '</b></div>'; }).join('') + (b.customer_parts ? '<div class="shop-svc"><span>Customer parts</span><b>' + PARTS[b.customer_parts] + '</b></div>' : '') + '<div class="shop-note">' + (b.kind === 'credit_union' ? 'Set by the credit union. Not an offer from Carvessa.' : 'Prices set by the business. Ask for a written quote.') + '</div></div></section>' : '') +
            '<section id="ov" class="s2-o7">' + hoursCard + contactCard + locsCard + (b.about ? '<div class="shop-card"><h2>About</h2>' + esc(b.about) + '</div>' : '') + '</section>' + mh.side +
            '<div class="s2-o5">' + lyHtml() + '</div>' +
            (info.tip ? '<div class="shop-card shop-tip s2-o8"><h2>' + info.tip[0] + '</h2>' + info.tip[1] + '</div>' : '') +
          '</aside></div></div>' +
        '<footer class="s2-foot"><span>© ' + new Date().getFullYear() + ' ' + esc(b.name) + '</span><span><a href="/" class="s2-by">Page on <span class="fy-logo">CAR<i>V</i>essa</span></a> · <a href="/business/terms/">Terms</a> · <a href="/privacy/">Privacy</a> · <button type="button" class="linkish" id="s2Rep">Report this page</button></span>' +
          '<small>Carvessa doesn’t rank businesses by who pays. Reviews are never removed for being negative or because a business pays. <a href="/business/edit/">Is this your business?</a></small></footer>' +
        '<div class="sp-bar">' + (live ? '<button type="button" class="sp-b pr" data-chat-kind="' + (QUOTE_KINDS[b.kind] ? 'quote' : 'message') + '">' + icon('msg', 18) + (QUOTE_KINDS[b.kind] ? 'Quote' : 'Message') + '</button>' : '') + (tel ? '<a class="sp-b" href="tel:' + esc(tel) + '" data-c="call">' + icon('phone', 18) + (b.kind === 'tow' ? 'Call now' : 'Call') + '</a>' : '') + (MOBILE[b.kind] ? '' : '<a class="sp-b" href="' + maps + '" target="_blank" rel="noopener" data-c="directions">' + icon('pin', 18) + 'Go</a>') + '</div>';
      wireMore(root);
      if (root.querySelector('#s2All')) root.querySelector('#s2All').onclick = function () { root.querySelector('.s2-gal').classList.add('all'); this.remove(); };
      root.querySelector('#s2Rep').onclick = async function () {
        var why = prompt('What’s wrong with this page? (fake business, wrong information, scam, something else)'); if (!why) return;
        await sb.from('feedback').insert({ mood: 'confused', message: ('[Page report] business=' + b.slug + ' | ' + why).slice(0, 1000), screen: 'shops' });
        this.textContent = 'Thanks, we’ll look at it';
      };
      root.classList.add('sp-has-bar', 'sp-t-' + theme, 'sd-' + design);
      // Before & After: drag to compare.
      var baR = root.querySelector('.sd-ba input'); if (baR) baR.oninput = function () { this.parentNode.style.setProperty('--x', this.value + '%'); };
      // Picture 437 designs: lender calculator, insurance coverage chips, dealer compare tray.
      [].forEach.call(root.querySelectorAll('.dl-calc'), function (c) {
        var apr = Number(c.getAttribute('data-apr')) || 0, rg = c.querySelector('input[type=range]'), run = function () {
          var on = c.querySelector('.dl-mos .on'), n = on ? Number(on.getAttribute('data-m')) : Number(c.getAttribute('data-mo')) || 60, P = Number(rg.value), r = apr / 1200, pay = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
          c.querySelector('.dlA').textContent = money(P); c.querySelector('.dlP').textContent = money(Math.round(pay));
          c.querySelector('.dl-terms').textContent = 'Estimate at ' + apr + '% APR for ' + n + ' months on ' + money(P) + ', no money down. Not an offer; your rate depends on credit.';
        };
        rg.oninput = run; c.querySelector('.dl-mos').onclick = function (e) { var t3 = e.target.closest('[data-m]'); if (!t3) return; [].forEach.call(this.children, function (z) { z.classList.toggle('on', z === t3); }); run(); }; run();
      });
      [].forEach.call(root.querySelectorAll('.di-cov'), function (g) { g.onclick = function (e) { var t3 = e.target.closest('[data-cov]'); if (!t3) return; [].forEach.call(g.children, function (z) { z.classList.toggle('on', z === t3); }); }; });
      if (root.querySelector('#dgTray')) {
        var tray = root.querySelector('#dgTray'), picked = function () { return [].map.call(root.querySelectorAll('[data-cmp]:checked'), function (x) { return x.getAttribute('data-cmp'); }); };
        root.addEventListener('change', function (e) {
          if (!e.target.hasAttribute('data-cmp')) return; var ids = picked();
          if (ids.length > 3) { e.target.checked = false; ids = picked(); }
          tray.hidden = !ids.length; root.querySelector('#dgN').textContent = ids.length < 2 ? 'Pick ' + (2 - ids.length) + ' more to compare' : 'Compare ' + ids.length + ' cars'; root.querySelector('#dgGo').disabled = ids.length < 2;
        });
        root.querySelector('#dgGo').onclick = function () {
          var cs = picked().map(function (id) { return (b._cars || []).filter(function (c) { return c.id === id; })[0]; }).filter(Boolean), tb = root.querySelector('#dgTable');
          var rowT = function (lab, f) { return '<tr><th scope="row">' + lab + '</th>' + cs.map(function (c) { return '<td>' + f(c) + '</td>'; }).join('') + '</tr>'; };
          tb.innerHTML = '<table><thead><tr><td></td>' + cs.map(function (c) { return '<th scope="col">' + esc(carName(c)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            rowT('Price', function (c) { return money(c.price); }) + rowT('Miles', function (c) { return c.miles != null ? Number(c.miles).toLocaleString('en-US') : '—'; }) + rowT('Color', function (c) { return esc(c.color || '—'); }) +
            rowT('Carvessa check', function (c) { return tagHtml(fairOf(b._fair, c)); }) + (b.state === 'GA' ? rowT('Out the door ≈', function (c) { return c.price ? money(Math.round(c.price * 1.07 + 899)) : '—'; }) : '') + '</tbody></table>' +
            '<p class="shop-note">' + (b.state === 'GA' ? 'Out the door is an estimate: 7% Georgia TAVT + about $899 fees. ' : '') + 'Prices are set by the dealer. Ask for the out-the-door price in writing.</p>';
          tb.hidden = false; tb.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      }
      // Lot: search and price filter for the cars.
      if (root.querySelector('#sdQ')) {
        var lotF = function () {
          var qv = root.querySelector('#sdQ').value.trim().toLowerCase(), pr = root.querySelector('#sdMax') ? [0, Number(root.querySelector('#sdMax').value)] : (root.querySelector('#sdP .on') || {}).getAttribute ? root.querySelector('#sdP .on').getAttribute('data-p').split('-').map(Number) : [0, 1e9];
          (b._cars || []).forEach(function (c) { var el2 = root.querySelector('#car-' + c.id); if (!el2) return; var txt = (carName(c) + ' ' + (c.color || '') + ' ' + c.price).toLowerCase(); el2.hidden = !((!qv || txt.indexOf(qv) >= 0) && c.price >= pr[0] && c.price < pr[1]); });
        };
        root.querySelector('#sdQ').oninput = lotF;
        if (root.querySelector('#sdMax')) root.querySelector('#sdMax').onchange = lotF;
        [].forEach.call(root.querySelectorAll('[data-max]'), function (a) { a.addEventListener('click', function () { root.querySelector('#sdMax').value = a.getAttribute('data-max'); lotF(); }); });
        if (root.querySelector('#sdP')) root.querySelector('#sdP').onclick = function (e) { var t2 = e.target.closest('[data-p]'); if (!t2) return; [].forEach.call(this.children, function (z) { z.classList.toggle('on', z === t2); }); lotF(); };
      }
      root.style.setProperty('--brand', br); root.style.setProperty('--brandInk', onColor(br)); root.style.setProperty('--brandText', brText);
      root.addEventListener('click', function (e) { var a = e.target.closest('[data-c]'); if (a) count(a.getAttribute('data-c')); });
      // Tabs follow the scroll.
      var tabs = root.querySelector('.sp-tabs');
      var secs = tabsList.map(function (t) { return root.querySelector('#' + t[0]); });
      window.addEventListener('scroll', function () { var y = tabs.getBoundingClientRect().bottom + 10, on = 0; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) on = i; }); [].forEach.call(tabs.children, function (a, i) { a.classList.toggle('on', i === on); }); }, { passive: true });
      [].forEach.call(root.querySelectorAll('.bdg'), function (bt) { bt.onclick = function () { var w = bt.parentNode.nextElementSibling; if (!w) return; var same = !w.hidden && w.textContent === bt.getAttribute('data-why'); w.textContent = bt.getAttribute('data-why'); w.hidden = same; }; });
      root.querySelector('#spShare').onclick = async function () {
        var url = shortUrl(b.slug);
        if (navigator.share) { try { await navigator.share({ title: b.name, url: url }); } catch (err) { /* closed */ } return; }
        try { await navigator.clipboard.writeText(url); this.querySelector('.s2-sh').textContent = 'Link copied'; } catch (err) { prompt('Copy this link:', url); }
      };
      // Write / edit a review, report one, follow, message, get a code: members only (free account).
      function signedIn(host, then, why) {
        sb.auth.getSession().then(function (r) {
          var u = r.data.session && r.data.session.user; if (u) { then(u); return; }
          host.innerHTML = '<div class="rv-form"><h3>Log in or create a free account</h3><p class="rv-fine">' + (why || 'Reviews come only from Carvessa members, one per person per business.') + '</p><div class="rv-acct"></div></div>';
          host.scrollIntoView({ behavior: 'smooth', block: 'center' });
          account(function (u2) { host.innerHTML = ''; then(u2); }, host.querySelector('.rv-acct'));
        });
      }
      function drawFollow() {
        var bt = root.querySelector('[data-follow]'); if (bt) bt.outerHTML = followBtn();
        var fl = root.querySelector('#spFol'); if (fl) fl.textContent = folLine(nFol, myFollow);
      }
      root.addEventListener('click', function (e) {
        if (!e.target.closest('[data-follow]')) return;
        var host = root.querySelector('#fwBox');
        signedIn(host, async function (u) {
          if (u.id === b.owner) { host.innerHTML = '<div class="bz-msg bad">You can’t follow your own business.</div>'; return; }
          if (!myFollow) {
            myFollow = (await sb.from('business_follows').select('*').eq('business_id', G).eq('user_id', u.id).maybeSingle()).data;
            if (!myFollow) {
              var x = await sb.from('business_follows').insert({ business_id: G }).select('*').single();
              if (x.error) { host.innerHTML = '<div class="bz-msg bad">' + (/live/.test(x.error.message) ? 'You can follow this page once it’s live.' : /a lot of shops/.test(x.error.message) ? 'You follow a lot of shops already. Unfollow one first.' : 'That didn’t work. Please try again.') + '</div>'; return; }
              myFollow = x.data; nFol++;
            }
            drawFollow();
          }
          if (host.innerHTML && host.querySelector('.fw-sheet')) { host.innerHTML = ''; return; }
          followSheet(host, Object.assign({}, b, { id: G }), myFollow, function (f) { if (!f) { myFollow = null; nFol = Math.max(0, nFol - 1); } drawFollow(); });
          host.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 'Follow ' + b.name + ' with a free account to get their deals first. You choose what you get.');
      });
      root.addEventListener('click', function (e) {
        var c = e.target.closest('[data-code]'), sh = e.target.closest('[data-dshare]');
        if (sh) {
          var p0 = deals.filter(function (x) { return x.id === sh.getAttribute('data-dshare'); })[0], url = dealUrl(p0, b);
          if (navigator.share) navigator.share({ title: b.name, text: p0.title, url: url }).catch(function () {});
          else navigator.clipboard.writeText(url).then(function () { sh.lastChild.textContent = 'Link copied'; }, function () { prompt('Copy this link:', url); });
          return;
        }
        if (!c) return;
        var id = c.getAttribute('data-code'), host = c.closest('.sp-deal').querySelector('.sp-code'), p = deals.filter(function (x) { return x.id === id; })[0];
        signedIn(host, async function () {
          var x = await sb.from('deal_codes').insert({ post_id: id }).select('code, used_at').single();
          if (x.error && x.error.code === '23505') x = await sb.from('deal_codes').select('code, used_at').eq('post_id', id).single();
          if (x.error || !x.data) { host.innerHTML = '<div class="bz-msg bad">' + (x.error && /own deal/.test(x.error.message) ? 'You can’t use your own deal.' : x.error && /Too many/.test(x.error.message) ? 'Too many codes today. Please try again tomorrow.' : 'That didn’t work. Please try again.') + '</div>'; return; }
          host.innerHTML = '<div class="sp-cp"><small>SHOW THIS AT THE COUNTER</small><b>' + esc(p.title) + '</b><span>' + esc(b.name) + ' · ' + endText(p) + '</span><div class="code">' + esc(x.data.code) + '</div><small>' + (x.data.used_at ? 'Already used on ' + new Date(x.data.used_at).toLocaleDateString('en-US') + '.' : 'Your code. The shop marks it used. Find it here any time.') + '</small></div>';
        }, 'Get your counter code with a free Carvessa account. The shop never sees your name, email or phone.');
      });
      root.addEventListener('click', function (e) {
        var kEl = e.target.closest('[data-chat-kind]'); if (!kEl) return; var k = kEl.getAttribute('data-chat-kind'), preKey = kEl.getAttribute('data-pre');
        var car0 = root.querySelector('#kCar') ? root.querySelector('#kCar').value.trim() : '', size0 = root.querySelector('#kSize') ? root.querySelector('#kSize').value.trim() : '';
        var PRE = { tires: { car: car0, body: 'Price for 4 tires' + (size0 ? ', size ' + size0 : '') + ', installed and balanced, please.' }, dealer: { body: 'Hi! What’s the out-the-door price (with tax and fees, in writing) for ' }, credit_union: { body: 'Hi! I’d like a free car loan check-up. My current payment is about $' }, body: { body: 'Estimate please. I added photos: close, middle and far away.' }, insurance: { body: 'Hi! Could I get a quote for this car? ' }, dl_rate: { body: 'Hi! What rate could I get on a car loan? I’m looking at a car around $' }, detail: { body: 'Hi! I’d like to book a detail for my ' } };
        var pre = preKey ? PRE[preKey] : null, carName = kEl.getAttribute('data-car');
        if (pre && carName) pre = { body: pre.body + carName + '?' };
        if (kEl.hasAttribute('data-svc-ask')) pre = { car: kEl.getAttribute('data-car') || '', body: 'How much for ' + kEl.getAttribute('data-svc-ask').toLowerCase() + '? ' };
        if (kEl.hasAttribute('data-iq')) { var iq = kEl.getAttribute('data-iq'), iqv = function (sfx) { var f3 = root.querySelector('#' + iq + sfx); return f3 ? f3.value.trim() : ''; }, cv = root.querySelector('.di-cov .on'); pre = { car: iqv('Car'), body: 'Hi! Could I get a quote for ' + (cv ? cv.getAttribute('data-cov').toLowerCase() : 'car insurance') + (iqv('Car') ? ' on my ' + iqv('Car') : '') + '?' + (iqv('Zip') ? ' My ZIP code is ' + iqv('Zip') + '.' : '') }; }
        if (k === 'buyer') pre = { carId: kEl.getAttribute('data-car-id'), car: kEl.getAttribute('data-car'), body: 'Hi! What’s the out-the-door price (with tax and fees, in writing) for the ' + kEl.getAttribute('data-car') + '?' };
        var box = chatDock(b);
        signedIn(box, async function (u) {
          if (u.id === b.owner) { box.innerHTML = '<div class="bz-msg bad">You can’t message your own business.</div>'; return; }
          var open = (await sb.from('biz_chats').select('*').eq('business_id', b.id).eq('driver', u.id).neq('status', 'blocked').order('last_at', { ascending: false }).limit(1)).data;
          var show = function (c) { chatThread(box, c, false, b.name); var a = document.createElement('p'); a.className = 'rv-fine'; a.innerHTML = '<a href="/messages/">See all my messages ›</a>'; box.appendChild(a); };
          if (open && open.length && k === 'message' && !pre) show(open[0]); else startChat(box, b, k, show, pre);

        }, 'Message ' + b.name + ' with a free account. Only your first name shows; your phone and email stay private.');
      });
      // Instant price range (picture 431 A): tap a service with a range → the shop's own estimate for your car's size.
      root.addEventListener('click', function (e) {
        var pb = e.target.closest('[data-pr]'); if (!pb) return;
        var x = svcs[+pb.getAttribute('data-pr')], pr = x && PRM[x.name.toLowerCase()]; if (!pr) return;
        var uu = me && me.data && me.data.session && me.data.session.user, md = (uu && uu.user_metadata) || {}, cars = md.my_cars || (md.my_car ? [md.my_car] : []), car = cars[0] || null;
        var carTxt = car ? [car.year, car.make, car.model].filter(Boolean).join(' ') : '';
        var have = PR_SIZES.filter(function (z) { return pr[z[0] + '_lo'] != null; }), guess = sizeOf(car);
        var pick = have.filter(function (z) { return z[0] === guess; }).length ? guess : have[0][0];
        var sh = bkSheet(), host = sh.el;
        var draw = function () {
          var lo = pr[pick + '_lo'], hi = pr[pick + '_hi'], nm = PR_SIZES.filter(function (z) { return z[0] === pick; })[0][1];
          host.innerHTML = '<p class="bk-k">PRICE ESTIMATE</p><h2 class="bk-h">' + esc(x.name) + '</h2>' +
            '<p class="bk-sub">' + (car && pick === guess ? 'For your ' + esc(carTxt) + ' · size: ' + esc(nm) : 'Size: ' + esc(nm)) + '</p>' +
            (have.length > 1 ? '<div class="bz-chips pr-sz" role="group" aria-label="Car size">' + have.map(function (z) { return '<button type="button" data-sz="' + z[0] + '" class="' + (z[0] === pick ? 'on' : '') + '" aria-pressed="' + (z[0] === pick) + '">' + esc(z[1]) + '</button>'; }).join('') + '</div>' : '') +
            '<div class="pr-big">' + prText(+lo, +hi) + '</div><span class="pr-tag">Estimate from this shop</span>' +
            '<div class="pr-why">' + (pr.extra ? esc(pr.extra) + '. ' : '') + 'Final price at the shop after they look at your car.</div>' +
            '<div class="bz-row pr-acts">' + (root.querySelector('[data-book]') ? '<button type="button" class="bz-btn" data-pra="book">Book a time</button>' : '') + (talk ? '<button type="button" class="bz-btn soft" data-pra="ask">Get my exact price</button>' : '') + '</div>' +
            '<p class="rv-fine">Prices come from ' + esc(b.name) + ', not Carvessa. No payment on Carvessa.</p>';
        };
        draw();
        host.onclick = function (ev) {
          var z = ev.target.closest('[data-sz]'); if (z) { pick = z.getAttribute('data-sz'); draw(); return; }
          var a = ev.target.closest('[data-pra]'); if (!a) return; var act = a.getAttribute('data-pra');
          sh.close();
          var t = document.createElement('button'); t.type = 'button'; t.hidden = true;
          if (act === 'book') t.setAttribute('data-book', '1'); else { t.setAttribute('data-chat-kind', 'quote'); t.setAttribute('data-svc-ask', x.name); t.setAttribute('data-car', carTxt); }
          root.appendChild(t); t.click(); t.remove();
        };
      });
      // Get in line (picture 430 idea 1, FREE): hold a spot for a walk-in while the shop shows a fresh wait.
      var lineBox = root.querySelector('#spLine');
      if (lineBox) (async function () {
        var drawLine = async function () {
          var n = (await sb.rpc('line_count', { b: b.id })).data || 0;
          var mine = user && !isOwner ? (await sb.rpc('line_mine', { b: b.id })).data : null;
          lineBox.innerHTML = mine ? '<div class="ln-me" role="status"><b>You’re #' + mine.pos + ' in line</b><small>' + (mine.car ? esc(mine.car) + ' · ' : '') + 'Head over when you’re ready. The shop can message you when it’s your turn.</small><button type="button" class="linkish" id="lnLeave">Leave the line</button></div>'
            : '<div class="ln-get"><span>' + (n ? n + ' car' + (n === 1 ? '' : 's') + ' in line' : 'No line right now') + '</span>' + (isOwner ? '' : '<button type="button" class="sp-btn" id="lnGo">' + icon('cal', 16) + 'Get in line</button>') + '</div><div id="lnBox"></div>';
          var go = lineBox.querySelector('#lnGo');
          if (go) go.onclick = function () {
            var bx = lineBox.querySelector('#lnBox');
            signedIn(bx, function () {
              bx.innerHTML = '<div class="ln-form"><label class="bz-f"><span>Your car (optional)</span><input id="lnCar" maxlength="80" placeholder="2019 Honda Accord"></label><button type="button" class="sp-btn" id="lnJoin">Hold my spot</button></div><div class="bz-msg" id="lnM" role="status"></div><p class="rv-fine">Only your first name and car show to the shop.</p>';
              bx.querySelector('#lnJoin').onclick = async function () {
                this.disabled = true;
                var y = await sb.rpc('line_join', { b: b.id, car: bx.querySelector('#lnCar').value });
                if (y.error) { this.disabled = false; var mm = bx.querySelector('#lnM'); mm.className = 'bz-msg bad'; mm.textContent = /isn.t taking/.test(y.error.message) ? 'This shop isn’t taking a line right now.' : /full/.test(y.error.message) ? 'The line is full right now. Try again soon.' : /own business/.test(y.error.message) ? 'You can’t get in line at your own business.' : 'That didn’t work. Please try again.'; return; }
                user = user || (await sb.auth.getUser()).data.user; drawLine();
              };
            }, 'Hold your spot with a free Carvessa account. Only your first name shows to the shop.');
          };
          var lv = lineBox.querySelector('#lnLeave');
          if (lv) lv.onclick = async function () { if (!confirm('Leave the line?')) return; await sb.rpc('line_leave', { b: b.id }); drawLine(); };
        };
        await drawLine();
        if (q.get('line') === '1') setTimeout(function () { lineBox.scrollIntoView({ block: 'center' }); var g = lineBox.querySelector('#lnGo'); if (g) g.click(); }, 300);
      })();
      else if (q.get('line') === '1') setTimeout(function () { var h = root.querySelector('#hours'); if (h) h.scrollIntoView({ block: 'start' }); }, 300); // line closed: show hours, wait or 'Closed today'
      var wr = root.querySelector('#rvWrite');
      // Get more reviews kit (picture 428 idea 5): the shop's review link / QR card opens the form right away.
      if (wr && q.get('review') === '1') setTimeout(function () { var sec = root.querySelector('#reviews'); if (sec) sec.scrollIntoView({ block: 'start' }); wr.click(); }, 400);
      if (wr) wr.onclick = function () {
        var box = root.querySelector('#rvBox');
        signedIn(box, async function (u) {
          if (u.id === b.owner) { box.innerHTML = '<div class="bz-msg bad">You can’t review your own business.</div>'; return; }
          var mine = (await sb.from('business_reviews').select('id, stars, body, photos').eq('business_id', b.id).eq('author', u.id).maybeSingle()).data;
          reviewForm(box, b, mine, function () { var said = ((box.querySelector('#rB') || {}).value || '').trim(); box.innerHTML = '<div class="bz-msg good">Thanks! Your review is up' + ' (photos show after our check). You can edit or delete it any time here.</div>' + (b.google_review ? '<div class="rv-g"><b>Also leave it on Google?</b><span>It helps ' + esc(b.name) + ' too.' + (said ? ' Copy what you wrote, then paste it there.' : '') + '</span><div class="bz-row">' + (said ? '<button type="button" class="bz-btn soft bz-small" id="rvGCopy">Copy my review</button>' : '') + '<a class="bz-btn bz-small" href="' + esc(b.google_review) + '" target="_blank" rel="noopener nofollow">Review on Google ↗</a><button type="button" class="linkish" id="rvGDone">No thanks</button></div></div>' : ''); if (b.google_review) { box.querySelector('#rvGDone').onclick = function () { location.reload(); }; var gc = box.querySelector('#rvGCopy'); if (gc) gc.onclick = async function () { try { await navigator.clipboard.writeText(said); gc.textContent = '✓ Copied'; } catch (e) { prompt('Copy your review:', said); } }; return; } setTimeout(function () { location.reload(); }, 2500); });
          if (mine) { var d = document.createElement('div'); d.className = 'bz-row'; d.innerHTML = '<button type="button" class="bz-btn red bz-small">Delete my review</button>'; box.appendChild(d); d.firstChild.onclick = async function () { if (!confirm('Delete your review?')) return; await sb.from('business_reviews').delete().eq('id', mine.id); location.reload(); }; }
        });
      };
      root.addEventListener('click', function (e) {
        var id = e.target.getAttribute('data-flag'); if (!id) return;
        var host = e.target.parentNode.querySelector('.rv-rep-box');
        signedIn(host, function () { reportBox(host, id); });
      });
      // Loyalty card: get my card, change my reminder choice.
      root.addEventListener('click', function (e) {
        if (e.target.id !== 'lyJoin') return;
        var host = root.querySelector('#loyalty');
        signedIn(root.querySelector('#fwBox'), async function () {
          var x = await sb.rpc('loyalty_join', { b: b.id, rem: !!(root.querySelector('#lyRem') && root.querySelector('#lyRem').checked), car_text: null });
          if (x.error) { var mm = host.querySelector('#lyM'); mm.className = 'bz-msg bad'; mm.textContent = /own card/.test(x.error.message) ? 'You can’t join your own card.' : 'That didn’t work. Please try again.'; return; }
          myCard = x.data; host.outerHTML = lyHtml();
        }, 'Get ' + b.name + '’s loyalty card with a free account. The shop sees your first name, never your phone or email.');
      });
      root.addEventListener('change', async function (e) {
        if (e.target.id !== 'lyRem' || !myCard) return;
        var v = e.target.checked, x = await sb.from('loyalty_cards').update({ remind: v }).eq('business_id', b.id).eq('code', myCard.code), mm = root.querySelector('#lyM');
        if (x.error) { e.target.checked = !v; mm.className = 'bz-msg bad'; mm.textContent = 'That didn’t save.'; return; }
        myCard.remind = v; mm.className = 'bz-msg good'; mm.textContent = v ? 'Reminders on. At most once a month.' : 'Reminders off.';
      });
      // Picture 295: "Book a time" when the shop turned booking on.
      var bk = (await sb.from('business_booking').select('*').eq('business_id', b.id).maybeSingle()).data;
      // Picture 304: "You're booked" on the shop's page when the driver has a time here.
      async function drawBooked() {
        var old = root.querySelector('.bk-strip'); if (old) old.remove();
        var uu = user || (await sb.auth.getUser()).data.user; if (!uu || isOwner) return;
        var r2 = await sb.from('appointments').select(APCOLS).eq('business_id', b.id).eq('driver', uu.id).in('status', ['requested', 'confirmed', 'offered']).gte('starts_at', new Date(Date.now() - 3600e3).toISOString()).order('starts_at').limit(1);
        var a = (r2.data || [])[0]; if (!a) return;
        var tz = (bk && bk.tz) || 'America/New_York';
        var txt = a.status === 'confirmed' ? 'You’re booked: ' + whenText(a.starts_at, tz) : a.status === 'offered' ? b.name + ' offered a new time. Tap to answer.' : 'Waiting for ' + b.name + ' to confirm: ' + whenText(a.starts_at, tz);
        var el = document.createElement('a'); el.className = 'bk-strip ' + a.status; el.href = '/appointments/';
        el.innerHTML = '<i>' + icon(a.status === 'confirmed' ? 'check' : 'cal', 16) + '</i><div><b>' + esc(txt) + '</b><span>' + esc(a.service) + ' · See or change ›</span></div>';
        var hero = root.querySelector('.s2-hero'); if (hero) hero.insertAdjacentElement('afterend', el); else root.insertBefore(el, root.firstChild);
      }
      drawBooked();
      if (bk && bk.active && live) {
        var bkBtn = function (cls) { return '<button type="button" class="sp-btn ' + (cls || '') + '" data-book>' + icon('cal', 16) + 'Book a time</button>'; };
        var acts = root.querySelector('.s2-acts'); if (acts) acts.insertAdjacentHTML('afterbegin', bkBtn());
        var cta = root.querySelector('.s2-cta'); if (cta && !isOwner) cta.insertAdjacentHTML('afterbegin', bkBtn('s2-book'));
        root.addEventListener('click', function (e) { if (e.target.closest('[data-book]')) { if (isOwner) { alert('This is your page. Drivers book here; you see them in Business HQ › Appointments.'); return; } bookFlow(b, bk, { onDone: drawBooked }); } });
        if (q.get('book') === '1' && !isOwner) bookFlow(b, bk, { onDone: drawBooked });
      }
      // A shared deal link (?deal=…) jumps to that deal.
      var dq = q.get('deal'), dEl = dq && root.querySelector('#deal-' + CSS.escape(dq));
      if (dEl) setTimeout(function () { dEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); dEl.classList.add('hl'); }, 300);
    })();
  }
})();
