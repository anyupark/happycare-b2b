// HappyCare investor portal: chapter navigation, language switch, click-through tabs.
(function () {
  var root = document.documentElement;
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var KEY_SEEN = 'hc_investor_seen', KEY_LANG = 'hc_investor_lang';
  var seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY_SEEN) || '{}') || {}; } catch (e) { seen = {}; }

  // ---------- phones get the square (1:1) cut of every video ----------
  // Same film, same timing, same subtitle files; only the picture is re-framed and re-laid-out for a narrow screen.
  // "x.mp4" -> "x-sq.mp4", poster "x.jpg" -> "x-sq.jpg". Without script the wide version plays.
  if (window.matchMedia && window.matchMedia('(max-width: 700px)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.video'), function (box) {
      var v = box.querySelector('video'), src = v && v.querySelector('source');
      if (!src || /-sq\.mp4$/.test(src.getAttribute('src'))) return;
      src.setAttribute('src', src.getAttribute('src').replace(/\.mp4$/, '-sq.mp4'));
      if (v.getAttribute('poster')) v.setAttribute('poster', v.getAttribute('poster').replace(/\.jpg$/, '-sq.jpg'));
      box.classList.add('sq');
      v.load();
    });
  }

  // ---------- language ----------
  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    });
    document.title = lang === 'th' ? 'HappyCare · พอร์ทัลนักลงทุน' : 'HappyCare · Investoren-Portal';
    // German-language videos show Thai subtitles for Thai readers; German subtitles stay in the player menu
    Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
      Array.prototype.forEach.call(v.textTracks, function (t) {
        t.mode = (lang === 'th' && t.language === 'th') ? 'showing' : 'disabled';
      });
    });
    try { localStorage.setItem(KEY_LANG, lang); } catch (e) {}
    document.dispatchEvent(new Event('portal:lang'));
  }
  Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });

  // ---------- chapters ----------
  function progress() {
    var n = chapters.filter(function (c) { return seen[c.id]; }).length;
    document.querySelector('.progress-bar i').style.width = Math.round(100 * n / chapters.length) + '%';
    Array.prototype.forEach.call(document.querySelectorAll('.pcount'), function (el) { el.textContent = n; });
    links.forEach(function (a) { a.classList.toggle('seen', !!seen[a.getAttribute('href').slice(1)]); });
  }
  function show(id, scroll) {
    var target = chapters.filter(function (c) { return c.id === id; })[0] || chapters[0];
    chapters.forEach(function (c) { c.classList.toggle('on', c === target); });
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + target.id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) { if (!v.paused) v.pause(); });
    seen[target.id] = 1;
    try { localStorage.setItem(KEY_SEEN, JSON.stringify(seen)); } catch (e) {}
    progress();
    document.body.classList.remove('menu');
    // jump, do not glide: the new chapter fades in from the top
    if (scroll) { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } }
    document.dispatchEvent(new Event('portal:chapter'));
  }
  window.addEventListener('hashchange', function () { show(location.hash.slice(1), true); });

  // ---------- menu on small screens ----------
  var menuBtn = document.querySelector('.topbar button');
  if (menuBtn) menuBtn.addEventListener('click', function (e) { e.stopPropagation(); document.body.classList.toggle('menu'); });
  document.querySelector('main').addEventListener('click', function () { document.body.classList.remove('menu'); });

  // ---------- click-through tabs ----------
  Array.prototype.forEach.call(document.querySelectorAll('.tabs'), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('.tablist button'));
    var panels = Array.prototype.slice.call(box.querySelectorAll('.panel'));
    function pick(i) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var k = (i + d + tabs.length) % tabs.length; pick(k); tabs[k].focus(); e.preventDefault();
      });
    });
    panels.forEach(function (p, i) {
      Array.prototype.forEach.call(p.querySelectorAll('.tab-next'), function (b) {
        b.addEventListener('click', function () { var k = (i + 1) % tabs.length; pick(k); tabs[k].focus(); });
      });
    });
    pick(0);
  });

  var lang = 'de';
  try { lang = localStorage.getItem(KEY_LANG) || lang; } catch (e) {}
  setLang(lang === 'th' ? 'th' : 'de');
  show(location.hash.slice(1), false);
})();
