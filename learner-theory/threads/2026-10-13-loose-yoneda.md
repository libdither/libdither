# A loose Yoneda theory for equipments

*A T3 Code thread, 2026-10-13 to 2026-10-13: a talk abstract, taught from what's familiar. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-13 17:27

teach me the following by first figuring out what im familiar with

Nelson Niu
Title: A loose Yoneda theory for equipments

Abstract: While applications for double categories and proarrow equipments abound in formal category theory, logic, categorical systems theory, and beyond, their Yoneda theory had only ever been developed for representable functors specifying their tight arrows, by Paré. This is because in general, there is no ordinary representable double functor out of a (weak) double category: loose arrows would need to be sent to tight arrows (functors), while tight arrows would need to be sent to loose ones (profunctors). In recent work, Lambert, Myers, and Patterson resolve this issue by introducing twisted double functors, precisely the structure needed for a loose Hom functor. We review this construction before presenting our Yoneda lemma and embedding for these twisted representables out of double categories when they have proarrow equipments, and we emphasize why this latter condition is necessary. This material is ongoing joint work with Lambert and Patterson.

## Claude · 2026-10-13 17:27

Before I start, I need to know where you're starting from. This topic stacks about eight ideas on top of each other, and the talk assumes all of them. Here they are in order, from basic to the ones the talk introduces itself. **Give each a 0–3:** 0 = never heard of it, 1 = heard the name, 2 = could explain it roughly, 3 = could use it or prove things with it.

**The basics**
1. **Categories, functors, natural transformations.**
2. **The ordinary Yoneda lemma.** For example, can you say why `Nat(Hom(A, –), F) ≅ F(A)` holds? Do you know the "embedding" corollary, that an object is determined by the maps into or out of it?
3. **Profunctors.** These are functors `C^op × D → Set`, sometimes called "matrices of sets between categories." Have you seen Haskell's `Profunctor` class? Do you know how profunctors compose (with coends, or "sum over the middle object")?

**The 2D layer**
4. **2-categories and bicategories.** For example, Cat (categories, functors, natural transformations) and Prof (profunctors, which only compose up to isomorphism).
5. **Double categories.** These have two kinds of arrows. Tight ones are like functions or functors. Loose ones are like relations, spans or profunctors. They're connected by "squares." The standard examples are Rel, Span and ℙrof.

**What the talk builds on**
6. **Equipments.** These are double categories where every tight arrow `f` has two matching loose arrows: one pointing the same way (its companion) and one pointing backwards (its conjoint). That lets you restrict a loose arrow along tight ones. The everyday example is turning a function into its graph relation and the reversed relation.
7. **Paré's double-categorical Yoneda.** This is the existing version built from tight homs.
8. **Twisted double functors** (Lambert, Myers, Patterson). This is the new fix that the talk "reviews."

**Three quick questions about how to teach it:**
- **Intuition first, or definitions and proofs first?** Or both side by side?
- **Which examples land best for you?** Programming (types, relations between programs, Haskell-style profunctors), sets and relations, or categorical systems theory (open systems wired together, the Myers/Patterson line of work)?
- **Where do you want to end up?** "I can follow the talk," "I can state the theorem and say why the equipment condition is needed," or "I could reprove it"?

To give you a sense of where this is going: the ordinary Yoneda lemma studies an object X through the functor `Hom(X, –)`. In a double category you'd want a "loose" version of that, built from the loose arrows out of X. But that functor sends loose arrows to functors (tight) and tight arrows to profunctors (loose). So it swaps the two directions, and an ordinary double functor can't do that. The "twisted" double functors are designed to allow exactly that swap. The talk proves a Yoneda lemma for these twisted homs, and shows that the companions and conjoints from item 6 are what make it work.

Separately, the Gmail and Google Calendar connectors need authorizing in your claude.ai connector settings before they'll work. That isn't related to this.

## User · 2026-10-13 17:38

1, 2
2, 2 kinda, can't quite remeber how to visualize Hom(A, _), plz explain with good visualization 
3, 1 i know they're like incredibly relevant for disps type theory but don't have any intuition
4, 2 for 2-categories, 1 for bicategories and double catehories. want visualization
6/7/8 0

intuition (esp visual intuition) first, pl examples, follow the talk

## Claude · 2026-10-13 17:38

You rated yourself around 2 on categories and 2-categories and 0–1 on the rest, so this part covers the base: a picture of `Hom(A, –)`, the Yoneda lemma, profunctors, and double categories. The last section frames the problem the talk solves. Next time we do twisted functors and the theorem itself.

One choice I've made throughout: arrows, types and functions stand in for objects. "Object = type, arrow = function" is the main PL example.

