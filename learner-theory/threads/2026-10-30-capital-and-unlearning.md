# Capital, unlearning and reversibility

*A T3 Code thread, 2026-10-30 to 2026-10-30: the lock-in model and forgetting at the churn rate. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-30 06:46

Crazy Idea, look at Projects/disp for reference.

Marx noticed capitalism being bad. He was working from limited data at the time and thus he didn't have a good enough model to make actual predictions / propose good fixes to the system.
Analogy: Kepler with Tycho brahe's data vs Newton deriving more general theories
George identified the actual problem: capital accumulation is only a problem when it can't be *unlearned* or where capital creates singularities/sinkholes/warps the surrounding coordination mechanism to where it doesn't want to disappear when its particular configuration is no longer useful (examples here are land, or like gov restrictions on innovation (IP), other finite resource usages, etc.)
George identifies that the way to fix this is to put in place better regularizers (tax the sinkholes, add a UBI to level out learning rate / incentivize maximum diversity and participation of selection)

Question for you: Is there at all any kind of connection here between the need for unlearning dynamics / slow annealing of capital-based learning mechanisms (a.la. learning theory) and the need for reversible dynamics in disp's linear thermodynamic substrate? (hmm might not be the best way to think about this). Another perspective angle: Can we think of the nature of learning agents themselves as "things that need to establish fixpoints" and fixpoints can only be established by loosing information / creating entropy / expending energy / i.e. *not reversible*? It feels like there is something here. FIND IT

## Claude · 2026-10-30 06:46

I'm reading the disp notes on its reversible lattice (the grid-of-cells runtime that runs programs as local physics) and its agents notes, so I can tie them to the Georgist argument.

## Claude · 2026-10-30 06:47

Found that libdither already has a "learner-theory" folder (land markets ⇄ neural nets) and a demurrage money design; reading those pieces now before writing the synthesis.

## User · 2026-10-30 06:49

this might also be relevant, plz read as well [private link]

## User · 2026-10-30 06:50

ok, copied to Projects/libdither as holonomy.pdf

## Claude · 2026-10-30 06:56

Quick probe: running the disp lattice with its "forget old records" knob turned up, to see if keeping history slows the forward run (history as capital with a holding cost).

## Claude · 2026-10-30 07:05

Sources check out so far. Verifying the exact quotes and page links now.

## Claude · 2026-10-30 07:08

