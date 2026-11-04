# Logics as functions on programs

*A T3 Code thread, 2026-10-14 to 2026-10-14: why logic feels odd without computation. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-14 18:14

What does this mean in the context of logics as *something*-valued functions on programs? [image not included] 
Why does it feel so weird to me to think about it without this computational grounding context?

## Claude · 2026-10-14 18:17

I'm checking the math and the primary sources for this. I'll also try the program version of π_r in disp to make sure the example I show actually runs.

## Claude · 2026-10-14 18:18

The workflow is still running: four agents are checking sources and two are trying to poke holes in the math. I'll write up the full answer once their results come back.

## User · 2026-10-14 18:21

wait i didn't mean to do ultracode, continue

## Claude · 2026-10-14 18:22

Here's the answer. I stopped the multi-agent run. One of its agents had already finished checking the main paper, and I checked the second paper myself.

## What the formula says

π_r is a sentence that says "my probability is not above r." The ⌜π_r⌝ is the sentence's own code (its Gödel number, a way of turning a sentence into a number), and a standard trick (the diagonal lemma) guarantees such a sentence exists.

The standard result: for 0 < r < 1, any probability assignment that can see its own values (to within any open interval) must give π_r **exactly r**. If it were above r, the sentence would be false and its probability would collapse to 0. If it were below r, the sentence would be true and its probability would jump to 1. The [Christiano et al. draft](https://intelligence.org/files/DefinabilityTruthDraft.pdf#page=5) proves the mirror-image version (G ↔ P(⌜G⌝) < p): "a reflectively consistent distribution P will assign P (G) = p". I couldn't find which paper your image comes from. Your π_r is that sentence with the inequality flipped, and the answer is the same.

## Read as a [0,1]-valued function on programs

A "logic" here is a function that scores programs. A program can call that function on any program, including itself, through an **oracle** (a black box it can query). The query is "does program M return true with probability above r?"

Then π_r is just this program:

```disp
liar_at := {r} => fix ({self, oracle} => not (oracle self r))
test liar_at (pair 1 2) ({_m, _r} => true) = false
test liar_at (pair 1 2) ({_m, _r} => false) = true
test liar_at (pair 1 2) ({m, r} => tree_eq m (liar_at r)) = false
```

I ran these with `scripts/probe.sh -r`, and all 3 pass in 0.4s.
- **Tests 1 and 2:** any oracle that always gives the same answer is wrong about this program. If it says "yes, above ½", the program always returns false, so its real probability is 0. If it says "no", the program always returns true.
- **Test 3:** the `self` the program passes to the oracle is the program's own code, exactly. In tree calculus, code is already data, so the quote marks ⌜ ⌝ have nothing to do.

The way out is to let the oracle flip a coin when the true value sits exactly on the threshold. [Fallenstein & Taylor](https://arxiv.org/pdf/1508.04145#page=2) define a reflective oracle that way. Their liar machine is `M() = 1 − O(M, 0.5)`, which [asks "the oracle what it will return and then return[s] the opposite"](https://arxiv.org/pdf/1508.04145#page=3). Their verdict: "This is no contradiction". For `liar_at r`, the oracle answers "above r" with probability 1−r, so the program returns true with probability exactly r.

That gives a ladder of what a logic can score programs with:

| Scores | What the liar does |
|---|---|
| true/false, callable from inside | Impossible: tests 1 and 2 above (Tarski, Turing) |
| true/false/"never returns" | The liar just loops forever, so it gets no value (Kripke's idea; I didn't fetch a copy to link) |
| [0,1], with "above r?" queries | Lands exactly on r, and the oracle flips a coin at the tie |

π_r is the test that forces that last design. Questions can only be strict ("above r?"), and the oracle has to be allowed to randomize at the threshold. That's also why the formula is written ¬(P > r) rather than P ≤ r: it literally means "flip the oracle's answer."

disp's types are on the true/false rung: they're recognizers `Tree -> Bool`, checked under a step budget with {refuted, unknown, proven}. π_r is what the [0,1] rung looks like.

## Why it feels weird without the program

1. **Self-reference is a hack in logic but normal in code.** Logic needs a numbering scheme plus a lemma to build a sentence that mentions itself. In code that's just recursion, and in tree calculus it's nothing at all (test 3).
2. **↔ hides a feedback loop.** The biconditional is a still equation with no consistent solution, which reads like a paradox. The program has a direction: predict, then contradict. A feedback loop whose only steady state is a mix is ordinary. The paper itself says agents like this end up in a Nash equilibrium [with "the randomization in mixed strategies coming from the randomization in the oracle's answers"](https://arxiv.org/pdf/1508.04145#page=1). It's matching pennies against yourself.
3. **The two P's are different kinds of thing, but logic uses one letter.** The outer P is a number: how often the program returns true over many runs. The inner "P(⌜π_r⌝) > r" is a yes/no answer that happens *during* one run. In logic you're asked to believe "my credence is exactly r" and also "I give 1−r to my credence being above r." In code that's just "the value is r, and the comparison at a tie was a coin flip."
4. **Logic has to explain the coin flip with infinitesimals.** The paper says that in its models P(⌜G⌝) sits in (p − ε, p + ε), where ε is ["a non-standard infinitesimal"](https://intelligence.org/files/DefinabilityTruthDraft.pdf#page=5). It concludes ["P is "mistaken" about itself, but its error is given by the infinitesimal"](https://intelligence.org/files/DefinabilityTruthDraft.pdf#page=5). That infinitesimal is how the logic side writes the oracle's coin flip. The infinitesimal feels spooky, but the coin flip is boring.
5. **The belief framing puts both roles in one head.** Reading P as an agent's beliefs about its own beliefs asks one mind to be both the predictor and the thing predicted. Code splits that into two parts, the oracle and the contrarian program, and then "equilibrium" replaces "contradiction."

Your discomfort is tracking something real. The logic version squeezes a process (ask, answer, flip a coin at the tie) into a static statement, so the process's behavior shows up as paradox and infinitesimals.

*Automation Opportunity:* the multi-agent run died with the session, and only one of its six agents had finished. For a conceptual question like this one, running `scripts/verify-source.sh -g` directly on the two or three main papers was quicker and used less context than fanning out agents.

## User · 2026-10-14 18:28

Is the following coherent intuition? : I'm imagining this as like a loss landscape [0,1] where the loss function can simulate itself, in reality this is impossible, thus it either diverges, or the loss function has a way to avoid continuing to call itself (finds a nash equilibria) --- in this context an equilibria is just a kind of shortcut that allows you to stop simulating yourself recursively (?)
I assume this isn't unique of probability-valued logics, and boolean-valued logics can suffer too, but can perhaps probability-valued logics allow for more interesting nash equilibria? (i.e. like 50% for things like liar sentences? - encoding the dynamics of the self-simulation?)

## Claude · 2026-10-14 18:30

Mostly yes. Your main idea is right: the equilibrium lets you stop simulating yourself. Three parts need adjusting, and the 50% guess turns out to be a coincidence.

## Adjustments

**1. It's not really a loss landscape; it's a "what would I actually do" map.** Ask: "if my value were x, what would the program actually output?" Call the answer f(x). An equilibrium is any x with f(x) = x, where the graph of f crosses the diagonal. For the liar at threshold r:
- below r, f(x) = 1;
- above r, f(x) = 0;
- at exactly r, the oracle's coin makes f anything in [0,1].

With plain true/false, the graph jumps over the diagonal and never touches it. Allowing anything at the tie fills in a vertical segment, and that segment crosses the diagonal at (r, r). Filling in the jumps like this is exactly what the fixed-point theorem behind both papers (Kakutani's) needs, so every self-referential setup has an equilibrium, not just this one. You can define a loss as |x − f(x)|, but f is a step function, so there's no slope to follow.

**2. Simulating yourself isn't impossible; it just never finishes.** There are three ways to handle "run myself to find out what I do":
- **Actually run it.** It's an infinite regress and never returns.
- **Iterate guesses.** Guess x, see what the program does, set x to that. The liar bounces 0, 1, 0, 1 forever.
- **Demand consistency.** Require x = f(x) and skip the regress. That's the equilibrium.

The third option is your shortcut. It's the same move disp's `fix` makes: a recursive definition means its fixed point, not its infinite unrolling.

**3. The shortcut isn't cheaper, and the program doesn't find it.** The equilibrium is handed in from outside by the oracle, and in general nothing can compute it: ["any coherent P is necessarily uncomputable"](https://intelligence.org/files/DefinabilityTruthDraft.pdf#page=5). It becomes computable in limited cases:
- For a finite set of questions, finding the oracle reduces to finding a Nash equilibrium of a finite game, which gives a ["constructive way of finding such oracles"](https://arxiv.org/pdf/1508.04145#page=4).
- With limited compute, logical induction (a method for assigning probabilities to math statements that improves over time) gets there gradually. For its version of π_r, it assigns ["probabilities that converge on p"](https://arxiv.org/pdf/1609.03543#page=46).

(Small naming note: with one program it's just a fixed point. "Nash equilibrium" is the name when there are several players, like the oracle and the program in matching pennies.)

## Boolean logics suffer too

Yes. On {false, true}, the liar's map swaps the two values, so there's no fixed point. Add "never returns" (call it ⊥) as a third value, and ⊥ becomes a fixed point: the liar's value is its own divergence. So with true/false/⊥, your two branches ("diverges" or "finds an equilibrium") are the same thing. disp's budgeted checker ending in "unknown" is that rung.

## Do probabilities give more interesting equilibria?

Yes, but the 50% isn't the self-simulation's dynamics. The liar lands on **r**, the threshold it's built around; ½ is just the r = ½ case. Naive self-simulation bounces 0, 1, 0, 1, which averages ½ whatever r is, so the equilibrium isn't that average.

It is where *damped* dynamics settle. Move partway toward the response each step: x goes up when it's below r and down when it's above. That converges to r. So the value records the balance point, where the response flips. It matches a slow learner, not a naive self-simulator, which is what logical induction is.

What probabilities add that true/false can't express:
- **An equilibrium always exists.** True/false has none for the liar; true/false/⊥ always has one, but often it's just ⊥.
- **Several equilibria, with stability.** The truth-teller ("my probability is above r") has three: 0, r, and 1. Under damped dynamics 0 and 1 attract and r repels, like a coordination game. The liar has one equilibrium, r, and it attracts. True/false can only say "two consistent answers" or "none".
- **Any equilibrium of any finite game can be produced:** ["for every particular Nash equilibrium there is an oracle that causes the players to behave according to this equilibrium"](https://arxiv.org/pdf/1508.04145#page=2).

Here is the truth-teller in disp, next to last turn's `liar_at`. Both always-the-same-answer oracles are right about it, while for the liar both were wrong:

```disp
teller_at := {r} => fix ({self, oracle} => oracle self r)
test teller_at (pair 1 2) ({_m, _r} => true) = true
test teller_at (pair 1 2) ({_m, _r} => false) = false
```

Both tests pass under `scripts/probe.sh -r`. These two oracles are the pure equilibria, 1 and 0. The mixed one at r needs an oracle that answers "above r" with probability exactly r, and disp has no randomness, so it can't be tested.

So the refined version of your idea: a probabilistic logic stores where the self-reference balances, and whether that balance attracts or repels. True/false can only store whether it balances at all.

## User · 2026-10-14 18:42

What is an oracle exactly? Is it kinda of like an optimization? Just a thing you have to assume gives you an equilibrium? What does it mean in the context of actually implementing these computations, i.e. on a substrate that is linear/reversible with ability to use space / burn information to parallelize / sequentialize things to manage recursion? (i.e. the lattice substrate)?

## Claude · 2026-10-14 18:45

I've confirmed the closed-timelike-curve paper (time-travel loops, physics' version of the same fixed point). Now checking Turing's original "oracle" passage, then I'll write the answer.

## Claude · 2026-10-14 18:48

## What an oracle is

An oracle is a black box of answers that you plug into a program. It isn't a computation. Turing coined the term: suppose ["we are supplied with some unspecified means of solving number-theoretic problems; a kind of oracle as it were"](https://sites.math.rutgers.edu/~zeilberg/akherim/TuringPhd.pdf#page=12), and he added only that ["it cannot be a machine"](https://sites.math.rutgers.edu/~zeilberg/akherim/TuringPhd.pdf#page=13). It's a way of asking "if these answers came for free, what would follow?" In disp terms, it's just the `oracle` argument of `liar_at`.

A **reflective** oracle adds one rule: its answers must be consistent with how programs behave when they ask *it*. That's a fixed-point condition, and the proof that one exists (Kakutani's theorem) doesn't build one. So yes, it's a thing you assume, and the theorem guarantees the assumption doesn't contradict itself.

It isn't an optimization. The oracle is the answer, not the process that finds it, and optimizing or searching is one way to approximate it. An equilibrium also isn't a maximum of anything. It's a state where nothing wants to move.

Physics has the same idea. If time travel were possible, a loop in time would force [**"Nature [to] produce a (probabilistic or quantum) fixed-point of some evolution operator"**](https://arxiv.org/pdf/0808.2669#page=1) (Aaronson & Watrous):
- They note that [**"not every deterministic evolution operator f has a fixed-point: that is just one way of stating the Grandfather Paradox"**](https://arxiv.org/pdf/0808.2669#page=2).
- The grandfather paradox is the liar at r = ½. Its consistent resolution is [**"you are born with 1/2 probability"**](https://arxiv.org/pdf/0808.2669#page=2), because [**"every Markov chain has a stationary distribution"**](https://arxiv.org/pdf/0808.2669#page=2).
- Having nature solve the fixed point for free would give computers exactly the power of PSPACE (every problem solvable with a polynomial amount of memory).

So "assume an oracle" means "assume the world solves the fixed point for you," and that free lunch has a known price.

## On the lattice: three ways to pay for it

A real lattice has no oracle. You replace it with a mechanism, and each mechanism spends one of the lattice's resources.

**1. Space: copies running in parallel.** To answer "does M return true more than r of the time?", run copies of M. Each copy asks the same question about M, so it copies again. The infinite regress becomes a tree of copies, which the lattice already builds through self-reproduction (the S rule's duplicators). Copies draw fuel (empty seats on the lattice) and get it back when the run is reversed. The cost:
- **Depth cutoff:** you have to stop at some depth with a default answer.
- **No convergence for the liar:** the answer flips at every level. A default "no" makes level 1 return true, which makes level 2 return false, and so on. Adding space never settles it. This is your "diverges" branch, just made finite.

**2. Time: one copy, run over and over.** Keep a running count of how often M returned true, and answer each query from it ("above r so far?"). Then run M once more and update the count. This uses a fixed amount of space and unbounded time, and it converges: after n runs the frequency is within 1/n of r. It's the damped dynamics from last turn, and roughly the logical-induction approach.

It's also deterministic. The coin flip disappears, and the mixed equilibrium shows up as a frequency over time instead, like dithering in audio or graphics. Every query lands on the tie (the long-run value is exactly r), where any answer is allowed, so no individual answer breaks the rules:

```disp
liar_at := {r} => fix ({self, oracle} => not (oracle self r))
add := fix ({self, n, m} => if (is_leaf n) { m } else { succ (self (pair_snd n) m) })
mul := fix ({self, n, m} => if (is_leaf n) { zero } else { add m (self (pair_snd n) m) })
frac_le := {a, b} => nat_le (mul (pair_fst a) (pair_snd b)) (mul (pair_fst b) (pair_snd a))
frac_lt := {a, b} => not (frac_le b a)
/// Run the liar n times; the oracle answers "above r?" from the tally (trues, runs) so far.
dither := fix ({self, r, n} => if (is_leaf n) { pair 0 0 } else {
  let tally := self r (pair_snd n)
  let out := liar_at r ({_m, q} => frac_lt q tally)
  pair (if out { succ (pair_fst tally) } else { pair_fst tally }) (succ (pair_snd tally))
})
test dither (pair 1 3) 6 = pair 2 6
test dither (pair 2 3) 9 = pair 6 9
```

These pass under `scripts/probe.sh -r` (4 of 4 tests, 0.5s). The `liar_at` program is unchanged; only the oracle got swapped.

On reversibility: starting from (0, 0), the count after n steps is fully determined by n, so this whole run is effectively a clock. Nothing is erased and no heat is produced. That's special to this closed loop. Once there are inputs or other branches, many different histories end at the same count. Then you either keep the history (the reversible core's footprints, its records of past rewrites) or commit it (erase it and pay heat). Burning information to reuse space, turning parallel copies into sequential reuse, costs real heat only when the history you throw away wasn't redundant.

**3. Entropy: a real coin.** The one-shot version, a single run that returns true with probability r, needs a real random bit at the tie. A reversible lattice has no free randomness, so it has to bring randomness in. The `phys=1` substrate's thermal drive is a natural source, since its forward and back steps are already random (`evaluators/rust-ic-strands/README.md:1488`). Forgetting those bits later costs heat at the edge of the lattice (`research/REVERSIBLE_CORE.md:56`).

**What none of these gives you** is the exact oracle for every program at once. ["Any coherent P is necessarily uncomputable"](https://intelligence.org/files/DefinabilityTruthDraft.pdf#page=5), and the time-travel version is PSPACE-strength. So on the lattice, "use an oracle" really means "choose a currency":

| Currency | What it gets you for the liar |
|---|---|
| Space | Never settles |
| Time | Settles to r, deterministically |
| Entropy | Exactly r in one shot, if you pay for the randomness |

Side note: the same tally code under the full-kernel probe (without `-r`) was killed at 2.1 GB after 56s on a cold cache, while raw mode took 0.5s. That might be worth a look, since test speed matters. I didn't investigate further.

## User · 2026-10-14 22:37

My intuition is that the point of these kinds of logics is to try and reflect the computational nature of belief forming, and then changing and relative nature of belief under computation. Like an agent is a thing that is subject to lattice-like constraints around access to time/space/ (randomness? this one i'm a little confused by, but perhaps agents have a hard time finding sources of randomness? i know human randomness is kinda bad and we have historically had cultures that developed environmental proxies for randomness).       but like what does all this detail around natures of logic (or really, "potentially self-reflective programs that judge things" (?)) actually mean for practical purposes of modeling what an agent is, why agents tend to be made of smaller agents, what the purpose of regularizers are and why regularizers tend to entirely change the nature of what kind of agents exist? Try and find the question I should be asking here and answer that. Make a comprehensive writeup.

## Claude · 2026-10-14 22:48

While the helpers finish, I'm drafting the writeup as a research note, with placeholders where their verified quotes will go.

## Claude · 2026-10-14 22:51

The draft is in `research/NATURE_OF_AGENTS.md`, with the math tables filled in. About two dozen spots are still waiting on quotes from the four source-checking helpers, which are still running. I'll fill those in, run a final check, and then reply with a summary.

## Claude · 2026-10-14 22:57

One of the four source checks is back, and its quotes are in the draft. Its useful corrections: the 2013 Definability paper never frames itself around agents, so I won't claim it does. And the paper claiming a theory can't trust a successor as strong as itself does find workarounds in special cases, so the draft now says that. Still waiting on the other three.

## Claude · 2026-10-14 23:00

Two of the four source checks are now merged into the draft: bounded rationality, phase transitions, and delegation. Waiting on the randomness and subagent checks.

## Claude · 2026-10-14 23:06

Three of the four source checks are merged. Only the randomness one is still running (pseudorandomness, why fixed rules get exploited, human randomness, divination).

## Claude · 2026-10-14 23:17

The draft is complete and every placeholder is filled. Last step: checking that every link in it was actually verified, and fixing formatting.

## Claude · 2026-10-14 23:17

I wrote the writeup as **`research/NATURE_OF_AGENTS.md`** (253 lines). Every link was checked against its source, the two disp code blocks pass (8 of 8 tests), and it's not committed.

## The question I think you should be asking

> **No judge can judge itself exactly. What can it give up instead, and which give-up do the prices make cheapest?**

A "judge" is any program that scores programs: a type checker, a scorer, a probability assignment. An agent is a judge that acts on its own verdicts, so it eventually has to judge itself. The liar shows it can't do that exactly, so every self-modeling agent pays somewhere. Agents differ mainly in *where* they pay, and a regularizer is just a price on a resource. Your four questions follow from that:

- **The menu of payments.** There are six things a self-judge can give up:
  - **exactness:** it knows itself only to within an interval;
  - **determinism:** it flips coins at its own ties;
  - **immediacy:** it learns about itself over time;
  - **wholeness:** it splits into parts that judge each other;
  - **fidelity:** it keeps only a rough model of itself;
  - **self-trust:** it trusts its successors or its own core only weakly.

  disp already pays with self-trust: its trusted core is frozen outside the optimizer's reach.
- **What an agent is.** A boundary, a judge-and-act loop that stays roughly self-consistent at the substrate's prices, and behavior that is cheaper to predict as "trying to X" than by simulating its parts. That last part depends on who's watching, the same way randomness does.
- **Why agents are made of smaller agents.** Six pressures, each enough on its own:
  - **Locality:** decisions only see what has reached them in time.
  - **Self-model size:** no part can hold the whole.
  - **Private histories:** your reversible-core work found that "copies buy private histories", so independent undo needs separate individuals.
  - **Committees:** weighting many strategies by results beats any single bet.
  - **Wiring costs:** charging for connections makes modules evolve.
  - **Coherence:** a committee nobody can exploit still needn't have one utility function. `decision.disp`'s `united` already defines "one agent" as moments with no Pareto improvement left to make.
- **What regularizers are for.** They are prices. A price smooths the judge so a stable answer exists and can be reached. Smoothing with a penalty and smoothing with random noise turn out to be the same operation. A price on information (KL divergence from a default) gives softmax choices. Your planned "quantilize at readback" sits exactly log(1/q) of KL away from its base distribution, so picking q is picking a price.
- **Why regularizers change the *kind* of agent.** The set of stable answers changes abruptly at critical prices. I computed a worked example for the note:
  - **Truth-teller:** a self-confirming sentence answered by a soft judge behaves like a magnet. Above temperature ¼ it has one undecided self; below it, two committed selves.
  - **Liar:** it keeps a single answer at every temperature. Below about ¼, though, naive self-simulation flip-flops, and the sharper the judge, the slower it has to update about itself.

  Compression, clustering, games, inner optimizers and evolved modularity all show the same kind of split.
- **Randomness.** It means bits that whoever is modeling you can't predict. You need it only when something predicts you and profits from that, or when parts must agree while any of them might stall. If nothing is watching you, time can replace it: the tally in the note produces the liar's mixed answer with no random bits at all. Humans are bad randomizers because the same machinery that spots patterns produces the "random" choices. The divination story fits that, but its original version is disputed. What survives is the weaker claim that the device protects deciders from their own patterns.

## Corrections the source checks forced

- The 2013 truth-definability paper never frames itself around agents, so I cite it only for the math.
- The tiling-agents result ("an agent can only trust weaker successors") is the naive reading; the paper finds workarounds in special cases.
- "A simplicity bias favors inner optimizers, a speed penalty disfavors them" is stated as a hypothesis in its source, not a result.
- Moore's divination-as-randomizer idea is contested.
- Hong & Henrich 2021 never discusses divination as randomizing, even though it's sometimes cited for it; Hong 2025 does.

Section 9 lists four experiments that would test the hypotheses on disp and the lattice. I haven't started any of them.

One loose end: the tally code got killed for running out of memory at 2.1 GB after 56s under the full-kernel probe on a cold cache. The raw prelude runs it in 0.4s. I didn't investigate.

*Automation Opportunity:* The source-checking agents found real problems with `scripts/verify-source.sh`:
1. It caches any successful fetch, even when a `.pdf` request was redirected to an unrelated HTML page. A maintenance page and a login page were stored and would report "OK" on every later run; an agent deleted those two cache entries by hand.
2. It doesn't normalize Unicode, so "Löb" fails to match in PDFs that store the ö as two characters.
3. It can't produce section links for LessWrong posts, though LessWrong's table of contents has the heading IDs.
4. It takes only one quote per run, which led to loops of about 40 calls.

I'd fix the first one before the next research pass.

*Uncommitted Session Files?*: `research/NATURE_OF_AGENTS.md`
