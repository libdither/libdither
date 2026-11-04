# Type checkers and Löb's theorem

*A T3 Code thread, 2026-10-17 to 2026-10-17: what a figure means for disp. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-17 07:48

what is this in context of disp, there should be a research on nature of type checkers and lobs theorem here...

## Claude · 2026-10-17 07:49

Still looking: there's no dedicated "nature of type checkers" doc in the repo, but Löb shows up in four places. I'm checking whether another thread was working on one.

## Claude · 2026-10-17 07:51

Found the pieces. Now checking whether the closest existing write-up (in `archive/`) still points at live files.

## Claude · 2026-10-17 07:54

## Is there already a note on this?

No. There's no note on the nature of type checkers anywhere: I searched the repo, git history and the other threads. Löb's theorem comes up in four place, scattered:

- `FOUNDATIONS.md:28`: [P3] "the Löbian ceiling", one paragraph.
- `research/THE_NATURE_OF_ABSTRACTION.typ:262`: "the Löbian wall". The trusted core and the license checker stay outside the optimizer loop.
- `research/NATURE_OF_AGENTS.md` §3 row 6 ("self-trust"), which just points back to the abstraction note.
- `archive/TOWER.md`, section "The Gödel boundary, and what a coherence fixpoint is". This is the most thorough explanation: it separates soundness, consistency and coherence, and keeps a trust ledger. but it's in `archive/`, it's written against the retired kernel, and it cites `REFLECT.md`, which is gone.

probably the note you remember is the TOWER.md section. If not, it hasn't been written yet.

## What the tweet says, stated precisely

Mira's "formulas can only pin down countably many objects" is a little loose. Here is the real step. A countable language has countably many formulas. For every formula ∃x φ(x, ā) whose parameters ā you've already kept, keep one witness. Keep doing that until nothing new is added, and you end up with a countable set. The closing step is the real content. The Tarski–Vaught test says this small set satisfies the same sentences as the whole model. The tweet's "toss everything else out" only works after that closing step. "As far as the theory can tell" means the two model differ, but no formula can see the difference.

## What it means for disp

**1. disp already lives in the small model.** Every value is a finite tree, so the universe is countable from the start. There's nothing to throw away. The throwing out already happened when Jay's tree calculus was picked as the base.

**2. Hypotheses are the "as far as the theory can tell" part.** To check "for all n : Nat", the kernel makes one fresh hypothesis (`make_hyp`) and checks that. That is a Henkin constant: a fresh name standing for a witness. The completeness proof builds its countable model out of those names, and downward Löwenheim–Skolem falls out of the same construction. It only works because code can't tell a hypothesis from a real value, and That is what the kernel's sealing of hypotheses enforces. Sealing is the key. If code could look inside a hypothesis (tree calculus can inspect any tree), "works on a hypothesis" would stop meaning "works for all n".

So a hypothesis of type Nat is basically a nonstandard natural number: the theory treats it as a Nat, but it isn't any actual numeral. The add_zero pin at `lib/kernel/kernel.test.disp:746` shows this:

```
add_zero_motive := {n} => Eq Nat (add n zero) n
test Fn Nat add_zero_motive ({n} => refl) = false
```

`add` recurses on its first argument (`lib/kernel/types.disp:342`), so `add n zero` gets stuck when n is a hypothesis. Without induction, the checker can't rule out an n where the equation fails. That's the same reason Robinson arithmetic (Peano without induction, with addition recursing on the other side) has nonstandard model where 0 + x ≠ x. With `elim_of Nat`, the pin passes. Running a type on a concrete tree is always exact, because nonstandard trees don't exist. The theory only blurs standard and generic values when it reasons "for all n" through a hypothesis. With concrete trees there's no problem.

**3. Skolem's paradox, and where Löb comes in.** This is the most interesting part.

- Inside disp, Cantor's argument says Nat → Bool is uncountable. Viewed from outside, though, Nat → Bool is just countably many tree.
- The textbook way out: a list of them exists, but it isn't in the model. that way out fails for disp.
- disp's checker is itself a disp program. So "the n-th tree the checker accepts at Nat → Bool" (call it g) is a perfectly good disp program.
- What fails instead is giving g a type. To accept g : Nat → (Nat → Bool), the checker would have to know "whatever I accept always finishes". Trusting oneself like that is exactly what Löb rules out.
- And it has to fail. If g type-checked, so would d(n) = not(g(n)(n)). Then d would appear in the list at some position k, and d(k) = not(d(k)).
- So if the checker is sound, d is a function that always finishes, yet the checker has to reject it.

