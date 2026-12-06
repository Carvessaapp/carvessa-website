// Live loan numbers (pictures 364 B + 365, Dec 5, 2026): one "Change" button opens the "Make it your numbers" card.
// Credit, money down, loan length and state redo every payment with the app's own math (data/afford.ts payFor +
// data/state-costs.ts). The choices are kept on this device only (localStorage carvessa:loan), shared by the home
// page and the /fit/ page. Use: cvLoan(LN, {change: function(payOf, LS, isDefault, st){...}, go: function(){...}}).
(function () {
  window.cvLoan = function (LN, o) {
    var $ = function (id) { return document.getElementById(id); };
    var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
    // Picture 367: money down is typed (any amount), loan length 36–84 months, and an optional lender-approved rate.
    var LS = { cr: 'Good', dn: 1750, mo: 72, st: 'GA', apr: null }, LDEF = JSON.stringify(LS), DN_MAX = 200000;
    try {
      var sv = JSON.parse(localStorage.getItem('carvessa:loan') || 'null');
      if (sv && typeof sv === 'object') ['cr', 'dn', 'mo', 'st', 'apr'].forEach(function (k) { if (sv[k] != null) LS[k] = sv[k]; });
    } catch (e) {}
    if (!LN.tiers.some(function (t) { return t.tier === LS.cr; })) LS.cr = 'Good';
    LS.dn = +LS.dn; LS.mo = +LS.mo;
    if (!(LS.dn >= 0 && LS.dn <= DN_MAX)) LS.dn = 1750; LS.dn = Math.round(LS.dn);
    if ([36, 48, 60, 72, 84].indexOf(LS.mo) < 0) LS.mo = 72;
    LS.apr = okApr(LS.apr);
    if (LS.st !== 'US' && !LN.states[LS.st]) LS.st = 'GA';
    function okApr(v) { v = parseFloat(v); return v > 0 && v <= 40 ? Math.round(v * 100) / 100 : null; }
    // Spanish pages (Spanish night task, Dec 6, 2026): same math, Spanish words.
    var ES = document.documentElement.lang === 'es';
    var CR = ES ? { Great: 'Excelente crédito', Good: 'Buen crédito', Fair: 'Crédito regular', Rebuilding: 'Crédito en recuperación' } : null;
    var CRL = ES ? { Great: 'excelente crédito', Good: 'buen crédito', Fair: 'crédito regular', Rebuilding: 'crédito en recuperación' } : null;
    var TAX = { 'sales tax': 'impuesto de venta', 'TAVT tax': 'impuesto TAVT', 'document fee': 'cargo de documentos', 'titling tax': 'impuesto de título', 'excise tax': 'impuesto especial',
      'registration fee': 'cargo de registro', 'usage tax': 'impuesto de uso', 'car sales tax': 'impuesto de venta de autos', 'highway use tax': 'impuesto de uso de carreteras',
      'excise + sales tax': 'impuesto especial + de venta', 'maintenance fee': 'cargo de mantenimiento', 'purchase tax': 'impuesto de compra' };
    function stOf() { return LN.states[LS.st] || LN.us; }
    function payOf(c) {
      var t = LN.tiers.filter(function (x) { return x.tier === LS.cr; })[0], apr = LS.apr != null ? LS.apr : (c.isNew ? t.apr : t.used), st = stOf();
      var tax = Math.round(c.price * st.tax / 100); if (st.cap) tax = Math.min(tax, st.cap);
      var otd = Math.round(c.price + tax + st.doc + LN.title), r = apr / 1200, n = LS.mo;
      var f = (r === 0 ? 1000 / n : 1000 * r / (1 - Math.pow(1 + r, -n))) / 1000;
      return Math.round(Math.max(0, otd - LS.dn) * f);
    }
    function pressed(attr, v) {
      document.querySelectorAll('[data-' + attr + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-' + attr) === String(v))); });
    }
    function apply(save) {
      var st = stOf();
      // Two halves that never break in the middle (phones wrap between them).
      var t1 = (LS.apr != null ? LS.apr + '% APR' : LS.cr + ' credit') + ' · ' + money(LS.dn) + ' down', t2 = LS.mo + ' mo · ' + (LS.st === 'US' ? 'U.S.' : LS.st);
      if (ES) { t1 = (LS.apr != null ? LS.apr + '% APR' : CR[LS.cr]) + ' · ' + money(LS.dn) + ' de entrada'; t2 = LS.mo + ' meses · ' + (LS.st === 'US' ? 'EE. UU.' : LS.st); }
      var lt = $('loantxt'); lt.textContent = ''; [t1 + ' ·', t2].forEach(function (t, i) { var sp = document.createElement('span'); sp.textContent = t; lt.appendChild(sp); if (!i) lt.appendChild(document.createTextNode(' ')); });
      pressed('cr', LS.apr != null ? '' : LS.cr); pressed('dn', LS.dn); pressed('mo', LS.mo);
      var dn = $('lcdn'); if (document.activeElement !== dn) dn.value = LS.dn.toLocaleString('en-US');
      $('lcwarn').hidden = LS.mo !== 84;
      var an = $('lcaprnote'); an.hidden = LS.apr == null; an.textContent = LS.apr != null ? (ES ? 'Usando la tasa de ' + LS.apr + '% de tu prestamista.' : 'Using your lender’s ' + LS.apr + '% rate instead.') : '';
      if (LS.apr != null) $('lcaprbox').open = true; $('lcaprx').hidden = LS.apr == null;
      var ap = $('lcapr'); if (document.activeElement !== ap) ap.value = LS.apr != null ? LS.apr : '';
      $('lcst').value = LS.st;
      $('lcstx').textContent = ES ? (st.tax ? st.tax + '% ' + (TAX[st.taxName] || st.taxName) : 'Sin impuesto de venta de autos') + (st.cap ? ' (hasta ' + money(st.cap) + ')' : '') + ' + unos ' + money(st.doc + LN.title) + ' en cargos'
        : (st.tax ? st.tax + '% ' + st.taxName : 'No car sales tax') + (st.cap ? ' (up to ' + money(st.cap) + ')' : '') + ' + about ' + money(st.doc + LN.title) + ' in fees';
      if (save) try { localStorage.setItem('carvessa:loan', JSON.stringify(LS)); } catch (e) {}
      if (ES) o.change(payOf, LS, JSON.stringify(LS) === LDEF, LS.st === 'US' ? 'EE. UU. (típicos)' : st.name, LS.apr != null ? 'la tasa de ' + LS.apr + '% de tu prestamista' : CRL[LS.cr]);
      else o.change(payOf, LS, JSON.stringify(LS) === LDEF, LS.st === 'US' ? 'typical U.S.' : st.name, LS.apr != null ? 'your lender’s ' + LS.apr + '% rate' : LS.cr.toLowerCase() + ' credit');
    }
    function set(k, v) { LS[k] = v; apply(true); }
    // The card lives in <body> (the home box clips anything that sticks out): under the button on computers,
    // a bottom sheet on phones.
    document.body.appendChild($('loancard')); document.body.appendChild($('lcback'));
    function place() {
      var cd = $('loancard'); if (cd.hidden) return;
      if (innerWidth <= 760) { cd.style.top = cd.style.left = ''; return; }
      var r = $('loanbtn').getBoundingClientRect();
      cd.style.top = (r.bottom + scrollY + 8) + 'px'; cd.style.left = Math.max(12, r.right + scrollX - cd.offsetWidth) + 'px';
    }
    addEventListener('resize', place);
    function open(on) {
      var cd = $('loancard'); cd.hidden = !on; $('lcback').hidden = !on;
      document.documentElement.classList.toggle('lcopen', on && innerWidth <= 760); place();
      $('loanbtn').setAttribute('aria-expanded', String(on));
      if (on) { var b = cd.querySelector('[aria-pressed="true"]'); (b || $('lcx')).focus(); } else $('loanbtn').focus();
    }
    $('loanbtn').addEventListener('click', function () { open($('loancard').hidden); });
    $('lcx').addEventListener('click', function () { open(false); });
    $('lcback').addEventListener('click', function () { open(false); });
    $('lcgo').addEventListener('click', function () { open(false); if (o.go) o.go(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('loancard').hidden) open(false); });
    document.addEventListener('click', function (ev) { if (!$('loancard').hidden && !ev.target.closest('#loancard,#loanbtn')) open(false); });
    // Tapping a credit level goes back to our credit guess (clears a typed lender rate).
    document.querySelectorAll('[data-cr]').forEach(function (b) { b.addEventListener('click', function () { LS.apr = null; set('cr', b.getAttribute('data-cr')); }); });
    document.querySelectorAll('[data-dn]').forEach(function (b) { b.addEventListener('click', function () { set('dn', +b.getAttribute('data-dn')); }); });
    document.querySelectorAll('[data-mo]').forEach(function (b) { b.addEventListener('click', function () { set('mo', +b.getAttribute('data-mo')); }); });
    $('lcst').addEventListener('change', function () { set('st', $('lcst').value); });
    $('lcdn').addEventListener('input', function () { var v = Number(this.value.replace(/[^\d]/g, '')); set('dn', Math.min(DN_MAX, v || 0)); });
    $('lcdn').addEventListener('blur', function () { this.value = LS.dn.toLocaleString('en-US'); });
    $('lcdn').addEventListener('focus', function () { var el = this; setTimeout(function () { el.select(); }, 0); });
    $('lcapr').addEventListener('input', function () { set('apr', okApr(this.value.replace(/[^\d.]/g, ''))); });
    $('lcaprx').addEventListener('click', function () { $('lcapr').value = ''; set('apr', null); });
    ['lcdn', 'lcapr'].forEach(function (id) { $(id).addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); open(false); if (o.go) o.go(); } }); });
    apply(false);
    return { payOf: payOf, state: LS };
  };
})();