---

## 1. `Hom(A, –)`: a hairbrush coming out of A

Fix one object A. For every other object X, `Hom(A, X)` is the set of all arrows from A to X. Picture A with bristles fanning out and landing in every object:

```
                 ┌──▶ X     Hom(A,X) = the bristles landing in X
                 │
         A ──────┼──▶ Y     Hom(A,Y) = the bristles landing in Y
                 │
                 └──▶ Z
```

**How an arrow acts on it.** Take an arrow `f : X → Y`. It moves each bristle that lands in X over to Y, by composing:

```
        a
   A ───────▶ X
     ╲        │
      ╲       │ f            Hom(A, f) : a ↦ f ∘ a
  f∘a  ╲      ▼
        ╲───▶ Y
```

That is the whole functor: objects go to sets of bristles, and arrows drag bristles forward.

**What it "is", in PL terms.** `Hom(A, X)` is all the ways to use an A to get an X. So `Hom(A, –)` is everything you can observe about A.
- `Hom(1, X)` (1 is the unit type) is just the elements of X.
- `Hom(Bool, X) ≅ X × X`, because a function out of Bool is a choice of two values.

The opposite direction, `Hom(–, A)`, is the bristles landing in A. That's all the ways to build an A.

## 2. Yoneda: the brush grows from one bristle

Look at the bristle `id_A : A → A`. Every other bristle `a : A → X` is just `id_A` dragged along `a`, since `a = a ∘ id_A`. So the whole brush is generated by a single bristle.

```
      id_A                         a ∘ id_A = a
   A ──────▶ A      drag along a      A ──────▶ X
```

Now take any functor `F` (any other way of assigning sets to objects, compatible with arrows). A natural transformation `Hom(A, –) ⇒ F` has to respect the dragging. So once you know where it sends `id_A`, you know where it sends every bristle. Where it sends `id_A` is just some element of `F(A)`:

> **Yoneda:** `Nat(Hom(A, –), F) ≅ F(A)`

**PL version: parametricity.** For a natural transformation out of `Hom(A, –)`, think of a polymorphic function `∀X. (A → X) → F X`.
- Take F = identity. Then `∀R. (A → R) → R ≅ A`. A continuation-passing (CPS) A is the same as an A, because all it can do is hand you the A it's holding.
- Take F = List. Then `∀X. (A → X) → List X ≅ List A`. It's just "map the callback over a fixed list of A's."

**The embedding.** Plug in `F = Hom(B, –)` and you get `Nat(Hom(B, –), Hom(A, –)) ≅ Hom(A, B)`. Arrows between brushes are exactly arrows between the objects (with the direction flipped). So you can replace any object by its brush and lose nothing. An object is determined by its observations. That's the "Yoneda embedding."

The talk wants this exact story with double categories in place of categories. The trouble is that "the brush out of A" gets awkward there.

## 3. Profunctors: arrows that cross between worlds

Write a profunctor as `P : C ⇸ D` (crossed arrow). It gives a set `P(c, d)` for each c in C and d in D. Think of `P(c, d)` as the bridges from c to d: ways c relates to d, with evidence attached.

```
      C-world                       D-world

   c' ──g──▶ c  ═══ p ═══▶  d ──h──▶ d'

   result: a bridge c' ═══▶ d'   (written h · p · g)
```

The one rule is that you can **extend a bridge with ordinary arrows on either end**: an arrow before on the C side, an arrow after on the D side. That's all "functor `C^op × D → Set`" means. The `op` is there because the C-side arrow points into the bridge.

**PL examples** (here C = D = types):
- `P(a, b) = a → b`. This is plain `Hom`, the identity profunctor. You can preprocess the input and postprocess the output.
- `P(a, b) = a → List b`. These are nondeterministic programs. Precompose a function on the input, map a function over the output.
- A plain relation `R ⊆ A × B` is a profunctor where each `P(a, b)` is "true" or "false" instead of a set. A relation between types that respects subtyping on both sides is a profunctor between preorders.

So a profunctor is a **proof-relevant relation**, or a generalized "program with input c and output d." That's why they keep showing up in type theory.

**Composing two bridges.** Start with `P : C ⇸ D` and `Q : D ⇸ E`. A bridge c to e is a P-bridge into some middle object d, followed by a Q-bridge out of it:

```
   c ═══ p ═══▶ d ═══ q ═══▶ e
                 │
        an arrow in the middle can slide either way:
        (k · p, q)  ~  (p, q · k)
```

It's relational composition `∃d. c P d ∧ d Q e` with evidence kept, and with arrows allowed to slide through the middle. The gluing makes composition associative only **up to isomorphism**. That one fact is where bicategories come from.

