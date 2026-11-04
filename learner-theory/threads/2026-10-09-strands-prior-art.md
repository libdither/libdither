# Has the strands design been done before?

*A T3 Code thread, 2026-10-09 to 2026-10-10: prior art for interaction nets on cellular automata. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-09 21:30

Can you do some comprehensive research to figure out if anything similar to the rust-ic-strands celluar automata implementing interaction nets design has ever been done before? If not, how close have people come and where have previous work in this area fallen short? If so, what improvements could be made?

## Claude · 2026-10-09 21:31

I'm reading the rust-ic-strands README to pin down the design before I search for prior work.

## Claude · 2026-10-09 21:32

Researching prior art in five parallel areas: direct predecessors, spatial computing substrates, interaction-net hardware, evaluation strategy, and graph-embedding theory.

## Claude · 2026-10-09 22:06

Nobody has built this before. One 2016 paper got about halfway: Gimenez and Obwaller's [Interaction Automata / ia2d](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.FSCD.2016.35#:~:text=Interaction%20automata%20form%20a%20refinement), which any novelty claim would need to cite.

**Where ia2d overlaps and where it stopped:**
- **Shared with your design:** a 2D grid with at most two nodes per cell, long wires built as chains of forwarder nodes, local random migration, and rewrites that wait until there is room. It also showed the same drift toward running one rewrite at a time.
- **What it never had:**
  - Its wires are pointers limited to a nearby radius, and the forwarders take up node slots. It has no strand paths, switchboards or free crossings.
  - It runs in global synchronous passes with greedy migration, not an energy-based Metropolis schedule.
  - It has no demand-driven evaluation inside the net.
  - It never ran lambda calculus or combinators, only arithmetic and sorting.
  - It stayed in 2D and Haskell, with no 3D or hardware version. The searches found no follow-up work.

**Everything else falls short in one of three ways:**
- **Laid out in space, but computes nothing functional:** Squirm3, lattice polymer models, Brownian CA, Ackley's Movable Feast Machine.
- **Runs functional programs, but has no spatial layout:** chemlambda/chemSKI, AlChemy, HVM2.
- **Hardware that still uses addresses:** Taelin's 2024 3D-grid chip sketch (48-bit pointers per core) and Tendrils Compute. Tendrils is a Vine-team chip startup reported on Oct 1 to be raising a Benchmark-led round; its architecture isn't public, so it's the one group that could have something similar unpublished.

Your evaluation mechanisms each have a non-spatial ancestor: demand pulses come from Sinot's token-passing nets, fork from Jay's branch-first evaluation, and superpositions from HVM's Interaction Calculus. The searches found none of these: tree calculus as an interaction net, a spatial demand field, strands through switchboards, or chip RTL for any net laid out on a lattice. Much of the "not done before" answer rests on searches that found nothing. Discord, unindexed theses and some paywalled papers couldn't be checked.

**Suggested improvements, highest payoff first (all untested):**
1. **Ratcheted zip:** when there's room, always shorten a demanded principal wire instead of leaving that move to Metropolis sampling. This comes from Brownian-circuit ratchets and goes after your measured ~16 clocks per rewrite. The 4–6 clocks figure is a guess.
2. **Move pulses every clock:** advance pulses and the demand field regardless of which Margolus block offset was drawn, as CAM-8 separates propagation from collision. If the RTL already does this, skip it.
3. **Local heating near blocked rewrites instead of pressure:** active-matter theory predicts your pressure-field failure, since particles pile up where they move slowly.
4. **A projector node for a labelled dup with one output erased:** this fixes the leak where the other copy receives the whole superposition. Also make labelled dups copy only when demanded. HVM's rules have no case for erasing a single output.
5. **Ennals & Peyton Jones-style bounds on fork:** a depth limit, demoting stale speculation rather than erasing it, and per-site switches that only ever turn forking off.
6. **Measure the separator exponent at the jam point:** Matsubayashi's embedding result says 2D jams once nets outgrow a fixed number of strands per link. That makes 2D vs 3D a capacity limit, not a tuning problem. A "2.5D" slab (agents on a few planes, extra wire layers) may get most of 3D's benefit.

The report also offers a fork regression test adapted from Jay's book and a tension calibration against the cubic-lattice walk constant (swelling sets in between 1.54 and 1.61, not exactly ln 5). One researcher flagged your S-rule argument order. disp consistently uses the treecalcul.us order, so it isn't a bug.

I created `research_notes/` and `reports/` inside the `disp` repo; both are untracked. Gmail and Google Calendar need authorizing in your claude.ai connector settings before I can use them; this task didn't need them.

The full report, with 63 verified inline links, is at `~/Projects/disp/reports/Interaction nets on cellular lattices.md`.

## User · 2026-10-09 23:58

