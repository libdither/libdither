// The timeline: every dot in events.js, drawn with WebGL as if on paper: a grain shader for the page, wobbly
// pencil strokes for the grid and for how long each research effort ran, and ink-and-watercolour blobs for the
// dots. Time runs left to right, one band per area; a dot's colour is its kind and its size how much there is to
// play with. Scroll or pinch to zoom, drag to pan, hover for what a dot is, click to open it.
(() => {
  'use strict';
  const { lanes: LANES, events: EVENTS } = TIMELINE;
  const KIND = { doc: 0, page: 1, thread: 2 };
  const KIND_NAME = ['doc', 'page', 'conversation'];
  // ink for each kind: indigo, vermilion, green
  const INK = [[0.231, 0.357, 0.647], [0.851, 0.341, 0.169], [0.247, 0.561, 0.353]];
  const PAPER = [0.965, 0.945, 0.894];
  const PENCIL = [0.29, 0.26, 0.23];
  const DAY = 86400000;
  const T0 = Date.UTC(2026, 1, 1); // day 0 is 1 February 2026
  const dayOf = (iso) => (Date.parse(iso + 'T00:00:00Z') - T0) / DAY;
  const isoOf = (t) => new Date(T0 + Math.round(t) * DAY).toISOString().slice(0, 10);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = (iso) => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1]}`;

  // a small seeded hash and smooth 1-D noise, for wobble and scatter that stay put between frames
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return ((h >>> 0) % 100000) / 100000;
  };
  const rnd = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const noise = (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return (rnd(i) * (1 - u) + rnd(i + 1) * u) * 2 - 1;
  };

  const canvas = document.querySelector('canvas');
  const overlay = document.querySelector('.overlay');
  const tip = document.querySelector('.tip');
  const panel = document.querySelector('.panel');
  const gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false });
  if (!gl) {
    overlay.innerHTML = '<div style="left:24px;top:24px">This page needs WebGL, which this browser has turned off.</div>';
    return;
  }

  // size by what a dot holds: a page to play with is big, a conversation middling, a doc small, an effort of
  // many docs a little bigger for each doubling
  const sizeOf = (e) => (e.kind === 'page' ? 21 : e.kind === 'thread' ? 13 : 8) + (e.items ? 3 * Math.log2(e.items.length) : 0);
  const events = EVENTS.map((e, i) => ({
    ...e,
    i,
    t: dayOf(e.d),
    t2: e.d2 ? dayOf(e.d2) : null,
    k: KIND[e.kind],
    size: sizeOf(e),
    seed: hash(e.d + e.title),
    jx: 0,
    y: 0,
  }));
  const first = Math.min(...events.map((e) => e.t));
  const last = Math.max(...events.map((e) => e.t2 ?? e.t));
  const FULL = [first - 5, last + 7];
  let view = FULL.slice();
  const shown = [true, true, true];
  let highlights = true;
  let query = '';
  let hover = -1;
  let W = 0;
  let H = 0;
  let dpr = 1;
  const AXIS = 34;
  const TOP = 8;
  const visible = (e) => shown[e.k] && (!highlights || e.star);
  const matches = (e) => !query || `${e.title} ${e.path} ${e.about || ''} ${(e.items || []).map((x) => x.title).join(' ')}`.toLowerCase().includes(query.toLowerCase());

  // ---------------------------------------------------------------- GL programs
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
  // the page: warm paper, fine grain, a few soft stains, darker at the edges
  const paper = program(
    `attribute vec2 a_p; void main() { gl_Position = vec4(a_p, 0.0, 1.0); }`,
    `precision mediump float;
    uniform vec2 u_res; uniform vec3 u_paper; uniform float u_dpr;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      vec2 p = gl_FragCoord.xy / u_dpr;
      float grain = h(floor(p)) * 0.03 + n(p * 0.35) * 0.018 - 0.02;
      float stain = n(p * 0.004) * 0.022 + n(p * 0.011 + 7.0) * 0.012;
      vec2 c = gl_FragCoord.xy / u_res - 0.5;
      float edge = dot(c, c) * 0.06;
      gl_FragColor = vec4(u_paper - grain - stain - edge, 1.0);
    }`,
  );
  // pencil and brush strokes: triangles in clip space, each vertex with its own colour and alpha
  const strokes = program(
    `attribute vec2 a_p; attribute vec4 a_c; varying vec4 v_c;
    void main() { gl_Position = vec4(a_p, 0.0, 1.0); v_c = a_c; }`,
    `precision mediump float; varying vec4 v_c;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() { gl_FragColor = vec4(v_c.rgb, v_c.a * (0.72 + 0.28 * h(floor(gl_FragCoord.xy)))); }`,
  );
  // dots: a blob with a wobbly edge, lighter in the middle and darker where the pigment pooled at the rim, and
  // an ink outline drawn a little off register; a removed file is the outline alone, broken
  const dots = program(
    `attribute float a_t, a_y, a_kind, a_size, a_seed, a_state, a_i;
    uniform vec2 u_view, u_size; uniform float u_dpr, u_hover, u_zoom;
    varying float v_kind, v_seed, v_state, v_hot;
    void main() {
      float x = (a_t - u_view.x) / (u_view.y - u_view.x) * 2.0 - 1.0;
      gl_Position = vec4(x, 1.0 - a_y / u_size.y * 2.0, 0.0, 1.0);
      v_hot = abs(a_i - u_hover) < 0.5 ? 1.0 : 0.0;
      float hidden = mod(floor(a_state / 4.0), 2.0);
      gl_PointSize = (1.0 - hidden) * a_size * u_zoom * u_dpr * (1.0 + 0.45 * v_hot);
      v_kind = a_kind; v_seed = a_seed; v_state = a_state;
    }`,
    `precision mediump float;
    uniform vec3 u_c0, u_c1, u_c2, u_paper;
    varying float v_kind, v_seed, v_state, v_hot;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float edge(float a, float s) { return 0.80 + 0.07 * sin(3.0 * a + s * 6.28) + 0.04 * sin(5.0 * a + s * 17.0) + 0.025 * sin(9.0 * a + s * 31.0); }
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r = length(p), a = atan(p.y, p.x);
      vec3 ink = v_kind < 0.5 ? u_c0 : v_kind < 1.5 ? u_c1 : u_c2;
      bool gone = mod(v_state, 2.0) > 0.5;
      bool faint = mod(floor(v_state / 2.0), 2.0) > 0.5 && v_hot < 0.5;
      float R = edge(a, v_seed);
      float fill = gone ? 0.0 : 1.0 - smoothstep(R - 0.04, R, r);
      float pool = smoothstep(R - 0.22, R - 0.02, r) * fill;
      vec3 wash = mix(mix(u_paper, ink, 0.58 + 0.14 * h(gl_FragCoord.xy * 0.37)), ink, pool * 0.8);
      float R2 = edge(a + 0.4, v_seed + 0.37) + 0.06;
      float line = 1.0 - smoothstep(0.0, 0.07 + 0.04 * v_hot, abs(r - R2));
      if (gone) line *= step(0.0, sin(a * 7.0 + v_seed * 6.0));
      float alpha = max(fill * 0.9, line);
      if (alpha < 0.02) discard;
      vec3 col = mix(wash, ink * 0.55, line);
      gl_FragColor = vec4(col, alpha * (faint ? 0.18 : 1.0));
    }`,
  );
  const ATTRS = ['a_t', 'a_y', 'a_kind', 'a_size', 'a_seed', 'a_state', 'a_i'];
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const strokeBuf = gl.createBuffer();
  const dotBuf = gl.createBuffer();
  const dotData = new Float32Array(events.length * ATTRS.length);
  const U = (p, n) => gl.getUniformLocation(p, n);

  // ---------------------------------------------------------------- layout: scatter within the band, then
  // nudge apart anything that would overlap at about a fortnight across the screen
  function layout() {
    const bandH = (H - AXIS - TOP) / LANES.length;
    for (const e of events) {
      e.jx = (hash(e.title + 'x') - 0.5) * 0.8;
      e.y = TOP + bandH * (e.lane + 0.14 + 0.72 * hash(e.title + e.d + 'y'));
    }
    const pxPerDay = 30;
    for (let pass = 0; pass < 40; pass++) {
      let moved = false;
      for (let a = 0; a < events.length; a++)
        for (let b = a + 1; b < events.length; b++) {
          const A = events[a];
          const B = events[b];
          if (A.lane !== B.lane) continue;
          const dx = (A.t + A.jx - B.t - B.jx) * pxPerDay;
          if (Math.abs(dx) > 40) continue;
          const dy = A.y - B.y;
          const need = (A.size + B.size) * 0.55 + 3;
          const d = Math.hypot(dx, dy);
          if (d >= need) continue;
          const push = (need - d) / 2 + 0.5;
          const s = dy === 0 ? (A.seed < B.seed ? -1 : 1) : Math.sign(dy);
          A.y += s * push;
          B.y -= s * push;
          moved = true;
        }
      const lo = (e) => TOP + bandH * e.lane + e.size * 0.7 + 18;
      const hi = (e) => TOP + bandH * (e.lane + 1) - e.size * 0.7 - 4;
      for (const e of events) e.y = Math.max(lo(e), Math.min(hi(e), e.y));
      if (!moved) break;
    }
  }
  function upload() {
    events.forEach((e, i) => {
      const state = (e.gone ? 1 : 0) + (matches(e) ? 0 : 2) + (visible(e) ? 0 : 4);
      dotData.set([e.t + e.jx, e.y, e.k, e.size, e.seed, state, i], i * ATTRS.length);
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

  // ---------------------------------------------------------------- hand-drawn strokes
  // A stroke from (x0, y0) to (x1, y1) in CSS pixels, wobbling sideways by smooth noise, slightly thicker in the
  // middle, as two triangles a segment.
  function stroke(out, x0, y0, x1, y1, width, color, alpha, seed, amp = 1.3) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const n = Math.max(2, Math.ceil(len / 10));
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const off = noise(seed * 50 + s * len * 0.025) * amp + Math.sin(s * Math.PI) * amp * 0.6 * (seed - 0.5);
      const w = width * (0.75 + 0.35 * Math.sin(s * Math.PI)) * (0.9 + 0.2 * rnd(seed * 999 + i));
      pts.push([x0 + (x1 - x0) * s + nx * off, y0 + (y1 - y0) * s + ny * off, w]);
    }
    const cx = (x) => (x / W) * 2 - 1;
    const cy = (y) => 1 - (y / H) * 2;
    for (let i = 0; i < n; i++) {
      const [ax, ay, aw] = pts[i];
      const [bx, by, bw] = pts[i + 1];
      const a2 = alpha * (0.8 + 0.2 * noise(seed * 77 + i * 0.7));
      const v = [
        [ax + (nx * aw) / 2, ay + (ny * aw) / 2],
        [ax - (nx * aw) / 2, ay - (ny * aw) / 2],
        [bx + (nx * bw) / 2, by + (ny * bw) / 2],
        [bx - (nx * bw) / 2, by - (ny * bw) / 2],
      ];
      for (const j of [0, 1, 2, 1, 3, 2]) out.push(cx(v[j][0]), cy(v[j][1]), color[0], color[1], color[2], a2);
    }
  }

  // ---------------------------------------------------------------- the axis: months, then weeks, then days
  function ticks() {
    const span = view[1] - view[0];
    const major = [];
    const minor = [];
    const start = new Date(T0 + Math.floor(view[0]) * DAY);
    for (let m = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)); (m - T0) / DAY <= view[1]; m.setUTCMonth(m.getUTCMonth() + 1))
      major.push({ t: (m - T0) / DAY, text: MONTHS[m.getUTCMonth()] });
    const every = span > 150 ? 0 : span > 45 ? 7 : 1;
    if (every)
      for (let t = Math.ceil(view[0]); t <= view[1]; t++) {
        const d = new Date(T0 + t * DAY);
        if (d.getUTCDate() === 1 || (every === 7 && d.getUTCDay() !== 1)) continue;
        minor.push({ t, text: String(d.getUTCDate()) });
      }
    return { major, minor, labelMinor: span < 60 };
  }

  const measure = document.createElement('canvas').getContext('2d');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // dots grow as you zoom in, up to nearly twice their size
  const zoomScale = () => Math.min(1.9, Math.max(1, 1 + (W / (view[1] - view[0]) - 5) / 30));

  function draw() {
    if (!W) return;
    const span = view[1] - view[0];
    const X = (t) => ((t - view[0]) / span) * W;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);

    // paper
    gl.useProgram(paper);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const pa = gl.getAttribLocation(paper, 'a_p');
    gl.enableVertexAttribArray(pa);
    gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U(paper, 'u_res'), canvas.width, canvas.height);
    gl.uniform3fv(U(paper, 'u_paper'), PAPER);
    gl.uniform1f(U(paper, 'u_dpr'), dpr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(pa);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // pencil: month and week lines, the bands' edges, and a brush stroke for each effort's length
    const { major, minor, labelMinor } = ticks();
    const bandH = (H - AXIS - TOP) / LANES.length;
    const tri = [];
    for (const m of minor) stroke(tri, X(m.t), TOP + 6, X(m.t), H - AXIS, 0.8, PENCIL, 0.1, rnd(m.t), 0.8);
    for (const m of major) stroke(tri, X(m.t), TOP, X(m.t), H - AXIS + 6, 1.3, PENCIL, 0.38, rnd(m.t + 0.5), 1.4);
    for (let i = 1; i <= LANES.length; i++) {
      const y = TOP + bandH * i;
      stroke(tri, -10, y, W + 10, y, i === LANES.length ? 1.6 : 1.1, PENCIL, i === LANES.length ? 0.55 : 0.3, i * 0.137, 1.6);
    }
    for (const e of events) {
      if (e.t2 == null || !visible(e)) continue;
      const x0 = X(e.t + e.jx);
      const x1 = X(e.t2 + e.jx);
      if (x1 < -20 || x0 > W + 20) continue;
      stroke(tri, x0, e.y, x1, e.y, Math.max(2.5, e.size * zoomScale() * 0.35), INK[e.k], matches(e) ? 0.4 : 0.08, e.seed, 1.8);
      stroke(tri, x1, e.y - 5, x1 + 1, e.y + 5, 1.5, INK[e.k], matches(e) ? 0.6 : 0.1, e.seed + 0.3, 0.5);
    }
    if (tri.length) {
      gl.useProgram(strokes);
      gl.bindBuffer(gl.ARRAY_BUFFER, strokeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tri), gl.DYNAMIC_DRAW);
      const sp = gl.getAttribLocation(strokes, 'a_p');
      const sc = gl.getAttribLocation(strokes, 'a_c');
      gl.enableVertexAttribArray(sp);
      gl.enableVertexAttribArray(sc);
      gl.vertexAttribPointer(sp, 2, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(sc, 4, gl.FLOAT, false, 24, 8);
      gl.drawArrays(gl.TRIANGLES, 0, tri.length / 6);
      gl.disableVertexAttribArray(sp);
      gl.disableVertexAttribArray(sc);
    }

    // dots
    gl.useProgram(dots);
    gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
    ATTRS.forEach((name, j) => {
      const a = gl.getAttribLocation(dots, name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 1, gl.FLOAT, false, ATTRS.length * 4, j * 4);
    });
    gl.uniform2f(U(dots, 'u_view'), view[0], view[1]);
    gl.uniform2f(U(dots, 'u_size'), W, H);
    INK.forEach((c, j) => gl.uniform3fv(U(dots, `u_c${j}`), c));
    gl.uniform3fv(U(dots, 'u_paper'), PAPER);
    gl.uniform1f(U(dots, 'u_dpr'), dpr);
    gl.uniform1f(U(dots, 'u_zoom'), zoomScale());
    gl.uniform1f(U(dots, 'u_hover'), hover);
    gl.drawArrays(gl.POINTS, 0, events.length);
    ATTRS.forEach((name) => gl.disableVertexAttribArray(gl.getAttribLocation(dots, name)));

    // words: area names, the axis, and titles once there's room
    const html = [];
    LANES.forEach((name, i) => html.push(`<div class="lane" style="top:${TOP + bandH * i + 2}px">${name}</div>`));
    for (const m of major) if (X(m.t) > -40 && X(m.t) < W + 40) html.push(`<div class="tick major" style="left:${X(m.t)}px">${m.text}</div>`);
    if (!major.some((m) => X(m.t) > 0 && X(m.t) < W * 0.5)) {
      const iso = isoOf(Math.ceil(view[0]));
      html.push(`<div class="tick major month" style="left:14px">${MONTHS[+iso.slice(5, 7) - 1]} 2026</div>`);
    }
    if (labelMinor) for (const m of minor) if (X(m.t) > 0 && X(m.t) < W) html.push(`<div class="tick" style="left:${X(m.t)}px">${m.text}</div>`);
    // titles, biggest dots first: each runs right of its dot and stops short of the next dot or title
    measure.font = '15px "Patrick Hand", cursive';
    const z = zoomScale();
    const shownNow = events
      .filter((e) => visible(e) && matches(e) && X(e.t + e.jx) > -300 && X(e.t + e.jx) < W)
      .sort((a, b) => b.size - a.size || a.t - b.t);
    const discs = events.map((e) => (visible(e) ? { x: X(e.t + e.jx), y: e.y, r: (e.size * z) / 2 + 2 } : null)).filter((d, i, a) => true);
    const others = discs.filter(Boolean);
    const placed = [];
    const room = (x, want, y0, y1, self) => {
      let w = Math.min(want, W - x - 6);
      for (const p of placed) if (p.y0 < y1 && p.y1 > y0 && p.x1 > x - 2 && p.x0 < x + w) w = p.x0 <= x ? 0 : Math.min(w, p.x0 - x - 6);
      for (const d of others) if (d !== self && d.y + d.r > y0 && d.y - d.r < y1 && d.x + d.r > x && d.x - d.r < x + w) w = d.x - d.r <= x ? 0 : Math.min(w, d.x - d.r - x - 4);
      return w;
    };
    for (const e of shownNow) {
      const cx = X(e.t + e.jx);
      const r = (e.size * z) / 2;
      const want = Math.min(measure.measureText(e.title).width, 240) + 2;
      const y0 = e.y - 9;
      const y1 = e.y + 9;
      const self = discs[events.indexOf(e)];
      // right of the dot if there's room, else left of it
      let x = cx + r + 5;
      let w = room(x, want, y0, y1, self);
      let side = 'right';
      if (w < Math.min(want, 90)) {
        const lw = Math.min(want, cx - r - 10);
        const lx = cx - r - 5 - lw;
        const fit = lx > 0 ? room(lx, lw, y0, y1, self) : 0;
        if (fit >= lw - 1 && fit > w) {
          x = lx;
          w = lw;
          side = 'left';
        }
      }
      if (w < 48) continue;
      placed.push({ x0: x, x1: x + w, y0, y1 });
      html.push(`<div class="label ${side}" style="left:${x}px;top:${e.y}px;width:${w}px">${esc(e.title)}</div>`);
      if (placed.length > 300) break;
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
    const z = zoomScale();
    let best = -1;
    let bestD = Infinity;
    for (const e of events) {
      if (!visible(e)) continue;
      const dx = ((e.t + e.jx - view[0]) / span) * W - x;
      const dy = e.y - y;
      const d = Math.hypot(dx, dy);
      if (d < Math.max(8, (e.size * z) / 2 + 3) && d < bestD) {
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
    const when = e.d2 ? `${nice(e.d)} to ${nice(e.d2)}` : nice(e.d);
    tip.innerHTML =
      `<b>${esc(e.title)}</b>` +
      (e.about ? `<div>${esc(e.about)}</div>` : '') +
      (e.items ? `<div class="few">${e.items.slice(0, 4).map((x) => esc(x.title)).join(' · ')}${e.items.length > 4 ? ' …' : ''}</div>` : '') +
      `<div class="meta"><span class="k${e.k}">${e.items ? `${e.items.length} ${KIND_NAME[e.k]}s` : KIND_NAME[e.k]}</span> · ${LANES[e.lane]} · ${when}${e.gone ? ' · since removed' : ''}</div>` +
      `<div class="path">${esc(e.path)}</div>` +
      `<div class="meta">${e.items ? 'click for the list' : 'click to open'}</div>`;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.min(x + 16, W - r.width - 8)}px`;
    tip.style.top = `${y + 18 + r.height > H ? y - r.height - 14 : y + 18}px`;
  }
  // an effort opens a list of its files; anything else opens straight away
  function open(e) {
    if (!e.items) {
      window.open(e.url, '_blank', 'noopener');
      return;
    }
    panel.innerHTML =
      `<button class="close" aria-label="Close">×</button><h2>${esc(e.title)}</h2>` +
      `<p class="meta">${e.items.length} ${KIND_NAME[e.k]}s · ${LANES[e.lane]} · ${e.d2 ? `${nice(e.d)} to ${nice(e.d2)}` : nice(e.d)} · <a href="${esc(e.url)}" target="_blank" rel="noopener">the folder ↗</a></p>` +
      `<ol>${e.items.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a><span class="meta"> · ${nice(x.d)}${x.gone ? ' · since removed' : ''}</span></li>`).join('')}</ol>`;
    panel.hidden = false;
    panel.querySelector('.close').addEventListener('click', () => (panel.hidden = true));
  }

  const pointers = new Map();
  let drag = null;
  canvas.addEventListener('pointerdown', (ev) => {
    canvas.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.offsetX, y: ev.offsetY });
    drag = { moved: 0 };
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
      if (i >= 0) open(events[i]);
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
    else if (ev.key === 'Escape') panel.hidden = true;
  });

  // ---------------------------------------------------------------- the bar: highlights, kinds, search, reset
  const reset = () => {
    view = FULL.slice();
    redraw();
  };
  const kindButtons = [...document.querySelectorAll('[data-kind]')];
  const counts = () => kindButtons.forEach((b) => (b.querySelector('span').textContent = events.filter((e) => e.k === +b.dataset.kind && (!highlights || e.star)).length));
  kindButtons.forEach((b) => {
    const k = +b.dataset.kind;
    b.addEventListener('click', () => {
      shown[k] = !shown[k];
      b.setAttribute('aria-pressed', String(shown[k]));
      upload();
      redraw();
    });
  });
  const hl = document.querySelector('[data-highlights]');
  const setHighlights = (on) => {
    highlights = on;
    hl.setAttribute('aria-pressed', String(on));
    hl.textContent = on ? 'highlights only' : 'everything';
    counts();
    upload();
    redraw();
  };
  hl.addEventListener('click', () => setHighlights(!highlights));
  document.querySelector('[data-reset]').addEventListener('click', reset);
  document.querySelector('input[type=search]').addEventListener('input', (ev) => {
    query = ev.target.value.trim();
    upload();
    redraw();
  });

  // #from=2026-10-01&to=2026-11-04 opens that range; #all shows everything, not just the highlights
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('from') && h.get('to')) view = [dayOf(h.get('from')), dayOf(h.get('to'))];
  setHighlights(!h.has('all'));
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(redraw);
  window.__timeline = { events, get view() { return view; }, isoOf }; // for tests and the console
})();
