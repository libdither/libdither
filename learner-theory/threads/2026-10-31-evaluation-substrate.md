# The evaluation substrate's history and flaws

*A T3 Code thread, 2026-10-31 to 2026-11-02: what disp's runtimes got wrong. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-31 06:51

give me a sense of the history of development on ideal evaluation substrates and where we might be going wrong.

## Claude · 2026-10-31 06:51

I'll start with what the repo itself records (evaluators, research notes, git history), then check the outside literature against it.

## Claude · 2026-10-31 06:52

Still working. I've read the repo's history of evaluators. Next I'm getting a few missing numbers, then checking the outside literature against primary sources.

## Claude · 2026-10-31 06:54

Still on the literature check: I'm pulling exact quotes from the papers so each cited claim is verified.

## Claude · 2026-10-31 06:56

Almost done with sources. I'm reading the key passages in context and checking one chip-size comparison.

## Claude · 2026-10-31 06:59

**My read:** the work drifted from making disp's real work fast to making local physics run small programs. Along the way, "no addresses" went from a way of keeping costs honest to a hard rule. The findings are real; what looks wrong is the target and the order of work.

## The outside history

| When | What happened | Lesson |
|---|---|---|
| 1979–92 | [Turner](https://courses.grainger.illinois.edu/cs522/sp2016/ANewImplementationTechniqueForApplicativeLanguages.pdf) compiled programs to combinators, and [custom hardware was built for that](https://www.microsoft.com/en-us/research/wp-content/uploads/1992/04/spineless-tagless-gmachine.pdf#page=5). Compilers for ordinary CPUs then took over. | Compile instead of interpreting |
| 1990–2017 | [Lamping's optimal reduction](https://web.archive.org/web/20240822152938id_/https://dl.acm.org/doi/pdf/10.1145/96709.96711#page=3) (never repeating shared work) led to BOHM, a C implementation. On numeric work [OCaml's predecessor was up to 10× faster](https://arxiv.org/pdf/1701.04240#page=7), memory was the main problem, and its own author [doubted it belongs in a kernel](https://arxiv.org/pdf/1701.04240#page=7). | Bookkeeping can eat the sharing gain |
| 1990 | [Lafont's interaction nets](https://web.archive.org/web/20250224075500id_/https://dl.acm.org/doi/pdf/10.1145/96709.96718#page=2): every rewrite touches two agents. | Local by design |
| 1993 | [Only neighbour wiring scales](https://cs.brown.edu/research/pubs/techreports/reports/93/cs93-20.pdf#page=3), but the authors call this a ["provocative view"](https://cs.brown.edu/research/pubs/techreports/reports/93/cs93-20.pdf#page=3) of the far limit. | A far-limit result, not a design rule for today |
| 2008 | [Maximal laziness](https://edolstra.github.io/pubs/laziness-ldta2008-final.pdf#page=1): equal terms are evaluated once, using hash-consing (equal trees stored once). | Close to what `rust-eager` does |
| 2012 | [The Reduceron](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/9818E081664ADAFE9F61F1AEDAD0B043/S0956796812000214a.pdf/the-reduceron-reconfigured-and-re-evaluated.pdf#page=38), a graph-reduction chip on an FPGA, was 4–5× slower than a PC. | Good design still loses to process and clock speed |
| 2016 | [Plain step counts are an honest cost model](https://arxiv.org/pdf/1601.01233#page=1) for leftmost-outermost reduction. | Honest cost doesn't require giving up sharing |
| 2024–26 | [HVM2 is about 5× slower than GHC](https://raw.githubusercontent.com/HigherOrderCO/HVM/main/paper/HVM2.pdf#page=23) on one thread. Its makers' next runtime, Bend 2, says of interaction nets ["there are none"](https://raw.githubusercontent.com/bendlang/bend/HEAD/paper/BendRT.pdf#page=1). [Tendrils](https://tendrils.co/background) is still betting on net chips. | The best-known net project left nets |

## Our four months

The outside history and disp's history are the same. The definition of success also kept changing: speed, then parallelism, locality, physics, energy.

| Date (2026) | Step | Result |
|---|---|---|
| Jun 25 | The "net" backend went 2× faster | Then renamed `rust-eager`: it was a hash-consed reducer, not a net |
| Jun 25–28 | `rust-ic-net`, a real net | [20–550× slower](research/interaction-combinator/RUST_IC_NET_DESIGN.md:357) on one thread |
| Jul 8 | Wiring measurement on small programs | Promising, but one checker membership test took [over 2×10⁸ rewrites against about 10⁴ steps](research/interaction-combinator/SPATIAL_IC.md:24) |
| Jul 21–Aug 26 | Saved reduction cache, `cold_equiv` (what a run would cost with no cache) | The practical win of the period |
| Oct 1–11 | Mesh, then the strand lattice (physical wires, no addresses), chip, GPU | Fork gave 4.2× fewer clocks and 38% fewer rewrites on disp programs |
| Oct 12–23 | Running backward, two-way programs, thermodynamics | It works, at a large overhead |
| Oct 28 | Signal fabric cost model | Lattice is [about 2,800× the energy and 60–6,000× the time](research/SIGNAL_FABRIC.md:18) of standard cells, and "no tuning closes it" |

## Six possible mistakes

1. **Real work never reaches the new substrates.** The biggest mistake is that the checker's real job doesn't run on the candidate substrates.
   - The benchmarks are `fib 3` and hand-tuned adders.
   - The July note says the bet [hangs on one number](research/interaction-combinator/SPATIAL_IC.md:24). That number was never measured on checker work.
   - I ran `lib/tests/confirmer.test.disp` cold: 11M steps in 12 s. At the lattice's roughly 2,300 rewrites/s on an integrated GPU, the same work would take about 9 hours to 3 days at the 7–60× step ratio from the adders. At the checker's 20,000× ratio it would take about 3 years. This is a rough extrapolation, and it assumes the run fits on the GPU.

2. **The best results were rejected for not being local.**
   - The read-only code table reached [0.19× the clocks](research/LINEAR_TREE_NETS.md:29). A fixed unit [beat copies out to 100–1,600 sites](evaluators/rust-ic-strands/README.md:1837). Both were removed because they aren't cellular automata.
   - Physics charges for distance; it doesn't forbid far reads. A request hopping over neighbour links is still local.

3. **The case for dropping memoization looks out of date.**
   - [`OPTIMIZER.typ`](research/OPTIMIZER.typ:115) treats losing the cache as the price of honest, per-candidate cost.
   - `cold_equiv` now prices each cache hit at its cold cost, which should remove the "B looks free because A paid" problem. That's my inference; reverse-mode blame may still need more.
   - The only optimizer cost experiment [runs with the cache on](bench/opt-cost.ts:6), because turning it off blows up.

4. **Walking is the main cost, and tuning won't fix it.**
   - A walker closes gaps at 0.12–0.28 strands per clock, while a pulse moves 1. The top suggestion from the survey, the [ratcheted zip](research/PAST_CA_WORK.md:236), appears never to have been tried.
   - One computation tops out near [1.4 rewrites a clock](research/COARSE_GRAINED_LATTICE.md:33), on the sizes tested.
   - One 8-site block is [87,000 cells, 1.2 mm² at 130 nm](evaluators/rust-ic-strands/hw/README.md:20). An [Ibex RISC-V core is 17–66 kGE](https://github.com/lowRISC/ibex#configuration) without memory. `fib(2)`'s 2,000–2,300 sites in use would need about 300–345 mm².

5. **Reversibility is carrying two loads.** Reversibility is doing two jobs.
   - As a language feature (text ↔ answer, lenses) it stands on its own.
   - As an energy plan it's the weakest link: tree calculus [forces a record per step](research/RULES_TO_LATTICE.md:251), and the saving needs slow adiabatic (energy-recovering) circuits. A 32-bit add only matches standard cells at [about 19× their time](research/SIGNAL_FABRIC.md:49).

6. **The order is backwards against the goals.**
   - [`GOALS.md`](GOALS.md:18) builds the optimizer first, then lets it find the best calculus and hardware. We are hand-searching for the hardware first, and the optimizer is [still unbuilt](research/OPTIMIZER.typ:49).
   - `lib/` commits went 175, 79, 16, 1 from July to October, while `rust-ic-strands` took 90 in October alone. There are also uncommitted `lib/tests` edits.

## What I'd do, in order

1. **Build one scoreboard:** the confirmer suite and a kernel check, with time, energy and area for every substrate, plus a hand-written C baseline. Today each design is mostly compared with its predecessor.
2. **Put the next evaluator effort into compiling and native shortcuts.** The S rule is 97% of steps on that suite. On the net, [83–96% of S firings just route an argument](research/LINEAR_TREE_NETS.md:91). I haven't measured that share on `rust-eager`, and it's the first thing to check.
3. **Retest the code table and fixed unit on a mesh with distance charged,** instead of banning them.
4. **Stop tuning the lattice for speed.** The lattice is good for research, but it isn't a tool for speed. It stays useful as a physical cost model and a teaching tool, and possibly as the slow configuration layer the signal fabric note proposes.

## Where I could be wrong

This may be wrong.
- The physics argument may win at very large scale, and Tendrils' design is private.
- The 20,000× figure comes from the older kernel, so the claim layer (the current line of type-checking work) may differ.
- If the point of this work is to explore elegant computation for its own sake, items 1 and 6 matter much less. Fork, the cost law and the wiring measurements are worthwhile findings either way.

## Out-of-date docs

- **`research/OPTIMIZER.typ`:** keep, but rewrite the memoization section, since it predates `cold_equiv`.
- **`research/interaction-combinator/SPATIAL_IC.md`:** keep the theory and fix the "nothing built" header. Delete the build specs the lattice has replaced.
- **`evaluators/rust-ic-strands/README.md`:** keep, but fix the comparison with the mesh. It uses 95 bits a site, while the synthesized chip's sites [hold 219](evaluators/rust-ic-strands/hw/README.md:29).

*Automation Opportunity:* I joined these numbers by hand from five docs and one test run. The scoreboard in step 1, as a single script, would replace that.

## User · 2026-10-31 16:36

i think the reason im so attracted to local things is because physics is fundamentally local and i want to have a "bottom of the stack" simulation that is general enough to be course grained to act as faster heuristics for optimization. hardware is built on physics so it is also local, but everything is somewhat separated and works in cycles so it has different priors (defined by the specialization, the design) but still fundamentally working on local interactions. i care about the locality because if we work on the general level, it could allow us to design better circuits potentially too. thoughts on this? might lenses be useful here as ways to define course grainings?

## Claude · 2026-10-31 16:38

I'm checking how disp's own lenses and the existing coarse-graining note fit your idea, then pinning down the last quotes.

## Claude · 2026-10-31 16:40

I think this works, and it changes one thing I told you. Locality should be the rule at the bottom level, not at every level. Lenses do help, but a lens alone isn't a coarse-graining.

## One deliberate change to what I said

The code table and the fixed unit are not mistakes. They belong to a higher level, with a price worked out from the level below, the way RAM is a coarse view of many local wires. Speed at the bottom also stops being the goal, so "the lattice is slow" matters less than I made it sound. The new measure is how well each level predicts itself. [`GOALS.md`](GOALS.md:21) does ask for models of the hardware, and I underweighted that.

## Where I'd push back

- **Generality doesn't give you coarse-graining.** Some universal automata [can be coarse-grained](https://arxiv.org/pdf/nlin/0508033#page=1), but hardware's clean levels exist because people built them: [restoring signal levels](https://www.dna.caltech.edu/courses/cs191/paperscs191/VonNeumann56.pdf#page=28), clocks, margins. Those levels are made rather than found, and they hold only on some states. That's your point about priors, and I'd make it part of the formal object.
- **This lattice is local in a different way from physics.** In physics information moves through fields, but in the lattice data is matter.
  - The biggest speed gain so far, about −48%, came from the demand field, which is the most field-like part. Walkers still [move diffusively](research/COARSE_GRAINED_LATTICE.md:164).
  - A circuit is slow structure and fast signals. Pulses only carry demand today, so no circuit can appear. With data-carrying signals and slow matter, a circuit would be the region where wiring has stopped moving compared with its signals. That separation of speeds is what would make the circuit level predictable. This is my inference and it's untested.
- **The lattice isn't silicon's bottom.** It has no charge, no resistance and no device noise, so designs found there transfer only if the costs match. First check that a bottom rule reproduces known circuit facts: repeaters on long wires, signal restoration, energy per switch. Keep the framework independent of the rule, so you can swap it.
- **Coarse laws break at jams.** Wire swelling has a [sharp threshold](evaluators/rust-ic-strands/README.md:333), and the cost law has no term for it. Each law needs a stated range.

## Lenses

There are two useful forms, and they do different jobs:

| Form | Forward | Back | Use |
|---|---|---|---|
| State lens (get/put) | Fine state to coarse state | Coarse answer lifted to a fine state, then relaxed | Solving coarse then refining, as in multigrid. Lifting must choose among many fine states, so it may need to sample, which is where [Bayesian lenses](https://arxiv.org/pdf/2006.01631#page=1) fit. |
| Claim lens ([`lib/claim.disp`](lib/claim.disp:19)) | Fine witness to coarse witness | A challenge to the coarse claim becomes one for the fine claim | Each failure of the coarse claim turns into a fine-level test, close to [counterexample-guided refinement](https://web.archive.org/web/20240427163443id_/https://www.cs.cmu.edu/~emc/papers/Conference%20Papers/Counterexample-guided%20abstraction%20refinement.pdf#page=1). Soundness is the same idea as [abstract interpretation](https://www.di.ens.fr/~cousot/publications.www/CousotCousot-POPL-77-ACM-p238--252-1977.pdf#page=2). |

Composition may also connect this to the optimizer, since [gradient-based learning is already described with lenses](https://arxiv.org/pdf/2103.01931#page=1). A heuristic can also be wrong without harming correctness, because the fine run has the final say, which fits the [untrusted optimizer](research/OPTIMIZER.typ:84).

A lens only talks about states. A coarse-graining needs three more things:
1. **A step rule at the coarse level.** Running then coarsening must match coarsening then running. The repo already has this for meaning: [the lattice projects exactly onto the abstract net in state, but not in time](research/COARSE_GRAINED_LATTICE.md:155). The cost law is the exchange rate between the two clocks.
2. **The states where it holds.** In disp, this can be a claim.
3. **An error bound.** Exact for meaning, statistical for cost; the law's error is about ×1.2.

The number of fine states behind a coarse state is its entropy, so the coarse cost has to be free energy rather than energy. Your wire-swelling threshold is already this calculation. [Computational closure](https://arxiv.org/pdf/2402.09090#page=2) is a ready-made test for whether a coarse level really runs on its own.

## What it could buy for circuits

The realistic payoff is one checked chain from programs down to cells, plus a search that can work at any level. A [fixed unit](research/COARSE_GRAINED_LATTICE.md:186) then becomes a coarse node made physical. Whether this beats existing chip tools is unknown, because they already have calibrated levels. The best chance is designs those tools don't model well, such as unclocked, reversible or self-repairing ones.

## First tests

These replace "retest with distance charged" from my last list. The scoreboard stays, with closure error added as a column. None of this lands without your go-ahead.
1. **Closure:** using existing traces, measure how much the layout improves the prediction of the next rewrite's time over the net alone. This shows how much the net plus the cost law are missing.
2. **Bottom check:** test whether a data-carrying signal on frozen wires reproduces repeaters and signal restoration.
3. **One tower in disp:** lattice to net to tree, as `lens_then` chains (`lib/claim.disp`), with deliberately wrong lenses to confirm the law refutes them.

*AGENTS.md Update?*: "Locality is the rule for the bottom level, not every level. Addresses, tables and clocks are allowed above it when priced from the level below." I'd add this so future agents don't repeat my mistake.

## User · 2026-10-31 23:26

/compact

## User · 2026-10-31 23:26

> **This lattice is local in a different way from physics.** In physics information moves through a field; in the lattice, data is the matter.

On the lattice, data is data? Agents are in some sense "data on a field" aren't they? Would there be a benefit to make it more graded / less discrete? Like I feel like I want to be thinking in terms of a self-reprogrammable chip, where circuits become "stuck" parts of the field (persistent excitations? oscilating things?) and can be reconfigured by sufficient energy / signal. And it feels to me like in order to make this work, there needs to a be a persistent energy source that can be accessed by all cells. Also, can you explain what entropy is formally in the context of physical fields?

## Claude · 2026-10-31 23:28

Checking what the lattice's energy and pulses really do, and confirming a few physics sources, before I answer.

## Claude · 2026-10-31 23:31

You're right, and my sentence was wrong. A lattice state is a field in the formal sense, and in physics matter is an excitation of fields too, so agents count. The real difference is narrower. The fast excitations carry only demand, and data is on the slow ones. That's 1 strand a clock for pulses against 0.12–0.14 for walking matter. So I still think data needs to move onto the fast excitations, but for that reason, not because agents aren't "on a field".

Your chip picture looks right to me. It is close to the slow configuration layer of the signal fabric. The new part is one law for signal and structure, instead of [two separate layers](research/SIGNAL_FABRIC.md:67). Two parts need changing: energy needs a sink as well as a source, and strong signals aren't the cheapest way to rewrite.

## Graded cells

Yes, but with few levels and with gain.
- **Benefit:** bits and thresholds become results you can test instead of assumptions. Small pushes can add up, and search can use gradients, as in [continuous automata like Lenia](https://arxiv.org/pdf/1812.05433#page=5).
- **Cost:** errors build up unless each cell restores its value, so a value needs stable wells to fall back into. Rewrites must stay exact, so I'd use small integers rather than reals. The [demand field](evaluators/rust-ic-strands/README.md:450) already uses 2 bits.
- **Not the reason:** smoothness. Large scales are already graded, because averages over many cells are.

## A model with this shape

[FitzHugh–Nagumo](https://www.scholarpedia.org/article/FitzHugh-Nagumo_model) is a standard [excitable medium](https://www.scholarpedia.org/article/Excitable_media). Adding a slow structure field `g` gets close to what you describe. This sketch is mine and untested:

```text
∂t u = ∇·(g ∇u) + u(u−a)(1−u) − w     fast signal
∂t w = ε (u − γw)                      recovery
∂t g = ε₂ (write(u) − V′(g))           slow structure, V has two wells, ε₂ ≪ ε
```

Where structure is high, a pulse moves. It renews itself as it goes, and where `g` is low it dies. So a wire is a place where `g` has frozen high. Pulses in such media destroy each other when they meet, which may give a gate. I haven't checked whether that scales to real logic.

## Two kinds of stuck

| | Barrier | Driven (your oscillators) |
|---|---|---|
| Held by | An energy well of height `E` | Constant flow, as in [dissipative structures](https://www.nobelprize.org/uploads/2018/06/prigogine-lecture.pdf#page=5) |
| Power to hold | None | Constant |
| Lifetime | About `e^(E/kT)` | As long as it's powered |
| Damage | Stays until rewritten | Repairs itself |

I'd use barriers for most structure, because every driven bit is a constant bill. Keep driven states for the parts that must repair themselves.

## Reconfiguring

Read with weak signals and write with strong ones. The danger is ordinary traffic slowly flipping nearby structure.

A cheaper path is to lower the barrier, tilt it, then raise it again. Done slowly, most of the energy comes back, and the floor is about [`kT ln 2` per erased bit](https://www.cs.princeton.edu/courses/archive/fall06/cos576/papers/bennett03.pdf#page=4). So the signal needs enough strength to control the change, not enough to climb the barrier.

## The energy source

Energy is conserved, so a source alone only heats the chip. Cells use free energy, which needs a source and a sink.

Today the lattice has [a temperature and a score](evaluators/rust-ic-strands/README.md:120), and the README describes no supply. Random Metropolis moves obey detailed balance, which rules out steady cycles, so thermal moves alone can't hold an oscillation. Your instinct is right on this: persistent oscillators require a power supply. Rewrites and pulses are the lattice's only drive now, and nothing charges for them.

There are two ways to supply it:
- **Uniform feed in every cell,** like the [Gray–Scott model](https://arxiv.org/pdf/patt-sol/9304003#page=7). This is simple and still local, but it hides delivery.
- **A conserved field fed from the edge,** with waste drained the same way. This limits how much of the chip can be active, which is a real constraint on chips.

I'd make the conserved field the bottom level. The uniform feed is then its coarse version, valid while activity stays low, which gives you a coarse-graining with a stated range.

## Entropy for fields

1. **Setup.** A microstate is a whole configuration, `φ(x)` and its momentum `π(x)`. Entropy belongs to a probability `ρ` over configurations, not to one configuration:
   ```text
   S[ρ] = −k ∫ Dφ Dπ  ρ ln(ρ/μ)      μ = reference measure
   S    = −k Tr ρ̂ ln ρ̂               quantum version
   S    = −k Σ p ln p                your lattice
   ```
2. **It doesn't rise on its own.** Under exact dynamics entropy stays the same. That's Liouville's theorem, or unitarity in the quantum case.
3. **It rises relative to a coarse map.** Given `C` from fine states to coarse states `M`:
   ```text
   S(M) = k ln |C⁻¹(M)|
   F(M) = −kT ln Σ_{x ∈ C⁻¹(M)} e^(−H(x)/kT)
   ```
   `C⁻¹(M)` is the set of fine states behind `M`, so `C` is your lens's forward map. Entropy belongs to the field and the lens together, and `F` is the energy the coarse level actually feels. The second law holds only for maps that forget detail well, which is the closure question again.
4. **Equilibrium.** [Maximising `S`](https://bayes.wustl.edu/etj/articles/theory.1.pdf#page=4) with average energy fixed gives `ρ ∝ e^(−H/kT)`.
5. **Local form.** Near equilibrium a field has an entropy density `s(x,t)` and a flow:
   ```text
   ∂t s + ∇·J = σ ≥ 0
   ```
   For heat, `J = q/T` and `σ = κ|∇T|²/T²`. For a photon gas, `s = (4/3)aT³`.
6. **The catch.** A continuum has infinitely many modes. In a continuous field absolute entropy differs with the cutoff, but differences are finite. Quantum fields show this directly: [a region's entropy scales with its area](https://arxiv.org/pdf/hep-th/9303048#page=1) and diverges without a cutoff. The lattice already has a cutoff.

[Wire swelling](evaluators/rust-ic-strands/README.md:330) is this calculation in your own system. Each extra strand costs `F = tension − T·ln 5`, which at tension 1 and temperature 2 is `1 − 2·ln 5 < 0`, so wire grows.

## First test

This replaces the "bottom check" from my last list, and nothing gets built without your go-ahead. Four questions on a small grid:
1. Does a pulse travel along frozen structure?
2. Does it die off the structure?
3. Does a strong pulse rewrite the structure, without ordinary traffic doing so?
4. Does structure survive noise with the power off?

If those hold, the next question is whether colliding pulses give a usable gate. That is where I'd expect this to fail, if it does.

## User · 2026-11-02 00:52

for energy supply, what is more realistic when it comes to like implementing with silicon gates or whatever we use to implement adiabatic gates (uniform or conserved field?). Also, give me more intuition for what exactly the fine vs course-graining is in the context of an actual chip

## Claude · 2026-11-02 00:55

Neither, as I framed them, and I got one thing wrong: a flat chip isn't fed from the edge. Power comes in across its whole face, from the third dimension. So a uniform feed with a cap per area is right at the coarse level, and conserved charge is right at the fine level. Adiabatic gates need a third model, because the energy goes out and comes back.

## Energy supply

| | Ordinary gates | Adiabatic gates |
|---|---|---|
| Where it enters | [Bumps spread across the die](https://arxiv.org/pdf/2110.14197#page=22), or [the back side](https://gtcad.gatech.edu/www/papers/vlsi24.pdf#page=2) | Same wires, driven by an oscillator |
| What it looks like | Steady voltage on a resistive mesh, with local capacitors as buffers | [Energy swinging between an inductor and the chip's capacitance](https://www.eecg.utoronto.ca/~roman/professional/research/pdfs/jssc06_adiab.pdf#page=6) |
| What a cell does | Draws charge and dumps it as heat | Borrows energy on one phase and returns most of it on the next |
| Fine model | Conserved charge that spreads (a resistive mesh obeys a diffusion equation) | A shared wave with [several phases, such as four](https://ars.copernicus.org/articles/1/243/2003/ars-1-243-2003.pdf#page=2) |
| Coarse model | Uniform feed with a cap per area | Loss per cycle, per unit of capacitance |
| Heat | Drains through the face, much more slowly than charge moves | Same, but less of it |

The persistent oscillation already exists on the chip. It's the power clock, so on an adiabatic chip the supply and the clock are one signal.

What I'd simulate:
- **Every cell:** a small reservoir that refills at a capped rate, and shares charge with its neighbours.
- **Heat:** a waste field that drains the same way, but slower.
- **Adiabatic regions:** a phase `θ(x,t)` that cells borrow against. It can vary with position, so a wave of phase carries the computation along.
- **Edge feeding:** only for the inner layers of a 3D stack.

Three real problems:
- **Loss may be much higher than our model assumes.** [`research/SIGNAL_FABRIC.md:137`](research/SIGNAL_FABRIC.md:137) assumes 5% clock loss. The only recent figure I found is Vaire's [50% recovery, for the resonator alone](https://www.datacenterdynamics.com/en/news/vaire-computing-tapes-out-demo-chip-capable-of-recycling-50-of-its-energy-intensity/), and that's trade press, not a paper. By my arithmetic, 50% loss caps the saving at about 2×, against the 7× and 2.4× in that doc. I haven't rerun the sweep, so treat those two figures as optimistic for now.
- **The load depends on the data.** The chip's capacitance is part of the oscillator, and [when the data drifts from average, loss goes up](https://www.eecg.utoronto.ca/~roman/professional/research/pdfs/jssc06_adiab.pdf#page=10).
- **Inductors are big.** [Making them a chip layer](https://arxiv.org/pdf/2504.09229#page=5) would allow local oscillators, but that's still a proposal. Those oscillators would then have to stay in phase with each other. I suspect that's your field of oscillators in real form, though that's my inference.

## Fine and coarse on a chip

Take one wire with 1 fF of capacitance at 1 V. It holds about 6,000 extra electrons, and each step up forgets something:

| Level | State | What it forgets | Why that's safe | When it breaks |
|---|---|---|---|---|
| Charge | Which electrons are where | | | |
| Voltage | One number per wire | Which electrons | So many that thermal noise is about 2 mV | Very small devices |
| Bit and delay | High or low, plus a time | The exact voltage and waveform shape | Gates restore levels | Crosstalk, or noise past the margin |
| Clock cycle | Register values at each edge | Everything between edges | The clock waits long enough | Late paths, supply droop, metastability |
| Instructions | Registers and memory | Pipeline and cache contents | The architecture spec | Timing leaks like Spectre |

Space coarsens separately: transistors to cells to blocks, and power and heat to per-tile maps.

Here's the square from earlier, on one NAND gate:

```text
inputs 0.93 V, 0.05 V  --15 ps of physics-->  output 0.98 V
        | read                                      | read
        v                                           v
      1, 0             --NAND-------------->        1
```

Reading then computing gives the same answer as computing then reading, for every input inside the noise margins. Those margins are the domain I said a coarse-graining needs.

Many inputs have the same output. Inputs of 0.93 V and 0.75 V both give about the same output, so many fine states collapse into few. That's entropy leaving as heat, paid for by the supply. So a clean level costs energy.

The bill is far above the minimum, though. Charging this wire takes `½CV²`, about 170,000 times `kT ln 2`. Adiabatic gates go after that gap, because most of it comes from charging abruptly rather than from erasing information.

The clock waits for the slow path. That's how a chip makes time commute almost exactly, and it pays by giving every cycle the worst-case time. The lattice has no equivalent, which is why its state projects exactly but its time only matches statistically (the cost law's ×1.2).

## Chip tools already do this

| Your term | Chip design term |
|---|---|
| Lens | Reading a voltage as a bit |
| Coarse step rule | Boolean logic, plus delay tables |
| Price derived from below | Those tables, generated by running circuit simulation on each cell |
| Domain | Design rules and timing closure |
| Error bound | Process corners and timing margin |
| Fast heuristic | Placement that optimizes estimated wire length |
| Fine check | Circuit simulation on the critical paths |

So your framework's new part wouldn't be the levels themselves. It would be making them one checked chain, with the bottom rule swappable, including designs where today's tables don't exist. That also gives a good first target for the level ladder: get bit-level closure to appear from a graded field with a supply, then measure what margin and energy it costs.

Sources: [IR-drop and bumps](https://arxiv.org/pdf/2110.14197#page=22), [back-side power](https://gtcad.gatech.edu/www/papers/vlsi24.pdf#page=2), [resonant adiabatic chip](https://www.eecg.utoronto.ca/~roman/professional/research/pdfs/jssc06_adiab.pdf#page=6), [four-phase LC generator](https://ars.copernicus.org/articles/1/243/2003/ars-1-243-2003.pdf#page=2), [inductor layer proposal](https://arxiv.org/pdf/2504.09229#page=5), [Vaire report](https://www.datacenterdynamics.com/en/news/vaire-computing-tapes-out-demo-chip-capable-of-recycling-50-of-its-energy-intensity/).

## User · 2026-11-02 21:56

(quoting an earlier reply)

## Claude · 2026-11-02 22:02

Built the page; now testing the simulation core headlessly to tune the presets.

## Claude · 2026-11-02 22:05

The headless Chromium test passed. Next I'll fix two readability issues: alternating wire flips so bits keep their color as they travel, and swapping the error-chart dot for a reference line since it used a different run length than the sweep.

## Claude · 2026-11-02 22:09

I built an interactive simulation of coarse-graining on a chain of 32 inverters (simple gates that flip a bit). It's shown above, and also on the dev server at [a page on a private dev server] Add `#tiny`, `#clocked`, `#droop` and so on to the URL to open a preset.

**The three levels:**
- **Fine level:** a real voltage on each wire. The pull-up and pull-down currents follow a standard transistor model, and noise comes from those same currents. It's tuned to match `research/SIGNAL_FABRIC.md`: 15 ps per gate at 1 V and 1 fF.
- **Lens:** The lens reads each wire as a bit. A wire above half the supply counts as 1.
- **Coarse level:** one of two models. The first is a delay table: each stage passes the bit on after one delay `d`, and `d` is measured by running the fine model once without noise. The second is a clock: registers every k stages, with every wire between them dropped from the model.

The page scores each coarse model two ways. **"Run alone"** runs the coarse model from the input with no help. **"One step"** is the commuting check from before: read the fine state, take one coarse step, and compare that with reading after the fine step.

## What the presets show

| Preset | Electrons per wire | Run alone wrong | One step wrong | What's happening |
|---|---|---|---|---|
| Healthy (1 V, 1 fF) | 6,251 | 0.07% | 0% | The bit level holds |
| Tiny wires (0.45 V, 0.012 fF) | 34 | 5.8%, rising from 0.1% at stage 1 to about 8% at stage 32 | 0.8% | Every state still reads cleanly (10 noise widths of margin), but noise shifts each edge slightly in time, and the shifts add up along the chain |
| Same, clocked every 4 stages | 34 | 0% | 0% | Each register resets the drift |
| Too fast (bits 1.4 delays long) | 6,251 | 13%, flat from stage 1 | 0.4% | Short pulses get swallowed; this is outside the model's valid range, not drift |
| Low supply (45 mV) | ~280 | heads toward 45% | 13% | Gain is 0.9, below 1, so the chain stops restoring levels and the bits fade out |
| Weak supply (slow feed) | 6,251 | 6.5% at stage 4, 45% by stage 20 | 1.8% | The delay table was measured at full supply; the supply sags and gates slow down |
| Same, clocked | 6,251 | 0% | 0% | The clock period has enough slack |

## What it shows

- **Clean states aren't enough for a usable level.** It's the same split as the lattice. Values read back almost exactly, but timing matches only on average, so the error keeps growing. That's the tiny-wires row, and it's the same shape as the lattice's ×1.2 cost law.
- **The clock is what makes time line up, and you pay for it in waiting.** Each register waits for the slowest path every cycle.
- **A price from below only holds under the conditions it was measured in.** The weak-supply row breaks a table that was correct at full supply. A coarse level needs the claim "supply within X% of nominal" as part of its domain, which is what chip timing corners are.
- **Bits stop existing below a certain supply.** Around 50 mV the gain falls below 1, and below that the coarse level has nothing to predict.
- **Energy:** at 1 V, each stage costs 85,000 × `kT ln 2` per bit. With 34-electron wires it's about 200 ×, and the bit level still works, as long as there's a clock.

The energy sweep shows no minimum-energy supply. That's because every stage in this chain is busy (half the bits flip), so leakage never dominates. A real chip, with mostly idle gates, has its minimum around 0.2–0.3 V, as the source cited at [`research/SIGNAL_FABRIC.md:126`](research/SIGNAL_FABRIC.md:126) reports.

## Limits

- One symmetric inverter type, no wire resistance, and simple forward-step integration.
- The noise model is exact only below threshold; above it, it's an approximation.
- The delay model is allowed to miss an edge by a tenth of a delay. The 0.07% left in the healthy case comes from that tolerance at the edges, not from noise.
- Energy counts only what the supply delivers. The registers are idealised.

The natural next step is to swap the fine level for a lattice trace: the lens becomes lattice → net, the coarse level becomes the cost law, and the same two scores apply. That would test the lattice's own coarse level the way this page tests a chip's. I haven't started it.

*Uncommitted Session Files?*: `research/coarse-graining/inverter-chain.html`, `research/coarse-graining/inverter-chain.js`

*Automation Opportunity:* The chat preview can't load local or tailnet scripts, so I pasted the whole 30 KB page twice (once to check it, once to show it). A small script that writes a single-file copy of a page, with its scripts inlined, would let me pass one file and save that paste.
