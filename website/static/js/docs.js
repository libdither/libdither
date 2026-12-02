(function () {
  var sidebar = document.getElementById('docs-sidebar');
  var backdrop = document.getElementById('docs-backdrop');
  var menuBtn = document.getElementById('docs-menu-btn');
  var closeBtn = document.getElementById('drawer-close');

  /* Keep header height CSS variable accurate for sticky rails & anchor offsets */
  var header = document.querySelector('.docs-header');
  function syncHeaderHeight() {
    if (!header) return;
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight, { passive: true });

  /* Mobile chapter drawer */
  function openDrawer() {
    if (!sidebar || !backdrop) return;
    sidebar.classList.add('open');
    backdrop.hidden = false;
    requestAnimationFrame(function () { backdrop.classList.add('open'); });
    document.body.classList.add('docs-drawer-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!sidebar || !backdrop) return;
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.classList.remove('docs-drawer-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(function () {
      if (!sidebar.classList.contains('open')) backdrop.hidden = true;
    }, 240);
  }

  if (menuBtn) menuBtn.addEventListener('click', function () {
    if (sidebar && sidebar.classList.contains('open')) closeDrawer();
    else openDrawer();
  });
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  if (sidebar) {
    sidebar.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
    var active = sidebar.querySelector('a.active');
    if (active && active.scrollIntoView) {
      var r = active.getBoundingClientRect();
      var sr = sidebar.getBoundingClientRect();
      if (r.top < sr.top + 40 || r.bottom > sr.bottom - 40) {
        active.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
  }

  /* Wrap wide tables in a horizontal scroll box so mobile never overflows */
  document.querySelectorAll('.doc-body table').forEach(function (tbl) {
    if (tbl.parentElement && tbl.parentElement.classList.contains('table-wrap')) return;
    var wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  /* Quiet copy buttons on fenced code blocks */
  document.querySelectorAll('.doc-body pre').forEach(function (pre) {
    var host = pre.parentElement && pre.parentElement.classList.contains('highlight')
      ? pre.parentElement : pre;
    if (host.querySelector('.code-copy')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = 'copy';
    btn.setAttribute('aria-label', 'Copy code');
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      var text = (code ? code.innerText : pre.innerText).replace(/\n$/, '');
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = 'copied';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.textContent = 'copy';
          btn.classList.remove('copied');
        }, 1400);
      }).catch(function () {});
    });
    host.appendChild(btn);
  });

  /* Scroll-spy for right-hand "On this page" rail */
  var tocLinks = Array.from(document.querySelectorAll('.toc-right #TableOfContents a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    var headings = [];
    tocLinks.forEach(function (a) {
      var id = decodeURIComponent((a.getAttribute('href') || '').replace(/^#/, ''));
      var el = id && document.getElementById(id);
      if (el) {
        byId[id] = a;
        headings.push(el);
      }
    });
    var setCur = function (id) {
      tocLinks.forEach(function (a) { a.classList.toggle('cur', a === byId[id]); });
    };
    if (headings.length) setCur(headings[0].id);

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setCur(e.target.id);
      });
    }, { rootMargin: '-12% 0px -74% 0px', threshold: 0 });
    headings.forEach(function (h) { obs.observe(h); });
  }

  /* Client-side search modal */
  var modal = document.getElementById('docs-search-modal');
  var input = document.getElementById('docs-search-input');
  var resultsEl = document.getElementById('docs-search-results');
  var searchBtn = document.getElementById('docs-search-btn');
  var searchClose = document.getElementById('docs-search-close');
  var indexData = null;
  var loading = false;
  var selIdx = 0;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function loadIndex(cb) {
    if (indexData) return cb(indexData);
    if (loading) return;
    loading = true;
    fetch('/docs/search-index.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { indexData = d; loading = false; cb(d); })
      .catch(function () { loading = false; });
  }

  function highlight(text, terms) {
    var safe = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      safe = safe.replace(re, '<mark>$1</mark>');
    });
    return safe;
  }

  function makeSnippet(body, terms) {
    var lower = body.toLowerCase();
    var pos = -1;
    for (var i = 0; i < terms.length; i++) {
      var p = lower.indexOf(terms[i]);
      if (p !== -1 && (pos === -1 || p < pos)) pos = p;
    }
    if (pos === -1) return body.slice(0, 140) + (body.length > 140 ? '…' : '');
    var start = Math.max(0, pos - 48);
    var end = Math.min(body.length, pos + 110);
    return (start > 0 ? '…' : '') + body.slice(start, end) + (end < body.length ? '…' : '');
  }

  function runSearch(q) {
    if (!resultsEl) return;
    var trimmed = (q || '').trim().toLowerCase();
    if (!trimmed) {
      resultsEl.innerHTML = '<div class="search-empty">Type to search across all chapters…</div>';
      return;
    }
    var terms = trimmed.split(/\s+/).filter(Boolean);
    loadIndex(function (docs) {
      var scored = [];
      docs.forEach(function (doc) {
        var titleL = doc.title.toLowerCase();
        var headL = (doc.headings || []).join(' ').toLowerCase();
        var bodyL = (doc.body || '').toLowerCase();
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var t = terms[i];
          var hit = false;
          if (titleL.indexOf(t) !== -1) { score += 12; hit = true; }
          if (headL.indexOf(t) !== -1) { score += 6; hit = true; }
          if (bodyL.indexOf(t) !== -1) { score += 2; hit = true; }
          if (!hit) return;
        }
        if (titleL.indexOf(trimmed) !== -1) score += 15;
        scored.push({ doc: doc, score: score });
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      var top = scored.slice(0, 12);
      selIdx = 0;
      if (!top.length) {
        resultsEl.innerHTML = '<div class="search-empty">No matching chapters for &ldquo;' + esc(q) + '&rdquo;.</div>';
        return;
      }
      resultsEl.innerHTML = top.map(function (item, i) {
        var d = item.doc;
        var snip = makeSnippet(d.body || '', terms);
        return '<a class="search-hit' + (i === 0 ? ' sel' : '') + '" role="option" href="' + esc(d.url) + '">' +
          '<div class="search-hit-head"><span class="search-hit-title">' + highlight(d.title, terms) + '</span>' +
          '<span class="search-hit-crumb">' + esc(d.crumb) + '</span></div>' +
          '<div class="search-hit-snip">' + highlight(snip, terms) + '</div></a>';
      }).join('');
    });
  }

  function openSearch() {
    if (!modal || !input) return;
    closeDrawer();
    modal.hidden = false;
    document.body.classList.add('docs-search-open');
    input.value = '';
    runSearch('');
    input.focus();
    loadIndex(function () {});
  }

  function closeSearch() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('docs-search-open');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeSearch();
    });
  }
  if (input) {
    input.addEventListener('input', function () { runSearch(input.value); });
    input.addEventListener('keydown', function (e) {
      var hits = resultsEl ? Array.from(resultsEl.querySelectorAll('.search-hit')) : [];
      if (e.key === 'ArrowDown' && hits.length) {
        e.preventDefault();
        selIdx = (selIdx + 1) % hits.length;
        hits.forEach(function (h, i) { h.classList.toggle('sel', i === selIdx); });
        hits[selIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp' && hits.length) {
        e.preventDefault();
        selIdx = (selIdx - 1 + hits.length) % hits.length;
        hits.forEach(function (h, i) { h.classList.toggle('sel', i === selIdx); });
        hits[selIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && hits[selIdx]) {
        e.preventDefault();
        hits[selIdx].click();
      }
    });
  }

  /* Global shortcuts: s / / / Cmd+K for search, Esc to close, Left/Right for chapter nav */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal && !modal.hidden) closeSearch();
      else openSearch();
      return;
    }
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) { closeSearch(); return; }
      if (sidebar && sidebar.classList.contains('open')) { closeDrawer(); return; }
    }
    if (typing || (modal && !modal.hidden)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 's' || e.key === '/') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'ArrowLeft') {
      var prev = document.querySelector('[data-nav-prev]');
      if (prev) prev.click();
    } else if (e.key === 'ArrowRight') {
      var next = document.querySelector('[data-nav-next]');
      if (next) next.click();
    }
  });
})();
