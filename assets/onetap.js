// Google sign-in card (picture 343 B, Dec 4, 2026, Loudjier: 'B' then 'Build'): Google's own "Sign in with Google"
// card (One Tap). It shows only when an account helps: after someone picks a monthly number, or on a page that needs
// an account (profile, follow a shop, messages…). Never for signed-in people, never on warning-light help pages, never
// during the opening, at most once every 7 days unless the page needs an account. Loaded only when asked
// (window.cvOneTap in the footer and in biz.js). The Client ID is public by design.
(function () {
  if (window.CarvessaOneTap) return;
  var CID = '104822000825-688nam38kfikjle0b8elan98r9l5ei8q.apps.googleusercontent.com';
  var SB_URL = 'https://psviaekoxhmwdijdnjjw.supabase.co';
  var SB_KEY = 'sb_publishable_VWz6f0GXImnAGm-swjz30A_9XEjzb5F';
  var SB_STORE = 'sb-psviaekoxhmwdijdnjjw-auth-token';
  var LAST = 'carvessa:onetap', WAIT = 7 * 864e5;
  var ES = document.documentElement.lang === 'es';
  var busy = false, gsi = false;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function signedIn() { var s = get(SB_STORE); return !!(s && s.indexOf('access_token') > -1); }
  function blocked() {
    var p = location.pathname;
    return /^\/(es\/)?(help|ayuda)\//.test(p) || /^\/try\//.test(p) || document.documentElement.classList.contains('opening');
  }
  function load(src, cb) {
    var s = document.createElement('script'); s.src = src; s.async = true; s.onload = cb;
    s.onerror = function () { busy = false; };
    document.head.appendChild(s);
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function toast(t) {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;' +
      'background:#111318;color:#fff;font:600 15px/1.3 Manrope,system-ui,sans-serif;padding:12px 18px;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:calc(100vw - 32px)';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3500);
  }
  function finish(token, raw) {
    function go() {
      var sb = window.supabase.createClient(SB_URL, SB_KEY);
      sb.auth.signInWithIdToken({ provider: 'google', token: token, nonce: raw }).then(function (r) {
        busy = false;
        if (r.error) { toast(ES ? 'No se pudo iniciar sesión. Inténtalo más tarde.' : 'Sign-in didn’t work. Please try again later.'); return; }
        var m = (r.data && r.data.user && r.data.user.user_metadata) || {};
        var first = String(m.given_name || m.full_name || m.name || '').split(' ')[0];
        toast(ES ? '✓ Sesión iniciada' + (first ? ', ' + first : '') : '✓ Signed in' + (first ? ' as ' + first : ''));
        // Account pages redraw for the signed-in person.
        if (document.getElementById('bz')) setTimeout(function () { location.reload(); }, 1200);
      }, function () { busy = false; });
    }
    if (window.supabase && window.supabase.createClient) go();
    else load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js', go);
  }

  window.CarvessaOneTap = {
    // o.force: the page needs an account (skip the 7-day wait).
    ask: function (o) {
      o = o || {};
      if (busy || signedIn() || blocked() || !window.crypto || !crypto.subtle || !window.TextEncoder) return;
      if (!o.force && Date.now() - (Number(get(LAST)) || 0) < WAIT) return;
      busy = true;
      put(LAST, String(Date.now()));
      var a = new Uint8Array(16); crypto.getRandomValues(a);
      var raw = hex(a.buffer);
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)).then(function (h) {
        function prompt() {
          google.accounts.id.initialize({
            client_id: CID, nonce: hex(h), context: 'signin', cancel_on_tap_outside: true, itp_support: true, use_fedcm_for_prompt: true,
            callback: function (r) { if (r && r.credential) finish(r.credential, raw); else busy = false; }
          });
          google.accounts.id.prompt(function (n) {
            // Google decided not to show it, or the person closed it: free the helper (the 7-day wait still applies).
            if (n && ((n.isNotDisplayed && n.isNotDisplayed()) || (n.isSkippedMoment && n.isSkippedMoment()) || (n.isDismissedMoment && n.isDismissedMoment() && n.getDismissedReason && n.getDismissedReason() !== 'credential_returned'))) busy = false;
          });
        }
        if (gsi && window.google && google.accounts) prompt();
        else load('https://accounts.google.com/gsi/client', function () { gsi = true; prompt(); });
      }, function () { busy = false; });
    }
  };
})();