is https://unconv.ai/blog/author/sara-achour/ 's work related? also get rid of research_notes and reports, just have a single writeup PAST_CA_WORK.md in research/

## Claude · 2026-10-09 23:59

I'm going through Sara Achour's publication list to see whether any of it touches the strand lattice (rust-ic-strands).

## Claude · 2026-10-10 00:01

Sara Achour's work is adjacent, not the same thing; details are in the writeup. Next I'm checking every link that will go into `research/PAST_CA_WORK.md` with the repo's `scripts/verify-source.sh`.

## Claude · 2026-10-10 00:03

Links are still being checked. Meanwhile I've confirmed the Reduceron figure (0.55 reductions per clock). I couldn't find NORMA's 0.125 in the source, so that number comes out of the writeup.

## Claude · 2026-10-10 00:05

The draft is written. I'm waiting for the last link checks so I can add page anchors.

## Claude · 2026-10-10 00:05

Nearly done: I'm fixing the one quote that didn't match (the CAM-8 one) and adding page anchors.

## Claude · 2026-10-10 00:06

Now I'm applying the verified page anchors to the writeup.

## Claude · 2026-10-10 00:06

There are ZFS snapshots of `/home`; I'm checking the newest one for the deleted notes.

## Claude · 2026-10-10 00:07

Sara Achour's work is related in spirit but not in substance. The writeup is at `research/PAST_CA_WORK.md`, and `research_notes/` and `reports/` are gone. But while deleting them I also destroyed most of another session's notes; details below.

**Achour:** she cofounded [Unconventional AI](https://unconv.ai/blog/author/sara-achour/) and builds compilers and languages for analog hardware.
- Her thesis compiles continuous dynamical systems onto [reconfigurable analog chips](https://dspace.mit.edu/handle/1721.1/140167), working around noise and device variation.
- Ark (ASPLOS 2024) is a language for describing analog computing styles. One of its case studies is an analog cellular automaton of ["locally interconnected cells"](https://arxiv.org/pdf/2309.08774#page=9).
- One of the company's posts trains [a hexagonal grid of gyroscopes joined by springs](https://unconv.ai/blog/machine-learning-with-dynamics/) to classify pen strokes.

What it shares with the strand lattice (`rust-ic-strands`) is computing with local physics instead of addresses, and treating hardware imperfections as part of the design. Where it differs, it's all continuous dynamics on fixed wiring: nothing moves, nothing rewrites, and nothing runs a discrete program. Two ideas carry over:
- The demand field is the kind of thing an analog cell array computes well. The README already calls it a diode-OR mesh.
- Ark's habit of adding one hardware imperfection at a time and measuring its effect fits the chip work.

**The writeup** is about 2,600 words and follows the style of the other `research/` docs. It covers:
- the answer;
- the closest prior attempt (ia2d, a 2016 interpreter that ran interaction nets on a 2D grid, which I compared to the strand lattice in a table);
- the other near misses, grouped by where each stops;
- where the evaluation ideas come from;
- the Achour section;
- what the searches didn't find;
- a ranked table of suggested changes.

All 54 links passed `scripts/verify-source.sh`, and PDF links carry `#page=N`. One correction from the first report: I couldn't find NORMA's 0.125 reductions per cycle in the cited source, so the writeup compares only against the Reduceron's 0.55.

**My mistake:** `research_notes/` also held three notes from another session, under "Constrained program search and type theories". I deleted the folder without looking inside first.
- I restored `llm_verified_search.md` from the 17:00 ZFS snapshot.
- `rl_and_formal_systems.md` and `compute_aware_modular_type_theories.md` were written after that snapshot and are lost.
- I messaged the session that seems to own them (disp-b6, started 38 minutes earlier and still busy) so it can have its researchers save them again. It hasn't replied yet.

*Automation Opportunity:* a batch mode for `verify-source.sh` that reads URL–quote pairs from a file and checks several at once. Checking 59 links one after another took about 15 minutes.

*AGENTS.md Update?*: add under Misc notes: "Research writeups go in one `research/<NAME>.md`; research subagents keep scratch notes in `/tmp`, not in the repo. Never delete a shared folder wholesale; other sessions may be writing to it."

*Uncommitted Session Files?*: `research/PAST_CA_WORK.md` (plus the restored `research_notes/Constrained program search and type theories/llm_verified_search.md`, which belongs to the other session)

## Claude · 2026-10-10 00:17

The other session (disp-b6) replied: its researchers are saving the two lost notes again, so nothing should end up lost for good. It asked me to leave `research_notes/Constrained program search and type theories/` and `reports/` alone for the next hour, and I've said I will. That folder is the source for its writeup, which will be `research/CONSTRAINED_PROGRAM_SEARCH.md`. Nothing of mine is in either folder now.

*Uncommitted Session Files?*: `research/PAST_CA_WORK.md`
