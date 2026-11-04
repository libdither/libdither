// The talk's live figures. Each demo draws on a canvas from a model in ../explainer/engine.js (Explainer)
// or models.js (TalkModels), and runs only while its slide is on screen.
(() => {
  'use strict';
  const E = Explainer;
  const M = TalkModels;
  const D = TalkData;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const pct = (v, d = 0) => (Number.isFinite(v) ? `${(100 * v).toFixed(d)}%` : '—');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------------ drawing kit
  let C = {};
  function tokens() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n) => cs.getPropertyValue(n).trim();
    C = { page: g('--page'), surface: g('--surface'), surface2: g('--surface-2'), ink: g('--ink'), ink2: g('--ink-2'), muted: g('--muted'), grid: g('--grid'), axis: g('--axis'), blue: g('--blue'), orange: g('--orange'), aqua: g('--aqua'), violet: g('--violet'), heat: g('--heat').split(',').map((s) => s.trim()) };
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const alpha = (h, a) => `rgba(${hex(h).join(',')},${a})`;
  const mixRGB = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c) => `rgb(${c.join(',')})`;
  function heat(v) {
    v = clamp(v, 0, 1);
    const st = C.heat;
    const x = v * (st.length - 1);
    const i = Math.min(st.length - 2, Math.floor(x));
    return rgb(mixRGB(hex(st[i]), hex(st[i + 1]), x - i));
  }
  function fit(cv) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  function txt(ctx, s, x, y, { size = 11, color = C.ink2, align = 'left', base = 'alphabetic', weight = 400 } = {}) {
    ctx.font = `${weight} ${size}px ${getComputedStyle(document.documentElement).getPropertyValue('--font')}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = base;
    ctx.fillText(s, x, y);
  }
  function poly(ctx, pts, color, width = 2, dash = []) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }
  function dot(ctx, x, y, r, color, filled = true) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (filled) {
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = C.surface;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = C.surface;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
  function frame(ctx, g) {
    ctx.strokeStyle = C.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(g.left, g.top);
    ctx.lineTo(g.left, g.base);
    ctx.lineTo(g.right, g.base);
    ctx.stroke();
  }
  const decimals = (step) => (String(step).includes('.') ? String(step).split('.')[1].length : 0);
  function wire(fig, st, onChange, format = {}) {
    for (const inp of $$('[data-in]', fig)) {
      const k = inp.dataset.in;
      const out = $(`[data-out="${k}"]`, fig);
      const show = () => {
        st[k] = Number(inp.value);
        if (out) out.textContent = format[k] ? format[k](st[k]) : fmt(st[k], decimals(inp.step));
      };
      inp.addEventListener('input', () => {
        show();
        if (onChange) onChange(k);
      });
      show();
    }
    return {
      set(k, v) {
        const inp = $(`[data-in="${k}"]`, fig);
        if (!inp) return;
        inp.value = v;
        st[k] = Number(inp.value);
        const out = $(`[data-out="${k}"]`, fig);
        if (out) out.textContent = format[k] ? format[k](st[k]) : fmt(st[k], decimals(inp.step));
      },
    };
  }
  const ro = (fig, k, v) => {
    const el = $(`[data-ro="${k}"]`, fig);
    if (el) el.textContent = v;
  };
  const roClass = (fig, k, cls) => {
    const el = $(`[data-ro="${k}"]`, fig);
    if (el) el.className = 'verdict ' + (cls || '');
  };
  const act = (fig, name, fn) => {
    const b = $(`[data-act="${name}"]`, fig);
    if (b) b.addEventListener('click', () => fn(b));
    return b;
  };
  function seg(fig, attr, fn) {
    const bs = $$(`[data-${attr}]`, fig);
    for (const b of bs)
      b.addEventListener('click', () => {
        for (const x of bs) x.setAttribute('aria-pressed', String(x === b));
        fn(b.dataset[attr]);
      });
  }
  const pressed = (b, on) => b && b.setAttribute('aria-pressed', String(on));
  const isPressed = (b) => b && b.getAttribute('aria-pressed') === 'true';

  // ------------------------------------------------------------------ running only what is on screen
  const demos = [];
  function register(el, demo) {
    demo.slide = el.closest('.slide').id;
    demo.el = el;
    demos.push(demo);
    return demo;
  }
  let active = [];
  let last = 0;
  function loop(now) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    last = now;
    for (const d of active) {
      if (d.step) d.step(dt);
      if (d.dirty || d.step) {
        d.draw();
        d.dirty = false;
      }
    }
    requestAnimationFrame(loop);
  }
  function activate(id) {
    for (const d of active) if (d.leave) d.leave();
    active = demos.filter((d) => d.slide === id);
    for (const d of active) {
      if (d.enter) d.enter();
      d.dirty = true;
    }
  }
  window.addEventListener('talk:slide', (e) => activate(e.detail.id));
  window.addEventListener('resize', () => active.forEach((d) => (d.dirty = true)));
  window.addEventListener('talk:reading', () => active.forEach((d) => (d.dirty = true)));
  window.addEventListener('talk:theme', () => {
    tokens();
    for (const d of demos) {
      if (d.retheme) d.retheme();
      d.dirty = true;
    }
  });

  // a function plot on [0,1]², the diagonal, fixed points, and an update path (dark room, self-judge)
  function cobweb(ctx, w, h, f, { fps, path, labelX, labelY }) {
    const g = { left: 36, right: w - 12, top: 10, base: h - 28 };
    const X = (v) => g.left + v * (g.right - g.left);
    const Y = (v) => g.base - v * (g.base - g.top);
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(X(i / 4), g.top);
      ctx.lineTo(X(i / 4), g.base);
      ctx.moveTo(g.left, Y(i / 4));
      ctx.lineTo(g.right, Y(i / 4));
      ctx.stroke();
      txt(ctx, String(i / 4), X(i / 4), g.base + 13, { align: 'center', size: 10, color: C.muted });
      if (i) txt(ctx, String(i / 4), g.left - 5, Y(i / 4) + 3, { align: 'right', size: 10, color: C.muted });
    }
    frame(ctx, g);
    txt(ctx, labelX, g.right, g.base + 24, { align: 'right', size: 10.5 });
    txt(ctx, labelY, g.left + 4, g.top + 10, { size: 10.5 });
    poly(ctx, [[X(0), Y(0)], [X(1), Y(1)]], C.axis, 1.2, [4, 4]);
    const pts = [];
    for (let i = 0; i <= 240; i++) pts.push([X(i / 240), Y(f(i / 240))]);
    poly(ctx, pts, C.blue, 2.4);
    if (path && path.length > 1) {
      const seg = [[X(path[0]), Y(0)], [X(path[0]), Y(f(path[0]))]];
      for (let i = 1; i < path.length; i++) {
        seg.push([X(path[i]), Y(f(path[i - 1]))]);
        seg.push([X(path[i]), Y(f(path[i]))]);
      }
      poly(ctx, seg, alpha(C.orange, 0.85), 1.3);
      dot(ctx, X(path[0]), Y(0), 4, C.orange);
    }
    for (const p of fps) dot(ctx, X(p.x), Y(p.x), 5.5, C.ink, p.stable);
    return { g, X, Y };
  }
  const fromPlot = (cv, ev) => {
    const r = cv.getBoundingClientRect();
    return clamp((ev.clientX - r.left - 36) / (r.width - 48), 0, 1);
  };

  const builders = {};

  // ================================================================== title: a plain that finds its own centre
  builders.titleplain = (cv) => {
    const sim = E.Plain({ s: 5, b: 10, reach: 1.25 });
    sim.reset(7);
    return register(cv, {
      step() {
        if (sim.time < 2400) for (let i = 0; i < 24; i++) sim.step();
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const P = sim.P;
        const cell = Math.min(w, h) / P;
        let peak = 0;
        for (const v of sim.r) if (v > peak) peak = v;
        const scale = Math.max(peak, 3 * sim.rbar());
        for (let j = 0; j < sim.N; j++) {
          const x = j % P;
          const y = Math.floor(j / P);
          ctx.fillStyle = heat(Math.sqrt(sim.r[j] / scale));
          ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
        }
      },
    });
  };

  // ================================================================== the timeline
  builders.timeline = (svg) => {
    const NS = 'http://www.w3.org/2000/svg';
    const card = $('[data-tl-card]', svg.closest('.slide'));
    const W = 1120;
    const left = 150;
    const right = W - 20;
    const t0 = Date.parse('2026-06-01');
    const t1 = Date.parse('2026-11-12');
    const X = (d) => left + ((Date.parse(d) - t0) / (t1 - t0)) * (right - left);
    const laneY = (i) => 52 + i * 70;
    const colorOf = (lane) => `var(--${D.LANES.find((l) => l.id === lane).color})`;
    const el = (tag, attrs, parent = svg) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      parent.appendChild(n);
      return n;
    };
    for (let m = 5; m <= 10; m++) {
      const d = new Date(Date.UTC(2026, m, 1)).toISOString().slice(0, 10);
      const x = X(d);
      el('line', { x1: x, x2: x, y1: 24, y2: 318, class: 'gridline' });
      const t = el('text', { x: x + 4, y: 18, class: 'month' });
      t.textContent = new Date(Date.UTC(2026, m, 1)).toLocaleString('en', { month: 'long', timeZone: 'UTC' });
    }
    const today = X('2026-11-03');
    el('line', { x1: today, x2: today, y1: 24, y2: 318, stroke: 'var(--orange)', 'stroke-dasharray': '3 3' });
    D.LANES.forEach((l, i) => {
      const y = laneY(i);
      el('line', { x1: left - 8, x2: right, y1: y, y2: y, stroke: 'var(--grid)' });
      const t = el('text', { x: 10, y: y - 2, class: 'lane-label' });
      t.textContent = l.label;
      const n = el('text', { x: 10, y: y + 12, class: 'month' });
      n.textContent = l.note;
    });
    // labels for the big events, placed in rows above and below the lane so they don't overlap
    const rows = [-12, 22, -26];
    const lastEnd = new Map();
    const nodes = [];
    const events = D.EVENTS.map((e, i) => ({ ...e, i })).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    for (const e of events) {
      const li = D.LANES.findIndex((l) => l.id === e.lane);
      const x = X(e.date);
      const y = laneY(li) + (e.dy ? 9 : 0);
      const g = el('g', { class: 'ev', tabindex: 0, role: 'button', 'aria-label': `${e.date}: ${e.title}` });
      el('circle', { cx: x, cy: y, r: e.major ? 7 : 4.5, fill: colorOf(e.lane) }, g);
      if (e.major) {
        const label = e.short || e.title;
        const wEst = label.length * 5.6;
        for (let r = 0; r < rows.length; r++) {
          const key = `${li}:${r}`;
          if ((lastEnd.get(key) ?? -1e9) < x - 4) {
            const atEnd = x + wEst > right;
            const t = el('text', { x: atEnd ? x + 3 : x - 3, y: laneY(li) + rows[r], 'text-anchor': atEnd ? 'end' : 'start' }, g);
            t.textContent = label;
            lastEnd.set(key, x + wEst);
            break;
          }
        }
      }
      const show = () => {
        for (const n of nodes) n.classList.remove('sel');
        g.classList.add('sel');
        const lane = D.LANES.find((l) => l.id === e.lane);
        const when = new Date(Date.parse(e.date)).toLocaleDateString('en', { day: 'numeric', month: 'long', timeZone: 'UTC' });
        card.innerHTML = `<span class="d">${when} · ${lane.label}</span><h3>${e.title}</h3><p class="small">${e.body}</p>${e.slide ? `<a class="go" href="#${e.slide}">Go to its slide →</a>` : ''}`;
      };
      g.addEventListener('click', show);
      g.addEventListener('mouseenter', show);
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          show();
          ev.preventDefault();
        }
      });
      nodes.push(g);
    }
    const t = el('text', { x: today + 4, y: 316, class: 'month' });
    t.textContent = 'today';
    return null;
  };

  // ================================================================== the dark room
  builders.darkroom = (fig) => {
    const st = { lambda: 0.8, kappa: 8, pi: 0.3, p0: 0.62 };
    const cv = $('[data-cv="plot"]', fig);
    const demo = register(fig, { draw });
    wire(fig, st, () => (demo.dirty = true));
    cv.addEventListener('pointerdown', (ev) => {
      st.p0 = fromPlot(cv, ev);
      demo.dirty = true;
    });
    function draw() {
      const f = M.darkRoom(st);
      const fps = M.classify(f, M.fixedPoints(f));
      const path = M.iterate(f, st.p0, 1, 40);
      const { ctx, w, h } = fit(cv);
      cobweb(ctx, w, h, f, { fps, path, labelX: 'displayed consensus p', labelY: 'forecasts it produces' });
      const L = M.darkRoomL(st);
      ro(fig, 'L', fmt(L, 2));
      ro(fig, 'fps', fps.map((p) => `${fmt(p.x, 2)}${p.stable ? '' : ' (repels)'}`).join(', '));
      const stable = fps.filter((p) => p.stable);
      if (stable.length > 1) {
        ro(fig, 'verdict', 'fiction equilibria: where the consensus starts decides');
        roClass(fig, 'verdict', 'bad');
      } else if (stable.length === 1) {
        const off = Math.abs(stable[0].x - st.pi);
        ro(fig, 'verdict', off > 0.02 ? `one equilibrium, ${fmt(off, 2)} off the honest estimate` : 'one equilibrium, at the honest estimate');
        roClass(fig, 'verdict', off > 0.02 ? '' : 'good');
      } else {
        ro(fig, 'verdict', 'no stable equilibrium: the consensus oscillates');
        roClass(fig, 'verdict', 'bad');
      }
    }
    return demo;
  };

  // ================================================================== play-dough: a city on a line
  builders.line = (fig) => {
    const base = { commute: 1, kappa: 10, tau: 0.3, demand: 12 };
    const st = { cap: 1.2 };
    let outside = null;
    const city = E.Line(base);
    const free = E.Line(base).run(600).metrics();
    const sync = () => city.set({ cap: st.cap >= 1.2 ? Infinity : st.cap, outside });
    wire(fig, st, sync, { cap: (v) => (v >= 1.2 ? 'none' : fmt(v, 2)) });
    const btn = act(fig, 'outside', (b) => {
      const onNow = !isPressed(b);
      pressed(b, onNow);
      outside = onNow ? free.level + 0.25 : null;
      sync();
    });
    act(fig, 'reset', () => {
      city.r.fill(0.001);
      city.b.fill(0);
    });
    sync();
    city.run(300);
    const cv = $('[data-cv="city"]', fig);
    let k = 0;
    return register(fig, {
      step() {
        for (let i = 0; i < 6; i++) city.step();
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const N = city.N;
        const g = { left: 34, right: w - 10, top: 8, mid: h * 0.6, base: h - 22 };
        const dx = (g.right - g.left) / N;
        const xOf = (j) => g.left + (j + 0.5) * dx;
        const ymax = 1.25;
        const Y1 = (v) => g.mid - (Math.min(v, ymax) / ymax) * (g.mid - g.top - 4);
        for (let j = 0; j < N; j++) {
          const top = Y1(city.r[j]);
          ctx.fillStyle = C.blue;
          ctx.fillRect(xOf(j) - dx * 0.38, top, dx * 0.76, g.mid - top);
        }
        poly(ctx, [[g.left, g.mid], [g.right, g.mid]], C.axis, 1);
        if (Number.isFinite(city.o.cap)) {
          poly(ctx, [[g.left, Y1(city.o.cap)], [g.right, Y1(city.o.cap)]], C.orange, 1.5, [5, 4]);
          txt(ctx, 'lid', g.right - 2, Y1(city.o.cap) - 4, { align: 'right', size: 10, color: C.orange });
        }
        txt(ctx, Deck.store.get('reading', 'both') === 'net' ? 'firing rate' : 'floor space', g.left, g.top + 9, { size: 10, color: C.muted });
        // costs below: rent (+ the lid's price) and the commute
        let cmax = 0;
        for (let j = 0; j < N; j++) cmax = Math.max(cmax, city.a[j] + city.b[j], city.o.commute * Math.abs(city.x[j]));
        cmax = Math.max(cmax, 1);
        const Y2 = (v) => g.base - (v / cmax) * (g.base - g.mid - 14);
        poly(ctx, Array.from({ length: N }, (_, j) => [xOf(j), Y2(city.o.commute * Math.abs(city.x[j]))]), C.muted, 1.5, [4, 3]);
        poly(ctx, Array.from({ length: N }, (_, j) => [xOf(j), Y2(city.a[j] + city.b[j])]), C.orange, 2.2);
        poly(ctx, [[g.left, g.base], [g.right, g.base]], C.axis, 1);
        txt(ctx, 'centre', xOf(city.o.radius), g.base + 14, { align: 'center', size: 10, color: C.muted });
        txt(ctx, 'edge', g.left, g.base + 14, { size: 10, color: C.muted });
        txt(ctx, 'edge', g.right, g.base + 14, { align: 'right', size: 10, color: C.muted });
        if (++k % 10 === 0 || k < 3) {
          const m = city.metrics();
          ro(fig, 'used', String(m.used));
          const d = m.used / free.used - 1;
          ro(fig, 'spread', `${d >= 0 ? '+' : ''}${pct(d)}`);
          ro(fig, 'leaving', outside == null ? 'nobody can' : pct(m.leaving));
        }
      },
    });
  };

  // ================================================================== what plays land
  builders.land = (fig) => {
    const props = $('[data-props]', fig);
    const cards = $('[data-cards]', fig);
    const why = $('[data-why]', fig);
    props.innerHTML = D.PROPS.map((p, i) => `<span data-p="${i}">${i + 1}. ${p}</span>`).join('');
    cards.innerHTML = D.LAND.map((c, i) => `<div class="card clickable" data-i="${i}" tabindex="0" role="button"><h4>${c.name}</h4></div>`).join('');
    why.textContent = 'Which one has all six? Guess, then click.';
    const pick = (i) => {
      const c = D.LAND[i];
      for (const el of $$('.card', cards)) el.classList.toggle('sel', Number(el.dataset.i) === i);
      for (const el of $$('span', props)) {
        const p = Number(el.dataset.p);
        el.className = c.fails.includes(p) ? 'fail' : 'pass';
      }
      why.innerHTML = `<span><b>${c.fails.length ? 'Not land.' : 'Land.'}</b> ${c.why}</span>`;
    };
    cards.addEventListener('click', (e) => {
      const el = e.target.closest('.card');
      if (el) pick(Number(el.dataset.i));
    });
    cards.addEventListener('keydown', (e) => {
      const el = e.target.closest('.card');
      if (el && (e.key === 'Enter' || e.key === ' ')) {
        pick(Number(el.dataset.i));
        e.preventDefault();
      }
    });
    return null;
  };

  // ================================================================== a choice is a race
  builders.race = (fig) => {
    const costs = [0.2, 0.6, 1.0, 1.5, 2.1];
    const st = { tau: 0.6 };
    const counts = new Array(costs.length).fill(0);
    let n = 0;
    let lastRace = null;
    const rnd = E.rng(11);
    const cv = $('[data-cv="race"]', fig);
    const demo = register(fig, { draw });
    wire(fig, st, () => {
      counts.fill(0);
      n = 0;
      lastRace = null;
      demo.dirty = true;
    });
    const runOne = () => {
      const r = E.race(costs, st.tau, rnd);
      counts[r.winner]++;
      n++;
      return r;
    };
    for (let i = 0; i < 300; i++) lastRace = runOne();
    act(fig, 'one', () => {
      lastRace = runOne();
      demo.dirty = true;
    });
    act(fig, 'many', () => {
      for (let i = 0; i < 1000; i++) lastRace = runOne();
      demo.dirty = true;
    });
    act(fig, 'clear', () => {
      counts.fill(0);
      n = 0;
      lastRace = null;
      demo.dirty = true;
    });
    function draw() {
      const { ctx, w, h } = fit(cv);
      const law = E.softmax(costs, st.tau);
      const top = 16;
      const split = h * 0.42;
      // the last race: each clock's ringing time
      txt(ctx, lastRace ? 'last race: when each clock rang (first wins)' : 'press “One race”', 8, 11, { size: 10.5, color: C.muted });
      if (lastRace) {
        const tmax = Math.max(...lastRace.times.filter((t) => Number.isFinite(t))) * 1.05;
        const rowH = (split - top - 6) / costs.length;
        lastRace.times.forEach((t, j) => {
          const y = top + j * rowH + 2;
          const len = Math.min(1, t / tmax) * (w - 90);
          ctx.fillStyle = j === lastRace.winner ? C.orange : alpha(C.muted, 0.45);
          ctx.fillRect(70, y, Math.max(2, len), rowH * 0.62);
          txt(ctx, `cost ${costs[j]}`, 64, y + rowH * 0.5, { align: 'right', size: 10, base: 'middle' });
        });
      }
      // shares against the law
      const base = h - 20;
      const bw = (w - 40) / costs.length;
      const ymax = Math.max(...law) * 1.25;
      const Y = (v) => base - (v / ymax) * (base - split - 10);
      poly(ctx, [[20, base], [w - 20, base]], C.axis, 1);
      costs.forEach((c, j) => {
        const x = 20 + j * bw + bw * 0.2;
        const share = n ? counts[j] / n : 0;
        ctx.fillStyle = C.blue;
        ctx.fillRect(x, Y(share), bw * 0.6, base - Y(share));
        poly(ctx, [[x - 4, Y(law[j])], [x + bw * 0.6 + 4, Y(law[j])]], C.orange, 2.4);
        txt(ctx, `option ${j + 1}`, x + bw * 0.3, base + 13, { align: 'center', size: 10, color: C.muted });
      });
      txt(ctx, 'share of wins (bars) and the softmax e^(−cost/τ)/Z (marks)', 20, split + 4, { size: 10.5, color: C.muted });
      ro(fig, 'n', String(n));
      ro(fig, 'gap', n ? fmt(Math.max(...counts.map((c, j) => Math.abs(c / n - law[j]))), 3) : '—');
    }
    return demo;
  };

  // ================================================================== the water level
  builders.water = (fig) => {
    const st = { demand: 12, commute: 1 };
    const cv = $('[data-cv="water"]', fig);
    const demo = register(fig, { draw });
    wire(fig, st, () => (demo.dirty = true));
    function draw() {
      const R = 20;
      const kappa = 10;
      const sol = M.waterLevel({ radius: R, commute: st.commute, kappa, demand: st.demand });
      const { ctx, w, h } = fit(cv);
      const g = { left: 40, right: w - 14, top: 14, base: h - 24 };
      const ymax = Math.max(st.commute * R * 1.05, sol.mu * 1.25);
      const X = (x) => g.left + ((x + R) / (2 * R)) * (g.right - g.left);
      const Y = (v) => g.base - (v / ymax) * (g.base - g.top);
      // water: from the valley floor up to the level
      ctx.fillStyle = alpha(C.blue, 0.28);
      ctx.beginPath();
      const xs = [];
      for (let i = 0; i <= 400; i++) xs.push(-R + (2 * R * i) / 400);
      ctx.moveTo(X(-R), Y(Math.max(sol.mu, st.commute * R)));
      for (const x of xs) ctx.lineTo(X(x), Y(Math.max(sol.mu, st.commute * Math.abs(x))));
      for (const x of xs.slice().reverse()) ctx.lineTo(X(x), Y(st.commute * Math.abs(x)));
      ctx.closePath();
      ctx.fill();
      poly(ctx, xs.map((x) => [X(x), Y(st.commute * Math.abs(x))]), C.ink2, 2);
      const e = Math.min(R, sol.edge);
      poly(ctx, [[X(-e), Y(sol.mu)], [X(e), Y(sol.mu)]], C.blue, 2.2);
      txt(ctx, `level μ = ${fmt(sol.mu, 2)}`, X(0), Y(sol.mu) - 6, { align: 'center', size: 11, color: C.blue, weight: 600 });
      // depth at one spot
      const x0 = Math.min(e * 0.5, R);
      const depth = Math.max(0, sol.mu - st.commute * x0);
      if (depth > 0) {
        poly(ctx, [[X(x0), Y(st.commute * x0)], [X(x0), Y(sol.mu)]], C.orange, 2, [3, 3]);
        txt(ctx, Deck.store.get('reading', 'both') === 'net' ? 'adaptation' : 'rent', X(x0) + 5, Y(st.commute * x0 + depth / 2), { size: 10.5, color: C.orange });
      }
      frame(ctx, g);
      txt(ctx, 'distance from the centre', g.right, g.base + 16, { align: 'right', size: 10, color: C.muted });
      txt(ctx, Deck.store.get('reading', 'both') === 'net' ? 'wiring cost' : 'commute cost', g.left + 4, g.top + 4, { size: 10, color: C.muted, base: 'top' });
      ro(fig, 'mu', fmt(sol.mu, 2));
      ro(fig, 'edge', sol.edge >= R ? `${R}+ (the valley is full)` : fmt(sol.edge, 1));
    }
    return demo;
  };

  // ================================================================== credit: the ladder and the brigade
  builders.brigade = (fig) => {
    const slide = fig.closest('.slide');
    const ladder = $('[data-ladder]', slide);
    ladder.innerHTML = D.LADDER.map((r, i) => `<li data-i="${i}"><b>${r.name}</b><div class="more">${r.more}</div></li>`).join('');
    ladder.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      const was = li.classList.contains('sel');
      for (const x of $$('li', ladder)) x.classList.remove('sel');
      if (!was) li.classList.add('sel');
    });
    const st = { bid: 0.5, tax: 0.1 };
    const br = E.Brigade({ n: 6, bid: st.bid, tax: st.tax, reward: 10 });
    wire(fig, st, () => br.set({ bid: st.bid, tax: st.tax }));
    act(fig, 'reset', () => br.reset());
    const cv = $('[data-cv="brigade"]', fig);
    let acc = 0;
    return register(fig, {
      step(dt) {
        acc += dt * 12;
        while (acc >= 1) {
          br.episode();
          acc -= 1;
        }
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const target = br.target();
        const n = br.o.n;
        const g = { left: 30, right: w - 10, top: 14, base: h - 34 };
        const ymax = Math.max(...target, ...br.S, 1) * 1.15;
        const Y = (v) => g.base - (Math.max(0, v) / ymax) * (g.base - g.top);
        const bw = (g.right - g.left) / n;
        for (let k = 0; k < n; k++) {
          const x = g.left + k * bw + bw * 0.18;
          ctx.fillStyle = C.blue;
          ctx.fillRect(x, Y(br.S[k]), bw * 0.64, g.base - Y(br.S[k]));
          poly(ctx, [[x - 5, Y(target[k])], [x + bw * 0.64 + 5, Y(target[k])]], C.orange, 2.6);
          txt(ctx, k === n - 1 ? 'acts, paid R' : k === 0 ? 'reads world' : `stage ${k + 1}`, x + bw * 0.32, g.base + 13, { align: 'center', size: 10, color: C.muted });
          if (k < n - 1) {
            const y = g.base + 25;
            poly(ctx, [[x + bw * 0.62 + bw * 0.25, y], [x + bw * 0.45, y]], C.aqua, 1.4);
            poly(ctx, [[x + bw * 0.45 + 5, y - 3], [x + bw * 0.45, y], [x + bw * 0.45 + 5, y + 3]], C.aqua, 1.4);
          }
        }
        txt(ctx, '← payments flow backward', g.left + 8, g.top + 2, { size: 10.5, color: C.aqua, base: 'top' });
        frame(ctx, g);
        ro(fig, 'gamma', fmt(st.bid / (st.bid + st.tax), 3));
        ro(fig, 'ep', String(br.episodes));
      },
    });
  };

  // ================================================================== rock, paper, scissors on shared land
  builders.uses = (fig) => {
    const st = { nu: 0.2 };
    const sim = M.Uses({ nu: st.nu });
    const cv = $('[data-cv="kymo"]', fig);
    const cols = [];
    let snaps = [];
    let k = 0;
    let palette = null;
    // nine solver rounds (3 time units), then one column of the picture: each site's mix of the three uses
    function column() {
      for (let i = 0; i < 9; i++) sim.step();
      if (!palette) palette = [hex(C.blue), hex(C.orange), hex(C.aqua)];
      const surf = hex(C.surface);
      const col = sim.r.map((v) => {
        const t = v[0] + v[1] + v[2];
        const c = [0, 1, 2].map((ch) => (palette[0][ch] * v[0] + palette[1][ch] * v[1] + palette[2][ch] * v[2]) / t);
        // fade toward the background the more evenly the site is shared
        const sharp = (Math.max(v[0], v[1], v[2]) / t - 1 / 3) * 1.5;
        return rgb(mixRGB(surf, c.map(Math.round), clamp(0.25 + sharp, 0.25, 1)));
      });
      cols.push(col);
      if (cols.length > 400) cols.shift();
      if (k % 25 === 0) {
        snaps.push({ t: sim.time, snap: sim.snapshot() });
        while (snaps.length && sim.time - snaps[0].t > 320) snaps.shift();
      }
      k++;
    }
    const restart = () => {
      sim.reset((Math.random() * 1e6) | 0);
      cols.length = 0;
      snaps = [];
    };
    wire(fig, st, () => sim.set({ nu: st.nu }), { nu: (v) => fmt(v, 3) });
    seg(fig, 'mode', (m) => sim.set({ cyclic: m === 'cyclic' }));
    act(fig, 'pigou', (b) => {
      pressed(b, !isPressed(b));
      sim.set({ pigou: isPressed(b) });
    });
    act(fig, 'reset', restart);
    ro(fig, 'thr', fmt(sim.threshold(), 3));
    for (let i = 0; i < 300; i++) column();
    const demo = register(fig, {
      retheme() {
        palette = null;
      },
      step: column,
      draw() {
        const { ctx, w, h } = fit(cv);
        const M_ = sim.o.sites;
        const n = 300;
        const cw = w / n;
        const rh = (h - 4) / M_;
        const start = Math.max(0, cols.length - n);
        for (let c = start; c < cols.length; c++) {
          const x = (c - start) * cw;
          const col = cols[c];
          for (let j = 0; j < M_; j++) {
            ctx.fillStyle = col[j];
            ctx.fillRect(x, 2 + j * rh, cw + 0.6, rh - 0.6);
          }
        }
        const sep = sim.separation();
        ro(fig, 'sep', fmt(sep, 2));
        if (snaps.length && sim.time - snaps[0].t > 200) {
          const moved = sim.movedSince(snaps[0].snap);
          if (sep < 0.45 && moved < 0.05) {
            ro(fig, 'state', 'mixed and still');
            roClass(fig, 'state', '');
          } else if (moved < 0.05) {
            ro(fig, 'state', 'separated, and stopped');
            roClass(fig, 'state', 'good');
          } else {
            ro(fig, 'state', sim.time > 600 ? 'never settles' : 'moving');
            roClass(fig, 'state', 'bad');
          }
        } else ro(fig, 'state', 'starting…');
      },
    });
    return demo;
  };

  // ================================================================== a centre that isn't given
  const PRESETS = {
    flat: { s: 1.5, b: 0, reach: 2, saturate: 0 },
    centre: { s: 2.5, b: 0, reach: 2, saturate: 0 },
    towns: { s: 5, b: 10, reach: 1.25, saturate: 0 },
    cluster: { s: 5, b: 0, reach: 1.25, saturate: 0 },
    hole: { s: 20, b: 0, reach: 1.25, saturate: 0 },
    saturated: { s: 6, b: 12, reach: 1.25, saturate: 2 },
  };
  const S_MAX = 64;
  const B_MAX = 12;
  builders.plain = (fig) => {
    const sim = E.Plain({});
    let knobs = { ...PRESETS.centre };
    let pred = null;
    let mapImg = null;
    let seed = 1;
    let k = 0;
    const cvPlain = $('[data-cv="plain"]', fig);
    const cvMap = $('[data-cv="map"]', fig);
    const getPred = () => pred || (pred = sim.predictor());
    const setKnobs = (p) => {
      knobs = { ...p };
      sim.set({ s: p.s, b: p.b, reach: p.reach, saturate: p.saturate });
      pred = null;
      mapImg = null;
    };
    const restart = () => {
      seed = (seed * 7 + 13) & 0xffff;
      sim.reset(seed);
    };
    for (const b of $$('[data-preset]', fig))
      b.addEventListener('click', () => {
        setKnobs(PRESETS[b.dataset.preset]);
        restart();
        for (const x of $$('[data-preset]', fig)) pressed(x, x === b);
      });
    act(fig, 'reset', restart);
    setKnobs(PRESETS.centre);
    pressed($('[data-preset="centre"]', fig), true);
    restart();
    const mg = (w, h) => ({ left: 30, right: w - 8, top: 8, base: h - 26 });
    const sOf = (fx) => 2 ** (clamp(fx, 0, 1) * Math.log2(S_MAX));
    const fxOf = (s) => Math.log2(clamp(s, 1, S_MAX)) / Math.log2(S_MAX);
    cvMap.addEventListener('pointerdown', (ev) => {
      const r = cvMap.getBoundingClientRect();
      const g = mg(r.width, r.height);
      const fx = (ev.clientX - r.left - g.left) / (g.right - g.left);
      const fy = (g.base - (ev.clientY - r.top)) / (g.base - g.top);
      knobs.s = Math.round(sOf(fx) * 100) / 100;
      knobs.b = Math.round(clamp(fy, 0, 1) * B_MAX * 10) / 10;
      sim.set({ s: knobs.s, b: knobs.b });
      for (const x of $$('[data-preset]', fig)) pressed(x, false);
    });
    const regimeColor = (r, slow) => {
      if (r.regime === 'flat') return C.surface2;
      const c = r.regime === 'one parcel' ? C.ink2 : r.regime === 'towns' ? C.aqua : C.blue;
      return rgb(mixRGB(hex(C.surface), hex(c), slow ? 0.3 : r.regime === 'one parcel' ? 0.85 : 0.6));
    };
    function drawMap() {
      const { ctx, w, h } = fit(cvMap);
      const g = mg(w, h);
      const p = getPred();
      if (!mapImg || mapImg.w !== w || mapImg.h !== h || mapImg.theme !== C.blue) {
        const off = document.createElement('canvas');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        off.width = Math.round(w * dpr);
        off.height = Math.round(h * dpr);
        const o = off.getContext('2d');
        o.setTransform(dpr, 0, 0, dpr, 0, 0);
        const nx = 60;
        const ny = 40;
        const cw = (g.right - g.left) / nx;
        const ch = (g.base - g.top) / ny;
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < ny; j++) {
            const r = p.at(sOf((i + 0.5) / nx), ((j + 0.5) / ny) * B_MAX);
            o.fillStyle = regimeColor(r, r.regime !== 'one parcel' && r.regime !== 'flat' && r.onset > 3000);
            o.fillRect(g.left + i * cw, g.base - (j + 1) * ch, cw + 0.6, ch + 0.6);
          }
        mapImg = { off, w, h, theme: C.blue };
      }
      ctx.drawImage(mapImg.off, 0, 0, w, h);
      frame(ctx, g);
      for (const s of [1, 4, 16, 64]) txt(ctx, String(s), g.left + fxOf(s) * (g.right - g.left), g.base + 12, { align: 'center', size: 10, color: C.muted });
      txt(ctx, 'pull s →', g.right, g.base + 23, { align: 'right', size: 10, color: C.muted });
      txt(ctx, `competition b (0–${B_MAX}) ↑`, g.left + 4, g.top + 10, { size: 10, color: C.ink2 });
      const x = g.left + fxOf(knobs.s) * (g.right - g.left);
      const y = g.base - (knobs.b / B_MAX) * (g.base - g.top);
      dot(ctx, x, y, 6, C.orange);
      // a small legend
      const items = [['flat', C.surface2], ['one centre', regimeColor({ regime: 'one centre' })], ['towns', regimeColor({ regime: 'towns' })], ['one parcel', regimeColor({ regime: 'one parcel' })]];
      let lx = g.left + 4;
      const ly = g.top + 22;
      for (const [name, col] of items) {
        ctx.fillStyle = col;
        ctx.fillRect(lx, ly - 7, 9, 9);
        txt(ctx, name, lx + 12, ly + 1, { size: 9.5, color: C.ink2 });
        lx += 18 + name.length * 5.2;
      }
    }
    function drawPlain() {
      const { ctx, w, h } = fit(cvPlain);
      const P = sim.P;
      const size = Math.min(w, h);
      const cell = size / P;
      let peak = 0;
      for (const v of sim.r) if (v > peak) peak = v;
      const scale = Math.max(peak, 3 * sim.rbar());
      // the plain wraps around, so draw it centred on its busiest site
      let top = 0;
      for (let j = 1; j < sim.N; j++) if (sim.r[j] > sim.r[top]) top = j;
      const ox = peak > 1.3 * sim.rbar() ? (P >> 1) - (top % P) : 0;
      const oy = peak > 1.3 * sim.rbar() ? (P >> 1) - Math.floor(top / P) : 0;
      const wrap = (v) => ((v % P) + P) % P;
      for (let j = 0; j < sim.N; j++) {
        ctx.fillStyle = heat(Math.sqrt(sim.r[j] / scale));
        ctx.fillRect(wrap((j % P) + ox) * cell, wrap(Math.floor(j / P) + oy) * cell, cell + 0.5, cell + 0.5);
      }
    }
    return register(fig, {
      step() {
        for (let i = 0; i < 18; i++) sim.step();
      },
      draw() {
        drawPlain();
        drawMap();
        if (k++ % 12 === 0) {
          const m = sim.metrics();
          const r = getPred().at(knobs.s, knobs.b);
          ro(fig, 's', fmt(knobs.s, 2));
          ro(fig, 'b', fmt(knobs.b, 1));
          ro(fig, 'reach', fmt(knobs.reach, 2) + (knobs.saturate ? `, gain saturates at ${knobs.saturate}` : ''));
          const what = r.regime === 'towns' ? `${r.towns} towns` : r.regime;
          ro(fig, 'pred', r.regime === 'flat' || r.regime === 'one parcel' ? what : `${what}, showing by t ≈ ${Number.isFinite(r.onset) ? Math.round(r.onset) : '∞'}`);
          ro(fig, 'now', m.label);
          ro(fig, 't', String(Math.round(sim.time)));
        }
      },
    });
  };

  // ================================================================== the corrections quiz
  builders.quiz = (el) => {
    const box = $('[data-quiz]', el);
    const score = $('[data-score]', el);
    const answers = Deck.store.get('quiz', {});
    box.innerHTML = D.QUIZ.map((q, i) => `<div class="card" data-i="${i}"><div class="claim">${q.claim}</div><div class="btns"><button class="btn" data-held="1">Held up</button><button class="btn" data-held="0">Withdrawn or narrowed</button></div><div class="ans">${q.answer}</div></div>`).join('');
    const show = (i, guess) => {
      const card = $(`.card[data-i="${i}"]`, box);
      const q = D.QUIZ[i];
      card.classList.add('done');
      for (const b of $$('button', card)) {
        const g = b.dataset.held === '1';
        b.classList.toggle('right', g === q.held);
        b.classList.toggle('wrong', g === guess && g !== q.held);
      }
    };
    const tally = () => {
      const keys = Object.keys(answers);
      const right = keys.filter((i) => answers[i] === D.QUIZ[i].held).length;
      score.textContent = keys.length ? `You: ${right} of ${keys.length} right${keys.length === D.QUIZ.length ? '. Only two of these held.' : ''}` : 'Two of these held up. Which?';
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-held]');
      if (!b) return;
      const i = Number(b.closest('.card').dataset.i);
      answers[i] = b.dataset.held === '1';
      Deck.store.set('quiz', answers);
      show(i, answers[i]);
      tally();
    });
    for (const i of Object.keys(answers)) show(Number(i), answers[i]);
    tally();
    return null;
  };

  // ================================================================== paths or basins
  builders.basins = (fig) => {
    const sim = M.Basins();
    const cv = $('[data-cv="graph"]', fig);
    let from = sim.tokens.slice();
    let anim = 1;
    let playing = false;
    let since = 0;
    const tick = () => {
      from = sim.tokens.slice();
      sim.tick();
      anim = 0;
    };
    seg(fig, 'mode', (m) => {
      sim.o.forgetful = m === 'merge';
      sim.reset();
      from = sim.tokens.slice();
      anim = 1;
    });
    act(fig, 'step', tick);
    const playBtn = act(fig, 'play', (b) => {
      playing = !playing;
      pressed(b, playing);
    });
    act(fig, 'reset', () => {
      sim.reset();
      from = sim.tokens.slice();
      anim = 1;
    });
    return register(fig, {
      leave() {
        playing = false;
        pressed(playBtn, false);
      },
      step(dt) {
        anim = Math.min(1, anim + dt / 0.45);
        if (playing) {
          since += dt;
          if (since > 0.75) {
            since = 0;
            tick();
          }
        }
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const cx = w / 2;
        const cy = h / 2 + 2;
        const R = Math.min(w, h) / 2 - 30;
        const pos = (i) => {
          const a = (i / 16) * 2 * Math.PI - Math.PI / 2;
          return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
        };
        const map = sim.map();
        // arrows
        for (let i = 0; i < 16; i++) {
          const [x1, y1] = pos(i);
          const j = map[i];
          if (j === i) {
            ctx.strokeStyle = alpha(C.ink2, 0.5);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            const [ox, oy] = [(x1 - cx) / R, (y1 - cy) / R];
            ctx.arc(x1 + ox * 12, y1 + oy * 12, 8, 0, 2 * Math.PI);
            ctx.stroke();
            continue;
          }
          const [x2, y2] = pos(j);
          const dx = x2 - x1;
          const dy = y2 - y1;
          const L = Math.hypot(dx, dy);
          const ux = dx / L;
          const uy = dy / L;
          const ax = x2 - ux * 12;
          const ay = y2 - uy * 12;
          poly(ctx, [[x1 + ux * 10, y1 + uy * 10], [ax, ay]], alpha(C.ink2, 0.35), 1.1);
          poly(ctx, [[ax - ux * 6 - uy * 3.5, ay - uy * 6 + ux * 3.5], [ax, ay], [ax - ux * 6 + uy * 3.5, ay - uy * 6 - ux * 3.5]], alpha(C.ink2, 0.55), 1.1);
        }
        // states
        for (let i = 0; i < 16; i++) {
          const [x, y] = pos(i);
          dot(ctx, x, y, 9, C.surface2);
          txt(ctx, String(i), x + ((x - cx) / R) * 19, y + ((y - cy) / R) * 19, { align: 'center', base: 'middle', size: 9.5, color: C.muted });
        }
        // tokens, gliding from where they were
        const counts = new Map();
        const toks = sim.tokens;
        const e = anim < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * anim) : 1;
        toks.forEach((t, k) => {
          const [x1, y1] = pos(from[k]);
          const [x2, y2] = pos(t);
          const n = counts.get(t) || 0;
          counts.set(t, n + 1);
          dot(ctx, x1 + (x2 - x1) * e, y1 + (y2 - y1) * e, 5.5, sim.o.forgetful ? C.orange : C.blue);
        });
        if (e === 1)
          for (const [t, n] of counts)
            if (n > 1) {
              const [x, y] = pos(t);
              txt(ctx, `×${n}`, x - ((x - cx) / R) * 22, y - ((y - cy) / R) * 22, { align: 'center', base: 'middle', size: 11, color: C.ink, weight: 600 });
            }
        ro(fig, 'ticks', String(sim.ticks));
        ro(fig, 'occ', String(sim.occupied()));
        ro(fig, 'bits', fmt(sim.bits(), 2));
        ro(fig, 'heat', fmt(sim.heat, 2));
      },
    });
  };

  // ================================================================== a judge asked about itself
  builders.selfjudge = (fig) => {
    const st = { r: 0.5, T: 0.24, eta: 1, liar: false, x0: 0.9 };
    const cv = $('[data-cv="plot"]', fig);
    const demo = register(fig, { draw });
    wire(fig, st, () => (demo.dirty = true), { T: (v) => fmt(v, 3) });
    seg(fig, 'mode', (m) => {
      st.liar = m === 'liar';
      demo.dirty = true;
    });
    cv.addEventListener('pointerdown', (ev) => {
      st.x0 = fromPlot(cv, ev);
      demo.dirty = true;
    });
    function draw() {
      const f = M.selfJudge(st);
      const fps = M.classify(f, M.fixedPoints(f), st.eta);
      const path = M.iterate(f, st.x0, st.eta, 60);
      const { ctx, w, h } = fit(cv);
      cobweb(ctx, w, h, f, { fps, path, labelX: 'its chance x of returning true', labelY: 'what the oracle makes of it' });
      ro(fig, 'fps', fps.map((p) => fmt(p.x, 3) + (p.stable ? '' : ' (repels)')).join(', '));
      const stable = fps.filter((p) => p.stable);
      if (stable.length >= 2) {
        ro(fig, 'verdict', 'two selves: where it starts decides which');
        roClass(fig, 'verdict', '');
      } else if (stable.length === 1) {
        ro(fig, 'verdict', `settles at ${fmt(stable[0].x, 3)}`);
        roClass(fig, 'verdict', 'good');
      } else {
        const long = M.iterate(f, st.x0, st.eta, 2000);
        const a = long[long.length - 2];
        const b = long[long.length - 1];
        ro(fig, 'verdict', Math.abs(a - b) > 1e-3 ? `self-simulation flips forever between ${fmt(Math.min(a, b), 3)} and ${fmt(Math.max(a, b), 3)}` : 'no stable self');
        roClass(fig, 'verdict', 'bad');
      }
    }
    return demo;
  };

  // ================================================================== captured compute: lock-in and entrants
  builders.stocks = (fig) => {
    const st = { grip: 1.5, floor: 0.05, rust: 0.02, handBack: 0, spill: 0, adv: 2 };
    let mode = 'even';
    const sim = M.Stocks({});
    const hist = [];
    let lifetimes = 0;
    let crossed = null;
    let pStar = null;
    let pending = null;
    const cv = $('[data-cv="shares"]', fig);
    const WINDOW = { even: 60, entrant: 240 };
    const restart = () => {
      sim.set({ grip: st.grip, floor: st.floor, rust: st.rust, handBack: mode === 'even' ? st.handBack : 0, spill: mode === 'even' ? st.spill : 0, N: 5 });
      if (mode === 'even') sim.evenStart((Math.random() * 1e6) | 0);
      else sim.entrantStart(st.adv);
      hist.length = 0;
      lifetimes = 0;
      crossed = null;
      hist.push(sim.shares());
      if (mode === 'entrant') {
        pStar = null;
        clearTimeout(pending);
        pending = setTimeout(() => {
          pStar = M.entrantFloor(st.grip, st.adv);
        }, 30);
      }
    };
    wire(fig, st, () => {
      clearTimeout(restart.t);
      restart.t = setTimeout(restart, 120);
    }, { floor: (v) => fmt(v, 3), rust: (v) => fmt(v, 3), spill: (v) => fmt(v, 3), adv: (v) => `${fmt(v, 2)}×` });
    seg(fig, 'mode', (m) => {
      mode = m;
      for (const el of $$('[data-only]', fig)) el.hidden = el.dataset.only !== m;
      $('[data-ro-even]', fig).hidden = m !== 'even';
      $('[data-ro-entrant]', fig).hidden = m !== 'entrant';
      restart();
    });
    for (const el of $$('[data-only]', fig)) el.hidden = el.dataset.only !== mode;
    act(fig, 'reset', restart);
    restart();
    const colors = () => [C.blue, C.orange, C.aqua, C.violet, C.muted];
    return register(fig, {
      step() {
        const W = WINDOW[mode];
        if (lifetimes >= W) return;
        const per = mode === 'even' ? 0.3 : 1.2;
        sim.run(per / st.rust);
        lifetimes += per;
        const sh = sim.shares();
        hist.push(sh);
        if (mode === 'entrant' && crossed == null && sh[1] > sh[0]) crossed = sim.time;
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const g = { left: 30, right: w - 10, top: 8, base: h - 24 };
        const W = WINDOW[mode];
        const n = hist.length;
        const X = (i) => g.left + ((i * (mode === 'even' ? 0.3 : 1.2)) / W) * (g.right - g.left);
        const Y = (v) => g.base - v * (g.base - g.top);
        const cs = colors();
        const k = hist[0] ? hist[0].length : 0;
        let below = new Array(n).fill(0);
        for (let s = 0; s < k; s++) {
          ctx.fillStyle = alpha(cs[s % cs.length], 0.78);
          ctx.beginPath();
          for (let i = 0; i < n; i++) ctx.lineTo(X(i), Y(below[i] + hist[i][s]));
          for (let i = n - 1; i >= 0; i--) ctx.lineTo(X(i), Y(below[i]));
          ctx.closePath();
          ctx.fill();
          below = below.map((b, i) => b + hist[i][s]);
        }
        frame(ctx, g);
        txt(ctx, '1', g.left - 6, g.top + 8, { align: 'right', size: 10, color: C.muted });
        txt(ctx, '0', g.left - 6, g.base, { align: 'right', size: 10, color: C.muted });
        txt(ctx, `time in rust lifetimes (1/δ), 0–${W}`, g.right, g.base + 15, { align: 'right', size: 10, color: C.muted });
        if (mode === 'entrant') {
          // the incumbent is stacked first, at the bottom; the entrant above it
          txt(ctx, 'incumbent', g.left + 6, g.base - 6, { size: 10.5, color: C.surface, weight: 600 });
          txt(ctx, 'entrant', g.left + 6, g.top + 14, { size: 10.5, color: C.surface, weight: 600 });
        }
        if (mode === 'even') {
          const gs = M.gStar({ N: 5, F: 1, floor: st.floor, rust: st.rust, handBack: st.handBack, spill: st.spill });
          ro(fig, 'gstar', fmt(gs, 3));
          const locks = st.grip > gs;
          ro(fig, 'verdict', locks ? 'grip above the line: one site takes over' : 'grip below the line: the split holds');
          roClass(fig, 'verdict', locks ? 'bad' : 'good');
          ro(fig, 'top', pct(sim.top()));
          ro(fig, 'time', `${Math.round(sim.time).toLocaleString('en')}`);
        } else {
          const p = st.floor / 1;
          ro(fig, 'p', pct(p, 1));
          ro(fig, 'pstar', pStar == null ? '…' : pStar < 1e-4 ? `${(100 * pStar).toExponential(1)}%` : pct(pStar, pStar < 0.01 ? 2 : 1));
          let v;
          let cls = '';
          if (crossed != null) {
            v = `the entrant took over at t = ${Math.round(crossed).toLocaleString('en')}`;
            cls = 'good';
          } else if (pStar != null && p < pStar) {
            v = 'predicted: stuck at its floor';
            cls = 'bad';
          } else v = lifetimes >= WINDOW.entrant ? 'not yet: still climbing' : 'climbing…';
          ro(fig, 'everdict', v);
          roClass(fig, 'everdict', cls);
          ro(fig, 'etime', `${Math.round(sim.time).toLocaleString('en')}`);
        }
      },
    });
  };

  // ================================================================== forget at the churn rate
  builders.forget = (fig) => {
    const churns = Object.keys(M.FORGET.series).map(Number);
    let sel = 0.03;
    const box = $('[data-churns]', fig);
    box.innerHTML = churns.map((c) => `<button data-churn="${c}" aria-pressed="${c === sel}">${(100 * c).toFixed(1)}%</button>`).join('');
    const cv = $('[data-cv="curve"]', fig);
    const demo = register(fig, { draw });
    seg(fig, 'churn', (c) => {
      sel = Number(c);
      demo.dirty = true;
    });
    function draw() {
      const { ctx, w, h } = fit(cv);
      const g = { left: 40, right: w - 10, top: 8, base: h - 24 };
      const grid = M.FORGET.grid;
      const lx = (f) => (Math.log10(f) + 6) / (Math.log10(0.3) + 6);
      const X = (f) => g.left + lx(f) * (g.right - g.left);
      const all = Object.values(M.FORGET.series).flat();
      const ymin = Math.min(...all);
      const ymax = Math.max(...all);
      const Y = (v) => g.base - ((v - ymin) / (ymax - ymin)) * (g.base - g.top);
      poly(ctx, [[g.left, Y(0)], [g.right, Y(0)]], C.grid, 1);
      for (const c of churns) {
        const s = M.FORGET.series[c];
        poly(ctx, grid.map((f, i) => [X(f), Y(s[i])]), c === sel ? C.blue : alpha(C.muted, 0.5), c === sel ? 2.6 : 1.2);
      }
      poly(ctx, [[X(sel), g.top], [X(sel), g.base]], C.orange, 1.4, [4, 3]);
      const s = M.FORGET.series[sel];
      let b = 0;
      s.forEach((v, i) => {
        if (v > s[b]) b = i;
      });
      dot(ctx, X(grid[b]), Y(s[b]), 5, C.blue);
      txt(ctx, 'f = churn', X(sel) + 4, g.top + 10, { size: 10, color: C.orange });
      for (const f of [1e-6, 1e-4, 1e-2]) txt(ctx, f.toExponential(0).replace('e-', 'e−'), X(f), g.base + 12, { align: 'center', size: 10, color: C.muted });
      txt(ctx, 'forgetting rate f →', g.right, g.base + 22, { align: 'right', size: 10, color: C.muted });
      txt(ctx, 'growth', g.left - 4, g.top + 8, { align: 'right', size: 10, color: C.muted });
      frame(ctx, g);
      ro(fig, 'best', `${(100 * grid[b]).toPrecision(2)}% a step`);
      const r = s[b] / s[0];
      ro(fig, 'gain', r > 1.95 ? `${r.toFixed(0)}×` : `+${((r - 1) * 100).toFixed(0)}%`);
    }
    return demo;
  };

  // ================================================================== votes on the predictions
  builders.predictions = (table) => {
    const votes = Deck.store.get('votes', {});
    for (const row of $$('tr[data-p]', table)) {
      const id = row.dataset.p;
      const cell = $('.vote', row);
      cell.innerHTML = ['agree', 'unsure', 'disagree'].map((v) => `<button class="btn" data-v="${v}" aria-pressed="${votes[id] === v}">${v}</button>`).join(' ');
      cell.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        votes[id] = b.dataset.v;
        Deck.store.set('votes', votes);
        for (const x of $$('button', cell)) pressed(x, x === b);
      });
    }
    return null;
  };

  // ================================================================== claims as challenge games
  builders.claims = (fig) => {
    const W = [
      { id: 'double', name: 'f(n) = 2n', bad: null, loops: null },
      { id: 'succ', name: 'f(n) = n + 1', bad: null, loops: null },
      { id: 'seven', name: 'fails at 7', bad: 7, loops: null },
      { id: 'loop', name: 'loops from 5 on', bad: null, loops: 5 },
    ];
    const st = { budget: 5, w: null, self: false };
    const box = $('[data-witnesses]', fig);
    const out = $('[data-verdict]', fig);
    box.innerHTML = W.map((w) => `<button class="btn" data-w="${w.id}" aria-pressed="false">${w.name}</button>`).join('');
    const say = (html, cls = '') => {
      out.innerHTML = html;
      out.style.borderColor = cls === 'bad' ? 'var(--orange)' : cls === 'good' ? 'var(--aqua)' : '';
    };
    seg(fig, 'w', (id) => {
      st.w = W.find((w) => w.id === id);
      say(`Witness: <b>${st.w.name}</b>. Search it, or certify it.`);
    });
    wire(fig, st, null, { budget: (v) => `n < ${v}` });
    const need = () => {
      if (!st.w) say('Pick a witness first.');
      return st.w;
    };
    act(fig, 'search', () => {
      const w = need();
      if (!w) return;
      for (let n = 0; n < st.budget; n++) {
        if (w.bad === n) return say(`<b>Refuted.</b> f(${n}) is not a natural number: a counterexample anyone can re-run.`, 'bad');
        if (w.loops != null && n >= w.loops) return say(`<b>Open.</b> f(${n}) didn’t finish within the step limit. A timeout is not a counterexample: “a timeout produces no logical conclusion”.`);
      }
      say(`<b>Open.</b> No counterexample among n &lt; ${st.budget}. Search never proves a “for all”.`);
    });
    const induct = () => {
      const w = need();
      if (!w) return;
      if (st.self) return say(`<b>Proved, circularly.</b> Allowed to assume the claim at k + 1, the certifier proves every witness, “${w.name}” included. That is Curry’s paradox: a checker that trusts its current self proves everything.`, 'bad');
      if (w.bad != null) return say(`<b>Not certified.</b> The step from k = ${w.bad - 1} to ${w.bad} fails, and it hands back the counterexample n = ${w.bad}.`, 'bad');
      if (w.loops != null) return say('<b>Open.</b> The step needs f(k + 1) to finish, and nothing in the rules shows it does.');
      say('<b>Proved given</b> [induction, assuming the claim only at the smaller k; the five hand-proved rules].', 'good');
    };
    act(fig, 'induct', induct);
    act(fig, 'self', (b) => {
      st.self = !st.self;
      pressed(b, st.self);
      b.textContent = st.self ? 'Lock it again' : 'Unlock: trust yourself';
      if (st.w) induct();
    });
    return null;
  };

  // ================================================================== discussion
  builders.discuss = (slide) => {
    const cats = ['All', ...new Set(D.QUESTIONS.map((q) => q[2]))];
    let cat = 'All';
    const titleOf = (id) => {
      const s = document.getElementById(id);
      return s ? s.dataset.title : id;
    };
    const box = $('[data-roulette]', slide);
    const catBox = $('[data-cats]', slide);
    catBox.innerHTML = cats.map((c) => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
    let lastI = -1;
    const shuffle = () => {
      const pool = D.QUESTIONS.map((q, i) => [q, i]).filter(([q]) => cat === 'All' || q[2] === cat);
      let pick = pool[Math.floor(Math.random() * pool.length)];
      if (pool.length > 1) while (pick[1] === lastI) pick = pool[Math.floor(Math.random() * pool.length)];
      lastI = pick[1];
      const [text, from] = pick[0];
      box.innerHTML = `${text}<span class="from">from <a href="#${from}">${titleOf(from)}</a></span>`;
    };
    seg(slide, 'cat', (c) => {
      cat = c;
      shuffle();
    });
    act(slide, 'shuffle', shuffle);
    $('[data-qwall]', slide).innerHTML = D.QUESTIONS.map(([text, from]) => `<div class="card">${text}<div class="from"><a href="#${from}">${titleOf(from)}</a></div></div>`).join('');
    shuffle();
    return null;
  };

  // ------------------------------------------------------------------ start
  tokens();
  for (const el of $$('[data-demo]')) {
    const b = builders[el.dataset.demo];
    if (b) b(el);
  }
  builders.discuss(document.getElementById('discuss'));
  Deck.start();
  requestAnimationFrame(loop);
})();
