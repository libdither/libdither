(function () {
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function mountMatrix(dataEl) {
    var DATA = JSON.parse(dataEl.textContent);
    var axes = DATA.axes;
    var projects = DATA.projects;
    var dither = DATA.dither;
    var frontierCount = projects.filter(function (p) { return p.paretoLayer === 0; }).length;
    var COLORS = ['var(--c1)', 'var(--c2)'];
    var picks = [];
    var defPicks = DATA.defaultPicks || ['nostr', 'gnunet'];
    defPicks.forEach(function (slug) {
      if (picks.length < 2 && projects.some(function (p) { return p.slug === slug; })) {
        picks.push({ slug: slug, slot: picks.length });
      }
    });
    if (!picks.length && projects.length) picks.push({ slug: projects[0].slug, slot: 0 });

    var sortId = 'frontier';
    var sortDir = 'desc';
    var isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;

    function sortIcon(id) {
      var active = sortId === id;
      var upCls = active && sortDir === 'asc' ? ' on' : '';
      var dnCls = active && sortDir === 'desc' ? ' on' : '';
      return '<svg class="sort-ic" viewBox="0 0 8 11" width="8" height="11" aria-hidden="true">' +
        '<path class="up' + upCls + '" d="M4 1L7.2 4.5H0.8Z"/>' +
        '<path class="dn' + dnCls + '" d="M4 10L0.8 6.5H7.2Z"/>' +
        '</svg>';
    }

    function dotsHtml(ds) {
      return ds.map(function (v) {
        var cls = v === '1' ? 'met' : v === '0.5' ? 'half' : v === '—' ? 'na' : 'no';
        return '<i class="cd ' + cls + '"></i>';
      }).join('');
    }

    function cellHtml(sc, ax, rowKey, isProject) {
      return '<td class="cell' + (isProject && sc.ahead ? ' ahead' : '') + '" style="--f:' + sc.pct + '" tabindex="0" data-tip-row="' + esc(rowKey) + '" data-tip-ax="' + esc(ax.id) + '">' +
        dotsHtml(sc.dots) + '<span class="p">' + sc.pct + '%</span>' +
        '<span class="how">' + esc(sc.how) + '</span></td>';
    }

    function paretoRank(p) {
      return -(p.paretoLayer || 0) * 1000 + p.avg;
    }

    function cycleSort(id) {
      if (id === 'frontier') {
        if (sortId !== 'frontier') {
          sortId = 'frontier';
          sortDir = 'desc';
        } else if (sortDir === 'desc') {
          sortDir = 'asc';
        } else {
          sortId = 'family';
          sortDir = 'asc';
        }
      } else {
        if (sortId !== id) {
          sortId = id;
          sortDir = 'desc';
        } else if (sortDir === 'desc') {
          sortDir = 'asc';
        } else {
          sortId = 'frontier';
          sortDir = 'desc';
        }
      }
      render();
    }

    function render() {
      var tbl = document.getElementById('matrix-table');
      if (!tbl) return;
      var rows = projects.slice();
      if (sortId === 'family') {
        rows.sort(function (a, b) { return (a.familyIndex || 0) - (b.familyIndex || 0); });
      } else if (sortId === 'frontier') {
        var mulF = sortDir === 'asc' ? -1 : 1;
        rows.sort(function (a, b) {
          var diff = paretoRank(b) - paretoRank(a);
          if (diff !== 0) return diff * mulF;
          return (a.familyIndex || 0) - (b.familyIndex || 0);
        });
      } else if (sortId) {
        var mul = sortDir === 'asc' ? -1 : 1;
        rows.sort(function (a, b) {
          var diff = b.scores[sortId].pct - a.scores[sortId].pct;
          if (diff !== 0) return diff * mul;
          var pDiff = paretoRank(b) - paretoRank(a);
          return pDiff !== 0 ? pDiff : (b.avg - a.avg);
        });
      }

      var nameAria = sortId === 'frontier' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
      var nameLabel = sortId === 'family' ? 'Family' : 'Pareto';
      var head = '<thead><tr><th class="name' + (sortId === 'frontier' ? ' on' : '') + '" aria-sort="' + nameAria + '" data-tip-pareto="1">' +
        '<div class="th-wrap th-name-wrap">' +
          '<div class="th-top">' +
            '<button type="button" class="th-sort-id" data-sort="frontier">' +
              '<span class="id">' + projects.length + ' protocols</span>' +
              '<span class="sort-lbl">' + nameLabel + ' ' + sortIcon('frontier') + '</span>' +
            '</button>' +
            '<button type="button" class="th-info" data-info="frontier" aria-label="About Pareto frontier sort">i</button>' +
          '</div>' +
          '<button type="button" class="th-sort-title" data-sort="frontier"><span class="th-title">Project</span></button>' +
        '</div></th>' +
        axes.map(function (a) {
          var aria = sortId === a.id ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
          return '<th class="' + (sortId === a.id ? 'on' : '') + '" aria-sort="' + aria + '" data-tip-header="' + esc(a.id) + '">' +
            '<div class="th-wrap">' +
              '<div class="th-top">' +
                '<button type="button" class="th-sort-id" data-sort="' + esc(a.id) + '">' +
                  '<span class="id">' + esc(a.id) + '</span>' + sortIcon(a.id) +
                '</button>' +
                '<button type="button" class="th-info" data-info="' + esc(a.id) + '" aria-label="About ' + esc(a.id) + ' ' + esc(a.name) + '">i</button>' +
              '</div>' +
              '<button type="button" class="th-sort-title" data-sort="' + esc(a.id) + '"><span class="th-title">' + esc(a.name) + '</span></button>' +
            '</div></th>';
        }).join('') + '</tr></thead>';

      function drow(k, label, note, avgVal) {
        return '<tr class="dither ' + k + '"><td class="name">' + label +
          '<span class="avg num">' + avgVal + '%</span><span class="kind">' + esc(note) + '</span></td>' +
          axes.map(function (a) { return cellHtml(dither[k][a.id], a, '__' + k, false); }).join('') + '</tr>';
      }

      var body =
        drow('theory', 'Dither in theory', 'what the design argues it can reach', dither.theoryAvg) +
        drow('today', 'Dither today', dither.todayNote, dither.todayAvg) +
        rows.map(function (p) {
          var pk = picks.find(function (x) { return x.slug === p.slug; });
          var fr = p.paretoLayer === 0 ? '<span class="fr-tag" title="On the 6-axis Pareto frontier: no surveyed protocol matches or beats it on every axis at once">frontier</span> ' : '';
          return '<tr class="' + (pk ? 'picked' : '') + '" style="' + (pk ? '--pc:' + COLORS[pk.slot] : '') + '">' +
            '<td class="name"><button type="button" data-toggle="' + esc(p.slug) + '" aria-pressed="' + (pk ? 'true' : 'false') + '"><i class="sw" aria-hidden="true"></i>' + esc(p.name) + '</button>' +
            '<span class="avg num">' + p.avg + '%</span>' +
            '<span class="kind">' + fr + esc(p.kind) + ' · <a class="vs-link" href="' + esc(p.url) + '">vs →</a></span></td>' +
            axes.map(function (a) { return cellHtml(p.scores[a.id], a, p.slug, true); }).join('') + '</tr>';
        }).join('');

      tbl.innerHTML = head + '<tbody>' + body + '</tbody>';
      var TIP = window.DitherScoreTip;
      if (TIP) TIP.close();

      tbl.querySelectorAll('[data-sort]').forEach(function (btn) {
        btn.addEventListener('click', function () { cycleSort(btn.dataset.sort); });
      });

      if (TIP) {
        var axById = {};
        axes.forEach(function (a) { axById[a.id] = a; });
        var projBySlug = {};
        projects.forEach(function (p) { projBySlug[p.slug] = p; });

        function showCell(ev, td, pin) {
          var rk = td.dataset.tipRow;
          var ax = axById[td.dataset.tipAx];
          if (!ax) return;
          if (rk === '__theory') {
            TIP.showScore(ev, td, 'Dither in theory', ax, dither.theory[ax.id], { isDither: true, isTheory: true, pin: pin });
          } else if (rk === '__today') {
            TIP.showScore(ev, td, 'Dither today', ax, dither.today[ax.id], { isDither: true, pin: pin });
          } else if (projBySlug[rk]) {
            var p = projBySlug[rk];
            TIP.showScore(ev, td, p.name, ax, p.scores[ax.id], { isDither: false, pin: pin });
          }
        }

        tbl.querySelectorAll('[data-tip-row]').forEach(function (td) {
          if (!isTouch) {
            td.addEventListener('mouseenter', function (ev) { showCell(ev, td, false); });
            td.addEventListener('mousemove', function (ev) { TIP.move(ev, td); });
            td.addEventListener('mouseleave', TIP.hide);
          }
          td.addEventListener('click', function (ev) {
            ev.stopPropagation();
            showCell(ev, td, true);
          });
          td.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              showCell(null, td, true);
            }
          });
        });

        tbl.querySelectorAll('th[data-tip-header]').forEach(function (th) {
          var ax = axById[th.dataset.tipHeader];
          if (!ax) return;
          if (!isTouch) {
            th.addEventListener('mouseenter', function (ev) { TIP.showAxis(ev, th, ax, { pin: false }); });
            th.addEventListener('mousemove', function (ev) { TIP.move(ev, th); });
            th.addEventListener('mouseleave', TIP.hide);
          }
        });

        var paretoTh = tbl.querySelector('th[data-tip-pareto]');
        if (paretoTh && !isTouch) {
          paretoTh.addEventListener('mouseenter', function (ev) { TIP.showPareto(ev, paretoTh, projects.length, frontierCount, { pin: false }); });
          paretoTh.addEventListener('mousemove', function (ev) { TIP.move(ev, paretoTh); });
          paretoTh.addEventListener('mouseleave', TIP.hide);
        }

        tbl.querySelectorAll('.th-info').forEach(function (btn) {
          btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var target = btn.dataset.info;
            if (target === 'frontier') {
              TIP.showPareto(ev, btn, projects.length, frontierCount, {
                pin: true,
                actionLabel: sortId === 'frontier' && sortDir === 'desc' ? 'Group by family' : 'Reset to Pareto ↓',
                onAction: function () {
                  if (sortId === 'frontier' && sortDir === 'desc') { sortId = 'family'; sortDir = 'asc'; }
                  else { sortId = 'frontier'; sortDir = 'desc'; }
                  render();
                }
              });
            } else {
              var ax = axById[target];
              if (!ax) return;
              TIP.showAxis(ev, btn, ax, {
                pin: true,
                actionLabel: 'Sort by ' + ax.id + ' ↓',
                onAction: function () { sortId = ax.id; sortDir = 'desc'; render(); }
              });
            }
          });
        });
      }

      var statusEl = document.getElementById('sort-status');
      if (statusEl) {
        if (sortId === 'frontier' && sortDir === 'desc') {
          statusEl.innerHTML = 'default: <strong>Pareto frontier ↓</strong>';
        } else {
          var label = sortId === 'family'
            ? 'Family order'
            : sortId === 'frontier'
              ? ('Pareto frontier ' + (sortDir === 'desc' ? '↓' : '↑'))
              : (sortId + ' ' + axes.find(function (a) { return a.id === sortId; }).name + ' ' + (sortDir === 'desc' ? '↓' : '↑'));
          statusEl.innerHTML = 'sorted by <strong>' + esc(label) + '</strong> · <button type="button" class="reset-sort">reset</button>';
          statusEl.querySelector('.reset-sort').addEventListener('click', function () {
            sortId = 'frontier';
            sortDir = 'desc';
            render();
          });
        }
      }
      tbl.querySelectorAll('[data-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () { toggle(btn.dataset.toggle); });
      });

      renderRadar();
      renderCards();
    }

    function toggle(slug) {
      var i = picks.findIndex(function (p) { return p.slug === slug; });
      if (i >= 0) {
        picks.splice(i, 1);
      } else {
        if (picks.length >= 2) picks.shift();
        var used = picks.map(function (p) { return p.slot; });
        picks.push({ slug: slug, slot: used.indexOf(0) === -1 ? 0 : 1 });
      }
      render();
    }

    function labelLines(name) {
      if (name.length <= 13 || name.indexOf(' ') === -1) return [name];
      var parts = name.split(' ');
      var mid = Math.ceil(parts.length / 2);
      return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
    }

    function renderRadar() {
      var radarEl = document.getElementById('radar');
      var legendEl = document.getElementById('radar-legend');
      if (!radarEl || !legendEl) return;
      var R = 98;
      var n = axes.length;
      function pt(i, v) {
        var t = -Math.PI / 2 + (2 * Math.PI * i) / n;
        return [Math.cos(t) * R * v, Math.sin(t) * R * v];
      }
      function poly(vals) {
        return vals.map(function (v, i) {
          var p = pt(i, v / 100);
          return p[0].toFixed(1) + ',' + p[1].toFixed(1);
        }).join(' ');
      }

      var s = '';
      [0.25, 0.5, 0.75, 1].forEach(function (r) {
        s += '<polygon points="' + poly(axes.map(function () { return r * 100; })) +
          '" fill="none" stroke="var(--rule)" stroke-width="' + (r === 1 ? 1.2 : 0.7) + '"/>';
      });
      axes.forEach(function (a, i) {
        var p1 = pt(i, 1);
        var lp = pt(i, 1.24);
        s += '<line x1="0" y1="0" x2="' + p1[0].toFixed(1) + '" y2="' + p1[1].toFixed(1) + '" stroke="var(--rule)" stroke-width="0.7"/>';
        var lines = labelLines(a.name);
        if (lines.length === 1) {
          s += '<text x="' + lp[0].toFixed(1) + '" y="' + lp[1].toFixed(1) +
            '" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="var(--muted)">' + esc(lines[0]) + '</text>';
        } else {
          s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] - 5).toFixed(1) +
            '" font-size="9.5" text-anchor="middle" dominant-baseline="middle" fill="var(--muted)">' + esc(lines[0]) +
            '<tspan x="' + lp[0].toFixed(1) + '" dy="11">' + esc(lines[1]) + '</tspan></text>';
        }
      });

      var series = [
        { vals: axes.map(function (a) { return dither.theory[a.id].pct; }), color: 'var(--c0)', dash: '4 3', name: 'Dither in theory' },
        { vals: axes.map(function (a) { return dither.today[a.id].pct; }), color: 'var(--c0)', fill: true, name: 'Dither today' }
      ].concat(picks.map(function (pk) {
        var p = projects.find(function (x) { return x.slug === pk.slug; });
        return { vals: axes.map(function (a) { return p.scores[a.id].pct; }), color: COLORS[pk.slot], name: p.name };
      }));

      series.forEach(function (se) {
        s += '<polygon points="' + poly(se.vals) + '" fill="' + (se.fill ? 'rgba(var(--fill),.25)' : 'none') +
          '" stroke="' + se.color + '" stroke-width="1.8"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : '') + '/>';
      });

      radarEl.innerHTML = s;
      legendEl.innerHTML = series.map(function (se) {
        return '<span><i style="border-color:' + se.color + (se.dash ? ';border-top-style:dashed' : '') + '"></i>' + esc(se.name) + '</span>';
      }).join('');
    }

    function renderCards() {
      var el = document.getElementById('compare-cards');
      if (!el) return;
      if (!picks.length) {
        el.innerHTML = '<p class="hint-card">Pick a project in the table to see where it breaks, what Dither does instead, and what Dither should borrow.</p>';
        return;
      }
      el.innerHTML = picks.map(function (pk) {
        var p = projects.find(function (x) { return x.slug === pk.slug; });
        function listHtml(xs) {
          return '<ul>' + xs.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
        }
        return '<article class="card" style="--pc:' + COLORS[pk.slot] + '">' +
          '<header><h3><a href="' + esc(p.url) + '">' + esc(p.name) + '</a></h3>' +
          '<span class="muted small">' + esc(p.kind) + ' · ' + esc(p.status) + '</span>' +
          '<a class="small" href="' + esc(p.url) + '">vs Dither →</a>' +
          '<button type="button" class="x" data-remove="' + esc(p.slug) + '" aria-label="Remove ' + esc(p.name) + '">✕</button></header>' +
          '<h4>Where it breaks</h4>' + listHtml(p.issues) +
          '<h4>What Dither does instead</h4>' + listHtml(p.approach) +
          (p.learn.length ? '<h4>What Dither should borrow</h4>' + listHtml(p.learn) : '') +
          '<p class="honest">' + p.honesty + '</p></article>';
      }).join('');
      el.querySelectorAll('[data-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () { toggle(btn.dataset.remove); });
      });
    }

    render();
  }

  function mountVersus(dataEl) {
    var TIP = window.DitherScoreTip;
    if (!TIP) return;
    var D = JSON.parse(dataEl.textContent);
    var axById = {};
    D.axes.forEach(function (a) { axById[a.id] = a; });
    var isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    document.querySelectorAll('[data-bell-ax]').forEach(function (row) {
      var ax = axById[row.dataset.bellAx];
      if (!ax) return;
      row.removeAttribute('title');
      var ps = D.proj.scores[ax.id];
      var th = D.dither.theory[ax.id];
      var td = D.dither.today[ax.id];
      var foot = 'Dither in theory: <strong>' + th.pct + '%</strong> (' + th.vals.join(' · ') + ') · today ' + td.pct + '%';
      function trigger(ev, pin) {
        TIP.showScore(ev, row, D.proj.name, ax, ps, { isDither: false, footerHtml: foot, pin: pin });
      }
      if (!isTouch) {
        row.addEventListener('mouseenter', function (ev) { trigger(ev, false); });
        row.addEventListener('mousemove', function (ev) { TIP.move(ev, row); });
        row.addEventListener('mouseleave', TIP.hide);
      }
      row.addEventListener('click', function (ev) {
        ev.stopPropagation();
        trigger(ev, true);
      });
      row.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          trigger(null, true);
        }
      });
    });
  }

  function mount() {
    var matrixData = document.getElementById('compare-data');
    if (matrixData) mountMatrix(matrixData);
    var versusData = document.getElementById('versus-tip-data');
    if (versusData) mountVersus(versusData);
  }

  window.DitherCompare = { mount: mount };
  if (!window.__ditherRouterActive) {
    if (document.readyState === 'complete') mount();
    else document.addEventListener('DOMContentLoaded', function () {
      if (!window.__ditherRouterActive) mount();
    }, { once: true });
  }
})();
