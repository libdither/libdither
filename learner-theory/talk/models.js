// The talk's own small models, next to the explainer's (../explainer/engine.js: race, Line, Plain, Brigade).
// Each is an equation from the research with nothing around it; talk.test.mjs checks that each gives the
// numbers the slides quote. Plain script (no modules), so the page opens from the file; the tests load it
// with `new Function`.
//
//   fixedPoints, classify, iterate   fixed points of x = f(x) and how an update rule meets them
//   darkRoom                         forecasts that partly defer to the displayed consensus (stack, ch. 5)
//   selfJudge                        a judge asked about itself, softened by a temperature (disp, NATURE_OF_AGENTS)
//   waterLevel                       the commute valley filled to the multiplier (explainer §3)
//   Uses                             three uses on shared sites, nuisance as a matrix (learner-theory doc 6 §17)
//   Basins                           sixteen states under a permutation or a merging map (disp's substrate notes)
//   Stocks, entrantFloor, gStar      the captured-compute model of the Oct 30 thread
//   FORGET                           fixed share's growth against its forgetting rate (the same thread)
var TalkModels = (() => {
  'use strict';

  const sigma = (z) => 1 / (1 + Math.exp(-z));

  // mulberry32, as in the explainer, so runs repeat
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let x = Math.imul(s ^ (s >>> 15), 1 | s);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------------ fixed points
  // Every crossing of f(x) − x on [lo, hi]: a grid for the sign changes, then bisection.
  function fixedPoints(f, lo = 0, hi = 1, n = 4000) {
    const out = [];
    let x0 = lo;
    let g0 = f(lo) - lo;
    if (g0 === 0) out.push(lo);
    for (let i = 1; i <= n; i++) {
      const x1 = lo + ((hi - lo) * i) / n;
      const g1 = f(x1) - x1;
      if (g1 === 0) out.push(x1);
      else if (g0 * g1 < 0) {
        let a = x0;
        let b = x1;
        let ga = g0;
        for (let k = 0; k < 60; k++) {
          const m = (a + b) / 2;
          const gm = f(m) - m;
          if (ga * gm <= 0) b = m;
          else {
            a = m;
            ga = gm;
          }
        }
        out.push((a + b) / 2);
      }
      x0 = x1;
      g0 = g1;
    }
    return out;
  }
  const slope = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
  // For the update x ← x + η·(f(x) − x) (η = 1 is plain self-simulation, x ← f(x)), a fixed point attracts
  // iff |1 + η·(f′ − 1)| < 1. With η = 1 that is |f′| < 1.
  function classify(f, xs, eta = 1) {
    return xs.map((x) => {
      const s = slope(f, x);
      return { x, slope: s, stable: Math.abs(1 + eta * (s - 1)) < 1 };
    });
  }
  function iterate(f, x0, eta, n) {
    const xs = [x0];
    let x = x0;
    for (let i = 0; i < n; i++) {
      x += eta * (f(x) - x);
      xs.push(x);
    }
    return xs;
  }

  // ------------------------------------------------------------------ the dark room (stack, ch. 5)
  // A share λ of each forecast follows the displayed consensus through a response g(p) = σ(κ(p − ½)); the
  // rest follows the truth π. Forecasts settle where p = λ·g(p) + (1 − λ)·π. The steepest slope is
  // L = λκ/4: below 1 there is exactly one fixed point (not necessarily π), above 1 there can be several,
  // the "fiction equilibria".
  const darkRoom = ({ lambda, kappa, pi }) => (p) => lambda * sigma(kappa * (p - 0.5)) + (1 - lambda) * pi;
  const darkRoomL = ({ lambda, kappa }) => (lambda * kappa) / 4;

  // ------------------------------------------------------------------ judging yourself (disp, NATURE_OF_AGENTS)
  // A sentence asks a soft oracle whether its own chance x of returning true is above r; the oracle says
  // yes with probability σ((x − r)/T). The truth-teller returns what the oracle says, the liar the opposite.
  // Its possible selves are the fixed points. The truth-teller at r = ½ is m = tanh(m/4T) with m = 2x − 1,
  // so it splits at T = ¼.
  const selfJudge = ({ r, T, liar }) => (x) => {
    const s = sigma((x - r) / T);
    return liar ? 1 - s : s;
  };

  // ------------------------------------------------------------------ the water level (explainer §3)
  // Sites x = −R..R, a commute t·|x|, building cost κ·load²/2 so rent = κ·load. With no taste noise the
  // load at x is max(0, μ − t|x|)/κ, and the level μ is set by the total: the multiplier of "load in use =
  // demand", what one more household costs.
  function waterLevel({ radius = 20, commute = 1, kappa = 10, demand = 12 }) {
    const xs = Array.from({ length: 2 * radius + 1 }, (_, j) => j - radius);
    const total = (m) => xs.reduce((s, x) => s + Math.max(0, m - commute * Math.abs(x)), 0) / kappa;
    let lo = 0;
    let hi = commute * radius + kappa * demand + 1;
    for (let i = 0; i < 80; i++) {
      const m = (lo + hi) / 2;
      if (total(m) < demand) lo = m;
      else hi = m;
    }
    const mu = (lo + hi) / 2;
    const load = xs.map((x) => Math.max(0, mu - commute * Math.abs(x)) / kappa);
    const edge = mu / commute;
    return { xs, mu, load, edge };
  }

  // ------------------------------------------------------------------ three uses (doc 6 §17)
  // M sites, three uses with equal demand x per site. Use k at site j pays the shared rent κ·(total load at
  // j) plus ν·κ·Σ_q N_kq·r_jq, the nuisance it suffers from the uses it minds. Each use picks sites by a
  // logit at temperature τ and its load relaxes toward that choice over a stay. The nuisance is felt from
  // the loads present now (as the one-model page's agents feel it). The mixed state breaks at
  // ν = 2τ/(κ·x) for both the cyclic matrix (A minds B minds C minds A) and its symmetric part; the
  // symmetric one separates and stops, the cyclic one keeps moving. The Pigouvian charge (what k causes as
  // well as what it suffers) replaces N by N + Nᵀ, which is symmetric, so it settles.
  const CYCLIC = [[0, 1, 0], [0, 0, 1], [1, 0, 0]];
  const SYMMETRIC = [[0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]];
  function Uses(opts = {}) {
    const o = Object.assign({ sites: 24, x: 0.25, kappa: 10, tau: 0.15, nu: 0.2, cyclic: true, pigou: false, stay: 20, dt: 1 / 3, seed: 1 }, opts);
    const M = o.sites;
    const r = Array.from({ length: M }, () => new Float64Array(3));
    let time = 0;
    function matrix() {
      const N = o.cyclic ? CYCLIC : SYMMETRIC;
      return o.pigou ? N.map((row, k) => row.map((v, q) => v + N[q][k])) : N;
    }
    function reset(seed = o.seed) {
      const rnd = rng(seed);
      for (let j = 0; j < M; j++) for (let k = 0; k < 3; k++) r[j][k] = o.x * (1 + 0.05 * (rnd() - 0.5));
      time = 0;
    }
    const c = Array.from({ length: M }, () => new Float64Array(3));
    function step(dt = o.dt) {
      const N = matrix();
      const D = o.x * M;
      for (let j = 0; j < M; j++) {
        const tot = r[j][0] + r[j][1] + r[j][2];
        for (let k = 0; k < 3; k++) c[j][k] = o.kappa * tot + o.nu * o.kappa * (N[k][0] * r[j][0] + N[k][1] * r[j][1] + N[k][2] * r[j][2]);
      }
      const eta = Math.min(1, dt / o.stay);
      for (let k = 0; k < 3; k++) {
        let mn = Infinity;
        for (let j = 0; j < M; j++) if (c[j][k] < mn) mn = c[j][k];
        let z = 0;
        const p = new Float64Array(M);
        for (let j = 0; j < M; j++) {
          p[j] = Math.exp(-(c[j][k] - mn) / o.tau);
          z += p[j];
        }
        for (let j = 0; j < M; j++) {
          const P = p[j] / z;
          const st = Math.min(eta, 0.5 / (1 + ((o.kappa * r[j][k]) / o.tau) * (1 - P)));
          r[j][k] += st * (D * P - r[j][k]);
        }
      }
      time += dt;
    }
    function run(units) {
      const n = Math.round(units / o.dt);
      for (let i = 0; i < n; i++) step();
      return self;
    }
    // separation: the mean share of each site held by its largest use (1/3 mixed, 1 separated)
    function separation() {
      let s = 0;
      for (let j = 0; j < M; j++) {
        const t = r[j][0] + r[j][1] + r[j][2];
        s += Math.max(r[j][0], r[j][1], r[j][2]) / t;
      }
      return s / M;
    }
    const snapshot = () => r.map((v) => Array.from(v));
    // how far the loads moved since a snapshot, as a share of their mixed size
    function movedSince(snap) {
      let m = 0;
      for (let j = 0; j < M; j++) for (let k = 0; k < 3; k++) m += Math.abs(r[j][k] - snap[j][k]);
      return m / (M * 3 * o.x);
    }
    const threshold = () => (2 * o.tau) / (o.kappa * o.x);
    const self = { o, r, step, run, reset, separation, snapshot, movedSince, threshold, matrix, get time() { return time; }, set(p) { Object.assign(o, p); } };
    reset();
    return self;
  }

  // ------------------------------------------------------------------ paths or basins (disp's substrate notes)
  // Sixteen states and one token on each. A permutation moves every token forever and never merges two:
  // no state is an answer, and nothing is erased. A map that sends two states to one makes basins: the
  // tokens pile up where the basins bottom out, and every merge erases information, at least kT·ln 2 of heat
  // per bit (Landauer). The bits left are the entropy of where the tokens are.
  // three cycles, of lengths 6, 5 and 5
  const PERMUTATION = [1, 2, 3, 4, 5, 0, 7, 8, 9, 10, 6, 12, 13, 14, 15, 11];
  // two basins, bottoming out at 0 and 8; every other state points one step closer to its root
  const MERGING = [0, 0, 1, 1, 2, 3, 4, 6, 8, 8, 9, 9, 10, 11, 12, 14];
  function Basins(opts = {}) {
    const o = Object.assign({ forgetful: false }, opts);
    let tokens = Array.from({ length: 16 }, (_, i) => i);
    let ticks = 0;
    let heat = 0; // in units of kT·ln 2, the Landauer floor
    function bits(ts = tokens) {
      const n = new Map();
      for (const t of ts) n.set(t, (n.get(t) || 0) + 1);
      let H = 0;
      for (const c of n.values()) H -= (c / ts.length) * Math.log2(c / ts.length);
      return H;
    }
    function tick() {
      const map = o.forgetful ? MERGING : PERMUTATION;
      const before = bits();
      tokens = tokens.map((t) => map[t]);
      heat += Math.max(0, before - bits());
      ticks++;
    }
    function reset() {
      tokens = Array.from({ length: 16 }, (_, i) => i);
      ticks = 0;
      heat = 0;
    }
    const occupied = () => new Set(tokens).size;
    const self = { o, tick, reset, bits, occupied, get tokens() { return tokens; }, get ticks() { return ticks; }, get heat() { return heat; }, map: () => (o.forgetful ? MERGING : PERMUTATION) };
    return self;
  }

  // ------------------------------------------------------------------ captured compute (Oct 30)
  //   dS_i/dt = F·a_i·S_i^γ / Σ_j a_j·S_j^γ − δ·S_i + β + κ·δ·mean(S) + D·(mean(S) − S_i)
  // A stock earns its share of the flow F by its worth a_i and its grip γ, rusts at δ, and gets a floor β.
  // κ hands back a share of the rust evenly (a dividend); D spills stock toward the mean. The even split
  // breaks at γ* = (1 + βN/F)·(1 + D/δ)/(1 − κ), which is 1 + βN/F with neither, 1/(1 − κ) with only the
  // dividend and 1 + D/δ with only spillover, the thread's three lines. Rust appears only next to the
  // spillover, so with no spillover the floor decides whether the split breaks and the rust only how fast.
  function Stocks(opts = {}) {
    const o = Object.assign({ N: 5, F: 1, grip: 1.5, rust: 0.01, floor: 0.05, handBack: 0, spill: 0, worth: null, seed: 1 }, opts);
    let S = null;
    let a = null;
    let time = 0;
    let rnd = rng(o.seed);
    const dt = () => Math.min(0.5, 0.2 / (o.rust + o.spill));
    function evenStart(seed = o.seed) {
      rnd = rng(seed);
      a = new Float64Array(o.N).fill(1);
      const bar = (o.F / o.N + o.floor) / (o.rust * (1 - o.handBack));
      S = Float64Array.from({ length: o.N }, () => bar * (1 + 0.02 * (rnd() - 0.5)));
      time = 0;
      return self;
    }
    // a settled incumbent and an entrant `adv` times better, starting from its floor alone (the thread's test C)
    function entrantStart(adv) {
      o.N = 2;
      a = Float64Array.from([1, adv]);
      S = Float64Array.from([(o.F + o.floor) / o.rust, o.floor / o.rust]);
      time = 0;
      return self;
    }
    function step() {
      const h = dt();
      const n = S.length;
      const w = new Float64Array(n);
      let W = 0;
      let m = 0;
      for (let i = 0; i < n; i++) {
        w[i] = a[i] * Math.pow(S[i], o.grip);
        W += w[i];
        m += S[i];
      }
      m /= n;
      for (let i = 0; i < n; i++) S[i] = Math.max(1e-12, S[i] + h * ((o.F * w[i]) / W - o.rust * S[i] + o.floor + o.handBack * o.rust * m + o.spill * (m - S[i])));
      time += h;
    }
    function run(units) {
      const end = time + units;
      while (time < end) step();
      return self;
    }
    function shares() {
      let t = 0;
      for (const v of S) t += v;
      return Array.from(S, (v) => v / t);
    }
    const top = () => Math.max(...shares());
    const self = { o, step, run, evenStart, entrantStart, shares, top, gStar: () => gStar(o), get S() { return S; }, get a() { return a; }, get time() { return time; }, set(p) { Object.assign(o, p); } };
    return self;
  }
  const gStar = ({ N, F = 1, floor, rust, handBack = 0, spill = 0 }) => ((1 + (floor * N) / F) * (1 + spill / rust)) / (1 - handBack);

  // An entrant a× better facing a settled incumbent, floor share p = β/F. At rest the ratio x = S_2/S_1 solves
  //   x = (y + p(1 + y)) / (1 + p(1 + y)),  y = a·x^γ,
  // and the entrant stays stuck exactly when a low fixed point exists. This scans for that crossing and
  // bisects on p: the smallest floor share that lets the entrant through (the thread's exact condition,
  // which replaced its first, failed formula).
  function entrantFloor(g, a, { scan = 20000 } = {}) {
    const hasLow = (p) => {
      // below parity only: with a = 1, x = 1 itself is always a fixed point, and reaching it is escaping
      for (let i = 1; i < scan; i++) {
        const x = i / scan;
        const y = a * Math.pow(x, g);
        if ((y + p * (1 + y)) / (1 + p * (1 + y)) - x <= 0) return true;
      }
      return false;
    };
    if (!hasLow(1e-12)) return 0;
    let lo = 1e-12;
    let hi = 2;
    for (let i = 0; i < 48; i++) {
      const m = Math.sqrt(lo * hi);
      if (hasLow(m)) lo = m;
      else hi = m;
    }
    return Math.sqrt(lo * hi);
  }

  // Fixed share (Herbster & Warmuth), the model at grip 1 with the rust handed back evenly, bet as Kelly
  // would: w_i ← (1 − f)·w_i·r_i/Z + f/N. Ten assets; one is hot (×1.2 a step, the others ×0.9, each times
  // e^{0.3u}, u uniform on (−1, 1)) and the hot one changes with probability `churn` a step. Mean log growth
  // per step for each forgetting rate f, 400,000 steps, seed 1: the same rule and settings as the thread's
  // script, recomputed for four churn rates. The best f is the churn in every row.
  function growth(f, churn, { N = 10, up = 1.2, down = 0.9, noise = 0.3, T = 400000, seed = 1 } = {}) {
    // the thread's generator, kept exactly so the table below can be regenerated
    let s = seed >>> 0;
    const R = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let w = new Array(N).fill(1 / N);
    let hot = 0;
    let g = 0;
    for (let t = 0; t < T; t++) {
      if (R() < churn) hot = Math.floor(R() * N);
      let Z = 0;
      const r = w.map((x, i) => {
        const v = (i === hot ? up : down) * Math.exp(noise * (R() * 2 - 1));
        Z += x * v;
        return v;
      });
      g += Math.log(Z);
      w = w.map((x, i) => ((1 - f) * x * r[i]) / Z + f / N);
    }
    return g / T;
  }
  const FORGET = {
    grid: [1e-6, 3e-6, 1e-5, 3e-5, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1, 3e-1],
    series: {
      0.001: [0.16983, 0.17077, 0.17181, 0.17274, 0.17372, 0.1745, 0.17493, 0.17411, 0.16891, 0.15195, 0.09125, -0.02191],
      0.003: [0.14776, 0.15027, 0.15306, 0.15563, 0.15844, 0.16093, 0.16329, 0.16428, 0.16115, 0.14625, 0.08837, -0.022],
      0.01: [0.08835, 0.09382, 0.1001, 0.10612, 0.11304, 0.11955, 0.12664, 0.13228, 0.13476, 0.12574, 0.07647, -0.02368],
      0.03: [0.00622, 0.01259, 0.02042, 0.02839, 0.03812, 0.04794, 0.05971, 0.07093, 0.08138, 0.08235, 0.05041, -0.02722],
    },
  };

  return { sigma, rng, fixedPoints, classify, iterate, slope, darkRoom, darkRoomL, selfJudge, waterLevel, Uses, CYCLIC, SYMMETRIC, Basins, PERMUTATION, MERGING, Stocks, gStar, entrantFloor, growth, FORGET };
})();
