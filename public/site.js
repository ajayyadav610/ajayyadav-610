(function () {
  var d = document, r = d.documentElement, all = function (s) { return [].slice.call(d.querySelectorAll(s)); };

  // language: /hi/... is the Hindi address of every page, so the address bar can always be copied and sent as it is
  function at(p, l) { p = p.replace(/^\/hi(?=\/|$)/, '') || '/'; return l === 'hi' ? '/hi' + p : p; }
  function lang(l) {
    r.lang = l;
    all('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); });
    all('a[href^="/"]').forEach(function (a) { a.setAttribute('href', at(a.getAttribute('href'), l)); });
    if (d.querySelector('link[rel=canonical]')) try { history.replaceState(history.state, '', at(location.pathname, l) + location.search + location.hash); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  lang(/^\/hi(\/|$)/.test(location.pathname) || saved === 'hi' ? 'hi' : 'en');
  all('[data-l]').forEach(function (b) {
    b.addEventListener('click', function () { lang(b.dataset.l); try { localStorage.setItem('lang', b.dataset.l); } catch (e) {} });
  });

  // videos: nothing loads until the visitor asks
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

  // arrivals: things come in once, as they reach the screen (what is already on screen stays as it is)
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px', threshold: 0 });
    var vh = window.innerHeight;
    var list = all('[data-r], .path li, .list li, .posts > div, .nine, .band > h2, .band .case, .wallpics figure, .band .vids article, .life section, .said blockquote, .think p, .legal section, .man div, .split > div, .split > figure, .places, .read aside')
      .filter(function (el) { return el.getBoundingClientRect().top > vh * 0.92; });
    r.classList.add('js');
    list.forEach(function (el) {
      var i = [].indexOf.call(el.parentNode.children, el);
      el.classList.add('rv');
      if (!el.classList.contains('nine')) el.style.setProperty('transition-delay', Math.min(i, 3) * 40 + 'ms');
      io.observe(el);
    });
  }

  // the mantra's own typeface is fetched only after the page has finished loading
  addEventListener('load', function () { setTimeout(function () { r.classList.add('rest'); }, 1200); });

  // the top bar steps aside on the way down and returns on the way up
  var bar = d.getElementById('bar'), last = 0, busy = false;
  if (bar) addEventListener('scroll', function () {
    if (busy) return; busy = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      bar.classList.toggle('up', y > last && y > 500);
      last = y; busy = false;
    });
  }, { passive: true });
})();
