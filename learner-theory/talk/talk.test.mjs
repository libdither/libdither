// The talk quotes numbers; these tests check that its models give them. Run from learner-theory/:
//   node --test talk/talk.test.mjs        (about 20 s)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const load = (file, name) => new Function(fs.readFileSync(path.join(here, file), 'utf8') + `; return ${name};`)();
const E = load('../explainer/engine.js', 'Explainer');
const M = load('models.js', 'TalkModels');
const D = load('data.js', 'TalkData');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} (±${tol})`);

test('the dark room: fiction equilibria above L = 1, one biased equilibrium below', () => {
  const two = M.classify(M.darkRoom({ lambda: 0.8, kappa: 8, pi: 0.3 }), M.fixedPoints(M.darkRoom({ lambda: 0.8, kappa: 8, pi: 0.3 })));
  const stable = two.filter((p) => p.stable).map((p) => p.x);
  assert.equal(stable.length, 2, 'two attracting forecasts at λ = 0.8, κ = 8, π = 0.3');
  near(stable[0], 0.09, 0.01, 'the low one');
  near(stable[1], 0.78, 0.01, 'the high one');
  near(M.darkRoomL({ lambda: 0.8, kappa: 8 }), 1.6, 1e-12, 'L');
  assert.equal(M.fixedPoints(M.darkRoom({ lambda: 0.8, kappa: 8, pi: 0.95 })).length, 1, 'only one when the truth is near 1');
  // the poll: unique below the cliff, but not the truth
  const one = M.fixedPoints(M.darkRoom({ lambda: 0.5, kappa: 4, pi: 0.1 }));
  assert.equal(one.length, 1);
  near(one[0], 0.15, 0.005, 'the unique equilibrium at λ = 0.5, κ = 4, π = 0.1');
});

test('judging yourself: the truth-teller splits at T = 1/4; the liar flips unless damped', () => {
  const teller = (T) => M.fixedPoints(M.selfJudge({ r: 0.5, T, liar: false }));
  assert.equal(teller(0.3).length, 1);
  const split = M.classify(M.selfJudge({ r: 0.5, T: 0.24, liar: false }), teller(0.24)).filter((p) => p.stable).map((p) => p.x);
  near(split[0], 0.33, 0.01, 'lower self at T = 0.24');
  near(split[1], 0.67, 0.01, 'upper self at T = 0.24');
  const at02 = teller(0.2);
  near(at02[0], 0.145, 0.003, 'lower self at T = 0.2');
  // the liar at r = 0.3 lands at 0.46 / 0.41 / 0.31 for T = 1 / 0.3 / 0.01 (NATURE_OF_AGENTS)
  for (const [T, x] of [[1, 0.46], [0.3, 0.41], [0.01, 0.31]]) near(M.fixedPoints(M.selfJudge({ r: 0.3, T, liar: true }))[0], x, 0.006, `liar at T = ${T}`);
  // the liar at r = ½, T = 0.2: one self, which naive self-simulation never reaches
  const liar = M.selfJudge({ r: 0.5, T: 0.2, liar: true });
  const [fp] = M.classify(liar, M.fixedPoints(liar), 1);
  assert.equal(fp.stable, false, 'naive self-simulation is repelled');
  const flips = M.iterate(liar, 0.9, 1, 4000).slice(-2);
  near(Math.min(...flips), 0.145, 0.003, 'it flips between 0.145…');
  near(Math.max(...flips), 0.855, 0.003, '…and 0.855');
  // damped: converges iff η < 2/(1 + x(1 − x)/T) = 0.889 here
  assert.equal(M.classify(liar, [0.5], 0.85)[0].stable, true);
  assert.equal(M.classify(liar, [0.5], 0.93)[0].stable, false);
});

test('the water level: the load fills the valley to a level that sums to the demand', () => {
  const s = M.waterLevel({ radius: 20, commute: 1, kappa: 10, demand: 12 });
  near(s.load.reduce((a, b) => a + b, 0), 12, 1e-9, 'total');
  near(s.load[20] * 10, s.mu, 1e-9, 'rent at the centre is the level');
  const more = M.waterLevel({ radius: 20, commute: 1, kappa: 10, demand: 20 });
  assert.ok(more.mu > s.mu && more.edge > s.edge, 'more demand raises the level and moves the edge out');
});

test('play-dough: a lid spreads a closed city, and an open city loses people instead', () => {
  const base = { commute: 1, kappa: 10, tau: 0.3, demand: 12 };
  const free = E.Line(base).run(600).metrics();
  const closed = E.Line({ ...base, cap: 0.45 }).run(900).metrics();
  const open = E.Line({ ...base, cap: 0.45, outside: free.level + 0.25 }).run(900).metrics();
  assert.ok(closed.used / free.used > 1.3, `closed: ${closed.used} parcels vs ${free.used}`);
  assert.ok(open.used / free.used < 1.15, `open: ${open.used} parcels vs ${free.used}`);
  assert.ok(open.leaving > 0.2, `open: ${open.leaving} leave`);
});

test('three uses: both break near ν = 2τ/(κx); the cycle never settles; the Pigouvian charge settles it', () => {
  const run = (o) => {
    const u = M.Uses({ seed: 3, ...o }).run(6000);
    const snap = u.snapshot();
    u.run(1000);
    return { sep: u.separation(), moved: u.movedSince(snap), thr: u.threshold() };
  };
  near(run({}).thr, 0.12, 1e-12, 'threshold at x = 0.25, τ = 0.15, κ = 10');
  for (const cyclic of [true, false]) {
    const below = run({ nu: 0.105, cyclic });
    assert.ok(below.sep < 0.4 && below.moved < 0.02, `${cyclic ? 'cycle' : 'control'} mixed and still below the line: ${JSON.stringify(below)}`);
  }
  const control = run({ nu: 0.2, cyclic: false });
  assert.ok(control.sep > 0.9 && control.moved < 0.02, `control separates and stops: ${JSON.stringify(control)}`);
  const cycle = run({ nu: 0.2, cyclic: true });
  assert.ok(cycle.moved > 0.5, `the cycle keeps moving: ${JSON.stringify(cycle)}`);
  const charged = run({ nu: 0.2, cyclic: true, pigou: true });
  assert.ok(charged.moved < 0.02 && charged.sep > 0.9, `charged, it settles: ${JSON.stringify(charged)}`);
});

test('paths or basins: a permutation never merges; the merging map ends in two states and owes 3 bits of heat', () => {
  const p = M.Basins();
  for (let i = 0; i < 100; i++) p.tick();
  assert.equal(p.occupied(), 16);
  assert.equal(p.heat, 0);
  assert.deepEqual([...M.PERMUTATION].sort((a, b) => a - b), [...Array(16).keys()], 'a permutation');
  const m = M.Basins({ forgetful: true });
  for (let i = 0; i < 5; i++) m.tick();
  assert.equal(m.occupied(), 2);
  near(m.bits(), 1, 1e-12, 'one bit left');
  near(m.heat, 3, 1e-12, 'three bits erased');
});

test('captured compute: the even split breaks at γ* = (1 + βN/F)(1 + D/δ)/(1 − κ)', () => {
  const breaks = (o, grip) => {
    const s = M.Stocks({ ...o, grip }).evenStart(5);
    s.run(100 / o.rust / Math.max(0.05, Math.abs(grip / M.gStar(o) - 1)));
    return s.top() > 1.05 / o.N;
  };
  for (const o of [
    { N: 5, F: 1, floor: 0.05, rust: 0.05, handBack: 0, spill: 0 },
    { N: 5, F: 1, floor: 0, rust: 0.05, handBack: 0.5, spill: 0 },
    { N: 5, F: 1, floor: 0.02, rust: 0.05, handBack: 0.2, spill: 0.02 },
  ]) {
    const g = M.gStar(o);
    assert.equal(breaks(o, g * 0.92), false, `holds below ${g}`);
    assert.equal(breaks(o, g * 1.08), true, `breaks above ${g}`);
  }
  // the rust isn't in the line without spillover
  assert.equal(M.gStar({ N: 5, floor: 0.05, rust: 0.01 }), M.gStar({ N: 5, floor: 0.05, rust: 0.1 }));
});

test('captured compute: the floor share an entrant needs (the thread’s table)', () => {
  for (const [g, a, p] of [[1.15, 1.2, 0.016], [1.5, 1.2, 0.125], [1.5, 2, 0.039], [1.5, 4, 0.009], [2, 2, 0.15], [3, 2, 0.41]]) near(M.entrantFloor(g, a), p, p * 0.06, `γ = ${g}, a = ${a}`);
  // the slide: at γ = 1.15 an equal entrant draws level from a 7.5% floor and rests at about a quarter of the
  // incumbent at 5%; at 0.5% it must be about 42% better to overtake
  near(M.entrantFloor(1.15, 1), 0.075, 0.001, 'γ = 1.15, a = 1');
  const rest = (p) => {
    const s = M.Stocks({ grip: 1.15, floor: p, rust: 0.05 }).entrantStart(1);
    for (let t = 0; t < 40000 / 0.05; t += 0.5) s.step();
    return s.S[1] / s.S[0];
  };
  near(rest(0.05), 0.23, 0.02, 'equal entrant at a 5% floor');
  near(rest(0.077), 1, 0.01, 'equal entrant at a 7.7% floor');
  near(M.entrantFloor(1.15, 1.42), 0.005, 0.0006, 'γ = 1.15, a = 1.42');
  // and the simulation agrees on both sides of the line
  const over = (p) => {
    const s = M.Stocks({ grip: 2, floor: p, rust: 0.05 }).entrantStart(2);
    for (let t = 0; t < 4000 / 0.05; t += 0.5) {
      s.step();
      if (s.S[1] > s.S[0]) return true;
    }
    return false;
  };
  assert.equal(over(0.18), true, 'above p* = 0.15 the entrant takes over');
  assert.equal(over(0.12), false, 'below it, it stays at its floor');
});

test('forgetting: the best rate is the churn, and the table matches the rule', () => {
  for (const [c, s] of Object.entries(M.FORGET.series)) {
    let b = 0;
    s.forEach((v, i) => {
      if (v > s[b]) b = i;
    });
    assert.equal(M.FORGET.grid[b], Number(c), `best f at churn ${c}`);
  }
  const s = M.FORGET.series[0.03];
  near(s[9] / s[0], 13.2, 0.1, '13× at 3% churn');
  near(M.growth(0.03, 0.03), s[9], 2e-5, 'recomputed point');
});

test('the explainer numbers the slides quote', () => {
  const p = E.Plain({ reach: 2 }).predictor();
  near(p.sStar, 1.72, 0.02, 'onset pull at reach 2');
  const hole = E.Plain({ reach: 1.25 }).singleParcel()(0);
  near(hole, 18, 0.6, 'single parcel at reach 1.25');
  const b = E.Brigade({ n: 6, bid: 0.5, tax: 0.1, reward: 10 }).run(400);
  b.target().forEach((v, k) => near(b.S[k], v, 1e-6, `brigade stage ${k}`));
});

test('the content: every slide link and event points at a slide, and the quiz has two that held', () => {
  const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
  const ids = new Set([...html.matchAll(/<section class="slide[^"]*" id="([^"]+)"/g)].map((m) => m[1]));
  for (const e of D.EVENTS) if (e.slide) assert.ok(ids.has(e.slide), `event ${e.title} → ${e.slide}`);
  for (const [, from] of D.QUESTIONS) assert.ok(ids.has(from), `question from ${from}`);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(m[1]), `link #${m[1]}`);
  assert.equal(D.QUIZ.filter((q) => q.held).length, 2);
  assert.equal(D.LAND.filter((c) => !c.fails.length).length, 1, 'one candidate is land');
  // the transcript's corrections table has as many rows as the slide says
  const log = fs.readFileSync(path.join(here, '../TRANSCRIPT.md'), 'utf8');
  const rows = log.split('## Corrections')[1].split('**Still unresolved')[0].split('\n').filter((l) => l.startsWith('| ')).length - 1;
  assert.equal(rows, 27, 'corrections in TRANSCRIPT.md');
  assert.ok(html.includes('Twenty-seven corrections'));
});
