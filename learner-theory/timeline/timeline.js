// The timeline: every dot in events.js, drawn with WebGL. Time runs left to right, one band per area, and a
// dot's colour is its kind. Scroll or pinch to zoom, drag to pan, hover for what a dot is, click to open it.
(() => {
  'use strict';
  const { lanes: LANES, events: EVENTS } = TIMELINE;
  const KIND = { doc: 0, page: 1, thread: 2 };
  const KIND_NAME = ['doc', 'page', 'conversation'];
  const COLORS = [[0.561, 0.757, 1], [0.949, 0.647, 0.255], [0.435, 0.816, 0.549]];
  const DAY = 86400000;
  const T0 = Date.UTC(2026, 1, 1); // day 0 is 1 February 2026
  const dayOf = (iso) => (Date.parse(iso + 'T00:00:00Z') - T0) / DAY;
  const isoOf = (t) => new Date(T0 + Math.round(t) * DAY).toISOString().slice(0, 10);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = (iso) => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1]}`;

  const canvas = document.querySelector('canvas');
  const overlay = document.querySelector('.overlay');
  const tip = document.querySelector('.tip');
  const gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false });
  if (!gl) {
    overlay.innerHTML = '<div style="left:24px;top:24px">This page needs WebGL, which this browser has turned off.</div>';
    return;
  }

  const events = EVENTS.map((e, i) => ({ ...e, i, t: dayOf(e.d), k: KIND[e.kind], y: 0 }));
  const first = Math.min(...events.map((e) => e.t));
  const last = Math.max(...events.map((e) => e.t));
  const FULL = [first - 4, last + 6];
  let view = FULL.slice();
  const shown = [true, true, true];
  let query = '';
  let hover = -1;
  let W = 0;
  let H = 0;
  let dpr = 1;
  const AXIS = 30;
  const TOP = 6;

  // ---------------------------------------------------------------- GL
  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  // dots: x from the day and the view, y in CSS pixels, colour from the kind; a dot whose file has since been
  // removed is a ring; dots that don't match the search are faint
  const dots = program(
    `attribute float a_t, a_y, a_kind, a_state, a_i;
    uniform vec2 u_view, u_size; uniform vec3 u_show, u_c0, u_c1, u_c2; uniform float u_px, u_hover;
    varying vec3 v_color; varying float v_ring, v_alpha;
    void main() {
      float show = a_kind < 0.5 ? u_show.x : a_kind < 1.5 ? u_show.y : u_show.z;
      float x = (a_t - u_view.x) / (u_view.y - u_view.x) * 2.0 - 1.0;
      gl_Position = vec4(x, 1.0 - a_y / u_size.y * 2.0, 0.0, 1.0);
      bool hot = abs(a_i - u_hover) < 0.5;
      gl_PointSize = show * u_px * (hot ? 1.9 : 1.0);
      v_color = a_kind < 0.5 ? u_c0 : a_kind < 1.5 ? u_c1 : u_c2;
      v_ring = mod(a_state, 2.0);
      v_alpha = a_state >= 2.0 && !hot ? 0.18 : 1.0;
    }`,
    `precision mediump float;
    varying vec3 v_color; varying float v_ring, v_alpha;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float edge = 1.0 - smoothstep(0.8, 1.0, d);
      if (v_ring > 0.5) edge *= smoothstep(0.42, 0.6, d);
      if (edge <= 0.0) discard;
      gl_FragColor = vec4(v_color, edge * v_alpha);
    }`,
  );
  const lines = program(
    `attribute vec2 a_p; void main() { gl_Position = vec4(a_p, 0.0, 1.0); }`,
    `precision mediump float; uniform vec4 u_color; void main() { gl_FragColor = u_color; }`,
  );
  const ATTRS = ['a_t', 'a_y', 'a_kind', 'a_state', 'a_i'];
  const dotBuf = gl.createBuffer();
  const lineBuf = gl.createBuffer();
  const dotData = new Float32Array(events.length * ATTRS.length);
  const loc = (p, n) => gl.getUniformLocation(p, n);

  // stack dots of one day and area so they don't sit on each other
  function layout() {
    const bandH = (H - AXIS - TOP) / LANES.length;
    const groups = new Map();
    for (const e of events) {
      const key = `${e.lane}:${e.d}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    for (const g of groups.values()) {
      const step = Math.min(13, (bandH * 0.86) / g.length);
      g.forEach((e, k) => (e.y = TOP + bandH * (e.lane + 0.5) + (k - (g.length - 1) / 2) * step));
    }
  }
  function upload() {
    const q = query.toLowerCase();
    events.forEach((e, i) => {
      const hit = !q || `${e.title} ${e.path} ${e.about || ''}`.toLowerCase().includes(q);
      dotData.set([e.t, e.y, e.k, (e.gone ? 1 : 0) + (hit ? 0 : 2), i], i * ATTRS.length);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dotData, gl.DYNAMIC_DRAW);
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    layout();
    upload();
    draw();
  }

  // ---------------------------------------------------------------- the axis: months, then weeks, then days
  function ticks() {
    const span = view[1] - view[0];
    const major = [];
    const minor = [];
    const start = new Date(T0 + Math.floor(view[0]) * DAY);
    for (let m = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)); (m - T0) / DAY <= view[1]; m.setUTCMonth(m.getUTCMonth() + 1)) {
      major.push({ t: (m - T0) / DAY, text: MONTHS[m.getUTCMonth()] });
    }
    const every = span > 150 ? 0 : span > 45 ? 7 : span > 12 ? 1 : 1;
    if (every)
      for (let t = Math.ceil(view[0]); t <= view[1]; t++) {
        const d = new Date(T0 + t * DAY);
        if (d.getUTCDate() === 1) continue;
        if (every === 7 && d.getUTCDay() !== 1) continue;
        minor.push({ t, text: span < 60 || every === 1 ? String(d.getUTCDate()) : '' });
      }
    return { major, minor, labelMinor: span < 60 };
  }

  const measure = document.createElement('canvas').getContext('2d');
  function draw() {
    if (!W) return;
    const span = view[1] - view[0];
    const X = (t) => ((t - view[0]) / span) * W;
    const clipX = (t) => ((t - view[0]) / span) * 2 - 1;
    const clipY = (y) => 1 - (y / H) * 2;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // grid
    const { major, minor, labelMinor } = ticks();
    const bandH = (H - AXIS - TOP) / LANES.length;
    const seg = (list) => new Float32Array(list.flatMap((t) => [clipX(t), clipY(TOP), clipX(t), clipY(H - AXIS)]));
    const bands = new Float32Array(LANES.flatMap((_, i) => (i ? [-1, clipY(TOP + bandH * i), 1, clipY(TOP + bandH * i)] : [])).concat([-1, clipY(H - AXIS), 1, clipY(H - AXIS)]));
    gl.useProgram(lines);
    const ap = gl.getAttribLocation(lines, 'a_p');
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
    gl.enableVertexAttribArray(ap);
    for (const [data, color] of [[seg(minor.map((m) => m.t)), [1, 1, 1, 0.06]], [seg(major.map((m) => m.t)), [1, 1, 1, 0.22]], [bands, [1, 1, 1, 0.3]]]) {
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
      gl.uniform4fv(loc(lines, 'u_color'), color);
      gl.drawArrays(gl.LINES, 0, data.length / 2);
    }
    gl.disableVertexAttribArray(ap);

    // dots
    gl.useProgram(dots);
    gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
    ATTRS.forEach((name, j) => {
      const a = gl.getAttribLocation(dots, name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 1, gl.FLOAT, false, ATTRS.length * 4, j * 4);
    });
    gl.uniform2f(loc(dots, 'u_view'), view[0], view[1]);
    gl.uniform2f(loc(dots, 'u_size'), W, H);
    gl.uniform3f(loc(dots, 'u_show'), +shown[0], +shown[1], +shown[2]);
    COLORS.forEach((c, j) => gl.uniform3fv(loc(dots, `u_c${j}`), c));
    const px = Math.max(7, Math.min(13, (W / span) * 0.9));
    gl.uniform1f(loc(dots, 'u_px'), px * dpr);
    gl.uniform1f(loc(dots, 'u_hover'), hover);
    gl.drawArrays(gl.POINTS, 0, events.length);
    ATTRS.forEach((name) => gl.disableVertexAttribArray(gl.getAttribLocation(dots, name)));

    // words: area names, the axis, and titles once there's room for them
    const html = [];
    LANES.forEach((name, i) => html.push(`<div class="lane" style="top:${TOP + bandH * i + 4}px">${name}</div>`));
    for (const m of major) if (X(m.t) > -40 && X(m.t) < W + 40) html.push(`<div class="tick major" style="left:${X(m.t)}px">${m.text}</div>`);
    // zoomed in past the month lines: say which month the left edge is in
    if (!major.some((m) => X(m.t) > 0 && X(m.t) < W * 0.5)) {
      const iso = isoOf(Math.ceil(view[0]));
      html.push(`<div class="tick major month" style="left:12px">${MONTHS[+iso.slice(5, 7) - 1]} 2026</div>`);
    }
    if (labelMinor) for (const m of minor) if (m.text && X(m.t) > 0 && X(m.t) < W) html.push(`<div class="tick" style="left:${X(m.t)}px">${m.text}</div>`);
    const perDay = W / span;
    if (perDay > 9) {
      measure.font = '13px "LM Roman", serif';
      const right = new Map();
      const q = query.toLowerCase();
      const visible = events
        .filter((e) => shown[e.k] && X(e.t) > -200 && X(e.t) < W && (!q || `${e.title} ${e.path} ${e.about || ''}`.toLowerCase().includes(q)))
        .sort((a, b) => a.t - b.t || a.y - b.y);
      // a label runs right of its dot, stopping short of the next dot or label on its line
      const rowOf = (y) => Math.round(y / 11);
      const dotsByRow = new Map();
      for (const e of visible) {
        const r = rowOf(e.y);
        if (!dotsByRow.has(r)) dotsByRow.set(r, []);
        dotsByRow.get(r).push(X(e.t));
      }
      let n = 0;
      for (const e of visible) {
        const x = X(e.t) + px / 2 + 4;
        const row = rowOf(e.y);
        if (x > W - 30 || [row - 1, row, row + 1].some((r) => (right.get(r) ?? -Infinity) > x)) continue;
        let room = Math.min(measure.measureText(e.title).width + 2, 22 * 13);
        for (const r of [row - 1, row, row + 1])
          for (const dx of dotsByRow.get(r) || []) if (dx - px / 2 - 6 > x && dx - px / 2 - 6 < x + room) room = dx - px / 2 - 6 - x;
        if (room < 36) continue;
        right.set(row, x + room + 8);
        html.push(`<div class="label" style="left:${x}px;top:${e.y}px;max-width:${room}px">${esc(e.title)}</div>`);
        if (++n > 400) break;
      }
    }
    overlay.innerHTML = html.join('');
  }
  let queued = false;
  const redraw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---------------------------------------------------------------- zoom, pan, hover, open
  function zoom(factor, atX) {
    const span = view[1] - view[0];
    const next = Math.min(FULL[1] - FULL[0] + 30, Math.max(2.5, span * factor));
    const t = view[0] + (atX / W) * span;
    view = [t - (atX / W) * next, t - (atX / W) * next + next];
    clampView();
    redraw();
  }
  function pan(dx) {
    const span = view[1] - view[0];
    view = [view[0] - (dx / W) * span, view[1] - (dx / W) * span];
    clampView();
    redraw();
  }
  function clampView() {
    const span = view[1] - view[0];
    const lo = FULL[0] - 15;
    const hi = FULL[1] + 15;
    if (view[0] < lo) view = [lo, lo + span];
    if (view[1] > hi) view = [hi - span, hi];
  }
  function nearest(x, y) {
    const span = view[1] - view[0];
    let best = -1;
    let bestD = 12 * 12;
    for (const e of events) {
      if (!shown[e.k]) continue;
      const dx = ((e.t - view[0]) / span) * W - x;
      const dy = e.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = e.i;
      }
    }
    return best;
  }
  function showTip(e, x, y) {
    if (!e) {
      tip.hidden = true;
      return;
    }
    const lane = LANES[e.lane];
    tip.innerHTML =
      `<b>${esc(e.title)}</b>` +
      (e.about ? `<div>${esc(e.about)}</div>` : '') +
      `<div class="meta"><span class="k${e.k}">${KIND_NAME[e.k]}</span> · ${lane} · ${nice(e.d)}${e.gone ? ' · since removed; opens the version first committed' : ''}</div>` +
      `<div class="path">${esc(e.path)}</div>`;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.min(x + 14, W - r.width - 8)}px`;
    tip.style.top = `${y + 16 + r.height > H ? y - r.height - 12 : y + 16}px`;
  }

  const pointers = new Map();
  let drag = null;
  canvas.addEventListener('pointerdown', (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.offsetX, y: ev.offsetY });
    drag = { x: ev.offsetX, moved: 0 };
  });
  canvas.addEventListener('pointermove', (ev) => {
    const p = pointers.get(ev.pointerId);
    if (p && pointers.size === 2) {
      // pinch: zoom by the change in distance, around the midpoint
      const [a, b] = [...pointers.values()];
      const before = Math.abs(a.x - b.x) || 1;
      p.x = ev.offsetX;
      p.y = ev.offsetY;
      const after = Math.abs(a.x - b.x) || 1;
      zoom(before / after, (a.x + b.x) / 2);
      drag.moved += 10;
      return;
    }
    if (p && drag) {
      const dx = ev.offsetX - p.x;
      p.x = ev.offsetX;
      drag.moved += Math.abs(dx);
      if (drag.moved > 3) {
        canvas.classList.add('dragging');
        pan(dx);
      }
      showTip(null);
      return;
    }
    const i = nearest(ev.offsetX, ev.offsetY);
    if (i !== hover) {
      hover = i;
      canvas.classList.toggle('over', i >= 0);
      redraw();
    }
    showTip(events[i], ev.offsetX, ev.offsetY);
  });
  const release = (ev) => {
    pointers.delete(ev.pointerId);
    canvas.classList.remove('dragging');
    if (drag && drag.moved <= 3 && pointers.size === 0 && ev.type === 'pointerup') {
      const i = nearest(ev.offsetX, ev.offsetY);
      if (i >= 0) window.open(events[i].url, '_blank', 'noopener');
    }
    if (pointers.size === 0) drag = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => {
    hover = -1;
    showTip(null);
    redraw();
  });
  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? H : 1;
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) pan(-ev.deltaX * unit);
      else zoom(Math.exp(ev.deltaY * unit * 0.0022), ev.offsetX);
      showTip(null);
    },
    { passive: false },
  );
  canvas.addEventListener('dblclick', (ev) => zoom(0.4, ev.offsetX));
  document.addEventListener('keydown', (ev) => {
    if (ev.target.matches('input')) return;
    if (ev.key === '+' || ev.key === '=') zoom(0.7, W / 2);
    else if (ev.key === '-') zoom(1 / 0.7, W / 2);
    else if (ev.key === 'ArrowLeft') pan(W / 5);
    else if (ev.key === 'ArrowRight') pan(-W / 5);
    else if (ev.key === '0') reset();
  });

  // ---------------------------------------------------------------- the bar: kinds, search, reset
  const reset = () => {
    view = FULL.slice();
    redraw();
  };
  document.querySelectorAll('[data-kind]').forEach((b) => {
    const k = +b.dataset.kind;
    b.querySelector('span').textContent = events.filter((e) => e.k === k).length;
    b.addEventListener('click', () => {
      shown[k] = !shown[k];
      b.setAttribute('aria-pressed', String(shown[k]));
      redraw();
    });
  });
  document.querySelector('[data-reset]').addEventListener('click', reset);
  document.querySelector('input[type=search]').addEventListener('input', (ev) => {
    query = ev.target.value.trim();
    upload();
    redraw();
  });

  // a #from=2026-10-01&to=2026-11-04 hash opens that range
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('from') && h.get('to')) view = [dayOf(h.get('from')), dayOf(h.get('to'))];
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(redraw);
  window.__timeline = { events, get view() { return view; }, isoOf }; // for tests and the console
})();
