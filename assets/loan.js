// Live loan numbers (pictures 364 B + 365, Dec 5, 2026): one "Change" button opens the "Make it your numbers" card.
// Credit, money down, loan length and state redo every payment with the app's own math (data/afford.ts payFor +
// data/state-costs.ts). The choices are kept on this device only (localStorage carvessa:loan), shared by the home
// page and the /fit/ page. Use: cvLoan(LN, {change: function(payOf, LS, isDefault, st){...}, go: function(){...}}).
(function () {
  window.cvLoan = function (LN, o) {
    var $ = function (id) { return document.getElementById(id); };
    var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
    var LS = { cr: 'Good', dn: 1750, mo: 72, st: 'GA' }, LDEF = JSON.stringify(LS);
    try {
      var sv = JSON.parse(localStorage.getItem('carvessa:loan') || 'null');
      if (sv && typeof sv === 'object') ['cr', 'dn', 'mo', 'st'].forEach(function (k) { if (sv[k] != null) LS[k] = sv[k]; });
    } catch (e) {}
    if (!LN.tiers.some(function (t) { return t.tier === LS.cr; })) LS.cr = 'Good';
    LS.dn = +LS.dn; LS.mo = +LS.mo;
    if ([0, 1000, 1750, 3000, 5000].indexOf(LS.dn) < 0) LS.dn = 1750;
    if ([48, 60, 72].indexOf(LS.mo) < 0) LS.mo = 72;
    if (LS.st !== 'US' && !LN.states[LS.st]) LS.st = 'GA';
    function stOf() { return LN.states[LS.st] || LN.us; }
    function payOf(c) {
      var t = LN.tiers.filter(function (x) { return x.tier === LS.cr; })[0], apr = c.isNew ? t.apr : t.used, st = stOf();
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
      $('loantxt').textContent = LS.cr + ' credit · ' + money(LS.dn) + ' down · ' + LS.mo + ' mo · ' + (LS.st === 'US' ? 'U.S.' : LS.st);
      pressed('cr', LS.cr); pressed('dn', LS.dn); pressed('mo', LS.mo);
      $('lcst').value = LS.st;
      $('lcstx').textContent = (st.tax ? st.tax + '% ' + st.taxName : 'No car sales tax') + (st.cap ? ' (up to ' + money(st.cap) + ')' : '') + ' + about ' + money(st.doc + LN.title) + ' in fees';
      if (save) try { localStorage.setItem('carvessa:loan', JSON.stringify(LS)); } catch (e) {}
      o.change(payOf, LS, JSON.stringify(LS) === LDEF, LS.st === 'US' ? 'typical U.S.' : st.name);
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
    document.querySelectorAll('[data-cr]').forEach(function (b) { b.addEventListener('click', function () { set('cr', b.getAttribute('data-cr')); }); });
    document.querySelectorAll('[data-dn]').forEach(function (b) { b.addEventListener('click', function () { set('dn', +b.getAttribute('data-dn')); }); });
    document.querySelectorAll('[data-mo]').forEach(function (b) { b.addEventListener('click', function () { set('mo', +b.getAttribute('data-mo')); }); });
    $('lcst').addEventListener('change', function () { set('st', $('lcst').value); });
    apply(false);
    return { payOf: payOf, state: LS };
  };
})();
