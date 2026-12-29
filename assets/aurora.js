/* Readable text at night (Dec 29, 2026): the night layer recolors whole stylesheets, so some text can land on a
   background of nearly the same color (light text on mint, see-through text on a card). This checks every piece of
   text against what is really behind it and switches only the unreadable ones to dark ink or light ink. */
(function () {
  var D = document.documentElement, DARK = '#06120D', LIGHT = '#F2F5FB', BASE = [27, 44, 94];
  function night() { return D.getAttribute('data-theme') === 'night'; }
  function hqDay() { return !night() && !!document.querySelector('.hq'); } // Business HQ day look: fix only clearly broken text (Dec 29, 2026)
  function parse(c) { var m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function over(top, bot) { var a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a)]; }
  function lum(c) { return c.slice(0, 3).reduce(function (s, v, i) { v /= 255; v = v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return s + v * [.2126, .7152, .0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function split(t) { var out = [], d = 0, cur = ''; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; }
  function pos(t, h) { if (!t) return null; t = t.trim(); var m; if ((m = t.match(/^(-?[\d.]+)%$/))) return +m[1] / 100 * h; if ((m = t.match(/^(-?[\d.]+)px$/))) return +m[1]; if ((m = t.match(/^calc\(\s*([\d.]+)%\s*([-+])\s*([\d.]+)px\s*\)$/))) return +m[1] / 100 * h + (m[2] === '-' ? -1 : 1) * +m[3]; return null; }
  // Colour of a background gradient at height y (px from the top of its box). Only simple top-to-bottom gradients; else null (don't guess).
  function gradAt(img, y, h) {
    if (/url\(|gradient\(.*gradient\(/.test(img)) return null;
    var cols = (img.match(/rgba?\([^)]+\)/g) || []).map(parse);
    if (cols.length) { // every colour about the same (e.g. mint to mint at an angle): use that colour
      var ls = cols.map(lum), lo = Math.min.apply(0, ls), hi = Math.max.apply(0, ls), al = cols.map(function (c) { return c[3]; });
      if ((hi + .05) / (lo + .05) < 1.25 && Math.max.apply(0, al) - Math.min.apply(0, al) < .15) return [0, 1, 2, 3].map(function (n) { return cols.reduce(function (s, c) { return s + c[n]; }, 0) / cols.length; });
    }
    var m = img.match(/^linear-gradient\((.*)\)$/); if (!m) return null;
    var parts = split(m[1]); if (/^(to bottom|180deg)$/.test(parts[0])) parts.shift(); else if (!/^rgba?\(/.test(parts[0])) return null;
    var stops = [];
    for (var i = 0; i < parts.length; i++) { var c = parts[i].match(/^(rgba?\([^)]*\))\s*(.*)$/); if (!c) return null; var ps = c[2] ? c[2].split(/\s+(?![^(]*\))/) : []; var col = parse(c[1]); if (!ps.length) stops.push([col, null]); ps.forEach(function (q) { var v = pos(q, h); if (v === null) stops.push([col, NaN]); else stops.push([col, v]); }); }
    if (stops.some(function (x) { return x[1] !== null && isNaN(x[1]); })) return null;
    stops.forEach(function (x, i) { if (x[1] === null) x[1] = i === 0 ? 0 : i === stops.length - 1 ? h : NaN; });
    for (i = 1; i < stops.length; i++) if (isNaN(stops[i][1])) { var j = i; while (isNaN(stops[j][1])) j++; for (var k = i; k < j; k++) stops[k][1] = stops[i - 1][1] + (stops[j][1] - stops[i - 1][1]) * (k - i + 1) / (j - i + 1); }
    if (y <= stops[0][1]) return stops[0][0]; if (y >= stops[stops.length - 1][1]) return stops[stops.length - 1][0];
    for (i = 1; i < stops.length; i++) if (y <= stops[i][1]) { var a = stops[i - 1], b = stops[i], f = b[1] === a[1] ? 1 : (y - a[1]) / (b[1] - a[1]); return [0, 1, 2, 3].map(function (n) { return a[0][n] + (b[0][n] - a[0][n]) * f; }); }
    return null;
  }
  function bgOf(el, day) { // what is really behind this element: every background up the tree, painted over the night page
    var layers = [], r0 = el.getBoundingClientRect(), mid = r0.top + r0.height / 2;
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var s = getComputedStyle(e);
      if (s.backgroundImage !== 'none') {
        if (/url\(|radial|conic/.test(s.backgroundImage) && !/gradient\(/.test(s.backgroundImage.replace(/url\([^)]*\)/g, ''))) return null; // a photo: can't tell
        if (/url\(/.test(s.backgroundImage)) return null;
        var rb = e.getBoundingClientRect(), g = e === D || e === document.body ? null : gradAt(s.backgroundImage, mid - rb.top, rb.height);
        if (!g && e !== D && e !== document.body) return null; // a gradient we can't read: leave this text alone
        if (g && g[3] > 0) layers.push(g);
      }
      var c = parse(s.backgroundColor); if (c && c[3] > 0) layers.push(c);
      if (c && c[3] >= .99) break;
    }
    var bg = day ? [244, 246, 250] : BASE.slice();
    for (var i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  }
  function own(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
  function fix(root) {
    var day = hqDay(); if (!night() && !day) return;
    var all = (root || document.body).querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (/^(SCRIPT|STYLE|SVG|PATH|IMG|VIDEO|CANVAS|OPTION)$/i.test(el.tagName) || !own(el) || !el.getClientRects().length) continue;
      if (el.__cvFixed) el.style.removeProperty('color');
      var s = getComputedStyle(el), fg = parse(s.color); if (!fg) continue;
      var bg = bgOf(el, day); if (!bg) continue;
      var big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700);
      if (ratio(over(fg, bg), bg) >= (day ? 3 : big ? 3 : 4.5)) continue;
      el.style.setProperty('color', ratio([6, 18, 13], bg) >= ratio([242, 245, 251], bg) ? DARK : LIGHT, 'important');
      el.__cvFixed = 1;
    }
  }
  var t = 0;
  function soon() { clearTimeout(t); t = setTimeout(function () { fix(); }, 120); }
  window.__cvFixText = fix; window.__cvRead = { bgOf: bgOf, parse: parse, over: over, ratio: ratio, own: own };
  function start() {
    fix(); addEventListener('load', soon); setTimeout(soon, 1500); setTimeout(soon, 4000);
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (!(ms[i].type === 'attributes' && ms[i].attributeName === 'style')) return soon(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-look', 'style', 'hidden', 'open'] });
    new MutationObserver(function () { [].forEach.call(document.querySelectorAll('*'), function (e) { if (e.__cvFixed) { e.style.removeProperty('color'); e.__cvFixed = 0; } }); soon(); }).observe(D, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Glass aurora (picture 506 A): the light that follows the pointer or a finger. Off with Reduce Motion. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var r = document.documentElement, q = false, x = 0, y = 0;
  function mv(a, b) { x = a; y = b; if (q) return; q = true; requestAnimationFrame(function () { q = false; r.style.setProperty('--px', x + 'px'); r.style.setProperty('--py', y + 'px'); }); }
  addEventListener('pointermove', function (e) { mv(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) mv(t.clientX, t.clientY); }, { passive: true });
})();
