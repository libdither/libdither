# Claims in type theory and fuzzy logic

*A T3 Code thread, 2026-11-01 to 2026-11-03: claims over trees as truth values. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-11-01 23:57

I'm having trouble understanding claims and how far they take us. Could they in theory describe *any* type theory? Can they be generalized to arbitrary-valued types? (i.e. fuzzy logics? real-valued logics?)

## Claude · 2026-11-01 23:59

I've read the claim code and notes. Next I'm running a few small probes on how claims behave with scores, and checking the literature links.

## Claude · 2026-11-02 00:01

Almost done: I'm confirming the exact quotes for the citations and running one last example.

## Claude · 2026-11-02 00:04

Here's the short answer. Claims can express any type theory that has a checkable proof format, but only some type theories fit their native meaning. They can also take real-valued scores, and the search carries over unchanged. The rule for lenses (the forward-and-backward maps between claims) has to change.

## Could claims describe any type theory?

There are three different questions here, and they have different answer.

**Encoding: yes, nearly all of them.** If a type theory has a program that checks its proofs, then "some tree is a valid derivation of J" is a claim. That covers ZFC and cubical type theory too. But this doesn't say what the types mean.

**Native meaning: only the constructive part.** The landed form says some witness passes every challenge, which is the shape of Gödel's Dialectica interpretation; [de Paiva's lens condition](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-213.pdf#page=10) is the same law as `lens_holds`. [Published models](https://ora.ox.ac.uk/objects/uuid:36d42f84-22c0-4db1-b991-92b6d96fcc02) carry this to intensional dependent types. Those are category-theory models, so applying them to untyped trees is my inference, and nobody has built it here. Two things don't come for free:
- Function extensionality, because trees can inspect programs. You have to state respect for equality yourself, which is why `research/CLAIMS_OVER_TREES.md` §9 allows transport only for claims that never inspect the swapped tree.
- Univalence and higher equality, which have no native form. They would exist only as an encoding.

**Truth: no.** Witnesses are programs, so a true claim with no computable witness stays open forever. Any witness that passes every challenge of this claim would solve the halting problem. It runs, and search refuted a wrong witness in my probe:

```
halts_or_not := {w, c} => {
	let a := w c.fst
	if (a.fst) { m_finished (m_advance (m_start c.fst t) a.snd) }
	else { not (m_finished (m_advance (m_start c.fst t) c.snd)) }
}
```

So §1's form (any quantifier prefix, classical truth) is strictly broader than the landed §9 form. The line in §9, "every prefix of §3 has this shape", holds because §3 stops at for-all-exists. It doesn't extend further up.

## Can they be real-valued?

Yes. A scored claim is a family of ordinary claims, one per threshold, so `honest` works unchanged. All 7 tests in my probe passed, including these (`by_search` is `honest (Trees.as_items)`):

```
rec dist :: {a : Nat, b : Nat} -> Nat :=> if (is_zero a) { b } else if (is_zero b) { a } else { dist (nat_pred a) (nat_pred b) }
err := {u, x} => if (NatR x) { dist (u x) x } else { zero }
at_most := {k, score} => {w, c} => nat_le (score w c) k
test by_search (at_most 1 err) succ 60 = "Open"
test by_search (at_most 0 err) succ 60 = refuted zero
```

A refutation now means "the error is at least this much", and Open means an interval. The for_all in §2 already computes that.

The lens law is what breaks. `implies` sends back one challenge. With Bools that's enough, because the program can pick the one that fails; this is the known reason [Dialectica's contraction rule needs decidable tests](https://www.irif.fr/~letouzey/types2014/abstract-44.pdf#page=1). With additive scores, using an input twice adds its errors, so no single challenge can pay for both:

```
worst_of_two := {u, y} => if (nat_le (err u (u y)) (err u y)) { y } else { u y }
twice := lens ({u} => {y} => u (u y)) worst_of_two
cost_holds := {scale, from, to, l} => {w, d} => nat_le (to (l.lens_fwd w) d) (scale (from w (l.lens_back w d)))
one := {n} => n
two := {n} => add n n
test by_search (cost_holds one err err twice) succ 60 = refuted zero
test by_search (cost_holds two err err twice) succ 60 = "Open"
```

So the law needs a usage count: output error at most r times input error. This is the same thing as the !r type in Fuzz. Its authors note that [using x twice doubles its effect](https://www.cis.upenn.edu/~bcpierce/papers/dp.pdf#page=3). My tests cover only `succ` and 60 challenges, so they show the failure and don't prove the fix.

What each kind of logic needs:

| Values | Conjunction | One challenge enough? |
|---|---|---|
| Bool | and | Yes |
| Gödel fuzzy logic, [0,1] | min | Yes, if values can be compared |
| Łukasiewicz fuzzy logic; costs in [0,∞] | truncated sum; + | No, it needs usage counts |
| Probabilities, expected loss | weighted sum | Unknown: it needs a prior over trees, and I haven't worked out a lens law |

The general structure is already known. Dialectica categories can be [built from a lineale](https://arxiv.org/pdf/1401.4538#page=2) (an ordered set with a product and an implication), and [Lawvere treated [0,∞] with + as a logic of distances](http://www.tac.mta.ca/tac/reprints/articles/1/tr1.pdf#page=1). I found no paper on scored claims over a calculus like this one, so the table is my inference.

Three limits remain:
- Comparing exact reals is undecidable, so scores must be rationals, or the precision must be part of the challenge.
- A best witness may not exist, only ever-better ones. Thresholds avoid this.
- Fuzzy validity is harder than classical validity: first-order Łukasiewicz validity is [Π⁰₂-complete](https://arxiv.org/pdf/math/9707205#page=1), so no finite rule set captures it.

## What this means for disp

Keep Bool as the core and treat scores as threshold families. In other words, the score in GOALS.md is a question of the best witness against the worst challenge. Add the counted lens law only when the optimizer needs to compose scored rewrites.

I also found a bug. §1 says tests always finish, but the landed `honest` doesn't enforce that, because its budget counts challenges, not steps. A looping witness with budget 5 ran out of memory instead of returning Open. This affects the whole claim layer, since `Claim` assumes a total test.

I didn't change the repo.The probes are in /tmp/claimprobe.

## User · 2026-11-02 05:16

can you implement separate files each with a type theory of varying power built on top of lenses and claims to where you just end up with terminating programs on other programs do as many as feasible

## Claude · 2026-11-02 05:16

I'll read the search, machine and test-harness code first, so the ladder of theories builds on what's already there.

## Claude · 2026-11-02 05:17

The working tree changed while I was reading: application syntax moved from `f x` to `f(x)`. I'm checking the current state so the new files match it.

## User · 2026-11-02 05:19

also, you mentioned previously non-constructive proofs can't work with lenses, but aren't nonconstructive proofs just like regular programs that can't be executed / equivalent to effectful programs? continue with previous task as well

## Claude · 2026-11-02 05:24

You're right about non-constructive proofs, and I'll put that in the code too: a classical rung that turns `callcc` into a pure program. All the theories will share one small type-checking engine, so I'm writing that first and timing it before I build on it.

## Claude · 2026-11-02 05:26

The loop has a clear cause. `let go := infer(sp)` gets evaluated eagerly as soon as `sp` is known, so it calls itself forever. I'm rewriting those calls to pass all their arguments.

## Claude · 2026-11-02 05:26

The engine now takes under a second. The remaining failure is that result types mention the motive without reducing it, so I'm normalizing them and then writing the whole ladder.

## Claude · 2026-11-02 05:33

All 19 roots run now, and one failure revealed that erased programs were burning through the step budget in the interpreter, making some "Proved" soundness results vacuous. I'm switching erasure to compile terms into standalone tree programs directly, then verifying each result actually exercises what it claims.

## Claude · 2026-11-02 05:34

All 18 roots pass, but I want to confirm the tests actually catch failures, not just pass trivially. I'll intentionally break the engine in a scratch copy and run it through the real test harness to see which tests catch the issue.

## Claude · 2026-11-02 05:36

All 14 deliberate breaks, including the soundness laws, were caught, confirming the results aren't vacuous. Next I'll run the cold harness with timings and verify the citations for the classical-logic question.

## Claude · 2026-11-02 05:38

The ladder is built: 18 test files in `lib/theories`, 178 tests, and all of them pass. You're also right about non-constructive proofs, and my earlier answer was too strong.

## Non-constructive proofs

They are effectful programs, as you said: [Griffin found that call/cc has the type of Peirce's law](https://arxiv.org/pdf/1403.0875#page=1). I was wrong to say "every program halts or doesn't" stays open forever. That only holds if the witness must answer up front. If the challenge also carries the challenger's strategy, the same claim shape has a total witness:

```
ask_first := {p, f} => {
	let m := f(pair(false, t))
	if (stopped(p, m)) { pair(true, m) } else { pair(false, t) }
}
```

It passes every challenge in the test grid, while a witness that doesn't ask gets refuted. This is Kreisel's no-counterexample form. For Peano arithmetic, [such witnesses exist in System T](https://arxiv.org/pdf/1812.11003#page=5). It's related to [learning by making hypotheses and checking them](https://arxiv.org/pdf/1304.4091#page=4).

One correction to your wording: these programs can be executed. What they don't give you is the plain answer. The witness never decides whether a program halts; it gives an answer that is safe against one specific challenger.

The classical file does the other half. Its checker accepts call/cc, and a translation turns each term into a pure term that plain simple types accept. In other words, the effect becomes a terminating program. That translation is the lens. The pure checker refuses Peirce's law itself and accepts its translation.

## The ladder

Each file has a checker that is a terminating program, and a lens from it into a claim that search can try to refute. A shared engine, [`pts.disp`](~/Projects/disp/lib/theories/pts.disp), holds the type checker and compiles accepted terms to standalone tree programs.

No proof terms:
- [`grammar`](~/Projects/disp/lib/theories/grammar.test.disp): a type is a tree grammar. Membership and inclusion are decided, and a failed inclusion hands back a tree.
- [`finite`](~/Projects/disp/lib/theories/finite.test.disp): a type is a list, and every claim is decided by running it.
- [`cost`](~/Projects/disp/lib/theories/cost.test.disp): a program names a step bound, checked on the machine, so a loop can't hang the test.
- [`affine`](~/Projects/disp/lib/theories/affine.test.disp): each variable is used at most once, so a run takes no more steps than it has lambdas.
- [`graded`](~/Projects/disp/lib/theories/graded.test.disp): a type counts how much a function can magnify distances. This is the counted lens law from my earlier answer.

The eight corners of the lambda cube (a map of type systems by which function spaces they allow), each in its own file:
- [`lambda_arrow`](~/Projects/disp/lib/theories/lambda_arrow.test.disp) (simple types), [`lambda2`](~/Projects/disp/lib/theories/lambda2.test.disp) (System F), [`lambda_omega_weak`](~/Projects/disp/lib/theories/lambda_omega_weak.test.disp) (type operators), [`lambda_fomega`](~/Projects/disp/lib/theories/lambda_fomega.test.disp), [`lambda_p`](~/Projects/disp/lib/theories/lambda_p.test.disp) (dependent types), [`lambda_p2`](~/Projects/disp/lib/theories/lambda_p2.test.disp), [`lambda_p_omega_weak`](~/Projects/disp/lib/theories/lambda_p_omega_weak.test.disp), [`coc`](~/Projects/disp/lib/theories/coc.test.disp) (Calculus of Constructions).
- [`ladder`](~/Projects/disp/lib/theories/ladder.test.disp) checks that adding rules never loses an example, and that all eight accept different sets of examples.

Above that:
- [`system_t`](~/Projects/disp/lib/theories/system_t.test.disp): numbers and recursion. Ackermann is accepted and runs.
- [`mltt`](~/Projects/disp/lib/theories/mltt.test.disp) (Martin-Löf type theory): universes, induction, equality. A proof of n + 0 = n licenses swapping those two different programs, and a proof of for-all-exists runs as a program: asked to double 3, it answers 6.
- [`classical`](~/Projects/disp/lib/theories/classical.test.disp) and [`dialectica`](~/Projects/disp/lib/theories/dialectica.test.disp), described above. Dialectica is a logic built only from claims and lenses, with no terms.

## How far to trust it

I broke the engine and checkers on purpose in 14 ways in a scratch copy, and the tests caught all 14. That check mattered: the first version ran programs through an interpreter that used up the step budget, so some soundness results passed without testing anything. Direct compilation replaced it, and the same results now fail when broken.

The whole set runs cold in about 0.3 seconds and 1.6 million steps. There are no slow tests.

What isn't done:
- Soundness laws are tested on small challenge lists, not proved.
- Normalization runs on fuel, so a checker always finishes, but it can answer Open on a big valid term.
- There's nothing stronger than these: no Type-in-Type, no cubical types, and numbers are the only inductive type.
- `honest` still hangs on a looping witness. The `cost` file avoids this by running on the machine, and `mltt`'s rewrite license relies on accepted programs terminating.

I added one line to the README layout and committed nothing. The README's example section still uses the old `f x` syntax, which the parser now rejects, so its literate check will fail. The syntax change came from another session's uncommitted work, so I left that section alone; it should be updated, not deleted.

*Automation Opportunity:* I wrote the deliberate-breakage check as a throwaway script, `/tmp/claimprobe/mutate.py`. A `scripts/mutate.sh` that takes a file, a replacement and test roots would make this routine for new checkers.

*AGENTS.md Update?*: Add: "Inside `rec f`, never bind `let g := f(a)` when `a` is only an outer parameter: eager partial evaluation calls it as soon as `a` is known, and it loops until memory runs out."

*Uncommitted Session Files?*: `lib/theories/`, `README.md`

## User · 2026-11-02 08:58

why do we seem to have named types? is there a more elegant solution here where type systems simply extend upon the behavioral primitives of simpler type systems? also, for testing potentially infinitely recursive or inefficient programs, can u send off a subagent to investigate potential analytics collection that may help with more efficient definitions

## Claude · 2026-11-02 08:59

I'll send a subagent to research the analytics question while I test a version without named types.

## Claude · 2026-11-02 09:04

## Why the types have names

Names show up in three places in the engine, and only one of them is a real problem.
- Terms are data with tags like "Pi" and "Lam". A checker has to read a program's syntax to give a proof, so it needs some way to recognize shapes.
- One central `infer` has a branch per tag, with feature flags like "Nat". That closes the system: adding a type means editing the middle.
- The meaning, `at_type`, also branches on tags. This is the wrong part. What a type means shouldn't depend on how its checker spells it.

## The behavioral version

I tried it as a probe ([`/tmp/claimprobe/behavioral.disp`](/tmp/claimprobe/behavioral.disp)), and all 11 tests pass. A type is what it does: a member test, plus a few members to challenge functions with. One former covers almost the whole cube:

```
ty := {member, samples} => pair(member, samples)
pi_t := {a, fam} => ty({f} => samples(a).all({x} => returns_in(fam(x), f, x)), samples(fam(samples(a).head)).map({y} => {_x} => y))
arrow_t := {a, b} => pi_t(a, {_x} => b)
forall_t := {fam} => pi_t(universe, fam)
```

Plain functions, polymorphism and dependent types are all `pi_t`. They differ only in what the argument ranges over: values, the universe of types, or numbers. A type operator is just a function from types to types. In other words, the cube's rules become a question of which universes exist. A type has no name; its identity is its tree, compared by hash.

The catch is that a member test only checks samples, so it can refute but never prove. Proofs need rules, and rules have to recognize syntax. So I wouldn't drop syntax; I'd move it. Each former would carry its meaning and its own rule lens, so a new type is a new former, with no central dispatch to edit. This is the tagless-final style. That style solves the same extension problem for interpreters. The engine would then be one rule lens into `pi_t`, not the definition of what types are.

One weak spot: in the probe, the universe's member test is only "is a fork". Making it honest is exactly where Type-in-Type paradoxes appear. finite samples avoid the loop, but they guarantee nothing.

I recommend rebuilding `lib/theories` this way: the formers are the meaning, and each existing checker becomes a lens into them. I haven't started; that needs your go-ahead.

## Analytics for looping and slow programs (subagent report)

What exists:
- Steps and cache figures per whole run, plus `--stats-detail` deltas per top-level item.
- The test harness reports time per file, but steps only for the whole suite.
- There's no per-definition attribution, no growth measure, and no loop detection: a looping run fills memory.

Its top five, by value per cost:
1. **Growth curves.** Step counts on the machine at sizes 1, 2, 4, 8 and 16. Unary numbers make the counts exactly polynomial, so the fit is exact. It measured `dbl` at 52n + 38, `add` at 64n + 1 and `times` at 64n² + 116n, which predicted size 8 exactly. A fitted bound is already a step-bound claim. The cost theory checks it, so it can be evidence for an `.opt.disp` override with no evaluator change.
2. **Loop detection.** If the same application is already open on the evaluator's stack, the run must loop, because evaluation is pure. That would turn out-of-memory into a fast verdict. Whether it stays sound with suspended values is untested.
3. **Steps per definition**, summed from the memo's stored costs with [GHC's cost-centre rule](https://downloads.haskell.org/ghc/latest/docs/users_guide/profiling.html#prof-rules). This shows which definitions deserve an `.opt.disp` override.
4. **Per-test profiles** in the harness. This is mostly wiring.
5. **Recursion that never shrinks** its argument, flagged as a warning, not a proof.

It recommends starting with a step-counting helper next to `total_at`, then the loop check. Its sources, verified by the agent:
- [empirical complexity](https://web.archive.org/web/20260607082244id_/https://theory.stanford.edu/~aiken/publications/papers/fse07.pdf#page=2)
- [algorithmic profiling](https://sape.inf.usi.ch/publications/pldi12)
- [size-change termination](https://arxiv.org/pdf/1005.0253#page=1)
- [loop detection in rewriting](https://lim.univ-reunion.fr/staff/epayet/Research/Resources/tcs08.pdf#page=1)
- [reduction steps as a cost measure](https://arxiv.org/pdf/1601.01233#page=1)

I didn't change the repo.The probes are in /tmp.

## User · 2026-11-02 09:10

let's do 1-3 for analytics and also do the behavioral rewrite

## Claude · 2026-11-02 09:12

I'll take the behavioral rewrite and the growth curves myself. The two evaluator changes (loop detection and steps per definition) are separate Rust and TypeScript work, so I'm handing them to a background delegate to run in parallel.

## Claude · 2026-11-02 09:15

I'm now writing the behavioral core, giving each type former its own value that carries its checking rule, reduction, compilation, and meaning—so the engine avoids a central tag list.

## Claude · 2026-11-02 09:15

The new engine runs. The failures are just the theory files still using the old spec format. I'm porting each one and moving the finite rung onto the shared behavioral types.

## Claude · 2026-11-02 09:17

All 18 pass on the former-based engine. Next: move the finite rung onto the shared behavioral types, and add a test file for those types.

## Claude · 2026-11-02 09:18

The behavioral rewrite is complete with all 19 roots passing. Next, I'll tackle growth curve analytics—computing step counts for sizes 0-5, fitting an exact polynomial via finite differences, and using it as a step bound the cost theory can verify on unseen sizes.

## Claude · 2026-11-02 09:26

The delegate keeps rebuilding the Rust evaluator, which crashed my runs while the file was being swapped. The build is stable at the moment, so I'm rerunning the growth tests.

## Claude · 2026-11-02 09:30

The growth code now runs on a stable evaluator copy, since earlier crashes were caused by the binary being swapped mid-run. I also found that the size-0 base case has a different constant cost, so I'm adjusting the fit to start at size 1.

## Claude · 2026-11-02 09:37

Step counting was the bottleneck. It bisected with unary numbers. Counting one step at a time is about 20 times faster. Rerunning the full growth suite.

## Claude · 2026-11-02 09:37

All 20 roots pass on a stable copy of the evaluator. Since the engine was rewritten, I'm repeating the deliberate-breakage check against the new code.

## Claude · 2026-11-02 09:40

I've finished my half. The behavioral rewrite, the growth curves and the cost-theory link all pass, 20 roots in all. Each of 11 deliberate breaks of the new code is caught. I'm waiting for the delegate's evaluator work, items 2 and 3, before running the full harness and writing the report.

## User · 2026-11-02 09:40

Delegated task node:delegated-task:command%3Amcp%3A02e1fa2c-0678-4b4e-9e6f-8c69c0d161f3%3Adelegate-task%3Ab1f8b320-9ea4-4986-b54c-c72775b833a8 (Evaluator loop detection + per-definition steps) [completed]:
Both features are in, and all the test files pass. I rebuilt the native addon once at the end, so the committed `.disp-test-cache` stamp no longer matches and the next `npm test` will run cold. I didn't touch the cache.

One thing differs from your brief: the loop check isn't a hash set.

**Loop detection**
- **Why not a hash set:** I built the hash set first. Steps stayed identical, but wall time rose 10–15% on confirmer, claim and kernel.test.
- **What it does instead:** `open_frame` in `reduce.rs` compares each newly opened frame against one checkpoint on the spine, the open frame at the largest power-of-two depth below (Brent's cycle finding). That costs one comparison per frame. It catches a loop by depth of about 2·max(μ, p) + p, where μ is the depth where the loop starts and p its length. A hash set would catch it at μ + p.
- **Errors:** `Exhausted` is now `Halt { Budget, Loop }`. On a loop, `apply` returns `u32::MAX - 1` and the TS wrappers throw `loop detected: an application re-entered itself`. Changed: `native.rs`, `ffi.rs`, `rust-eager-native.ts`, `rust-eager.ts`.
- **Soundness:** this reducer is deterministic and every open frame's result feeds the frame below it. Memo hits only skip work that already finished. So a match means `apply(f, x)` contains itself and can never return. The path is the same with and without memo hits, which is why the spine is periodic and the single checkpoint is enough.
- **Gated cases:** none needed a gate, because none of them opens frames. The lazy `force` path, the `tree_eq` and `m_advance` shortcuts, `machine.rs`, and the K/S discards push nothing onto the spine. `wait` is ordinary tree code. This is documented on `open_frame`.
- **Tests:**
  - Rust: ω ω (`S I I` applied to itself) halts with `Loop` in a few steps.
  - Vitest: ω ω and `spin(t)` both throw `loop detected` in under 2s. With the old addon this vitest is OOM-killed at 2 GB.
- **`honest(Trees.as_items, nat_fn, spin, 5)`:** now fails in 0.75s with the loop error. The old addon was OOM-killed at a 3 GB cap after 3.7s.
- **TS reference evaluator:** not mirrored. Its stack mixes frame kinds and `force` re-enters `apply`, so it would need its own list of open frames. Nothing requires the two backends to agree on a diverging program: that one still ends on its step budget.

**Overhead (cold runs, steps identical before and after)**

| File | Before | After |
|---|---|---|
| confirmer | 4.18–4.38s | 4.14–4.46s |
| claim | 3.88–4.0s | 3.99–4.1s |
| kernel.test | 41.0s | 40.7s |

With `--stats-defs` on, kernel.test takes about 47.6s.

**Steps per definition (`--stats-defs`)**
- The counting is in the new `evaluators/rust-eager/crate/src/profile.rs`, hooked where `reduce` opens a frame, closes it, and hits the memo. When the flag is off, the cost is one predictable branch per frame.
- `driver.ts` now reports each binding's arity: its named parameters, falling back to the annotation's parameters, so `rec` definitions get one too.
- `run.ts` labels each binding's handle and prints the top 20 by inclusive and by self steps, with memo hits and misses per definition.
- **Partials:** `apply(f, x)` passes `f`'s label to its result until the arity is used up. A definition's own label always wins. Among passed-on labels, the outermost call wins. That matters because a `rec` handle is itself a `wait` partial.
- `wait` is left unlabelled, so an anonymous `fix` loop counts toward the definition around it.
- **Caveat:** self steps include unlabelled lambdas passed in as arguments, such as `list_all`'s predicate.
- A vitest checks that self steps sum to the total, that partials keep their label, and that recursion isn't double-counted.

```
confirmer (20234897 steps):  inclusive        self            hits  misses
  sapply_s                   19166461 94.7%  18627777 92.1%  13727  47078
  run                        13854818 68.5%      3398  0.0%    105   1429
kernel.test (196068978):
  list_all                  187550901 95.7% 138797354 70.8%     83  74423
  record_mem                108207988 55.2%       480  0.0%     10     35
```

**Test results**
- Rust unit tests: 11/11 pass.
- `eval-rust-eager-native`: 11/11 pass.
- `machine.test`: 12/12 pass.
- `eval-rust-eager` (wasm): skipped, because there's no wasm artifact. I only checked that the wasm build compiles.
- **`test/disp.test.ts` is OOM-killed at 12 GB right after `accessors.test.disp`, with or without `DISP_INDEPENDENT_SESSIONS=1`.** The old addon does exactly the same, so it isn't caused by this change. That next file passes on its own in 10s under 8 GB.
- Instead I ran all 30 `*.test.disp` files one by one through run.ts. All pass and none reports a false loop. The slowest is kernel.test at 44s.

**Not done**
- Memo-cache hits hide the steps of their definitions, so warm runs undercount. The report prints a note and points to `DISP_MEMO_CACHE=0`.
- The TS reference evaluator has no cost centres.

*Uncommitted Session Files?*: `evaluators/rust-eager/crate/src/{profile.rs (new), arena.rs, codec.rs, ffi.rs, lib.rs, machine.rs, native.rs, reduce.rs, tests.rs}`, `src/elab/driver.ts`, `src/elab/sugar.ts`, `src/eval/{rust-eager-native.ts, rust-eager.ts, types.ts}`, `src/run.ts`, `test/eval-rust-eager-native.test.ts`, plus the rebuilt `evaluators/rust-eager/artifacts/rust_eager.node`.

*Automation Opportunity:* a script that A/B-times two addon builds on the same files would replace the manual copy-and-swap timing loops I ran here.

## Claude · 2026-11-02 09:41

The delegate is done. I'm checking its evaluator against my files: every new root, a loop-detection spot check, and a per-definition profile of the type-checking engine.

## Claude · 2026-11-02 09:42

All four pieces are in and tested: the behavioral rewrite, growth curves, loop detection, and steps per definition. Nothing is committed.

## Behavioral rewrite

No term tags are left. A term node is a former plus its kids, and the former is a value carrying its own reduction rule, typing rule, compilation and meaning. A theory is its sort rules plus the list of formers it allows, so adding a type means adding a former. The [classical](~/Projects/disp/lib/theories/classical.test.disp) file shows it: call/cc is one more former, defined in that file and checked by the shared engine, which replaced its separate checker.

Meanings live in [`types.disp`](~/Projects/disp/lib/theories/types.disp), built from one function former. Every checker in [`pts.disp`](~/Projects/disp/lib/theories/pts.disp) is a lens into them, and soundness tests use each type's own challenges instead of hand-picked arguments. The finite rung is rebuilt on the same types, and [`types.test.disp`](~/Projects/disp/lib/theories/types.test.disp) tests them with no syntax at all.

I broke the new code on purpose in 11 ways. One break, an unchecked induction motive, slipped through at first. I added a test for it, and now all 11 are caught.

## Analytics

1. **Growth curves** in [`lib/growth.disp`](~/Projects/disp/lib/growth.disp). Step counts at sizes 1 to 6 are fitted exactly by finite differences. Size 0 is left out because a base case costs its own constant; that's why the first fit failed. The fit predicts unseen sizes exactly, a fit taken on too few points is refuted, and `cheaper` ranks two definitions. In the cost theory, the fitted bound for `dbl` survives search, and the same bound minus one step is refuted.
2. **Loop detection**, by the delegate. It compares each newly opened frame with one checkpoint on the evaluator's stack (Brent's cycle method), at one comparison per frame. A spinning program now fails in 0.5 seconds with "loop detected" instead of running out of memory, and so does `honest` with a looping witness. Overhead is within noise, and none of the 30 test files reports a false loop. The TypeScript evaluator isn't covered.
3. **Steps per definition**, with `--stats-defs`. It already found something: opening `IDEAS.disp` costs 107,000 steps, because its top-level definitions run when the file loads. That is 43% of the MLTT file. Moving `Bool` and `Trees` into a small module would cut that from every theory file. Warm runs undercount, so profile with `DISP_MEMO_CACHE=0`.

## problems

- The full test harness is killed at 12 GB right after `accessors.test.disp`. The delegate saw the same thing with the old evaluator, so it predates this work. Every file passes on its own.
- The rebuilt evaluator invalidates `.disp-test-cache`, so the next `npm test` runs cold and rewrites it.
- While the delegate was rebuilding, my runs crashed when the binary was swapped mid-run. I tested on a frozen copy, then reran everything on the final build.

*Automation Opportunity:* the delegate suggests a script that times two evaluator builds on the same files. I'd add `scripts/mutate.sh` for deliberate-breakage checks; I hand-wrote that loop twice this session.

*Uncommitted Session Files?*: `lib/theories/`, `lib/growth.disp`, `lib/tests/growth.test.disp`, `README.md`; from the delegate: `evaluators/rust-eager/crate/src/{profile.rs, arena.rs, codec.rs, ffi.rs, lib.rs, machine.rs, native.rs, reduce.rs, tests.rs}`, `src/elab/{driver.ts, sugar.ts}`, `src/eval/{rust-eager-native.ts, rust-eager.ts, types.ts}`, `src/run.ts`, `test/eval-rust-eager-native.test.ts`, and the rebuilt `evaluators/rust-eager/artifacts/rust_eager.node`.

## User · 2026-11-02 17:50

/compact

## User · 2026-11-02 17:50

can we use named accessors for claims, i forgor the structure there. Also, any chance its possible to use named records here? Or like, not encoding the name in tc, but just having the syntax that defines the correct accessors in context so they can be used as . syntax function calls?

## Claude · 2026-11-02 17:52

Checking whether disp already has any declaration form that generates accessors, before proposing one.

## Claude · 2026-11-02 17:52

Records only exist when the kernel is in scope—raw files use pairs with hand-written accessors like `ty_claim`, and `x.f` falls back to a module-scope `f(x)`. I'll check types.disp next to name the challenge shapes.

## Claude · 2026-11-02 17:53

No name clashes, so the fields can be bare names (`a.claim`, `s.runtime`) instead of `ty_` prefixes. Applying that to types.disp and the shared challenge shape in claim.disp.

## Claude · 2026-11-02 17:55

I gave claims named accessors and ran the 23 claim, theory and growth test files: all pass. No raw `.fst`/`.snd` reads are left in the claim and type code.

## The structure

A claim has no fields of its own. It is just a function {witness, challenge} => Bool. The structure you forgot is in the values around it, and each one now has named accessors:

- **type** (`lib/theories/types.disp`): `ty(claim, challenges, samples)`, read with `a.claim`, `a.challenges` and `a.samples`.
- **sample**: `sample(runtime, static)`. The runtime face is what a program receives, and the static face is what a dependent type receives.
- **function challenge** (`lib/claim.disp`): `call_with(arg, on_result)` means call the function on `arg`, then challenge its result with `on_result`. This is the same shape for implies and pi_t. So `c.fst.fst` is now `c.arg.runtime`.
- **pair challenge**: `check_first(inner)` or `check_second`, read with `c.on_first` and `c.inner`.
- **lens**: `lens(fwd, back)`, read with `lens_fwd` and `lens_back` as before.
- **verdict**: `refuted(w)`, now read with `v.counterexample`.

The accessors can be plain names with no `ty_` prefix, because `x.f` already falls back to calling the module-scope function `f(x)`. The trees are the same. The only test changes are two expected values, which now read `call_with(...)`.

## Records as syntax

Yes, and it fits what disp already does. The kernel's records put field names into the tree, but the raw files only need the names at compile time. A constructor's signature already lists its fields, so a new `record` keyword before a declaration could generate the rest. The parser would expand it, the way it already expands `rec`:

```
record ty :: {claim : Claim, challenges : List(Tree), samples : List(Sample)} -> Type
```

That line would define `ty := {claim, challenges, samples} => pair(claim, pair(challenges, samples))` plus the three accessors, with the same trees as the hand-written versions. Named calls already work on it, so `ty{samples := [], claim := c, challenges := [t]}` is the same tree as the positional call.

There is one catch. Accessors are module-scope names, so a field can't share a name with a function. The former record in `pts.disp` has fields called `infer` and `meaning`, but those are also names of engine functions, which is why it uses `f_` prefixes.

There's also an upside. Fields at the same position in different records produce identical trees, so two modules that both define `claim` at slot 0 merge cleanly when both are opened. If the slots aren't the same, it's a mistake. The existing duplicate-name check catches that case.

`SYNTAX.typ` plans named slots for variant payloads, and those need the same thing, so one keyword would cover both.

Shall I add the record keyword? If so, I'd convert `types.disp`, `claim.disp` and the former record in `pts.disp` first. Then I'd do the dialectica, graded and grammar files, which still have 29 to 37 raw `.fst`/`.snd` reads each.

*Uncommitted Session Files?*: `lib/claim.disp` and `lib/verdict.disp` are new to the list. Also still uncommitted: `lib/theories/`, `lib/growth.disp`, `lib/tests/growth.test.disp`, `README.md`, and the delegate's evaluator files.

## User · 2026-11-02 22:00

lets do it! although lets also think about potential future fixes to allow field accessors that are disambiguated based on type. Either as like a part of the future interaction between lens type theories and the parser or as just a match on doctype thing

## Claude · 2026-11-02 22:01

Adding the `record` keyword to the declaration parser now (src/parse.ts), next to where `rec` is handled.

## Claude · 2026-11-02 22:01

Parser change works (9/9 on a new record test file). Now converting `types.disp`, `claim.disp` and the `pts.disp` records to use it.

## Claude · 2026-11-02 22:02

Conversions done across `types.disp`, `claim.disp`, `pts.disp` and the files that read them; running the full set of affected tests.

## Claude · 2026-11-02 22:03

The `:=` check fires first, which is a fine error for that input too. Fixing the test to use `record pt` with no annotation instead.

## Claude · 2026-11-02 22:06

Parser, driver, module and guard tests all pass. Updating SYNTAX.typ and checking docs for the old accessor names.

## Claude · 2026-11-02 22:08

I added the `record` keyword, and the record-shaped values in the claim and theory code now use it. Tests pass:
- all 24 affected disp test files (I reran three of them without the cache to make sure);
- the parser, driver, module and guard tests.

## What changed

The parser expands `record ty :: {claim : Claim, challenges : List(Tree), samples : List(Sample)} -> Type` into the constructor plus one accessor per field. The trees are exactly the hand-written ones, and the new `lib/tests/record.test.disp` checks that.
- A `:=` after it is a parse error.
- So is an unnamed field or a missing field list.
- It's documented next to `rec` in `SYNTAX.typ`.

Converted to `record`:
- `ty`, `sample` and the pair challenge in `types.disp`;
- `lens` and `call_with` in `claim.disp`;
- `former`, `node` and `spec` in `pts.disp`.

That deleted about 25 lines of hand-written accessors.

Since accessors live in the same namespace, I changed four names.

- `lens_fwd`/`lens_back` are now `.fwd`/`.back`.
- The former's `infer` and `meaning` fields are now `typing` and `denote`, because `infer` and `meaning` are also engine functions.
- A term node is `node(op, kids)`, with `payload` as a second name for the kids slot, because variables and sorts keep a number there instead of a list.
- The spec's `base` is now `base_sort`, because `cube.disp` already defines `base`.

I left the graded and grammar files alone. Their `.fst`/`.snd` reads are on tagged variants (`pair("Add", pair(a, b))`), which need the named variant slots `SYNTAX.typ` plans rather than records. Most of the dialectica reads are on real pairs (for and, or and exists), where `fst`/`snd` are the right names. Only `d_forall` takes a function challenge, so it now reads `c.arg` and `c.on_result`.

## Picking the accessor by type

Those renames are the cost of every accessor sharing one namespace. There are two ways to pick the field by the receiver's type instead.

**Near term: match on the `::` annotations.** The parser already keeps every `::` annotation, and records now name their type (`-> Type`, `-> Former`). The elaborator could keep a table from type name to field list. When `x.f` hits a name clash and `x` is a parameter annotated `{a : Former}`, it would pick `Former`'s slot. Accessors would be stored per record, so `typing` could go back to being called `infer`.

The catch is that these annotations are never checked. When an annotation is bad, it silently reads the wrong slot. So I'd only use the annotation when two records share a field name. An unresolved tie is an error.

Two limits:
- Lambdas without annotations, like `{f, c} => …`, get no help.
- A chain like `a.samples.head.static` needs to know what `head` returns on a `List(Sample)`. That takes a small unification pass over the annotations, the first real type inference in the raw files.

**Longer term: ask the lens theories.** Instead of reading types off annotations, the elaborator would ask a theory from `lib/theories/` for the receiver's type, using the same `infer` the theories already run. The record type would carry its field names as data on the type, never on values.

The lens part pays off in error messages. A checker is a lens into what the type means at runtime, so when a field read fails, the counterexample comes back through the lens. For sigma_t, it says which half is bad. That maps straight back to a field name in the source. Both versions would use the same field table, so the annotation version can stand in until this one exists.

I'd like to do the annotation version first. Used only on name clashes, it removes the need for renames and errors whenever it can't tell which record is meant.

*Automation Opportunity:* my test runner is still `/tmp/claimprobe/runall.sh`. It runs a list of test files, each memory-capped, and prints time and pass counts. It's worth keeping as `scripts/run-roots.sh`.

*Uncommitted Session Files?*: new this turn: `src/parse.ts`, `test/parser.test.ts`, `SYNTAX.typ` and `lib/tests/record.test.disp`. The first three already had uncommitted edits from earlier work, so their diffs are bigger than my changes. Still uncommitted from before: `lib/claim.disp`, `lib/verdict.disp`, `lib/theories/`, `lib/growth.disp`, `lib/tests/growth.test.disp`, `README.md`, and the delegate's evaluator files.

## User · 2026-11-02 23:12

lets do the near term bit now. Also, see if you can add (if you haven't already) autocomplete as well as inline annotations like rust's that aren't selectable when calling functions with parens. Also, make it so that calling with parens relies on commas for delimitation as opposed to spaces. Commit current session changes first and push to upstream

## Claude · 2026-11-02 23:15

I've asked the playground session to commit its syntax migration and take on autocomplete, hints, and the comma change. Meanwhile, I'll review how the elaborator tracks names to design the type-picked accessors.

## Claude · 2026-11-02 23:18

I'll hold off on the two shared files until the playground session commits, and in the meantime start writing the type-lookup logic in `src/elab/expr.ts` and a new `src/elab/fields.ts`, which no one else is touching.

## Claude · 2026-11-02 23:18

I found the playground session's work was committed locally but not pushed (two commits). I'm stashing my in-progress elaborator edits now so I can commit my earlier session's work cleanly on top, testing it as it will actually land.

## Claude · 2026-11-02 23:19

Pushed: the migration, the Learn page rewrite and my session's work are now on origin/main. Now changing `src/parse.ts` and the driver for the type-picked fields.

## Claude · 2026-11-02 23:20

Works so far. Now undoing the renames that only existed to dodge clashes (`typing`→`infer`, `denote`→`meaning`, `base_sort`→`base`).

## Claude · 2026-11-02 23:20

All 19 theory files pass with the natural names back. Adding tests for shared field names, typed picks, chains and the ambiguity error.

## Claude · 2026-11-02 23:21

Parser tests pass. Now the disp-level tests for the new behaviour, plus a driver test for the ambiguity error.

## Claude · 2026-11-02 23:21

Typecheck clean. Running the wider regression: the kernel tests, examples, and the module, guard and driver tests.

## Claude · 2026-11-02 23:26

Quick check that the tests actually catch a broken resolver: making it ignore the receiver's type.

## Claude · 2026-11-02 23:27

Records can now share field names, and `x.field` picks the right one from the receiver's type annotation. That part isn't committed yet. Before starting it, I committed and pushed everything else.

## Commit and push

The playground session committed its two pieces of work first: the f(x) syntax migration with its playground changes, and the Learn page rewrite. I committed my session's work on top as `fe53c8a97d0a`: the type theories, growth curves, the `record` keyword, loop detection and per-definition step counts. All three commits are now on `origin/main`. Before committing, I reran every theory and lib test, plus the evaluator and parser tests, on exactly what went in.

## Fields picked by type

A `record` accessor is now bound under its qualified name, like `Former.infer`, so two records can have a field with the same name. A field read resolves in this order:

- `Former.infer` names the accessor directly.
- `x.infer`, or a bare `infer`, works when only one record in scope has that field.
- Otherwise the receiver's annotated type picks the record. The type can come from:
  - a `:=>` parameter's `::` annotation;
  - a lambda's own annotation, like `{q : Pixel}`;
  - a block `let` whose value has a known type;
  - a field's declared type along a chain like `l.to.x`.
- If that type names no record with the field and a function of the same name exists, the function wins. An unresolved tie is a compile error, and the error lists all the choices.

That let me undo the three renames from last time. The former's fields are `infer` and `meaning` again, and the spec's field is `base` again. term.op.infer(...) reads the field. That works because `term : Term` makes `.op` a `Former`. Plain infer(...) is still the checker.

The logic is in a new file, `src/elab/fields.ts`, with small hooks in the parser, the driver and the elaborator. `lib/tests/record.test.disp` now covers:
- shared field names;
- typed parameters;
- chains;
- qualified names;
- annotated lambdas.

A parser test checks the error cases. When I broke the resolver on purpose so it ignored the type, two tests failed, so they really check the new behaviour.

Everything passes: the 19 theory files, the lib tests, the three kernel test files (1,562 tests), and the parser, module, guard, driver and machine tests.

## Handed to the playground session

The playground session (<t3-thread://v2/aae7b438-c1c9-40a5-8374-b1c2f0b16538/dabfcc4b-1d9b-4291-8e61-332af1ce3076>) took the editor work and finished it. It's uncommitted and only touches `website/` and `editors/vscode-disp/`:
- Completion after a dot offers record fields first, and `Sample.` offers only that record's fields.
- Parameter-name hints look up a record's accessor before a function of the same name.
- The outline and inline values skip accessors.

I sent it the exact naming and lookup rules so its hints match the compiler.

On commas: it checked, and the parser already works that way. `f(a b)` and `f(g (a))` are parse errors, and arguments are split only by commas, including across lines. Nothing needed changing.

Shall I commit and push the type-picked fields?

*Uncommitted Session Files?*: `src/elab/fields.ts` (new), `src/elab/expr.ts`, `src/elab/driver.ts`, `src/parse.ts`, `test/parser.test.ts`, `SYNTAX.typ`, `lib/tests/record.test.disp`, `lib/theories/pts.disp`.

## User · 2026-11-03 02:22

what's next for the type theories? do we need any cleanup? Can we make the files easier to read? what can we remove?

## Claude · 2026-11-03 02:23

Checking whether disp's `x <- e` block syntax can replace the nested `then_ok(…, {x} => …)` chains in the term engine.

## Claude · 2026-11-03 02:24

Yes, there's real cleanup to do, and most of it is repeated setup code rather than the ideas themselves. I haven't changed anything yet. Here's what I'd do, biggest win first.

## Cleanup

1. **One shared header.** The 23 theory files have 217 `open` lines between them, because each file has to open everything it uses itself. A file that only opens other files passes their names on, so a `lib/theories/base.disp` with the common opens would cut each header to one line.

   There's also a speed problem. Every file opens `IDEAS.disp` for just three names (`NatR`, `Bool`, `Trees`), and IDEAS runs its 24 tests every time it's loaded. That was 43% of an MLTT run. Moving those three names into a small module with no tests would save that time in every theory file.

2. **Merge the cube corners.** The eight corner files are about 20 lines each, and most of that is the header. What each one really adds is one row of the power table plus one to three tests. One `cube.test.disp` with all eight rows would show the lattice at a glance, and the ladder file's two tests fit there too. That removes 8 files. You asked earlier for one file per theory, so it's your call.

3. **Flatten the typing rules in `pts.disp`.** They're nested `then_ok(…, {x} => then_ok(…))` chains, five or six levels deep in the recursion rules. disp's block syntax `x <- e` turns into a call to whatever `eff_bind` is in scope. I checked in a scratch file that it works with a result type like ours. With `go` also dropped (point 4), the lambda rule would read:

```
lam_f := former("Binder", no_contract,
	{sp, ctx, term} => {
		_s <- sort_r(sp, infer(sp, ctx, term.k0))
		body <- infer(sp, cons(term.k0, ctx), term.k1)
		_t <- sort_r(sp, infer(sp, ctx, pi(term.k0, body)))
		ok(pi(term.k0, body))
	},
	{term} => bind_zero(code_of(term.k1)),
	no_meaning)
```

   This needs `eff_bind` defined in `pts.disp` as the result type's `then_ok`.

4. **Drop the `go` argument.** Every former's rules take `go` as their first argument: the checker (or compiler, or interpreter) passed back in so the rule can recurse. But `infer` and `code_of` are already defined before the formers, and `interp` can move up, so the formers can call them by name. That removes a parameter from about 40 lambdas.

5. **Defaults for formers.** Most formers pass `no_contract`, `types_only` or `no_meaning` for the parts they don't use. If `record` kept `:= default` on its fields, a former could name only what it has: `former{kind := "Plain", infer := …}`. That's a small parser change.

6. **Dead code.** Only two things are unused. I'd like to delete half_nat (in the dialectica file). `psnd`, the constructor for taking a pair's second half, is never reached by a test, so I'd add a test for it rather than remove it.

With named variant slots, the grammar and graded files would be better too. Those slots are the planned language feature, though, not a cleanup.

## What's next

- **Point the lens at disp's own checker.** At the moment each checker in the theories is checked against its runtime meaning. The real prize is doing that for the kernel in `lib/kernel/`, which is disp's own type checker. Then search could try to refute the language's real checker, which is where this work pays off for the language itself.
- **Search for programs from types.** `accepts` always finishes, so a search over enumerated terms that learns from each counterexample could find a term of a given type. For example, it could rediscover `church_plus` from its type.
- **More data types in MLTT.** Numbers are the only inductive type so far. The next step is a general data former for lists, trees and the like, each with its own recursion rule.

I'd do cleanups 1 to 4 first, since they're mechanical and the tests pin down the behaviour, then start on the kernel lens. Shall I do the cleanup now?

## User · 2026-11-03 10:30

lets do all cleanup, more datatypes in mltt, then think about how feasible it would be to use the defined type theories to replace the doctypes with actual lens defined types and whether we would need special syntax or contexts around allowed type constructions or something

## Claude · 2026-11-03 10:31

The cleanup and the new data types are a big edit, so first I'm reading every file I'll touch.

## Claude · 2026-11-03 10:32

Checking whether record fields can take defaults; the probe tripped on a syntax detail, so I'm retrying it.

## Claude · 2026-11-03 10:32

Found it: named calls only read defaults from checked `:` annotations, not from `::` doc annotations. Small driver fix so `::` defaults work too.

## Claude · 2026-11-03 10:33

Named calls with defaults now work within a file, which is all the formers need (imports would need module metadata changes; I'm leaving that). Now writing the shared header files.

## Claude · 2026-11-03 10:33

Header swap done; all theory tests still pass. Now rewriting the term engine (`pts.disp`). First checking what outside it depends on the `go` argument.

## Claude · 2026-11-03 10:34

Now the core rewrite. Reading the MLTT test file, since the new data types build on its spec.

## Claude · 2026-11-03 10:34

Writing the new `pts.disp` in one go: the same engine with `<-` blocks, no `go`, defaults on formers, plus a general data-type former.

## Claude · 2026-11-03 10:36

Writing the matching runtime meaning for data types in `types.disp`, then fixing two things I spotted in the draft: a definition order issue and succ's result type.

## Claude · 2026-11-03 10:37

The engine rewrite passes MLTT, System T and the type tests. Updating the classical file's own former to the new shape.

## Claude · 2026-11-03 10:37

All theory files pass. Running a few cold (no cache) with step counts, to confirm and to see what dropping IDEAS saved.

## Claude · 2026-11-03 10:37

Cold runs pass too. MLTT now takes about 168k steps, down from roughly 250k before, mostly from no longer loading IDEAS. Next: merging the eight cube corner files and the ladder file into one.

## Claude · 2026-11-03 10:38

Now the new data types in the MLTT file: booleans, lists of numbers and binary trees, with induction over them.

## Claude · 2026-11-03 10:38

44 of 45 pass first time. The failure is the soundness check on `len`; my guess is the erased program runs past the step budget used when checking runtime meaning. Checking.

## Claude · 2026-11-03 10:39

The erased `len` is taking 49,076 steps on a one-element list, way past the 4,000-step budget, likely because it's comparing argument kinds against "Rec" at runtime. I'll fix this by precomputing a true/false mask at compile time instead.

## Claude · 2026-11-03 10:39

Down to 1,855 steps, well within budget. Rerunning MLTT.

## Claude · 2026-11-03 10:39

All 45 pass. Now breaking the new code on purpose, one change at a time, to confirm the tests catch each break.

## Claude · 2026-11-03 10:40

I found one bug that slipped through—wrong variable numbering in an induction case's type, caused by no existing test covering induction where the motive depends on a recursive argument. I'll add a test for that now: proving that appending the empty list to any list returns the same list, by induction.

## Claude · 2026-11-03 10:40

All eight breaks are caught now. A quick extra round on the rewritten typing rules from the cleanup:

## Claude · 2026-11-03 10:40

Found two more issues: a redundant check in the lambda rule that duplicates the function-type check (removing it), and an unchecked second half of a pair that needs a test added.

## Claude · 2026-11-03 10:41

All caught. Fixing a stale comment in `cube.disp` (it still says each corner has its own file), then the full test run.

## Claude · 2026-11-03 10:41

Everything passes. Cold runs of the two biggest files for step counts:

## Claude · 2026-11-03 10:41

Fast and all passing. The driver tweak (defaults from `::` annotations) could affect named calls elsewhere, so rerunning the kernel and TypeScript suites.

## Claude · 2026-11-03 10:44

All green. Adding a test for record field defaults:

## Claude · 2026-11-03 10:44

Cleanup and data types are done. Before the design question, a quick look at how `pts.disp` reads now:

## Claude · 2026-11-03 10:45

Cleanup and data types are done. Next I'll run a quick test to see if binding `Pi` to the behavioral function type lets disp's existing arrow syntax produce a runtime-checkable type.

## Claude · 2026-11-03 10:46

I did all six cleanups and added general data types to MLTT. The design question has a better answer than I expected: half of it already works with today's syntax. Everything passes, cold and with the cache: the theory files, the lib tests, the kernel tests, and the parser, module, guard and driver tests. Nothing is committed.

## Cleanup

- **Shared header.** Every theory file now opens three files (`base.disp`, `types.disp`, `pts.disp`) instead of 8 to 11. The theories only used `Trees`, `Bool` and the tree enumeration behind them from `IDEAS.disp`. Those now live in a new `lib/trees.disp`, which has no tests. A cold MLTT run went from about 250k steps to 168k (measured before I added the new tests).
- **One cube file.** The eight corner files and the ladder file are now one `cube.test.disp`. A single table at the top shows all eight power rows, followed by each corner's own tests. I deleted the corner and ladder files.
- **Typing rules as blocks.** Every rule in `pts.disp` now uses `x <- e`, and no nested `then_ok` chains are left. Two helpers, `has_type` and `check`, replace the repeated "infer, then compare" and "test, or fail" patterns.
- **No `go`.** Formers call `infer`, `code_of` and `interp` by name.
- **Defaults.** The former record has defaults for the reduction, compilation and meaning parts, so a former only names what it has, like `former{kind := "Binder", infer := binder_rule}`. This needed a small driver fix: named calls only read defaults from `:` annotations, not `::` ones.
- **Dead code.** `half_nat` is gone, and `psnd` now has tests.

Breaking the code on purpose found two more gaps:
- The lambda rule checked its annotation twice, because the function type's own rule already does it. I removed the extra check.
- Nothing tested that a pair's second half matches its type, so I added a test.

All 12 deliberate breaks are caught now.

Even with the data types, the theory code is shorter. It's 57 lines shorter in total.

## Data types in MLTT

A data type is a description: a list of constructors, each a list of argument types, with `"Rec"` standing for the type being defined. `data_formers(desc)` makes its formers:
- the type itself;
- one constructor per case;
- an eliminator (recursion and induction), whose motive may depend on the value. Each case gets the results for the constructor's recursive arguments.

The formers are built from the description, so names play no part. The same description means the same type.

MLTT now has booleans, lists of numbers and binary trees. The tests check:
- flipping a boolean twice is the identity, proved by cases;
- appending the empty list leaves a list unchanged, proved by induction using transport;
- List length and tree size are real programs. The tests run them.
- the runtime meaning only accepts well-formed constructor values, and `len` passes the soundness check.

One snag: the compiled eliminator first took 49k machine steps on a one-element list. It was comparing each argument against the string "Rec" at run time. Precomputing a true/false mark per argument brought that down to 1,855.

## Replacing doc types with lens-defined types

**The cheap half already works.** When a file binds `Pi` to the runtime function type, disp's existing arrow syntax builds a type that can be checked against programs. I tested this:

```
Pi := {a, fam} => pi_t(a, fam)
Nat := nat_t
test judge(Nat -> Nat, {n} => add(n, n)) = "Proved"
test judge(Nat -> Nat, {n} => pair(n, n)).is_refuted = true
```

So a `::` annotation can simply be compiled as an expression and judged against the definition's compiled tree. That gives gradual typing by testing: each annotation comes back Refuted with a counterexample, or Open. The driver needs one hook to do this, switched on per file.

**Context, not syntax.** Which theory a file is checked in should come from what's in scope, the way `dot` and `eff_bind` already work. Whatever `Pi`, `Nat` and `List` are bound to decides which types can be built. A file with only simple types can't write a dependent type, because nothing in scope builds one. Three rules are needed, and none of them is new syntax:
- Free capitals like `A` in `List(A) -> A` mean "for every type A". That only works where the theory has polymorphism.
- A `record` or sum declaration adds its data type to the theory, the same way `data_formers` does.
- Unknown type names (`Claim`, `Verdict` and so on) mean "anything" until someone defines them, which keeps the typing gradual.

The hard part is proofs. Getting Proved instead of Open means translating disp source into theory terms and checking them there. That needs three things the engine lacks:
- checking unannotated lambdas against an expected type (the engine can only infer types);
- a plan for `rec`. MLTT has no general recursion, so those definitions would stay tested only.
- the theories' compiled values matching disp's real encodings. Lists, for example, are pairs ending in a leaf, not `pair(index, args)`.

The lens structure already says how the pieces fit: the runtime type is the spec, and each checker is a lens into it.

Next I'd like to do the hook for the testing half.The hook is small. It would test every annotated definition in the theory files and give `::` a real meaning.

## problems

- `f{a := 1}.x` doesn't parse: a call with braces can't be followed by a dot.
- Named calls with defaults only work within one file, because a function's parameter list isn't passed along when its module is opened. That's enough for formers, which are all in `pts.disp` except call/cc, and that one uses a positional call.
- `lib/trees.disp` copies four definitions from `IDEAS.disp`. I left IDEAS alone because the website shows it. Having IDEAS open `lib/trees.disp` instead would remove the copy.

*Uncommitted Session Files?*: `src/elab/fields.ts` (new), `src/elab/expr.ts`, `src/elab/driver.ts`, `src/parse.ts`, `test/parser.test.ts`, `SYNTAX.typ`, `lib/tests/record.test.disp`, `lib/trees.disp` (new), and `lib/theories/` (new `base.disp` and `cube.test.disp`, the 9 corner and ladder files deleted, the rest edited).

## User · 2026-11-03 17:31

fix the call with braces can't be followed by a dot, put precedence ordering on call. as for type checking, what is judge?

## Claude · 2026-11-03 17:32

First checking that the two changed files contain nothing left over from the earlier deliberate-break runs, then reading how brace calls are parsed.

## Claude · 2026-11-03 17:32

I'll fix this so brace calls join the dot-chain like other operators, letting `.field`, `(…)`, `[…]`, and `{…}` all bind equally tightly and apply left to right.

## Claude · 2026-11-03 17:32

The brace was being parsed as a full atom, so it swallowed `.step` itself. Parsing just the braces there instead:

## Claude · 2026-11-03 17:33

All five pass, including `mk{a := 1}(2).fst`. Running the parser tests and the disp suites to check nothing else parses differently.

## Claude · 2026-11-03 17:34

All pass. Also checking every `.disp` file in the repo still parses (archive excluded):

## Claude · 2026-11-03 17:34

Only the nine files I deleted show up (missing on disk). Everything else parses. Adding tests and a line in `SYNTAX.typ`:

## Claude · 2026-11-03 17:35

Messaging the playground session, since its editor hints share this parser:

## Claude · 2026-11-03 17:36

Fixed: a call with braces can now be followed by more of the chain. Every disp file in the repo still parses, and all the disp test files and the parser tests pass.

A brace call is now one link in the chain, binding as tightly as `.` and a glued `(…)` call, and applied left to right. So `knob{level := 4}.step` reads a field of the call's result, and `f{a := 1}(b).x` works too. In the old parser, knob{level := 4}.step was an error. It applied the brace call once, after the whole chain had been read.

I added tests to `lib/tests/record.test.disp` and the parser tests, and documented the change in `SYNTAX.typ`. I also told the playground session, so its editor hints carry on past the `}`.

## What `judge` is

`judge(a, w)` tests a value against a type's own short list of challenges. It's in `lib/theories/types.disp`:

```
judge :: {a : Type, w : Tree} -> Verdict :=> over(a.claim, w, a.challenges)
```

A type there has three parts:
- a claim: a test that takes a value and a challenge;
- a finite list of challenges;
- some sample members.

`over` runs the claim on each challenge in turn. The first failure gives `refuted(c)`, carrying the challenge that broke it. If every challenge passes, it says "Proved".

For `Nat -> Nat`, the challenges come from the domain's samples: the numbers 0, 1 and 2. Each one runs the function on that sample for at most 4,000 steps and checks the result is a number. So `judge(Nat -> Nat, f)` really means "f quickly maps 0, 1 and 2 to numbers".

That makes "Proved" too strong a word. It's only a proof when the challenges cover the whole type, as with the finite types in `finite.test.disp`, where every member is a sample. For `Nat -> Nat` it's three passed tests, and the honest verdict is Open. The library's own rule in `verdict.disp` says Proved should only come from checking every case of a finite domain, and `judge` breaks it.

For checking annotations, that gives three levels of strength:
- **`judge`** tries the type's own few challenges. It's cheap and good for catching obvious mistakes. It should say Open, not Proved, unless those challenges cover every case.
- **`honest(source, claim, w, budget)`** searches an endless stream of challenges, such as every tree from smallest up, until a budget runs out. It's strong, but slow. At best it also says Open.
- **A theory checker** such as `accepts` in `pts.disp` gives a real proof. But it only works on terms written in that theory. The soundness lens `sound_at` is what ties its answer to the runtime type.

I'd fix the overclaim before building the annotation check. A type would carry a flag saying whether its challenges cover every case. If the flag is false, judge's answer is Open. Function types over finite domains, and booleans, would keep Proved. Finite types are still Proved. Everything over numbers would become Open.

That touches up to 28 tests:
- 14 that expect "Proved" from `judge` or `over`;
- 14 `holds` checks, because `holds` would have to mean "no challenge failed" rather than "Proved".

All the test changes are small.Shall I do it?

## User · 2026-11-03 17:40

is the theory checker in pts using what we discovered before around hypotheses and lenses? (assuming we can work with hypotheses is the fix to the finite domain issue right?)

## Claude · 2026-11-03 17:40

Checking what the repo already says about hypotheses before answering.

## Claude · 2026-11-03 17:41

Partly. The checker in `pts.disp` does reason with hypotheses, but only over terms written in the theory's own syntax, and lenses come in at only one point. `judge`, the side that tests runtime behaviour, uses no hypotheses at all, which is why its Proved overclaims. Yes, hypotheses are the fix.The repo already has a working version.

## What `pts.disp` does

When it checks `lam(A, body)`, it checks the body with a new variable of type `A` in the context. That variable is a hypothesis: "some member of A, unnamed". The recursors also give each recursive argument an induction hypothesis. That's why `accepts` proves things for every number, not just sampled ones.

The hypotheses are variables of a term written in the theory's syntax. So this checker can't check an ordinary compiled disp definition.

The lens appears only in `sound_at`. It ties "the checker accepted this term" to "the compiled program passes the runtime type". The checker itself isn't built from lenses.

## Hypotheses on compiled trees already work

The confirmer in `lib/tests/confirmer.test.disp` is the work you're remembering. It runs the real compiled tree program on symbols instead of values:
- "In" symbols stand for unknown inputs.
- "Rec" symbols stand for what a recursive call returns on a smaller input.

When the program needs a number's shape, the symbol becomes zero or a successor. That split follows the type's list of constructors. Induction is only allowed on a strictly smaller piece of the input.

The verdict is Proved, Refuted (re-run on a concrete value), or Open with a reason. For example, from its tests:

```
test check_by_induction(dbl_step) = "Proved"
test eq_by_induction(dbl_step, dbl_step_add) = "Proved"
```

The first proves that doubling maps every number to a number. The second proves that two different doubling programs agree on every number. Neither one enumerates anything.

Its Proved also follows the library's own rule. `verdict.disp` allows Proved from a shortcut only if it agrees with honest search, and the confirmer's tests check exactly that agreement. That is a lens law, the same shape as sound_at.

So everything fits one picture: the runtime type is the spec, and three checkers are lenses into it.
- **Samples** (`judge` as it is now) can only refute.
- **The confirmer** gives Proved, Refuted or Open on compiled trees, using hypotheses.
- **The theory checker** in `pts.disp` gives Proved on terms written in the theory.

## What connecting it takes

- **Constructor lists on types.** A type in `types.disp` also needs its list of constructors, so the confirmer knows how to split a symbol of that type. Numbers, booleans, trees and the new data types have one. Function types don't: the confirmer can only apply a function argument, never split it.
- **Confirmer first.** `judge` would run the confirmer first. When that comes back Open, it would fall back to samples, which can still find a counterexample.
- **Recursion needs its step function.** The confirmer's induction works on the function before the fixpoint is taken (`fix` ties the knot), and a finished fixpoint gets Open. A `rec` definition is already written as that function, `fix({self, …} => body)`, so the annotation check can pass it along.
- **Honest limits.** Running out of fuel, or recursion that doesn't follow the input's structure, gives Open, never Proved.

The confirmer currently lives in a test file and has its own type descriptions (`ArrowC`, `QuotC`). I'd move its core into `lib/` and make those descriptions the same thing as the types in `types.disp`. Then `judge` gets real Proved verdicts for numbers, and the annotation check can be built on top. That would replace the exhaustiveness flag I proposed. Shall I do that?

## User · 2026-11-03 18:05

why did u write pts without confirmer.test.disp (prior on how type theories should work?)? Also, what do constructor lists on types entail? As for confirmer first: shouldn't confirmer turn a sampling type theory into one where you only need to sample two items (the inductive terms of the input?) - in which case judge shouldn't need to change so long as the challenges cover everything? Also elaborate on recursion

## Claude · 2026-11-03 18:05

Reading how the confirmer's split tables and induction actually work before answering.

## Claude · 2026-11-03 18:07

## Why `pts.disp` ignored the confirmer

Honestly, I went with the textbook approach. You asked for a ladder of type theories of increasing power, and the standard ladder (the lambda cube, System T, MLTT) is defined by which terms you're allowed to write. The cube's corners differ only in which function types their syntax allows, so a checker over written-out terms was the natural fit. The confirmer works on untyped compiled trees, so it can't see that difference. That part still holds.

Where I went wrong was the runtime side. When I wrote `types.disp`, I gave types plain sample challenges, even though the confirmer already did that job better, with symbols. The place for the confirmer was types.disp. I didn't build on it.

## What a constructor list is

It's the confirmer's split table. For a type, it lists every shape a member can have, as a partly known tree with fresh symbols for the unknown parts:

```
table :: {R : Code, child : Tree -> Val} -> Option(List(Val)) :=>
	if (R == NatR) { some([known(t), half_fork(known(t), child("pred"))]) }
	else if (R == TreeR) { some([known(t), half_stem(child("child")), half_fork(child("left"), child("right"))]) }
	else if (R == Bool) { some([known(t), known(t(t))]) }
	else if (R == FalseR) { some([]) }
	else { none }
```

A number's shape is zero or a successor. The successor's predecessor is a new symbol, `pred`.

What adding these to `types.disp` would involve:
- **The list must cover every member.** Otherwise a proof could skip a case.
- **Not every type has one.** A function type, for example, can't be split. If a program inspects an argument of such a type, the answer is Open.
- **It's a fourth field on a type,** next to the claim, the challenges and the samples.
- **The data types already have one.** A data description is exactly a constructor list, with "Rec" marking the recursive holes.

## Confirmer first, or symbolic challenges

You're right, and that's the better way to put it. The confirmer turns sampling values into sampling shapes: zero, and the successor of an unknown `k`. Those two cover every number, so a challenge list made of them covers every case. `judge` keeps its meaning (Proved when every challenge passes), and that Proved becomes honest. Two adjustments are needed:

- **Shapes are refined as the program asks, not fixed at two.** Say a function checks `n < 2`. Then zero and `succ(k)` aren't enough: the run gets stuck needing to know whether `k` is zero. The confirmer then splits again, into `succ(0)` and `succ(succ(k'))`. So how many challenges you get depends on how deeply the program looks, up to a depth limit, after which the answer is Open. `over` would become a search that splits whenever the run needs a symbol's shape. The confirmer already has this as `search_r`.
- **The claim runs on symbols.** A challenge like `succ(k)` can't go through the step-counting machine that runs real trees, because it isn't a real tree. It needs the confirmer's symbolic runner. The symbolic runner's answers are yes, no, need and stuck. The nice part is that a type's claim is itself just a program, so the runner can run the claim on symbols too. No type needs its own symbolic code, only its constructor list.

Concrete samples are still good. When the symbolic run comes back Open, they can still find a real counterexample.

## Recursion

A `rec` definition compiles to `fix(step)`, where `step` is `{self, n} => body`. Running `fix(step)` on a symbol never stops. The body calls `self` on a smaller symbol, that unfolds the body again, and so on forever.

Induction is the rule that stops it. Instead of passing the real function as `self`, the confirmer passes a stand-in, which may only be applied to a strictly smaller piece of the input, such as the `pred` from a split. That call doesn't actually run. It answers with a symbol meaning "f applied to pred, assumed to be in the result type". That is the induction hypothesis. A call on anything that isn't smaller, like `self(n)` or `self(succ(n))`, is refused, and the verdict is Open.

That has three consequences:

- **It needs the step, not the finished function.** Once `fix` has tied the knot, you can't swap the stand-in in for `self`. Since `rec` already builds the step at parse time, the driver can store the step tree next to the definition, the way it stores parameter lists now.
- **It proves termination too.** Every recursive call is on a strictly smaller piece, so the recursion always bottoms out. That's why the result is a real Proved, not just "passed so far".
- **Recursion that doesn't follow the input's structure stays Open.** Other recursion is Open.
  - That covers halving, Ackermann's ordering on two arguments, and general loops.
  - The confirmer has a two-argument version that does induction on the first argument. A measure function could be added later.
  - Samples can still refute these.

This is the runtime twin of `elim` in `pts.disp`. The shapes are the constructors, and the stand-ins are the induction hypotheses for the "Rec" arguments. One constructor list could serve both.

So the plan:
1. Add constructor lists to the types in `types.disp`.
2. Move the confirmer's symbolic runner into `lib/`.
3. Make challenges symbolic shapes, refined as the program asks.
4. Have `rec` keep its step.

`judge` keeps the same meaning throughout. Shall I start?

## User · 2026-11-03 18:15

recursion can be a lens right? Types are currently lenses right? (i.e. the types.disp types should probably be defined assuming the symbolic lens? except ig bool could be optional...?). Lets do 2. elaborate on 3. see question for 4.     Is my intuition here that type theories should just be elaborate stacks of lenses correct and that this can create almost all type theories?

## Claude · 2026-11-03 18:16

Before answering, doing item 2: moving the confirmer's core out of the test file into `lib/`. First, its structure.

## Claude · 2026-11-03 18:16

The core (lines 34–598) is definitions only; tests start at line 620. Moving the core into `lib/confirm.disp` unchanged, with the test file opening it.

## Claude · 2026-11-03 18:16

All 183 pass. A cold run to be sure the cache isn't hiding anything:

## Claude · 2026-11-03 18:17

Several files open `confirmer.test.disp` to reuse its definitions, and they now need `confirm.disp`. Checking them:

## Claude · 2026-11-03 18:17

The README's code examples are synced from `by_example.test.disp`, so I'm regenerating them rather than hand-editing:

## Claude · 2026-11-03 18:18

Telling the playground session about the one-line edit in its area:

## Claude · 2026-11-03 18:20

Source verified. A last regression run over the lib and theory tests after the move:

## Claude · 2026-11-03 18:22

Item 2 is done. The confirmer's definitions now live in `lib/confirm.disp`, and `lib/tests/confirmer.test.disp` keeps only its tests and the example programs they check. All 183 confirmer tests pass, including on a run with the cache off, and so do the other lib and theory tests.

Three other test files reused the confirmer's definitions, so they now open `confirm.disp` too. The README examples open confirm.disp too. I also added one line to the playground's prelude in `website/src/lib/disp/snapshot-build.ts`, and told that session.

## Recursion is a lens

Yes, induction is a lens. It goes from a claim about the step function to a claim about the finished function:
- **Forward:** turn the step into its fixpoint, `fix(step)`.
- **Backward:** turn a challenge for the function (a concrete input `n`) into the shape that covers `n`. In that shape, the hypothesis stand-in replaces `self` on the smaller pieces.
- **The law:** if the step passes every shape using the hypothesis, the fixpoint passes at every `n`.

The law only holds when recursive calls go to strictly smaller pieces. That's exactly the condition the confirmer checks before allowing induction. Without it, search can refute the law.

This also answers your point 4 question. The driver doesn't have to dig the step out of a finished fixpoint: the step is the witness the lens starts from. A `rec` definition gets checked as "the step passes the step claim", and the lens carries that over to the function. The parser already has the step when it reads `rec`, so the driver only needs to record it.

## Are types lenses?

Half right:
- **A type is a claim:** a test of a witness against a challenge.
- **Lenses are the arrows between claims.** That covers checkers, rules like induction, and translations like erasure or the classical CPS translation.
- **Function types are where the two meet.** In Dialectica's implication, a witness of `A -> B` is itself a lens. Forward is the function. Backward says which challenge to put to the argument, given a challenge for the result. That's `implies` in `claim.disp`. `pi_t` is a simpler version where the backward map is fixed: call the function on the challenge's argument.

And yes, the types should be built around the symbolic lens. Going from symbolic to concrete is a lens too: a concrete value is sent back to the shape that covers it, and passing the shape means passing the value. So a type's challenges should be its shapes, and concrete samples are just shapes with the holes filled in.

For a finite type, the shapes are the members. That lens is then the identity, so for Bool the symbolic part is optional, as you guessed.

## Point 3: symbolic challenges, split as needed

`judge(a, w)` would work like this:
1. Start with one challenge: the whole input as a single symbol.
2. Run the claim on it symbolically:
   - **"Yes"** means this branch passed.
   - **"No"** on known values is a refutation, which gets re-run on a concrete value.
   - **"Need this symbol's shape"** means splitting that symbol into each shape in its type's constructor list, with fresh symbols for the holes, then going back to step 2 for each one.
   - **Stuck, out of fuel or too deep** means Open for that branch.
3. Combine the branches. Any refutation wins, and all Yes is Proved. Anything else is Open.

Take `{n} => nat_lt(n, 2)` at `Nat -> Bool`:
- It inspects `n`, so `n` splits into zero and `succ(k)`.
- Zero's answer is true.
- On `succ(k)` it inspects `k`, so that splits into `succ(0)` and `succ(succ(k'))`. Those answer true and false.

That's three branches, all ending in booleans, so the verdict is Proved. A function that looks one layer deep gets your two challenges, and one that looks deeper gets more.

Three kinds of types need care:
- **Function arguments** have no shapes. The symbol can only be applied, which gives a stuck application, and inspecting that comes back Open. Concrete samples still matter here.
- **Dependent types.** A dependent type computes its type from a symbol. If the type family inspects `x`, then `x` is split first, and the value and its type split together.
- **Polymorphism** already has its hypothesis. `abstract_t`'s token is a type-level symbol whose only member is something no program can make up.

## Are type theories stacks of lenses?

Most type theories are claims and lenses. Your intuition is right, and it's a known result in this form. Types as claims and proofs as lenses is Gödel's Dialectica interpretation, phrased in category theory. Moss and von Glehn showed it builds models of full Martin-Löf type theory. They open with "two Dialectica-like constructions for models of intensional Martin-Löf type theory" ([Dialectica models of type theory, LICS 2018](https://arxiv.org/pdf/2105.00283#page=1)).

The theories here fit that picture. The cube corners, System T, MLTT, classical logic via CPS, and graded and affine types are all claims plus lenses.

What lenses don't give you for free:
- **Using a witness twice needs a decidable claim.** The dialectica test file hit this: the contraction lens has to test which challenge fails. Lenses are linear by default, and copying costs decidability.
- **Computation.** The lens law says what must hold, but something has to actually run the programs: normalization in `pts.disp`, the symbolic evaluator in `confirm.disp`, and fuel for both. That is not a lens but the evaluator part.
- **Which hypotheses are allowed.** Examples are induction only on smaller pieces, and the kernel's rules about where a hypothesis came from. These are side conditions that make a lens's law true.
- **Universes.** Claims about claims need levels. `universe_t` currently uses a fixed list of small types.

So a type theory is a choice of claims, a choice of lenses, and an evaluator that can run both, often on symbols.

Next would be points 1 and 3: rebuilding `types.disp` on `confirm.disp` with shapes as the challenges, and checking `rec` through the induction lens. Shall I do it?

*Uncommitted Session Files?*: `lib/confirm.disp` (new), `lib/tests/confirmer.test.disp`, `lib/tests/claim.test.disp`, `lib/tests/by_example.test.disp`, `lib/tests/types_doc.test.disp`, `website/src/lib/disp/snapshot-build.ts`, `README.md`, plus the earlier set: `src/elab/fields.ts` (new), `src/elab/expr.ts`, `src/elab/driver.ts`, `src/parse.ts`, `test/parser.test.ts`, `SYNTAX.typ`, `lib/tests/record.test.disp`, `lib/trees.disp` (new), `lib/theories/`.

## User · 2026-11-03 18:28

Hmmm.... wait... why can't lenses hold the evaluators? Like, isn't the symbolic lens a claim about "running this program under this evaluator with this challenge should give you regular reduction on this space of challenges"? Could we possibly frame induction hypothesis this way too?

## Claude · 2026-11-03 18:28

Checking the repo's own notes on self-reference first, since that's where this leads.

## Claude · 2026-11-03 18:28

The repo already went down this road. Checking the five rule lenses in `claim.test.disp`, especially "generic run":

## Claude · 2026-11-03 18:30

You're right, and I was wrong. Evaluators are not outside the lenses. The repo already builds the symbolic check this way, in `lib/tests/claim.test.disp`, and treats induction the same way.

## The evaluator is a lens

`claim.test.disp` builds the symbolic check from a few "rule lenses". One is "generic run", and its law is: running a program symbolically on a case, then filling in that case's symbols, gives the same answer as running it concretely on any tree that falls in that case. That is almost your sentence. Here it is in use:

```
split_lens := lens({w} => w, case_of)
test certify(sym_eq(id, shift), nat_cases) = "Proved"
test by_search(lens_holds(sym_eq(id, shift), eq_nat(id, shift), split_lens), t, 80) = "Open"
```

- `sym_eq` runs both programs on each of Nat's two cases, using the confirmer's symbolic `run`.
- `split_lens` sends a concrete number back to the case it falls in.
- `certify` proves the symbolic claim, and searching for a counterexample to the lens law finds none.

So the evaluator is the forward half of a lens, and "this evaluator is correct" is that lens's law: a claim like any other. The normalizer in `pts.disp` fits too: "the normal forms match" is a lens into "the two programs run the same".

## The induction hypothesis is a lens too

Same file:

```
ind_holds := {from, to} => {w, x} =>
	if ((NatR(x)) && (not(is_zero(x)))) { if ((from(w, case_of(w, x))) && (to(w, nat_pred(x)))) { to(w, x) } else { true } } else { true }
test certify(ind_eq(dbl_step, dbl_step_add), nat_cases) = "Proved"
```

The backward map hands the hypothesis only the predecessor, `nat_pred(x)`. There's no way to even ask for the hypothesis at `x` itself. So "only on strictly smaller inputs" isn't a separate check; it's built into what the lens can ask for. `research/LOB_AND_CURRY.md` §5.5 makes this point and compares it to Bend's rule that recursion must descend.

## What really stays outside

Not computation. Two things stay outside:

- **The ground.** A claim is a program, and something has to run it. Plain tree-calculus reduction is what "run" means, so it's the one evaluator that can't be a lens. Other evaluators are lenses. That covers the symbolic evaluator, the normalizer, the native Rust evaluator and the memo cache. Each one's law is "agrees with plain reduction".
- **The laws.** A lens law is a claim about every tree. Search can refute a wrong law but can never prove a right one. certify's answer is Proved, and search's answer is Open. Proving the laws inside the system would mean the checker certifying itself, which is what Löb's theorem rules out. `LOB_AND_CURRY.md` §5.4 calls this "the floor". So five rule lenses are proved by hand instead:
  - finite cover (checking every case of a finite list)
  - case split
  - generic run
  - induction
  - composition

  Those five are the whole trusted base.

My last answer was wrong. Of the four limits I listed, two are lenses after all: "computation" is generic run, and "which hypotheses are allowed" is induction. The other two still stand: using a witness twice needs a decidable claim, and universes need levels.

## What it means for the plan

A type theory is claims plus compositions of those five lenses. A checker built only from them is sound for free, because composing lenses preserves their laws. A checker that isn't built that way, like `accepts` in `pts.disp`, is its own lens whose law can only be tested (that's what `sound_at` does).

So here's the better version of points 1 and 3:
1. Move the rule lenses (`certify`, the split lens and the induction lens) out of the test file into `lib/claim.disp`, next to `confirm.disp`.
2. Rebuild `judge` in `types.disp` from them. A type supplies its list of constructors (case split), the claim runs through generic run, and `rec` definitions go through induction. Proved then follows from the five laws, instead of from "every sample passed".
3. Later, rebuild the typing rules in `pts.disp` the same way, so the theory checker's soundness comes from the five hand-proved laws instead of being tested.

Starting with the move and `judge`: Shall I do it?

## User · 2026-11-03 18:38

lets do 1-3, be rigorous, make the code as elegant, find places to delete whatever code where necessary, and try to make the ultimate type-theory generator. After you are done, think about potential ways to like mark lens laws as "assumed" to allow their use as basic blocks of programs that end up in type annotations.

## Claude · 2026-11-03 18:39

Starting with a careful read of `lib/confirm.disp`, since everything builds on its evaluator.

## Claude · 2026-11-03 18:41

The confirmer's type handling is hard-wired: `table` and `judge_as` branch on a fixed set of codes. Reading the rest of it, plus how the tests use those codes, before designing the refactor.

## Claude · 2026-11-03 18:48

The confirmer only supports a fixed set of types, while the theories need dependent functions, pairs, data types, universes, and equality—so I'll review every usage of the current `types.disp` API before redesigning it.

## Claude · 2026-11-03 18:49

Now the two test files that exercise `types.disp` most directly:

## Claude · 2026-11-03 18:49

I'll test whether the confirmer can recognize a recursive definition by pattern-matching it against `fix(step)` and recovering the step—if that works, `rec` definitions get induction for free without touching the driver.

## Claude · 2026-11-03 18:49

Matching works for a plain `fix(step)` and recovers the step. It failed for a fixpoint built inside another function, so I'm narrowing down why:

## Claude · 2026-11-03 18:50

The `fix` match generalizes correctly, since `add` is itself a recursive definition that matches by shape. Now I need to check whether parameter lists with defaults can be exported across module boundaries via `open`, since the type formers depend on calling a record constructor from another file.

## Claude · 2026-11-03 18:50

I found that definitions don't record their parameter lists, so `open` can't pass them on. I'll fix this by recording parameters on each definition, carrying them through the module record, and defining them when opened.

## Claude · 2026-11-03 18:51

Cross-module named calls with defaults work now. Next, the extension point in `confirm.disp`: a code can be a type described by a record of behaviour, so new type formers need no engine changes.

## Claude · 2026-11-03 18:51

My own type-picked field resolution caught a clash: the record field `member` and the list function `member`, used on a list whose type isn't annotated. Renaming the field to `admits`:

## Claude · 2026-11-03 18:55

All 262 tests across the four confirmer-based files pass with the extension point in. Now `lib/rules.disp`: the five rule lenses in general form, and `judge` built only from them.

## Claude · 2026-11-03 18:55

Probing `judge` on the existing built-in types before building the theory types on it:

## Claude · 2026-11-03 18:55

All ten pass on the first try, including induction on `dbl`, two-argument `add`, and `is_even`, with no step functions passed by hand. Now rewriting `lib/theories/types.disp` on top of it:

## Claude · 2026-11-03 18:56

Fixing one gap before moving on: for non-pair values, `known_or` would call a half-built stem "opaque" when it's plainly not a pair. Adding a helper that gives a definite No there:

## Claude · 2026-11-03 18:56

Now updating the term engine's meanings: an environment entry becomes a pair of faces, and equality types compute their sides on symbols.

## Claude · 2026-11-03 18:57

Every theory file needs the confirmer and the rules now, so they go in the shared header:

## Claude · 2026-11-03 18:57

The rules probe still passes under the new header. Now rewriting `types.test.disp` against the new types:

## Claude · 2026-11-03 18:58

Found a loop: `data_t` and `list_t` self-reference in closures that ignore their own parameter, causing the eager evaluator to recurse forever. I'll fix it by having the confirmer pass each type its own code so recursive types don't need to call themselves.

## Claude · 2026-11-03 18:58

29 of 34 tests pass; the failures reveal two expected cases, an honestly Open `reverse` case (since `append`'s type isn't visible to the confirmer), and a data-type case needing debugging. I'll now update `judge` to preserve the reason first.

## Claude · 2026-11-03 18:58

Proved in isolation. The difference from the failing run is that `types.test.disp` also opens `pts.disp`, so rerunning it:

## Claude · 2026-11-03 18:59

Line 42 is the dependent-type test, which fails because the type family can't resolve on the unknown successor case `succ(k)`. I'll fix it by evaluating the family against the partly-known value directly, so it resolves when possible and only splits when necessary.

## Claude · 2026-11-03 18:59

All 34 pass. Running every theory file to see what the new meanings break:

## Claude · 2026-11-03 19:01

I found a soundness issue: polymorphic functions applied to a type argument lose track of which type they were applied to, since type arguments reduce to leaves. I'll fix this by treating universe arguments as symbols so stuck applications still recover the correct abstract type.

## Claude · 2026-11-03 19:01

Three cases remain, two of which are Open polymorphism refutations whose symbolic type argument prevents pinning down a concrete counterexample—I'll fix this with a second pass that substitutes in what programs actually receive at runtime. Now checking what's on test line 39.

## Claude · 2026-11-03 19:02

Grounding the type argument to the leaf just erases type info, but I realize a No on symbols with only unknown type arguments is already a genuine counterexample, since the program never inspects those symbols. I'll refactor the confirmer's search to take the "is this input ground?" check as a parameter instead of duplicating it.

## Claude · 2026-11-03 19:02

One left: `pair(a, a)` returned for a type should be refuted. The universe's own check called a pair of symbols "opaque" when it is certainly not the leaf:

## Claude · 2026-11-03 19:02

All 34 pass. Now the theory tests that used the old sampled soundness. The lambda2 section of `cube.test.disp` first:

## Claude · 2026-11-03 19:03

All cube examples now pass except Church addition, which fails because its stuck term is a chain of nested applications and the confirmer only handles one level deep. I'll generalize the confirmer to walk the full application chain, typing each argument against its domain along the way.

## Claude · 2026-11-03 19:04

Found the bug: the same type built in different contexts produces mismatched trees because unused variables still get captured in the environment, making structurally identical types compare unequal. I'll fix `interp` to trim the environment down to only the variables a type actually uses.

## Claude · 2026-11-03 19:04

All 39 cube tests pass, including Church addition, proved for every type by the five rules alone. Now System T and MLTT:

## Claude · 2026-11-03 19:04

All 39 tests pass, confirming Church addition from the five rules alone. Now moving to System T and MLTT, whose recursion uses eliminators that `judge` can't recognize as recursive definitions, so those will honestly stay marked Open—rewriting the System T soundness block next.

## Claude · 2026-11-03 19:05

All 49 MLTT tests pass, confirming the double-flip identity proof and the refutation of `n + n = n` at `[1]`. Moving on to `finite.test.disp` to demonstrate defining finite types and finite function types via lookup tables.

## Claude · 2026-11-03 19:06

Two remaining issues are real engine gaps, not test problems: finite types should return No for values no member could match, rather than opaque, and stuck applications on splittable symbols should trigger splitting into their tables. I'll fix both in the engine.

## Claude · 2026-11-03 19:06

All pass, and the confirmer's 183 still do. Now `claim.test.disp`: its Nat-only `certify`, case split and induction lens are replaced by the general ones from `lib/rules.disp`.

## Claude · 2026-11-03 19:06

All 20 pass. Now a test file for the rules themselves. Each law should survive search, and a deliberately broken version of each rule should be refuted:

## Claude · 2026-11-03 19:06

`by_search` (search every tree, smallest first) is defined separately in three test files. It belongs with the rules, so it goes in `lib/rules.disp` and the duplicates go:

## Claude · 2026-11-03 19:07

The new `by_search` was broken: `lib/rules.disp` doesn't open `stream.disp`, so `Trees.as_items` silently fell through to a field read instead of the stream method. Adding the open:

## Claude · 2026-11-03 19:07

All tests pass, but I noticed my "cheating" induction law test is vacuous—it's a tautology search can never refute, so it proves nothing. I'll replace it with a meaningful check that the induction law is refuted when its premise lies.

## Claude · 2026-11-03 19:07

Refuted at 1, not 0: `pair(0, 0)` happens to be the tree for the number 1, so it really is a number. Fixing the expectation:

## Claude · 2026-11-03 19:07

All 21 pass. Full regression next: every disp test file, then the TypeScript suites.

## Claude · 2026-11-03 19:09

Everything passes: 2,346 tests across 25 files. Cold runs of the four that changed most, then the TypeScript suites (the driver changed):

## Claude · 2026-11-03 19:11

All tests pass cold, though MLTT is now slower (11M steps vs 0.4M) due to symbolic proof checking. I'll now deliberately introduce breaks to confirm tests catch them, starting by tightening a test so a function argument applied outside its domain must be Open rather than just "not refuted."

## Claude · 2026-11-03 19:15

14 of 16 caught so far. I'll sharpen the remaining two tests: one checking that case split validates its symbols using a malformed successor tree, and another checking that a family's answer stays Open when it builds a type around the unknown number itself.

## Claude · 2026-11-03 19:16

The `by_value` guard mutation is unavoidable since it only matters for non-type family answers, where guarded and unguarded both resolve to Open—so I'll keep the guard as-is and move on to reviewing the new `types.disp` for elegance.

## Claude · 2026-11-03 19:16

Simplifying one redundancy: in four places a separate "is it a symbol?" check comes right before the not-a-pair case, which already handles symbols.

## Claude · 2026-11-03 19:17

All pass. Checking two leftovers: what `cube.disp` uses `holds` for (it now means the judge-based version), and that no theory file still relies on the deleted sampled types.

## Claude · 2026-11-03 19:17

I found that each type former's case-coverage obligation was left unstated, so I'll add it as a law in `lib/rules.disp` along with search tests for every type former with cases.

## Claude · 2026-11-03 19:17

Both pass, and a deliberately incomplete cover is refuted with a member it misses. Final run over all theory and lib tests:

## Claude · 2026-11-03 19:19

I did all three steps. `judge` is now built from the five rule lenses alone, the type theories' meanings use it, and every test passes. That's 22 theory and lib test files (683 tests, cold runs too), the kernel tests (1,562), and the parser, module, guard and driver suites. Nothing is committed.

## 1. The rule lenses are in `lib/rules.disp`

- **The five rules, for any type:** finite cover (`over`), case split (`case_of`, `split_lens`), generic run (`run_law`), induction (`ind_holds`, which now also checks the base case), and composition (`lens_then`). Case split and induction were Nat-only copies in a test file; they now work for any type that lists its cases.
- **A sixth law:** `cover_law` is the promise each type makes that its cases cover every member. It was silently assumed before. Search tests it for every type former, and a type that forgets a constructor is refuted.
- **Cleanup:** `certify` and `by_search` live here now. The Nat-only copies and two duplicate `by_search` definitions are deleted.

## 2. `judge` uses nothing else

`judge(T, w)` gives each function argument a symbol. It splits a symbol into cases only where the program looks at it, and runs the program on the symbols.

- **Recursion:** a `rec` definition compiles to `fix(step)`. `judge` recognizes it by matching the value against `fix`'s shape, recovers the step, and runs the step with the induction hypothesis in place of itself. So `dbl`, two-argument `add`, `is_even`, and `lib/list.disp`'s `length` are proved for every input. There's no driver change and no step passed by hand.
- **Counterexamples:** they come from splitting down to concrete values. A failure where only type arguments are still unknown is genuine: a program that looked at one would have got stuck, and every type reaches a program as the leaf.
- **The generator:** a type is now a record of behaviour: `behaviour{admits, cases, applied, generic, static, types}`. That record is the confirmer's one extension point, and its built-in types are untouched. `types.disp` is rebuilt on it with dependent functions, pairs, data types, lists, universes, abstract types and equality. `finite.test.disp` defines finite types, and function types between them, as ordinary user records; even higher-order claims about them are decided.

## 3. The theory checker, certified by the floor

`certified(theory, type, term)` means the theory's checker accepted the term and `judge` proved its compiled program at the type's meaning.

**Certified:**
- every shared example in the full lambda cube, including Leibniz equality and polymorphism over type families;
- Church booleans, numerals and Church addition. The function arguments stay symbols, and what they build is typed through the stuck applications.
- in MLTT, the proof that flipping a boolean twice gives it back;
- the false claim `n + n = n` is refuted at `[1]`.

**Open now, where it used to say Proved:** anything that recurses through an eliminator. That covers System T's addition and Ackermann, MLTT's `n + 0 = n` and the doubling proof, and list length through `elim`. The recursion there is a fixpoint inside the program applied to a symbol, and `judge` has no lemma for it. The old Proved meant "3 samples passed".

Two limits on this step:
- The typing rules themselves are not yet built from lenses. What comes from the floor is a certificate per accepted term.
- `reverse` stays Open, because its step calls `append` on the induction hypothesis.

## Engine fixes along the way

- **Cross-module named calls:** calls with defaults now work across modules, because the driver carries parameter lists through `open`. This was on last round's problem list.
- **Stuck applications:** one like `m(X)(f)(…)` is typed through its whole chain, and every argument must be in its domain.
- **Splittable functions:** inspecting an application of a function symbol that can be split asks for that split.
- **Polymorphism:** a universe argument is a symbol, and dependent types see a fresh abstract type named by it. So a stuck application carrying that symbol still knows its type.
- **One type, one tree:** `interp` cuts each type's environment down to the variables it mentions, so the same type built in two contexts is the same tree.
- **Recursive types:** each type receives its own code. Before this, the eager evaluator looped building the self-reference.
- **Dependent families:** a family that inspects its argument now runs on the partly-known value like any program.

## Deleted

- `types.disp`'s sampled-challenge machinery and `pts.disp`'s `challenges_at`;
- `finite.test.disp`'s sampled tables;
- the Nat-only rule copies in `claim.test.disp`, and the duplicate `by_search` definitions.

## Checks

I broke the new code on purpose in 16 ways, and 15 are caught. Three of those catches needed sharper tests, which I added. The one miss is a guard in `by_value` whose failure also ends in Open, so no test can see it.

One cost: MLTT's file now takes 11M steps cold (about 2 seconds, up from 0.4M), because it judges proofs symbolically.

## Problems

- **Silent wrong method calls:** in a raw module, `x.f` with no `f` in scope compiles to a field read without any error. It bit me once: `lib/rules.disp` didn't open `stream.disp`, so `Trees.as_items` silently produced garbage and three test files failed in confusing ways. An unresolved method should probably be an error.
- **Stray staged deletion:** `research/AC_IDEA.md` shows as a staged deletion. It isn't mine.

## Marking lens laws as "assumed"

The misses above show where this is needed:
- `reverse` needs `append`'s type;
- System T and MLTT need the recursor's induction rule as a fact about a program;
- every type former has laws (its cases cover its members; it admits exactly its members) that are currently assumed without saying so.

How I'd do it:

1. **Verdicts carry their assumptions.** Proved becomes "proved, assuming this list", and composing proofs joins the lists. Plain Proved is the empty list. Trust then becomes visible per result, like Lean's `#print axioms`, but computed.
2. **Lemmas as typed black boxes in `judge`.** When a known function with a lemma `f : A -> B` is applied to symbols, `judge` treats it like a function symbol of that type: it makes a stuck application typed by `B` instead of unfolding `f`. That's one branch where function symbols already make stuck applications, plus a lemma lookup in `neutral_type`. A proved lemma adds nothing to the list; an assumed one is listed.
3. **Assumptions stay falsifiable.** An assumed law is a claim, so search can keep trying to refute it in the background. A refutation invalidates every verdict that lists it. This is the difference from an axiom.
4. **Annotations become lemmas.** Once `append :: List(A) -> List(A) -> List(A)` is judged Proved, later definitions use it without re-running `append`. That's modular checking, and it's cheaper. An unchecked `assume` needs no new syntax: the parser already accepts a declaration with a head and an annotation but no value. `assume` would be a library decorator like `guard`. And since a type is now an ordinary value, a `::` annotation can compile straight to the claim that gets checked (this worked in last round's probe with `Pi` bound in scope).
5. **The floor itself is a list of assumptions.** Naming the five hand-proved laws makes the trusted page a computed object.
6. **The danger is Löb's.** A lemma used in its own proof proves anything. The induction lens already forbids that within one proof, by only allowing the hypothesis on smaller pieces. Across lemmas, the rule is that the dependency graph has no cycles: the stratification `research/LOB_AND_CURRY.md` describes.

I'd build steps 1 and 2 next. They close `reverse`, and with the recursor's induction rule as a lemma, System T's and MLTT's recursion too.

*Automation Opportunity:* I've hand-written a break-the-code-on-purpose script four times now. A `scripts/mutate.sh` that takes a file and a list of (find, replace, name) triples, runs given test files under memory caps, and reports caught or missed would save that each time.

*AGENTS.md Update?*: Under Misc notes: "In raw modules, `x.f` where no `f` is in scope compiles to a field read without error; when a method call misbehaves, first check that the module opens the file defining `f`."

*Uncommitted Session Files?*:
- **New:** `lib/confirm.disp`, `lib/rules.disp`, `lib/trees.disp`, `lib/tests/rules.test.disp`, `src/elab/fields.ts`, `lib/theories/base.disp`, `lib/theories/cube.test.disp`.
- **Changed:** `src/elab/{expr.ts, driver.ts, literals.ts, state.ts}`, `src/parse.ts`, `test/parser.test.ts`, `SYNTAX.typ`, `README.md`, `lib/tests/{claim, confirmer, by_example, types_doc, record}.test.disp`, `website/src/lib/disp/snapshot-build.ts`, and the rest of `lib/theories/`.
- **Deleted:** the eight cube corner files and the ladder file.

## User · 2026-11-03 22:44

covers, why are we using tagged unions here (?). What is Val exactly? Are we using Meta or Guard here?

## Claude · 2026-11-03 22:44

Checking the kernel's tiers before answering, since the question is whether the confirmer should be using them.

## Claude · 2026-11-03 22:45

Short answer: neither. `lib/confirm.disp` doesn't open the kernel at all. It has its own symbolic evaluator, and that evaluator is essentially a second, independent copy of the kernel's Meta idea.

## What `Val` is

A `Val` is a partly-known tree, the confirmer's own encoding of "a tree with holes in it". It has six variants:

| Variant | Meaning |
|---|---|
| `Known(tree)` | fully known |
| `Sym(type, name)` | an unknown member of a type (an input, an induction result, a pattern variable) |
| `HalfStem(v)` | a stem whose child is partly known |
| `HalfFork(a, b)` | a fork with at least one partly-known side |
| `App(head, arg)` | a stuck application: a symbol of function type applied to something |
| `AssumedFn(...)` | the induction hypothesis, a stand-in for the function being proved, usable only on smaller pieces |

Anything fully known collapses back to `Known`, so equal values have equal encodings.

## Why tagged unions

Two reasons, one deep and one incidental.

- **Deep:** the confirmer interprets tree calculus itself. `sapply_s` re-implements the three reduction rules over `Val`s, because the real evaluator can't run on an unknown. To do that, it has to tell which parts of a tree are known and which are holes, and a plain tree can't say "unknown here". So the holes need a marker, and the tags are that marker. `covers` just walks the same structure: known parts must equal the tree, and each hole must admit the subtree at its position.
- **Incidental:** the raw library has no sum types (`< … >` and `match` need the kernel), so the variants are spelled by hand as `pair("Tag", payload)` with string tags. The kernel's Meta tier writes the same thing as a real sum: `< Conc, Neu, Stem, Fork, Poison, Chain >`. Its `Conc`, `Stem`, `Fork` and `Neu` are the confirmer's `Known`, `HalfStem`, `HalfFork`, and `Sym`/`App`.

## Meta vs Guard

The kernel's checking tiers are records of `fresh`, `apply` and `judge`:

- **Enum / Sampled** try concrete members. That's what `types.disp` used to do with samples.
- **Meta** is a meta-interpreter over that tagged `Value` sum. The confirmer is the same design, written separately: CHECK.disp, then CHECK2, then the confirmer.
- **Guard** is the other design. A hypothesis is an ordinary tree, `make_hyp(ty, history)`: a suspended `hyp_marker` application that carries its type and where it came from.
  - The kernel's walker runs programs on these trees directly. When a program inspects a hypothesis, it gets back a new hypothesis recording that observation (an `Ob` frame).
  - Afterwards, `hyp_ok` replays that history to check each hypothesis was used legitimately.
  - There's no encoding and no tags. Unknowns are real trees whose legitimacy comes from provenance.

So the repo now has three ways to compute with unknowns: Meta, Guard, and the confirmer. Everything I built this round (`rules.disp`, `judge`, the new types) sits on the confirmer.

## Should it move?

I think it should go toward Guard:

- **What gets simpler:** `Val`, its tags, and the confirmer's private copy of the reduction rules would all disappear. `covers` becomes "is this tree an instance of this case", where a case is an ordinary tree containing hypotheses.
- **What stays as it is:** "split when the program looks" becomes "the program observed a hypothesis that has cases". The induction stand-in becomes a hypothesis whose history says "result of a recursive call on a smaller piece", and `hyp_ok` is the natural place to check that it really is smaller.
- **The cost:** Guard lives in the typed kernel, and `kernel.test` alone takes about 40 seconds. The theories are untyped modules that load in about a second. Pulling the whole kernel in would slow every theory file.

Before deciding, I'd check whether Guard's hypothesis mechanism (`make_hyp`, the walker and `hyp_ok`) can be split into its own small untyped module that both the kernel and `rules.disp` open. That's investigation only, no code changes. Want me to do it?

## User · 2026-11-03 22:48

lets do it

## Claude · 2026-11-03 22:48

Starting the investigation: mapping what Guard's hypothesis machinery depends on inside the kernel.

## Claude · 2026-11-03 22:49

Guard is two different things, so I'm checking whether `lib/machine.disp` (the step-budgeted runner) is accelerated natively; that decides one of them.

## Claude · 2026-11-03 22:49

`m_advance` is native: the step-budgeted runner already runs in Rust. That matters for the recommendation. One measurement to ground it: where MLTT's 11M steps actually go.

## Claude · 2026-11-03 22:50

I looked at Guard's machinery, and it can't be pulled out whole. Only its way of representing unknowns is portable, and that part is about five lines. I also found a speedup that doesn't depend on Guard at all. I changed no files.

## What Guard is

It's three separate things:

1. **A representation.** A hypothesis is an ordinary tree, `wait(hyp_marker, payload)`, where the payload holds its type and its history.
   - `hyp_marker` is written so that applying a hypothesis to anything, on the real evaluator, gives back a new hypothesis whose history says "observed with this argument, from this parent". So stuck applications need no interpreter.
   - A partly-known value is just a tree with hypotheses inside it: a successor of an unknown is literally `t(t, h)`.
   - This needs only `wait`, `fix` and `pair` from the prelude. The kernel stores the payload as a record, but a pair would do.
2. **A walker, `walk_with`.** It's another interpreter of the three reduction rules written in disp, much like the confirmer's `sapply_s`.
   - It runs an application natively when neither side contains a hypothesis.
   - It refuses to let a program inspect a hypothesis directly (it marks that run invalid).
   - It turns uses of a hypothesis into recorded observations, and it recognizes when a program uses the type's own eliminator.
3. **Typing those observations.** `neutral_type` and `respond_face` work out what an observation of a hypothesis is by reading the kernel type's description of itself, and `hyp_ok` replays a hypothesis's history to check it was used legitimately. That's the kernel's type system itself (`ShallowType`, the `Row`/`Obs` sums, `case_of`, records).

## Can it become a small untyped module?

Only part 1. Parts 2 and 3 can't be separated from the kernel's type system.

Guard also works differently from the confirmer in a way that matters. It never splits: a program that inspects a hypothesis directly is simply invalid, and programs must go through the type's eliminator. That's the prelude's "dispatch is elimination" rule. The confirmer's main strength has no Guard counterpart: it checks ordinary programs like `nat_le`, `is_even` and `length` by splitting an unknown exactly where the program looks.

So moving `judge` onto Guard would mean giving up the thing `judge` is good at.

## What I'd do instead

1. **Run fully-known work natively.** I profiled MLTT's file: 78% of its 11M steps are `sapply_s` itself, interpreting computations that have no unknowns in them, one step at a time. The step-budgeted runner `m_advance` is already native (`evaluators/rust-eager/crate/src/machine.rs`). So the confirmer can hand any application with no unknowns to it, with the remaining fuel as the budget.
   - It's a small change and easy to measure.
   - One wrinkle: the native runner doesn't report how many steps it used, so fuel can't be charged exactly. A few confirmer tests are about running out of fuel and may need a look.
2. **Adopt Guard's representation, keep the confirmer's behaviour.** An unknown would become a hypothesis tree, and a partly-known value a plain tree containing them.
   - The six tagged forms of `Val` go. With them go the code that keeps their encoding canonical, and the hand-written constructor for stuck applications, which the real evaluator now produces on its own.
   - Equality becomes plain `tree_eq`, and `covers` becomes "does this tree fit this tree with holes".
   - Splitting, induction and the behaviour records stay as they are. The induction stand-in becomes a hypothesis whose history says "recursive call on a smaller piece", which is where a provenance check belongs anyway.
   - This one is large but mechanical. It touches all of `lib/confirm.disp`, plus `lib/rules.disp` and `lib/theories/types.disp`. Many of the 183 confirmer tests compare encoded values like `half_fork(known(t), …)` and would be rewritten.

The repo would still have two interpreters of the reduction rules (Guard's walker and the confirmer's), and the kernel's Meta tier makes three. Merging those is a separate, bigger question that I'd leave for later.

Shall I do step 1, measure it, and then step 2?
