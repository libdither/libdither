(function () {
  var el = null;
  var backdrop = null;
  var pinned = false;
  var activeAnchor = null;
  var globalsBound = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function useSheet() {
    return window.innerWidth <= 760 || (window.matchMedia && window.matchMedia('(hover: none)').matches);
  }

  function levelWord(pct) {
    return pct >= 80 ? 'meets need' : pct >= 25 ? 'partial' : 'not met';
  }

  function parseVal(raw) {
    var s = String(raw || '').trim();
    if (s.indexOf('1') === 0) return { cls: 'met', text: 'met' };
    if (s.indexOf('½') === 0) {
      var m = s.match(/\(([^)]+)\)/);
      return { cls: 'half', text: m ? ('half (' + m[1] + ')') : 'halfway' };
    }
    if (s.indexOf('—') === 0) return { cls: 'na', text: 'n/a' };
    if (s.indexOf('?') === 0) return { cls: 'no', text: 'open (?)' };
    return { cls: 'no', text: 'not met' };
  }

  function clearAnchor() {
    if (activeAnchor) {
      activeAnchor.classList.remove('inspected', 'active');
      activeAnchor = null;
    }
  }

  function ensureNodes() {
    el = document.getElementById('score-tip');
    backdrop = document.getElementById('score-sheet-backdrop');
    return !!el;
  }

  function place(ev, anchorEl) {
    if (!el || el.classList.contains('sheet')) {
      if (el) { el.style.left = ''; el.style.top = ''; }
      return;
    }
    var rect = el.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    if (ev && typeof ev.clientX === 'number' && (ev.clientX || ev.clientY)) {
      var cx = ev.clientX;
      var cy = ev.clientY;
      var flip = cy > vh * 0.52;
      var x = cx + 14;
      if (x + rect.width + 12 > vw) x = cx - rect.width - 14;
      x = Math.max(12, Math.min(x, vw - rect.width - 12));
      var y = flip ? (cy - rect.height - 14) : (cy + 14);
      y = Math.max(12, Math.min(y, vh - rect.height - 12));
      el.style.left = Math.round(x) + 'px';
      el.style.top = Math.round(y) + 'px';
    } else if (anchorEl) {
      var ar = anchorEl.getBoundingClientRect();
      var x2 = Math.max(12, Math.min(ar.left, vw - rect.width - 12));
      var flip2 = ar.bottom + rect.height + 16 > vh && ar.top > rect.height + 16;
      var y2 = flip2 ? (ar.top - rect.height - 8) : (ar.bottom + 8);
      el.style.left = Math.round(x2) + 'px';
      el.style.top = Math.round(Math.max(12, y2)) + 'px';
    }
  }

  function hide(force) {
    if (pinned && !force) return;
    pinned = false;
    clearAnchor();
    if (el) {
      el.className = 'score-tip';
      el.style.left = '';
      el.style.top = '';
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('role', 'tooltip');
    }
    if (backdrop) {
      backdrop.classList.remove('show');
      backdrop.setAttribute('aria-hidden', 'true');
    }
  }

  function open(html, cls, ev, anchorEl, opts) {
    if (!ensureNodes()) return;
    opts = opts || {};
    var wantPin = !!opts.pin;
    if (pinned && !wantPin) return;

    if (wantPin && activeAnchor && activeAnchor === anchorEl && el.classList.contains('show')) {
      hide(true);
      return;
    }

    clearAnchor();
    pinned = wantPin;
    var sheetMode = wantPin && useSheet();

    var fullHtml = html;
    if (wantPin) {
      fullHtml = '<button type="button" class="tip-close" aria-label="Close">&times;</button>' + fullHtml;
    }
    if (wantPin && opts.actionLabel && typeof opts.onAction === 'function') {
      fullHtml += '<div class="tip-actions"><button type="button" class="tip-action-btn">' + esc(opts.actionLabel) + '</button></div>';
    }

    var classes = ['score-tip', 'show'];
    if (cls) classes.push(cls);
    if (wantPin) classes.push('pinned');
    if (sheetMode) classes.push('sheet');
    el.className = classes.join(' ');
    el.innerHTML = fullHtml;
    el.setAttribute('aria-hidden', 'false');
    el.setAttribute('role', sheetMode ? 'dialog' : 'tooltip');

    if (wantPin && anchorEl) {
      activeAnchor = anchorEl;
      anchorEl.classList.add(anchorEl.classList.contains('th-info') ? 'active' : 'inspected');
    }

    if (backdrop) {
      backdrop.classList.toggle('show', sheetMode);
      backdrop.setAttribute('aria-hidden', sheetMode ? 'false' : 'true');
    }

    var closeBtn = el.querySelector('.tip-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { hide(true); });

    var actBtn = el.querySelector('.tip-action-btn');
    if (actBtn && typeof opts.onAction === 'function') {
      actBtn.addEventListener('click', function () {
        var fn = opts.onAction;
        hide(true);
        fn();
      });
    }

    place(sheetMode ? null : ev, anchorEl);
  }

  function showScore(ev, anchorEl, name, ax, sc, opts) {
    opts = opts || {};
    var details = ax.clauseDetails || ax.clauses.map(function (c, i) {
      return { key: String.fromCharCode(97 + i), label: c, weight: null };
    });
    var clausesHtml = details.map(function (cl, i) {
      var v = parseVal(sc.vals[i]);
      var wt = cl.weight != null ? ' <span class="wt">(' + cl.weight + '%)</span>' : '';
      return '<div class="tip-clause"><i class="cd ' + v.cls + '"></i><span>' +
        esc(cl.label) + wt + ' — <span class="verdict ' + v.cls + '">' + esc(v.text) + '</span></span></div>';
    }).join('');

    var aheadBadge = (!opts.isDither && sc.ahead) ? '<span class="tip-ahead">ahead of Dither</span>' : '';
    var sub = levelWord(sc.pct) + (sc.how ? (' · ' + sc.how) : '');
    var html =
      '<div class="tip-head">' +
        '<span class="tip-title">' + esc(name) + ' · ' + esc(ax.id) + ' ' + esc(ax.name) + '</span>' +
        '<span class="tip-pct">' + sc.pct + '%' + (sc.prov ? '?' : '') + aheadBadge + '</span>' +
      '</div>' +
      '<div class="tip-sub">' + esc(sub) + '</div>' +
      '<div class="tip-clauses">' + clausesHtml + '</div>' +
      (sc.why ? '<div class="tip-why">' + esc(sc.why) + '</div>' : '') +
      (opts.footerHtml ? '<div class="tip-foot">' + opts.footerHtml + '</div>' : '');

    var cls = '';
    if (!opts.isDither && sc.ahead) cls = 'ahead';
    else if (opts.isTheory) cls = 'theory';
    open(html, cls, ev, anchorEl, opts);
  }

  function showAxis(ev, anchorEl, ax, opts) {
    opts = opts || {};
    var details = ax.clauseDetails || ax.clauses.map(function (c, i) {
      return { key: String.fromCharCode(97 + i), label: c, detail: '', weight: null };
    });
    var list = details.map(function (cl) {
      var wt = cl.weight != null ? ' <span class="wt">(' + cl.weight + '%)</span>' : '';
      var det = cl.detail ? (' — ' + esc(cl.detail)) : '';
      return '<div class="tip-clause"><span class="ck">(' + esc(cl.key) + ')</span><span><strong>' +
        esc(cl.label) + '</strong>' + wt + det + '</span></div>';
    }).join('');
    var html =
      '<div class="tip-head">' +
        '<span class="tip-title">' + esc(ax.id) + ' ' + esc(ax.name) + '</span>' +
        (!opts.pin ? '<span class="tip-pct wt">click header to sort</span>' : '') +
      '</div>' +
      '<div class="tip-sub">' + esc(ax.blurb) + '</div>' +
      '<div class="tip-clauses">' + list + '</div>' +
      '<div class="tip-foot">Clauses score 0, ½(route) or 1; axis % is their weighted mean.</div>';
    open(html, '', ev, anchorEl, opts);
  }

  function showPareto(ev, anchorEl, count, frontierCount, opts) {
    opts = opts || {};
    var html =
      '<div class="tip-head">' +
        '<span class="tip-title">Pareto frontier sort</span>' +
        (!opts.pin ? '<span class="tip-pct wt">click header to cycle</span>' : '') +
      '</div>' +
      '<div class="tip-sub">' + frontierCount + ' of ' + count + ' surveyed protocols on the frontier</div>' +
      '<div class="tip-why" style="margin-top:0;padding-top:0;border-top:0;font-style:normal"><strong>Frontier</strong> protocols are non-dominated: no other surveyed project matches or beats them on every axis at once. Peeling off successive layers keeps strong single-axis specialists near the top, with the 6-axis average breaking ties inside each layer.</div>' +
      '<div class="tip-foot">Click Project to cycle: Pareto ↓ (default) → Pareto ↑ → grouped by family.</div>';
    open(html, '', ev, anchorEl, opts);
  }

  function move(ev, anchorEl) {
    if (pinned) return;
    place(ev, anchorEl);
  }

  function mount(signal) {
    hide(true);
    ensureNodes();
    var opts = signal ? { signal: signal } : undefined;
    if (backdrop) {
      backdrop.addEventListener('click', function () { hide(true); }, opts);
    }
    if (!globalsBound) {
      globalsBound = true;
      document.addEventListener('click', function (e) {
        if (!pinned) return;
        if (el && el.contains(e.target)) return;
        if (activeAnchor && activeAnchor.contains(e.target)) return;
        hide(true);
      });
      window.addEventListener('scroll', function () { if (!pinned) hide(true); }, { passive: true, capture: true });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(true); });
    }
  }

  window.DitherScoreTip = {
    mount: mount,
    showScore: showScore,
    showAxis: showAxis,
    showPareto: showPareto,
    move: move,
    hide: function () { hide(false); },
    close: function () { hide(true); },
    isPinned: function () { return pinned; }
  };

  if (!window.__ditherRouterActive) {
    if (document.readyState === 'complete') mount();
    else document.addEventListener('DOMContentLoaded', function () {
      if (!window.__ditherRouterActive) mount();
    }, { once: true });
  }
})();
