// Business HQ › Money (picture 539, built Dec 29, 2026).
// Receipts (money out), money in, "Carvessa brought you", tax groups, bills, a miles log and a year download.
// Free: 10 receipts a month, typed amounts. Pro (Shop Pro $99 / Dealer & Finance Pro $199 a year): no limit, the phone reads receipts,
// the brought-you card, bills, miles log, year download, and the team can snap receipts.
// Rules live in the database too (migration 106): the browser can't skip the limit or see another business.
// Receipt pictures are read in the person's own browser (tesseract.js), never sent anywhere to be read.
(function () {
  'use strict';
  var GRP = [['parts', 'Parts'], ['tools', 'Tools'], ['rent', 'Rent'], ['insurance', 'Insurance'], ['gas', 'Gas'], ['ads', 'Ads'], ['pay', 'Helpers and pay'], ['fees', 'Fees'], ['other', 'Other']];
  var GNAME = {}; GRP.forEach(function (g) { GNAME[g[0]] = g[1]; });
  var FREE_MAX = 10;
  var MILES_KINDS = ['mobile_mech', 'mobile_wash', 'tow'];
  var BUCKET = 'business-receipts';
  var CSS = [
    '.mx-chips{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}',
    '.mx-chips button{border-radius:999px;padding:7px 13px;font:700 13px Manrope,sans-serif;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#E3E9F4;cursor:pointer}',
    '.mx-chips button.on{background:#8FF0C8;color:#06120D;border-color:#8FF0C8}',
    '.mx-brought{border-radius:16px;padding:16px;margin:0 0 14px;background:linear-gradient(135deg,rgba(47,214,163,.26),rgba(106,92,255,.2));border:1px solid rgba(143,240,200,.55)}',
    '.mx-brought .k{font:800 12px Manrope,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#E3E9F4;margin:0}',
    '.mx-brought .big{font:800 38px Manrope,sans-serif;color:#8FF0C8;line-height:1.1;margin:4px 0 6px}',
    '.mx-ln{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px;color:#E3E9F4}',
    '.mx-ln:last-child{border:0}.mx-ln b{color:#F2F5FB}',
    '.mx-pay{display:inline-block;margin-top:8px;background:#8FF0C8;color:#06120D;font-weight:800;border-radius:999px;padding:5px 12px;font-size:13px}',
    '.mx-lock{position:relative;overflow:hidden}.mx-lock .bl{filter:blur(5px);opacity:.55;pointer-events:none}',
    '.mx-lock .bl{min-height:64px}.mx-lock .ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:12px;color:#F2F5FB;font-weight:700}',
    '.mx-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 14px}',
    '.mx-t{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:12px 14px}',
    '.mx-t small{display:block;font:800 11px Manrope,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C9D3E6}',
    '.mx-t b{display:block;font:800 24px Manrope,sans-serif;margin-top:4px;color:#F2F5FB}.mx-t i{font-style:normal;font-size:12px;color:#9FB0CC}',
    '.mx-snap{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
    '.mx-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:14px;align-items:start}',
    '.mx-rl{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer;background:none;border-left:0;border-right:0;border-top:0;width:100%;text-align:left;color:inherit;font:inherit}',
    '.mx-rl:last-child{border-bottom:0}',
    '.mx-rl>*{grid-row:1}.mx-rl>:nth-child(1){grid-column:1}.mx-rl>:nth-child(2){grid-column:2;min-width:0}.mx-rl>:nth-child(3){grid-column:3}',
    '.mx-tax{margin:0 0 10px;font-size:14px;color:#E3E9F4}',
    '.mx-th{width:44px;height:58px;border-radius:6px;background:#fff center/cover no-repeat;display:flex;align-items:center;justify-content:center;font:800 10px Manrope,sans-serif;color:#0B1330}',
    '.mx-th.mx-nof{background:transparent;border:1.5px dashed rgba(255,200,119,.6)}.mx-th.in{background:rgba(143,240,200,.14);color:#8FF0C8;font-size:18px}',
    '.mx-rl .w{font-weight:700;font-size:14px;color:#F2F5FB}.mx-rl .m{font-size:12px;color:#9FB0CC;margin-top:2px}',
    '.mx-rl .a{font:800 15px Manrope,sans-serif;text-align:right;color:#F2F5FB}.mx-rl .a.in{color:#8FF0C8}',
    '.mx-chip{display:inline-block;font:700 11px Manrope,sans-serif;border-radius:999px;padding:2px 8px;margin-right:6px;background:rgba(143,240,200,.16);color:#8FF0C8}',
    '.mx-chip.miss{background:rgba(255,190,90,.16);color:#FFC877}',
    '.mx-bar{margin:9px 0}.mx-bar div{display:flex;justify-content:space-between;font-size:13px;color:#E3E9F4}',
    '.mx-bar span.tr{display:block;height:8px;border-radius:6px;background:rgba(255,255,255,.08);margin-top:4px;overflow:hidden}',
    '.mx-bar span.tr i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#2FD6A3,#6A5CFF)}',
    '.mx-bill{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px;color:#E3E9F4}',
    '.mx-bill:last-of-type{border-bottom:0}',
    '.mx-bill .d{font:800 12px Manrope,sans-serif;color:#06120D;background:#8FF0C8;border-radius:8px;padding:4px 7px;text-align:center;min-width:52px}',
    '.mx-bill .d.soon{background:#FFC877}.mx-bill .d.late{background:#FF9B8F}',
    '.mx-bill small{color:#9FB0CC;display:block}.mx-bill .act{display:flex;gap:6px;justify-content:flex-end;align-items:center;flex-wrap:wrap}',
    '.mx-pro{font:800 10px Manrope,sans-serif;background:linear-gradient(90deg,#E8C985,#C9A24F);color:#1A1205;border-radius:5px;padding:2px 6px;letter-spacing:.06em;vertical-align:2px}',
    '.mx-fine{font-size:12px;color:#9FB0CC;margin:8px 0 0}',
    '.mx-sh{position:fixed;inset:0;background:rgba(3,6,16,.72);z-index:1000;display:flex;align-items:flex-end;justify-content:center}',
    '@media (min-width:761px){.mx-sh{align-items:center}}',
    '.mx-sh .in{width:100%;max-width:560px;background:#141C3A;border:1px solid rgba(255,255,255,.16);border-radius:22px 22px 0 0;padding:16px 16px 22px;max-height:94vh;overflow:auto;color:#F2F5FB}',
    '@media (min-width:761px){.mx-sh .in{border-radius:20px}}',
    '.mx-sh h3{margin:0 0 10px;font:800 18px Manrope,sans-serif}',
    '.mx-sh .ph{border-radius:14px;background:#0A0F22;display:flex;justify-content:center;padding:12px;margin:0 0 10px}',
    '.mx-sh .ph img{max-height:240px;max-width:100%;border-radius:6px}',
    '.mx-sh .ph .pdf{color:#C9D3E6;font-weight:700;padding:28px 0}',
    '.mx-read{font-weight:800;color:#8FF0C8;margin:4px 0 8px;font-size:14px}.mx-read.wait{color:#C9D3E6}.mx-read.bad{color:#FFC877}',
    '.mx-gp{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}',
    '.mx-gp button{border-radius:999px;padding:7px 12px;font:700 13px Manrope,sans-serif;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#E3E9F4;cursor:pointer}',
    '.mx-gp button.on{background:#8FF0C8;color:#06120D;border-color:#8FF0C8}',
    '.mx-sh .bz-f{display:block;margin:0 0 10px}.mx-sh .bz-f span{display:block;font-weight:700;font-size:13px;margin:0 0 4px;color:#E3E9F4}',
    '.mx-sh input,.mx-sh select,.mx-sh textarea{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#F2F5FB;padding:10px 12px;font:500 15px Manrope,sans-serif}',
    '.mx-sh select option{color:#0B1330}',
    '.mx-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.mx-thumbs{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}',
    '.mx-thumbs .th{position:relative;width:64px;height:84px;border-radius:8px;background:#fff center/cover no-repeat;display:flex;align-items:center;justify-content:center;font:800 11px Manrope,sans-serif;color:#0B1330}',
    '.mx-thumbs .th button{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(11,19,48,.85);color:#fff;font-size:12px;cursor:pointer}',
    '.mx-sh .acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}',
    '.mx-view img{width:100%;max-height:62vh;object-fit:contain;background:#fff;border-radius:10px}',
    '.mx-hid{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}',
    '@media (max-width:760px){.mx-tiles,.mx-grid{grid-template-columns:1fr}.mx-tiles{grid-template-columns:1fr 1fr}.mx-tiles .mx-t:last-child{grid-column:1/-1}.mx-brought .big{font-size:32px}.mx-two{grid-template-columns:1fr}.mx-bill{grid-template-columns:auto 1fr}.mx-bill .act{grid-column:1/-1}}'
  ].join('\n');

  var load = function (src) { return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('load')); }; document.head.appendChild(s); }); };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var ym = function (off) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  var monthName = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }); };
  var nextMonth = function (k) { var p = k.split('-'), d = new Date(+p[0], +p[1], 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  var shortDay = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  var daysTo = function (s) { var p = String(s).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / 864e5); };
  var addOften = function (s, often) { var p = String(s).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); if (often === 'monthly') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var num = function (v) { var t = String(v == null ? '' : v).replace(/[^\d.]/g, ''); return t ? Math.round(Number(t) * 100) / 100 : null; };
  var isPdf = function (p) { return /\.pdf$/i.test(p || ''); };
  var errText = function (e) { var m = (e && e.message) || ''; return /Free pages keep|come with Pro|not your business|business folder/i.test(m) ? m : 'That didn’t save. Please try again.'; };

  // ---------- Reading a receipt (Pro) ----------
  var worker = null;
  async function ocrWorker() {
    if (worker) return worker;
    if (!window.Tesseract) await load('/assets/ocr/tesseract.min.js');
    worker = await window.Tesseract.createWorker('eng', 1, { workerPath: '/assets/ocr/worker.min.js', corePath: '/assets/ocr/', langPath: '/assets/ocr/', gzip: true });
    return worker;
  }
  // Words a store name or line can carry, to guess the tax group. The person can always change it.
  var GUESS = [
    ['gas', /\b(gas|fuel|gallons?|gal\b|unleaded|regular|diesel|shell|chevron|exxon|mobil|racetrac|quiktrip|qt\b|bp\b|marathon|circle k|wawa|sunoco|citgo)/i],
    ['parts', /\b(auto ?parts|autozone|o'?reilly|napa|advance auto|carquest|parts|rotor|pads?|filter|brake|spark plug|battery|bearing|belt|coolant|oil)\b/i],
    ['tools', /\b(tools?|harbor freight|snap-?on|matco|mac tools|wrench|socket|jack|lift|home depot|lowe'?s)\b/i],
    ['insurance', /\b(insurance|policy|premium|state farm|geico|progressive|allstate|liberty mutual)\b/i],
    ['rent', /\b(rent|lease|landlord|property)\b/i],
    ['ads', /\b(ads?|advertis|facebook|meta|google ads|print|signs?|banner|flyer|cards?)\b/i]
  ];
  function parseReceipt(text) {
    var lines = String(text || '').split(/\n+/).map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var money = function (l) { var m = l.match(/\$?\s?(\d{1,6}(?:,\d{3})*[.,]\d{2})\b/g); return m ? m.map(function (x) { return Number(x.replace(/[$\s,]/g, '').replace(/(\d)[,](\d{2})$/, '$1.$2')); }) : []; };
    var amount = null;
    for (var i = lines.length - 1; i >= 0 && amount == null; i--) {
      if (/total/i.test(lines[i]) && !/sub\s*-?total|total\s*(items|qty|savings|discount)/i.test(lines[i])) { var v = money(lines[i]); if (!v.length && lines[i + 1]) v = money(lines[i + 1]); if (v.length) amount = v[v.length - 1]; }
    }
    if (amount == null) { lines.forEach(function (l) { if (/amount|balance|paid|charge|visa|mastercard|debit/i.test(l)) { var v = money(l); if (v.length) amount = Math.max(amount || 0, v[v.length - 1]); } }); }
    if (amount == null) { var all = []; lines.forEach(function (l) { all = all.concat(money(l)); }); if (all.length) amount = Math.max.apply(null, all); }
    var date = null, MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    var mk = function (y, m, d) { y = +y; if (y < 100) y += 2000; m = +m; d = +d; if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null; return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); };
    lines.some(function (l) {
      var a = l.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/); if (a && (date = mk(a[3], a[1], a[2]))) return true;
      var b = l.match(/\b(20\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/); if (b && (date = mk(b[1], b[2], b[3]))) return true;
      var c = l.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2}),? (\d{4})\b/i); if (c && (date = mk(c[3], MON[c[1].toLowerCase()], c[2]))) return true;
      return false;
    });
    if (date && date > today()) date = null;
    var store = null;
    lines.slice(0, 6).some(function (l) { var t = l.replace(/[^A-Za-z0-9&'.\- ]/g, '').trim(); if (/[A-Za-z]{3,}/.test(t) && !money(l).length && !/\d{1,2}[\/\-]\d{1,2}/.test(l) && !/receipt|welcome|thank|invoice|store #|tel|phone|www\./i.test(t) && t.length <= 40) { store = t.replace(/\b([A-Z])([A-Z]+)\b/g, function (m0, a, b) { return a + b.toLowerCase(); }); return true; } return false; });
    var grp = null, all2 = lines.join(' ');
    GUESS.some(function (g) { if (g[1].test(store || '') ) { grp = g[0]; return true; } return false; });
    if (!grp) GUESS.some(function (g) { if (g[1].test(all2)) { grp = g[0]; return true; } return false; });
    return { amount: amount, date: date, store: store, grp: grp };
  }
  window.CVMoneyParse = parseReceipt; // for tests

  // Picture → canvas the reader likes (bigger, gray, more contrast).
  function prep(blob) {
    return new Promise(function (ok, bad) {
      var img = new Image(), url = URL.createObjectURL(blob);
      img.onload = function () { var s = Math.min(2, 1800 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); var g = c.getContext('2d'); g.filter = 'grayscale(1) contrast(1.4)'; g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c); };
      img.onerror = function () { bad(new Error('img')); }; img.src = url;
    });
  }

  // ---------- The screen ----------
  window.CVMoney = { render: function (el, x) { return render(el, x, {}); } };

  async function render(el, x, st) {
    if (!document.getElementById('mxCss')) { var s = document.createElement('style'); s.id = 'mxCss'; s.textContent = CSS; document.head.appendChild(s); }
    var sb = x.sb, cur = x.cur, esc = x.esc, icon = x.icon;
    var money = function (n) { if (n == null || n === '') return ''; n = Number(n); return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    var pro = x.proOf(cur), role = cur.role || 'owner', manage = role !== 'front', owner = role === 'owner';
    st.off = st.off || 0;
    var MK = ym(st.off), from = MK + '-01', to = nextMonth(MK) + '-01';
    el.innerHTML = '<div class="hq-load">Loading…</div>';
    var since = (new Date().getFullYear() - 1) + '-01-01';
    var q = await sb.from('business_money').select('*').eq('business_id', cur.id).gte('on_date', since).order('on_date', { ascending: false }).limit(3000);
    var rows = (q.data || []), bq = manage ? await sb.from('business_money').select('*').eq('business_id', cur.id).eq('kind', 'bill').order('on_date', { ascending: true }) : { data: [] };
    var bills = (bq.data || []);
    rows = rows.filter(function (r) { return r.kind !== 'bill'; });
    var mon = rows.filter(function (r) { return r.on_date >= from && r.on_date < to; });
    var outs = mon.filter(function (r) { return r.kind === 'out'; }), ins = mon.filter(function (r) { return r.kind === 'in'; }), trips = mon.filter(function (r) { return r.kind === 'miles'; });
    var sales = [], codes = 0;
    if (manage) {
      var sq = await sb.from('business_sales').select('*').eq('business_id', cur.id).gte('day', from).lt('day', to);
      sales = sq.data || [];
      try { var cq = await sb.from('deal_codes').select('id', { count: 'exact', head: true }).eq('business_id', cur.id).gte('used_at', from).lt('used_at', to); codes = cq.count || 0; } catch (e) { codes = 0; }
    }
    var sum = function (a) { return a.reduce(function (t, r) { return t + (Number(r.amount) || 0); }, 0); };
    var salesAmt = sum(sales), inAmt = sum(ins) + salesAmt, outAmt = sum(outs);
    // Free counter counts receipts added this calendar month (same rule as the database).
    var thisMK = ym(0), added = rows.filter(function (r) { return r.kind === 'out' && String(r.created_at).slice(0, 7) === thisMK; }).length;
    var left = Math.max(0, FREE_MAX - added);

    // Brought-you: every row in Sales came from Carvessa (accepted offers, approved photo reports, bookings that came in, sales they mark).
    var pick = function (re) { return sales.filter(function (s) { return re.test(s.note || ''); }); };
    var offers = pick(/^Accepted offer/), reports = pick(/^Approved from check report/), appts = pick(/^Appointment:/);
    var marked = sales.filter(function (s) { return offers.indexOf(s) < 0 && reports.indexOf(s) < 0 && appts.indexOf(s) < 0; });
    var line = function (n, w, amt) { return n ? '<div class="mx-ln"><span>' + n + ' ' + w + '</span><b>' + (amt ? money(amt) : '–') + '</b></div>' : ''; };
    var brLines = line(offers.length, offers.length === 1 ? 'accepted offer' : 'accepted offers', sum(offers)) + line(reports.length, reports.length === 1 ? 'photo report approved' : 'photo reports approved', sum(reports)) +
      line(appts.length, appts.length === 1 ? 'booking that came in' : 'bookings that came in', sum(appts)) + line(marked.length, marked.length === 1 ? 'sale you marked' : 'sales you marked', sum(marked)) +
      (codes ? '<div class="mx-ln"><span>' + codes + ' counter code' + (codes === 1 ? '' : 's') + ' used</span><b>' + icon('check', 16) + '</b></div>' : '');
    var brought = '<div class="mx-brought"><p class="k">Carvessa brought you · ' + esc(monthName(MK)) + '</p><div class="big">' + (money(salesAmt) || '$0') + '</div>' +
      (brLines || '<p class="mx-fine" style="color:#C9D3E6;margin:0">Nothing yet this month. Accepted offers, bookings that came in, photo reports and counter codes show up here by themselves.</p>') +
      '<span class="mx-pay">Pro costs you about $' + (x.plan ? Math.round(x.plan(cur).year / 12) : 8) + ' a month</span><p class="mx-fine" style="color:#C9D3E6">Counted by itself from Carvessa. Add any other Carvessa customer in <button type="button" class="ps-link" data-tab="sales">Sales</button>. Amounts you or the customer entered.</p></div>';
    if (!pro) brought = '<div class="mx-brought mx-lock"><div class="bl"><p class="k">Carvessa brought you</p><div class="big">$1,240</div><div class="mx-ln"><span>3 accepted offers</span><b>$640</b></div><div class="mx-ln"><span>4 bookings that came in</span><b>$480</b></div></div>' +
      '<div class="ov"><span class="mx-pro">PRO</span><span>See what Carvessa brought you each month.</span>' + (owner ? '<button type="button" class="bz-btn bz-small" data-tab="plan">Try Pro free for 7 days</button>' : '') + '</div></div>';

    var chips = '<div class="mx-chips" role="group" aria-label="Month">' + [0, 1, 2].map(function (o) { return '<button type="button" data-off="' + o + '" class="' + (o === st.off ? 'on' : '') + '"' + (o === st.off ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(monthName(ym(o)).replace(/ \d{4}$/, '')) + '</button>'; }).join('') + '</div>';
    var tiles = manage ? '<div class="mx-tiles"><div class="mx-t"><small>Came in</small><b>' + (money(inAmt) || '$0') + '</b><i>money in + Carvessa sales</i></div><div class="mx-t"><small>Went out</small><b>' + (money(outAmt) || '$0') + '</b><i>' + outs.length + ' receipt' + (outs.length === 1 ? '' : 's') + '</i></div><div class="mx-t"><small>Profit, est.</small><b style="color:#8FF0C8">' + (inAmt - outAmt < 0 ? '−' : '') + (money(Math.abs(inAmt - outAmt)) || '$0') + '</b><i>estimate, not your books</i></div></div>' : '';
    var snap = '<div class="hq-card mx-snap"><button type="button" class="bz-btn" id="mxSnap">' + '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>' + 'Snap a receipt</button>' + (manage ? '<button type="button" class="bz-btn soft" id="mxIn">+ Add money in</button>' : '') +
      '<span class="mx-fine" style="margin:0">' + (pro ? 'The phone reads the store, date and amount. You check it and tap Save.' : 'Free: ' + left + ' of ' + FREE_MAX + ' receipts left this month. With Pro, the phone reads them for you.') + '</span>' +
      '<input type="file" id="mxFile" class="mx-hid" accept="image/*,application/pdf" aria-label="Pick a receipt photo or PDF"></div>';

    var listRows = mon.filter(function (r) { return r.kind !== 'miles'; });
    var listHtml = listRows.length ? listRows.map(function (r) {
      var rc = (r.receipts || []), th = r.kind === 'in' ? '<span class="mx-th in" aria-hidden="true">+</span>' : rc.length ? '<span class="mx-th" data-thumb="' + esc(rc[0]) + '">' + (isPdf(rc[0]) ? 'PDF' : '') + '</span>' : '<span class="mx-th mx-nof" aria-hidden="true"></span>';
      var tag = r.kind === 'in' ? '<span class="mx-chip">Money in</span>' : rc.length ? '<span class="mx-chip">' + esc(GNAME[r.grp] || 'Other') + '</span>' : '<span class="mx-chip miss">No receipt yet</span>';
      return '<button type="button" class="mx-rl" data-row="' + r.id + '">' + th + '<span><span class="w">' + esc(r.what) + '</span><span class="m" style="display:block">' + tag + esc(shortDay(r.on_date)) + (r.by_name && r.by_name !== 'Owner' ? ' · by ' + esc(r.by_name) : '') + (rc.length > 1 ? ' · ' + rc.length + ' files' : '') + '</span></span><span class="a' + (r.kind === 'in' ? ' in' : '') + '">' + (r.kind === 'in' ? '+' : '') + (money(r.amount) || '–') + '</span></button>';
    }).join('') : '<p class="mx-fine" style="margin:0">Nothing for ' + esc(monthName(MK)) + ' yet. Tap Snap a receipt after you buy parts, tools or anything for the business.</p>';
    var listCard = '<div class="hq-card"><h4>' + (manage ? 'RECEIPTS AND MONEY IN' : 'YOUR RECEIPTS') + ' · ' + esc(monthName(MK).toUpperCase()) + '</h4>' + listHtml + (listRows.length ? '<p class="mx-fine">Tap one to see it, change it, or remove it.</p>' : '') + '</div>';

    var byG = {}; outs.forEach(function (r) { var g = r.grp || 'other'; byG[g] = (byG[g] || 0) + (Number(r.amount) || 0); });
    var gk = Object.keys(byG).sort(function (a, b) { return byG[b] - byG[a]; }), gmax = gk.length ? byG[gk[0]] : 1;
    var groups = manage ? '<div class="hq-card"><h4>WHERE IT WENT · TAX GROUPS</h4>' + (gk.length ? gk.map(function (g) { return '<div class="mx-bar"><div><span>' + esc(GNAME[g] || 'Other') + '</span><b>' + money(byG[g]) + '</b></div><span class="tr"><i style="width:' + Math.max(3, Math.round(byG[g] / gmax * 100)) + '%"></i></span></div>'; }).join('') : '<p class="mx-fine" style="margin:0">Your receipts are sorted here by tax group.</p>') + '</div>' : '';

    var billHtml = '';
    if (manage) {
      var bl = bills.map(function (b) { var n = daysTo(b.on_date), cls = n < 0 ? 'late' : n <= (b.remind_days == null ? 3 : b.remind_days) ? 'soon' : '';
        return '<div class="mx-bill"><span class="d ' + cls + '">' + esc(shortDay(b.on_date)) + '</span><span>' + esc(b.what) + '<small>' + (n < 0 ? 'Past due ' + (-n) + ' day' + (n === -1 ? '' : 's') : n === 0 ? 'Due today' : 'Due in ' + n + ' day' + (n === 1 ? '' : 's')) + ' · ' + (b.often === 'once' ? 'once' : b.often) + '</small></span><span class="act"><b>' + (money(b.amount) || '') + '</b><button type="button" class="bz-btn soft bz-small" data-paid="' + b.id + '">Paid</button><button type="button" class="bz-btn soft bz-small" data-billed="' + b.id + '" aria-label="Change ' + esc(b.what) + '">Change</button></span></div>'; }).join('');
      billHtml = '<div class="hq-card' + (pro ? '' : ' mx-lock') + '"><h4>BILLS COMING UP' + (pro ? '' : ' <span class="mx-pro">PRO</span>') + '</h4>' +
        (pro ? (bl || '<p class="mx-fine" style="margin:0 0 8px">Add rent, insurance, your tag renewal… They show here in color a few days before they’re due.</p>') + '<button type="button" class="bz-btn soft bz-small" id="mxBill">+ Add a bill</button><p class="mx-fine">Tap Paid and it goes in your receipts, and the next date moves ahead by itself.</p>'
          : '<div class="bl"><div class="mx-bill"><span class="d soon">Jan 1</span><span>Shop rent<small>Due in 3 days</small></span><b>$1,500</b></div></div><div class="ov">' + (owner ? '<button type="button" class="bz-btn bz-small" data-tab="plan">Try Pro free for 7 days</button>' : 'Comes with Pro') + '</div>') + '</div>';
    }

    var showMiles = manage && (pro || MILES_KINDS.indexOf(cur.kind) >= 0);
    var milesHtml = '';
    if (showMiles) {
      var mt = trips.reduce(function (t, r) { return t + (Number(r.miles) || 0); }, 0);
      milesHtml = '<div class="hq-card' + (pro ? '' : ' mx-lock') + '"><h4>MILES LOG' + (pro ? '' : ' <span class="mx-pro">PRO</span>') + '</h4>' + (pro ?
        '<div class="mx-ln"><span>Work miles in ' + esc(monthName(MK).replace(/ \d{4}$/, '')) + '</span><b>' + mt.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' mi</b></div><div class="mx-ln"><span>Trips</span><b>' + trips.length + '</b></div>' +
        trips.slice(0, 5).map(function (r) { return '<button type="button" class="mx-rl" data-row="' + r.id + '" style="grid-template-columns:1fr auto"><span><span class="w">' + esc(r.what) + '</span><span class="m" style="display:block">' + esc(shortDay(r.on_date)) + (r.by_name && r.by_name !== 'Owner' ? ' · by ' + esc(r.by_name) : '') + '</span></span><span class="a">' + Number(r.miles).toLocaleString('en-US') + ' mi</span></button>'; }).join('') +
        '<button type="button" class="bz-btn soft bz-small" id="mxTrip" style="margin-top:8px">+ Add a work trip</button><p class="mx-fine">Type the miles, or the odometer at the start and end. Only miles and dates are saved, never a map.</p>'
        : '<div class="bl"><div class="mx-ln"><span>Work miles</span><b>1,284 mi</b></div></div><div class="ov">' + (owner ? '<button type="button" class="bz-btn bz-small" data-tab="plan">Try Pro free for 7 days</button>' : 'Comes with Pro') + '</div>') + '</div>';
    }

    var y0 = new Date().getFullYear();
    var taxHtml = manage ? '<div class="hq-card"><h4>FOR YOUR TAX PREPARER' + (pro ? '' : ' <span class="mx-pro">PRO</span>') + '</h4><p class="mx-tax">One spreadsheet of money in and out for the year, by tax group, plus a ZIP of every receipt. Opens in Excel or Google Sheets, and you can bring it into QuickBooks or Wave.</p>' +
      (pro ? '<div class="bz-row"><button type="button" class="bz-btn" data-year="' + y0 + '">' + icon('down', 18) + 'Download ' + y0 + '</button><button type="button" class="bz-btn soft" data-year="' + (y0 - 1) + '">' + (y0 - 1) + '</button></div><div class="bz-msg" id="mxYm" role="status" aria-live="polite"></div>'
        : (owner ? '<button type="button" class="bz-btn soft bz-small" data-tab="plan">See Pro</button>' : '')) +
      '<p class="mx-fine">An estimate to help you and your tax preparer. Not your official books and not tax advice. Carvessa never files taxes.</p></div>' : '';

    var planHtml = (!pro && owner) ? '<div class="hq-card"><h4>FREE AND PRO</h4><div class="mx-two"><div class="mx-t"><b style="font-size:16px;margin:0 0 6px">Free</b><span class="mx-fine" style="display:block;margin:0;color:#E3E9F4">10 receipts a month<br>Type the amount yourself<br>Money in and out</span></div>' +
      '<div class="mx-t" style="border-color:rgba(232,201,133,.6)"><b style="font-size:16px;margin:0 0 6px">' + (x.plan ? x.plan(cur).name + ' · $' + x.plan(cur).year + ' a year' : 'Pro') + '</b><span class="mx-fine" style="display:block;margin:0;color:#E3E9F4">No limit on receipts<br>The phone reads the receipt for you<br>“Carvessa brought you” each month<br>Year download with every receipt<br>Your team can snap receipts<br>Bills coming up + miles log</span></div></div>' +
      '<div class="bz-row" style="margin-top:10px"><button type="button" class="bz-btn" data-tab="plan">Try Pro free for 7 days</button></div></div>' : '';

    el.innerHTML = x.head('MONEY · ' + monthName(MK).toUpperCase(), 'Your money, in one place') + '<p class="mx-fine" style="margin:-4px 0 10px;font-size:14px;color:#C9D3E6">Snap receipts, see what came in, and see what Carvessa brought you.</p>' + chips +
      (manage ? brought : '') + tiles + snap +
      (manage ? '<div class="mx-grid"><div>' + listCard + taxHtml + '</div><div>' + groups + billHtml + milesHtml + '</div></div>' : listCard) + planHtml;

    // Thumbnails: private files, so we ask for short-lived links.
    var thumbs = [].slice.call(el.querySelectorAll('[data-thumb]')).filter(function (t) { return !isPdf(t.getAttribute('data-thumb')); });
    if (thumbs.length) signed(sb, thumbs.map(function (t) { return t.getAttribute('data-thumb'); })).then(function (m) { thumbs.forEach(function (t) { var u = m[t.getAttribute('data-thumb')]; if (u) t.style.backgroundImage = 'url("' + u + '")'; }); });

    var again = function () { render(el, x, st); };
    el.onclick = function (e) {
      var o = e.target.closest('[data-off]'); if (o) { st.off = +o.getAttribute('data-off'); again(); return; }
      var t = e.target.closest('[data-tab]'); if (t && x.go) { x.go(t.getAttribute('data-tab')); return; }
      var r = e.target.closest('[data-row]'); if (r) { var row = rows.filter(function (z) { return z.id === r.getAttribute('data-row'); })[0]; if (row) (row.kind === 'miles' ? tripSheet : view)(row); return; }
      var p = e.target.closest('[data-paid]'); if (p) { paid(bills.filter(function (b) { return b.id === p.getAttribute('data-paid'); })[0]); return; }
      var be = e.target.closest('[data-billed]'); if (be) { billSheet(bills.filter(function (b) { return b.id === be.getAttribute('data-billed'); })[0]); return; }
      var yr = e.target.closest('[data-year]'); if (yr) { yearDownload(+yr.getAttribute('data-year')); return; }
    };
    var file = el.querySelector('#mxFile');
    el.querySelector('#mxSnap').onclick = function () {
      if (!pro && left <= 0) { alert('Free pages keep 10 receipts a month. Pro has no limit.'); return; }
      file.value = ''; file.click();
    };
    file.onchange = function () { if (file.files && file.files[0]) edit({ kind: 'out', on_date: today() }, file.files[0]); };
    var inB = el.querySelector('#mxIn'); if (inB) inB.onclick = function () { edit({ kind: 'in', on_date: today() }); };
    var bB = el.querySelector('#mxBill'); if (bB) bB.onclick = function () { billSheet(null); };
    var tB = el.querySelector('#mxTrip'); if (tB) tB.onclick = function () { tripSheet(null); };

    // ----- sheets -----
    function sheet(html, onClose) {
      var w = document.createElement('div'); w.className = 'mx-sh'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      w.innerHTML = '<div class="in">' + html + '</div>'; document.body.appendChild(w);
      var back = document.activeElement, close = function () { w.remove(); document.removeEventListener('keydown', esc1); if (back && back.focus) back.focus(); if (onClose) onClose(); };
      var esc1 = function (ev) { if (ev.key === 'Escape') close(); };
      document.addEventListener('keydown', esc1);
      w.addEventListener('click', function (ev) { if (ev.target === w) close(); });
      setTimeout(function () { var f = w.querySelector('input,button,select,textarea'); if (f) f.focus(); }, 30);
      return { w: w, close: close };
    }
    function grpButtons(sel) { return '<div class="mx-gp" role="group" aria-label="Tax group">' + GRP.map(function (g) { return '<button type="button" data-g="' + g[0] + '" class="' + (g[0] === sel ? 'on' : '') + '" aria-pressed="' + (g[0] === sel) + '">' + g[1] + '</button>'; }).join('') + '</div>'; }

    // Add or change money out / money in. `file` = a new receipt to read and attach.
    function edit(row, file, onSaved) {
      var isIn = row.kind === 'in', keep = (row.receipts || []).slice(), newFiles = file ? [file] : [], grp = row.grp || null;
      var s = sheet('<h3>' + (row.id ? 'Change ' : '') + (isIn ? 'Money in' : row.id ? 'this receipt' : 'Snap a receipt') + '</h3>' +
        '<div id="mxPh"></div><p class="mx-read wait" id="mxRd" role="status" aria-live="polite"></p>' +
        '<label class="bz-f"><span>' + (isIn ? 'What was it for?' : 'Store or what you bought') + '</span><input id="mxW" maxlength="120" value="' + esc(row.what || '') + '" placeholder="' + (isIn ? 'Brake job, cash customer' : 'Example Auto Parts') + '"></label>' +
        '<div class="mx-two"><label class="bz-f"><span>Amount</span><input id="mxA" inputmode="decimal" value="' + (row.amount != null ? esc(String(row.amount)) : '') + '" placeholder="$186.42"></label>' +
        '<label class="bz-f"><span>Date</span><input id="mxD" type="date" value="' + esc(row.on_date || today()) + '" max="' + today() + '"></label></div>' +
        (isIn ? '' : '<span style="display:block;font-weight:700;font-size:13px;color:#E3E9F4">Tax group</span>' + grpButtons(grp)) +
        (isIn ? '' : '<span style="display:block;font-weight:700;font-size:13px;color:#E3E9F4;margin-top:8px">Receipts (up to 5)</span><div class="mx-thumbs" id="mxTh"></div><button type="button" class="bz-btn soft bz-small" id="mxMore">+ Add another photo or PDF</button><input type="file" id="mxF2" class="mx-hid" accept="image/*,application/pdf" aria-label="Add a receipt file">') +
        '<label class="bz-f" style="margin-top:10px"><span>Note (optional)</span><input id="mxN" maxlength="300" value="' + esc(row.note || '') + '"></label>' +
        '<div class="bz-msg" id="mxM" role="status" aria-live="polite"></div>' +
        '<div class="acts"><button type="button" class="bz-btn" id="mxSave" style="flex:1;justify-content:center">Save</button>' + (row.id ? '<button type="button" class="bz-btn red" id="mxDel">Remove</button>' : '') + '<button type="button" class="bz-btn soft" id="mxX">Cancel</button></div>' +
        '<p class="mx-fine">Private to your business. ' + (pro ? 'Read on your device; the picture isn’t sent anywhere to be read.' : 'With Pro, the phone reads the receipt for you.') + '</p>');
      var w = s.w, q1 = function (id) { return w.querySelector(id); };
      var drawThumbs = function () {
        var th = q1('#mxTh'); if (!th) return;
        var items = keep.map(function (p, i) { return { p: p, i: i, old: true }; }).concat(newFiles.map(function (f, i) { return { f: f, i: i, old: false }; }));
        th.innerHTML = items.map(function (it, k) { var pdf = it.old ? isPdf(it.p) : it.f.type === 'application/pdf'; return '<span class="th" data-k="' + k + '"' + (!it.old && !pdf ? ' style="background-image:url(' + URL.createObjectURL(it.f) + ')"' : '') + '>' + (pdf ? 'PDF' : '') + '<button type="button" data-rm="' + k + '" aria-label="Remove file ' + (k + 1) + '">✕</button></span>'; }).join('');
        var olds = items.filter(function (it) { return it.old && !isPdf(it.p); });
        if (olds.length) signed(sb, olds.map(function (it) { return it.p; })).then(function (m) { olds.forEach(function (it) { var n = th.querySelector('[data-k="' + items.indexOf(it) + '"]'); if (n && m[it.p]) n.style.backgroundImage = 'url("' + m[it.p] + '")'; }); });
        var mb = q1('#mxMore'); if (mb) mb.hidden = items.length >= 5;
        th.onclick = function (ev) { var b = ev.target.closest('[data-rm]'); if (!b) return; var k = +b.getAttribute('data-rm'); if (k < keep.length) keep.splice(k, 1); else newFiles.splice(k - keep.length, 1); drawThumbs(); };
      };
      drawThumbs();
      var ph = q1('#mxPh'), rd = q1('#mxRd');
      if (file) {
        if (file.type === 'application/pdf') ph.innerHTML = '<div class="ph"><span class="pdf">PDF: ' + esc(file.name) + '</span></div>';
        else ph.innerHTML = '<div class="ph"><img alt="Your receipt" src="' + URL.createObjectURL(file) + '"></div>';
        if (pro && /^image\//.test(file.type)) {
          rd.textContent = 'Reading your receipt… (the first time takes a little longer)';
          ocrWorker().then(function (wk) { return prep(file).then(function (c) { return wk.recognize(c); }); }).then(function (res) {
            if (!w.isConnected) return;
            var g = parseReceipt(res && res.data && res.data.text), got = 0;
            if (g.store && !q1('#mxW').value) { q1('#mxW').value = g.store; got++; }
            if (g.amount != null && !q1('#mxA').value) { q1('#mxA').value = g.amount.toFixed(2); got++; }
            if (g.date) { q1('#mxD').value = g.date; got++; }
            if (g.grp && !grp) { grp = g.grp; w.querySelectorAll('[data-g]').forEach(function (b) { var on = b.getAttribute('data-g') === grp; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
            rd.className = got ? 'mx-read' : 'mx-read bad';
            rd.textContent = got >= 2 ? '✓ We read it. Check it and tap Save.' : got ? 'We read part of it. Please fill in the rest.' : 'We couldn’t read this one. Please type the amount.';
          }).catch(function () { if (w.isConnected) { rd.className = 'mx-read bad'; rd.textContent = 'We couldn’t read this one. Please type the amount.'; } });
        } else if (!pro) { rd.className = 'mx-read wait'; rd.textContent = 'Type the store and amount. With Pro, the phone reads it for you.'; }
      }
      w.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { grp = b.getAttribute('data-g'); w.querySelectorAll('[data-g]').forEach(function (z) { var on = z === b; z.classList.toggle('on', on); z.setAttribute('aria-pressed', on); }); }; });
      var f2 = q1('#mxF2'); if (f2) { q1('#mxMore').onclick = function () { f2.value = ''; f2.click(); }; f2.onchange = function () { if (f2.files[0]) { newFiles.push(f2.files[0]); drawThumbs(); } }; }
      q1('#mxX').onclick = s.close;
      var del = q1('#mxDel'); if (del) del.onclick = async function () {
        if (!confirm('Remove this ' + (isIn ? 'money in' : 'receipt') + '? Its files are removed too.')) return;
        var d = await sb.from('business_money').delete().eq('id', row.id);
        if (d.error) { q1('#mxM').className = 'bz-msg bad'; q1('#mxM').textContent = errText(d.error); return; }
        if ((row.receipts || []).length) try { sb.storage.from(BUCKET).remove(row.receipts).catch(function () {}); } catch (e) {}
        s.close(); again();
      };
      q1('#mxSave').onclick = async function () {
        var m = q1('#mxM'), what = q1('#mxW').value.trim(), amt = num(q1('#mxA').value), btn = this;
        if (!what) { m.className = 'bz-msg bad'; m.textContent = isIn ? 'Please say what it was for.' : 'Please add the store or what you bought.'; q1('#mxW').focus(); return; }
        if (amt == null) { m.className = 'bz-msg bad'; m.textContent = 'Please add the amount.'; q1('#mxA').focus(); return; }
        btn.disabled = true; m.className = 'bz-msg'; m.textContent = newFiles.length ? 'Saving your receipt…' : 'Saving…';
        try {
          var paths = keep.slice();
          for (var i = 0; i < newFiles.length; i++) paths.push(await put(sb, cur.id, newFiles[i], x.shrink));
          var rec = { business_id: cur.id, kind: row.kind, what: what, amount: amt, on_date: q1('#mxD').value || today(), grp: isIn ? null : (grp || 'other'), note: q1('#mxN').value.trim() || null, receipts: paths };
          var r = row.id ? await sb.from('business_money').update(rec).eq('id', row.id) : await sb.from('business_money').insert(rec);
          if (r.error) { if (newFiles.length) try { sb.storage.from(BUCKET).remove(paths.slice(keep.length)).catch(function () {}); } catch (e) {} throw r.error; }
          var gone = (row.receipts || []).filter(function (p) { return keep.indexOf(p) < 0; }); if (gone.length) try { sb.storage.from(BUCKET).remove(gone).catch(function () {}); } catch (e) {}
          if (onSaved) await onSaved();
          s.close(); again();
        } catch (e) { btn.disabled = false; m.className = 'bz-msg bad'; m.textContent = errText(e); }
      };
    }

    // Tap a receipt: see it big.
    async function view(row) {
      var rc = row.receipts || [];
      if (row.kind === 'in' || !rc.length) { edit(row); return; }
      var s = sheet('<h3>' + esc(row.what) + ' · ' + (money(row.amount) || '') + '</h3><p class="mx-fine" style="margin:0 0 8px">' + esc(shortDay(row.on_date)) + ' · ' + esc(GNAME[row.grp] || 'Other') + (row.by_name ? ' · added by ' + esc(row.by_name === 'Owner' ? 'the owner' : row.by_name) : '') + '</p><div class="mx-view" id="mxV"><p class="mx-fine">Loading…</p></div>' +
        '<div class="acts"><button type="button" class="bz-btn" id="mxE">Change</button><button type="button" class="bz-btn soft" id="mxX">Close</button></div>');
      var m = await signed(sb, rc);
      s.w.querySelector('#mxV').innerHTML = rc.map(function (p, i) { var u = m[p]; if (!u) return '<p class="mx-fine">This file didn’t load.</p>'; return isPdf(p) ? '<p><a class="bz-btn soft" href="' + u + '" target="_blank" rel="noopener">Open PDF ' + (i + 1) + '</a></p>' : '<img alt="Receipt ' + (i + 1) + '" src="' + u + '" style="margin-bottom:8px"><p style="margin:0 0 10px"><a class="ps-link" href="' + u + '" download>Download</a></p>'; }).join('');
      s.w.querySelector('#mxX').onclick = s.close;
      s.w.querySelector('#mxE').onclick = function () { s.close(); edit(row); };
    }

    function billSheet(b) {
      b = b || { kind: 'bill', often: 'monthly', remind_days: 3, on_date: '' };
      var s = sheet('<h3>' + (b.id ? 'Change this bill' : 'Add a bill') + '</h3>' +
        '<label class="bz-f"><span>What is it?</span><input id="bW" maxlength="120" value="' + esc(b.what || '') + '" placeholder="Shop rent"></label>' +
        '<div class="mx-two"><label class="bz-f"><span>Amount (optional)</span><input id="bA" inputmode="decimal" value="' + (b.amount != null ? esc(String(b.amount)) : '') + '" placeholder="$1,500"></label><label class="bz-f"><span>Next due date</span><input id="bD" type="date" value="' + esc(b.on_date || '') + '"></label></div>' +
        '<div class="mx-two"><label class="bz-f"><span>How often</span><select id="bO">' + [['monthly', 'Every month'], ['yearly', 'Every year'], ['once', 'Just once']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === b.often ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="bz-f"><span>Remind me</span><select id="bR">' + [[1, '1 day before'], [3, '3 days before'], [7, '1 week before'], [14, '2 weeks before']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (b.remind_days == null ? 3 : b.remind_days) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
        '<p style="margin:-2px 0 12px;font-size:13px;color:#C9D3E6">We’ll email you that morning, and it shows here as due. Turn off emails in Settings.</p>' + '<span style="display:block;font-weight:700;font-size:13px;color:#E3E9F4">Tax group</span>' + grpButtons(b.grp) +
        '<div class="bz-msg" id="bM" role="status" aria-live="polite"></div><div class="acts"><button type="button" class="bz-btn" id="bS" style="flex:1;justify-content:center">Save</button>' + (b.id ? '<button type="button" class="bz-btn red" id="bX2">Remove</button>' : '') + '<button type="button" class="bz-btn soft" id="bX">Cancel</button></div>');
      var w = s.w, g = b.grp || null;
      w.querySelectorAll('[data-g]').forEach(function (z) { z.onclick = function () { g = z.getAttribute('data-g'); w.querySelectorAll('[data-g]').forEach(function (y) { var on = y === z; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); }; });
      w.querySelector('#bX').onclick = s.close;
      var rm = w.querySelector('#bX2'); if (rm) rm.onclick = async function () { if (!confirm('Remove this bill?')) return; await sb.from('business_money').delete().eq('id', b.id); s.close(); again(); };
      w.querySelector('#bS').onclick = async function () {
        var m = w.querySelector('#bM'), what = w.querySelector('#bW').value.trim(), d = w.querySelector('#bD').value;
        if (!what || !d) { m.className = 'bz-msg bad'; m.textContent = 'Please add what it is and the next due date.'; return; }
        var rec = { business_id: cur.id, kind: 'bill', what: what, amount: num(w.querySelector('#bA').value), on_date: d, often: w.querySelector('#bO').value, remind_days: +w.querySelector('#bR').value, grp: g || 'other' };
        var r = b.id ? await sb.from('business_money').update(rec).eq('id', b.id) : await sb.from('business_money').insert(rec);
        if (r.error) { m.className = 'bz-msg bad'; m.textContent = errText(r.error); return; }
        s.close(); again();
      };
    }
    // Paid: goes in receipts (a receipt without a file yet), then the bill moves to its next date.
    function paid(b) {
      if (!b) return;
      edit({ kind: 'out', what: b.what, amount: b.amount, on_date: today() > b.on_date ? b.on_date : today(), grp: b.grp, note: 'Bill paid' }, null, async function () {
        if (b.often === 'once') await sb.from('business_money').delete().eq('id', b.id); else await sb.from('business_money').update({ on_date: addOften(b.on_date, b.often) }).eq('id', b.id);
      });
    }

    function tripSheet(r) {
      r = r || { kind: 'miles', on_date: today() };
      var s = sheet('<h3>' + (r.id ? 'Change this trip' : 'Add a work trip') + '</h3>' +
        '<label class="bz-f"><span>Where to, or what for</span><input id="tW" maxlength="120" value="' + esc(r.what || '') + '" placeholder="Tow from Marietta to the shop"></label>' +
        '<div class="mx-two"><label class="bz-f"><span>Date</span><input id="tD" type="date" value="' + esc(r.on_date || today()) + '" max="' + today() + '"></label><label class="bz-f"><span>Miles</span><input id="tM" inputmode="decimal" value="' + (r.miles != null ? esc(String(r.miles)) : '') + '" placeholder="24"></label></div>' +
        '<p class="mx-fine" style="margin:0 0 6px">Or use the odometer:</p><div class="mx-two"><label class="bz-f"><span>Start</span><input id="tS" inputmode="numeric" placeholder="88,410"></label><label class="bz-f"><span>End</span><input id="tE" inputmode="numeric" placeholder="88,434"></label></div>' +
        '<div class="bz-msg" id="tMsg" role="status" aria-live="polite"></div><div class="acts"><button type="button" class="bz-btn" id="tSave" style="flex:1;justify-content:center">Save</button>' + (r.id ? '<button type="button" class="bz-btn red" id="tDel">Remove</button>' : '') + '<button type="button" class="bz-btn soft" id="tX">Cancel</button></div>');
      var w = s.w, calc = function () { var a = num(w.querySelector('#tS').value), b2 = num(w.querySelector('#tE').value); if (a != null && b2 != null && b2 > a) w.querySelector('#tM').value = Math.round((b2 - a) * 10) / 10; };
      w.querySelector('#tS').oninput = calc; w.querySelector('#tE').oninput = calc;
      w.querySelector('#tX').onclick = s.close;
      var dl = w.querySelector('#tDel'); if (dl) dl.onclick = async function () { if (!confirm('Remove this trip?')) return; await sb.from('business_money').delete().eq('id', r.id); s.close(); again(); };
      w.querySelector('#tSave').onclick = async function () {
        var m = w.querySelector('#tMsg'), what = w.querySelector('#tW').value.trim(), mi = num(w.querySelector('#tM').value);
        if (!what || mi == null) { m.className = 'bz-msg bad'; m.textContent = 'Please add where to and the miles.'; return; }
        var rec = { business_id: cur.id, kind: 'miles', what: what, miles: mi, on_date: w.querySelector('#tD').value || today() };
        var q2 = r.id ? await sb.from('business_money').update(rec).eq('id', r.id) : await sb.from('business_money').insert(rec);
        if (q2.error) { m.className = 'bz-msg bad'; m.textContent = errText(q2.error); return; }
        s.close(); again();
      };
    }

    // Year download: spreadsheet (CSV) + every receipt, in one ZIP.
    async function yearDownload(y) {
      var m = el.querySelector('#mxYm'); m.className = 'bz-msg'; m.textContent = 'Getting ' + y + ' ready…';
      try {
        var a = await sb.from('business_money').select('*').eq('business_id', cur.id).neq('kind', 'bill').gte('on_date', y + '-01-01').lt('on_date', (y + 1) + '-01-01').order('on_date', { ascending: true }).limit(5000);
        var sq2 = await sb.from('business_sales').select('*').eq('business_id', cur.id).gte('day', y + '-01-01').lt('day', (y + 1) + '-01-01').order('day', { ascending: true });
        var list = a.data || [], sl = sq2.data || [];
        if (!list.length && !sl.length) { m.className = 'bz-msg bad'; m.textContent = 'Nothing saved for ' + y + ' yet.'; return; }
        if (!window.JSZip) await load('/assets/ocr/jszip.min.js');
        var zip = new window.JSZip(), cell = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        var csv = [['Date', 'Type', 'What', 'Tax group', 'Amount', 'Miles', 'Note', 'Added by', 'Receipt files']];
        var used = {}, fname = function (r, p, i) { var base = (r.on_date + ' ' + r.what).replace(/[^\w\- ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || r.on_date; var ext = isPdf(p) ? '.pdf' : '.jpg', n = 'receipts/' + base + (i ? ' ' + (i + 1) : '') + ext, k = 1; while (used[n]) n = 'receipts/' + base + ' (' + (++k) + ')' + ext; used[n] = 1; return n; };
        var fails = 0;
        for (var i = 0; i < list.length; i++) {
          var r = list[i], names = [];
          for (var j = 0; j < (r.receipts || []).length; j++) {
            var p = r.receipts[j], dl = await sb.storage.from(BUCKET).download(p);
            if (dl.error || !dl.data) { fails++; continue; }
            var nm = fname(r, p, j); zip.file(nm, dl.data); names.push(nm.replace('receipts/', ''));
          }
          csv.push([r.on_date, { out: 'Money out', in: 'Money in', miles: 'Work miles' }[r.kind] || r.kind, r.what, r.kind === 'out' ? (GNAME[r.grp] || 'Other') : '', r.amount != null ? (r.kind === 'out' ? -r.amount : r.amount).toFixed(2) : '', r.miles != null ? r.miles : '', r.note || '', r.by_name || '', names.join('; ')]);
        }
        sl.forEach(function (s2) { csv.push([s2.day, 'Money in (Carvessa)', s2.note || 'Customer from Carvessa', '', s2.amount != null ? Number(s2.amount).toFixed(2) : '', '', 'From Business HQ › Sales', '', '']); });
        csv.sort(function (p1, p2) { return p1 === csv[0] ? -1 : p2 === csv[0] ? 1 : String(p1[0]).localeCompare(String(p2[0])); });
        zip.file(cur.name.replace(/[^\w\- ]+/g, '').trim().slice(0, 40) + ' money ' + y + '.csv', '\ufeff' + csv.map(function (rw) { return rw.map(cell).join(','); }).join('\r\n'));
        zip.file('README.txt', 'Money in and out for ' + y + ' from Carvessa Business HQ.\r\nAn estimate to help you and your tax preparer. Not official books and not tax advice.\r\nAmounts in "Money out" are negative. Receipt files are in the receipts folder, named by date and what it was.\r\n');
        var blob = await zip.generateAsync({ type: 'blob' }), u = URL.createObjectURL(blob), aEl = document.createElement('a');
        aEl.href = u; aEl.download = 'Carvessa money ' + y + '.zip'; document.body.appendChild(aEl); aEl.click(); aEl.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        m.className = 'bz-msg good'; m.textContent = 'Downloaded: ' + (csv.length - 1) + ' lines' + (fails ? '. ' + fails + ' receipt file' + (fails === 1 ? '' : 's') + ' didn’t load; try again later.' : ' and every receipt.');
      } catch (e) { m.className = 'bz-msg bad'; m.textContent = 'That didn’t download. Please try again.'; }
    }
  }

  async function signed(sb, paths) {
    var out = {}; paths = paths.filter(Boolean); if (!paths.length) return out;
    try { var r = await sb.storage.from(BUCKET).createSignedUrls(paths, 3600); (r.data || []).forEach(function (d) { if (d && d.signedUrl) out[d.path] = d.signedUrl; }); } catch (e) {}
    return out;
  }
  async function put(sb, bid, f, shrink) {
    var pdf = f.type === 'application/pdf';
    if (pdf && f.size > 10485760) throw new Error('That PDF is over 10 MB.');
    var blob = pdf ? f : await shrink(f, 2000);
    var path = bid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + (pdf ? '.pdf' : '.jpg');
    var r = await sb.storage.from(BUCKET).upload(path, blob, { contentType: pdf ? 'application/pdf' : 'image/jpeg', upsert: false });
    if (r.error) throw r.error;
    return path;
  }
})();
