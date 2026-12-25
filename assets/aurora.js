/* Glass aurora (picture 506 A): the light that follows the pointer or a finger. Off with Reduce Motion. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var r = document.documentElement, q = false, x = 0, y = 0;
  function mv(a, b) { x = a; y = b; if (q) return; q = true; requestAnimationFrame(function () { q = false; r.style.setProperty('--px', x + 'px'); r.style.setProperty('--py', y + 'px'); }); }
  addEventListener('pointermove', function (e) { mv(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) mv(t.clientX, t.clientY); }, { passive: true });
})();
