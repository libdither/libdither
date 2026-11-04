# Can a parser check partial programs?

*A T3 Code thread, 2026-10-09 to 2026-10-11: chumsky and valid continuations. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-09 21:27

is https://codeberg.org/zesterer/chumsky powerful enough (feel free to clone / update existing repo if exists in ~/Repos) to do like arbitrary verification of partial programs, i.e. determining whether or not a valid continuation exists or not given some context? (i.e. as a potential way to do https://arxiv.org/pdf/2609.35425) and how far does this go precisely? I.e. can we integrate arbitrary predicate types to run during parse-time? Does this suggest any potential end-game parser designs for disp, i.e. parsing as a stream with internal state that satisfies pretty-printer round trip coherence conditions + various levels of optimization depending on what needs to be done (extraction vs verification, etc.)

## Claude · 2026-10-09 21:27

I'll start by loading the response guidance skill, then look at the paper, the chumsky source, and disp's current parser in parallel.

## Claude · 2026-10-09 21:36

Experiment code compiled against chumsky with three small errors; fixing them and rerunning now.

## Claude · 2026-10-09 21:37

Experiment ran cleanly and every verdict matched expectations. Two last lookups: the `expected()` API on errors (relevant for token masking) and the memory index, then I'll write up.

## Claude · 2026-10-09 21:38

**Short answer:** chumsky can do the *safe-pruning* half of that paper (never reject a prefix that has a continuation) with about 30 lines of extra code, but it cannot do *exact* liveness, and neither can anything else in general. I verified this against a fresh clone and a small experiment.

