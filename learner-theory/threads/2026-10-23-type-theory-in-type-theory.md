# MIRI's type theory in type theory

*A T3 Code thread, 2026-10-23 to 2026-10-23: what the outputs mean for disp. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-23 20:04

Can you figure out what ever came from MIRI's type theory in type theory project? https://intelligence.org/2015/07/18/targets-1-and-2-growing-miri/ [image not included]

## Claude · 2026-10-23 20:04

The blog post describes the project concretely: writing the type of Agda programs *in* Agda, so a dependently-typed language can quote, manipulate, and typecheck programs in itself — a concrete setting for studying self-modifying/self-reasoning agents. Now let me trace what actually came out of it.

## Claude · 2026-10-23 20:05

The generic search surfaced mostly unrelated work. Let me look at MIRI's actual publication list and the fundraiser outcome, plus the Agent Foundations Forum where this line of work lived.

## Claude · 2026-10-23 20:05

Key leads: the Aug 31, 2015 post says Jack Gallagher was hired as an intern to start the formalization, and MIRI's 2016-in-review later admits the dedicated type-theorist hire was delayed. Let me get the details of both, and trace Gallagher's work and any descendants.

## Claude · 2026-10-23 20:06

Found the core artifact: the Gross–Gallagher–Fallenstein Agda formalization of Löb's theorem. Now let me nail down its fate (published vs. draft) and MIRI's own account of what happened to the project after 2016.

## Claude · 2026-10-23 20:06

The picture is nearly complete. Let me confirm the March 2016 job posting's scope and the status of the Löb pearl (it looks like an unpublished ICFP 2016 submission), plus what's in the tt-provability repos.

## Claude · 2026-10-23 20:07

I have the full arc now. Per repo guidance, let me fetch-verify the primary-source links before writing this up.

## Claude · 2026-10-23 20:07

One more verification of the main artifact (the paper PDF) itself:

## Claude · 2026-10-23 20:08

Quick note first: I can't view the attached image in this mode, but I fetched the blog post directly, so nothing is lost — the image is a screenshot of that same page's "Project: Type theory in type theory" section.

## What the project was

