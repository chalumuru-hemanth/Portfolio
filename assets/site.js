(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* Theme: follow the system unless the visitor picks one. */
  var KEY = 'hs-theme';
  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function current() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var saved = stored();
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);

  var toggle = document.querySelector('[data-theme-toggle]');
  function label() {
    if (toggle) toggle.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (toggle) {
    label();
    toggle.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* storage may be unavailable */ }
      label();
    });
  }

  /* Highlighter sweep on each project's evidence line, once. */
  var receipts = document.querySelectorAll('.receipt');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-on');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6, rootMargin: '0px 0px -8% 0px' });
    receipts.forEach(function (el) { io.observe(el); });
  } else {
    receipts.forEach(function (el) { el.classList.add('is-on'); });
  }

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Diagrams draw themselves once when they scroll into view. */
  var drawings = document.querySelectorAll('[data-draw]');
  if ('IntersectionObserver' in window) {
    var drawIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          drawIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.55 });
    drawings.forEach(function (el) { drawIo.observe(el); });
  } else {
    drawings.forEach(function (el) { el.classList.add('is-drawn'); });
  }

  /* Spotlight: the light in the hero follows the pointer, with a little lag. */
  var hero = document.querySelector('[data-spotlight]');
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hero && fine && !calm) {
    var target = null, pos = null, raf = 0;
    function step() {
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      hero.style.setProperty('--mx', pos.x.toFixed(1) + 'px');
      hero.style.setProperty('--my', pos.y.toFixed(1) + 'px');
      if (Math.abs(target.x - pos.x) > 0.3 || Math.abs(target.y - pos.y) > 0.3) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
      }
    }
    hero.addEventListener('pointermove', function (e) {
      var box = hero.getBoundingClientRect();
      target = { x: e.clientX - box.left, y: e.clientY - box.top };
      if (!pos) pos = { x: box.width * 0.47, y: box.height * 0.34 };
      if (!raf) raf = requestAnimationFrame(step);
    });
  }

  /* Gameplay loop: plays only while on screen, with a pause button. */
  var loop = document.querySelector('[data-loop]');
  var loopBtn = document.querySelector('[data-loop-toggle]');
  if (loop && loopBtn) {
    var userPaused = calm;
    loop.removeAttribute('controls');
    loopBtn.hidden = false;
    function sync() {
      loopBtn.textContent = loop.paused ? 'Play' : 'Pause';
    }
    function tryPlay() {
      var p = loop.play();
      if (p && p.catch) p.catch(function () { sync(); });
    }
    loop.addEventListener('play', sync);
    loop.addEventListener('pause', sync);
    loopBtn.addEventListener('click', function () {
      if (loop.paused) { userPaused = false; tryPlay(); } else { userPaused = true; loop.pause(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !userPaused) tryPlay();
          if (!entry.isIntersecting) loop.pause();
        });
      }, { threshold: 0.35 }).observe(loop);
    } else if (!userPaused) {
      tryPlay();
    }
    sync();
  }

  /* Copy email address. */
  var copy = document.querySelector('[data-copy]');
  if (copy) {
    var idle = copy.textContent;
    copy.addEventListener('click', function () {
      var value = copy.getAttribute('data-copy');
      function done(ok) {
        copy.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        setTimeout(function () { copy.textContent = idle; }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { done(true); }, function () { done(false); });
      } else {
        var range = document.createRange();
        var mail = document.querySelector('.contact__mail');
        if (mail) {
          range.selectNodeContents(mail);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
        done(false);
      }
    });
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
