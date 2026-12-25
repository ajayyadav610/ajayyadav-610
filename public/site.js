(function () {
  var d = document, r = d.documentElement, all = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  function lang(l) {
    r.lang = l;
    all('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); });
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  lang(saved === 'hi' ? 'hi' : 'en');
  all('[data-l]').forEach(function (b) {
    b.addEventListener('click', function () { lang(b.dataset.l); try { localStorage.setItem('lang', b.dataset.l); } catch (e) {} });
  });
  all('.poster').forEach(function (b) {
    b.addEventListener('click', function () {
      all('video').forEach(function (v) { v.pause(); });
      var v = d.createElement('video');
      v.controls = true; v.playsInline = true; v.className = 'player'; v.poster = b.querySelector('img').currentSrc;
      v.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play video: ', ''));
      b.replaceWith(v); v.focus();
      var go = function (u) { v.src = u; var q = v.play(); if (q) q.catch(function () {}); };
      fetch(b.dataset.video).then(function (a) { if (!a.ok) throw 0; return a.blob(); })
        .then(function (a) { go(URL.createObjectURL(a)); }).catch(function () { go(b.dataset.video); });
    });
  });
})();
