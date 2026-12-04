// Deck Company of Charlotte motion layer. Progressive enhancement: every element is visible without this file,
// and visitors who prefer reduced motion get the static page.
(function () {
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IO = 'IntersectionObserver' in w;

  // Tape-measure scroll progress under the header
  var tape = d.querySelector('.tape i');
  if (tape) {
    var tick = false;
    var upd = function () { var h = root.scrollHeight - innerHeight; tape.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; tick = false; };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  if (reduce || !IO) { root.classList.add('no-motion'); return; }
  root.classList.add('motion');

  // Reveal on scroll (only for things that start below the fold, so nothing flashes on load)
  var sel = '.sec-head,.tile,.cat,.feat-card,.quote,.owner > *,.std-list li,.timeline li,.area-links a,.faq-item,.stats-band > .wrap > div,.prose > h2,.prose > h3,.card,.proj,.trust .t-item,.trust .t-stat,.db-wrap,.photo-belt,.est-wrap,.badge-spin';
  var els = [].slice.call(d.querySelectorAll(sel));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0 });
  els.forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
    var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0;
    el.style.setProperty('--rd', Math.min(sib, 6) * 70 + 'ms');
    el.classList.add('rv'); io.observe(el);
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

  // Plank dividers: boards lay down one by one
  var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); pio.unobserve(e.target); } }); }, { threshold: 0.4 });
  [].forEach.call(d.querySelectorAll('.planks'), function (p) { pio.observe(p); });

  // Hero slideshow of real project photos (extra slides load after the page has loaded)
  var slides = [].slice.call(d.querySelectorAll('.hero .bg .slide'));
  if (slides.length > 1) {
    var cur = 0;
    var go = function () {
      var nx = (cur + 1) % slides.length, im = slides[nx].querySelector('img');
      var show = function () { slides[cur].classList.remove('on'); slides[nx].classList.add('on'); cur = nx; };
      if (im.complete && im.naturalWidth) show(); else im.addEventListener('load', show, { once: true });
    };
    var start = function () {
      slides.forEach(function (s) { var im = s.querySelector('img[data-srcset]'); if (im) { im.srcset = im.getAttribute('data-srcset'); im.src = im.getAttribute('data-src'); im.removeAttribute('data-srcset'); } });
      setInterval(function () { if (!d.hidden) go(); }, 6000);
    };
    if (d.readyState === 'complete') setTimeout(start, 1200); else addEventListener('load', function () { setTimeout(start, 1200); });
  }

  // Gentle 3D tilt on project cards (mouse only)
  if (w.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    [].forEach.call(d.querySelectorAll('.tile,.feat-card'), function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(900px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg) translateY(-4px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }

  // "Watch us build it": the isometric deck assembles step by step; click a step to jump to it
  var db = d.querySelector('.db-wrap');
  if (db) {
    var svg = db.querySelector('.db-svg'), items = [].slice.call(db.querySelectorAll('.std-list li')), layers = [].slice.call(svg.querySelectorAll('.db-L'));
    var at = 0, timer = null, auto = true;
    db.classList.add('db-js');
    var set = function (n) {
      at = n;
      layers.forEach(function (l) { l.classList.toggle('in', +l.getAttribute('data-step') <= n); });
      items.forEach(function (li, i) { li.classList.toggle('on', i + 1 === n); li.classList.toggle('done', i + 1 < n); });
      db.classList.toggle('built', n >= 6);
    };
    var play = function () { clearInterval(timer); timer = setInterval(function () { if (at >= 6) { clearInterval(timer); return; } set(at + 1); }, 1500); };
    items.forEach(function (li, i) {
      li.setAttribute('tabindex', '0'); li.setAttribute('role', 'button');
      var pick = function () { auto = false; clearInterval(timer); set(i + 1); };
      li.addEventListener('click', pick);
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    var rb = db.querySelector('.db-replay');
    rb && rb.addEventListener('click', function () { set(0); setTimeout(function () { set(1); play(); }, 350); });
    set(0);
    var dio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && auto && at === 0) { set(1); play(); dio.disconnect(); } }); }, { threshold: 0.35 });
    dio.observe(db);
  }
})();