Checking one last source (the physics "no-pumping theorem", which turns out to mirror the essay's "same tiers, no pump" result).

## Claude · 2026-10-30 07:14

**Short version:** yes, there's a real thing here, and it's sharper than "unlearning is reversibility". Those two point in opposite directions. What joins them is one ledger with two prices: a price on *erasing* and a price on *holding*. disp's reversible lattice (the grid runtime that runs programs as local physics) exists so nothing gets erased for free. George and Gesell exist so nothing gets held for free. Learning sits between the two: it's erasure that buys a fixed point.

## 1. Fixed points are bought with erasure

Your second angle holds, with one tightening: it's *attracting* fixed points that cost.

- An attracting fixed point sends a whole basin of starting states to one state. That's many-to-one, which is Landauer's definition of losing information: a step loses it ["if the output of a device does not uniquely define the inputs"](https://sites.pitt.edu/~jdnorton/lectures/Rotman_Summer_School_2013/thermo_computing_docs/Landauer_1961.pdf#page=4). A reversible system is one-to-one, so on a finite state space every orbit is a cycle.It can have clocks, but no attractors.disp already says this in one line ([NATURE_OF_AGENTS.md:85](~/Projects/disp/research/NATURE_OF_AGENTS.md)): "With inputs, many histories reach the same tally, and forgetting which one happened costs heat."
- Durability has a heat bill: ["the far greater durability of DNA demands that a much higher per-base thermodynamic cost be paid"](https://arxiv.org/pdf/1209.1179#page=4).
- Stale memory is heat, and you can measure it. Still, Sivak, Bell and Crooks call memory that doesn't predict the future ["useless nostalgia"](https://arxiv.org/pdf/1203.3271#page=3) and prove ["the total nostalgia therefore provides a lower bound on the total average dissipation"](https://arxiv.org/pdf/1203.3271#page=4). Capital that outlives its usefulness is nostalgia in exactly this sense, and something pays heat for it.

## 2. Reversible means no arbitrage, word for word

Kolmogorov's criterion: ["a stationary Markov process is reversible if and only if its transition rates satisfy"](https://www.statslab.cam.ac.uk/~fpk1//BOOKS/book/whole.pdf#page=26) the condition that the product of forward rates around every loop equals the product of backward rates. Read each forward/backward ratio as an exchange rate and you get the holonomy essay's no-arbitrage condition.The equilibrium probabilities play the prices (log-probability is minus free energy). A loop's log round trip is what physicists call the cycle's affinity (["is also called the affinity of this cycle"](https://arxiv.org/pdf/1205.4176#page=42)), and entropy production is flow around loops times their affinity. In other words, disp's reversible substrate and the essay's coherent market are the same object.The lattice's drive ε is a fixed arbitrage per step that it pays as heat to go forward. That's Bennett's Brownian computer, where ["the drift velocity is proportional to the driving force"](https://sites.pitt.edu/~jdnorton/lectures/Rotman_Summer_School_2013/thermo_computing_docs/Bennett_1982.pdf#page=1).

The essay's noncommutative part has a physics twin too. Rahav, Horowitz and Jarzynski's no-pumping theorem says that cycling a Markov network's parameters moves net current only if ["both well depths and barrier energies must be varied"](https://arxiv.org/pdf/0808.0015#page=3). Well depths are the prices; barriers are the gates. Varying prices alone pumps nothing, which mirrors the essay's "same tiers on both schedules, no pump". Extraction needs control of a gate, and holding a site is exactly that.

## 3. Unlearning is not running backward

There are two ways back, and they cost different things:

| | undo (exact reversal) | decay (a second forgetting) |
|---|---|---|
| needs | the full history | nothing but a pull toward a prior |
| disp | records: a history 15–40× the program; going back takes 10–12× the forward clocks, mostly waiting for scattered pieces to meet again | `forget`, `erase`: a unit of heat each |
| learning | exact machine unlearning (retrain without the datum) | weight decay, resets |
| economy | restitution, re-arguing old titles | land tax, demurrage (money that slowly melts) |

George and Gesell both chose decay, which is why their fixes are easy to run: a land tax never needs to work out how anyone got the land. Gesell's book is literally ["Die natürliche Wirtschaftsordnung durch Freiland und Freigeld"](https://www.marxists.org/reference/subject/economics/keynes/general-theory/ch23.htm#vi) (free land and free money). Keynes, in the same chapter: ["I believe that the future will learn more from the spirit of Gesell than from that of Marx"](https://www.marxists.org/reference/subject/economics/keynes/general-theory/ch23.htm#vi). He also makes George's point from Gesell's side: ["the craving for the ownership of land, independently of its yield"](https://www.marxists.org/reference/subject/economics/keynes/general-theory/ch23.htm#vi) kept interest up. Land, money that doesn't melt, and patents are the assets that don't wear out, so their upkeep is paid by everyone routing around them.

I measured the commit side on the lattice (`strands-phys`, its Oct 19 build, 4 seeds per row):

| call | records | clocks | rewrites undone and redone | heat |
|---|---|---|---|---|
| `add 2 3` | all kept | 8,048 | 37% | 24,032 |
| `add 2 3` | `forget=0.01` | 7,328 | 14% | 29,638 |
| `fib 2` | all kept | 12,752 | 52% | 50,512 |
| `fib 2` | `forget=0.01` | 11,918 | 18% | 59,132 |

With every record kept, a third to half of all rewrites get undone and done again: the run keeps re-arguing its past. Forgetting locks progress in like a ratchet: about 8% faster for about 20% more heat. That's "settle into a fixed point by paying heat", as a measurement.

## 4. What makes capital unlearnable: the learner's blind spot

A flow-based learning rule can only see part of the state.It only moves what it sees.

- **The essay** ([holonomy.pdf](~/Projects/libdither/holonomy.pdf) §6): linear prices see only the commutative shadow (the part of exchange that ordinary prices can register). Traders who act only on prices cleared all of that, and the invisible gain "ended at 0.99 to 1.04 times its starting size".
- **Gradient descent** (exact in the linear case): The gradient always lies inside the span of the training inputs.So any part of the weights outside it keeps its starting value forever.Only weight decay, a charge on the stock, removes it.That part touches no training prediction, so removing it changes no training output. That's the essay's "a charge on positions changes no trade", inside a regression.
- **The self-sealing version:** when the holder controls what flows through (a chokepoint, or an agent picking its own data), it picks its own blind spot.
  - Deep reinforcement learning calls this primacy bias, ["a tendency to overfit early interactions with the environment"](https://arxiv.org/pdf/2205.07802#page=1), and cures it ["by periodically resetting a part of the agent"](https://arxiv.org/pdf/2205.07802#page=1).
  - Continual learning calls it loss of plasticity. The cure is a rule that ["reinitialize[s] a small fraction of less-used units after each example and appears to maintain plasticity indefinitely"](https://arxiv.org/pdf/2306.13812#page=1). That's close to a Harberger tax (a self-assessed tax with forced sale): idle positions go back on the market.
  - Shrink-and-perturb, ["shrinking the weights found in the previous round of optimization towards zero"](https://arxiv.org/pdf/1910.08475#page=5) and then adding noise, is demurrage plus a basic income.

So George's line, in learning terms: capital is harmless when the learning rule can see it and it rusts. It's rent when it sits in the rule's blind spot and doesn't rust. The fix has to act on the stock, because the flow-based rule is blind there by construction.

## 5. The annealing half (the basic income)

- **Demurrage caps the wells.** It limits how far anyone sits above the baseline (`w* = M/N + flow/δ`, [04-money.md](~/Projects/libdither/research/stack/04-money.md)). In annealing terms that caps the depth of every well, so getting out of a bad lock-in never becomes exponentially unlikely. This is my own derivation and it's untested.
- **The lattice's fuel already works this way.** A supply event resets a fuel slot to full with chance `supply`, whatever it held before (`ev_fuel` in [thermo.rs:463](~/Projects/disp/evaluators/rust-ic-strands/crate/src/thermo.rs)). Idle fuel drains, empty slots refill, and a site holds four quanta at most. That's demurrage, a basic income and a hoarding cap, built into the physics.
- **Handing the money back matters.** Bouchaud and Mézard find wealth piles onto a few people ["when the exchange rate is too small"](https://arxiv.org/pdf/cond-mat/0002374#page=7). They also find that a ["capital tax, if used simultaneously to income tax and not redistributed, leads to a decrease of µ"](https://arxiv.org/pdf/cond-mat/0002374#page=6), which means a heavier tail and more inequality. A tax helps only if its revenue goes back out. That's learner-theory's black hole ([6-derivations.md §22](~/Projects/libdither/learner-theory/docs/6-derivations.md)) and its expert collapse (§5), in econophysics form.
- **A guess, untested (Kibble–Zurek):** cooling through a symmetry-breaking transition at finite speed freezes in defects, and the slower you cool, the fewer there are. Zurek estimates ["the density of the vortex lines left behind by the quench"](https://arxiv.org/pdf/cond-mat/9607135#page=24). Positions that lock in faster than the network can settle (sudden enclosure, early patents, first-mover standards) may be the economy's frozen defects, and rent seeking is pinning them in place.

## What's new vs. already in the repos

Already there: weight decay as depreciation (learner-theory doc 2), a tax on wealth as a discount factor (doc 4), the demurrage attractor (stack chapter 4), the black hole condition (doc 6 §22), and "forgetting which history costs heat" (disp's agents note).

New here: Kolmogorov's criterion as the no-arbitrage condition, the no-pumping parallel, the nostalgia bound, undo vs. decay, the blind spot as unlearnable capital, fuel slots as demurrage, and the lattice numbers.

## Tests that would make it real

1. In the essay's simulation, add Harberger turnover. Prediction: schedules stop piling up breakpoints (they go from 7 to 90 without it).
2. In learner-theory's one-model page, take the city founded for its coast and add a holding charge. Prediction: the town outlives its coast for less time, and only as long as what was built there pays.
3. On the lattice, log how often a record gets used for an undo, against the record's age. If use falls off fast, a statute of limitations (forget records past a certain age) is the cheap rule for forgetting.

Shall I write this up as a doc, e.g. learner-theory/docs/8?I haven't written any files.

*Automation Opportunity:* libdither has no source checker, so I ran disp's `scripts/verify-source.sh` from here. A symlink or a line in AGENTS.md would make that the default. `strands-phys` prints nothing machine-readable, so the sweep had to parse its text output; a `--tsv` flag would make sweeps one-liners.

*AGENTS.md Update?:* under "When being asked to research…", add: "Fetch-verify every link with `../disp/scripts/verify-source.sh -q '<quote>' <url|doi|arxiv-id>`."

Sources from search: [Rahav, Horowitz & Jarzynski 2008](https://ar5iv.arxiv.org/html/0808.0015), [Chernyak & Sinitsyn 2008](https://ar5iv.arxiv.org/html/0808.0205).

## User · 2026-10-30 18:12

/compact

## User · 2026-10-30 18:12

It feels like we have some insight here on the notion / nature of optimization processes, but less on how they tend to progress and patterns of progress. Additionally, it seems like we've identified lots of similarities, but we haven't quite put it down a single story yet with all the instances as examples in different contexts / different parameterizations of the model. What is the model that explains the city development, what makes a good thermodynamic substrate design, etc. and how might we apply this model to predict how things (like perhaps superintelligent AI) might progress?

Intuition take it or leave it (feel free to ignore): it seems like systems evolve to capture "compute" (niches? entropy gradients?). It seems like they organize their environment to create an internal optimization structure (the brain, proteins of the cells, capital structures/civilization) that takes care and makes sure equal resource use go to all the accumulated structures. It seems like forgetting happens in various ways and different systems have various degrees of fidelity in how much they remember (memory as physical structure, encodings of physical structure, etc.) which induces different kinds / powerful levels of priors. There's also some confusion I have here about what the nature of entropy. Entropy seems relative to systems and it seems like complexity and energy are decoupled to a reasonable degree (?). Or at least we have a hard time modeling the complexity of cells despite them using less energy than we do. Could there exist things like brains at that small a level? Or do you need a larger apparatus of life to take advantage of the compute extractable from smaller levels? How can we think reasonably about "captured compute"

## Claude · 2026-10-30 18:25

Reading learner-theory's city model and disp's lattice docs so I can test one shared model against both. The AI predictions come after that.

## Claude · 2026-10-30 18:27

I've got the city equation and the lattice's knobs. Next I'm testing a shared model numerically and sweeping the lattice, then checking sources.

## Claude · 2026-10-30 18:29

The lattice sweeps are still running. Numpy isn't installed here, so I'm rewriting the model test in Node.

## Claude · 2026-10-30 18:34

The first entrant formula failed the test, so I replaced it with an exact fixed-point condition that matches the simulation to three digits and holds under rust. Next I'll check error rates on the lattice and the current AI numbers.

## Claude · 2026-10-30 18:36

Still checking sources: some exact wordings didn't match, so I'm searching the fetched texts for the real passages.

## Claude · 2026-10-30 18:41

I've got most of the sources. Now I'm running one more test, whether the best forgetting rate tracks how fast the world changes, while the lattice sweeps finish.

## Claude · 2026-10-30 18:43

Verified sources are in and the error-rate test came out as predicted. Now I'm building the chart.

## Claude · 2026-10-30 18:48

Nearly all the links check out. Now I'm rendering the four test results as one chart.

## Claude · 2026-10-30 18:51

Almost there: one last quick lattice sweep on speed versus heat, and then I'll write it up.

## Claude · 2026-10-30 18:59

I'm in the last stretch, finishing the reply's wording.

## Claude · 2026-10-30 19:05

**Short version:** They're all the same model. A stock of stored solutions earns a flow by predicting the gradient it lives on, and spends that flow keeping the stock from rotting. Progress comes as a staircase: each step runs until its scarcest input binds, rent pools at whatever doesn't rust, and then something with better memory or a faster clock takes over. For superintelligent AI, what you can see is a shape and a list of measurements, not dates.

## The model

```
dS_i/dt = F · a_i S_i^γ / Σ_j a_j S_j^γ  −  δ S_i  +  β
F = Φ · (Σ S)^α · e^(−μL)
```

| knob | what it sets |
|---|---|
| **reach** α | how total flow grows with total stock; the transport network sets it |
| **grip** γ | how hard stock pulls flow to itself; 1 is proportional |
| **rust** δ | how fast stock decays |
| **floor** β | what every site gets regardless |
| **fidelity** μ | errors per unit, over the L units that must stay right |
| **churn** | how fast `a_i`, each site's worth, changes; the one knob the world owns |

The story, in order:

1. **Noise forces checkpoints.** Unprotected work of length L survives with chance e^(−μL). Reversibility doesn't help. Aharonov and colleagues: ["any noisy reversible circuit must have size exponential in its depth"](https://arxiv.org/pdf/quant-ph/9611028#page=1). A fixed point cuts L down to one segment, as in [Simon's watchmaker](https://faculty.sites.iastate.edu/tesfatsi/archive/tesfatsi/ArchitectureOfComplexity.HSimon1962.pdf#page=5), which is what makes erasure worth paying for.
2. **Checkpoints are capital.** Stored work is worth the recompute it saves: Bennett's ["amount of mathematical or other work plausibly done by its originator"](https://arxiv.org/pdf/quant-ph/0210148#page=3) (as quoted by Segre). Bits that predict become growth: ["the maximum exponential rate of growth of the gambler's capital is equal to the rate of transmission of information"](https://www.princeton.edu/~wbialek/rome/refs/kelly_56.pdf#page=1) (Kelly), and fitness gain is likewise ["bounded above by the mutual information"](https://arxiv.org/pdf/q-bio/0510007#page=12).
3. **Stock pulls flow.** That gives fast progress and lock-in.
4. **Stock costs upkeep.** Once all income goes to upkeep, growth ends. That happens at `(Φ/δ)^(1/(1−α))` for α below 1. Above 1 nothing stops it but the next wall.
5. **The world moves.** Stock goes stale. Rust clears it and the floor keeps alternatives alive.
6. **At a wall,** a system either stays mature or gets replaced, by an outsider or by an inner optimizer with better memory and a faster clock.

## Same model, different settings

| system | stock ← flow | reach | grip | rust | floor | fidelity |
|---|---|---|---|---|---|---|
| bacterium | genes, enzymes ← food | [1.7–2.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC2919978/#sec4) | weak | protein turnover, mutation | mutation, gene swaps | [0.0033 errors per genome per copy](https://pmc.ncbi.nlm.nih.gov/articles/PMC52253/#abstract1) |
| animal | tissue ← food through blood | [0.76–0.79](https://pmc.ncbi.nlm.nih.gov/articles/PMC2919978/#sec4) | cancer, when policing fails | cell turnover | every capillary served | repair |
| brain | synapses ← sugar, prediction error | wire-bound | use strengthens | [sleep renormalizes](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921176/#P1) | spontaneous activity | noisy, replayed |
| city | built ground, know-how ← trade | [wealth 1.2, pipes 0.8](https://mae.engr.ucdavis.edu/dsouza/Bettencourt2007.pdf#page=1), [disputed](https://arxiv.org/pdf/1301.1674#page=1) | "worth living on" (`v`) | disuse | new arrivals, taste (`τ`) | records, law |
| market | capital, titles ← demand | about 1 | increasing returns, enclosure | wear, demurrage | basic income, entrants | exact ledgers |
| neural net | weights ← error signal | falls with scale | self-chosen data | weight decay | shrink-and-perturb | exact copies |
| disp's grid runtime | kept rewrites, records ← fuel | −0.4 to +0.4, my sweep | none: 4 fuel slots a site | undo, `erase` | `supply` | `barrier` |
| frontier AI | weights, chips, data ← power, revenue | disputed | compute and usage loop | obsolescence | open weights | exact bits; aims unknown |

## new results from the model

These are derived and tested in the toy only.

- **The floor decides whether, rust decides when.** Even shares break at `γ* = 1 + βN/F`. That's the same form as learner-theory's expert-collapse line `ρ/τ > 1 + r₀/load` ([doc 6 §5](~/Projects/libdither/learner-theory/docs/6-derivations.md)), with `γ = ρ/τ` and `r₀` acting as a floor. Rust isn't in it. Hand back a share κ of the rust and the line moves to `γ* = 1/(1−κ)`; spillover at rate D moves it to `γ* = 1 + D/δ`. Simulation matched all three within 1.5% at every rust tried, and time to overturn an incumbent scaled as 1/δ. So a holding tax with no payout doesn't move the lock-in line, and George needs the dividend half. Bouchaud and Mézard go further: an unredistributed capital tax [fattens the wealth tail](https://arxiv.org/pdf/cond-mat/0002374#page=6). My first newcomer formula failed its simulation; the exact fixed-point condition replaced it.
- **The best forgetting rate equals churn.** This is the model at grip 1 with rust handed back evenly, which is [fixed share](https://doi.org/10.1023/A:1007424614876), [provably optimal](https://jmlr2020.csail.mit.edu/papers/volume17/13-533/13-533.pdf#page=1) for tracking a shifting best. At 3% churn, forgetting earned 13× the growth of not forgetting. Human memory is the same. Anderson and Schooler: ["the environmental relationships are the same as the memory relationships"](https://web.archive.org/web/20260928200314id_/http://act-r.psy.cmu.edu/wordpress/wp-content/uploads/2012/12/37JRA_LS_PS_1991.pdf#page=1).

## The city and the substrate

**City.** The coast sets `a_i`. Built ground follows `dT/dt = α·r − δ·T + spread`, and `v` is its grip ([doc 6 §20](~/Projects/libdither/learner-theory/docs/6-derivations.md)): at `v = 0` the city drifts off as the coast fades (14% left on it), at `v = 1` it stays (42%). The new part is how big a lead protects a town from a better site. With a land tax, nobody moves. ([Doc 6 §4](~/Projects/libdither/learner-theory/docs/6-derivations.md) derives it.) So it acts on who accumulates, not on where people live.

**A good thermodynamic substrate** sets each knob on purpose. In the order they bind on the lattice (disp's grid runtime):

1. **Fidelity.** Nothing corrects a slip, so the barrier must carry the whole run: [about 43 kT](~/Projects/disp/evaluators/rust-ic-strands/README.md) for a second at 10¹² sites (README line 1641). Rollback to checkpoints would need it to carry one segment, about 9 kT for 10⁶ events. That's my arithmetic, and it assumes slips can be detected, which the lattice can't do yet. Cells buy this with [proofreading](https://pmc.ncbi.nlm.nih.gov/articles/PMC434344/#abstract1).
2. **Reach.** This is the current limit. Net rewrites per clock scale as agents^−0.4 on `add`, ^−0.2 on `fib` and ^+0.4 on `mul` (few points), far from 1. Past drive 8, clocks stop improving while heat triples (`add 2 3`: 8,049 → 7,833 clocks, 24,032 → 70,548 heat), so the wait is in getting there. In thermal mode, nearly all the fuel goes on walking (line 1607). Shorter walks are the biggest lever. The sink under every site (line 1663) was the same lesson: compute cooled through a surface is capped at its area, or at [√(area × volume)](https://arxiv.org/abs/2007.03605) if reversible, which is N^(2/3) against N^(5/6) in N sites.
3. **Floor.** `supply` 0.9 runs 6× as fast as 0.1 for under twice the heat (line 1615).
4. **Commit and rust.** `forget=0.01` gives 4–13% fewer clocks for 18–28% more heat, with no trend in size. Its real win is that records shrink. They fell from 3,004 to 40 on `add 2 3`. `erase` is the rust.
5. **Grip** is zero by design. The energy side already looks biological: 155 kT a rewrite (line 1657) against a ribosome's [3.17×10⁻¹⁹ J](https://arxiv.org/pdf/1706.05043#page=11), about 77 kT an amino acid, though those are different operations.

## Patterns of progress

1. **The exponent falls as a regime matures, because what's scarce changes.** On DeLong's reading, bacteria are [limited by genes, protists by mitochondria, animals by supply networks](https://pmc.ncbi.nlm.nih.gov/articles/PMC2919978/#gra6). That's knowledge-bound, then machine-bound, then transport-bound.
2. **Superlinear runs end at a wall, not at infinity. Von Foerster fit two millennia of population to a curve where [N goes to infinity](https://mozart.bioinfo.rpi.edu/bystrc/courses/biol4961/Doomsday.pdf#page=3) on 13 November 2026, two weeks from today. Growing cities need cycles ["at a continually accelerating rate"](https://mae.engr.ucdavis.edu/dsouza/Bettencourt2007.pdf#page=1). Hanson's [doubling times](https://gwern.net/doc/economics/automation/2000-hanson.pdf#page=9) run 230,000, 860, then 15 years.
3. **Plateaus aren't idle.** Structure builds first. The flow can't see the structure. Then the old goes. In grokking (a net memorizes, then suddenly generalizes), gradual build-up is ["followed by the later removal of memorizing components"](https://arxiv.org/pdf/2301.05217#page=1). In economies the build-up is ["often intangible and poorly measured in the national accounts"](https://www.nber.org/system/files/working_papers/w25148/w25148.pdf#page=2).
4. **Replacement comes from outside deep wells.When a star scientist dies, non-collaborators publish more. The rise is [8.6% on average](https://www.nber.org/system/files/working_papers/w21788/w21788.pdf#page=2). research ideas can win because they [suit the available hardware](https://arxiv.org/pdf/2009.06489#page=1).
5. Each new level brings better memory, a faster clock and policing. Unpoliced parts destroy ["reproductive fairness"](https://www.nature.com/articles/377520a0#Abs1-content). Each level also opens a new energy source, often the last level's exhaust: of Judson's five, ["oxygen, flesh and fire are all consequences of evolutionary events"](https://www.nature.com/articles/s41559-017-0138#Abs1-content). Better memory removes natural rust, so forgetting has to become deliberate.

## Superintelligence

In this model it's a new level: a fast software loop capped by slower physical loops, rent pooling in inputs that don't rust, and a rising share of compute spent keeping itself honest. Energy isn't the near wall. Supercomputers sit [about 7 orders of magnitude](https://arxiv.org/pdf/1706.05043#page=11) above the Landauer bound. To apply the model to anything, name the stock and flow, measure the knobs, find the nearest wall, then ask which input rusts slowest. The AI knobs below are rough.

| prediction | where it stands | wrong if |
|---|---|---|
| **A staircase, not a smooth curve.** Each loop runs until its slowest input binds: ideas, chips, power and grid, then real-world experiments | AI task length doubled every [131 days since 2023](https://metr.org/blog/2026-01-29-time-horizon-1-1/#fnref:3); compute [every 7 months](https://epoch.ai/data-insights/ai-chip-production#:~:text=doubling%20every%207%20months); research compute and labor are [substitutes in one fit, complements in another](https://arxiv.org/pdf/2507.23181#page=1) | growth stays smooth through three more compute doublings with no change in what's scarce |
| **Rent moves to what doesn't rust.** Chips go obsolete; land, grid links and permits don't | five firms hold [71% of AI compute](https://epoch.ai/data-insights/hyperscalers-control-most-compute#:~:text=collectively%20hold%20an%20estimated%2071%25); Northern Virginia land fetches [at least $6M an acre with power, about $4M without](https://www.techtarget.com/news/AI-data-center-land-buying-hits-6B-as-power-premiums-rise/856932/#:~:text=compared%20with%20at%20least) (one analyst) | chip margins keep outrunning the powered-land premium after supply catches up |
| **Lock-in arrives when leaks slow.** If know-how leaks about as fast as it goes stale, `γ* = 1 + D/δ` is about 2 | open weights sit [4 months behind, up from 3](https://epoch.ai/data-insights/open-closed-eci-gap#:~:text=lagged%20frontier%20closed%20models) | the lag grows to years while leaders keep changing |
| **Old firms show gains last.** Visible gains wait for old organizations to rust | Anthropic reports [over 80% of merged code by Claude](https://www.anthropic.com/institute/recursive-self-improvement#:~:text=authored%20by%20Claude), a [median 4x self-estimate](https://www.anthropic.com/institute/recursive-self-improvement#:~:text=around%204x) and [code review as the new bottleneck](https://www.anthropic.com/institute/recursive-self-improvement#:~:text=human%20code%20review) (self-reported) | old firms gain as fast as new ones without reorganizing |
| **Upkeep and policing take a rising share.** Reward hacking is the cancer case | not measured that I found | that share falls as agent fleets grow |
| **Aims drift unless selected or proofread.** What selection can't see drifts; [proofreading](https://pmc.ncbi.nlm.nih.gov/articles/PMC434344/#abstract1) cuts error with each independent, one-way check | untested guess | aims hold across many self-improvement generations with no checks |

The number I'd most want to watch is closure. Closure is how much of AI's own upkeep and growth AI does. It's high in code and low in chips, power and lab work, and growth is limited by ["what is essential and yet hard to improve"](https://www.nber.org/system/files/working_papers/w23928/w23928.pdf#page=2).

## Your questions

**Captured compute** is four numbers that don't merge:

- **Burn:** watts ÷ kT ln 2, the ceiling on bit commits. You pay for commits, repairs and speed; reversible steps are free in principle.
- **Yield:** how many bits predict what you live on. E. coli in a shallow gradient gets [about 0.01 bits/s](https://pmc.ncbi.nlm.nih.gov/articles/PMC8758097/#M47).
- **Reach:** how much can be joined before it goes stale.
- **Depth:** the recompute that what's stored saves you.

"Captured" adds one test: do the outputs pay the upkeep? A cell's do, and a synthetic minimal cell runs on [531 kilobases, 473 genes](https://pubmed.ncbi.nlm.nih.gov/27013737/#eng-abstract). A GPU's don't, because fabs and people pay.

**Is entropy relative?** The number is, because it depends on which variables you track; Jaynes calls it ["anthropomorphic"](https://bayes.wustl.edu/etj/articles/gibbs.paradox.pdf#page=6). The bill isn't: given what you know, maximum work is set by [free energy and the information you hold](https://arxiv.org/pdf/0710.0956#page=1). In other words, a niche is a gradient plus the key to it.Sugar is fuel only to something holding the enzymes.

**Complexity and energy** come apart because one is a stock and the other a rate. Across 3,006 species spanning 20 orders of magnitude in mass, mean resting rates [stay within 0.3–9 W/kg](https://pmc.ncbi.nlm.nih.gov/articles/PMC2572558/#abstract1). Cells are hard to model because of depth, not heat.

**Brains at cell scale?** A cell's computation is already near the floor. Translation is ["only about an order of magnitude worse than the Landauer bound"](https://arxiv.org/pdf/1706.05043#page=1). What they lack is addresses.

- Wires [stop working below 0.1 µm](https://pmc.ncbi.nlm.nih.gov/articles/PMC1864994/#s1). The tiniest flying insects, about Paramecium size, start with about 7,400 neurons, then [lose most nuclei and still fly](https://www.zin.ru/ANIMALIA/COLEOPTERA/pdf/polilov_2012_megaphragma.pdf#page=1).
- Inside a cell, signals are addressed by shape, and [wrong matches grow faster than right ones](https://arxiv.org/pdf/1506.06925#page=2). Slime mold [keeps memory in its own trail](https://pmc.ncbi.nlm.nih.gov/articles/PMC3491460/#abstract1) instead.

So the larger apparatus buys addresses, noise averaging and upkeep, not energy. My guess is AI hardware ends up the same way: slow, parallel, near-reversible bulk, wired over distance.

**Your capture intuition** is [Lotka in 1922](https://web.archive.org/web/20250711090202id_/https://www.pnas.org/doi/pdf/10.1073/pnas.8.6.147#page=1): "the advantage must go to those organisms whose energy-capturing devices" work best. My one change is that predicted gradient counts, not watts. "Equal resources to all structures" is the floor.

*Forgetting is two opposite acts. Forget the stock (decay, demurrage, mutation) and the thing goes. Forget the receipt (the lattice's `forget`, statutes of limitations, final settlement) and the thing becomes permanent. Both cost heat. Land titles and patents are commits with no rust. That's George's complaint.

## Limits

- The thresholds are exact for the toy only. Real systems need their knobs measured, and six knobs can fit many curves, so the model earns its keep only through the sharp claims above.
- Stock that copies free, like weights, doesn't pay upkeep the way land-like stock does, and spread covers only part of that.
- Eigen's error limit (`L·μ < ln σ`, the biology behind the fidelity term) [needs a special fitness shape](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/C1E39F19B1187DD9B93D8172461CFFB5/S0016672397002619a.pdf/model-dependency-of-error-thresholds-the-role-of-fitness-functions-and-contrasts-between-the-finite-and-infinite-sites-models.pdf#page=1).
- Lattice numbers come from the Oct 19 build with 3–16 seeds. I stopped the sweep before `fib 4 forget=0.01` and `sum` ran.
- Nothing landed in a repo; the scripts are in `/tmp/onemodel/`.

`learner-theory/README.md:35` says "nine settings" where doc 3 has thirteen. Fix it, don't delete it.

*Automation Opportunity:* `verify-source.sh -Q` only checks exact quotes, so finding wording across 30 sources needed a throwaway wrapper; a batch regex mode would replace it.

Sources from search: [Earley 2020](https://arxiv.org/abs/2007.03605), [Whitfill & Wu 2025](https://arxiv.org/abs/2507.23181), [METR Time Horizon 1.1](https://metr.org/blog/2026-01-29-time-horizon-1-1/), [Epoch compute](https://epoch.ai/data-insights/ai-chip-production), [Epoch concentration](https://epoch.ai/data-insights/hyperscalers-control-most-compute), [Epoch open-model lag](https://epoch.ai/data-insights/open-closed-eci-gap), [TechTarget](https://www.techtarget.com/news/AI-data-center-land-buying-hits-6B-as-power-premiums-rise/856932/), [Anthropic](https://www.anthropic.com/institute/recursive-self-improvement).
