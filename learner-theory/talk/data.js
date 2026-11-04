// What the talk's toys draw: timeline dots, the land cards, the corrections quiz, the prediction cards and
// the question bank.
var TalkData = (() => {
  'use strict';

  const LANES = [
    { id: 'stack', label: 'Dither docs', color: 'violet' },
    { id: 'lt', label: 'learner theory', color: 'blue' },
    { id: 'disp', label: 'disp', color: 'aqua' },
    { id: 'side', label: 'side threads', color: 'orange' },
  ];

  // dots with a `short` label are clickable and jump to their slide; the rest show a tooltip
  const EVENTS = [
    { date: '2026-06-13', lane: 'stack', title: 'stack v1: a prediction market at the root' },
    { date: '2026-06-15', lane: 'stack', title: 'v2: no single root' },
    { date: '2026-06-19', lane: 'stack', title: 'money as shares in local pools' },
    { date: '2026-07-05', lane: 'stack', short: 'learning loop', title: 'v4: organised by the learning loop', slide: 'stack' },
    { date: '2026-07-26', lane: 'stack', title: 'the node as software' },
    { date: '2026-08-04', lane: 'stack', title: 'contestability sim' },
    { date: '2026-09-24', lane: 'lt', short: 'play-dough', title: 'play-dough video, first city model', slide: 'playdough' },
    { date: '2026-09-24', lane: 'lt', title: 'what plays land?', slide: 'planner', dy: 1 },
    { date: '2026-09-25', lane: 'lt', title: 'one model, two readings' },
    { date: '2026-09-26', lane: 'lt', title: 'formal pass: prices as multipliers', slide: 'multiplier' },
    { date: '2026-10-01', lane: 'lt', short: 'learners', title: 'learners as economies', slide: 'credit' },
    { date: '2026-10-01', lane: 'lt', title: 'where it breaks', slide: 'stops', dy: 1 },
    { date: '2026-10-07', lane: 'lt', short: 'agglomeration', title: 'a downtown nobody placed', slide: 'centre' },
    { date: '2026-10-30', lane: 'lt', short: 'capital', title: 'capital and unlearning', slide: 'capital' },
    { date: '2026-06-28', lane: 'disp', title: 'optimizer design' },
    { date: '2026-08-17', lane: 'disp', title: 'nature of abstraction' },
    { date: '2026-09-16', lane: 'disp', title: 'nature of optimizers' },
    { date: '2026-09-27', lane: 'disp', title: 'claims over all trees' },
    { date: '2026-10-03', lane: 'disp', title: 'lattice runtime, no addresses' },
    { date: '2026-10-10', lane: 'disp', title: 'copying is a third of the work' },
    { date: '2026-10-13', lane: 'disp', short: 'physics', title: 'reversible, then thermal', slide: 'physics' },
    { date: '2026-10-14', lane: 'disp', short: 'self-judging', title: 'judging yourself on a budget', slide: 'agents' },
    { date: '2026-10-17', lane: 'disp', title: 'Löb and Curry over trees', slide: 'agents', dy: 1 },
    { date: '2026-10-21', lane: 'disp', title: 'footprint law' },
    { date: '2026-10-28', lane: 'disp', title: 'signal fabric' },
    { date: '2026-11-02', lane: 'disp', title: 'type theories as stacks of lenses' },
    { date: '2026-10-09', lane: 'side', title: 'valence as a price?' },
    { date: '2026-10-10', lane: 'side', short: 'higher minds', title: 'when is a group one agent?', slide: 'agents' },
    { date: '2026-10-15', lane: 'side', title: 'Marx and George' },
    { date: '2026-10-18', lane: 'side', title: 'are recessions land speculation?' },
    { date: '2026-10-19', lane: 'side', title: 'world models and doom' },
    { date: '2026-10-20', lane: 'side', title: 'power as not having to learn' },
    { date: '2026-10-29', lane: 'side', title: 'collusion and empty cores' },
    { date: '2026-11-03', lane: 'side', title: 'programming in weight space' },
  ];

  // learner-theory doc 2: land has all six
  const PROPS = ['fixed amount', 'located', 'exclusive', 'denser at rising cost', 'outside use at the margin', 'local price'];
  const LAND = [
    { name: 'Weights', fails: [0, 1], why: 'made by training, no location: capital' },
    { name: 'Units in a normal net', fails: [1, 3], why: 'interchangeable, no capacity to ration' },
    { name: 'Latent dimensions', fails: [2], why: 'many features share each one (superposition)' },
    { name: 'Chip memory hierarchy', fails: [5], why: 'a real bid-rent curve, but caches allocate it' },
    { name: 'Mixture-of-experts capacity', fails: [1], why: 'exclusive and priced, but no geography' },
    { name: 'Adapting neurons on a sheet', fails: [], why: 'all six' },
  ];

  // TRANSCRIPT.md, Corrections, plus two claims that held
  const QUIZ = [
    { claim: 'Weight decay is a land value tax.', held: false, answer: 'Out. Weights are capital, so weight decay is depreciation.' },
    { claim: 'First-price auctions for control learn like SARSA.', held: true, answer: 'Held. Fixed point predicted before training, matched within 0.1.' },
    { claim: 'The bucket brigade is TD(0), tax as the discount.', held: true, answer: 'Held. γ = bid / (bid + tax).' },
    { claim: 'A strong local pull collapses the city into one tower.', held: false, answer: 'Out. A 15–16 parcel cluster; the solver was hopping.' },
  ];

  // tap to see what would prove it wrong
  const PREDICTIONS = [
    { claim: 'Progress comes in steps', wrong: 'growth stays smooth through three more compute doublings' },
    { claim: 'Rent moves to what doesn’t rust (powered land, grid, permits)', wrong: 'chip margins keep beating the powered-land premium after supply catches up' },
    { claim: 'Leaders lock in once leaks slow', wrong: 'open models fall years behind while the leaders keep changing' },
    { claim: 'Upkeep and policing take a growing share', wrong: 'that share shrinks as agent fleets grow' },
  ];

  const QUESTIONS = [
    'Which of these threads deserves a real paper?',
    'What plays land in a transformer?',
    'Where does a coalition of subagents sit between the brigade and backprop?',
    'For a market of AI agents, which condition breaks first?',
    'Is a frontier lab a black hole or a saturated town?',
    'Is settling on an answer always paid for in erasure?',
    'When an agent hands off to a successor, what counts as its “smaller self”?',
    'What would a dividend look like for the AI industry?',
    'Does anything forget at the rate the world changes?',
    'Is power the ability to afford not to learn?',
  ];

  return { LANES, EVENTS, PROPS, LAND, QUIZ, PREDICTIONS, QUESTIONS };
})();
