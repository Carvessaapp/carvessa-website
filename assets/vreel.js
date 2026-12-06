// Picture 368 (Dec 5, 2026, Loudjier: "Bigger"): the 30-second video plays by itself, with no sound, when about half
// of it is on screen, and pauses when it leaves. Phones: the tall video card (#vreel). Computers: the car dashboard
// player turns on quietly (window.cvDash from player.js). One tap turns the sound on. Plays once, then "Watch again".
// Never plays by itself with Reduce Motion or Data Saver on: a still picture and a play button instead.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var phone = matchMedia('(max-width:760px)');
  var ES = document.documentElement.lang === 'es';
  var W = { snd: 'Tap for sound', on: 'Sound on', play: 'Play', again: 'Watch again' };

  // ---- Phones: the tall video card ----
  var box = $('vreel'), v = $('vr');
  if (box && v) {
    var webm = !!v.canPlayType && v.canPlayType('video/webm; codecs="vp9"') !== '';
    var lang = ES ? 'es' : 'en', seen = false, userPaused = false, done = false;
    function src(l) { return '/assets/video/maya-tall-' + l + (webm ? '.webm' : '.mp4'); }
    function loadIf() { if (!v.getAttribute('src')) { v.src = src(lang); } }
    function paintSnd() { var b = $('vrsnd'); b.classList.toggle('on', !v.muted); b.querySelector('span').textContent = v.muted ? W.snd : W.on; b.setAttribute('aria-pressed', String(!v.muted)); }
    function playNow() { loadIf(); var p = v.play(); if (p) p.catch(function () { box.classList.add('paused'); }); }
    function setLang(l) {
      lang = l; document.querySelectorAll('[data-vl]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vl') === l)); });
      var was = !v.paused || seen; v.src = src(l); done = false; $('vragain').hidden = true; if (was && (!still || !v.muted)) playNow();
    }
    v.muted = true; paintSnd();
    document.querySelectorAll('[data-vl]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vl') === lang)); });
    if (still) box.classList.add('still');
    v.addEventListener('timeupdate', function () { $('vrbar').style.width = (v.duration ? v.currentTime / v.duration * 100 : 0) + '%'; });
    v.addEventListener('play', function () { box.classList.remove('paused', 'ended'); box.classList.add('started'); $('vragain').hidden = true; });
    v.addEventListener('pause', function () { box.classList.add('paused'); });
    v.addEventListener('ended', function () { done = true; $('vragain').hidden = false; box.classList.add('paused', 'ended'); });
    // Tap the video: pause / play. (With Reduce Motion or Data Saver, the first tap plays it with sound.)
    v.addEventListener('click', function () {
      if (v.paused) { if (still && !box.classList.contains('started')) v.muted = false; userPaused = false; if (done) { v.currentTime = 0; done = false; } playNow(); paintSnd(); }
      else { userPaused = true; v.pause(); }
    });
    $('vrplay').addEventListener('click', function () { v.muted = still ? false : v.muted; userPaused = false; playNow(); paintSnd(); });
    $('vrsnd').addEventListener('click', function () { v.muted = !v.muted; if (v.paused && !done) { userPaused = false; playNow(); } paintSnd(); });
    $('vragain').addEventListener('click', function () { done = false; userPaused = false; v.currentTime = 0; playNow(); });
    document.querySelectorAll('[data-vl]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-vl')); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!phone.matches) return;
          if (e.isIntersecting && e.intersectionRatio >= 0.5) { seen = true; if (!still && !userPaused && !done) playNow(); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: [0, 0.5] }).observe(v);
    }
  }

  // ---- Computers: the dashboard turns on quietly ----
  var dash = document.querySelector('.vidwrap [data-player]');
  if (dash && window.cvDash && !still && 'IntersectionObserver' in window) {
    var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'vrsnd dashsnd'; chip.hidden = true;
    chip.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg><span>' + W.snd + '</span>';
    var vid = dash.querySelector('.vid'); if (vid) { vid.style.position = vid.style.position || 'relative'; vid.appendChild(chip); }
    chip.addEventListener('click', function (e) { e.stopPropagation(); cvDash.loud(); chip.hidden = true; });
    cvDash.v.addEventListener('volumechange', function () { if (!cvDash.v.muted) chip.hidden = true; });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (phone.matches) return;
        if (e.isIntersecting && e.intersectionRatio >= 0.5) { cvDash.quiet(); chip.hidden = !(cvDash.isQuiet && cvDash.v.muted); }
        else cvDash.pause();
      });
    }, { threshold: [0, 0.5] }).observe(dash);
  }
})();
