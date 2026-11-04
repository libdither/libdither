# The talk

A 20-minute interactive talk on how this research developed, for a group call: eighteen slides, each with a
live model to drag or a guess to make, and questions to argue about. It covers what came before learner
theory (Dither's design docs reorganised around a learning loop, June to August 2026), the research in this
folder (24 September to 7 October), and what came after it: disp's runtime turned into physics, agents that
judge themselves on a budget, capital that has to be unlearned, and a captured-compute model with
predictions for AI (October and early November).

Published at **[dither.link/learner-theory](https://dither.link/learner-theory/)** (`website/build.sh` copies
it on every deploy). Locally, open `index.html` in a browser; no server or network needed.

```bash
xdg-open talk/index.html                 # from learner-theory/
node --test talk/talk.test.mjs           # 11 tests, about 1 s
```

Keys: `←` `→` (or swipe) to move, `O` for every slide, `N` for speaker notes with a time budget per slide,
`T` for a timer against that budget, `F` for full screen. The URL hash names the slide
(`…/learner-theory/talk/#lockin`), so people following along can jump to it. `?notes` opens with the notes on.

## Files

| File | What it holds |
|---|---|
| `index.html` | The slides, their captions and speaker notes |
| `deck.js` | Moving between slides, the city/brain reading of dotted words, polls, notes, the timer |
| `demos.js` | The live figures, drawn on canvases; each runs only while its slide is on screen |
| `models.js` | The talk's own models (below) |
| `data.js` | The timeline's events, the land test, the ladder of learners, the corrections quiz, the question bank |
| `talk.css` | The walkthrough's palette, in light and dark |
| `talk.test.mjs` | Checks the numbers the live models give, and that the content's links and counts hold |

It also loads `../explainer/engine.js` for the race of clocks, the city on a line, the wrapping plain and
the bucket brigade.

## The models

Each is an equation from the research with nothing else around it.

- **The dark room** (stack chapter 5): forecasts that defer to a displayed consensus settle where
  p = λ·σ(κ(p − ½)) + (1 − λ)·π. One equilibrium below L = λκ/4 = 1, possibly several above it. Below the
  line the one equilibrium need not be the truth (0.15 at λ = 0.5, κ = 4, π = 0.1), which the stack page
  overstates.
- **A judge asked about itself** (disp, `research/NATURE_OF_AGENTS.md`): fixed points of σ((x − r)/T) and its
  liar, with plain or damped self-simulation.
- **The water level** (explainer §3), solved exactly.
- **Three uses on shared sites** (doc 6 §17): logit choice over 24 sites with a nuisance matrix, felt from the
  loads present now. Both the cyclic matrix and its symmetric part break at ν = 2τ/(κ·x); the control
  separates and stops, the cycle keeps moving, and the Pigouvian charge (N + Nᵀ) settles it. With a nuisance
  felt through a slower memory the cyclic case breaks earlier than that (a delay destabilizes a rotation);
  the derivation assumes the memory has caught up, and so does this toy.
- **Paths or basins** (disp's substrate notes): sixteen states under a permutation or a merging map, with the
  Landauer floor on the bits merged.
- **Captured compute** (a 30 October thread, not yet written up in this folder):
  dS_i/dt = F·a_i·S_i^γ / Σ_j a_j·S_j^γ − δ·S_i + β, plus a dividend κ (a share of the rust handed back
  evenly) and spillover D. The even split breaks at γ* = (1 + βN/F)(1 + D/δ)/(1 − κ), which contains the
  thread's three lines as special cases and matches simulation within 0.3%. The floor an entrant a× better
  needs is the thread's exact fixed-point condition. For an equally good entrant at γ = 1.15 the thread quoted
  5% from a small-share approximation; in the exact dynamics the entrant's resting size rises smoothly with
  the floor (about a quarter of the incumbent's at 5%), and it draws level at 7.5%.
- **Forgetting at the churn rate**: fixed share's growth against its forgetting rate, recomputed with the
  thread's rule and settings for four churn rates (400,000 steps each); the best rate equals the churn in
  every row.

## Sources

The slides draw on this folder (`TRANSCRIPT.md`, `docs/`, `NEXT_STEPS.md`), Dither's design docs
(`research/stack/` in this repo, rendered at [dither.link/docs](https://dither.link/docs/stack/overview.html)),
the disp repository's `research/` notes, and the chat threads behind them. Quotes in blue boxes are the
human's own prompts, verbatim, with cuts marked […]. The page was drafted by Claude; like the rest of the folder, it hasn't been
reviewed by an expert in either field.
