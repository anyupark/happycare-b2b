// HappyCare investor portal: motion. Purely an extra on top of portal.js.
// Nothing here is needed to read the page; with "reduce motion" on, only the play buttons are added.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  // ---------- big play button on each video ----------
  // The browser's own controls stay hidden until the video has been started: on Android, Chrome otherwise
  // lays its own grey play button over the picture, next to ours.
  all('.video').forEach(function (box) {
    var v = box.querySelector('video'); if (!v) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'play';
    b.setAttribute('aria-label', 'Video abspielen / เล่นวิดีโอ');
    function start() { v.controls = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    v.controls = false;
    b.addEventListener('click', start);
    v.addEventListener('click', function () { if (!v.controls) start(); });
    v.addEventListener('play', function () { v.controls = true; box.classList.add('playing'); });
    v.addEventListener('ended', function () { v.controls = false; box.classList.remove('playing'); });
    box.appendChild(b);
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('mo');

  // ---------- arrows in the buttons move on hover ----------
  all('.btn').forEach(function (a) {
    Array.prototype.slice.call(a.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var m = n.nodeValue.match(/^(\s*)([←→])(\s*)$/); if (!m) return;
      var s = document.createElement('span'); s.className = 'arr'; s.setAttribute('aria-hidden', 'true'); s.textContent = m[2];
      var f = document.createDocumentFragment();
      if (m[1]) f.appendChild(document.createTextNode(m[1]));
      f.appendChild(s);
      if (m[3]) f.appendChild(document.createTextNode(m[3]));
      a.replaceChild(f, n);
    });
  });

  // ---------- reveal on scroll ----------
  all('.chapter').forEach(function (ch) {
    all('.block, .ch-foot', ch).forEach(function (b) { b.classList.add('rv'); });
  });
  all('.tiles, .cards, .flow, .cols, .shots, .people, .bul').forEach(function (g) {
    Array.prototype.slice.call(g.children).forEach(function (c, i) { c.classList.add('st'); c.style.setProperty('--i', Math.min(i, 8)); });
  });
  all('.chart').forEach(function (c) {
    c.classList.add('gr');
    all('.bar', c).forEach(function (bar, i) {
      all('.col2, .v', bar).forEach(function (el) { el.style.setProperty('--i', i); });
    });
  });

  // numbers count up once: "51.000", "200+", "THB 10M". Ranges, years and decimals are left alone.
  var NUM = /^(\D*?)(\d{1,3}(?:[.,]\d{3})+|\d+)(\D*)$/;
  function countUp(el) {
    if (el.__counted) return; el.__counted = true;
    var leaves = el.children.length ? all('span', el).filter(function (s) { return !s.children.length; }) : [el];
    leaves.forEach(function (leaf) {
      var full = leaf.textContent, m = full.match(NUM); if (!m) return;
      var digits = m[2].replace(/[.,]/g, ''), target = parseInt(digits, 10);
      if (!target || (digits.length === 4 && m[2].length === 4 && target >= 1900 && target <= 2100)) return;
      var sep = (m[2].match(/[.,]/) || [''])[0], t0 = null, dur = 1100;
      function fmt(n) { var s = String(n); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s; }
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        leaf.textContent = p < 1 ? m[1] + fmt(Math.round(target * e)) + m[3] : full;
        if (p < 1) requestAnimationFrame(step);
      }
      leaf.textContent = m[1] + fmt(0) + m[3];
      requestAnimationFrame(step);
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; el.classList.add('in'); io.unobserve(el);
      all('.tile .num, .panel.on .big', el).forEach(function (n) { setTimeout(function () { countUp(n); }, 180); });
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
  all('.rv, .gr').forEach(function (el) { io.observe(el); });
  // safety net: never leave anything hidden if the observer does not fire (old browsers, print)
  window.addEventListener('beforeprint', function () { all('.rv, .gr').forEach(function (el) { el.classList.add('in'); }); });

  // ---------- sidebar marker slides to the open chapter ----------
  var nav = document.querySelector('.nav'), pill = document.createElement('span');
  pill.className = 'nav-pill'; nav.insertBefore(pill, nav.firstChild);
  function placePill() {
    var on = nav.querySelector('a.on'); if (!on) return;
    pill.style.transform = 'translateY(' + on.offsetTop + 'px)';
    pill.style.height = on.offsetHeight + 'px';
  }
  var seenBefore = {};
  all('.nav a').forEach(function (a) { seenBefore[a.getAttribute('href')] = a.classList.contains('seen'); });
  function onChapter() {
    placePill();
    all('.nav a').forEach(function (a) {
      var k = a.getAttribute('href'), now = a.classList.contains('seen');
      if (now && !seenBefore[k]) { a.classList.add('pop'); setTimeout(function () { a.classList.remove('pop'); }, 600); }
      seenBefore[k] = now;
    });
  }
  document.addEventListener('portal:chapter', onChapter);
  document.addEventListener('portal:lang', function () {
    var main = document.querySelector('main');
    main.classList.remove('swap'); void main.offsetWidth; main.classList.add('swap');
    requestAnimationFrame(placePill);
  });
  window.addEventListener('resize', placePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePill);
  pill.style.transition = 'none'; placePill(); void pill.offsetWidth; pill.style.transition = '';
})();
