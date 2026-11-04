# The talk

Slides for a 20-minute group-call talk on how this research developed, from Dither's design docs (June to
August 2026) through this folder (24 September to 7 October) to the follow-ups in October and November.
It's done in the style of [Sheafification of G](https://www.youtube.com/channel/UC6_J0wZdqcoRVs0Mck922SQ):
black slides, LaTeX type, memes, and pictures taken from where they came from. Each picture links to its
source, and each screenshot links to the page in this repo or in disp. Nothing moves. The talking points are
in the speaker notes.

Published at **[dither.link/learner-theory](https://dither.link/learner-theory/)** (`website/build.sh` copies
it on every deploy, without `make/`). Locally, open `index.html` in a browser.

Keys: `←` `→`, a click or a swipe to move (a click on the left third goes back), `N` for the notes, `F` for
full screen. For presenting, open a second window with `?notes`: windows of the same browser follow each
other's slide.

## Files

| File | What it holds |
|---|---|
| `index.html` | The 18 slides and their notes; every slide is a 1600×900 canvas with things placed on it |
| `deck.js`, `talk.css` | Moving between slides, scaling them to the window, the notes |
| `fonts/` | Latin Modern (GUST Font License), the LaTeX look |
| `img/` | `meme-*` memes, `src-*` pictures and paper pages, `shot-*` screenshots, `plot-*` plots, `math-*` equations |
| `make/` | The scripts that made `img/` (below) |

```bash
uv run --with pillow python make/memes.py                 # imgflip templates + our captions (needs Anton.ttf)
uv run --with matplotlib --with numpy python make/plots.py
python make/equations.py                                  # LaTeX → SVG (latex, dvisvgm)
node make/shots.mjs                                       # screenshots of the live pages (Chromium, network)
node make/forget.mjs                                       # recomputes plots.py's forgetting table
```

The paper pages and photos were fetched by hand: each `src-*` image's slide links to the page it came from
(Wikimedia Commons file pages, DOIs, arXiv, the authors' PDFs, Open Library).

## Where the numbers come from

Most slides point at a doc that already has its numbers. Three slides cover a 30 October chat that isn't
written up anywhere else yet, so their models are here.

### Copying the consensus

The stack's chapter 5 (`research/stack/05-immune.md`) has forecasts that partly copy a shown consensus,
through "some response curve g". The deck picks a logistic one: forecasts settle where
p = λ·σ(κ(p − ½)) + (1 − λ)·π, with κ and π chosen here. With κ = 8 and π = 0.3 a second stable answer appears near λ = 0.75;
below that there is one, and it isn't π (0.22 at λ = 0.4, 0.19 at λ = 0.5). `make/plots.py` draws it.

### Lock-in

A stock S_i earns its share of a flow F by its worth a_i and its grip γ, rusts at δ, and gets a floor β:

dS_i/dt = F·a_i·S_i^γ / Σ_j a_j·S_j^γ − δ·S_i + β

plus, optionally, a dividend κ (a share of the rust handed back evenly) and spillover D toward the mean. The
even split of N sites breaks at γ* = (1 + βN/F)(1 + D/δ)/(1 − κ). With neither dividend nor spillover that
is 1 + βN/F; with no separate floor and only the dividend, 1/(1 − κ); with no floor and only spillover,
1 + D/δ. Those are the thread's three lines, which it checked against simulation. Rust appears only next to spillover, so without spillover a holding tax
sets how fast the split breaks, not whether it does. These thresholds are exact for this toy only.

An entrant a× better than a settled incumbent rests where x = S₂/S₁ solves x = (y + p(1 + y))/(1 + p(1 + y)),
y = a·x^γ, with p = β/F. For an equal entrant at γ = 1.15 the entrant's resting size rises with the floor
(0.23 of the incumbent's at 5%) and it draws level from 7.5%. The thread quoted 5% from a small-share
approximation. `make/plots.py` computes the curve.

### Forgetting at the churn rate

Fixed share (Herbster & Warmuth 1998) is the model above at grip 1 with the rust handed back evenly, bet
as Kelly would: w_i ← (1 − f)·w_i·r_i/Z + f/N. Ten assets; one is hot (×1.2 a step, the others ×0.9, each
times e^{0.3u}) and the hot one changes with probability `churn` a step. Over 400,000 steps the best
forgetting rate f equals the churn in each of four rows. `make/forget.mjs` recomputes the table with the
thread's rule, settings and generator.

### Predictions

The four predictions and what would prove each wrong are from the same chat. So is the evidence in the notes
(METR's horizon doubling time, compute growth, hyperscaler share, powered land prices in northern Virginia);
none of it has been checked for this page.

The deck was drafted with Claude. Like the rest of the folder, it hasn't been reviewed by an expert in
either field.
