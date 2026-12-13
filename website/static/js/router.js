(function () {
  /* Zero-flicker progressive soft-navigation router across /, /docs/*, /compare/, /compare/<slug>/.
   * Works continuously in every browser (Firefox, Safari, Chromium, mobile) without full page reloads,
   * while keeping every page 100% static HTML-only compatible when JS is disabled. */
  if (typeof window.fetch !== 'function' || typeof window.DOMParser !== 'function' || !window.history || !history.pushState) {
    return;
  }

  window.__ditherRouterActive = true;

  var html = document.documentElement;
  html.classList.add('sr-enabled');

  var htmlCache = new Map();
  var styleCache = new Map();
  var loadedScripts = new Set();
  var pageCtrl = null;
  var chapterCtrl = null;
  var navToken = 0;
  var OUT_MS = 165;
  var CH_OUT_MS = 120;
  var IN_MS = 380;

  /* Record scripts and page stylesheets already present on initial page load */
  document.querySelectorAll('script[src]').forEach(function (s) {
    try { loadedScripts.add(new URL(s.getAttribute('src'), location.href).pathname); } catch (e) {}
  });
  document.head.querySelectorAll('link[rel="stylesheet"][data-page-css]').forEach(function (l) {
    var href = l.getAttribute('href');
    if (href) styleCache.set(href, { link: l, ready: Promise.resolve() });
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

  /* Keep page-specific stylesheets resident and parsed in <head> using media="not all"
   * when inactive (never link.disabled, which tears down CSSStyleSheet in Chromium and
   * forces async re-parse + double layout on activation). */
  function preloadStylesheet(href) {
    var existing = styleCache.get(href);
    if (existing) return existing.ready;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.media = 'not all';
    link.setAttribute('data-page-css', '');
    var entry = { link: link, ready: null };
    entry.ready = new Promise(function (resolve) {
      var done = false;
      var finish = function () {
        if (!done) {
          done = true;
          resolve();
        }
      };
      link.onload = finish;
      link.onerror = finish;
      setTimeout(finish, 2500);
    });
    styleCache.set(href, entry);
    document.head.appendChild(link);
    return entry.ready;
  }

  function prepareStylesheets(newDoc) {
    var wanted = new Set();
    newDoc.querySelectorAll('link[rel="stylesheet"][data-page-css]').forEach(function (l) {
      var href = l.getAttribute('href');
      if (href) wanted.add(href);
    });
    var waitList = [];
    wanted.forEach(function (href) {
      waitList.push(preloadStylesheet(href));
    });
    return Promise.all(waitList).then(function () {
      return function applyStyles() {
        styleCache.forEach(function (entry, href) {
          var targetMedia = wanted.has(href) ? 'all' : 'not all';
          if (entry.link.media !== targetMedia) entry.link.media = targetMedia;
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

  var TOP_SELS = {
    brand: 'nav.top .brand',
    docs: 'nav.top a[data-nav-item="docs"]',
    compare: 'nav.top a[data-nav-item="compare"]',
    github: 'nav.top a[data-nav-item="github"]',
    theme: 'nav.top .theme-toggle',
    ind: 'nav.top .nav-indicator'
  };

  function captureTopBar() {
    var map = {};
    Object.keys(TOP_SELS).forEach(function (k) {
      var el = document.querySelector(TOP_SELS[k]);
      if (el) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) map[k] = r;
      }
    });
    return map;
  }

  /* Phase A (read-only): measure all new top-bar rects in one single layout pass */
  function measureTopBarFlip(before) {
    if (!before || reducedMotion()) return [];
    var movers = [];
    Object.keys(TOP_SELS).forEach(function (k) {
      var el = document.querySelector(TOP_SELS[k]);
      if (!el) return;
      var oldR = before[k];
      var newR = el.getBoundingClientRect();
      if (!newR.width) return;

      if (k === 'ind' && !oldR) {
        movers.push({ el: el, isNewInd: true, dx: 0, dy: 0, sx: 0 });
        return;
      }
      if (!oldR) return;
      var dx = oldR.left - newR.left;
      var dy = oldR.top - newR.top;
      var sx = k === 'ind' ? (oldR.width / newR.width) : 1;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) return;
      movers.push({ el: el, isNewInd: false, isInd: k === 'ind', dx: dx, dy: dy, sx: sx });
    });
    return movers;
  }

  /* Phase B (write-only): snap movers to inverse positions before the sr-in paint frame */
  function primeTopBarFlip(movers) {
    movers.forEach(function (m) {
      var el = m.el;
      el.style.transition = 'none';
      el.style.willChange = 'transform, opacity';
      if (m.isNewInd) {
        el.style.transformOrigin = 'left center';
        el.style.transform = 'scaleX(0)';
        el.style.opacity = '0';
      } else {
        if (m.isInd) el.style.transformOrigin = 'left center';
        el.style.transform = m.isInd
          ? ('translate(' + m.dx.toFixed(1) + 'px,' + m.dy.toFixed(1) + 'px) scaleX(' + m.sx.toFixed(3) + ')')
          : ('translate(' + m.dx.toFixed(1) + 'px,' + m.dy.toFixed(1) + 'px)');
      }
    });
  }

  /* Phase C (write-only, on next paint frame): release movers to glide into final positions */
  function releaseTopBarFlip(movers) {
    if (!movers.length) return;
    movers.forEach(function (m) {
      var el = m.el;
      el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
      el.style.transform = 'translate(0,0) scaleX(1)';
      if (m.isNewInd) el.style.opacity = '1';
    });
  }

  function cleanupTopBarFlip(movers) {
    if (!movers.length) return;
    movers.forEach(function (m) {
      var el = m.el;
      el.style.transition = '';
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.opacity = '';
      el.style.willChange = '';
    });
  }

  /* On /compare/, .wrap clips table.matrix to max-height 540px (~9 visible rows).
   * Defer off-screen rows past index 14 until the IN animation settles so low-end
   * devices don't lay out & paint 28 invisible table rows during the transition. */
  function splitDeferredMatrixRows(newDoc) {
    var tbl = newDoc.getElementById('matrix-table');
    if (!tbl) return null;
    var tbody = tbl.querySelector('tbody');
    if (!tbody || tbody.children.length <= 14) return null;
    var extra = [];
    while (tbody.children.length > 14) {
      extra.push(tbody.removeChild(tbody.children[14]));
    }
    return extra;
  }

  function scheduleDeferredMatrixRows(extraRows, signal) {
    if (!extraRows || !extraRows.length) return;
    var tbl = document.getElementById('matrix-table');
    if (!tbl) return;
    var tbody = tbl.querySelector('tbody');
    var wrap = tbl.closest('.wrap');
    if (!tbody) return;
    var flushed = false;
    var idx = 0;

    function flushAllSync() {
      if (flushed || (signal && signal.aborted)) return;
      flushed = true;
      var frag = document.createDocumentFragment();
      while (idx < extraRows.length) {
        frag.appendChild(document.adoptNode(extraRows[idx++]));
      }
      if (frag.childNodes.length && tbody.isConnected) tbody.appendChild(frag);
    }

    function flushChunk() {
      if (flushed || (signal && signal.aborted)) return;
      if (!tbody.isConnected) { flushed = true; return; }
      var frag = document.createDocumentFragment();
      var end = Math.min(idx + 5, extraRows.length);
      while (idx < end) {
        frag.appendChild(document.adoptNode(extraRows[idx++]));
      }
      tbody.appendChild(frag);
      if (idx < extraRows.length) {
        requestAnimationFrame(flushChunk);
      } else {
        flushed = true;
      }
    }

    tbody.__flushDeferredRows = flushAllSync;
    if (wrap) {
      wrap.addEventListener('scroll', flushAllSync, { once: true, passive: true, signal: signal });
    }
    return function startFlush() {
      if (!flushed && !(signal && signal.aborted)) {
        requestAnimationFrame(flushChunk);
      }
    };
  }

  function adoptChildren(srcEl, dstEl, skipExternalScripts) {
    var frag = document.createDocumentFragment();
    var node = srcEl.firstChild;
    while (node) {
      var next = node.nextSibling;
      if (!(skipExternalScripts && node.nodeType === 1 && node.tagName === 'SCRIPT' && node.getAttribute('src'))) {
        frag.appendChild(document.adoptNode(node));
      }
      node = next;
    }
    dstEl.replaceChildren(frag);
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function nextFrame() {
    return new Promise(function (r) { requestAnimationFrame(function () { r(); }); });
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
    var outCommitted = Promise.resolve();
    if (!reduce) {
      html.classList.add('sr-animating', sameDocs ? 'sr-out-ch' : 'sr-out');
      if (!sameDocs && toKind === 'home') html.classList.add('sr-to-home');
      outPromise = sleep(sameDocs ? CH_OUT_MS : OUT_MS);
      /* Wait past Frame 1 paint so the OUT transition commits to the compositor before parsing HTML */
      outCommitted = sleep(32);
    }

    /* Parse HTML + warm CSS/JS in parallel with the OUT animation */
    var prepPromise = Promise.all([htmlPromise, outCommitted]).then(function (res) {
      if (token !== navToken) return null;
      var text = res[0];
      var newDoc = new DOMParser().parseFromString(text, 'text/html');
      if (!newDoc || !newDoc.body) return { fallback: true };
      var metaRefresh = newDoc.querySelector('meta[http-equiv="refresh"]');
      if (metaRefresh) return { fallback: true };
      return Promise.all([
        prepareStylesheets(newDoc),
        ensureScripts(newDoc)
      ]).then(function (loaded) {
        return { newDoc: newDoc, applyStyles: loaded[0] };
      });
    });

    Promise.all([prepPromise, outPromise]).then(function (res) {
      if (token !== navToken) return;
      var prep = res[0];
      if (!prep || prep.fallback) {
        location.assign(u.href);
        return;
      }
      var newDoc = prep.newDoc;
      var applyStyles = prep.applyStyles;

      if (sameDocs) {
        /* Fast path: keep top bar, search modal, and left sidebar mounted in place! */
        var newMain = newDoc.getElementById('doc-main');
        var newPager = newDoc.querySelector('.pager');
        var newRight = newDoc.querySelector('aside.toc-right');
        var curMain = document.getElementById('doc-main');
        var curPager = document.querySelector('.pager');
        var curRight = document.querySelector('aside.toc-right');

        if (newMain && curMain) {
          clearAnimClasses();
          if (!reduce) html.classList.add('sr-in-ch');

          applyStyles();
          adoptChildren(newMain, curMain, false);
          if (newPager && curPager) adoptChildren(newPager, curPager, false);
          if (newRight && curRight) adoptChildren(newRight, curRight, false);
          document.title = newDoc.title;
          if (!opts.pop) history.pushState({ dither: true }, '', u.pathname + u.search + u.hash);
          updateDocsActiveLink(u.pathname);
          scrollToTarget(u.hash);

          if (chapterCtrl) chapterCtrl.abort();
          chapterCtrl = new AbortController();
          if (window.DitherDocs) window.DitherDocs.mountChapter(chapterCtrl.signal);

          if (!reduce) {
            /* Paint one hidden sr-in-ch frame, then glide in smoothly on the compositor */
            requestAnimationFrame(function () {
              if (token !== navToken) return;
              requestAnimationFrame(function () {
                if (token !== navToken) return;
                html.classList.add('sr-animating');
                html.classList.remove('sr-in-ch');
                setTimeout(function () {
                  if (token === navToken) html.classList.remove('sr-animating');
                }, 300);
              });
            });
          }
          return;
        }
      }

      /* Cross-section atomic swap: set sr-in BEFORE inserting DOM so panels start hidden
       * with zero intermediate flash or redundant style invalidation. */
      clearAnimClasses();
      if (!reduce) html.classList.add('sr-in');

      var deferredRows = reduce ? null : splitDeferredMatrixRows(newDoc);
      applyStyles();
      document.title = newDoc.title;
      html.dataset.pageKind = newDoc.documentElement.dataset.pageKind || toKind;
      document.body.className = newDoc.body.className;
      adoptChildren(newDoc.body, document.body, true);

      if (!opts.pop) history.pushState({ dither: true }, '', u.pathname + u.search + u.hash);
      scrollToTarget(u.hash);

      /* Single layout-read pass: measure top-bar FLIP rects BEFORE theme indicator writes */
      var movers = reduce ? [] : measureTopBarFlip(beforeTop);
      mountCurrentPage();
      var startDeferredRows = deferredRows ? scheduleDeferredMatrixRows(deferredRows, pageCtrl.signal) : null;
      if (!reduce) {
        primeTopBarFlip(movers);
        /* Let Frame N paint sr-in (opacity: 0) + inverse FLIP, then glide in on Frame N+1 */
        requestAnimationFrame(function () {
          if (token !== navToken) return;
          requestAnimationFrame(function () {
            if (token !== navToken) return;
            releaseTopBarFlip(movers);
            html.classList.add('sr-animating');
            html.classList.remove('sr-in');
            setTimeout(function () {
              if (token !== navToken) return;
              cleanupTopBarFlip(movers);
              html.classList.remove('sr-animating');
              if (startDeferredRows) startDeferredRows();
            }, IN_MS + 40);
          });
        });
      }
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
      ['/css/home.css', '/css/compare.css', '/css/docs.css'].forEach(preloadStylesheet);
      // The matrix warms its own versioned data URL when mounted.
      ['/js/docs.js', '/js/compare.js', '/js/score-tip.js'].forEach(function (asset) {
        fetch(asset, { credentials: 'same-origin' }).catch(function () {});
      });
    });
  }

  window.DitherRouter = { navigate: navigate, prefetch: prefetch };
})();