MIRI wanted to write the type of Agda programs *in* Agda — so a dependently-typed proof assistant could quote, manipulate, and typecheck programs written in its own language. That would let them study self-modifying/self-reasoning agents as actual lines of code instead of whiteboard logic, which was their angle on the "Löbian obstacle" (the theorem that makes a proof system's trust in itself surprisingly hard). Their words: ["nobody has yet written (e.g.) the type of Agda programs in Agda"](https://intelligence.org/2015/07/18/targets-1-and-2-growing-miri/#agda) — the promised deliverable was 1–2 full-time type theorists.

## What actually happened

- **The fundraiser succeeded** — $632k, past the $500k level that included this project.
- **But instead of hiring type theorists, they got an intern.** In Aug 2015 MIRI ["brought Jack Gallagher on as an intern to begin formalizing in type theory certain tools that MIRI has developed"](https://intelligence.org/2015/08/31/final-fundraiser-day-announcing-our-new-team/#wp-custom-css) (code in his [tt-provability repos](https://github.com/GallagherCommaJack/tt-provability)).
- **The one real artifact:** [Gross, Gallagher & Fallenstein, *Löb's Theorem: A Functional Pearl of Dependently Typed Quining*](https://jasongross.github.io/lob-paper/nightly/lob.pdf#page=1) — a machine-checked Agda formalization of several variants of Löb's theorem, using an inductive-inductive encoding of the language's syntax. Its punchline is negative and important: in total languages that validate Löb's theorem, [typed self-interpreters are impossible](https://jasongross.github.io/lob-paper/nightly/lob.pdf#page=1) — i.e., it machine-checked the exact obstacle the project was trying to engineer around. It was [submitted to ICFP 2016 and never published](https://people.csail.mit.edu/jgross/personal-website/jason-gross-drafts.html#lob-paper); it still lives only as a draft + [GitHub repo](https://github.com/JasonGross/lob-paper).
- **A sibling result in the same self-reference program:** [Fallenstein & Kumar, *Proof-Producing Reflection for HOL*](https://intelligence.org/files/ProofProducingReflection.pdf) (ITP 2015) — getting HOL4 to reason about HOL4 proofs, the classical-logic version of the same idea.
- **The full-time hire never happened.** MIRI posted the [job ad in March 2016](https://intelligence.org/2016/03/18/seeking-research-fellows-in-type-theory-and-machine-self-reference/) (noting that the then-existing attempts — James Chapman's TT-in-TT, Brown–Palsberg's System-U self-representation — "don't yet give us the tools we need"), but by March 2017 they admitted ["we're delaying moving forward on a type theorist hire"](https://intelligence.org/2017/03/28/2016-in-review/#5). The posting was quietly killed years later — it now carries a 2022 update: "We are not actively seeking to fill this role at this time."
- **No type-theory paper ever appeared in MIRI's publication list** (before or after), so the project's output ends with the 2016 Löb pearl draft.

## Why it fizzled

Two years later MIRI's own review says the self-trust problem got *solved a different way*: logical induction (Sept 2016) delivered self-referential reasoning with self-trust properties without needing any of this type-theoretic machinery. Combined with Open Philanthropy's harsh 2016 reviews of the agent-foundations agenda and MIRI's pivot toward machine-learning alignment (and eventually away from agent foundations entirely), there was no internal champion left for the tooling project.

## The goal outlived the project — elsewhere

The gap MIRI flagged was real, and the proof-assistant community filled it a few years later for its own reasons: Abel, Öhman & Vezzosi's ["Decidability of Conversion for Type Theory in Type Theory"](https://www.cse.chalmers.se/~abela/popl18.pdf#page=1) (POPL 2018) built a verified Agda conversion checker in Agda, and MetaCoq verified Coq's own kernel inside Coq. Jason Gross (the Löb pearl's lead author) personally carried the thread forward — his CV lists work on "MetaCoq Quotation: Partial Work Towards Löb's Theorem." So the tools MIRI wanted now exist; they just came from Inria/Chalmers/MIT, with no MIRI involvement, and the "programs reasoning about similar programs for AI safety" motivation was dropped along the way.

**Short version:** the project produced one unpublished-but-solid Agda formalization of Löb's theorem (which confirmed the obstacle was real), never made the promised hires, was quietly shelved by 2017, and the underlying tooling goal was eventually achieved by the type-theory community independently.

## User · 2026-10-23 22:10

relation to this project? (disp)

## Claude · 2026-10-23 22:11

Close relation — disp is essentially building the thing MIRI's project was a proposal *for*, but taking the exact path MIRI's tooling couldn't.

**The shared premise.** MIRI's pitch was "nobody has written the type of Agda programs in Agda" — a dependently-typed language whose programs can be quoted, inspected, and typechecked *inside itself*, so self-referential reasoning happens in real code. disp's `GOALS.md:8` states the same requirement verbatim: *"Programs are data (to enable defining type checkers in the language itself),"* and the README's first sentence is the delivered version: a dependently-typed language on tree calculus "whose programs can inspect other programs," where the checker is an ordinary disp program and `Type` even typechecks itself.

**Where they fork — the obstacle.** The one durable artifact of MIRI's project (the Gross–Gallagher–Fallenstein Agda pearl) machine-checked the bad news: in a *total λ-based* type theory validating Löb's theorem, typed self-interpreters are impossible. That's why "Agda in Agda" stalled and why the eventual fulfillments (MetaCoq, Lean4Lean — both already cited in `FOUNDATIONS.md` §3's lineage) verify a kernel *relative to a trusted anchor* rather than achieving genuine self-interpretation. disp's bet is to route around that result at the substrate level: types are NuPRL-style predicates over raw trees in an untyped universe (`FOUNDATIONS.md` §2), and Jay's tree calculus ships a self-evaluator *without Gödel numbering or quotation* — i.e., the missing tooling MIRI wanted to fund is disp's starting point, not its deliverable.

**The Löbian ceiling doesn't vanish, it relocates.** This is `FOUNDATIONS.md`'s recurring principle [P3] and its open make-or-break question Q5: whether the claim-layer checker can self-verify "without a *growing* external anchor," and whether kernel sealing (unforgeable hypotheses) survives on a substrate where any program can be inspected — the reflection-vs-sealing tension (§4, open problem K3) is the same shape as MIRI's "can a verifier trust a replacement verifier."

**Different endgame, same family.** MIRI wanted self-reference for agent-foundations safety theory (tiling agents, self-trust); when logical induction delivered self-trust results without the tooling, the project lost its internal customer and died. disp keeps the reflective machinery but aims it at engineering — the self-improving optimizer turned on itself (`GOALS.md`, `FOUNDATIONS.md` §14, Gödel-machine lineage). So the honest one-liner: disp is what the MIRI project might have looked like if, instead of hiring type theorists to build reflection inside Agda, you'd designed a calculus from scratch where reflection is the ground floor — while inheriting the same unanswered Löbian question in the form of Q5.
