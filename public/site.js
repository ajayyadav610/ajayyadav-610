(function () {
  var d = document, r = d.documentElement, one = function (s, c) { return (c || d).querySelector(s); }, all = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lang(l) { r.lang = l; all('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); }); try { localStorage.setItem('lang', l); } catch (e) {} }
  lang(r.lang === 'hi' ? 'hi' : 'en');
  all('[data-l]').forEach(function (b) { b.addEventListener('click', function () { lang(b.dataset.l); }); });
  function bar() { r.classList.toggle('scrolled', scrollY > 24); }
  bar(); addEventListener('scroll', bar, { passive: true });
  var m = one('.menu'), nav = one('#nav');
  function menu(o) { m.setAttribute('aria-expanded', String(o)); r.classList.toggle('open', o); if (o) one('a', nav).focus(); }
  m.addEventListener('click', function () { menu(!r.classList.contains('open')); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && r.classList.contains('open')) { menu(false); m.focus(); } });
  function bell() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    var c = new C(), t = c.currentTime, out = c.createGain(); out.gain.value = 0.16; out.connect(c.destination);
    [[1, 1, 5], [2.01, 0.55, 3.8], [2.76, 0.38, 2.8], [4.1, 0.22, 1.9], [5.43, 0.14, 1.2]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain(); o.frequency.value = 392 * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]); o.connect(g); g.connect(out); o.start(t); o.stop(t + p[2]);
    });
  }
  var gate = one('.gate');
  if (gate && !r.classList.contains('entered')) {
    var rest = all('.top,#nav,main,.foot,.skip'); rest.forEach(function (e) { e.inert = true; }); one('.enter', gate).focus({ preventScroll: true });
    all('.enter', gate).forEach(function (b) { b.addEventListener('click', function () {
      if ('bell' in b.dataset) bell();
      gate.classList.add('go-in'); r.classList.add('opening'); rest.forEach(function (e) { e.inert = false; });
      setTimeout(function () { r.classList.add('entered'); r.classList.remove('opening'); }, calm ? 50 : 2300);
      try { sessionStorage.setItem('in', '1'); } catch (e) {}
    }); });
  }
  var secs = all('[data-n]'), count = one('.count');
  if (count && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('now', e.isIntersecting); if (e.intersectionRatio >= 0.45) { one('b', count).textContent = e.target.dataset.n; one('i', count).style.setProperty('--p', e.target.dataset.n / 5); } }); }, { threshold: [0.12, 0.45] });
    secs.forEach(function (s) { io.observe(s); });
  }
  var cv = one('.petals');
  if (cv && !calm) {
    var x = cv.getContext('2d'), P = [], on = true, last = 0;
    var fit = function () { var k = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k; x.setTransform(k, 0, 0, k, 0, 0); };
    fit(); addEventListener('resize', fit);
    for (var i = 0; i < 20; i++) P.push({ x: Math.random(), y: Math.random(), s: 4 + Math.random() * 7, v: 0.02 + Math.random() * 0.035, a: Math.random() * 6, w: 0.4 + Math.random(), c: ['#f6a21e', '#f7c33a', '#e8651f'][i % 3] });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) { last = 0; requestAnimationFrame(draw); } }).observe(cv);
    function draw(t) {
      if (!on) return; var dt = last ? Math.min((t - last) / 1000, 0.05) : 0; last = t; var w = cv.clientWidth, h = cv.clientHeight; x.clearRect(0, 0, w, h);
      P.forEach(function (p) { p.y += p.v * dt; p.a += p.w * dt; if (p.y > 1.03) { p.y = -0.03; p.x = Math.random(); } x.save(); x.translate(p.x * w + Math.sin(p.a) * 26, p.y * h); x.rotate(p.a); x.scale(1, 0.35 + 0.6 * Math.abs(Math.cos(p.a * 1.3))); x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.62, 0, 0, 7); x.fill(); x.restore(); });
      requestAnimationFrame(draw);
    }
  }
  all('.poster').forEach(function (b) { b.addEventListener('click', function () {
    all('video').forEach(function (v) { v.pause(); });
    var v = d.createElement('video'); v.controls = true; v.poster = one('img', b).currentSrc; v.playsInline = true; v.className = 'player'; v.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play video: ', ''));
    b.replaceWith(v); v.focus();
    var go = function (u) { v.src = u; var q = v.play(); if (q) q.catch(function () {}); };
    fetch(b.dataset.video).then(function (a) { if (!a.ok) throw 0; return a.blob(); }).then(function (a) { go(URL.createObjectURL(a)); }).catch(function () { go(b.dataset.video); });
  }); });
  var lb = one('.lb');
  if (lb) {
    var bs = all('.gal button'), n = 0, im = one('img', lb), cap = one('p', lb);
    var show = function (k) { n = (k + bs.length) % bs.length; im.src = bs[n].dataset.full; im.alt = one('img', bs[n]).alt; cap.innerHTML = one('p', bs[n].parentNode).innerHTML; };
    bs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); lb.showModal(); }); });
    one('.x', lb).addEventListener('click', function () { lb.close(); }); one('.prev', lb).addEventListener('click', function () { show(n - 1); }); one('.next', lb).addEventListener('click', function () { show(n + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(n - 1); if (e.key === 'ArrowRight') show(n + 1); });
    lb.addEventListener('close', function () { bs[n].focus(); });
  }
})();
