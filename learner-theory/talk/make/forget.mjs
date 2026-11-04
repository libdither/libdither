// The forgetting table in plots.py (FORGET), recomputed. Run from talk/:  node make/forget.mjs   (a few seconds)
// Fixed share (Herbster & Warmuth), the lock-in model at grip 1 with the rust handed back evenly, bet as Kelly
// would: w_i ← (1 − f)·w_i·r_i/Z + f/N. Ten assets; one is hot (×1.2 a step, the others ×0.9, each times
// e^{0.3u}, u uniform on (−1, 1)) and the hot one changes with probability `churn` a step. Mean log growth per
// step for each forgetting rate f, 400,000 steps, seed 1: the rule and settings of the 30 Oct thread's script.
function growth(f, churn, { N = 10, up = 1.2, down = 0.9, noise = 0.3, T = 400000, seed = 1 } = {}) {
  // the thread's generator, kept exactly so the table can be regenerated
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

const GRID = [1e-6, 3e-6, 1e-5, 3e-5, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1, 3e-1];
for (const churn of [0.001, 0.003, 0.01, 0.03]) {
  const row = GRID.map((f) => growth(f, churn).toFixed(5));
  console.log(`${churn}: [${row.join(', ')}],`);
}
