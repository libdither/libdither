// The talk's content that the page draws: the timeline, the land test, the ladder of learners, the
// corrections quiz and the question bank. Sources are the folders' docs and logs (learner-theory/,
// research/stack/ in this repo, research/ in the disp repo) and the chat threads behind them.
var TalkData = (() => {
  'use strict';

  const LANES = [
    { id: 'stack', label: 'Society as a learner', note: 'Dither’s design docs', color: 'violet' },
    { id: 'lt', label: 'Prices', note: 'learner theory', color: 'blue' },
    { id: 'disp', label: 'Programs as physics', note: 'disp', color: 'aqua' },
    { id: 'side', label: 'Side questions', note: 'chat threads', color: 'orange' },
  ];

  // major: drawn with a label on the timeline; the rest are dots with a card
  const EVENTS = [
    // ---- society as a learner (research/stack, then threads)
    { date: '2026-06-13', lane: 'stack', major: true, short: 'Stack v1', title: 'The stack, first version', body: 'Dither’s notes on markets, money and governance become one book. A prediction market is its seed: “Everything else … a variation on this same move.”', slide: 'stack' },
    { date: '2026-06-15', lane: 'stack', title: '“There is no single root”', body: 'Rewritten as a map of eight problems with identity at the root and money ⇄ truth as the one cycle. The market drops to problem 7 of 8.' },
    { date: '2026-06-19', lane: 'stack', title: 'Money that melts', body: 'Money becomes shares in local resource pools, with an exchange-rate field between them and demurrage. A later pass sums it up: “What you piled up melts. What you keep doing persists.”' },
    { date: '2026-07-05', lane: 'stack', major: true, short: 'Learning loop', title: 'Organised by the learning loop', body: 'The fourth version, three weeks after the first. Two primitives at every scale from one node to an organism: the loop (buy certainty until confident enough for the stakes) and the move (couple when the surplus beats the cost). The market updates posteriors, governance refines priors, evolution iterates hyperpriors.', slide: 'stack' },
    { date: '2026-07-26', lane: 'stack', title: 'The node as software', body: 'After four adversarial review rounds: all state in signed logs, everything else a recomputed view, no displayed consensus, and identity split into standing, a personhood share and trust.' },
    { date: '2026-08-04', lane: 'stack', title: 'Contestability', body: 'Harm is capped by the victim’s cost of exit; positional rent is a VCG premium (the cost of the best path avoiding you minus the best path through you). A simulation of hubs extracting rent, with a Georgist tax that shrinks as the rent disappears.' },
    { date: '2026-10-10', lane: 'side', major: true, short: 'Higher minds', title: 'What makes a higher mind', body: 'A chat that started from the stack’s docs: four dials for how much a collective is one agent (credit alignment, bandwidth ratio, shared priors, exit cost), proposed by Claude, and an “agent-ness field” that scores every subset of a system, with agents at its peaks.', slide: 'agents' },

    // ---- prices (learner-theory)
    { date: '2026-09-24', lane: 'lt', major: true, short: 'Play-dough', title: 'Play-dough, and a pushback', body: 'A video on height limits and sprawl: “does this video remind you at all of any particular phenomenon from machine learning?” Then the correction that set the direction: gradient descent is not a central planner, it is an error propagator, so backprop is a price system.', slide: 'playdough' },
    { date: '2026-09-24', lane: 'lt', title: 'What plays land in a network?', body: 'A six-property test rules out weights, units, latent dimensions, bits per parameter, memory hierarchies and expert capacity. Adapting neurons competing on a sheet pass all six, and 901 of them match the city model within 1–4%.', slide: 'planner', dy: 1 },
    { date: '2026-09-25', lane: 'lt', major: true, short: 'One model', title: 'One model, two readings', body: 'One page draws one equation as a city and as a neuron sheet; architectures in both fields are the same softmax with different terms switched on. A second solver of individual agents catches three wrong claims.', slide: 'two-readings' },
    { date: '2026-09-26', lane: 'lt', title: 'The formal pass', body: 'Every pairing made exact or labelled “same form only”. Taste noise and spike noise are one fact; the average flows minimize one free energy, and every price is its Lagrange multiplier. 82 references, each checked against its source.', slide: 'multiplier' },
    { date: '2026-10-01', lane: 'lt', major: true, short: 'Learners', title: 'Learners as economies', body: '“Can we make a general parametrizable model of learners that goes from full market-based to like simple linear matrices + backprop?” Credit is a price: the bucket brigade is TD(0) with its tax as the discount, Vickrey with clones is Q-learning, first price is SARSA.', slide: 'credit' },
    { date: '2026-10-01', lane: 'lt', title: 'Where the price idea stops', body: 'A market for a dense layer, three uses with cyclic nuisance, one auction price per expert. Each result predicted before it was run. Doc 7 names the common core: every price is a Lagrange multiplier.', slide: 'stops', dy: 1 },
    { date: '2026-10-07', lane: 'lt', major: true, short: 'Agglomeration', title: 'The centre is an outcome', body: '“the downtown is the input, but that is the output of other neurons.” Agglomeration, geography and technology as fields, a regime map from the kernels, the black hole’s exact condition, and an interactive explainer.', slide: 'centre' },
    { date: '2026-10-30', lane: 'lt', major: true, short: 'Capital', title: 'Capital needs unlearning', body: 'Marx, George and Gesell against disp’s reversible substrate: one ledger with two prices, on erasing and on holding. Then one stock-and-flow model for cells, cities, nets and labs, with predictions for AI.', slide: 'capital' },

    // ---- programs as physics (disp)
    { date: '2026-06-28', lane: 'disp', title: 'One optimizer design', body: 'disp’s optimizer as “verified gradient descent on a graded cost over a materialized net”: correctness a hard gate, cost graded. A side note: the objective is already a free energy.' },
    { date: '2026-08-17', lane: 'disp', major: true, short: 'Abstraction', title: 'The nature of abstraction', body: 'An abstraction is an equivalence relation plus a representative clients may swap. “You cannot cheaply generate genuinely valuable abstractions, only cheaply reuse them.”' },
    { date: '2026-09-16', lane: 'disp', major: true, short: 'Optimizers', title: 'The nature of optimizers', body: 'Search pays “exactly one over the prior it assigns to the answer. The exponent never disappears; it moves into the prior.” And: “Interpretability of the generator buys audit, not safety.”' },
    { date: '2026-09-27', lane: 'disp', title: 'Claims over all trees', body: 'A claim is a test on bounded runs under a prefix of quantifiers over all trees, and an optimization is a certified way of removing or bounding a quantifier.' },
    { date: '2026-10-03', lane: 'disp', title: 'A runtime with no addresses', body: 'Programs run on a lattice as local physics: wires are physical paths, nothing has an address, moves are thermal. A chip design matches the simulator bit for bit.' },
    { date: '2026-10-10', lane: 'disp', title: 'Copying is a third of the work', body: '31–37% of rewrites copy, mostly the program’s own code. One cost law fits 304 runs: clocks ≈ 23·depth + 0.7·work. “The copies that look unneeded in time are needed in space.”', slide: 'physics' },
    { date: '2026-10-13', lane: 'disp', major: true, short: 'Reversible', title: 'Reversible, then thermal', body: '“It feels like the end state here is likely to be something like physics, where many things are conceptually reversible, but often times not / you need energy to reverse them.” (12 Oct). The lattice gets undoable rewrites and a drive the next day, then a heat bank per site and a thermal mode (19 Oct).', slide: 'physics' },
    { date: '2026-10-17', lane: 'disp', title: 'Löb and Curry over trees', body: 'Claims become one-round games (a witness against any challenge), checkers become lenses, and Löb draws the line: search can refute a lens law but never prove one.', slide: 'claims' },
    { date: '2026-10-14', lane: 'disp', major: true, short: 'Self-judging', title: 'Judging yourself on a budget', body: '“No judge can judge itself exactly. What can it give up instead, and which give-up do the prices make cheapest?” Six give-ups, and regularizers as prices.', slide: 'agents' },
    { date: '2026-10-21', lane: 'disp', title: 'The footprint law', body: 'In an interaction net no step can be undone from the net alone: proved, and checked on all 499,584 connected right sides. With a mark naming the rule, marks ≥ steps + ½·shrinkage, and Lafont’s combinators meet the bound exactly. A search over about 10⁸ small rule systems followed.' },
    { date: '2026-10-28', lane: 'disp', title: 'A signal fabric', body: 'In a first-order model (nothing is built in hardware), the lattice costs about 2,800× the energy of standard cells, because a bit is a node, so moving a bit means moving matter. A self-testing array of cells comes out near 1.7× (an FPGA is about 14×).' },
    { date: '2026-10-31', lane: 'disp', title: '“The work drifted”', body: 'A retrospective: “no addresses” had gone from a way of keeping costs honest to a hard rule. New rule: locality only at the bottom level, higher levels priced from below.' },
    { date: '2026-11-02', lane: 'disp', title: 'Type theories as stacks of lenses', body: 'Claims can encode any theory whose proofs a program can check; checkers, typing rules and optimizations are lenses; verdicts say what they trusted.', slide: 'claims' },

    // ---- side questions (threads)
    { date: '2026-10-09', lane: 'side', title: 'Valence as a price', body: 'A speculative reading: if valence is TD error, it is price surprise. A “pain” direction steered from outside would then be a forged multiplier that the model still acts on, and its self-reports would fail the honest-reporting condition.' },
    { date: '2026-10-15', lane: 'side', title: 'Marx and George, from the sources', body: 'For Marx, capitalists are “personifications of economic categories”, and taxing rent leaves surplus value in place; for George, wages track the margin of production. The thread read both as theories of the floor.', slide: 'capital' },
    { date: '2026-10-18', lane: 'side', title: 'Are recessions land speculation?', body: 'Mostly no. In 18 rich countries since 1870, house-price booms came before 33% of recessions against 30% of ordinary expansion years, barely above chance; true land-price series do better (46% against 30–33%, borderline). The 18-year land cycle has no support as a clock. An after-the-fact model reads a land price as a TD critic, with a bubble as a loop gain of 1 or more.' },
    { date: '2026-10-20', lane: 'side', title: 'Power as not having to learn', body: 'Karl Deutsch (The Nerves of Government, 1963): power is “the ability to afford not to learn”. Later, in the captured-compute model, that asymmetry in learning rates is the grip.' },
    { date: '2026-10-19', lane: 'side', title: 'World models and doom', body: 'Physical laws are short, but the state of the world is long: who trusts whom has to be measured, not deduced. The thread found it cuts both ways: a crude takeover needs little world-modelling, and one that needs a lot would look like repeated probes, slow and visible.' },
    { date: '2026-10-23', lane: 'side', title: 'Trusting a replacement verifier', body: 'What came of MIRI’s type-theory-in-type-theory project, and the question disp inherits: can a checker trust its successor without an ever-growing outside anchor?', slide: 'claims' },
    { date: '2026-10-29', lane: 'side', title: 'Collusion and empty cores', body: 'Vitalik Buterin’s “On Collusion” (2019): many coalition games have an empty core, so no split is stable. Mechanisms that ignore identity favour whales, and ones that use it fall to fake accounts.' },
    { date: '2026-11-03', lane: 'side', title: 'A chat hub that learns from votes', body: 'Meanwhile, in practice: dither-chat puts Discord, Signal, WhatsApp and Matrix in one inbox, with notification levels learned from votes instead of hand-set rules.' },
    { date: '2026-11-03', lane: 'side', title: 'Programming in weight space', body: 'Can anything write a LoRA the way we write code? Not yet, the thread concluded: there is no round trip from an edit to text and back, and fine-tuning edits tend to land in directions the base model barely uses, which is the blind spot again.', dy: 1 },
  ];

  // learner-theory doc 2: six properties, all of which urban land has
  const PROPS = ['fixed amount', 'located: value from access', 'used exclusively', 'more intensive at rising cost', 'an outside use at the margin', 'allocated by a local price'];
  const LAND = [
    { name: 'Weights', fails: [0, 1], why: 'Capital, not land: produced by training, and with no location.' },
    { name: 'Units in an ordinary network', fails: [1, 3], why: 'Interchangeable and with no capacity limit, so nothing for a rent to ration.' },
    { name: 'Latent dimensions', fails: [2], why: 'Shared rather than exclusive: superposition puts several features in one direction.' },
    { name: 'Bits per parameter', fails: [1], why: 'A real “taller vs. more land” trade-off (precision vs. count), but no location.' },
    { name: 'Chip memory hierarchy', fails: [5], why: 'A literal bid-rent curve (near memory is fast, scarce and dear), but caching rules allocate it, not learning.' },
    { name: 'Mixture-of-experts capacity', fails: [1], why: 'Exclusive and priced by a balancing bias, but with no geography.' },
    { name: 'Adapting neurons competing on a sheet', fails: [], why: 'Meets all six. Adaptation is rent, firing rate is floor space, a firing-rate cap is a height limit; 901 of them reproduce the city model within 1–4%.' },
  ];

  // learner-theory doc 5: turn the knobs one at a time
  const LADDER = [
    { name: 'A Hayek economy', more: 'Rules bid to own the world’s state; the winner pays the previous owner and is paid by the next; rules are born rich and die broke (Baum 1999). The minimal version keeps exact books but finds the best action at only 3–5 of 6 states: its bids rise only by mutation.' },
    { name: 'Vickrey with clones = Q-learning', more: 'Fix the population and let each agent learn its valuation. Second-price auctions with two clones per action learn the optimal values; first-price auctions are SARSA (the exploring policy’s values); Vickrey without clones leaks credit to the runner-up and settles about 3 points of 8 low, at a fixed point predicted before the run.' },
    { name: 'The bucket brigade = TD(0)', more: 'Bids proportional to wealth: the bid fraction plus the tax is the step size, and bid ÷ (bid + tax) is the discount. The tax is the discount (derived here; the brigade–TD link is Sutton 1988’s).' },
    { name: 'Drop the money: a TD critic', more: 'Prices become forecasts nobody pays.' },
    { name: 'One broadcast scalar: REINFORCE', more: 'Node perturbation, three-factor rules. Unbiased, and slowest.' },
    { name: 'Open the box', more: 'Known, differentiable stages let every coordinate be priced. A fixed wrong price map is feedback alignment; prices found by local relaxation are predictive coding (backprop’s to first order); prices from an exact sweep are backprop (LeCun 1988: its signals are Lagrange multipliers).' },
    { name: 'Non-rival goods, dense allocation', more: 'An activation is read by every unit of the next layer at once, so its price is the sum of what its readers would pay: Samuelson’s condition for a public good, which is exactly backprop’s backward step.' },
    { name: 'Bias-free ReLU: prices balance as money', more: 'Every unit breaks even and the output’s value equals the value attributed to the input: Wicksteed’s product exhaustion (Gradient × Input in attribution). Biases are where rents appear.' },
  ];

  // learner-theory/TRANSCRIPT.md, "Corrections": claims made and later withdrawn or narrowed, plus two that held
  const QUIZ = [
    { claim: 'Weight decay is a land value tax, and L2 causes sprawl.', held: false, answer: 'Withdrawn. Weights are capital, so weight decay is depreciation; in latent space L2 concentrates rather than spreads. Found by thinking through what land requires.' },
    { claim: 'First-price auctions for control learn like SARSA, not like Q-learning.', held: true, answer: 'Held. SARSA’s fixed point was computed before training and matched within 0.1, as was the leaky fixed point of Vickrey without clones. (Vickrey with clones = Q-learning is Chang et al.’s 2020 result.)' },
    { claim: 'Zoning beats mixed use when two uses alternate quickly.', held: false, answer: 'Withdrawn. With individual agents it is roughly a tie; the average-flow solver’s slowly recovering prices had handed zoned uses a spurious discount. Found by the second solver.' },
    { claim: 'Tokens overflow a tight expert 27% of the time because load fluctuates.', held: false, answer: 'Withdrawn. With 64× more agents drops rose while capacity sat idle; with dropping as in Switch, overflow follows Erlang’s loss formula, about 9% at capacity 1×.' },
    { claim: 'The bucket brigade is TD(0), with its tax acting as the discount.', held: true, answer: 'Held: γ = bid ÷ (bid + tax), derived and tested (doc 6 §9). The brigade–TD link itself is Sutton 1988’s.' },
    { claim: 'A strong short-range pull collapses the city into one tower.', held: false, answer: 'Narrowed. At pull 5 it is a dense cluster of 15–16 parcels; one parcel needs s > Z/(1 − e^(−1/ℓ)) = 18 at reach 1.25. The single parcel was the solver hopping the load. Found by a fixed-point solve and the agents.' },
    { claim: 'Fading the coast is enough for path dependence: the city stays where it started.', held: false, answer: 'Withdrawn. The freed city drifts inland. Lock-in needs something local that accumulates, so the layer people build has to be worth living on in itself: technology is geography people make.' },
    { claim: 'Krugman (1991) named the “black hole” of agglomeration.', held: false, answer: 'Withdrawn. The name and the no-black-hole condition are Fujita, Krugman & Venables (1999), ch. 4. Found by reading the 1991 text.' },
  ];

  // [text, slide id, category]
  const QUESTIONS = [
    ['Can we measure a deference slope for models trained on feedback their own outputs shape? When is a stable consensus evidence of truth?', 'stack', 'Markets & credit'],
    ['If a compute cap lands on a closed world, does capability sprawl across many labs, or leave? What is AI’s outside option?', 'playdough', 'AI trajectories'],
    ['What plays land in a transformer, and in the AI economy: powered land, chips, attention, data?', 'planner', 'Markets & credit'],
    ['If the core is a textbook idea (prices are multipliers), where should the novelty be?', 'multiplier', 'Method'],
    ['Where does a coalition of subagents sit on the ladder from a Hayek market to backprop? What would let the market end learn a representation?', 'credit', 'Agency'],
    ['Which of the four conditions fails first for a market of AI agents: a shared objective, price-taking, excludable goods, or convexity?', 'stops', 'Markets & credit'],
    ['Is a frontier lab a black hole, a dense cluster, or a saturated town? What plays the saturating gain?', 'centre', 'AI trajectories'],
    ['Which correction would a domain expert have caught first, and which only a second solver could catch?', 'corrections', 'Method'],
    ['Is converging on a goal always paid for in erasure? What would a fully reversible agent be?', 'physics', 'Agency'],
    ['Is agency relative to the auditor’s budget? Does more compute dissolve agents into coalitions?', 'agents', 'Agency'],
    ['Will collectives of AI copies individuate (keys, names, private memories) or merge into one mind?', 'agents', 'AI trajectories'],
    ['“Share the checkers and the credit; keep the generators independent.” Does that describe a good research community? A good AI lab?', 'agents', 'Agency'],
    ['Is “structure in the learner’s blind spot that doesn’t rust” a good definition of entrenchment? Do patents and backdoors fit it?', 'capital', 'Markets & credit'],
    ['Is power the ability to afford not to learn?', 'capital', 'Agency'],
    ['With no spillover, lock-in depends on the floor, not on the rust. What plays the dividend for neural nets? For the AI industry?', 'lockin', 'AI trajectories'],
    ['Does any lab, learner or legal system forget at the rate the world churns?', 'lockin', 'Markets & credit'],
    ['Which input to AI rusts slowest, and how would we measure closure: how much of AI’s own upkeep AI does?', 'predictions', 'AI trajectories'],
    ['When an agent hands off to a successor, what plays “smaller”: budget, version, or capability?', 'claims', 'Agency'],
    ['Would “Proved given [laws] / Plausible / Open: circular” be a useful status vocabulary for claims about AI systems?', 'claims', 'Method'],
    ['Lenses and learners both send prices backward. What is the market’s Löbian floor, the part of a price system that cannot price itself?', 'claims', 'Agency'],
    ['Is a steered pain direction a forged price, and does that matter morally?', 'timeline', 'AI trajectories'],
    ['Is a bubble just a loop gain of 1 or more, in land markets and in RL critics alike?', 'timeline', 'Markets & credit'],
    ['Which of these threads would you prune, and which deserves a real paper?', 'discuss', 'Method'],
  ];

  return { LANES, EVENTS, PROPS, LAND, LADDER, QUIZ, QUESTIONS };
})();
