(function () {
  /* Zero-flicker progressive soft-navigation router across /, /docs/*, /compare/, /compare/<slug>/.
   * Works continuously in every browser (Firefox, Safari, Chromium, mobile) without full page reloads,
   * while keeping every page 100% static HTML-only compatible when JS is disabled. */
  if (typeof window.fetch !== 'function' || typeof window.DOMParser !== 'function' || !window.history || !history.pushState) {
    return;
  }

  window.__ditherRouterActive = true;

  var html = document.documentElement;
  var htmlCache = new Map();
  var loadedScripts = new Set();
  var pageCtrl = null;
  var chapterCtrl = null;
  var navToken = 0;
  var OUT_MS = 165;
  var CH_OUT_MS = 120;
  var IN_MS = 380;

  /* Record scripts already present on initial page load */
  document.querySelectorAll('script[src]').forEach(function (s) {
    try { loadedScripts.add(new URL(s.getAttribute('src'), location.href).pathname); } catch (e) {}
  });

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function kindOf(pathname) {
    if (pathname === '/docs' || pathname.indexOf('/docs/') === 0) return 'docs';
    if (pathname === '/compare' || pathname.indexOf('/compare/') === 0) return 'compare';
    return 'home';
  }

  function isRoutable(url) {
    if (url.origin !== location.origin) return false;
    var p = url.pathname;
    if (p.indexOf('/papers/') === 0 || p.indexOf('/learner-theory/') === 0) return false;
    if (p.indexOf('contestability-sim.html') !== -1) return false;
    if (/\.(pdf|svg|png|jpe?g|webp|gif|json|xml|txt|zip|css|js|woff2?)$/i.test(p)) return false;
    return p === '/' || p === '/index.html' || p === '/docs' || p.indexOf('/docs/') === 0 || p === '/compare' || p.indexOf('/compare/') === 0;
  }

  function cacheKey(url) {
    return url.pathname + url.search;
  }

  function fetchHtml(urlStr) {
    var u;
    try { u = new URL(urlStr, location.href); } catch (e) { return Promise.reject(e); }
    if (!isRoutable(u)) return Promise.reject(new Error('not routable'));
    var key = cacheKey(u);
    var entry = htmlCache.get(key);
    if (entry) return entry.promise;
    var opts = { credentials: 'same-origin' };
    try { opts.priority = 'low'; } catch (e) {}
    var promise = fetch(key, opts).then(function (res) {
      var ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || (ct && ct.indexOf('text/html') === -1)) {
        htmlCache.delete(key);
        throw new Error('non-html');
      }
      return res.text();
    }).then(function (text) {
      entry.html = text;
      return text;
    }).catch(function (err) {
      htmlCache.delete(key);
      throw err;
    });
    entry = { promise: promise, html: null };
    htmlCache.set(key, entry);
    return promise;
  }

  function prefetch(urlStr) {
    return fetchHtml(urlStr).catch(function () {});
  }

  function loadScript(srcPath) {
    if (loadedScripts.has(srcPath)) return Promise.resolve();
    loadedScripts.add(srcPath);
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = srcPath;
      s.onload = resolve;
      s.onerror = resolve;
      document.head.appendChild(s);
    });
  }

  /* Download incoming page-specific CSS with media="not all" (zero visual bleed) so we can
   * switch media="all" + remove old CSS in the exact same frame as the DOM swap! */
  function prepareStylesheets(newDoc) {
    var wanted = [];
    newDoc.querySelectorAll('link[rel="stylesheet"][data-page-css]').forEach(function (l) {
      var href = l.getAttribute('href');
      if (href) wanted.push(href);
    });
    var existing = new Map();
    document.head.querySelectorAll('link[rel="stylesheet"][data-page-css]').forEach(function (l) {
      existing.set(l.getAttribute('href'), l);
    });

    var pendingLinks = [];
    var waitList = [];
    wanted.forEach(function (href) {
      if (existing.has(href)) return;
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.media = 'not all';
      link.setAttribute('data-page-css', '');
      var p = new Promise(function (resolve) {
        var done = false;
        var finish = function () { if (!done) { done = true; resolve(); } };
        link.onload = finish;
        link.onerror = finish;
        setTimeout(finish, 2500);
      });
      document.head.appendChild(link);
      pendingLinks.push(link);
      waitList.push(p);
    });

    return Promise.all(waitList).then(function () {
      return function applyStyles() {
        pendingLinks.forEach(function (l) { l.media = 'all'; });
        existing.forEach(function (l, href) {
          if (wanted.indexOf(href) === -1) l.remove();
        });
      };
    });
  }

  function ensureScripts(newDoc) {
    var loads = [];
    newDoc.querySelectorAll('script[src][data-page-js]').forEach(function (s) {
      try {
        var p = new URL(s.getAttribute('src'), location.href).pathname;
        loads.push(loadScript(p));
      } catch (e) {}
    });
    return Promise.all(loads);
  }

  function captureTopBar() {
    var sels = {
      brand: 'nav.top .brand',
      docs: 'nav.top a[data-nav-item="docs"]',
      compare: 'nav.top a[data-nav-item="compare"]',
      github: 'nav.top a[data-nav-item="github"]',
      theme: 'nav.top .theme-toggle',
      ind: 'nav.top .nav-indicator'
    };
    var map = {};
    Object.keys(sels).forEach(function (k) {
      var el = document.querySelector(sels[k]);
      if (el) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) map[k] = r;
      }
    });
    return map;
  }

  function playTopBarFlip(before) {
    if (!before || reducedMotion()) return;
    var sels = {
      brand: 'nav.top .brand',
      docs: 'nav.top a[data-nav-item="docs"]',
      compare: 'nav.top a[data-nav-item="compare"]',
      github: 'nav.top a[data-nav-item="github"]',
      theme: 'nav.top .theme-toggle',
      ind: 'nav.top .nav-indicator'
    };
    var movers = [];
    Object.keys(sels).forEach(function (k) {
      var el = document.querySelector(sels[k]);
      if (!el) return;
      var oldR = before[k];
      var newR = el.getBoundingClientRect();
      if (!newR.width) return;

      if (k === 'ind' && !oldR) {
        el.style.transition = 'none';
        el.style.transformOrigin = 'left center';
        el.style.transform = 'scaleX(0)';
        el.style.opacity = '0';
        movers.push({ el: el, isNewInd: true });
        return;
      }
      if (!oldR) return;
      var dx = oldR.left - newR.left;
      var dy = oldR.top - newR.top;
      var sx = k === 'ind' ? (oldR.width / newR.width) : 1;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) return;

      el.style.transition = 'none';
      if (k === 'ind') el.style.transformOrigin = 'left center';
      el.style.transform = k === 'ind'
        ? ('translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scaleX(' + sx.toFixed(3) + ')')
        : ('translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)');
      movers.push({ el: el, isNewInd: false });
    });

    if (!movers.length) return;
    /* Force layout so inverse transforms commit before animating to 0 */
    document.body.offsetWidth;
    movers.forEach(function (m) {
      var el = m.el;
      el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
      el.style.transform = 'translate(0,0) scaleX(1)';
      if (m.isNewInd) el.style.opacity = '1';
      setTimeout(function () {
        el.style.transition = '';
        el.style.transform = '';
        el.style.transformOrigin = '';
        el.style.opacity = '';
      }, 360);
    });
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function mountCurrentPage() {
    if (pageCtrl) pageCtrl.abort();
    if (chapterCtrl) chapterCtrl.abort();
    pageCtrl = new AbortController();
    chapterCtrl = new AbortController();
    var sig = pageCtrl.signal;
    if (window.DitherTheme) window.DitherTheme.mount(sig);
    if (window.DitherScoreTip) window.DitherScoreTip.mount(sig);
    if (window.DitherCompare) window.DitherCompare.mount(sig);
    if (window.DitherDocs) window.DitherDocs.mount(sig);
  }

  function scrollToTarget(hash) {
    if (hash) {
      var id = decodeURIComponent(hash.slice(1));
      var target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }

  function updateDocsActiveLink(pathname) {
    var sidebar = document.getElementById('docs-sidebar');
    if (!sidebar) return;
    var target = pathname === '/docs/' || pathname === '/docs' ? '/docs/dither.html' : pathname;
    sidebar.querySelectorAll('a.active').forEach(function (a) {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    });
    var match = sidebar.querySelector('a[href="' + target + '"]');
    if (match) {
      match.classList.add('active');
      match.setAttribute('aria-current', 'page');
    }
  }

  function clearAnimClasses() {
    html.classList.remove('sr-out', 'sr-in', 'sr-out-ch', 'sr-in-ch', 'sr-to-home', 'sr-animating');
  }

  function navigate(urlStr, opts) {
    opts = opts || {};
    var u;
    try { u = new URL(urlStr, location.href); } catch (e) { location.assign(urlStr); return; }
    if (!isRoutable(u)) { location.assign(u.href); return; }

    var token = ++navToken;
    var fromKind = html.dataset.pageKind || kindOf(location.pathname);
    var toKind = kindOf(u.pathname);
    var sameDocs = fromKind === 'docs' && toKind === 'docs' && !!document.getElementById('docs-sidebar');
    var reduce = reducedMotion();

    if (window.DitherScoreTip) window.DitherScoreTip.close();
    var drawerToggle = document.getElementById('docs-drawer-toggle');
    if (drawerToggle) drawerToggle.checked = false;
    var searchModal = document.getElementById('docs-search-modal');
    if (searchModal && !searchModal.hidden) {
      searchModal.hidden = true;
      document.body.classList.remove('docs-search-open');
    }

    /* Start fetching target HTML immediately in parallel with Phase 1 OUT animation */
    var htmlPromise = fetchHtml(u.href);
    var beforeTop = sameDocs ? null : captureTopBar();

    clearAnimClasses();
    var outPromise = Promise.resolve();
    if (!reduce) {
      html.classList.add('sr-animating', sameDocs ? 'sr-out-ch' : 'sr-out');
      if (!sameDocs && toKind === 'home') html.classList.add('sr-to-home');
      outPromise = sleep(sameDocs ? CH_OUT_MS : OUT_MS);
    }

    Promise.all([htmlPromise, outPromise]).then(function (res) {
      if (token !== navToken) return;
      var text = res[0];
      var newDoc = new DOMParser().parseFromString(text, 'text/html');
      if (!newDoc || !newDoc.body) {
        location.assign(u.href);
        return;
      }

      return Promise.all([
        prepareStylesheets(newDoc),
        ensureScripts(newDoc)
      ]).then(function (loaded) {
        if (token !== navToken) return;
        var applyStyles = loaded[0];

        /* Check if the fetched page was a meta-refresh redirect (e.g. /docs/dither/inspirations.html) */
        var metaRefresh = newDoc.querySelector('meta[http-equiv="refresh"]');
        if (metaRefresh) {
          location.assign(u.href);
          return;
        }

        if (sameDocs) {
          /* Fast path: keep top bar, search modal, and left sidebar mounted in place! */
          var newMain = newDoc.getElementById('doc-main');
          var newPager = newDoc.querySelector('.pager');
          var newRight = newDoc.querySelector('aside.toc-right');
          var curMain = document.getElementById('doc-main');
          var curPager = document.querySelector('.pager');
          var curRight = document.querySelector('aside.toc-right');

          if (newMain && curMain) {
            applyStyles();
            curMain.innerHTML = newMain.innerHTML;
            if (newPager && curPager) curPager.innerHTML = newPager.innerHTML;
            if (newRight && curRight) curRight.innerHTML = newRight.innerHTML;
            document.title = newDoc.title;
            if (!opts.pop) history.pushState({ dither: true }, '', u.pathname + u.search + u.hash);
            updateDocsActiveLink(u.pathname);
            scrollToTarget(u.hash);

            if (chapterCtrl) chapterCtrl.abort();
            chapterCtrl = new AbortController();
            if (window.DitherDocs) window.DitherDocs.mountChapter(chapterCtrl.signal);

            clearAnimClasses();
            if (!reduce) {
              html.classList.add('sr-in-ch');
              document.body.offsetWidth;
              html.classList.add('sr-animating');
              html.classList.remove('sr-in-ch');
              setTimeout(function () {
                if (token === navToken) html.classList.remove('sr-animating');
              }, 300);
            }
            return;
          }
        }

        /* Cross-section atomic swap: stylesheet switch + body swap in one frame! */
        applyStyles();
        document.title = newDoc.title;
        html.dataset.pageKind = newDoc.documentElement.dataset.pageKind || toKind;
        document.body.className = newDoc.body.className;

        /* Copy body DOM without duplicating external script tags */
        var frag = document.createDocumentFragment();
        Array.from(newDoc.body.childNodes).forEach(function (node) {
          if (node.nodeType === 1 && node.tagName === 'SCRIPT' && node.getAttribute('src')) return;
          frag.appendChild(document.importNode(node, true));
        });
        document.body.innerHTML = '';
        document.body.appendChild(frag);

        if (!opts.pop) history.pushState({ dither: true }, '', u.pathname + u.search + u.hash);
        scrollToTarget(u.hash);
        mountCurrentPage();

        clearAnimClasses();
        if (!reduce) {
          /* Settle incoming panels to their pre-entry offset, commit layout, then glide in + FLIP top bar */
          html.classList.add('sr-in');
          document.body.offsetWidth;
          playTopBarFlip(beforeTop);
          html.classList.add('sr-animating');
          html.classList.remove('sr-in');
          setTimeout(function () {
            if (token === navToken) html.classList.remove('sr-animating');
          }, IN_MS + 60);
        }
      });
    }).catch(function () {
      if (token !== navToken) return;
      clearAnimClasses();
      location.assign(u.href);
    });
  }

  /* Intercept internal link clicks */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (!isRoutable(u)) return;
    if (u.pathname === location.pathname && u.search === location.search) {
      if (u.hash) return; /* let browser scroll to anchor */
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' });
      return;
    }
    e.preventDefault();
    navigate(u.href, { pop: false });
  });

  /* Hover/focus prefetch on any routable link for instant 0ms switches */
  function onIntent(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    prefetch(a.href);
  }
  document.addEventListener('pointerenter', onIntent, { capture: true, passive: true });
  document.addEventListener('focusin', onIntent, { capture: true, passive: true });

  /* Handle browser Back / Forward smoothly */
  window.addEventListener('popstate', function () {
    navigate(location.href, { pop: true });
  });

  /* Mount initial page controllers cleanly and warm top-level tabs + CSS in background */
  mountCurrentPage();

  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var constrained = conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
  if (!constrained) {
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 250); };
    idle(function () {
      var cur = location.pathname;
      if (cur !== '/') prefetch('/');
      if (cur.indexOf('/docs/') !== 0) prefetch('/docs/dither.html');
      if (cur.indexOf('/compare/') !== 0) prefetch('/compare/');
      ['/css/home.css', '/css/compare.css', '/css/docs.css', '/js/docs.js', '/js/compare.js', '/js/score-tip.js'].forEach(function (asset) {
        fetch(asset, { credentials: 'same-origin' }).catch(function () {});
      });
    });
  }

  window.DitherRouter = { navigate: navigate, prefetch: prefetch };
})();
