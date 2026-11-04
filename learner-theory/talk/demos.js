// The talk's toys. Each draws on a canvas from a model in ../explainer/engine.js (Explainer) or models.js
// (TalkModels), and runs only while its slide is on screen.
(() => {
  'use strict';
  const E = Explainer;
  const M = TalkModels;
  const D = TalkData;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------------ drawing kit
  let C = {};
  function tokens() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n) => cs.getPropertyValue(n).trim();
    C = { surface: g('--surface'), surface2: g('--surface-2'), ink: g('--ink'), ink2: g('--ink-2'), muted: g('--muted'), grid: g('--grid'), axis: g('--axis'), blue: g('--blue'), orange: g('--orange'), aqua: g('--aqua'), violet: g('--violet'), heat: g('--heat').split(',').map((s) => s.trim()), font: g('--font') };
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
    ctx.font = `${weight} ${size}px ${C.font}`;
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
    ctx.fillStyle = filled ? color : C.surface;
    ctx.fill();
    ctx.strokeStyle = filled ? C.surface : color;
    ctx.lineWidth = filled ? 1.5 : 2;
    ctx.stroke();
    ctx.restore();
  }
  function axes(ctx, g) {
    poly(ctx, [[g.left, g.top], [g.left, g.base], [g.right, g.base]], C.axis, 1);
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
  }
  const ro = (fig, k, v, cls) => {
    const el = $(`[data-ro="${k}"]`, fig);
    if (!el) return;
    el.textContent = v;
    if (cls !== undefined) el.className = 'verdict ' + cls;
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
  const net = () => document.documentElement.dataset.reading === 'net';

  // ------------------------------------------------------------------ run only what's on screen
  const demos = [];
  function register(el, demo) {
    demo.slide = el.closest('.slide').id;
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
  window.addEventListener('talk:slide', (e) => {
    for (const d of active) if (d.leave) d.leave();
    active = demos.filter((d) => d.slide === e.detail.id);
    for (const d of active) d.dirty = true;
  });
  const redraw = () => active.forEach((d) => (d.dirty = true));
  window.addEventListener('resize', redraw);
  window.addEventListener('talk:reading', redraw);
  window.addEventListener('talk:theme', () => {
    tokens();
    for (const d of demos) {
      if (d.retheme) d.retheme();
      d.dirty = true;
    }
  });

  // y = f(x) on [0,1]², the diagonal, fixed points (filled attract, hollow repel) and an update path
  function cobweb(ctx, w, h, f, fps, path, { x: xl, y: yl, mark }) {
    const g = { left: 30, right: w - 10, top: 10, base: h - 24 };
    const X = (v) => g.left + v * (g.right - g.left);
    const Y = (v) => g.base - v * (g.base - g.top);
    axes(ctx, g);
    txt(ctx, xl, g.right, g.base + 16, { align: 'right', size: 11, color: C.muted });
    txt(ctx, yl, g.left + 6, g.top + 6, { size: 11, color: C.muted, base: 'top' });
    poly(ctx, [[X(0), Y(0)], [X(1), Y(1)]], C.axis, 1.2, [4, 4]);
    if (mark != null) {
      poly(ctx, [[X(mark.at), g.top], [X(mark.at), g.base]], alpha(C.aqua, 0.8), 1.4, [3, 4]);
      txt(ctx, mark.label, X(mark.at) + 4, g.base - 6, { size: 11, color: C.aqua });
    }
    const pts = [];
    for (let i = 0; i <= 240; i++) pts.push([X(i / 240), Y(f(i / 240))]);
    poly(ctx, pts, C.blue, 2.6);
    if (path && path.length > 1) {
      const seg = [[X(path[0]), Y(0)], [X(path[0]), Y(f(path[0]))]];
      for (let i = 1; i < path.length; i++) {
        seg.push([X(path[i]), Y(f(path[i - 1]))]);
        seg.push([X(path[i]), Y(f(path[i]))]);
      }
      poly(ctx, seg, alpha(C.orange, 0.85), 1.3);
      dot(ctx, X(path[0]), Y(0), 4.5, C.orange);
    }
    for (const p of fps) dot(ctx, X(p.x), Y(p.x), 6, C.ink, p.stable);
  }
  const fromPlot = (cv, ev) => {
    const r = cv.getBoundingClientRect();
    return clamp((ev.clientX - r.left - 30) / (r.width - 40), 0, 1);
  };

  const builders = {};

  // ================================================================== title: towns nobody placed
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
          ctx.fillStyle = heat(Math.sqrt(sim.r[j] / scale));
          ctx.fillRect((j % P) * cell, Math.floor(j / P) * cell, cell + 0.5, cell + 0.5);
        }
      },
    });
  };

  // ================================================================== timeline
  builders.timeline = (svg) => {
    const NS = 'http://www.w3.org/2000/svg';
    const W = 1120;
    const left = 120;
    const right = W - 24;
    const t0 = Date.parse('2026-06-01');
    const t1 = Date.parse('2026-11-12');
    const X = (d) => left + ((Date.parse(d) - t0) / (t1 - t0)) * (right - left);
    const laneY = (i) => 48 + i * 66;
    const colorOf = (lane) => `var(--${D.LANES.find((l) => l.id === lane).color})`;
    const el = (tag, attrs, parent = svg) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      parent.appendChild(n);
      return n;
    };
    for (let m = 5; m <= 10; m++) {
      const d = new Date(Date.UTC(2026, m, 1));
      const x = X(d.toISOString().slice(0, 10));
      el('line', { x1: x, x2: x, y1: 22, y2: 292, class: 'gridline' });
      el('text', { x: x + 4, y: 16, class: 'month' }).textContent = d.toLocaleString('en', { month: 'short', timeZone: 'UTC' });
    }
    D.LANES.forEach((l, i) => {
      el('line', { x1: left - 6, x2: right, y1: laneY(i), y2: laneY(i), stroke: 'var(--grid)' });
      el('text', { x: 8, y: laneY(i) + 4, class: 'lane-label' }).textContent = l.label;
    });
    const rows = [-12, 22, -26];
    const lastEnd = new Map();
    const events = [...D.EVENTS].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    for (const e of events) {
      const li = D.LANES.findIndex((l) => l.id === e.lane);
      const x = X(e.date);
      const y = laneY(li) + (e.dy ? 9 : 0);
      const g = el('g', { class: e.slide ? 'ev link' : 'ev' });
      el('title', {}, g).textContent = `${new Date(Date.parse(e.date)).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })}: ${e.title}`;
      el('circle', { cx: x, cy: y, r: e.short ? 7 : 4.5, fill: colorOf(e.lane) }, g);
      if (e.short) {
        const wEst = e.short.length * 6.2;
        for (let r = 0; r < rows.length; r++) {
          const key = `${li}:${r}`;
          if ((lastEnd.get(key) ?? -1e9) < x - 4) {
            const atEnd = x + wEst > right;
            el('text', { x: atEnd ? x + 3 : x - 3, y: laneY(li) + rows[r], 'text-anchor': atEnd ? 'end' : 'start' }, g).textContent = e.short;
            lastEnd.set(key, x + wEst);
            break;
          }
        }
      }
      if (e.slide) g.addEventListener('click', () => Deck.go(Deck.slides.findIndex((s) => s.id === e.slide)));
    }
    window.addEventListener('talk:slide', (ev) => {
      if (ev.detail.id === 'timeline') requestAnimationFrame(() => (svg.parentElement.scrollLeft = svg.parentElement.scrollWidth));
    });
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
      const { ctx, w, h } = fit(cv);
      cobweb(ctx, w, h, f, fps, M.iterate(f, st.p0, 1, 40), { x: 'consensus shown', y: 'forecasts', mark: { at: st.pi, label: 'honest' } });
      txt(ctx, 'tap or click to move the start', w - 12, 26, { align: 'right', size: 10.5, color: C.muted });
      const stable = fps.filter((p) => p.stable).map((p) => fmt(p.x, 2));
      ro(fig, 'verdict', stable.length > 1 ? `two stable answers: ${stable.join(' and ')}` : `one answer: ${stable[0]} (honest: ${fmt(st.pi, 2)})`, stable.length > 1 ? 'bad' : '');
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
    act(fig, 'outside', (b) => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      pressed(b, on);
      outside = on ? free.level + 0.25 : null;
      sync();
    });
    seg(fig, 'read', (m) => Deck.applyReading(m));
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
        const g = { left: 12, right: w - 12, top: 8, mid: h * 0.62, base: h - 18 };
        const dx = (g.right - g.left) / N;
        const xOf = (j) => g.left + (j + 0.5) * dx;
        const Y1 = (v) => g.mid - (Math.min(v, 1.25) / 1.25) * (g.mid - g.top - 4);
        ctx.fillStyle = C.blue;
        for (let j = 0; j < N; j++) ctx.fillRect(xOf(j) - dx * 0.38, Y1(city.r[j]), dx * 0.76, g.mid - Y1(city.r[j]));
        poly(ctx, [[g.left, g.mid], [g.right, g.mid]], C.axis, 1);
        txt(ctx, net() ? 'firing rate' : 'floor space', g.left, g.top + 10, { size: 11, color: C.blue });
        if (Number.isFinite(city.o.cap)) {
          poly(ctx, [[g.left, Y1(city.o.cap)], [g.right, Y1(city.o.cap)]], C.orange, 1.5, [5, 4]);
          txt(ctx, 'cap', g.right, Y1(city.o.cap) - 4, { align: 'right', size: 11, color: C.orange });
        }
        let cmax = 1;
        for (let j = 0; j < N; j++) cmax = Math.max(cmax, city.a[j] + city.b[j]);
        const Y2 = (v) => g.base - (v / cmax) * (g.base - g.mid - 12);
        poly(ctx, Array.from({ length: N }, (_, j) => [xOf(j), Y2(city.a[j] + city.b[j])]), C.orange, 2.2);
        txt(ctx, net() ? 'adaptation' : 'rent', xOf(city.o.radius + 4) + 8, Y2(city.a[city.o.radius + 4] + city.b[city.o.radius + 4]) - 6, { size: 11, color: C.orange });
        txt(ctx, net() ? 'input' : 'downtown', xOf(city.o.radius), g.base + 14, { align: 'center', size: 10.5, color: C.muted });
        if (k++ % 10 === 0) {
          const m = city.metrics();
          const d = Math.round(100 * (m.used / free.used - 1));
          const land = `${net() ? 'neurons in use' : 'parcels in use'}: ${m.used}${d ? ` (${d > 0 ? '+' : ''}${d}%)` : ''}`;
          ro(fig, 'what', outside == null ? land : `${Math.round(100 * m.leaving)}% ${net() ? 'of inputs ignored' : 'leave'} · ${land}`);
        }
      },
    });
  };

  // ================================================================== what plays land
  builders.land = (fig) => {
    const props = $('[data-props]', fig);
    const cards = $('[data-cards]', fig);
    const why = $('[data-why]', fig);
    props.innerHTML = D.PROPS.map((p, i) => `<span data-p="${i}">${p}</span>`).join('');
    cards.innerHTML = D.LAND.map((c, i) => `<button class="card" data-i="${i}">${c.name}</button>`).join('');
    cards.addEventListener('click', (e) => {
      const el = e.target.closest('.card');
      if (!el) return;
      const c = D.LAND[Number(el.dataset.i)];
      for (const x of $$('.card', cards)) x.classList.toggle('sel', x === el);
      for (const s of $$('span', props)) s.className = c.fails.includes(Number(s.dataset.p)) ? 'fail' : 'pass';
      why.textContent = c.fails.length ? `not land: ${c.why}` : `land: ${c.why}`;
    });
    return null;
  };

  // ================================================================== the water level
  builders.water = (fig) => {
    const st = { demand: 12 };
    const cv = $('[data-cv="water"]', fig);
    const demo = register(fig, { draw });
    wire(fig, st, () => (demo.dirty = true), { demand: (v) => fmt(v, 0) });
    function draw() {
      const R = 20;
      const sol = M.waterLevel({ radius: R, commute: 1, kappa: 10, demand: st.demand });
      const { ctx, w, h } = fit(cv);
      const g = { left: 12, right: w - 12, top: 14, base: h - 20 };
      const ymax = Math.max(R * 1.05, sol.mu * 1.25);
      const X = (x) => g.left + ((x + R) / (2 * R)) * (g.right - g.left);
      const Y = (v) => g.base - (v / ymax) * (g.base - g.top);
      const xs = Array.from({ length: 401 }, (_, i) => -R + (2 * R * i) / 400);
      ctx.fillStyle = alpha(C.blue, 0.28);
      ctx.beginPath();
      ctx.moveTo(X(-R), Y(Math.max(sol.mu, R)));
      for (const x of xs) ctx.lineTo(X(x), Y(Math.max(sol.mu, Math.abs(x))));
      for (const x of xs.slice().reverse()) ctx.lineTo(X(x), Y(Math.abs(x)));
      ctx.closePath();
      ctx.fill();
      poly(ctx, xs.map((x) => [X(x), Y(Math.abs(x))]), C.ink2, 2);
      const e = Math.min(R, sol.edge);
      poly(ctx, [[X(-e), Y(sol.mu)], [X(e), Y(sol.mu)]], C.blue, 2.2);
      txt(ctx, 'μ', X(e) + 6, Y(sol.mu) + 4, { size: 13, color: C.blue, weight: 600 });
      const x0 = e * 0.5;
      if (sol.mu - x0 > 0.5) {
        poly(ctx, [[X(x0), Y(x0)], [X(x0), Y(sol.mu)]], C.orange, 2, [3, 3]);
        txt(ctx, 'rent', X(x0) + 5, Y((x0 + sol.mu) / 2), { size: 11, color: C.orange, base: 'middle' });
      }
      txt(ctx, 'commute cost', g.left + 4, g.top + 4, { size: 11, color: C.muted, base: 'top' });
      txt(ctx, 'downtown', X(0), g.base + 14, { align: 'center', size: 10.5, color: C.muted });
      ro(fig, 'mu', fmt(sol.mu, 2));
    }
    return demo;
  };

  // ================================================================== the bucket brigade
  builders.brigade = (fig) => {
    const st = { tax: 0.1 };
    const br = E.Brigade({ n: 6, bid: 0.5, tax: st.tax, reward: 10 });
    wire(fig, st, () => br.set({ tax: st.tax }));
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
        const g = { left: 12, right: w - 12, top: 22, base: h - 30 };
        const ymax = Math.max(...target, ...br.S, 1) * 1.12;
        const Y = (v) => g.base - (Math.max(0, v) / ymax) * (g.base - g.top);
        const bw = (g.right - g.left) / n;
        for (let k = 0; k < n; k++) {
          const x = g.left + k * bw + bw * 0.18;
          ctx.fillStyle = C.blue;
          ctx.fillRect(x, Y(br.S[k]), bw * 0.64, g.base - Y(br.S[k]));
          poly(ctx, [[x - 5, Y(target[k])], [x + bw * 0.64 + 5, Y(target[k])]], C.orange, 2.6);
          if (k < n - 1) {
            const y = g.base + 16;
            const xa = x + bw * 0.64 + bw * 0.3;
            const xb = x + bw * 0.5;
            poly(ctx, [[xa, y], [xb, y]], C.aqua, 1.4);
            poly(ctx, [[xb + 5, y - 3], [xb, y], [xb + 5, y + 3]], C.aqua, 1.4);
          }
        }
        poly(ctx, [[g.left, g.base], [g.right, g.base]], C.axis, 1);
        txt(ctx, 'reward', g.right - bw * 0.5, g.top - 8, { align: 'center', size: 11, color: C.muted });
        txt(ctx, '— TD(0) value', g.left + (g.right - g.left) * 0.42, g.top - 8, { size: 11, color: C.orange });
        txt(ctx, 'payments ←', g.left, g.top - 8, { size: 11, color: C.aqua });
        ro(fig, 'gamma', fmt(0.5 / (0.5 + st.tax), 3));
      },
    });
  };

  // ================================================================== three uses on a ring of sites
  builders.uses = (fig) => {
    const sim = M.Uses({ nu: 0.2 });
    const cv = $('[data-cv="ring"]', fig);
    let snap = null;
    let snapT = 0;
    let state = '';
    const restart = (mode) => {
      sim.set({ cyclic: mode !== 'mutual', pigou: mode === 'pigou' });
      sim.reset((Math.random() * 1e6) | 0);
      sim.run(300);
      snap = null;
      state = '';
    };
    seg(fig, 'mode', restart);
    restart('cycle');
    let palette = null;
    return register(fig, {
      retheme() {
        palette = null;
      },
      step() {
        for (let i = 0; i < 2; i++) sim.step();
        if (!snap || sim.time - snapT > 150) {
          if (snap) {
            const moved = sim.movedSince(snap);
            state = moved > 0.05 ? 'moving' : sim.separation() > 0.6 ? 'settled' : 'mixed';
          }
          snap = sim.snapshot();
          snapT = sim.time;
        }
      },
      draw() {
        if (!palette) palette = [hex(C.blue), hex(C.orange), hex(C.aqua)];
        const { ctx, w, h } = fit(cv);
        const M_ = sim.o.sites;
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) / 2 - 16;
        const surf = hex(C.surface);
        for (let j = 0; j < M_; j++) {
          const v = sim.r[j];
          const t = v[0] + v[1] + v[2];
          const top = v[0] >= v[1] && v[0] >= v[2] ? 0 : v[1] >= v[2] ? 1 : 2;
          const sharp = clamp((v[top] / t - 1 / 3) * 1.5, 0, 1);
          const a0 = (j / M_) * 2 * Math.PI - Math.PI / 2;
          const a1 = ((j + 1) / M_) * 2 * Math.PI - Math.PI / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, R, a0 + 0.02, a1 - 0.02);
          ctx.arc(cx, cy, R * 0.62, a1 - 0.02, a0 + 0.02, true);
          ctx.closePath();
          ctx.fillStyle = rgb(mixRGB(surf, palette[top], 0.3 + 0.7 * sharp));
          ctx.fill();
        }
        txt(ctx, 'A', cx - 26, cy + 5, { size: 14, color: C.blue, weight: 700, align: 'center' });
        txt(ctx, 'B', cx, cy + 5, { size: 14, color: C.orange, weight: 700, align: 'center' });
        txt(ctx, 'C', cx + 26, cy + 5, { size: 14, color: C.aqua, weight: 700, align: 'center' });
        ro(fig, 'state', state, state === 'moving' ? 'bad' : state === 'settled' ? 'good' : '');
      },
    });
  };

  // ================================================================== a downtown nobody placed
  const PRESETS = {
    centre: { s: 2.5, b: 0, reach: 2, saturate: 0 },
    towns: { s: 5, b: 10, reach: 1.25, saturate: 0 },
    hole: { s: 20, b: 0, reach: 1.25, saturate: 0 },
  };
  builders.plain = (fig) => {
    const sim = E.Plain({});
    let knobs = PRESETS.centre;
    let pred = null;
    let seed = -1;
    let k = 0;
    const cv = $('[data-cv="plain"]', fig);
    // starting ripples whose centre forms inside the frame rather than across the wrap-around edge
    const SEEDS = [13, 10, 6, 8, 7, 12];
    const use = (name) => {
      knobs = PRESETS[name];
      sim.set(knobs);
      pred = sim.predictor();
      seed = (seed + 1) % SEEDS.length;
      sim.reset(SEEDS[seed]);
      for (const x of $$('[data-preset]', fig)) pressed(x, x.dataset.preset === name);
    };
    for (const b of $$('[data-preset]', fig)) b.addEventListener('click', () => use(b.dataset.preset));
    use('centre');
    return register(fig, {
      step() {
        for (let i = 0; i < 18; i++) sim.step();
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const P = sim.P;
        const cell = Math.min(w, h) / P;
        const x0 = (w - cell * P) / 2;
        let peak = 0;
        for (let j = 0; j < sim.N; j++) if (sim.r[j] > peak) peak = sim.r[j];
        const scale = Math.max(peak, 8 * sim.rbar());
        for (let j = 0; j < sim.N; j++) {
          ctx.fillStyle = heat(Math.sqrt(sim.r[j] / scale));
          ctx.fillRect(x0 + (j % P) * cell, Math.floor(j / P) * cell, cell + 0.5, cell + 0.5);
        }
        if (k++ % 12 === 0) {
          const r = pred.at(knobs.s, knobs.b);
          const say = (l) => l.replace('one centre', 'one center').replace('one parcel', 'black hole');
          const p = r.regime === 'towns' ? `${r.towns} towns` : r.regime;
          ro(fig, 'status', `predicted: ${say(p)} · now: ${say(sim.metrics().label)}`);
        }
      },
    });
  };

  // ================================================================== the corrections quiz
  builders.quiz = (el) => {
    const box = $('[data-quiz]', el);
    const score = $('[data-score]', el);
    const answers = Deck.store.get('quiz2', {});
    box.innerHTML = D.QUIZ.map((q, i) => `<div class="card" data-i="${i}"><div class="claim">${q.claim}</div><div class="btns"><button class="btn" data-held="1">held</button><button class="btn" data-held="0">out</button></div><div class="ans">${q.answer}</div></div>`).join('');
    const show = (i, guess) => {
      const card = $(`.card[data-i="${i}"]`, box);
      card.classList.add('done');
      for (const b of $$('button', card)) {
        const g = b.dataset.held === '1';
        b.classList.toggle('right', g === D.QUIZ[i].held);
        b.classList.toggle('wrong', g === guess && g !== D.QUIZ[i].held);
      }
    };
    const tally = () => {
      const keys = Object.keys(answers);
      const right = keys.filter((i) => answers[i] === D.QUIZ[i].held).length;
      score.textContent = keys.length ? `${right} of ${keys.length} right` : 'held up, or out?';
    };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-held]');
      if (!b) return;
      const i = Number(b.closest('.card').dataset.i);
      answers[i] = b.dataset.held === '1';
      Deck.store.set('quiz2', answers);
      show(i, answers[i]);
      tally();
    });
    for (const i of Object.keys(answers)) show(Number(i), answers[i]);
    tally();
    return null;
  };

  // ================================================================== can an agent trust itself
  builders.claims = (fig) => {
    const FNS = [
      { id: 'double', name: 'f(n) = 2n', bad: null, hangs: null },
      { id: 'seven', name: '2n, but breaks at 7', bad: 7, hangs: null },
      { id: 'hang', name: '2n, but hangs from 5', bad: null, hangs: 5 },
    ];
    const st = { budget: 5, f: null, self: false };
    const box = $('[data-fns]', fig);
    const out = $('[data-verdict]', fig);
    box.innerHTML = FNS.map((f) => `<button class="btn" data-fn="${f.id}" aria-pressed="false">${f.name}</button>`).join('');
    const say = (s, cls = '') => {
      out.textContent = s;
      out.className = 'verdict-box ' + cls;
    };
    seg(fig, 'fn', (id) => {
      st.f = FNS.find((f) => f.id === id);
      say('search it, or prove it');
    });
    wire(fig, st, null);
    const pick = () => st.f || (say('pick an f first'), null);
    act(fig, 'search', () => {
      const f = pick();
      if (!f) return;
      for (let n = 0; n < st.budget; n++) {
        if (f.bad === n) return say(`refuted: f(${n}) isn't a natural number`, 'bad');
        if (f.hangs != null && n >= f.hangs) return say(`open: f(${n}) didn't finish. A timeout proves nothing.`);
      }
      say(`open: nothing wrong for n < ${st.budget}. Search can't prove "for all".`);
    });
    const prove = () => {
      const f = pick();
      if (!f) return;
      if (st.self) return say('proved, by assuming the claim itself. False ones too (Curry).', 'bad');
      if (f.bad != null) return say(`can't prove it: the step from 6 to 7 fails`, 'bad');
      if (f.hangs != null) return say("open: can't show f(k + 1) finishes");
      say('proved, assuming it only for the smaller k', 'good');
    };
    act(fig, 'prove', prove);
    act(fig, 'self', (b) => {
      st.self = !st.self;
      pressed(b, st.self);
      if (st.f) prove();
    });
    return null;
  };

  // ================================================================== paths or basins
  builders.basins = (fig) => {
    const sim = M.Basins();
    const cv = $('[data-cv="graph"]', fig);
    let from = sim.tokens.slice();
    let anim = 1;
    seg(fig, 'mode', (m) => {
      sim.o.forgetful = m === 'merge';
      sim.reset();
      from = sim.tokens.slice();
      anim = 1;
    });
    act(fig, 'step', () => {
      from = sim.tokens.slice();
      sim.tick();
      anim = 0;
    });
    return register(fig, {
      step(dt) {
        anim = Math.min(1, anim + dt / 0.45);
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) / 2 - 22;
        const pos = (i) => {
          const a = (i / 16) * 2 * Math.PI - Math.PI / 2;
          return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
        };
        const map = sim.map();
        for (let i = 0; i < 16; i++) {
          const [x1, y1] = pos(i);
          const j = map[i];
          if (j === i) {
            ctx.strokeStyle = alpha(C.ink2, 0.5);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x1 + ((x1 - cx) / R) * 13, y1 + ((y1 - cy) / R) * 13, 7, 0, 2 * Math.PI);
            ctx.stroke();
            continue;
          }
          const [x2, y2] = pos(j);
          const L = Math.hypot(x2 - x1, y2 - y1);
          const ux = (x2 - x1) / L;
          const uy = (y2 - y1) / L;
          const ax = x2 - ux * 12;
          const ay = y2 - uy * 12;
          poly(ctx, [[x1 + ux * 10, y1 + uy * 10], [ax, ay]], alpha(C.ink2, 0.35), 1.1);
          poly(ctx, [[ax - ux * 6 - uy * 3.5, ay - uy * 6 + ux * 3.5], [ax, ay], [ax - ux * 6 + uy * 3.5, ay - uy * 6 - ux * 3.5]], alpha(C.ink2, 0.55), 1.1);
        }
        for (let i = 0; i < 16; i++) {
          const [x, y] = pos(i);
          dot(ctx, x, y, 9, C.surface2);
        }
        const counts = new Map();
        const e = anim < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * anim) : 1;
        sim.tokens.forEach((t, i) => {
          const [x1, y1] = pos(from[i]);
          const [x2, y2] = pos(t);
          counts.set(t, (counts.get(t) || 0) + 1);
          dot(ctx, x1 + (x2 - x1) * e, y1 + (y2 - y1) * e, 6, `hsl(${(i * 360) / 16}, 70%, 50%)`);
        });
        if (e === 1)
          for (const [t, n] of counts)
            if (n > 1) {
              const [x, y] = pos(t);
              txt(ctx, `×${n}`, x - ((x - cx) / R) * 22, y - ((y - cy) / R) * 22, { align: 'center', base: 'middle', size: 11.5, color: C.ink, weight: 600 });
            }
        ro(fig, 'heat', fmt(sim.heat, 1));
      },
    });
  };

  // ================================================================== lock-in
  builders.stocks = (fig) => {
    const st = { rust: 0.02, handBack: 0 };
    const WINDOW = 6000;
    const sim = M.Stocks({ N: 5, grip: 1.5, floor: 0.05 });
    const hist = [];
    let takeover = null;
    let before = null;
    const cv = $('[data-cv="shares"]', fig);
    const restart = () => {
      if (takeover != null) before = takeover;
      sim.set({ rust: st.rust, handBack: st.handBack, spill: 0 });
      sim.evenStart((Math.random() * 1e6) | 0);
      hist.length = 0;
      hist.push([0, sim.shares()]);
      takeover = null;
    };
    wire(fig, st, () => {
      clearTimeout(restart.t);
      restart.t = setTimeout(restart, 120);
    }, { rust: (v) => fmt(v, 3), handBack: (v) => `${Math.round(100 * v)}%` });
    restart();
    const colors = () => [C.blue, C.orange, C.aqua, C.violet, C.muted];
    return register(fig, {
      step() {
        if (sim.time >= WINDOW) return;
        sim.run(60);
        hist.push([sim.time, sim.shares()]);
        if (takeover == null && sim.top() > 0.5) takeover = sim.time;
      },
      draw() {
        const { ctx, w, h } = fit(cv);
        const g = { left: 12, right: w - 12, top: 8, base: h - 22 };
        const X = (t) => g.left + (t / WINDOW) * (g.right - g.left);
        const Y = (v) => g.base - v * (g.base - g.top);
        const cs = colors();
        let below = hist.map(() => 0);
        for (let s = 0; s < 5; s++) {
          ctx.fillStyle = alpha(cs[s], 0.8);
          ctx.beginPath();
          hist.forEach(([t, sh], i) => ctx.lineTo(X(t), Y(below[i] + sh[s])));
          for (let i = hist.length - 1; i >= 0; i--) ctx.lineTo(X(hist[i][0]), Y(below[i]));
          ctx.closePath();
          ctx.fill();
          below = below.map((b, i) => b + hist[i][1][s]);
        }
        poly(ctx, [[g.left, g.base], [g.right, g.base]], C.axis, 1);
        if (before != null && before < WINDOW) poly(ctx, [[X(before), g.top], [X(before), g.base]], alpha(C.ink, 0.25), 1.5, [4, 4]);
        if (takeover != null) poly(ctx, [[X(takeover), g.top], [X(takeover), g.base]], C.ink, 1.5);
        txt(ctx, 'time →', g.right, g.base + 15, { align: 'right', size: 11, color: C.muted });
        txt(ctx, 'share of the stock, 5 sites', g.left, g.base + 15, { size: 11, color: C.muted });
        const locks = 1.5 > M.gStar({ N: 5, F: 1, floor: 0.05, rust: st.rust, handBack: st.handBack });
        if (!locks) ro(fig, 'verdict', 'the split holds', 'good');
        else if (takeover != null) ro(fig, 'verdict', `one site takes over by t ≈ ${Math.round(takeover).toLocaleString('en')}`, 'bad');
        else ro(fig, 'verdict', 'one site is taking over…', 'bad');
      },
    });
  };

  // ================================================================== prediction cards
  builders.predictions = (box) => {
    box.innerHTML = D.PREDICTIONS.map((p, i) => `<button class="card flip" data-i="${i}"><span class="front">${p.claim}</span><span class="back">wrong if ${p.wrong}</span></button>`).join('');
    box.addEventListener('click', (e) => {
      const c = e.target.closest('.flip');
      if (c) c.classList.toggle('turned');
    });
    return null;
  };

  // ================================================================== questions
  function questions(slide) {
    const box = $('[data-roulette]', slide);
    let i = 0;
    const show = () => (box.textContent = D.QUESTIONS[i]);
    act(slide, 'shuffle', () => {
      let j = i;
      while (j === i) j = Math.floor(Math.random() * D.QUESTIONS.length);
      i = j;
      show();
    });
    show();
  }

  // ------------------------------------------------------------------ start
  tokens();
  for (const el of $$('[data-demo]')) {
    const b = builders[el.dataset.demo];
    if (b) b(el);
  }
  questions(document.getElementById('discuss'));
  Deck.start();
  requestAnimationFrame(loop);
})();
