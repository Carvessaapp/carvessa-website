/* Carvessa Nights (picture 337, Dec 2, 2026, Loudjier: 'build'). Our own holiday shows in the night footer city, every year.
   Four signatures: the gold V, Vessa (our car) with a holiday prop, the city spelling a word with its windows, and a tap
   surprise. New Year countdown in the visitor's own time zone. Runs only in the footer; nothing is saved on a server
   (the Holiday Passport lives in this browser only). Preview: ?night=<id> or ?nightdate=2026-12-31T23:59:50 */
(function () {
  'use strict';
  var W = 1600, G = 360, NS = 'http://www.w3.org/2000/svg', ES = document.documentElement.lang === 'es';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function qp(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]+)')); return m ? decodeURIComponent(m[1]) : null; }
  var OFF = 0, fake = qp('nightdate'); if (fake) { var t = Date.parse(fake); if (!isNaN(t)) OFF = t - Date.now(); }
  function now() { return new Date(Date.now() + OFF); }
  function ymd(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function day(y, m, dd) { return new Date(y, m - 1, dd); }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function nth(y, m, wd, n) { var d = day(y, m, 1); while (d.getDay() !== wd) d = add(d, 1); return add(d, 7 * (n - 1)); }
  function last(y, m, wd) { var d = day(y, m + 1, 0); while (d.getDay() !== wd) d = add(d, -1); return d; }
  // Dates that move every year (2026–2027 checked against university interfaith calendars; 2028–2030 to re-check each year).
  var MOVE = {
    lunar: { 2026: '2-17', 2027: '2-6', 2028: '1-26', 2029: '2-13', 2030: '2-3' },
    easter: { 2026: '4-5', 2027: '3-28', 2028: '4-16', 2029: '4-1', 2030: '4-21' },
    ramadan: { 2026: '2-18', 2027: '2-8', 2028: '1-28', 2029: '1-16', 2030: '1-6' },
    eid: { 2026: '3-20', 2027: '3-10', 2028: '2-27', 2029: '2-14', 2030: '2-5' },
    diwali: { 2026: '11-8', 2027: '10-29', 2028: '10-17', 2029: '11-5', 2030: '10-26' },
    hanukkah: { 2026: '12-4', 2027: '12-24', 2028: '12-12', 2029: '12-1', 2030: '12-20' }
  };
  function mv(k, y) { var v = MOVE[k][y]; if (!v) return null; v = v.split('-'); return day(y, +v[0], +v[1]); }
  var NAME = { newyear: ['New Year', 'Año Nuevo'], mlk: ['Martin Luther King Jr. Day', 'Día de Martin Luther King Jr.'], lunar: ['Lunar New Year', 'Año Nuevo Lunar'],
    valentines: ['Valentine’s Day', 'San Valentín'], stpatrick: ['St. Patrick’s Day', 'San Patricio'], ramadan: ['Ramadan', 'Ramadán'], eid: ['Eid', 'Eid'],
    easter: ['Easter', 'Pascua'], cinco: ['Cinco de Mayo', 'Cinco de Mayo'], memorial: ['Memorial Day', 'Día de los Caídos'], juneteenth: ['Juneteenth', 'Juneteenth'],
    july4: ['July 4th', '4 de Julio'], diwali: ['Diwali', 'Diwali'], halloween: ['Halloween', 'Halloween'], thanksgiving: ['Thanksgiving', 'Acción de Gracias'],
    hanukkah: ['Hanukkah', 'Janucá'], christmas: ['Christmas', 'Navidad'], kwanzaa: ['Kwanzaa', 'Kwanzaa'] };
  function nm(id) { return NAME[id][ES ? 1 : 0]; }
  // Windows [from, to] for a year, in order of priority (first match wins).
  function list(y) {
    var L = [], push = function (id, a, b) { if (a && b) L.push({ id: id, a: a, b: b }); };
    push('newyear', day(y, 1, 1), day(y, 1, 1)); push('newyear', day(y, 12, 31), day(y, 12, 31));
    push('halloween', day(y, 10, 31), day(y, 10, 31)); // Halloween night always wins (Diwali can fall on it, e.g. 2027)
    var e = mv('eid', y); push('eid', e, e && add(e, 2));
    var ln = mv('lunar', y); push('lunar', ln && add(ln, -1), ln && add(ln, 6));
    var m = nth(y, 1, 1, 3); push('mlk', add(m, -2), m);
    push('valentines', day(y, 2, 7), day(y, 2, 14));
    push('stpatrick', day(y, 3, 14), day(y, 3, 17));
    var es = mv('easter', y); push('easter', es && add(es, -6), es && add(es, 1));
    var r = mv('ramadan', y); push('ramadan', r, e && add(e, -1));
    push('cinco', day(y, 5, 1), day(y, 5, 5));
    var md = last(y, 5, 1); push('memorial', add(md, -2), md);
    push('juneteenth', day(y, 6, 17), day(y, 6, 19));
    push('july4', day(y, 7, 1), day(y, 7, 4));
    var dw = mv('diwali', y); push('diwali', dw && add(dw, -2), dw && add(dw, 2));
    push('halloween', day(y, 10, 15), day(y, 10, 31));
    var tg = nth(y, 11, 4, 4); push('thanksgiving', add(tg, -6), add(tg, 1));
    push('christmas', day(y, 12, 1), day(y, 12, 25));
    push('kwanzaa', day(y, 12, 26), day(y, 12, 30));
    return L;
  }
  function active(d) { var t = ymd(d), L = list(d.getFullYear()); for (var i = 0; i < L.length; i++) if (t >= L[i].a && t <= L[i].b) return L[i]; return null; }
  function upcoming(d) { var t = ymd(d), best = null; [d.getFullYear(), d.getFullYear() + 1].forEach(function (y) { list(y).forEach(function (h) { var n = Math.round((h.a - t) / 864e5); if (n > 0 && n <= 7 && h.id !== 'newyear' && (!best || n < best.n)) best = { id: h.id, n: n }; }); }); return best; }
  function hanukkahNight(d) { var h = mv('hanukkah', d.getFullYear()); if (!h) return 0; var n = Math.round((ymd(d) - h) / 864e5) + 1; return n >= 1 && n <= 8 ? n : 0; }

  // ---------- drawing helpers (SVG strings in the city's 1600 x 400 space) ----------
  var R = (function (s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(20261202);
  function f1(n) { return Math.round(n * 10) / 10; }
  var TAP = 0;
  function burst(cx, cy, r, cols, n, delay) { if (!TAP) { cy = Math.max(cy + 70, 130); r = Math.min(r, 70); } var s = '<g class="nfw" style="animation-delay:' + (delay || 0) + 's;transform-origin:' + cx + 'px ' + cy + 'px">'; n = n || 18;
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n, c = cols[i % cols.length], x1 = cx + Math.cos(a) * r * .25, y1 = cy + Math.sin(a) * r * .25, x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r;
      s += '<path d="M' + f1(x1) + ' ' + f1(y1) + 'L' + f1(x2) + ' ' + f1(y2) + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="' + f1(x2) + '" cy="' + f1(y2) + '" r="2.4" fill="' + c + '"/>'; }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(r * .35) + '" fill="' + cols[0] + '" opacity=".14"/></g>'; }
  function vburst(cx, cy, s, delay) { return '<g class="nfw" style="animation-delay:' + delay + 's;transform-origin:' + cx + 'px ' + cy + 'px">' + gv(cx, cy, s, 1) + burst(cx, cy, 34 * s / 1.6, ['#E8C985', '#FFF3D1'], 16, 0).replace('class="nfw"', 'class=""') + '</g>'; }
  function gv(x, y, s, glow) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (glow ? ' filter="url(#ngl)"' : '') + '><polygon points="-10,-9.2 -4.6,-9.2 0.4,4.8 -2,9.2" fill="#E8C985"/><polygon points="10,-9.2 4.6,-9.2 -0.4,4.8 2,9.2" fill="#E8C985"/></g>'; }
  function strand(x1, x2, y, sag, cols, step) { var s = '<path d="M' + x1 + ' ' + y + 'Q' + ((x1 + x2) / 2) + ' ' + (y + sag * 2) + ' ' + x2 + ' ' + y + '" stroke="#0B1426" stroke-width="1" fill="none"/>', n = Math.floor((x2 - x1) / (step || 15));
    for (var i = 0; i <= n; i++) { var t = i / n, x = x1 + (x2 - x1) * t, yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y, c = cols[i % cols.length];
      s += '<circle class="nbulb" style="animation-delay:' + f1((i % 5) * .4) + 's" cx="' + f1(x) + '" cy="' + f1(yy + 3) + '" r="2.6" fill="' + c + '"/><circle cx="' + f1(x) + '" cy="' + f1(yy + 3) + '" r="6" fill="' + c + '" opacity=".16"/>'; }
    return s; }
  function strands(cols, count, y) { var s = '', seg = W / Math.max(1, count); for (var i = 0; i < count; i++) s += strand(Math.round(i * seg), Math.round((i + 1) * seg), y || G - 40, 10, cols, 16); return s; }
  function heart(x, y, s, c) { return '<path transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + f1(s) + ')" d="M0 4 C-6 -3 -12 3 0 12 C12 3 6 -3 0 4Z" fill="' + c + '"/>'; }
  function floaters(make, n, top, bottom) { var a = '', i; for (i = 0; i < n; i++) a += make(R() * W, top + R() * (bottom - top), i); return '<g class="nrise">' + a + '<g transform="translate(0 420)">' + a + '</g></g>'; }
  function fallers(make, n) { var a = '', i; for (i = 0; i < n; i++) a += make(R() * W, R() * 400, i); return '<g class="nfall">' + a + '<g transform="translate(0 -400)">' + a + '</g></g>'; }
  function moon(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 1.9) + '" fill="' + c + '" opacity=".12"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function crescent(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="44" fill="#F6E3A8" opacity=".1"/><circle cx="' + x + '" cy="' + y + '" r="20" fill="#F6E3A8"/><circle cx="' + (x + 8) + '" cy="' + (y - 5) + '" r="17" fill="#13203C"/><path d="M' + (x + 27) + ' ' + (y - 14) + 'l2.2 5h5.4l-4.4 3.2 1.7 5.2-4.9-3.2-4.9 3.2 1.7-5.2-4.4-3.2h5.4z" fill="#F6E3A8"/>'; }
  function bat(x, y, s) { return '<path transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + s + ')" d="M0 0 Q-6 -6 -14 -2 Q-10 0 -11 4 Q-6 1 -3 4 Q-1 1 0 3 Q1 1 3 4 Q6 1 11 4 Q10 0 14 -2 Q6 -6 0 0Z" fill="#090D1A"/>'; }
  function pumpkin(x, s) { return '<g transform="translate(' + x + ' ' + (G - 8 * s) + ') scale(' + s + ')"><ellipse rx="10" ry="8" fill="#F28C28"/><path d="M-1 -8 q2 -5 5 -5" stroke="#3E6B2E" stroke-width="2" fill="none"/><path d="M-5 -2 l2 -3 2 3z M1 -2 l2 -3 2 3z M-5 3 q5 4 10 0 l-2 1 -2 -1 -2 1 -2 -1z" fill="#FFD66B"/></g>'; }
  function leaf(x, y, i) { var c = ['#E07A2E', '#C8433B', '#E8B04A', '#B5651D'][i % 4]; return '<ellipse transform="rotate(' + Math.round(R() * 180) + ' ' + f1(x) + ' ' + f1(y) + ')" cx="' + f1(x) + '" cy="' + f1(y) + '" rx="5" ry="2.6" fill="' + c + '"/>'; }
  function flake(x, y) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(1 + R() * 1.8) + '" fill="#fff" opacity="' + f1(.5 + R() * .5) + '"/>'; }
  function lantern(x, y, c) { return '<path d="M' + x + ' ' + (y - 12) + 'v6" stroke="#0B1426"/><ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="9" ry="10" fill="' + c + '"/><rect x="' + (x - 5) + '" y="' + (y - 7) + '" width="10" height="3" fill="#E5C887"/><rect x="' + (x - 5) + '" y="' + (y + 12) + '" width="10" height="3" fill="#E5C887"/><ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="17" ry="17" fill="' + c + '" opacity=".15"/>'; }
  function lanternRow(c, y) { var s = ''; for (var x = 60; x < W; x += 180) s += '<path d="M' + (x - 90) + ' ' + (y - 14) + 'Q' + x + ' ' + (y - 2) + ' ' + (x + 90) + ' ' + (y - 14) + '" stroke="#0B1426" fill="none"/>' + lantern(x, y, c); return s; }
  function skyLantern(x, y) { var r = 4 + R() * 5; return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(r * .8) + '" ry="' + f1(r) + '" fill="#FFB347"/><ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(r * 2.4) + '" ry="' + f1(r * 2.4) + '" fill="#FFB347" opacity=".14"/>'; }
  function candles(x, cols, lit, tall) { var n = cols.length, sp = 7, w = (n - 1) * sp, s = '<path d="M' + (x - 4) + ' ' + G + 'v-20h8v20z" fill="#9AA6BD"/><path d="M' + (x - w / 2) + ' ' + (G - 20) + 'h' + w + 'v3h-' + w + 'z" fill="#9AA6BD"/>';
    for (var i = 0; i < n; i++) { var cx = x - w / 2 + i * sp, h = (tall && i === (n - 1) / 2) ? 20 : 14, on = lit(i); s += '<rect x="' + (cx - 1.6) + '" y="' + (G - 20 - h) + '" width="3.2" height="' + h + '" fill="' + cols[i] + '"/>';
      if (on) s += '<path class="nflame" d="M' + cx + ' ' + (G - 20 - h - 7) + 'q3 4 0 6q-3 -2 0 -6z" fill="#FFD66B"/><circle cx="' + cx + '" cy="' + (G - 20 - h - 4) + '" r="6" fill="#FFD66B" opacity=".18"/>'; }
    return s; }
  function diyas() { var s = ''; for (var x = 30; x < W; x += 46) s += '<path d="M' + (x - 6) + ' ' + (G - 3) + 'q6 6 12 0z" fill="#C8723B"/><path class="nflame" d="M' + x + ' ' + (G - 12) + 'q3 4 0 8q-3 -3 0 -8z" fill="#FFC24A"/><circle cx="' + x + '" cy="' + (G - 8) + '" r="9" fill="#FFC24A" opacity=".16"/>'; return s; }
  function rangoli(x) { var s = '', cols = ['#FF5A8A', '#FFC24A', '#4ADE80', '#7CB8FF', '#C084FC']; for (var i = 0; i < 5; i++) s += '<ellipse cx="' + x + '" cy="' + (G + 12) + '" rx="' + (30 - i * 5) + '" ry="' + (9 - i * 1.6) + '" fill="none" stroke="' + cols[i] + '" stroke-width="2"/>'; return s; }
  function picado(y) { var s = '', cols = ['#FF5A8A', '#FFC24A', '#4ADE80', '#7CB8FF', '#C084FC', '#FF8A3D'];
    for (var x = 0; x < W; x += 400) { s += '<path d="M' + x + ' ' + y + 'Q' + (x + 200) + ' ' + (y + 30) + ' ' + (x + 400) + ' ' + y + '" stroke="#0B1426" fill="none"/>';
      for (var i = 0; i < 14; i++) { var t = (i + .5) / 14, px = x + 400 * t, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + 30) + t * t * y; s += '<path class="nflag" style="transform-origin:' + f1(px) + 'px ' + f1(py) + 'px" d="M' + f1(px - 11) + ' ' + f1(py) + 'h22v18l-5.5 -4 -5.5 4 -5.5 -4 -5.5 4z" fill="' + cols[i % 6] + '" opacity=".92"/>'; } }
    return s; }
  function flags() { var s = ''; [.08, .33, .47, .7, .95].forEach(function (f) { var x = Math.round(W * f) + 8; s += '<g class="nflag" style="transform-origin:' + x + 'px ' + (G - 50) + 'px"><rect x="' + x + '" y="' + (G - 56) + '" width="18" height="11" fill="#fff"/><path d="M' + x + ' ' + (G - 56) + 'h18v1.6h-18zM' + x + ' ' + (G - 52.8) + 'h18v1.6h-18zM' + x + ' ' + (G - 49.6) + 'h18v1.6h-18zM' + x + ' ' + (G - 46.4) + 'h18v1.4h-18z" fill="#D9443B"/><rect x="' + x + '" y="' + (G - 56) + '" width="8" height="6" fill="#2B4C9B"/></g>'; }); return s; }
  function flowers() { var s = ''; for (var x = 4; x < W; x += 10 + R() * 14) s += '<circle cx="' + Math.round(x) + '" cy="' + Math.round(G - 3 - R() * 4) + '" r="2.6" fill="' + ['#FF9DB3', '#FFD66B', '#C4B5FD', '#86EFAC', '#7DD3FC'][Math.floor(R() * 5)] + '"/>'; return s; }
  function rainbow() { var s = '', cols = ['#E5463B', '#FF8A3D', '#FFD66B', '#4ADE80', '#5B8CFF', '#C084FC']; cols.forEach(function (c, i) { s += '<path d="M' + (300 + i * 10) + ' ' + G + 'A' + (500 - i * 10) + ' ' + (300 - i * 10) + ' 0 0 1 ' + (1300 - i * 10) + ' ' + G + '" fill="none" stroke="' + c + '" stroke-width="9" opacity=".22"/>'; }); return s; }
  function aurora(c) { return '<path class="ndrift" d="M-200 160 Q200 100 600 150 T1400 130 T1800 140 V220 Q1400 180 1000 220 T200 210 T-200 210Z" fill="url(#nau)" opacity=".9"/><linearGradient id="nau" x1="0" x2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="0"/><stop offset=".5" stop-color="' + c + '" stop-opacity=".18"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient>'; }
  function fog(c) { return '<linearGradient id="nfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity=".42"/></linearGradient><rect class="ndrift" x="-200" y="230" width="' + (W + 400) + '" height="140" fill="url(#nfg)"/>'; }
  function xtree(x) { var s = '<path d="M' + x + ' ' + G + 'v-8h4v8z" fill="#3A2A1A"/><path d="M' + (x + 2) + ' ' + (G - 74) + 'L' + (x - 22) + ' ' + (G - 8) + 'H' + (x + 26) + 'Z" fill="#1F5A3D"/>', cols = ['#FF5A4F', '#FFC24A', '#4ADE80', '#7CB8FF'];
    for (var i = 0; i < 16; i++) { var t = (i + 1) / 17, yy = G - 74 + t * 64, w = t * 22; s += '<circle class="nbulb" style="animation-delay:' + f1(i % 4 * .3) + 's" cx="' + f1(x + 2 + (i % 2 ? w * .6 : -w * .6)) + '" cy="' + f1(yy) + '" r="2.2" fill="' + cols[i % 4] + '"/>'; }
    return s + gv(x + 2, G - 80, .7, 1); }
  // Pixel font for the window words
  var F = { '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111', '3': '11110000010000101110000010000111110', '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110', '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000', '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010001001100',
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101110', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110001100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', Y: '10001100010101000100001000010000100', C: '01110100011000010000100001000101110',
    '♥': '00000010101111111111011100010000000', ' ': '00000000000000000000000000000000000' };
  function spell(word, cx, cell, on) { var ch = word.split(''), cols = ch.length * 6 - 1, w = cols * cell + cell * 2, h = 7 * cell + cell * 3, x0 = Math.round(cx - w / 2), y0 = G - h, s = '<g class="nword"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="#1A2B52" stroke="#2E4780"/>';
    ch.forEach(function (c, i) { var g = F[c] || F[' ']; for (var r = 0; r < 7; r++) for (var k = 0; k < 5; k++) { var lit = g[r * 5 + k] === '1', x = x0 + cell + (i * 6 + k) * cell, y = y0 + cell * 1.5 + r * cell;
      s += '<rect x="' + f1(x + cell * .18) + '" y="' + f1(y + cell * .18) + '" width="' + f1(cell * .64) + '" height="' + f1(cell * .64) + '" rx="1" fill="' + (lit ? on : '#22325A') + '"' + (lit ? ' filter="url(#ngl)"' : '') + '/>'; } });
    return s + '</g>'; }
  var PROP = { tree: '<path d="M22 -4 L28 -22 L34 -4Z" fill="#2E8B57"/><circle cx="26" cy="-10" r="1.3" fill="#FF5A4F"/><circle cx="31" cy="-13" r="1.3" fill="#FFC24A"/><circle cx="29" cy="-7" r="1.3" fill="#7CB8FF"/>' + '<g transform="translate(28 -25) scale(.32)"><polygon points="-10,-9.2 -4.6,-9.2 0.4,4.8 -2,9.2" fill="#E8C985"/><polygon points="10,-9.2 4.6,-9.2 -0.4,4.8 2,9.2" fill="#E8C985"/></g>',
    pumpkin: '<ellipse cx="28" cy="-7" rx="7" ry="5.5" fill="#F28C28"/><path d="M28 -12 q1 -4 3 -4" stroke="#3E6B2E" stroke-width="1.6" fill="none"/><path d="M24.5 -8 l1.5 -2 1.5 2z M28.5 -8 l1.5 -2 1.5 2z" fill="#FFD66B"/>',
    heart: '<path d="M40 -4 V-24" stroke="#C9D2E3" stroke-width=".8"/><path transform="translate(40 -32)" d="M0 4 C-6 -3 -12 3 0 12 C12 3 6 -3 0 4Z" fill="#FF6B8B"/>',
    flag: '<path d="M44 -4 V-26" stroke="#C9D2E3" stroke-width="1"/><rect x="44" y="-26" width="14" height="9" fill="#fff"/><path d="M44 -26h14v1.3h-14zM44 -23.4h14v1.3h-14zM44 -20.8h14v1.3h-14zM44 -18.2h14v1.2h-14z" fill="#D9443B"/><rect x="44" y="-26" width="6" height="5" fill="#2B4C9B"/>',
    lantern: '<path d="M40 -4 V-14" stroke="#C9D2E3" stroke-width=".8"/><ellipse cx="40" cy="-20" rx="6" ry="7" fill="#E5463B"/><rect x="36.5" y="-27" width="7" height="2" fill="#E5C887"/><rect x="36.5" y="-15" width="7" height="2" fill="#E5C887"/>',
    goldlantern: '<path d="M40 -4 V-14" stroke="#C9D2E3" stroke-width=".8"/><ellipse cx="40" cy="-20" rx="6" ry="7" fill="#E8B04A"/><rect x="36.5" y="-27" width="7" height="2" fill="#F6E3A8"/>',
    party: '<path d="M24 -3 L28 -20 L32 -3Z" fill="#C084FC"/><circle cx="28" cy="-21" r="2" fill="#FFD66B"/><path d="M34 -4 q4 -6 8 -2 q4 4 8 -2" stroke="#4ADE80" stroke-width="1.4" fill="none"/>',
    leaves: '<ellipse cx="22" cy="-5" rx="5" ry="2.4" fill="#E07A2E" transform="rotate(-20 22 -5)"/><ellipse cx="30" cy="-6" rx="5" ry="2.4" fill="#C8433B" transform="rotate(15 30 -6)"/><ellipse cx="26" cy="-9" rx="4.5" ry="2.2" fill="#E8B04A"/>',
    clover: '<g fill="#4ADE80"><circle cx="26" cy="-10" r="3"/><circle cx="31" cy="-10" r="3"/><circle cx="28.5" cy="-14" r="3"/></g><path d="M28.5 -8 v5" stroke="#2E8B57" stroke-width="1.4"/>',
    flower: '<g fill="#FF9DB3"><circle cx="26" cy="-9" r="2.6"/><circle cx="31" cy="-9" r="2.6"/><circle cx="28.5" cy="-13" r="2.6"/><circle cx="28.5" cy="-6" r="2.6"/></g><circle cx="28.5" cy="-9.5" r="2" fill="#FFD66B"/>',
    candle: '<rect x="27" y="-14" width="3" height="10" fill="#F6E3A8"/><path d="M28.5 -21q3 4 0 6q-3 -2 0 -6z" fill="#FFD66B"/>',
    sombrero: '<ellipse cx="28" cy="-5" rx="11" ry="2.6" fill="#E8B04A"/><path d="M23 -5 Q28 -16 33 -5Z" fill="#E8B04A"/><path d="M23.5 -7h9" stroke="#E5463B" stroke-width="1.4"/>',
    star: '<path d="M28 -22 l2 4.6h5l-4 3 1.6 4.8-4.6-3-4.6 3 1.6-4.8-4-3h5z" fill="#FFD66B"/>' };

  // ---------- the 18 shows ----------
  // win = window color · word = what the windows spell · prop = Vessa's prop · tap = surprise kind · sky / front = scene touches
  function show(id, d) {
    var yr = d.getFullYear(), Y = String(d.getMonth() === 11 ? yr + 1 : yr);
    var S = {
      newyear: { win: '#FFE08A', word: Y, prop: 'party', tap: 'fireworks' },
      mlk: { win: '#FFD9A0', word: 'DREAM', prop: 'candle', tap: 'stars', calm: 1, front: strands(['#FFE6A3'], 6) },
      lunar: { win: '#FF8A6B', word: 'LUNAR', prop: 'lantern', tap: 'lanterns', sky: floaters(skyLantern, 26, 40, 300), front: lanternRow('#E5463B', 200) + gv(800, 110, 2.2, 1) },
      valentines: { win: '#FF9DB3', word: '♥ ♥', prop: 'heart', tap: 'hearts', sky: floaters(function (x, y, i) { return heart(x, y, .8 + R() * 1.3, ['#FF6B8B', '#FF9DB3', '#E5534B'][i % 3]); }, 24, 30, 300) },
      stpatrick: { win: '#7BE38F', word: 'LUCK', prop: 'clover', tap: 'gold', sky: rainbow(), front: strands(['#4ADE80', '#A7F3D0', '#22C55E'], 6) },
      ramadan: { win: '#FFE6A3', word: 'RAMADAN', prop: 'goldlantern', tap: 'lanterns', calm: 1, sky: crescent(1300, 80), front: lanternRow('#E8B04A', 200) },
      eid: { win: '#FFE6A3', word: 'EID', prop: 'goldlantern', tap: 'fireworks', sky: crescent(1300, 80) + burst(420, 90, 60, ['#FFD66B', '#fff'], 18, 0) + burst(900, 60, 50, ['#4ADE80', '#FFD66B'], 16, 1.2), front: lanternRow('#E8B04A', 200) },
      easter: { win: '#C4B5FD', word: 'SPRING', prop: 'flower', tap: 'flowers', front: flowers() + strands(['#FF9DB3', '#FFD66B', '#C4B5FD', '#86EFAC'], 6) },
      cinco: { win: '#FFC24A', word: 'FIESTA', prop: 'sombrero', tap: 'confetti', front: picado(G - 170) },
      memorial: { win: '#FFFFFF', word: 'HONOR', prop: 'flag', tap: 'stars', calm: 1, front: flags() },
      juneteenth: { win: '#FFD66B', word: 'FREE', prop: 'star', tap: 'fireworks', sky: burst(500, 80, 70, ['#E5463B', '#FFD66B', '#22C55E'], 20, 0) + burst(1200, 70, 70, ['#22C55E', '#FFD66B', '#E5463B'], 20, 1.4), front: strands(['#E5463B', '#FFD66B', '#22C55E'], 6) },
      july4: { win: '#FFFFFF', word: 'USA', prop: 'flag', tap: 'fireworks', sky: burst(320, 80, 80, ['#E5463B', '#fff'], 22, 0) + burst(900, 60, 95, ['#5B8CFF', '#fff'], 22, .9) + burst(1400, 100, 70, ['#E5463B', '#5B8CFF', '#fff'], 20, 1.8), front: flags() },
      diwali: { win: '#FFB347', word: 'LIGHT', prop: 'candle', tap: 'sparkles', sky: burst(1150, 80, 60, ['#FFD66B', '#FF8A3D'], 18, 0) + burst(420, 60, 45, ['#FFC24A', '#fff'], 16, 1.3), front: diyas() + rangoli(800) },
      halloween: { win: '#FF9A3C', word: 'BOO', prop: 'pumpkin', tap: 'bats', pal: 'purple', sky: moon(1250, 95, 48, '#FFE6A3') + '<g class="nbats">' + bat(1150, 70, 1.6) + bat(1330, 140, 1.2) + bat(400, 60, 1.4) + bat(1210, 120, 1) + '</g>', front: fog('#7B4FD1') + pumpkin(200, 1) + pumpkin(1500, 1.2) + pumpkin(1060, .9) },
      thanksgiving: { win: '#FFB25B', word: 'THANKS', prop: 'leaves', tap: 'leaves', sky: moon(1300, 95, 44, '#FFC27A') + fallers(leaf, 40) },
      christmas: { win: '#FFD66B', word: 'JOY', prop: 'tree', tap: 'snow', sky: aurora('#4ADE80') + fallers(flake, 150), front: strands(['#FF5A4F', '#4ADE80', '#FFC24A', '#7CB8FF'], Math.min(24, d.getDate())) + xtree(1330) + '<rect x="0" y="' + (G - 3) + '" width="' + W + '" height="5" fill="#E8EEF8" opacity=".8"/>' },
      kwanzaa: { win: '#FFD9A0', word: 'UNITY', prop: 'star', tap: 'sparkles', front: strands(['#E5463B', '#22C55E', '#3A3A3A'], 6) + candles(1330, ['#E5463B', '#E5463B', '#E5463B', '#1A1A1A', '#22C55E', '#22C55E', '#22C55E'], function (i) { var n = d.getDate() - 25; return [3, 2, 4, 1, 5, 0, 6].indexOf(i) < n; }, false) }
    }[id];
    // Hanukkah nights inside the Christmas window: blue and white strands + a menorah with one more candle each night
    var hn = hanukkahNight(d);
    if (hn && S) { S.front = (S.front || '') + strands(['#7CB8FF', '#fff'], 4, G - 60) + candles(1180, ['#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF', '#F2F6FF'], function (i) { return i === 4 || (i < 4 ? 4 - i <= hn : i - 4 <= hn - 4); }, true); S.hanukkah = hn; }
    return S;
  }

  // ---------- passport (this browser only) ----------
  function stamp(id, y) { try { var k = 'carvessa:nights', o = JSON.parse(localStorage.getItem(k) || '{}'); o[y] = o[y] || []; if (o[y].indexOf(id) < 0) o[y].push(id); localStorage.setItem(k, JSON.stringify(o)); return o[y].length; } catch (e) { return 0; } }

  // ---------- chip in the footer ----------
  function chip(w, html) { var ch = w.querySelector('.fchips'), el = w.querySelector('.fnchip'); if (!ch) return null; if (!el) { el = document.createElement('span'); el.className = 'fnchip'; ch.appendChild(el); } el.innerHTML = html; return el; }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  // ---------- apply ----------
  var timer = null, state = {};
  function apply(c, w) {
    var svg = c.querySelector('svg'); if (!svg) return;
    // already dressed (the footer switches between the city and the airport): just make it the one taps go to
    if (svg.__nh) { state = svg.__nh; return; }
    if (timer && !w.querySelector('svg.nh')) { clearInterval(timer); timer = null; }
    var d = now(), force = qp('night'), h = force ? { id: force } : active(d);
    // countdown chip from Dec 26 to midnight (local time)
    var nyT = new Date(d.getFullYear() + (d.getMonth() === 11 ? 1 : 0), 0, 1).getTime();
    var countdown = (d.getMonth() === 11 && d.getDate() >= 26) || force === 'newyear';
    if (!h && !countdown) { var up = upcoming(d); if (up) chip(w, '✨ ' + (ES ? nm(up.id) + ' en ' + up.n + (up.n === 1 ? ' día' : ' días') : nm(up.id) + ' in ' + up.n + (up.n === 1 ? ' day' : ' days'))); return; }
    if (!h && countdown) h = { id: 'kwanzaa' };
    var id = h.id, S = show(id, d); if (!S) return;
    state = { c: c, w: w, svg: svg, id: id, S: S }; svg.__nh = state;
    svg.classList.add('nh', 'nh-' + id); svg.style.setProperty('--hw', S.win);
    if (S.pal === 'purple') svg.classList.add('nh-purple');
    var defs = '<defs><filter id="ngl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    // sky goes behind the city, the rest in front
    var sky = document.createElementNS(NS, 'g'); sky.setAttribute('class', 'nsky'); sky.innerHTML = defs + (S.sky || '');
    svg.insertBefore(sky, svg.firstChild);
    var front = document.createElementNS(NS, 'g'); front.setAttribute('class', 'nfront');
    var spot = Math.round(W * .36), fr = (S.front || '') + spell(S.word, spot, S.word.length > 5 ? 6 : 7, S.win);
    // the gold V on the tallest tower (beacon) — New Year drops it at midnight
    var b = svg.querySelector('.beacon'), bx = b ? +b.getAttribute('cx') : W / 2, by = b ? +b.getAttribute('cy') : 80;
    if (id === 'newyear' || countdown) fr += '<g class="nvdrop" style="transform:translate(' + bx + 'px,' + (by - 12) + 'px)">' + gv(0, 0, 1.4, 1) + '</g><text class="nbig" x="800" y="150" text-anchor="middle"></text><text class="nmsg" x="800" y="140" text-anchor="middle"></text>';
    front.innerHTML = fr; svg.appendChild(front);
    // Vessa's prop
    var v = svg.querySelector('.vessa > g'); if (v && PROP[S.prop]) { var pg = document.createElementNS(NS, 'g'); pg.innerHTML = PROP[S.prop]; v.appendChild(pg); }
    // passport + chip
    var have = stamp(id, String(d.getFullYear()));
    var label = (ES ? 'Noches Carvessa · ' : 'Carvessa Nights · ') + nm(id) + (S.hanukkah ? ' + ' + nm('hanukkah') + (ES ? ' (noche ' : ' (night ') + S.hanukkah + ')' : '') + (have ? ' · ' + have + (ES ? ' de 18 coleccionadas' : ' of 18 collected') : '');
    if (countdown) {
      // ticks every footer scene (city and airport) that has a show
      var tick = function () { var t = now(), left = nyT - t.getTime(); w.querySelectorAll('svg.nh').forEach(function (svg) { var b2 = svg.querySelector('.beacon'), bx = b2 ? +b2.getAttribute('cx') : W / 2, by = b2 ? +b2.getAttribute('cy') : 80, big = svg.querySelector('.nbig'), msg = svg.querySelector('.nmsg'), vd = svg.querySelector('.nvdrop'), yr = String(new Date(nyT).getFullYear());
        if (left > 0) {
          var dd = Math.floor(left / 864e5), hh = Math.floor(left / 36e5) % 24, mm = Math.floor(left / 6e4) % 60, ss = Math.floor(left / 1e3) % 60;
          chip(w, '🎆 ' + yr + (ES ? ' en ' : ' in ') + (dd ? dd + (ES ? (dd === 1 ? ' día · ' : ' días · ') : (dd === 1 ? ' day · ' : ' days · ')) : '') + two(hh) + ':' + two(mm) + ':' + two(ss));
          if (left <= 10500 && big) { big.textContent = String(Math.ceil(left / 1000)); big.setAttribute('class', 'nbig on'); if (vd) { var p = 1 - left / 10500; vd.style.transform = 'translate(' + bx + 'px,' + (by - 12 + p * (G - 30 - by)) + 'px)'; } }
        } else if (svg.getAttribute('data-ny') !== yr) {
          svg.setAttribute('data-ny', yr); if (big) big.setAttribute('class', 'nbig');
          var sk = svg.querySelector('.nsky'); if (sk) sk.insertAdjacentHTML('beforeend', burst(260, 90, 80, ['#FFD66B', '#fff', '#FFC24A'], 22, 0) + burst(1340, 80, 90, ['#7CB8FF', '#fff', '#C084FC'], 22, .6) + burst(560, 50, 55, ['#FF6B8B', '#FFD66B'], 18, 1.1) + burst(1080, 40, 60, ['#4ADE80', '#fff'], 18, 1.7) + vburst(800, 70, 1.6, .3));
          var nw = svg.querySelector('.nword'); if (nw) nw.outerHTML = spell(yr, spot, 7, '#FFE08A');
          if (msg) { msg.textContent = ES ? '¡Feliz Año Nuevo! · Happy New Year' : 'Happy New Year · ¡Feliz Año Nuevo!'; msg.setAttribute('class', 'nmsg on'); }
          if (vd) vd.style.transform = 'translate(' + bx + 'px,' + (G - 30) + 'px)';
          chip(w, '🎆 ' + (ES ? '¡Bienvenido, ' : 'Welcome, ') + yr + '!');
        } }); };
      tick(); if (timer) clearInterval(timer); timer = setInterval(tick, 250);
      if (now().getTime() >= nyT || (d.getMonth() === 0 && d.getDate() === 1)) {} // handled by tick
    } else chip(w, label);
    if (id === 'newyear' && d.getMonth() === 0) { svg.setAttribute('data-ny', String(d.getFullYear())); var m0 = svg.querySelector('.nmsg'); if (m0) { m0.textContent = (ES ? '¡Bienvenido, ' : 'Welcome, ') + d.getFullYear() + '!'; m0.setAttribute('class', 'nmsg on'); } var sk0 = svg.querySelector('.nsky'); if (sk0) sk0.insertAdjacentHTML('beforeend', burst(300, 90, 70, ['#FFD66B', '#fff'], 18, 0) + burst(1300, 80, 70, ['#7CB8FF', '#fff'], 18, 1.4)); var vd0 = svg.querySelector('.nvdrop'); if (vd0) vd0.style.transform = 'translate(' + bx + 'px,' + (G - 30) + 'px)'; chip(w, '🎆 ' + (ES ? '¡Bienvenido, ' : 'Welcome, ') + d.getFullYear() + '!'); }
    if (id === 'newyear' && d.getMonth() === 11) { var sk1 = svg.querySelector('.nsky'); if (sk1) sk1.insertAdjacentHTML('beforeend', burst(300, 90, 50, ['#FFD66B', '#fff'], 16, 0) + burst(1250, 70, 45, ['#C084FC', '#fff'], 16, 1.6)); }
    // tap surprise (any empty spot in the footer)
    if (!w.__nightsTap) { w.__nightsTap = 1; w.addEventListener('click', function (e) { if (e.target.closest('a,button,input,select,label,.fpick')) return; surprise(e); }); }
  }
  function surprise(e) {
    var st = state; if (!st.svg || !st.svg.isConnected) return; var svg = st.svg, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = svg.getScreenCTM(); if (!m) return; var p = pt.matrixTransform(m.inverse()), x = Math.max(80, Math.min(W - 80, p.x)), y = Math.max(50, Math.min(260, p.y < 300 ? p.y : 160));
    var k = st.S.tap, html = ''; TAP = 1;
    if (k === 'fireworks') html = burst(x, y, 70, ['#FFD66B', '#fff', '#FF6B8B'], 22, 0) + vburst(x + 140 > W ? x - 140 : x + 140, y - 20, 1.3, .25);
    else if (k === 'hearts') { for (var i = 0; i < 14; i++) html += heart(x + (R() - .5) * 160, y + (R() - .5) * 80, .8 + R() * 1.2, ['#FF6B8B', '#FF9DB3'][i % 2]); html = '<g class="nup">' + html + '</g>'; }
    else if (k === 'bats') { for (var j = 0; j < 8; j++) html += bat(x + (R() - .5) * 120, y + (R() - .5) * 60, .8 + R() * .8); html = '<g class="nfly">' + html + '</g>'; }
    else if (k === 'leaves') { for (var l = 0; l < 22; l++) html += leaf(x + (R() - .5) * 200, y + (R() - .5) * 100, l); html = '<g class="nswirl" style="transform-origin:' + x + 'px ' + y + 'px">' + html + '</g>'; }
    else if (k === 'snow') { for (var s2 = 0; s2 < 60; s2++) html += flake(x + (R() - .5) * 300, y + (R() - .5) * 160); html = '<g class="nswirl" style="transform-origin:' + x + 'px ' + y + 'px">' + html + '</g>'; }
    else if (k === 'lanterns') { for (var q = 0; q < 8; q++) html += skyLantern(x + (R() - .5) * 200, y + 40 + R() * 40); html = '<g class="nup">' + html + '</g>'; }
    else if (k === 'flowers') { for (var f = 0; f < 18; f++) html += '<circle cx="' + f1(x + (R() - .5) * 160) + '" cy="' + f1(y + (R() - .5) * 80) + '" r="3.4" fill="' + ['#FF9DB3', '#FFD66B', '#C4B5FD', '#86EFAC'][f % 4] + '"/>'; html = '<g class="nfw" style="transform-origin:' + x + 'px ' + y + 'px">' + html + '</g>'; }
    else if (k === 'confetti' || k === 'gold' || k === 'sparkles' || k === 'stars') { var cols = k === 'gold' ? ['#FFD66B', '#E8C985'] : k === 'stars' ? ['#FFF3D1', '#E8C985'] : ['#FF5A8A', '#FFC24A', '#4ADE80', '#7CB8FF', '#C084FC']; for (var c2 = 0; c2 < 30; c2++) html += '<rect x="' + f1(x + (R() - .5) * 200) + '" y="' + f1(y + (R() - .5) * 100) + '" width="4" height="4" rx="1" transform="rotate(' + Math.round(R() * 90) + ' ' + f1(x) + ' ' + f1(y) + ')" fill="' + cols[c2 % cols.length] + '"/>'; html = '<g class="nup">' + html + '</g>'; }
    TAP = 0; var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ntap'); g.innerHTML = html; svg.appendChild(g);
    setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, RM ? 1200 : 2800);
  }
  window.CarvessaNights = { apply: apply, active: active, list: list, show: show };
})();
