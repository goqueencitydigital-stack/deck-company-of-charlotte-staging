// Deck Company of Charlotte motion layer. Progressive enhancement: every element is visible without this file,
// and visitors who prefer reduced motion get the static page.
(function () {
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IO = 'IntersectionObserver' in w;

  // Tape-measure scroll progress under the header
  // Browsers with scroll-linked CSS animations drive the tape on the compositor (no script per frame); others use this fallback
  var tape = d.querySelector('.tape i');
  if (tape && !(w.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    // Page height is measured only on load/resize, never inside the scroll loop (reading it there forces a layout every frame)
    var tick = false, H = 1, last = -1;
    var meas = function () { H = Math.max(1, root.scrollHeight - innerHeight); };
    var upd = function () { tick = false; var v = Math.min(1, scrollY / H); if (Math.abs(v - last) < .001) return; last = v; tape.style.transform = 'scaleX(' + v.toFixed(4) + ')'; };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', function () { meas(); upd(); }, { passive: true });
    addEventListener('load', function () { meas(); upd(); });
    if ('ResizeObserver' in w) new ResizeObserver(function () { meas(); }).observe(d.body);
    meas(); upd();
  }
  if (reduce || !IO) { root.classList.add('no-motion'); return; }
  root.classList.add('motion');

  // Reveal on scroll (only for things that start below the fold, so nothing flashes on load)
  // Only section-level blocks reveal (a handful per screen, not dozens of small items), so scrolling stays at a steady frame rate
  var sel = 'main .sec > .wrap > *,.stats-band > .wrap';
  var els = [].slice.call(d.querySelectorAll(sel));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px 60px 0px', threshold: 0 });
  els.forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
    if (el.offsetHeight > innerHeight * 1.6) return; // very tall blocks (long articles) just stay put
    el.classList.add('rv'); io.observe(el);
    el.addEventListener('transitionend', function te() { el.classList.add('rv-done'); el.removeEventListener('transitionend', te); });
  });

  // Count-up numbers (20+, 5.0, 38)
  var nums = [].slice.call(d.querySelectorAll('.stats-band b,.t-stat strong'));
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, txt = el.textContent, m = txt.match(/^(\d+)(\.\d+)?(.*)$/);
      if (!m) return;
      var end = parseFloat(m[1] + (m[2] || '')), dec = m[2] ? m[2].length - 1 : 0, suf = m[3], t0 = null, dur = 1400;
      var step = function (t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); else el.textContent = txt; };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { cio.observe(n); });

  // Marquees and the hero zoom only run while they are on screen
  var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); }); });
  [].forEach.call(d.querySelectorAll('.mq,.hero.home'), function (m) { lio.observe(m); });

  // Plank dividers: boards lay down one by one
  var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); pio.unobserve(e.target); } }); }, { threshold: 0.4 });
  [].forEach.call(d.querySelectorAll('.planks'), function (p) { pio.observe(p); });

  // Hero slideshow of real project photos (extra slides load after the page has loaded)
  var slides = [].slice.call(d.querySelectorAll('.hero .bg .slide')), heroOff = false, heroEl = d.querySelector('.hero.home');
  if (heroEl) new IntersectionObserver(function (es) { heroOff = !es[0].isIntersecting; }).observe(heroEl);
  if (slides.length > 1) {
    var cur = 0;
    var go = function () {
      if (heroOff) return;
      var nx = (cur + 1) % slides.length, im = slides[nx].querySelector('img');
      var show = function () { slides[cur].classList.remove('on'); slides[nx].classList.add('on'); cur = nx; };
      // Decode the next photo off the main thread first, so the crossfade never stalls a frame
      var ready = function () { (im.decode ? im.decode() : Promise.resolve()).then(show, show); };
      if (im.complete && im.naturalWidth) ready(); else im.addEventListener('load', ready, { once: true });
    };
    var start = function () {
      slides.forEach(function (s, i) { var im = s.querySelector('img[data-srcset]'); if (im) setTimeout(function () { im.srcset = im.getAttribute('data-srcset'); im.src = im.getAttribute('data-src'); im.removeAttribute('data-srcset'); }, i * 2500); });
      setInterval(function () { if (!d.hidden) go(); }, 6000);
    };
    if (d.readyState === 'complete') setTimeout(start, 1200); else addEventListener('load', function () { setTimeout(start, 1200); });
  }

  // Gentle 3D tilt on project cards (mouse only)
  if (w.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].forEach.call(d.querySelectorAll('.tile,.feat-card'), function (c) {
      var r = null, ev = null, raf = 0;
      var paint = function () { raf = 0; var x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; c.style.transform = 'perspective(900px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg) translateY(-4px)'; };
      c.addEventListener('pointerenter', function () { r = c.getBoundingClientRect(); c.classList.add('tilting'); });
      c.addEventListener('pointermove', function (e) { ev = e; if (!r) r = c.getBoundingClientRect(); if (!raf) raf = requestAnimationFrame(paint); });
      c.addEventListener('pointerleave', function () { if (raf) cancelAnimationFrame(raf); raf = 0; r = null; c.classList.remove('tilting'); c.style.transform = ''; });
    });

  }

  // "Watch us build it": the isometric deck assembles step by step; click a step to jump to it
  var db = d.querySelector('.db-wrap');
  if (db) {
    var svg = db.querySelector('.db-svg'), items = [].slice.call(db.querySelectorAll('.std-list li')), layers = [].slice.call(svg.querySelectorAll('.db-L'));
    var at = 0, timer = null, auto = true;
    db.classList.add('db-js');
    var settle = null;
    var set = function (n) {
      at = n;
      // Promote the layers to the GPU only while they are moving, then release the memory
      db.classList.add('db-anim'); clearTimeout(settle); settle = setTimeout(function () { db.classList.remove('db-anim'); }, 2400);
      layers.forEach(function (l) { l.classList.toggle('in', +l.getAttribute('data-step') <= n); });
      items.forEach(function (li, i) { li.classList.toggle('on', i + 1 === n); li.classList.toggle('done', i + 1 < n); });
      db.classList.toggle('built', n >= 6);
    };
    var vis = false;
    var play = function () { clearInterval(timer); timer = setInterval(function () { if (!vis) return; if (at >= 6) { clearInterval(timer); return; } set(at + 1); }, 1500); };
    items.forEach(function (li, i) {
      li.setAttribute('tabindex', '0'); li.setAttribute('role', 'button');
      var pick = function () { auto = false; clearInterval(timer); set(i + 1); };
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    var rb = db.querySelector('.db-replay');
    rb && rb.addEventListener('click', function () { set(0); setTimeout(function () { set(1); play(); }, 350); });
    set(0);
    // The build only advances while the drawing is on screen, so nothing animates while you scroll elsewhere
    var dio = new IntersectionObserver(function (es) { es.forEach(function (e) { vis = e.isIntersecting; if (vis && auto && at === 0) { set(1); play(); } }); }, { threshold: 0.5 });
    dio.observe(db.querySelector('.db-stage') || db);
  }
})();
