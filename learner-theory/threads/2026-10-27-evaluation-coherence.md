# Is disp's evaluation coherent?

*A T3 Code thread, 2026-10-27 to 2026-11-03: a review of five evaluation goals. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-27 02:33

How coherent is the G1-5 evaluation? Do a round of review based on your critiques.

## Claude · 2026-10-27 02:34

Reading the scoring files now (`_AXES.md`, `_SCORES.md`, the score script). Next I'll check the disp entries against the repo.

## Claude · 2026-10-27 02:35

Checking a few specific claims (Lean's `@[csimp]`, Hoon's in-language checker) before editing scores.

## Claude · 2026-10-27 02:36

Scores recomputed. Now updating the prose notes that the script doesn't touch, so they match the new clause values.

## Claude · 2026-10-27 02:37

The structure holds up.Five axes, weighted clauses and the sync script are a good setup.The weak spot was applying the rules. About fifteen cells broke the rubric's own wording, and disp's row was still being graded on the kernel that was retired in August.

**What was wrong, and what I changed** (in `_SCORES.md`; `--write` pushed the numbers out, and I fixed the prose notes by hand):

| Cell | Problem | Now |
|---|---|---|
| disp G3 | The two-op core (`bind_hyp`, `hyp_reduce`) and the licensed `.opt.disp` overlay both live in `archive/live-kernel/`. `lib/kernel/` has no `.opt.disp` | (d) ½ → 0, so 80 → 68 and ✅ → ◐. The note now cites `lib/kernel/`'s provenance minting |
| disp G2(d) | "witness slices" pointed at the same archived slice | ½(propositional): the live `Eq` compares canonical forms. Still 55 |
| Verus, Velvet G5(a) | Got 1, but the proposer is an external LLM, which the rubric scores at ½ (Bend, Vow, Dafny and Lean already get ½) | Verus 80 → 60, Velvet 60 → 40 |
| NanoLang G5(b) | ½ for being scored inside a loop that doesn't exist | 20 → 0 |
| fiat-crypto G4(c) | 0, though the rubric gives ½ for "a report outside the model", which is what on-CPU measurement is | 70 → 85 |
| Nock G4(b) | ½(modelled VM), yet the spec models Nock itself, not the machine, and disp gets 0 for the same thing | 50 → 35 |
| Nock G1(c) | ½(unused vases) isn't a rubric route. `mint`/`nest` are ordinary gates you can call | 83 → 100 |
| Nock, Stellogen G3(c) | ½ for a conformance suite or paper theorems, but there is no evidence to re-check | 50 → 42, 50 → 40 |
| Lean G3(d) | 0, but `@[csimp]` installs a faster definition only on a kernel-checked equality proof, which is exactly a licensed fast path | 60 → 85† |
| Agda, Idris G3(d) | — or 0, yet `COMPILE` pragmas and `%transform` swap in definitions unchecked, the same thing as Nock's jets | 20 → 28, 15 → 28 (†) |
| G1 (a)/(b) | No ½ condition was written down, so every ½ route was improvised | Added ½ conditions to both `_AXES.md` and `_SCORES.md` |
| `_SCORES.md` header | Said "mean"; it's a weighted mean | Fixed, and re-dated |

I also rewrote the G3 bullet in `AWESOME-LANGS.md` (CryptOpt is no longer "the only" licensed rewrite) and `_AXES.md`'s "trust story largely built" line.

**Still open: these are judgement calls, so I left them for you**
1. **G3(d) "—" against 0.** "No native path to install" is fuzzy. Velvet (Lean extraction) keeps — at 80; if it scored 0 it would be 60. The — makes G3 hard to compare across projects. I'd use — only when nothing runs at all (Narya, Andromeda).
2. **"Unverified compiler passes" count as ½ in G3(d).** Read literally, that gives ½ to every LLVM or rustc language (Verus, Soma, ATS, Vow, the Rust cluster). Only Mojo gets it. I'd drop that phrase and keep G3(d) about replacing a *definition* (jets, `csimp`, pragmas).
3. **Nock G4(a) ½(jetted interpreter) against disp 0.** The ½ route reads 'compiled but not systems-class'. An interpreter isn't compiled. disp and Nock should get the same score. It depends on whether jets count.
4. **disp G3(a) = 1.** The live trusted core is about 1,850 lines of disp kernel plus `src/core/tree.ts` (995 lines). Dedukti (4.4k) and Andromeda (4.2k) get ½ and MM0 (~2k) gets 1, so it's a borderline call. Actually, which part of lib/kernel/ is trusted hasn't been written down yet.
5. **Self-grading.** disp scores 100 on G1 because G1 *is* disp's design written out as clauses. That's fine as long as the page says so. The `AWESOME-LANGS.md` pitch, "disp's optimizer can be aimed at itself, and no one else's can", credits a design the rubric says gets no credit (disp G5 = 0).

The four ? cells are still open. Also, 11 cells now rest on general knowledge (†) rather than the write-ups.

