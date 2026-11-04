# Learner theory

Research into whether land markets, neural networks and learning algorithms are one kind of system. Two
results so far:

- **Allocation:** a land market and a competitive layer of neurons are exactly the same model. Rent is a
  neuron's adaptation, a height limit is a firing-rate cap, and firms with fees are a mixture of experts with
  load balancing. All their prices are Lagrange multipliers of one free energy. The centre need not be given:
  when each arrival gains from being near the others it deals with, a downtown ⇄ a bump of activity forms by
  itself, firms and homes sort into one centre, a mixed sheet or several towns, and a chain of kinds lays
  itself out from a harbour ⇄ a sensory input in order, with the shortest wiring. Geography is a layer over
  the sites, and technology ⇄ myelin a layer the arrivals make that changes what they want: a city founded
  for its coast stays after the coast stops mattering only if what it built is worth living on.
- **Credit:** learners from a market of bidding agents down to backprop fit one parametrized model in which
  credit is a price. An auction market for control is Q-learning or SARSA depending on its price rule;
  Holland's bucket brigade is TD(0), with its tax acting as the discount; backprop's signals are shadow
  prices that, in bias-free ReLU networks, balance exactly as money.

Both are one textbook idea, prices as Lagrange multipliers ([doc 7](docs/7-the-common-core.md)), and the
later experiments mark where it stops: a market of units learns dense features only with prices that are per
example, signed and honestly reported; one auction price per expert rations capacity better than a balancing
bias but assigns credit worse; and three uses that each mind the next never settle.

It started from a video about height limits and urban sprawl, and grew one question at a time.
[`TRANSCRIPT.md`](TRANSCRIPT.md) tells that story, and [the talk](talk/) is a deck of memes, pictures and links for telling it in
about 20 minutes, with what came before and after it (November 2026).

The talk, the timeline, the explainer and the model pages are published at
[dither.link/learner-theory](https://dither.link/learner-theory/).

## Reading order

0. [The explainer](explainer/index.html): an interactive page that walks through the ideas with small live
   models you can drag, in either reading. Open it in a browser. Then [the visual walkthrough](WALKTHROUGH.md):
   what each full model looks like, with screenshots of the pages and figures drawn from the engines.
1. [Do height limits cause sprawl?](docs/1-height-limits-and-sprawl.md): the city model the rest builds on.
2. [What plays the role of land in a learning system?](docs/2-what-plays-land-in-a-network.md): the search
   for land inside a network, plus sharing (superposition as mixed use) and individuation (hotels vs homes).
3. [One model, two readings](docs/3-one-model-two-readings.md): the shared model, its thirteen settings, and
   why each pairing is exact.
4. [Taxes](docs/4-taxes.md): which taxes have network counterparts, and why income and wealth taxes need
   agents with budgets.
5. [Learners as economies](docs/5-learners-as-economies.md): credit as a price, ten dimensions, and the path
   from a Hayek economy to backprop.
6. [Derivations](docs/6-derivations.md): short proofs of every identity the docs use.
7. [The common core](docs/7-the-common-core.md): every price above is a Lagrange multiplier; the prior work
   from networking, which results are textbook and which are new, and where the idea stops.
8. [`NEXT_STEPS.md`](NEXT_STEPS.md): open gaps, and the experiment that would close each.

[`docs/references.md`](docs/references.md) points to all the sources.

## Status

| Experiment | What it is | Maturity | Tests |
|---|---|---|---|
| [`playdough-city`](experiments/playdough-city/) | Interactive 3D page scoring the video's claims with a standard urban-economics model | Complete | 24 pass |
| [`neural-city`](experiments/neural-city/) | Scripts showing a competitive network reproduces the city's equilibrium within 1–4% | Superseded by `one-model`; one result disputed (see NEXT_STEPS) | Scripts print their checks |
| [`one-model`](experiments/one-model/) | One model drawn as an economy and as a neural network, thirteen settings, two solvers, a formal section, taxes, agglomeration, geography and technology, a predicted regime map with its black-hole line and onset time, 120 checked references | Mature prototype | 43 pass |
| [`learners`](experiments/learners/) | Engine for learners as staged production economies, tested identities, a comparison of all settings, a market for a dense layer, one price for a mixture of experts | First pass: separate engines, no interactive page | 21 pass |
| [`explainer`](explainer/) | An interactive walk through the ideas: seven sections, each a small live model (a race, a city on a line, the water level, a wrapping plain with its map, the brigade), in either reading | Complete | 5 pass |
| [`talk`](talk/) | An 18-slide deck for a 20-minute talk on how this research developed, with what came before it (Dither's learning-loop docs) and after it (disp's physical runtime, a lock-in model, forgetting at the churn rate): memes, pictures from their sources, and screenshots linking into the repo | Complete | 3 pass |
| [`timeline`](timeline/) | Every doc, page and research conversation from February to November 2026 on one zoomable WebGL timeline, coloured by kind | Complete | 3 pass |
| [`threads`](threads/) | 30 research conversations from T3 Code (7 Oct on), exported as markdown with the Japanese reading aid put back into English | Complete | |

## Running it

Everything is plain JavaScript with no dependencies. Run commands from this folder (`learner-theory/`), with
Node 20 or later.

```bash
# play-dough city: the page loads three.js from a CDN, so it needs a network connection
node experiments/playdough-city/serve.mjs                 # then open http://localhost:5180/
node --test experiments/playdough-city/model.test.mjs     # 24 tests, about 1 s

# one model, two readings: open the file directly in a browser, no server needed
xdg-open experiments/one-model/index.html                 # or open it from a file manager
node --test experiments/one-model/model.test.mjs          # 43 tests, about 5 min

# the explainer: open the file directly in a browser, no server needed
xdg-open explainer/index.html
node --test explainer/explainer.test.mjs                  # 5 tests, about 10 s

# the talk: open the file directly in a browser, no server needed
xdg-open talk/index.html
node --test talk/talk.test.mjs                            # 3 tests, under 1 s

# learners
node --test experiments/learners/learners.test.mjs        # 21 tests, about 6 s
node experiments/learners/ladder.mjs                      # every setting on shared tasks, about 55 s

# neural city: each script prints its own comparison with theory
TAU=0.1 node experiments/neural-city/rents-and-lids.mjs   # about 45 s
```

Each experiment's README has its full details and run options.

## Folder map

| Path | Contents |
|---|---|
| `TRANSCRIPT.md` | The research log: each phase's prompt, what was built, what came out, and every correction |
| `transcript/conversation.md` | The prompts and the assistant's answers, word for word |
| `NEXT_STEPS.md` | Open gaps and how to close them |
| `explainer/` | The interactive explainer: a page, its small models, and their tests |
| `talk/` | The talk: slides, their pictures, and the scripts that made the memes, plots, equations and screenshots |
| `timeline/` | The timeline page, its generated dots, and the scripts that gather them and export the conversations |
| `threads/` | The exported conversations |
| `WALKTHROUGH.md`, `walkthrough/` | The visual walkthrough, its images, and the scripts that make them |
| `docs/` | Standalone explanations, readable without the code |
| `experiments/` | The four experiments, each with its own README |

## How this was made

The research was done in a chat with Claude (an AI model) between 24 September and 1 October 2026, inside
a checkout of CivicMapper (a land-value mapping app by the Center for Land Economics), and moved here
afterwards; later sessions in this repository added the follow-up experiments, the walkthrough and the
agglomeration settings (2–7 October). Every claim on the pages has a test, and every reference was checked against its source, but
the work hasn't been reviewed by a human expert in either field.
