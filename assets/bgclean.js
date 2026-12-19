// Photo background clean-up for partner dealers (picture 421, Dec 18, 2026).
// Runs ONLY in the business owner's browser: U^2-Net (Apache 2.0, our 8-bit copy) on ONNX Runtime Web (MIT).
// Nothing leaves their computer except the photo they choose to save. Loaded on demand by Business HQ.
// window.CarvessaClean.cut(src) -> { canvas }  (car cut out, transparent background, trimmed)
// window.CarvessaClean.compose(cutCanvas, style, brand) -> canvas (car on White / Light gray / Showroom / My color)
(function () {
  if (window.CarvessaClean) return;
  var BASE = '/assets/ml/', S = 320, session = null, loading = null;

  function script(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('load')); }; document.head.appendChild(s); });
  }
  function ready() {
    if (session) return Promise.resolve(session);
    if (loading) return loading;
    loading = (window.ort ? Promise.resolve() : script(BASE + 'ort.wasm.min.js')).then(function () {
      window.ort.env.wasm.numThreads = 1; window.ort.env.wasm.wasmPaths = BASE;
      return window.ort.InferenceSession.create(BASE + 'u2net-int8.onnx', { executionProviders: ['wasm'] });
    }).then(function (s) { session = s; return s; }, function (e) { loading = null; throw e; });
    return loading;
  }
  function img(src) {
    return new Promise(function (ok, bad) { var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { bad(new Error('photo')); }; i.src = src; });
  }

  async function cut(src, max) {
    var s = await ready(), im = typeof src === 'string' ? await img(src) : src;
    var sc = Math.min(1, (max || 1400) / Math.max(im.width, im.height)), W = Math.round(im.width * sc), H = Math.round(im.height * sc);
    // Model input: 320x320, ImageNet normalization (divide by the brightest value, like rembg does).
    var c = document.createElement('canvas'); c.width = S; c.height = S; var x = c.getContext('2d'); x.drawImage(im, 0, 0, S, S);
    var d = x.getImageData(0, 0, S, S).data, f = new Float32Array(3 * S * S), mx = 1, M = [0.485, 0.456, 0.406], SD = [0.229, 0.224, 0.225];
    for (var i = 0; i < d.length; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]);
    for (var p = 0, j = 0; p < S * S; p++, j += 4) for (var k = 0; k < 3; k++) f[k * S * S + p] = (d[j + k] / mx - M[k]) / SD[k];
    var feeds = {}; feeds[s.inputNames[0]] = new window.ort.Tensor('float32', f, [1, 3, S, S]);
    var o = (await s.run(feeds))[s.outputNames[0]].data, lo = Infinity, hi = -Infinity;
    for (p = 0; p < S * S; p++) { if (o[p] < lo) lo = o[p]; if (o[p] > hi) hi = o[p]; }
    // Mask with tighter edges (tested Dec 18: removes the soft halo around the car).
    var mc = document.createElement('canvas'); mc.width = S; mc.height = S; var mx2 = mc.getContext('2d'), md = mx2.createImageData(S, S);
    for (p = 0; p < S * S; p++) { var q = (o[p] - lo) / ((hi - lo) || 1); q = Math.min(1, Math.max(0, (q - 0.2) / 0.6)); md.data[p * 4 + 3] = Math.round(q * 255); }
    mx2.putImageData(md, 0, 0);
    var oc = document.createElement('canvas'); oc.width = W; oc.height = H; var ox = oc.getContext('2d');
    ox.drawImage(im, 0, 0, W, H); ox.globalCompositeOperation = 'destination-in'; ox.imageSmoothingQuality = 'high'; ox.drawImage(mc, 0, 0, W, H);
    // Trim to the car.
    var a = ox.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (var yy = 0; yy < H; yy += 2) for (var xx = 0; xx < W; xx += 2) if (a[(yy * W + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    if (x1 < 0 || (x1 - x0) * (y1 - y0) < W * H * 0.03) return { canvas: null };  // nothing car-sized found
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W, x1 + 5); y1 = Math.min(H, y1 + 5);
    var t = document.createElement('canvas'); t.width = x1 - x0; t.height = y1 - y0; t.getContext('2d').drawImage(oc, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
    return { canvas: t };
  }

  function shade(hex, f) {
    var n = parseInt(String(hex || '#1F5FBF').replace('#', ''), 16); if (isNaN(n)) n = 0x1F5FBF;
    var r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, m = function (v) { return Math.max(0, Math.min(255, Math.round(v * f))); };
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  // The car on a clean background, 3:2, car centered and resting on a soft shadow.
  function compose(car, style, brand) {
    var W = 1400, H = 933, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), g;
    if (style === 'showroom') { g = x.createRadialGradient(W / 2, H * 0.72, 40, W / 2, H * 0.6, W * 0.75); g.addColorStop(0, '#4A4A55'); g.addColorStop(1, '#0F0F13'); }
    else if (style === 'brand') { g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, shade(brand, 1.12)); g.addColorStop(1, shade(brand, 0.62)); }
    else { g = style === 'gray' ? '#E9ECF1' : '#FFFFFF'; }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var s = Math.min(W * 0.86 / car.width, H * 0.78 / car.height), w = car.width * s, h = car.height * s, l = (W - w) / 2, top = H * 0.9 - h;
    var sh = x.createRadialGradient(W / 2, top + h, 10, W / 2, top + h, w * 0.55);
    sh.addColorStop(0, style === 'showroom' ? 'rgba(0,0,0,.65)' : 'rgba(0,0,0,.28)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    x.save(); x.translate(0, top + h); x.scale(1, 0.12); x.fillStyle = sh; x.beginPath(); x.arc(W / 2, 0, w * 0.55, 0, Math.PI * 2); x.fill(); x.restore();
    x.drawImage(car, l, top, w, h);
    return c;
  }
  function blob(canvas, type, q) { return new Promise(function (ok, bad) { canvas.toBlob(function (b) { b ? ok(b) : bad(new Error('blob')); }, type, q); }); }

  window.CarvessaClean = { ready: ready, cut: cut, compose: compose, blob: blob, img: img };
})();