## 4. Two dimensions: globes vs. squares

**A 2-category** has a single kind of arrow. Its 2-cells are globes between two parallel arrows:

```
          f
      ┌───────┐
    A │   ⇓α  │ B        e.g. Cat: functors f,g and a natural transformation α
      └───────┘
          g
```

**A bicategory** is the same thing, except composing arrows is only associative up to isomorphism. The standard example is **Prof**: categories, profunctors, and maps between profunctors.

**A double category** has **two kinds of arrows** and squares between them. The talk's names for them:
- **Tight** arrows (drawn vertically): functions or functors. They compose strictly.
- **Loose** arrows (drawn horizontally, ⇸): relations or profunctors. They compose only up to iso, which is what "weak double category" in the abstract refers to.

```
        A ══ P ══▶ B
        │          │
      f │    α     │ g          a square: "α carries P to Q along f and g"
        ▼          ▼
        C ══ Q ══▶ D
```

**The PL example: logical relations.** Take the double category **Rel**: sets, functions (tight), relations (loose). A square exists exactly when

  `a P b  ⟹  f(a) Q g(b)`,

that is, when f and g map related inputs to related outputs. That's precisely the condition in a parametricity or logical-relations proof. So "a square in Rel" just means "the pair (f, g) respects the relations."

**ℙrof**, the main example in the talk, is the same picture one level up:
- objects are categories,
- tight arrows are functors,
- loose arrows are profunctors,
- a square turns each P-bridge `a ═▶ b` into a Q-bridge `f a ═▶ g b`, compatibly with the arrows on each end.

Why not just use a bicategory? Because functors and profunctors really are different, and you want both around, each with its own way of composing.

## 5. Equipments: each function also gives you a relation

In Rel, every function `f : A → B` has a **graph relation**: a is related to b when f(a) = b. It also has the reverse relation. The general names for these:
- **companion** `f_* : A ⇸ B` (same direction as f),
- **conjoint** `f^* : B ⇸ A` (opposite direction).

In ℙrof they are `f_*(a, b) = Hom(f a, b)` and `f^*(b, a) = Hom(b, f a)`.

A double category where every tight arrow has both is a **(proarrow) equipment**. The payoff is **restriction**. Given a loose `Q : C ⇸ D` and tight `f : A → C`, `g : B → D`, you can pull Q back to `Q(f, g) : A ⇸ B`. In Rel that's `{(a, b) | f(a) Q g(b)}`, the familiar "relation on inputs induced by a relation on outputs."

```
        A ══ Q(f,g) ══▶ B
        │               │
      f │   (universal) │ g        every square with sides f, g and bottom Q
        ▼               ▼          factors uniquely through this one
        C ═════ Q ════▶ D
```

So in an equipment, a square is the same as a map `P ⇒ Q(f, g)` with no tight sides. Tight and loose arrows can always be turned into each other. Hold on to that: it's the condition the talk says is necessary.

## 6. Preview: why the loose hom has to "twist"

Try to build "the brush out of A" from **loose** arrows in ℙrof. Send each object X to the collection of loose arrows `A ⇸ X`. Now look at what each kind of arrow does:
- **A loose `Q : X ⇸ Y`** acts by composing: `P ↦ Q ∘ P`. That's a **functor** from {loose arrows A ⇸ X} to {loose arrows A ⇸ Y}, so it's **tight**.
- **A tight `f : X → Y`** gives, for each pair P : A ⇸ X and P' : A ⇸ Y, the set of squares from P to P' with sides `id_A` and `f`. A set for each pair is a **profunctor**, so it's **loose**.

The loose hom sends loose arrows to tight ones and tight arrows to loose ones. It swaps the two directions, and an ordinary double functor can't do that. Lambert–Myers–Patterson's "twisted double functor" is the definition that allows the swap. Section 5 is why equipments come in: companions and conjoints are what let the two kinds of arrow trade places.

---

**Check yourself before part 2** (one line each):
1. In Rel, take `f = g = negation` on Bool and `P = Q = (=)`. Is there a square? What about `P = Q = (≠)`?
2. In ℙrof, why is `Hom(f a, b)` contravariant in a? Trace which way an arrow `a' → a` pushes a bridge.
3. Why does `∀R. (A → R) → R ≅ A` follow from Yoneda? Which F is it?

Answer these, or tell me which picture didn't land, and the next part covers twisted functors, the loose Yoneda lemma, and exactly where it breaks without an equipment.

*Automation Opportunity:* for a multi-part lesson like this, keeping it in one evolving doc (a `.typ` file under `research/`, or a Claude Doc) would let each part link back to these diagrams instead of re-explaining them.
