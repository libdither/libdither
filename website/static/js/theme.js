(function () {
  var animTimer = null;

  function current() {
    var t = document.documentElement.dataset.theme;
    return (t === 'light' || t === 'dark') ? t : 'system';
  }

  function mount(signal) {
    var wrap = document.querySelector('.theme-toggle');
    if (!wrap) return;
    var btns = wrap.querySelectorAll('[data-set-theme]');
    var ind = wrap.querySelector('.theme-indicator');
    var opts = signal ? { signal: signal } : undefined;
    var passiveOpts = signal ? { passive: true, signal: signal } : { passive: true };

    function placeIndicator(btn, instant) {
      if (!ind || !btn) return;
      var w = btn.offsetWidth;
      var l = btn.offsetLeft;
      if (instant) ind.style.transition = 'none';
      else ind.style.transition = '';
      ind.style.transform = 'translateX(' + l + 'px) scaleX(' + w + ')';
      ind.classList.add('ready');
      wrap.classList.add('has-ind');
      if (instant) {
        requestAnimationFrame(function () {
          if (signal && signal.aborted) return;
          ind.style.transition = '';
        });
      }
    }

    function sync(instant) {
      var cur = current();
      var activeBtn = null;
      btns.forEach(function (b) {
        var on = b.dataset.setTheme === cur;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) activeBtn = b;
      });
      placeIndicator(activeBtn, instant);
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var next = b.dataset.setTheme;
        if (next === current()) return;
        document.documentElement.classList.add('theme-animating');
        clearTimeout(animTimer);
        animTimer = setTimeout(function () {
          document.documentElement.classList.remove('theme-animating');
        }, 280);
        if (next === 'system') {
          delete document.documentElement.dataset.theme;
          try { localStorage.removeItem('dither-theme'); } catch (e) {}
        } else {
          document.documentElement.dataset.theme = next;
          try { localStorage.setItem('dither-theme', next); } catch (e) {}
        }
        sync(false);
      }, opts);
    });

    sync(true);
    window.addEventListener('resize', function () { sync(true); }, passiveOpts);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (signal && signal.aborted) return;
        sync(true);
      });
    }
  }

  window.DitherTheme = { mount: mount, current: current };
  if (!window.__ditherRouterActive) {
    if (document.readyState === 'complete') mount();
    else document.addEventListener('DOMContentLoaded', function () {
      if (!window.__ditherRouterActive) mount();
    }, { once: true });
  }
})();