**Repo state.** Your `~/Repos/chumsky` was a 2023 alpha.4 copy with a broken `.git`. I moved it to `~/Repos/chumsky.old-alpha4` and cloned [current main](https://codeberg.org/zesterer/chumsky) (0.14.0-dev). The experiment lives in `/tmp/prefix-probe`.

**The theoretical ceiling.** "Does a valid continuation exist?" with an empty prefix is language non-emptiness, and Ford proved [PEG emptiness is undecidable](https://bford.info/pub/lang/peg.pdf) (Section 3.4). Chumsky is a backtracking PEG whose predicates are arbitrary Rust, so it is strictly worse. The [paper](https://arxiv.org/abs/2609.35425) sidesteps this the same way you would have to: the oracle only promises no false prunes, and "every live prefix has a witness" is a separate grammar property proved under three conditions. Their own STLC instance fails type coverage. Disp with dependent types fails it harder, since a witness for a type demand is type inhabitation.

**What chumsky actually gives you.**
- **Two modes, one grammar.** `Parser::check` runs the same parser with output construction erased. Trap I confirmed experimentally: `map`/`map_with` closures are skipped in Check mode, while `try_map_with` and `validate` always run because they force Emit internally. Any state mutation must live in the latter.
- **Backtrack-safe state.** The [`Inspector`](https://docs.rs/chumsky/latest/chumsky/inspector/trait.Inspector.html) trait gives `on_save`/`on_rewind` hooks, so a scope stack rolls back when an alternative fails. Context via `then_with_ctx` is documented as strictly left-to-right, which is precisely the paper's condition (F).
- **No incrementality and no next-token set.** Every prefix check is a full reparse. `Rich::expected()` gives the expected set at the furthest failure only, which is not the viable-token set under ordered choice.
- **Sound "dead" verdicts via a read-probe.** A custom `Input` that sets a flag when the parser reads past the prefix. If the flag is never set, the parser's behaviour on every extension is identical, so failure is a sound dead verdict. The furthest-error heuristic is not sound, since `not`, `try_map`, and custom errors drop or replace the end-of-input error. The same flag gives you the paper's Exact/Prefix node status for free: a semantic predicate may prune only if the flag is still unset when it runs, otherwise it defers.

**Experiment** (left-to-right scoping, `item := ident ':=' expr`):

| prefix | verdict | why |
|---|---|---|
| `f := x -> y` | live | `y` deferred, `y -> …` is a continuation |
| `f := x -> y z` | dead | `y` is exact and unbound |
| `f := x -> 1 y` | dead | heuristic wrongly says live |
| `f := x -> ( y` | live | unclosed paren |
| scope push in `map_with` | parse ok, check fails | check-mode trap |
| 4000-token prefix | 0.45 ms | ~0.1 µs/token, so O(n²) is harmless |

**What it does not cover, precisely.** Predicate stability is on you. For disp two things break it: the top-level is an unordered set, so "unbound identifier" is never a stable contradiction, and dependent type checking needs normalisation with fuel and can never be complete. Token masking means trying each candidate token, fine for disp's small alphabet, not for an LLM vocabulary without a trie.

**Design this suggests for disp.**
1. Lexer emits tokens with spans and attached trivia; parse into a lossless CST, with the AST as a projection. That is the only cheap route to print∘parse = id.
2. One combinator grammar, generic over a builder trait, run in four tiers: check, check + read-probe for liveness, emit AST, emit CST. Chumsky's Emit/Check is sealed, so the builder trait supplies the extra tiers.
3. Parse-time semantics limited to left-to-right-stable facts: `->` binder scoping, bracket balance, literal shape. Unordered-set resolution and dependent typing stay in lowering, invoked by the oracle only on exact, completed items.
4. Round-trip coherence: chumsky has no printer dual. [Rendel and Ostermann's invertible syntax descriptions](https://www.informatik.uni-marburg.de/~rendel/unparse/rendel10invertible.pdf) are the principled version but fight Rust's type system. A hand-written printer over the CST plus two property tests is the pragmatic choice.
5. If exact syntactic liveness and true incrementality ever matter more than ergonomics, an LR or Earley engine recognises exactly the viable prefixes. You would lose inline predicates.

## User · 2026-10-09 23:28

Could you do an in-depth survey on the field on this topic / combining this with modular type theories / type theories that are more fuzzy / compute-parameterized, unifying RLAIF with formal systems. Make a comprehensive writeup that is very grounded in the exact problem (constraint-driven generation and program search) and put your result in research/

## Claude · 2026-10-09 23:29

I'll check the repo's current layout against the project instructions that just loaded, clean up the memory files I wrote earlier (the project forbids agent-side memory), and load the research skill before fanning out the survey.

## User · 2026-10-09 23:50

also here's the repo for the relevant paper which might be useful to figure out how they do the partial parsing as an example (don't let this distract you if you've found better things https://github.com/Unsuspicious-Industries/aufbau)

## Claude · 2026-10-10 00:49

Both lost notes are restored (293 and 258 lines) and the aufbau code read-through is in. Spawning the report writer now, pointed at the notes plus the disp docs it must ground against.

## Claude · 2026-10-10 01:20

The survey is done and saved at `research/CONSTRAINED_PROGRAM_SEARCH.md` (231 lines, about 20,700 words, 383 fragment links, every one minted by `scripts/verify-source.sh` and landing on the quoted passage). Its source notes are in `research_notes/Constrained program search and type theories/` (seven files, 1,810 lines).

**What it concludes.** Deciding whether a partial program can still be completed is type inhabitation of the residual constraint, so it is PSPACE-complete for simple types and undecidable for polymorphic and dependent types. That forces exactly the three verdicts disp already has in `lib/verdict.disp`, and the report's main claim is that they are not symmetric: only Refuted can be a mask, a pruning lemma, or a hard training target, and only when the contradiction is stable under every extension, which in disp needs a monotone abstraction of partial programs that does not yet exist. Open is absence of information, and the systems that treated it as rejection lost up to 97% functional correctness. Proved for a prefix is dead-end freedom, which no real language guarantees. The token mask, the sequential Monte Carlo weight, the process reward model, and the RL reward turn out to be four readings of one quantity, the probability a completion is accepted. Section 7 gives a build order (testing discipline first, syntactic oracle second, monotone abstraction third), what to measure, eight falsifiable questions, and the gaps the literature has not touched, including that nobody runs a dependent checker inside a token-mask loop and no type theory puts the checker's budget inside a judgment.

**On aufbau.** One agent read the paper's repository at its latest commit. It is a 23.6k-line Rust Earley oracle whose "Lost" verdict fires only when unification fails on a closed, ground node, and it has no tokenizer lifting: each candidate token is a full re-parse. The report's section 2.4 says what disp can reuse (stability-gated verdicts, witness-checked live/dead regression lists, differential checking) and why its soundness argument does not transfer to recognizer-programs.

**Incidents.** Another disp session deleted this research's notes folder mid-run; two files written after the last snapshot were re-saved byte-for-byte by their researchers from their own context, and I asked that session to leave the folder alone. I also removed the agent-memory files I had written in the earlier turn, since the project forbids agent-side memory. Scratch clones live outside the repo in `/tmp/prefix-probe` and `/tmp/aufbau-src`.

*Automation Opportunity:* Every researcher spent most of its time hand-looping `verify-source.sh`. A `-f list.tsv` batch mode (sequential, rate-limit backoff built in, one `id | status | fragment` line each) and a `-g '<regex>'` flag that greps the already-cached `pdftotext` body would roughly halve the calls. Smaller: auto-fall-back to the arXiv abstract page when the PDF has no match, and a `check-anchors.sh` that validates `blob/<sha>/path#Lx` permalinks against a clone.

*AGENTS.md Update?*: Two one-liners under Misc notes. "`research_notes/<title>/` and `reports/` hold one session's deep-research scratch; never delete another session's folders there." And "`grep` is aliased to ugrep; long context regexes fail with 'exceeds complexity limits', use `command grep`."

*Uncommitted Session Files?*: `research/CONSTRAINED_PROGRAM_SEARCH.md`, `research_notes/Constrained program search and type theories/` (7 notes files; the directory was already untracked).

## User · 2026-10-10 18:13

did you create the research_notes and reports folder? The only research folder should be research/ plz migrate over and give me an overview of what is there and what should probably be cleaned up

## Claude · 2026-10-10 18:13

Short answer: no. Both `research_notes/` and `reports/` already existed when this session started (created earlier on Oct 9 by another session's run). I only added one subfolder of notes under `research_notes/`. Let me inspect what is there now and what `research/` holds, then migrate.

## Claude · 2026-10-10 18:15

Migration is done. `research_notes/` and `reports/` are gone, the seven notes now live in `research/constrained-program-search/`, and the report's header points at them. I did not create those two top-level folders; they were already there from another session's run earlier on Oct 9, and that session removed its own files from them before I removed mine.

**What `research/` holds now** (12 MB, PDFs under git LFS):

- **Four `.typ` designs with compiled PDFs**: the optimizer design (`OPTIMIZER.typ`), the native bootstrap plan, the sequent-calculus note, and the abstraction note. All dated Aug 2026; `sequent.pdf` (July 13) is older than its `.typ` (Aug 28), so it is stale.
- **Six root `.md` research notes**: nature of optimizers (Sep 16), stream types ontology (Sep 18), claims over trees (Sep 27), amorphous-chip idea (Aug 28), plus three untracked from yesterday: my constrained-program-search survey, and the other session's linear tree nets and past cellular-automaton work.
- **Subfolders**: `awesome-langs/` (35-file language survey with its own scoring script), `barry-jay/` (two of Jay's papers, an 8 MB book PDF, an OCaml implementation, two notes), `interaction-combinator/` (cascade reducer designs, a 2.2 MB generated lattice bundle, a WIP patch, a `.typ` with PDF), `one-offs/` (five standalone surveys), and now `constrained-program-search/` (seven notes, 490 KB).
- One interactive HTML atlas for stream types (289 KB) and a standalone effects-and-coeffects `.typ` (June, the oldest file).

**Cleanup candidates, most confident first:**

1. **Dangling references to `research/LOCAL_SYNTH.md`.** It moved to `archive/LOCAL_SYNTH.md`, but `README.md` line 303, `NATURE_OF_OPTIMIZERS.md`, and `sequent.typ` still point at the old path.
2. **`chumsky/` at the repo root** is an untracked 2024 copy of chumsky 1.0.0-alpha.6, unrelated to the current TypeScript host. Delete it; the fresh clone is in `~/Repos/chumsky`.
3. **Other Rust-era leftovers at root**: untracked `target/`, `.cargo/`, `.disp_history`.
4. **Stale compiled PDF**: `sequent.pdf` predates its source. Either recompile or stop committing PDFs and let readers compile the `.typ`.
5. **Generated or dumped artifacts in git**: `interaction-combinator/lattice_cascade.js` (regenerated by `regen.sh`), `barry-jay/simple-types-for-polymorphic-functions.txt` (a pdftotext dump), and `interaction-combinator/ring_drain_is_a_direction.wip.patch` (apply or drop).
6. **Topic overlap**: root `effects-and-coeffects.typ` and `one-offs/EFFECT_SYSTEMS_SURVEY.md` cover the same ground; one should absorb the other or both should sit in `one-offs/`.
7. **Self-declared expiry**: three notes say to delete themselves once `OPTIMIZER.typ` absorbs their citations (nature of optimizers, my survey) or the chip exists (`AC_IDEA.md`). `OPTIMIZER.typ` was last touched Aug 28, before both notes, so nothing has been absorbed yet. That is the real merge debt.
8. **Root-level plan docs** (`STREAM_TYPES_PLAN.md`, `PLAYGROUND_UPGRADE_PLAN.md`, `MODULES.md`, `IDEAS.md`) are research-shaped but live outside `research/`; `STREAM_TYPES_ONTOLOGY.md` is explicitly a child of `STREAM_TYPES_PLAN.md`.

I left everything in place except the migration itself and the one-line header edit. Items 1 to 8 are recommendations only.

*Automation Opportunity:* A `scripts/doc-lint.sh` that flags markdown links to paths that no longer exist, `.pdf` files older than their `.typ`, and notes whose "delete once X" condition names a file newer than themselves would have found items 1, 4, and 7 in one run.

*AGENTS.md Update?*: One line under Misc notes: "Deep-research runs write only into `research/<topic>/` (notes) and `research/<TOPIC>.md` (report); never create `research_notes/` or `reports/`." That is the rule the earlier session and I both broke by following the skill's default layout.

*Uncommitted Session Files?*: `research/CONSTRAINED_PROGRAM_SEARCH.md`, `research/constrained-program-search/` (7 files).

## User · 2026-10-11 01:23

commit plz, also give me a rundown of the repo, any pending files?

## Claude · 2026-10-11 01:24

Committed as `0720d4ec8888` on `main` (8 files, 2,041 lines: the survey plus the seven notes). `main` is now one commit ahead of `origin/main`; I did not push.

**Pending files** (none are mine):

- `research/LINEAR_TREE_NETS.md` and `research/PAST_CA_WORK.md`: the other disp session's deliverables from yesterday, untracked. They look finished and follow the research-note conventions, so they probably just need that session's commit.
- `chumsky/` (146 MB with its build dir) and `target/` (43 MB), `.cargo/`, `.disp_history`: leftovers from the retired Rust implementation. All deletable; none are referenced by the TypeScript host.
- No stash, no modified tracked files. The `evaluators/*/table.rs` files that were untracked earlier were committed by the other session in `5a3158ddf8cf`.

**Repo rundown.** The host is TypeScript (`src/`, 24 files: parser, elaborator, evaluators, `run.ts` driver) with `npm run disp <file>` and a vitest harness (`npm test`, 15 suites). The language itself lives in `lib/` (prelude, lists, machine, verdicts, streams, and the provenance-based kernel in `lib/kernel/`), with `examples/` and root walkthroughs (`GRADUAL.disp`, `IDEAS.disp`, `CHECK.disp`). `evaluators/` is the largest tree (1,464 files): the Rust interaction-net and cellular-automaton backends, where most recent commits land (`rust-ic-strands` movement agents, GPU cooling, racing reductions). `bench/` holds evaluator step benchmarks, `scripts/` the memory-capped probe, experiment, citation-verification and survey tooling, `website/` a Svelte site, `editors/` a VS Code extension. `archive/` (130 files) keeps the retired live kernel and superseded plans, including `LOCAL_SYNTH.md`, which README and two research notes still reference at its old path. `research/` is as described in my last message, with the new survey committed alongside the existing optimizer, stream-type, and interaction-combinator designs. Top-level docs: `README.md`, `GOALS.md`, `FOUNDATIONS.md`, `MODULES.md`, `EVALUATOR.md`, `SYNTAX.typ`, and two plan files (`STREAM_TYPES_PLAN.md`, `PLAYGROUND_UPGRADE_PLAN.md`).

*Uncommitted Session Files?*: none.

## User · 2026-10-11 03:39

dlete the retired rust impl stuff if still there, otherwise do nothing

## Claude · 2026-10-11 03:40

Deleted `chumsky/` (146 MB), `target/` (43 MB), `.cargo/`, and `.disp_history`. All were untracked, so nothing changed in git history.

One thing to know: the deleted `.cargo/config.toml` was being picked up by cargo for every crate under `evaluators/`, since cargo reads that file from parent directories. It set the dev profile to the cranelift backend. If debug builds of the evaluator crates get slower, recreate it inside `evaluators/` with this content:

```toml
[unstable]
codegen-backend = true

[profile.dev]
codegen-backend = "cranelift"
```

The original also had a `[rust]` table, which cargo does not read, so I left it out.

Current tree state: `main` is 6 commits ahead of `origin/main` (the other session has been committing; `LINEAR_TREE_NETS.md` is now tracked), two modified files under `rust-ic-strands` and the untracked `research/PAST_CA_WORK.md` belong to that session, and the pool has 480 GB free.

*Uncommitted Session Files?*: none.
