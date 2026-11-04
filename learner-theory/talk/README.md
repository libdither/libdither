# The talk

Toys for a 20-minute group-call talk on how this research developed, from Dither's design docs (June to
August 2026) through this folder (24 September to 7 October) to the follow-ups in October and November.
Fifteen slides. Each has a short title, up to three bullets of ten words or fewer, and one toy; the talking
points live in the speaker notes. `talk.test.mjs` enforces the bullet limit.

Published at **[dither.link/learner-theory](https://dither.link/learner-theory/)** (`website/build.sh` copies
it on every deploy). Locally, open `index.html` in a browser; no server or network needed.

```bash
xdg-open talk/index.html                 # from learner-theory/
node --test talk/talk.test.mjs           # 11 tests, about 1 s
```

Keys: `←` `→` or a swipe to move, `O` for every slide, `F` for full screen. `N` shows the speaker notes and `T`
a timer against each slide's budget. For presenting, open a second window with `?notes`: windows of the same
browser follow each other's slide.

## Files

| File | What it holds |
|---|---|
| `index.html` | The slides and their speaker notes |
| `deck.js` | Moving between slides, notes, the timer, keeping windows on the same slide |
| `demos.js` | The toys, drawn on canvases; each runs only while its slide is on screen |
| `models.js` | The talk's own models (below) |
| `data.js` | Timeline dots, the land cards, the quiz, the prediction cards, the questions |
| `talk.css` | The walkthrough's palette, in light and dark |
| `talk.test.mjs` | Checks the numbers the toys and notes use, the links, and the bullet limit |

It also loads `../explainer/engine.js` for the city on a line, the wrapping plain and the bucket brigade.

## The models

- **Copying the consensus** (stack chapter 5): forecasts that partly copy a shown consensus settle where
  p = λ·σ(κ(p − ½)) + (1 − λ)·π. With κ = 8 and π = 0.3 a second stable answer appears near λ = 0.75; below
  that there is one, and it still isn't π (0.19 at λ = 0.5). The stack page says the unique equilibrium is the
  truth; it isn't.
- **The water level** (explainer §3), solved exactly.
- **Three uses on shared sites** (doc 6 §17): logit choice over 24 sites with a nuisance matrix, felt from the
  loads present now. The cyclic matrix and its symmetric part both break at ν = 2τ/(κ·x); the symmetric one
  separates and stops, the cycle keeps moving, and the Pigouvian charge (N + Nᵀ) settles it. With the
  nuisance felt through a slower memory, the cyclic case breaks earlier than that (a delay destabilizes a
  rotation); the derivation assumes the memory has caught up, and so does this toy.
- **Paths or basins** (disp's substrate notes): sixteen states under a permutation or a merging map, with the
  Landauer floor on the bits merged.
- **Lock-in** (a 30 October thread, not yet written up in this folder):
  dS_i/dt = F·a_i·S_i^γ / Σ_j a_j·S_j^γ − δ·S_i + β, plus a dividend κ (a share of the tax handed back
  evenly) and spillover D. The even split breaks at γ* = (1 + βN/F)(1 + D/δ)/(1 − κ), which contains the
  thread's three lines as special cases and matches simulation within 0.3%. The floor an entrant a× better
  needs is the thread's exact fixed-point condition. For an equally good entrant at γ = 1.15 the thread quoted
  5% from a small-share approximation; in the exact dynamics the entrant's resting size rises smoothly with
  the floor (about a quarter of the incumbent's at 5%), and it draws level at 7.5%.
- **Forgetting at the churn rate**: fixed share's growth against its forgetting rate, recomputed with the
  thread's rule and settings for four churn rates (400,000 steps each). The best rate equals the churn in
  every row.

The page was drafted with Claude. Like the rest of the folder, it hasn't been reviewed by an expert in
either field.