In other words, the two are the same diagonal argument. Skolem's paradox is the view from outside: the set of accepted functions is countable, and you can even list it. The Löbian wall is the view from inside: that list can't be given a type, because typing it means the checker trusting itself.

## Should that become a note?

A `research/NATURE_OF_TYPE_CHECKERS.md` could gather the four places above and add these three points, with checked source links. I didn't link sources in this reply. TOWER.md's Gödel section is the best writing on this in the repo, so it would be the backbone, rewritten against `lib/kernel/`. Want me to write it?

**out of date docs:**
- `archive/TOWER.md` cites the missing `REFLECT.md` and the retired kernel. Move the Gödel section into the new note; the rest can stay archived.
- Part I of `FOUNDATIONS.md` still points at `archive/live-kernel/` for the kernel. The current kernel is `lib/kernel/kernel.disp`. It needs an update, not deletion. There's no need to delete all of it.

*Automation Opportunity:* To check whether a note on a topic exists, I had to grep the repo and search the other threads. An index with one line per note (`research/README.md`, topic → file) would answer that in one read.

## User · 2026-10-17 08:15

what is this in context of disp, there should be a research on nature of type checkers and lobs theorem here... pull before you start investigating to pull in changes from isomorph

## Claude · 2026-10-17 08:15

Rebased local main onto origin/main, which pulled in research/LOB_AND_CURRY.md. Now reading the related claim-layer docs and searching the repo for Skolem/Henkin material.

## Claude · 2026-10-17 08:17

Snippet checks out (the diagonal program passes 4/4 tests). Now I'm getting fragment links for the sources: Löwenheim–Skolem, Skolem's paradox, and nonstandard proofs.

## Claude · 2026-10-17 08:21

Short version: you're living in the countable model already. In disp, the Löwenheim–Skolem theorem costs nothing. What matters is the two things next to it. Skolem functions are the shape of disp's claims, and nonstandard models are exactly what the verdict "Open" (not settled either way) guards against.

**Pull first.** Plain `git pull --ff-only` refused because local and upstream had diverged. So I fetched and rebased your 6 local `rust-ic-strands` commits onto the 3 new upstream ones. Nothing is pushed, and `main` is 6 commits ahead. The note you meant, `research/LOB_AND_CURRY.md`, came in with that, along with new claim code in `lib/claim.disp`. It's today's note.

### What the tweet says, corrected