**Stale docs:** `FOUNDATIONS.md` §4 labels itself 'retired kernel'. But `_AXES.md` cited it as the source of the two-op kernel; I repointed that. Nothing needs deleting.

*Uncommitted Session Files?*: `research/awesome-langs/{_SCORES,_AXES,AWESOME-LANGS,lean4,nock-hoon,verus,velvet-loom-wybecoder,nanolang,fiat-crypto-cryptopt-jasmin,agda-cubical,idris2-qtt,stellogen}.md` (`website/src/lib/disp/examples.ts` and `examples/lenses.disp` were already modified and aren't mine)

*Automation Opportunity:* the script rewrites scores and clause cells but not each write-up's prose Note column, so a changed clause leaves the note stale (I hand-edited 11). It could flag rows whose clause values changed so the notes get re-read.

## User · 2026-10-28 03:19

I feel like the bullet points are kinda biased, i.e. I *think* substrates and some of the other stuff are needed for disp's goals, but are they actually? commit changes you made

## Claude · 2026-10-28 03:21

Committed as `d9b0272`.

On the bias: you're right, and it's built into the structure, not just the bullets. _AXES.md lists GOALS.md and FOUNDATIONS.md as its sources.But those two docs aren't the same thing. `GOALS.md` says what disp must *achieve*; `FOUNDATIONS.md` says how disp chose to *build* it. About half the clauses are the second doc's design. So those clauses grade "is this built like disp", and disp wins automatically.

Here is each clause checked against what `GOALS.md` literally asks for:

| Clause | Does GOALS need it? |
|---|---|
| G1(a) programs can inspect programs | **Yes.** "Programs are data, to define type checkers in the language itself" |
| G1(b) no quotation layer | **No.** A quoted form (Lean's `Expr`) is still programs-as-data; lean4lean is a Lean checker for Lean written in Lean. This clause is tree calculus written in the form of a requirement. |
| G1(c) checker is a callable function | **Yes.** "Turn the type checker into a function that returns 1 or 0" |
| G2(a, b) dependent types and proofs | **Yes**, word for word |
| G2(c) cost in types | **No.** GOALS puts cost in the *scoring function* (checker × measured performance), not in types. Tracking cost in types is disp's plan |
| G2(d) equality theory (weight 30) | **Mostly no.** The spec is a type, so the optimizer only needs a program that *passes* it, not one proven equal to an old program. Equality matters later, for rewriting itself and for specs written as "behaves like f". FOUNDATIONS Part V makes it the central problem; GOALS doesn't |
| G3 small re-checked core | **Not stated, but needed for a real reason.** An optimizer that maximizes a checker's 1/0 will find and exploit the checker's bugs, so a small re-checked core stops the search from gaming its own score. This is the best-justified axis, but `_AXES.md` justifies it by the LCF tradition (a tiny trusted kernel) instead |
| G3(d) licensed fast paths | **Stricter than GOALS.** GOALS accepts "axiomatic assertions of equivalence" for the external language; the rubric gives those ½ |
| G4(a) the language runs at C speed | **Aimed at the wrong thing.** GOALS wants the *programs it finds* to be fast, by handing work to a faster external language. The host can be slow. |
| G4(b) model of the target | **Yes**, but GOALS counts "axioms **or** a model" as equally good; the rubric gives axioms ½ |
| G4(c) *deterministic* cost | **No.** GOALS asks for time and memory to come back from the outsourced run, which means measured cost. research/OPTIMIZER.typ says measured cost is fine for ranking. (Correctness is checked symbolically.) Deterministic step counts are disp's choice |
| G5(a, b) search scored by checker × cost | **Yes** |
| G5(c) self-application | Partly. GOALS asks for self-play first. (The optimizer writes its own score functions and then solves them.) Aiming the optimizer at its own code comes later, in the bootstrap phase. Self-play isn't graded anywhere |

Two things GOALS asks for have no clause at all:
1. **Handing work to a faster external language**: run calculus-encoded data there and get back the outputs plus time and memory. This is the second bullet of GOALS. disp hasn't built it; `OPTIMIZER.typ` designs it as "the single impure driver".
2. **Self-play**, as above.

What changes if the rubric follows GOALS:
- disp's G1 drops (it can't hand work to an external language yet), and its 100 stops being automatic. Lean, F* and Agda go up, since a quoted form plus a checker written in the language meets the goal.
- disp loses its G4(c) lead, and HVM4 and Telomare lose the same edge.
- Most of the headline claim "nobody but disp has G1 + G5" goes away. What's left is that disp's optimizer works on code in its own language, with no quotation step. That's a bet on which route is *easier*, not a goal. It belongs in a "why disp's approach" section, not in the scores.

**What I'd suggest** (not done; it changes all 160 cells, so it needs your go-ahead):
- Grade only against `GOALS.md`. Turn the FOUNDATIONS choices (no quotation, cost in types, deterministic cost, a tiny trusted kernel) into how-tags or a separate, unscored "approach" column. The page would still show who builds things disp's way.
- Add clauses for handing work to an external language and for self-play.
- Rewrite G3's reason as "the search will game a buggy checker".
- Lower the weight on G2(d) equality, or move it into G5 as "can swap in an equivalent program".

One honest caveat. But the verdict on the substrate bet isn't in yet.Without a quotation layer, there's no trusted eval gap between the code the optimizer reads and the code that runs. That matters when the optimizer works on its own code. But it's an argument to make in prose and test, not something to assume when grading.

*Automation Opportunity:* once the new clauses are settled, redoing the grades is mechanical. One agent per write-up would re-grade it against the new clauses, using the existing write-up as evidence, and `awesome-scores.py --write` would merge the results. That's about 30 small agent runs.

*AGENTS.md Update?*: maybe one line under Repo Guidance: "Comparison rubrics grade against `GOALS.md` outcomes; disp's own design choices from `FOUNDATIONS.md` are tags, not scored clauses."

## User · 2026-10-31 23:16

lets do the suggestions  and commit

## Claude · 2026-10-31 23:16

Starting on the rubric redo. First I'm checking what parses these tables and which FFI facts the write-ups already record.

## Claude · 2026-10-31 23:18

Scores are regraded. Now rewriting the rubric text and the headline claims to match, then pushing the numbers out.

## Claude · 2026-10-31 23:20

Committed as `569642897e5d`. The rubric is now the clauses GOALS.md asks for. disp's own design choices no longer earn points.

**I got one prediction wrong:** I said disp's G1 would fall. It stays at 100, because I put the handoff clause in G4 rather than G1. It just stops being unique: Lean, Rocq (via fiat-crypto), Velvet, Nock and Stellogen also score 100.

| Axis | disp before → after | What changed in the rubric |
|---|---|---|
| G1 Substrate | 100 → 100 | Quotation now counts as programs-as-data. "No quotation layer" is replaced by "the checker is written in the language" |
| G2 Specification | 55 → 72 | Cost in types is gone, and equality drops from weight 30 to 20 |
| G3 Trust | 68 → 90 | The fast-path clause is gone. The reason for this axis is now "a search will exploit a buggy checker", not the LCF (tiny trusted kernel) tradition |
| G4 Execution | 30 → 15 | Fast programs by any route count, and axioms count the same as a model. Deterministic cost is replaced by the handoff primitive (run work in a faster external language, get outputs plus time and memory back) |
| G5 Search | 0 → 0 | Self-play is a new clause |

- **Dropped clauses:** they now sit in an unscored approach table at the end of `_SCORES.md`.
- **Headline:** "nobody occupies disp's square" is gone. It now says nobody has the whole loop, and fiat-crypto + CryptOpt comes closest. No project has the handoff primitive or a search that writes its own score functions.

**How far to trust the new scores:**
- **I did this myself, not with the 30 agents I suggested.** The new cells come from the write-ups plus what I already know. 22 axis scores include a value from general knowledge (†), such as FFI support or MetaCoq, and I didn't check those against sources. Self-play credit for Thermite and the indie cluster is my quick judgement.
- **8 axis scores are provisional (`?`):** four are new, because the write-ups don't say whether Bend, Soma, Vow or Salt can call out to another language.
- **disp's G3 of 90 is the shakiest number.** It went up partly because a clause disp was failing got removed, and it still gives full credit for a small core when nobody has written down which parts of `lib/kernel/` are trusted. It needs that written down.
- **Some prose is now stale.** The script only updates scores and clause cells. For example, Lean's note still says "not native intensionality" next to a 100. That's true but no longer relevant, and I only rewrote disp's notes.
- **Website:** the page's data loader parses the new tables, but I didn't open the page itself.

**Other sessions' edits:** `hvm4.md`, `logoslang.md`, `soma.md` and `telomare.md` had another session's uncommitted edits, so I committed only the score rows from those files and left their edits uncommitted. Those edits say the 4,000–67,000× slowdown figure has no benchmark in the repo, so I also removed that figure from disp's G4 note.

*Automation Opportunity:* the script could flag `†` and `?` cells as a to-check list, and one source-checking agent per project could then clear them. That would also be a good moment to refresh the stale notes.

*AGENTS.md Update?*: I'd drop my earlier suggested line. The rule now lives in `_AXES.md`'s opening paragraph, so it doesn't need to be in `AGENTS.md`.

## User · 2026-10-31 23:28

commit the other sessions stuff and also fix the disp G3 to be in line with the actively transitioning claim-kernel (as well as other disp scores to be in line with the theoretical limit of the claim kernel as you can currently see it, give it your best guess, we can always change it later as claim kernel develops further)

## Claude · 2026-10-31 23:30

Both are committed: the other session's edits to the four write-ups (`hvm4.md`, `logoslang.md`, `soma.md`, `telomare.md`) as `2e33fa3d33ed`, and the disp rescoring as `4dfda9d81ff5`. disp's row is still a best guess.

| Axis | Limit | Today | What sets the limit |
|---|---|---|---|
| G1 Substrate | 100 | 100 | Nothing: the checkers are already disp programs you can call |
| G2 Specification | 100 | ~72 | A dependent type, a proof (a lens, which carries witnesses forward and challenges back) and equality at a type are all claims. A true claim with no computable witness stays open forever, but the rubric doesn't penalize that |
| G3 Trust | 100 | ~50 | Trust stops at five hand-proved rules over a small machine. Today `lib/kernel/` is still the checker in use, the rules sit in a 919-line test file, and "Proved" is a bare string |
| G4 Execution | 65 | 15 | A hardware model is just another program, so claims can reach the machine. But a pure claim can't hand work to a faster language, so nothing it certifies runs fast by itself |
| G5 Search | 85 | ~42 | `cegis` (counterexample-guided search) already searches candidates, and cost bounds are claims too. Nothing writes new claims yet, and Löb's theorem means a new version's soundness can't be proved from inside |

**A mistake of mine:** last round I said disp had "no search" and left G5 at 0. `cegis` was already in `lib/claim.disp`, so that was wrong. The notes now say so.

**Things to check:**
- **disp is now graded differently from everyone else.** disp shows its limit, and every other project shows what ships. I wrote that into `_AXES.md`, `_SCORES.md` and `AWESOME-LANGS.md`, and each note gives today's level. The "Today" numbers are my own estimates and aren't recorded as clause values.
- **Bold now means less.** It marks a project ahead of disp's limit, so only 7 cells are bold, all on G4 (for example fiat-crypto and CakeML at 85).
- **The website may mislead.** It will draw disp's limit next to the others' shipped scores. Today's level only appears in the notes, and I haven't opened the page, so its chart may need a label or a second "today" shape for disp.
- **G3 at 100 is the most generous score.** It assumes a second certificate checker is cheap to write, and that doesn't exist yet. It ties MM0, Blight and CakeML, which have actually shipped independent checkers.
- **"Claim kernel" is my reading.** The phrase doesn't appear in the repo, so I took it to mean `lib/claim.disp` plus `research/CLAIMS_OVER_TREES.md` §9.

**Not committed:** I took "the other session's stuff" to mean the four files I'd flagged. The rest of the tree is still uncommitted, and it's a lot: `README.md`, `FOUNDATIONS.md`, `lib/tests/`, deleted website pages (`two-way`, `two-way-inet`), `kernel.snap`, `video-review`, and new `evaluators/` and `why/` directories. Tell me if you want those committed too, ideally split by topic, since they look like several separate pieces of work.

*Automation Opportunity:* giving disp a second row of clause values for today would let the script compute both numbers, and the website could draw both from it, instead of the estimates sitting in notes.

## User · 2026-11-02 17:54

/compact

## User · 2026-11-02 17:54

can u make it clearer that this is *desired* disp and also put what current disp has as of a given commit. also give thoughts on a commit hook that reminds agents to update current disp status at each change if necessary.

## Claude · 2026-11-02 17:56

Adding a separate "disp today" row (pinned to a commit) next to the goal row, and wiring it through the script and website. Reading the website pieces now.

## Claude · 2026-11-02 17:57

Script now handles both rows. Next: splitting the `_AXES.md` table into a goal table and a today table.

## Claude · 2026-11-02 17:57

Data side done. Now the website: loader, types, comparison table/radar, and the landing page (which currently labels the goal as "disp today").

## Claude · 2026-11-02 17:59

Data and site are wired. One small fix before replying: the commit hash sits in three files, so I'm having the script copy it from `_SCORES.md`.

## Claude · 2026-11-02 18:00

disp now has a goal row and a today row. The today row records commit `a5e051f49b1b` as the point it was last checked. Nothing is committed yet.

| Axis | disp goal (best guess) | disp today (`a5e051f49b1b`) |
|---|--:|--:|
| G1 Substrate | 100 | 100 |
| G2 Specification | 100 | 72 |
| G3 Trust | 100 | 50 |
| G4 Execution | 65 | 15 |
| G5 Search | 85 | 42 |

**What changed:**
- `_SCORES.md`: each axis has a `disp (goal)` row and a `disp (today)` row, both with real clause values. The script computes today's numbers. Before, I estimated them in the notes. The header names the commit the today row was checked at.
- `_AXES.md`: the old "Where disp stands" section is now "Where disp aims". It opens with "This is disp's goal, not what disp has", and a new "Where disp is today" table follows it.
- `AWESOME-LANGS.md`: the master table gets *disp goal* and *disp today* rows at the top. Bold now means "ahead of disp's goal".
- `scripts/awesome-scores.py`: fills both disp tables and both master rows, and copies the commit from `_SCORES.md` into the other two files. The only place for the commit is _SCORES.md.
- **Website:**
  - The comparison table shows both rows. On the radar, the goal is a shape drawn as a dashed outline only. Today's shape is filled.
  - The landing page was labelled "disp today" but showed the goal. It now shows today's numbers, with the goal on hover.
  - I dropped the line "disp is last on equality", which wasn't true for either row.
  - svelte-check reports no errors and the loader reads both tables. I haven't looked at the page in a browser.

**Commit hook.** A hook is a good idea, as long as it only warns.
- **What it checks.** The today row names a commit, so whether it's stale can be computed. Run `git diff --name-only <commit>..HEAD` over the files that can move a clause: `lib/claim.disp`, `lib/verdict.disp`, `lib/kernel/`, `lib/tests/claim.test.disp` and `src/`. If a commit touches those and `_SCORES.md` isn't staged, the hook prints a reminder.
- **Why only a warning.** Most kernel commits don't move a clause. A blocking hook would teach agents to bump the hash without re-checking. With a blocking hook, 'checked at X' becomes a lie. The reminder should say: if a clause moved, update the row and the hash; if not, leave both alone.
- **Where it lives.** A git hook reaches every agent (Claude, Codex) and you, while a Claude Code hook only reaches Claude. Git doesn't version hooks, so it would go in `scripts/hooks/pre-commit` with `core.hooksPath` pointed there. The catch is that `.git/hooks` already holds Git LFS hooks (`post-commit`, `pre-push` and others). The new directory has to call those too, or LFS breaks.
- **Cheaper first step.** Add a `--stale` flag to `awesome-scores.py` that prints that diff. The hook then becomes a one-line call, and agents can also run the flag by hand.

If you want, I'll build the `--stale` flag and the hook, and commit this round.

*Uncommitted Session Files?*: `research/awesome-langs/_SCORES.md`, `research/awesome-langs/_AXES.md`, `research/awesome-langs/AWESOME-LANGS.md`, `scripts/awesome-scores.py`, `website/src/lib/langs/{loader.server.ts,types.ts,Compare.svelte,Radar.svelte}`, `website/src/routes/+page.svelte` (`agda-cubical.md` and `scripts/serve.py` are another session's)

## User · 2026-11-02 20:09

can we put it as disp (theoretical) as opposed to disp (goal)? Like the goal is maximize all things, but we may or may not have any theoretical designs / arguments for why we could get there. I kinda also want to have those arguments in the theoretical section.

## User · 2026-11-02 20:09

also give me a local link to review (add this to AGENTS.md that if available always make sure a dev server is running and post at end of chats)

## Claude · 2026-11-02 20:10

Renaming to "theoretical" and grading that row on whether an argument exists for each clause. This changes two scores, which I'll flag. Now editing.

## Claude · 2026-11-02 20:11

Scores are updated. Now touching up two bullets in the survey's prose so they match the new theoretical row.

## Claude · 2026-11-02 20:11

Renamed: `disp (goal)` is now `disp (theoretical)` everywhere: the score tables, the master table, the script and the website. The goal is full marks on every axis, so it doesn't need a row of its own. The theoretical row is the score the arguments written so far support. Where an argument stops, the score stops.

The arguments now live in a subsection of _AXES.md. It's called "The arguments" and sits under "Where disp could get, in theory". Each clause gets its argument, a source, and how strong the argument is: **pinned** (a test runs it), **designed** (a note says how, but nothing runs), or **none**.

Grading it that way moved two scores:

| Axis | Before | Theoretical | Why it moved |
|---|--:|--:|---|
| G3 Trust | 100 | 90 | No design exists for a second, independent checker that confirms certificates. `honest` (the check that tries every input) is independent of the main checker but can only refute, so that clause scores ½. |
| G4 Execution | 65 | 100 | Before, I graded the claim kernel alone. Design notes cover the rest: a hardware model written as a pure program (`OPTIMIZER.typ` §9), and one impure driver that hands work to a faster language and returns outputs plus cost (`FOUNDATIONS.md` §8). Both are only designed, and both were written for the old kernel. |

On G3, MM0, Blight and CakeML are now ahead of disp. On G4, nobody is ahead of disp any more. G1 (100), G2 (100) and G5 (85) didn't change. G5 stops at 85 for two reasons: nothing designed writes new claims, and Löb's theorem limits how far the search can trust each new version of itself.

**Worth a look:** G4's 100 rests entirely on design notes that predate the claim kernel. I counted them because they only need claims over programs, which the claim kernel has. If notes written for the old kernel shouldn't count, those clauses drop to ½ and G4 falls back to 65.

svelte-check reports no errors, and the website loader reads both tables. I haven't opened the page in a browser. Nothing is committed yet.

## Claude · 2026-11-02 20:12

Both dev servers are running, and the compare page shows the two new rows: *disp in theory* and *disp today*. I added one sentence to the dev-server line in `AGENTS.md`: when the servers are available, make sure they're running, and end each chat that changed something you can view with a local link to it. You asked, so I changed AGENTS.md. The file normally says agents shouldn't edit it, so I made an exception because you asked directly.

**Review links:**
- Compare page, with both disp rows and the radar: [a page on a private dev server]
- Landing page, where the axis list now shows today's scores and the theoretical score appears on hover: [a page on a private dev server]
- The arguments, as the raw file: [a page on a private dev server]

Nothing is committed yet.

*Uncommitted Session Files?*: `AGENTS.md`, `research/awesome-langs/{_SCORES,_AXES,AWESOME-LANGS}.md`, `scripts/awesome-scores.py`, `website/src/lib/langs/{loader.server.ts,types.ts,Compare.svelte,Radar.svelte}`, `website/src/routes/+page.svelte`

## User · 2026-11-02 20:28

okay lets commit and push. and also take a look at Learn and see what a rewrite for claims might look like

## Claude · 2026-11-02 20:28

Committed and pushed (`9e206c097879`, `09a4e142af36`). Now reading the Learn chapters.

## Claude · 2026-11-02 20:29

Pushed. Reading the Learn page against the claim layer now; checking the new Why page so the proposal doesn't duplicate it.

## Claude · 2026-11-02 20:30

Committed and pushed: `9e206c097879` (the theoretical and today rows) and `09a4e142af36` (the AGENTS.md line). I left another session's uncommitted edit to `agda-cubical.md` out of the commit.

**Learn today.** Most of Learn teaches the retired kernel. Of the 17 runnable samples, 15 load `archive/live-kernel/`. Chapters 1 to 3 (motivation, trees, syntax) mostly survive. Chapters 4 to 6 rest on `T v = Ok true`, hypotheses (placeholder values the kernel creates), the walker and the telescope, and the claim layer uses none of them. Chapter 7 calls the two-operation kernel the current one, and most of the glossary defines retired terms.

**Rewrite for claims.** For a claims rewrite too, the chapter shape stays the same.

| § | Now | Rewrite |
|---|---|---|
| 1 Motivation | `T v = Ok true` as the central equation | A claim is `{witness, challenge} => Bool`, and it holds when no challenge refutes the witness |
| 2 Trees | keep | keep; drop the H-rule mention |
| 3 First look | keep | keep; stop the typed sample from loading the archive |
| 4 Types as predicates | traditions table, booleans as shapes, the central equation | **A claim is a test, asked of every tree:** the same table with a claim row, booleans kept, then `honest` search with its three answers (refuted, open, proved), using the README's `sneaky` example that fails only on the 65th tree |
| 5 The two-operation kernel | hypotheses, dispatcher, `bind_hyp`, spines | **Checkers are lenses:** search alone can't prove anything, but `over` a finite list can; a lens carries witnesses forward and challenges back; its law is itself a claim, so search catches a bad shortcut (`bad_cover`); the five hand-proved rules are what you trust, and Löb's theorem explains why that floor can't go lower |
| 6 Library types | telescope, sums, Eq, the universe | **What claims can say:** a function type is a lens (`implies`, refuted at `succ` with challenge 3); equality is agreement at a type (`id` and `shift`); induction proves two doubling programs equal; `cegis` searches for a program |
| 7 Future | cubical, the long arc | The theoretical row: what is pinned by a test, what is only designed, and what has no argument yet |
| 9 Glossary | hypothesis, Σ, walker, respond... | claim, witness, challenge, lens, honest, certificate, refuted, open, proved |

**Decisions before anyone writes it:**
- **Shared code with the README.** The README's "Disp by example" section is already a checked file that walks the same path, so Learn would be its long form. I'd draw both from one `.disp` file so the examples can't drift apart.
- **Old kernel.** I'd like to delete the old kernel from Learn. One aside would point to `archive/live-kernel/`. A history appendix is the other option, but it keeps about 400 lines alive.
- **`lib/kernel/`.** It's still the checker in use while the move to the claim kernel finishes. Learn should mention it once, so a reader isn't surprised to meet it.

The rewrite covers about five chapters and 15 samples, roughly 700 lines. I haven't changed Learn yet. If you want it, I'll start with chapters 4 and 5, since everything after them builds on them.

Current Learn page: [a page on a private dev server]

## User · 2026-11-02 21:12

lets do all decisions (including removing all mentions of archived kernel unless its in context of noting history of project)

## Claude · 2026-11-02 21:13

Checking how the site loads example files, so Learn can read the shared `.disp` file directly.

## Claude · 2026-11-02 21:13

Plan set: one shared file `lib/tests/by_example.test.disp` feeds both the README and Learn, then chapters 4–7 and the glossary get rewritten. Reading the remaining chapters in full first.

## Claude · 2026-11-02 21:13

Confirmed the tree is mid-switch to call syntax `f(x)`, so I'll write new examples accordingly and verify the existing tests pass before building further.

## Claude · 2026-11-02 21:14

Writing the shared example file now.

## Claude · 2026-11-02 21:14

All 28 tests pass in 3.6s. Now the sync script and the README.

## Claude · 2026-11-02 21:15

Writing the Learn sample loader (it reads regions straight from the shared file).

## Claude · 2026-11-02 21:15

Infrastructure done. Before writing chapters, a quick look at what `lib/kernel/` is today so Learn describes it correctly.

## Claude · 2026-11-02 21:15

Writing the new chapters now: 4 (claims), 5 (checkers as lenses), 6 (what claims can say), 7 (where it's going), plus glossary.

## Claude · 2026-11-02 21:16

Now chapter 7 and the glossary.

## Claude · 2026-11-02 21:17

Now updating chapters 1–3 (central equation, hash-consing note, typed-definition sample).

## Claude · 2026-11-02 21:18

Learn page is rewritten and renders. Checking whether the snapshot build (which I changed to pre-warm the claim library) still works.

## Claude · 2026-11-02 21:19

Snapshot builds fine (49s) and now includes the claim library. Checking for links into the old Learn section anchors.

## Claude · 2026-11-02 21:19

Learn now teaches claims instead of the old kernel. The old kernel is no longer in Learn. The only mention left is one "A design that moved" aside in §4, which names `archive/live-kernel/` as history. Nothing is committed yet, and there's a catch that blocks it (below).

**What changed:**
- **One example file.** All the examples are in lib/tests/by_example.test.disp.
  - A line `//@ name` starts a region.
  - The test suite runs the file: 28 tests pass in 3.6s.
  - `scripts/sync-examples.py` copies regions into the README, and its `--check` flag reports when the two have drifted.
  - Learn reads the same file and runs each region with everything above it as hidden context.
- **Chapters:**
  - §4 is now "Claims: a type is a test", §5 "Checkers are lenses", §6 "What claims can say" and §7 "Where it is going". The three old chapter files are deleted.
  - §1–3 lost their old-kernel parts. The central equation is now the claim. §3's typed sample is now a sample with no type annotations, using `rec`, `::` and a `.map` call.
  - `lib/kernel/` is described once, as the older checker the claim layer is replacing.
  - The glossary, the contents list and the page banner are rewritten.
- **Site loading.** The snapshot the site ships (precompiled library code, so the page doesn't compile it on first run) now includes the claim library. It rebuilt fine: 49s, 214 KiB. The playground still pre-loads the archived kernel, because its own preset examples use it.
- **One wording fix.** The README says the five trusted rules "have not themselves been proved sound". So Learn says they rest on arguments on paper, not that they're proved.

**The catch.** Another session has the whole repo halfway through a syntax switch to calls written `f(x)`. 'f x' is now a parse error.The parser change belongs to another session.
- That change is uncommitted, in `src/parse.ts` and most of `lib/`.
- I wrote every example in the new syntax, because the old one no longer parses here. So my files can't be committed before that session's parser change, or the committed tests break.
- `README.md` also carries two lines of theirs.
- `website/static/kernel.snap` was already modified by them, and I rebuilt it on top of their change.

**Not done:**
- The playground's preset examples (`examples/*.disp`) all still use the archived kernel. I read your request as covering Learn only; tell me if you want those moved too.
- I haven't clicked the ▶ run buttons in a browser. The page renders on the dev server with every new sample, svelte-check reports no errors, and each sample's code plus its hidden context is the start of the file that passes.
- The other session's untracked `lib/theories/` ("a ladder of type theories, each a lens into a claim") would fit §6 once it lands.

Review: [a page on a private dev server]

*Uncommitted Session Files?*: `lib/tests/by_example.test.disp`, `scripts/sync-examples.py`, `README.md` (the example section), `website/scripts/validate-examples.mts`, `website/src/lib/disp/{client.svelte.ts,snapshot-build.ts}`, `website/src/lib/learn/{code-samples.ts,toc.ts,Code.svelte,TraceWidget.svelte}`, `website/src/lib/learn/chapters/{Ch1Motivation,Ch2Trees,Ch3Source,Ch4Claims,Ch5Lenses,Ch6Saying,Ch7Future,Ch9Glossary}.svelte`, the three deleted chapters (deletion staged), `website/src/routes/learn/+page.svelte`, `website/static/kernel.snap` (also changed by another session)

## User · 2026-11-03 18:43

/compact

## User · 2026-11-03 18:43

Can we make the SKI detour / explainer using a like tutorial walkthough of the new playground SKI viewer? Make sure to build directly on the viewer your tutorial instrumentation so edits to the viewer propagate correctly (and mismatches present as errors so we can update learn whenever we update the viewer)

## Claude · 2026-11-03 18:44

I'm reading the playground's tree viewer (`Inspector.svelte`, `TreeCanvas.svelte`, `store.ts`, `trace.ts`) to see how a Learn walkthrough can embed it directly rather than copy it.

## Claude · 2026-11-03 18:49

I've designed the approach: Learn will embed the playground's viewer component with a hook reporting its state, and each walkthrough step verifies against it. Checking the dev servers now, then implementing the code.

## Claude · 2026-11-03 18:49

Now the Inspector instrumentation: a `tour` prop that exposes the viewer's state, plus `data-tour` names on the controls.

## Claude · 2026-11-03 18:49

Now the walkthrough's steps and the check that compares each step against the viewer:

## Claude · 2026-11-03 18:50

Now the walkthrough component. It shows the real viewer plus a step panel. In dev, or with `?tour-check`, a second, hidden copy of the viewer checks every step.

## Claude · 2026-11-03 18:50

Now §2.1 in Chapter 2:

## Claude · 2026-11-03 18:51

The 4 type errors belong to another session's in-progress compiler files in `src/elab/`, not mine. Now I'll write a script that opens Learn in headless Chromium and reports the walkthrough check, so mismatches fail as a command rather than only showing up on a page.

## Claude · 2026-11-03 18:51

All 10 steps match on the first run. Two things left: fix the cleanup race (Chromium was still writing its profile), and confirm a wrong step actually fails.

## Claude · 2026-11-03 18:51

The drift check works correctly—exiting 1 and naming both steps when expectations are broken, then exiting 0 once restored. Now I'll clean up the stray temp profile and grab a headless screenshot to verify the layout.

## Claude · 2026-11-03 18:51

That screenshot came out nearly empty (8.7 KB), probably taken before the page rendered. I'll take one through the same CDP route that waits for the page:

## Claude · 2026-11-03 18:52

Steps 1 and 9 render correctly with highlights on the right controls, but step 9 has an issue: the "S" shown at the top of the tree with SK off actually marks the rule about to fire, not the S/K/I reading, so the step description needs updating and verification. I'll add the next rule to the viewer's reported state to fix this.

## Claude · 2026-11-03 18:53

I've rebuilt §2.1 "The SKI detour" as a 10-step guided tour of the playground's tree viewer. If a viewer change makes a step's text wrong, the page shows an error and `npm run tour-check` fails. Nothing is committed.

**How it works:**
- **It uses the real viewer.** Learn embeds the playground's own viewer component, so any change to how it draws, its captions or its controls shows up in Learn automatically.
- **Hooks in the viewer.** I added two small things to `Inspector.svelte`:
  - A `tour` prop that reports what the viewer is showing: which phase and frame it's on, the "before → after" caption, the S/K/I labels drawn on the tree, the rule about to fire, rewrite and step counts, and the symbols it ran on.
  - A `data-tour` name on each control (step button, SK toggle, caption line and so on). A step names the control it talks about, and the walkthrough outlines that control on screen.
- **Each step states what it claims.** The steps live in `website/src/lib/learn/ski-tour.ts`. Each one loads an expression, jumps to a spot in the viewer's playback, and lists what its text claims the viewer shows (for example, the caption reads `K(x)(y)` → `x`, or compiling takes 13 rewrites). After moving there, the step compares those claims with what the viewer reports. A mismatch shows a red "Out of date" box under the step, plus a console error.
- **Checking every step.** In dev, or with `?tour-check` in the URL, a hidden second copy of the viewer checks all 10 steps when the page loads and shows the result above the walkthrough. `npm run tour-check` (in `website/`) does the same in headless Chromium against the dev server and exits 1 on any mismatch.

**The walkthrough:**
1. `{x} => x` becomes `I`, then `I(x)` gives back `x`.
2. `{x, y} => x`: the inner binder becomes `K(x)`, the η-reduction shortcut makes the whole thing `K`, then `K(x)(y)` gives `x` and `y` drops off the tree.
3. `{f, g, x} => f(x, g(x))`: the split rule, then the whole function becomes `S`, then `S(f, g)(x)` gives `f(x, g(x))`.
4. With the SK button off, `S(f, g)` is drawn as the plain tree `t(t(f), g)`.
5. Swapping two arguments takes 13 rewrites to compile and 22 steps to run.

The section ends by saying the viewer can tell a shape is S, but no SKI program can; tree calculus (§2.2) adds that.

**Verified:**
- `tour-check` passes all 10 steps.
- With two expectations deliberately broken, it exits 1 and names both steps and the values that differ.
- svelte-check reports 0 errors.
- I looked at headless screenshots of steps 1, 7 and 9.

**Things to know:**
- `Inspector.svelte` also holds another session's uncommitted edits (about 120 lines). My additions are self-contained but sit in the same file, so committing them separately means staging hunks.
- On the dev server, every Learn page load runs the hidden check, which adds a few seconds of work for the in-browser compiler. Production builds only run it with `?tour-check`.
- The tree lab in §2.3 is still the older tree widget, with presets written as `K x y` and `S f g x` (its own toy parser, not disp syntax). I can switch it to the viewer the same way.
- Two rough edges in the viewer showed up while writing this; I didn't change either:
  - The Binders counter counts frames, so `{x} => x` shows "0/2" for one rewrite.
  - The first frame of a run is often a node-building step, captioned like `K(x) → K(x)`.

Review: [a page on a private dev server]

*Uncommitted Session Files?*: `website/src/lib/learn/SkiTour.svelte`, `website/src/lib/learn/ski-tour.ts`, `website/scripts/tour-check.mts`, `website/package.json` (the `tour-check` script), `website/src/lib/learn/chapters/Ch2Trees.svelte`, `website/src/lib/playground/Inspector.svelte` (the tour hooks, mixed in with another session's edits)

*AGENTS.md Update?*: Under Misc notes: " - After changing the playground's tree viewer, run `npm run tour-check` in `website/`: the Learn SKI walkthrough states what the viewer shows, and fails when it no longer does."