Downward Löwenheim–Skolem says this: a first-order theory with countably many symbols that has an infinite model also has a countable one. The stronger form: inside any model sits a countable piece that agrees with the big model on every formula ([SEP](https://plato.stanford.edu/entries/modeltheory-fo/#Elem)).

Mira's explanation is half right.Formulas don't pin down objects. What's countable is the set of witnesses the formulas ever ask for. "Toss everything else" isn't correct either. You keep exactly what's closed under witnesses (the Skolem hull) and toss only what's outside that:

1. Start from any countable set S.
2. For every formula `∃y φ(x̄, y)` and every tuple x̄ from S, add one witness y.
3. Repeat forever and take the union.

Each round adds countably many thing, therefore the result stays countable. The Tarski–Vaught test says why that agrees with the big model. A subset is as good as the whole exactly when every "there exists" whose inputs come from the subset has its witness inside the subset.

### In disp terms

**1. Nothing to toss.** Every disp value is a finite tree, therefore disp's universe already is the countable model. It's a model built out of syntax, the same kind Henkin's completeness proof builds. There's nothing to throw away.

**2. Skolem functions are the shape of a claim.** In `lib/claim.disp` a claim is `{witness, challenge} => Bool`, and it holds when some witness passes all the challenges. `CLAIMS_OVER_TREES.md` §9 turns "for every x some budget n" into "some bound function, for every x". that is Skolemization word for word: the Skolem function is the witness. The back map of a lens (the `F` in the pair `(f, F)` that `implies` takes) is the other half, a counterexample function in the style of Herbrand. Gödel's Dialectica, which §9 cites, is those two together: Skolem going forward, Herbrand coming back.

**3. The hull is the source of challenges.** `honest` only ever looks at the trees in its challenge stream, therefore its verdict already ignores the rest of the universe. Tarski–Vaught then becomes a property of the source: if the claim fails somewhere, some challenge in the source shows that. `all_trees` in `lib/tests/claim.test.disp` has this property trivially. The case-split lens behind `certify` shrinks the hull to a finite list for one claim. The lens law sends every counterexample back to a case. Löwenheim–Skolem's hull serves every formula at once and is countable; disp's serves one claim and can be finite. this is an analogy, not a proved correspondence.

**4. Skolem's paradox is a short program.** inside disp, nothing can list every member of `Nat -> Bool`:

```disp
diag := {e, n} => not (e n n)
e_eq := {i, j} => tree_eq i j
test e_eq 3 3 = true
test diag e_eq 3 = false
```

This passes under `scripts/probe.sh -r`. Whatever list `e` is, `diag e` disagrees with entry k at position k. outside disp, `Nat -> Bool` is a set of trees, so it's countable. SEP states the paradox as ["from one perspective, m̂ looks uncountable, while from another perspective, m̂ is clearly countable"](https://plato.stanford.edu/entries/paradox-skolem/#note-8). The answer changes between inside and outside.

disp also shows the place of the missing list. `all_trees` lists every member, but with junk mixed in (functions that don't halt on some input). Dropping the junk means deciding "halts on every Nat". That's the level `CLAIMS_OVER_TREES.md` §3 says search can neither confirm nor refute (Π2: "for every input, some step count"). So "uncountable inside" means "can be listed only with junk, and the junk filter is Π2". Constructivists call this *subcountable*.

### The link to Löb

The nonstandard model is Löwenheim–Skolem's sibling, and that is the place where Löb's theorem lives.

- If a theory doesn't prove A, Löb's theorem says it doesn't prove "□A → A" either. So some model has □A true and A false. That model holds a "proof" of A whose length is one of the ["'infinite' non-natural numbers after the natural numbers"](https://plato.stanford.edu/entries/goedel-incompleteness/#IncNonStaMod), and the model believes the length is finite. Downward Löwenheim–Skolem lets that model be countable. The size is real.'Finite' is the fake part.
- `LOB_AND_CURRY.md` §3.3 already has the program version: a member of □A is a tree that *says* a run lands. A nonstandard proof is a run that "lands" at a step count past every budget.
- disp's verdicts refuse to live in any nonstandard model. Proved needs a run that really finished, and refuted needs a witness that re-runs. There are no fake proofs. Open is exactly the place where the standard model and a nonstandard one could disagree.
- For claims of the form "this run lands", the match is exact. If the claim is true, search finds the landing, just as arithmetic proves every true claim of that kind. If it's false, search stays Open forever, just as a false claim of that kind can still hold in some nonstandard model.

So Mira's "a valid model as far as the theory can tell" and disp's Open are one boundary seen from two sides. The theory can't tell the intended model from the hull or from a nonstandard model. The honest checker can't tell "lands after every budget" from "never lands". It's the same boundary.

Nothing else in the repo mentions Skolem, Henkin or Löwenheim. If you want, I can write this up as a short section of `research/LOB_AND_CURRY.md` (working title: "Models: hulls and fake proofs"). I haven't changed anything.

*Automation Opportunity:* `git config pull.rebase true` would make a plain `git pull` do the fetch-and-rebase in one step when local and upstream have diverged. Here that took two manual steps after the refusal.

## User · 2026-10-17 17:32

I have an issue that when I heard explanations use tons of logic or math terms, I have trouble actually dereferencing what they mean in terms of physical computation. I ideally want to ground everything in physical computation here. Can this be done? Like for example, can we think about DLS as like a statement, i.e. a function on trees, and think about what it means solely in that context, like how is "uncountable" even defined here in terms of like a disp type theory? Does it have a computational interpretation? Non-termination? something else?

## Claude · 2026-10-17 17:37

yes, we can ground it, and it actually gets simpler. Every logic word becomes a game made of finite runs. Size words become "which kind of lister can you beat". "Uncountable" doesn't mean more stuff: members of `Nat -> Bool` are trees, so they sit inside the countable set of trees. It's a listing problem. No program can list only the members. The reason is computation that doesn't stop.

### The dictionary

| logic word | what physically happens |
|---|---|
| a test | one run that stops with true or false |
| "some x" (∃) | I hand you a tree |
| "every x" (∀) | you pick any tree to throw at it |
| "every x has some y" | I hand you a program that answers each x |
| "true", for an "every" claim | no round ever fails. You can never watch that happen; you get a certificate or Open |

Logic is a game. The last row is the one place where logic stays bigger than physics. that is the Löb floor (the hand-proved rules every certificate rests on) from `LOB_AND_CURRY.md` §5.4.

### Size words are games against listers

These claims use the `{witness, challenge} => Bool` shape of `lib/claim.disp`. With `list.disp`, `verdict.disp` and `claim.disp` opened, they pass under `scripts/probe.sh -r`:

```disp
// infinite: given any finite list of trees, wrap the list in one more node; no entry can be that big
infinite := {d, l} => not (l.member(d l))
test over infinite ({l} => t l) [[], [t, t t], [t t t, [t]]] = "Proved"
// uncountable: given a lister e and a position n, the diagonal differs from entry n at input n
diag := {e, n} => not (e n n)
uncountable := {d, en} => not ((d en.fst en.snd) == (en.fst en.snd en.snd))
e_eq := {i, j} => tree_eq i j
test over uncountable diag [pair e_eq 3] = "Proved"
```

- **Infinite.** You show me a finite list, and I show a tree not on that. The winning program wraps the list in one more node. Every entry sits inside the list, so all entries are smaller than the wrapped tree.
- **Uncountable.** You show me a lister (a program from positions to `Nat -> Bool` functions) and a position n. I show a function that differs from entry n at input n.
- **Countable.** The roles flip. I show a lister, you name any member, and I say at which position it comes out. For `Nat` the lister is `nats` in `lib/stream.disp`, and n comes out at position n.

It's the same game. Infinite and uncountable are one game played against two kinds of lister: finite lists and infinite ones. Size is difficulty (of listing).

### Where non-termination comes in

From outside, listing all members of `Nat -> Bool` is easy: `all_trees` in `lib/tests/claim.test.disp` lists every tree, members included. The catch is junk. Most trees aren't functions that give a Bool answer on every Nat. Dropping the junk means checking "halts on every Nat", which takes infinitely many runs that must all finish. No program can run that check to the end, therefore no program lists only the members.

Now run `diag` against the junk lister. `diag e` is itself a tree, so it sits at some position k in the list. Round k asks for `diag e k`. That is `not (e k k)`, which is `not (diag e k)`, which asks for `diag e k` again. The computation never stops.

So the diagonal doesn't break the junk lister. It makes new junk: a function that loops at its own position. that is Turing's proof that halting can't be decided, step for step. This is the important part.

Here is Skolem's paradox (the countable model that says "uncountable") in disp terms. outside means you may wait forever on infinitely many runs at once. inside means every answer must arrive after finitely many steps. "Uncountable" is the gap between those two, and that gap is non-termination.

### DLS as a function on trees

The Skolem hull is a short program. one round runs every witness program on everything kept so far:

```disp
// with list.disp opened
grow := {ws, kept} => (kept.append(ws.map({w} => kept.map(w)).concat)).dedup
test (grow [succ] (grow [succ] [0])).length = 3
test (grow [succ] (grow [succ] [0])).member(2) = true
```

Repeat it forever and you get a stream. Anything a program emits one at a time is countable, so the hull is countable.

Why can't the theory tell the rest is gone? Every "some y" it asks about hull trees gets answered by a witness program. The hull holds every answer those programs give. therefore no question ever needs a deleted tree. It's like garbage collection. Keep what's reachable from the roots along the pointers programs follow, and nothing running can notice the rest is gone. For example, the hull of `[0]` under `succ` is `nats`, the "generator" of `CLAIMS_OVER_TREES.md` §4. A claim about `Nat` fails on `nats` exactly when it fails on `all_trees`.

### What the grounding throws away

Classical DLS lets witnesses be any function, not only program. The axiom of choice picks one even when no program can find that. Physically, a blind search for a witness stops if one exists and runs forever if not. When the claim stacks more "every/some" layers, even that isn't enough. therefore the physical version of DLS is nearly trivial, and the hard part of the classical theorem is exactly the non-physical witnesses. The physical part is easy.The hard part isn't physical.

The nonstandard models from my last reply ground the same way. one is a world that contains "a run that finished after infinitely many steps". No tree is such a run. It exists only as a belief held without evidence, and disp's Open is the refusal to hold that.

### A stale doc

The code example in `research/CLAIMS_OVER_TREES.md` §3 no longer runs. `everything`, `within`, `accepts`, `NatS`, `for_all` and `exactly` aren't defined anywhere in the repo. I'd replace it with a §9-style version (`honest` over `all_trees`) rather than delete the section, since the text around that is still correct.

If it's useful, the three snippets could become `lib/tests/size.test.disp` plus a short doc section. I haven't written anything.

*Automation Opportunity:* `scripts/probe.sh -r` only opens the prelude. Using `lib/claim.disp` in a probe needs hand-written absolute `open use raw` lines for it and its dependencies. A flag like `-u claim.disp` that adds them would save that step every time.
