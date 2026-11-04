# Pijul and categorical patch theory

*A T3 Code thread, 2026-11-03 to 2026-11-03: version control as category theory. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-11-03 19:05

is pijul based on categorical theory of patches?

## Claude · 2026-11-03 19:05

Yes, largely. Pijul's design comes from the paper **"A Categorical Theory of Patches"** by Samuel Mimram and Cinzia Di Giusto (2013). Pierre-Étienne Meunier and Florent Becker, who started Pijul, built on that work.

The core idea of the paper:

- Files are objects in a category, and patches are morphisms between them.
- Merging two patches that start from the same file is a **pushout**: the smallest file that contains both changes.
- With plain line-based files, pushouts don't always exist, and that gap is what a conflict is. The fix is to take the **free finite cocompletion** of the category. Files become directed graphs of lines, which Pijul calls "graggles". In that setting every merge has a result, and a conflict is just a state where the lines aren't totally ordered.

In practice this gives Pijul:

- **Merges that always succeed.** A conflict is stored in the repo as a valid state, and a later patch can resolve it.
- **Commutation.** Independent patches can be applied in any order and give the same result, so history is a set of patches rather than a strict sequence.
- **Associativity.** Merging A with B and then C gives the same result as merging A with the result of B and C. Git's merges don't guarantee this.

Some caveats:

- The paper covers the basic model. Pijul's real implementation adds a lot on top: zombie and deleted lines, renames and file operations, binary content, and a new patch format and storage backend (Sanakirja) in the 1.0 rewrite. Those parts are documented on the Pijul site and in Meunier's writing, not in a single formal paper.
- **Darcs**, Pijul's predecessor, also has a "theory of patches", but it's a different one. David Roundy's theory is algebraic and built around patch commutation and inverses, not category theory. Pijul is partly a response to Darcs's "exponential merge" performance problems.

So the short answer: the categorical paper is the foundation, but Pijul as built has gone well beyond it.

## User · 2026-11-03 19:17

any other version control systems that build on this? make it work for asts as opposed to files, arbitrary structures etc?

## Claude · 2026-11-03 19:18

Not many in production. There is a small body of research and a few tools, though, and the pieces you're asking about do exist. Short version:

## Directly in the categorical/formal line

- **Darcs** came before Pijul and has its own algebraic patch theory, not a categorical one. **Camp** (Ian Lynagh) tried to formalize Darcs-style patches properly in Coq. It's mostly dormant.
- **Homotopical Patch Theory** (Angiuli, Morehouse, Licata, Harper, ICFP 2014) models patches as paths in homotopy type theory. Repositories become higher inductive types, and patch laws become equalities between paths. It's research only, with no VCS built on it.
- **"A Principled Approach to Version Control"** (Löh, Swierstra, Leijen, 2007) and **"The Semantics of Version Control"** (Swierstra and Löh, 2014) give formal semantics for patches. They are stated more generically than "lines in a file".
- **Edit lenses** (Hofmann, Pierce, Wagner, 2012) treat edits as monoid actions on an arbitrary data structure, with categorical structure. They're aimed at synchronizing data more than at version control, but they generalize "patch" well beyond text.

## Structured / AST-level merging

- **Victor Cacciari Miraldo's PhD thesis, "Structure-aware version control" (2020)**, with Swierstra, is probably the closest match to what you're asking. It does datatype-generic diff and merge over any algebraic datatype, so ASTs work out of the box. It came with a Haskell tool, `hdiff`, and builds on earlier work like *Type-safe diff for families of datatypes* (Lempsink, Leather, Löh) and Vassena's generic diff3.
- **Graph-transformation model versioning** comes from the model-driven engineering world (e.g. Taentzer et al., "A fundamental approach to model versioning based on graph modifications"). Models are typed graphs and merges are pushouts, using double-pushout graph rewriting. That is literally the categorical approach applied to arbitrary graph structures, but for UML/EMF models rather than code.
- Practical tools that aren't category-theoretic:
  - **Mergiraf**: a tree-sitter-based structured merge driver that plugs into git.
  - **Spork** and **IntelliMerge**: AST merges for Java.
  - **GumTree** and **Difftastic**: AST diffing.
  - **SemanticMerge**: commercial, from Plastic SCM.

## Adjacent ideas

- **Unison** stores code as content-addressed ASTs, not text. Renames and many kinds of "conflict" stop existing because definitions are identified by hash. It's a different approach from patch theory, but it targets the same problem.
- **Tree CRDTs** come from the same need for operations that commute: Kleppmann et al.'s move operation for trees, and Automerge's JSON-like documents. **Patchwork** from Ink & Switch is a version-control-style UI built on Automerge for arbitrary structured documents.
- **Jujutsu (jj)** borrows the idea of first-class conflicts: they're stored in the repo as formal add/remove terms instead of failing the merge. It isn't categorical underneath.

## Why nobody has shipped "Pijul for ASTs"

Two things make it harder than it sounds:

1. **Node identity.** Pijul works because every line gets a permanent unique ID when it's inserted, so patches refer to IDs, not positions. For ASTs you need the same for nodes. That's easy if a structural editor creates them, but hard if you're re-parsing text each time and have to guess which node is "the same" after an edit. Move detection is the hard part.
2. **The completion doesn't stay a tree.** For lines, the free cocompletion turns ordered lists into graphs. For trees it does the same kind of thing: a conflicted state can have a node with two possible parents, or children with no total order. You'd need a representation of "AST with conflicts" that's no longer an AST, plus tooling to show it to people.

If you want to build something, the most promising combination is probably stable node IDs from a structural editor, Pijul-style patches over those IDs, and a conflicted-graph representation borrowed from the graph-transformation work. At that point it's very close to a tree CRDT with history.

I wrote this from memory and didn't look anything up, so check the citations before you rely on them. I can search for more recent work if you'd like.

## User · 2026-11-03 19:20

please actually do an extensive search

## Claude · 2026-11-03 19:33

The full report (about 4,800 words, with sources) is at `~/Sessions/reports/Patch theory beyond text files.md`. The main finding is that nobody has published a working version of Pijul's merge theory for trees or ASTs. The Mimram & Di Giusto paper (MFPS 2013, ENTCS 298) lists "XML trees" only as future work, and neither author followed it up.

**Closest to "Pijul for ASTs"**
- **Grove (POPL 2025, from the Hazel group).** It stores AST nodes in a graph that only grows, so all edits commute, including moves. Conflicts are kept as explicit objects, and the proofs are checked in Agda. The paper compares itself directly to Pijul. It has no history or branches yet and isn't integrated into Hazel.
- **Pijul's author, Pierre-Étienne Meunier, on trees (Hacker News, December 2021).** He said he's "convinced there is a good theory" and that lines are a special case of trees. He also warned that tree diff is NP-complete in some formulations, so patches won't be minimal and users will get unexpected conflicts. In 2018, on Pijul's forum, he said they couldn't implement it without "a concrete proposal for how to adapt our theory to trees."
- **Model-driven engineering got there earlier, for graphs.** Merging models as pushouts or colimits goes back to 2003. The main work is Sabetzadeh & Easterbrook, Taentzer et al. (Software and Systems Modeling, 2012), and Barkowsky & Giese's multi-version models. This line of work and the text-based patch theory almost never cite each other.

**Structural merge tools that work today**
- These work, but none of them is based on patch theory, and none stores a conflict that you can commit and resolve later:
  - **Mergiraf:** active, about 30 languages, plugs into git as a merge driver.
  - **GumTree and Difftastic:** active, diff only.
  - **LastMerge** (2025) and **Weave** (2026): newer tools.
- The gain is modest. In a study of 7,727 merge commits, structured merge cut conflicting merges from 6.55% to 5.32%, and median merge time went from 22 ms to about 5.6 s.

**Corrections to my earlier answer**
- **Miraldo's PhD thesis** is actually titled "Type-Safe Generic Differencing of Mutually Recursive Families" (Utrecht, 2020). "Structure-aware version control" is the name of a related talk and report.
- **Löh, Swierstra & Leijen** was never published; it's a 2006 draft.
- **SemanticMerge** has been discontinued; its technology now lives inside Unity Version Control.
- **jj** isn't built on patch theory. It stores snapshots and keeps conflicts as signed sums of trees, crediting Darcs only as inspiration.
- **Pijul being a CRDT** is something Pijul's own manual states. I found no peer-reviewed proof.
- **Confirmed as stated:** Camp (dormant; its ideas became Darcs's darcs-3 format), Homotopical Patch Theory (ICFP 2014 / JFP 2016, text files only), Swierstra & Löh (Onward! 2014), Edit Lenses (POPL 2012), Unison (1.0 shipped November 2025) and Kleppmann's tree-move CRDT. Patchwork's public record stops in July 2024, so its current status is unknown.

The report ends with the open obstacles and suggested starting points. The most promising starting point is adding history and branching to Grove. A second is checking whether Grove's conflict states are the tree version of the paper's construction; that link is the report's own conjecture, not something any source shows.

The claim that no such theory exists rests on searches of arXiv and OpenAlex only. DBLP and Semantic Scholar were rate-limiting requests, and Google Scholar wasn't searched, so a paper could have been missed.

## User · 2026-11-03 19:43

[image not included] explain plz

## Claude · 2026-11-03 19:44

The whiteboard works out the theory behind Pijul in general terms, so the same construction can be reused for other kinds of data such as trees and ASTs. Some handwriting is hard to read, and I've marked where I'm guessing.

## Left board: the big idea

**The diagram** has three parts:

- **𝒞, "files + patches".** Objects are file states and morphisms are patches.
- **Cocomp_fin(𝒞), "represent conflicts".** This is the free finite cocompletion: 𝒞 with every missing finite colimit formally added. A merge is a pushout, and a conflict is a pushout that doesn't exist in 𝒞. In the cocompletion every merge has an answer, and that answer is the conflicted state.
- **𝒟, "user chosen cocompletions".** Any category that already has the colimits you need. The arrow labelled "automated operations" from Cocomp_fin(𝒞) to 𝒟 comes from the universal property of free cocompletion. Any functor 𝒞 → 𝒟 extends in essentially one way to a colimit-preserving functor Cocomp_fin(𝒞) → 𝒟. So if you choose a 𝒟 that encodes a merge policy (for example "whitespace changes always lose", or a domain-specific auto-resolver), the merge behaviour is forced and you don't have to design it.

The **dashed arrow from 𝒟 back to 𝒞, "manual operations"**, is a person resolving a conflict, which brings a conflicted state back to a real file. The curved arrow between 𝒞 and Cocomp_fin(𝒞) is hard to read. The upward arrow is surely the embedding of 𝒞 into its cocompletion, but I can't tell what the downward curve means.

**Thm (Kelly?)**: Cocomp(𝒞) ≅ Lex(𝒞^op, Set).

- Normally the free cocompletion of 𝒞 is all presheaves 𝒞^op → Set. That adds every colimit, even ones 𝒞 already has, and those would get the wrong value.
- The version on the board is the conservative one: it keeps the colimits 𝒞 already has. You get it by restricting to presheaves that turn 𝒞's existing finite colimits into limits. Those are exactly the presheaves that preserve the finite limits of 𝒞^op, which is what "Lex" means.
- The finite version, Cocomp_fin(𝒞), is the full subcategory of those presheaves that are finite colimits of representables.

The "Kelly?" probably refers to his *Basic Concepts of Enriched Category Theory*, which covers free cocompletion with respect to a chosen class of colimits. I can't confirm the exact section from memory.

## Middle board: computing it for files

**The three questions** are the recipe for computing the cocompletion concretely for some 𝒞:

1. What finite colimits does 𝒞 already have? These are the merges that already work.
2. Which presheaves preserve them? This gives the Lex condition.
3. Which of those presheaves are finite colimits of representables? This gives the finite part.

**The Prop** answers them for text files, and it reproduces Mimram & Di Giusto's result:

- **Δ_inj** is finite ordinals with injective order-preserving maps. Read it as files without line contents, where the only patches insert lines.
  - Cocomp_fin(Δ_inj) has finite sets X with a **transitive** relation < as objects. The relation does not have to be total, and it can have cycles.
  - Its morphisms are injective, order-preserving maps.
  - A pushout is the pushout of the underlying sets, followed by taking the transitive closure of the relation.
  - In plain terms, a file is a line order, and a conflicted file is a partial order (or worse) on lines. Two people inserting at the same spot gives two lines with no order between them. That is exactly a Pijul graph of lines.
- **Files(L)** adds a labelling ℓ: X → L, giving each line its content.
  - Morphisms are partial, injective, order-preserving maps that respect the labels.
  - "Partial" is what allows deletions: a line can be left out of the map.

## Right board: density, the tool for finding concrete descriptions

- **Nerve.** Given F: 𝒞 → 𝒟, the nerve N_F sends d to 𝒟(F−, d). It describes each object of 𝒟 by how the objects of 𝒞 map into it, which is a presheaf on 𝒞. F is **dense** when N_F is fully faithful, meaning nothing is lost when 𝒟 is viewed this way.
- **The example** uses Sch(Gr), the schema for graphs: two objects, vertex and edge, with two maps between them for source and target. Presheaves on it are directed graphs.
  - I sends the vertex to a one-line file and the edge to a two-line file, with the two maps picking out the first and second line.
  - The nerve then sends an n-line file to the graph on 0, 1, …, n−1 with an edge i→j for every i < j. The arcs drawn on the board are those edges.
  - So the nerve turns a file into its transitively closed order graph. This is why a conflicted file can be described as a graph.
- **Category of elements.** El(P) has pairs (c, x ∈ P(c)) as objects, with a projection π: El(P) → 𝒞. The next step is almost certainly the standard fact that every presheaf is the colimit of representables indexed by its category of elements. That fact is how question 3 gets answered, and how you show that a cocompletion is a concrete category like "transitive graphs".

## Why this matters for ASTs

This is the general recipe that the earlier research found nobody has carried out for trees:

1. Choose 𝒞 to be trees with tree-patch morphisms.
2. Answer the three questions. That is, find which tree merges already work, and which presheaves keep them.
3. Find a dense functor from a small "shape" category, such as nodes, parent edges and sibling-order edges, so the cocompletion becomes a concrete category of graphs.

The cocompletion you get is the definition of a "conflicted tree" that the obstacles section said was missing. Grove's commuting graph of AST nodes is a good candidate for checking against it. The 𝒟 idea on the left board gives a clean way to add language-aware auto-merging later without breaking the theory.

## User · 2026-11-03 20:07

how like actually practical is this theory? Isn't there a lot of engineering to be done here around finding a reasonable compact encoding of cocomplete category? Do you forsee this as being at all useful for development in a world of unison-type content-addressed languages + massive parallel AI engineering + ~/Projects/disp lens-style type theories?

## Claude · 2026-11-03 20:09

I'd split it into three questions: is the math practical, where the engineering actually goes, and whether it fits the world you're describing. For the third I skimmed disp's README, FOUNDATIONS.md and CLAIMS_OVER_TREES.md §9.

## Is the theory practical?

As an implementation recipe, only partly. As a design spec, very much so.

The good news is that you never encode Lex(𝒞^op, Set) or any general cocomplete category. The density step on the right board is what makes it compact:

- You pick a small "shape" category, such as vertices and edges.
- A state, conflicted or not, is a finite presheaf on that shape: a finite typed graph.
- Colimits of presheaves are computed one shape at a time, so a merge is just a pushout of finite sets for each shape.
- If your well-formed states are a subcategory, you add one repair step afterwards. On the board that step is "+ transitive closure".

That is the whole generic engine, and it already exists. AlgebraicJulia's Catlab has attributed C-sets with colimits, and AlgebraicRewriting.jl does pushout-based graph rewriting on top of them. That's from memory, so check the current state. You could prototype "patch theory for schema X" in an afternoon.

The real engineering sits outside the theory, and it's where Pijul spent about ten years:

1. **Diff inference.** The theory assumes the patch, the morphism, is given. Working it out from two snapshots is a separate problem, and for trees some versions of it are NP-hard. This is Meunier's main objection.
2. **The repair step.** Transitive closure on every merge is too expensive. Pijul's pseudo-edges and zombie lines are ways to avoid computing it. Each new schema will need its own version of this trick.
3. **Storage and incremental apply.** Applying a patch should cost roughly the patch size, not the repo size. That's Sanakirja.
4. **Choosing 𝒞 well.** Inserts are easy. Deletes need partial maps. Moves break order preservation entirely, so you need a schema where "parent" is something an edit can change.
5. **Showing conflicts.** A conflicted tree is a graph with nodes that have two parents, and someone has to display it to a person or an agent.

So the category theory gives you the right answer to "what is a conflict, and what are the laws". It doesn't make any of these five cheap.

## Unison and content addressing

The key tension is that **content addressing gives you equality, while patch theory needs identity**. A hash changes whenever anything inside the node changes. Patches need names that stay the same across edits.

Pijul's own answer bridges this nicely. A line's ID is (hash of the patch that created it, offset). That is still content addressing, but of the *creation event* rather than the content. You'd want two layers:

- a hash-consed content store, as Unison and disp both have;
- an identity layer above it whose IDs come from the patches that created each node.

Disp makes this sharper. Tree-calculus trees are unlabeled, and hash-consing merges equal subtrees into one node, so a node has no identity apart from its content. A "Pijul for disp" would need that identity layer bolted on separately.

The upside: if edits are recorded as structural operations (structure editors, or agents calling tools that emit AST edits), then problem 1, diff inference, mostly goes away. You never diff; you just log the morphisms. Today's agents edit text by string replacement, though, so in practice you're back to tree-sitter plus a GumTree-style matcher.

Unison at definition granularity is already close to the easy case. Its namespace is a map from names to hashes, and as I remember it, a name has historically been allowed to point at several hashes as its conflicted state. That's the cocompletion idea for maps. I haven't checked how Unison's current merge handles it.

## Massive parallel AI engineering

This is where I think it really earns its keep, for three reasons:

- **Associativity and commutation stop being nice-to-haves.** With 50 agent branches, git's merge-order dependence and rebase churn grow quickly. Commuting patches let you apply agent patches in any order and back out one agent's work without touching the rest.
- **Conflicts as states fit a pipeline.** An agent commits the conflicted state, and a resolver agent picks it up later. jj already gives you this on top of git.
- **The 𝒟 arrow tells you what an automated resolver must satisfy.** It has to preserve pushouts: resolve-then-merge must equal merge-then-resolve. An LLM resolver doesn't satisfy that, since it isn't deterministic. So in the theory an LLM resolution is the dashed arrow, a manual operation that becomes a new patch, not an automated functor. That's a crisp rule for keeping history sane.

The honest limit: for agent swarms the expensive conflicts are **semantic**, not textual. One agent changes a signature while another adds a call site. Both merge cleanly, and the result doesn't type-check. Patch theory over syntax can't see this. Also, the one large empirical study cut conflicting merges only from 6.55% to 5.32% with structured merge, though that was human git workflows, not fine-grained agent merges.

## Where disp is actually interesting

The open problem above is: what is the cocompletion of *typed* programs, where conflicts include broken claims? Disp's lens layer is suggestive:

- **A patch could be a pair:** a syntactic edit plus a lens that transports the program's claims, with witnesses going forward and challenges coming back. Merging two patches would then merge both the syntax and the proof obligations. A merge whose lens law fails is a semantic conflict, and disp's honest search could refute it with a concrete counterexample tree.
- **Your "dialects with automatic translation" goal gets a precise spec from the same picture.** A translation between dialects has to be a functor between their patch categories that preserves pushouts, which is the 𝒟 arrow again. Then merging in dialect A and translating gives the same result as translating and merging in dialect B. Edit lenses (Hofmann, Pierce, Wagner) are the existing literature on carrying edits across a translation like this.

I haven't checked whether Dialectica-style categories have the pushouts you'd need, so treat that as an open question rather than a plan.

## Bottom line

- **For practical use today:** jj for first-class conflicts plus Mergiraf for structured merging gets you most of the way, with no new theory.
- **To build something:** pick a schema, store states as finite typed graphs whose node IDs come from the creating patch, keep deleted nodes as tombstones, and merge with set pushouts plus a cheap repair step. Prototype it in Catlab first to confirm you have the right category, then hand-optimize.
- **For disp:** "patches as (edit, claim lens) pairs" is a research question nobody in the survey has touched. It's also the version that would address semantic conflicts, which are the ones that matter for agent swarms.

## User · 2026-11-03 20:36

has anyone done this cocomplete thing for trees / merkle trees?

## Claude · 2026-11-03 20:38

No. Nobody has published the free (conservative) cocompletion for trees, and I found nothing at all for Merkle trees. I ran a few more searches aimed at exactly this, and two of the results are directly relevant.

## The closest work

**1. Tataru, "Partial orders are the free conservative cocompletion of total orders" ([arXiv 2404.12924](https://arxiv.org/pdf/2404.12924), 2024).** This is almost certainly the source of your whiteboard.
- It proves the statement on the middle board, without labels: posets are the free conservative cocompletion of Δ.
- It cites the theorem on the left board as Kelly's Thm 6.23, so the "(Kelly?)" is confirmed. The paper phrases it as presheaves that send colimits to limits.
- It uses the same method as the right board: nerves, density, and showing that every continuous presheaf is a nerve.
- It strengthens Mimram & Di Giusto's result, but it is motivated by associative n-categories, not version control. It has no labels, no deletions, no trees and no future-work section.
- Its recipe is general, though. Steps (a) and (b) work for any category. Step (c), showing every continuous presheaf is a nerve, is the part you would have to redo by hand for trees.

**2. Mori & Hashimoto, "On the Correctness of Software Merge" (ASE 2025, [arXiv 2607.07987](https://arxiv.org/html/2607.07987v1)).** This is the only paper I found that defines merges of trees as pushouts.
- A tree is a poset with a least element, and edits are partial inclusion maps.
- It assumes globally unique node IDs, "achievable via α-renaming".
- It only sketches the tree category and says it does "not delve into the details".
- It does not cocomplete. A conflict is still "no pushout", decided by 32 hand-written Java rules.
- Moves are reduced to a delete plus an insert, so a moved node has no image.
- So it gets as far as merge-as-pushout for trees, but stops before the step on your whiteboard.

**3. Grove (POPL 2025)**, from the earlier report, is the closest in spirit. It has a commuting graph of AST nodes with explicit conflict states. But it is built directly, not derived from a universal property.

## Merkle trees specifically

Hashing shows up next to merging in several places, but never as the thing being cocompleted:

- **Merkle-CRDTs** (Sanjuán et al., [arXiv 2004.00107](https://arxiv.org/abs/2004.00107), 2020). A Merkle DAG acts as the causal history or clock, and merges are semilattice joins. A join is a colimit in a poset, the trivial case where every merge already exists.
- **Hash-based diff tools** such as hdiff and truediff use subtree hashes to match nodes quickly. Dolt's prolly trees short-circuit three-way merges by comparing hashes. These are diff and merge algorithms, not categorical constructions.
- **Pijul itself already uses a Merkle structure, but one level up.** Its changes are hashed together with their dependencies, so the patch history is a Merkle DAG. The cocompletion happens to the file graph, not to the hashes.

There's a reason no one has cocompleted Merkle trees, and it's the same tension as before. In a Merkle tree a node's identity is its content, so "the same node, edited" can't even be expressed as a morphism. The workable design hashes the patches and gives nodes IDs drawn from the creating patch, then cocompletes over those IDs.

## What doing it would probably look like (my sketch, unverified)

Running the whiteboard recipe on trees, each feature you add brings a different source of conflict:

- **Unordered forests, insert-only, with node IDs.** Forests are presheaves on ω: one set of nodes per depth, plus parent maps. That category is already cocomplete, and colimits are computed level by level. So insert-only merges never conflict and need no completion.
- **Ordered children.** Sibling order is where conflicts start. Applying Tataru's result to each sibling list suggests the completion is "forests whose sibling sets carry partial orders". That is a conjecture you would have to prove via step (c).
- **Deletions.** Adding a child under a node that someone else concurrently deleted gives you Pijul's zombies again.
- **Labels.** Two concurrent edits to the same node's label behave like two edits to the same line, so a node can end up with several labels at once.
- **Moves.** Moves break the presheaf structure, since a parent map must be a function. The completion then has nodes with several parents and cycles, which is exactly what Grove represents by hand.

So the open result is basically: Tataru's step (c) for ordered labelled forests with partial maps, then add moves. As far as I can find, nobody has written it. It's probably a paper-sized result, and Grove gives you a concrete target to check the abstract answer against.

Sources:
- [Tataru, Partial orders are the free conservative cocompletion of total orders (arXiv 2404.12924)](https://arxiv.org/pdf/2404.12924)
- [Mori & Hashimoto, On the Correctness of Software Merge (arXiv 2607.07987)](https://arxiv.org/html/2607.07987v1)
- [Mimram & Di Giusto, A Categorical Theory of Patches (arXiv 1311.3903)](https://arxiv.org/pdf/1311.3903)
- [Pijul forum: Is the category of patches a groupoid?](https://discourse.pijul.org/t/is-the-category-of-patches-a-groupoid/293)
- [Meunier, Version control post-Git (FOSDEM 2024 slides)](https://archive.fosdem.org/2024/events/attachments/fosdem-2024-3423-version-control-post-git/slides/22844/slides_pbPedTw.pdf)
- [Sanjuán et al., Merkle-CRDTs: Merkle-DAGs meet CRDTs (arXiv 2004.00107)](https://arxiv.org/abs/2004.00107)
- [A remark on conservative cocompletions of categories (JPAA)](https://www.sciencedirect.com/science/article/pii/S0022404901000512)
- [Todd Trimble, notes on well-foundedness (nLab)](https://ncatlab.org/toddtrimble/published/Some+notes+on+the+theme+of+well-foundedness)

## User · 2026-11-03 21:17

what about disp tree calculus trees specifically (and the module structure used)

## Claude · 2026-11-03 21:19

Nobody has done this for tree calculus trees. Disp is still an unusually good fit, as long as you version the right layer. Disp has three candidate layers, and the theory behaves very differently on each. I read MODULES.md and `src/core/tree.ts` for this. Everything marked "conjecture" below is my own math and is unproven.

## Layer 1: compiled tree calculus trees (the wrong layer, but the cleanest math)

**Why it's the wrong layer:**
- **Edits aren't local.** Bracket abstraction (`eliminateLams`) means a small source edit, such as adding one variable use, can rewrite the combinator structure of the whole body. Patches at this layer would be large and would mean nothing to a person or an agent.
- **The IDs aren't stable hashes.** The `id`s in `tree.ts` come from a process-local counter (`nextId++`). They give O(1) equality within one process, not hashes you could compare across machines. To use them for version control you'd need structural hashes, which would make this a Merkle DAG, and then you hit the problem from before: identity *is* content.

**Why the math is cleaner here than for ASTs:** leaf, stem and fork have fixed arity, so there are no sibling lists. The sibling-order problem, which is where partial orders come from for ordinary ASTs, doesn't exist.

The tree analogue of "insert a line between two lines" is **wrapping**: insert a new node between a parent and a child, with the old child kept as a subtree. List insertion is exactly this, since lists are cons spines. Take as morphisms the partial injections on nodes that preserve the ancestor relation and which side (left or right) each node hangs from. Edits outside each other's subtrees then commute, and the only conflicts are:

- two wraps of the same edge, which is the line-insertion conflict;
- two replacements at the same position;
- an edit inside a subtree that the other side replaced, which is Pijul's zombie case.

**Conjecture:**
- In a tree, the ancestors of any node form a chain, a total order.
- Tataru proved that the conservative cocompletion of total orders is posets.
- So the cocompletion of binary trees under these embeddings should be posets whose ancestor sets are partially ordered, so a node can have incomparable "parents". A node's arity, side and children would also be allowed to take several values at once.

If that holds, it's the cleanest "Pijul for trees" result available. Fixed arity removes exactly the complication that makes general ASTs messy. It's a small, well-defined theorem to try, by running steps (a) to (c) of Tataru's paper on this category.

## Layer 2: modules and items (the right layer, and disp is already set up for it)

MODULES.md already makes a module look like a patch-theory object:

- **A module is a pure function of its content and its fills.** It's a function from givens to a record of exports, the cache key is `(abs path, raw?, fillKey)`, and scoping is hermetic. So merges can be done locally: what a module means can't depend on what happens to be loaded around it.
- **The structure is a record plus a telescope.** Exports are a record, which is basically a map from names to values. Maps merge easily:
  - Different names never conflict.
  - The same name with two different definitions gives a key with two values. That's the cocompletion idea for maps, and it's Unison-style.
- **Givens are ordered and dependent.** The doc says the scan is "given-order-sensitive". Ordered sequences are where conflicts come from.

The interesting point is that a telescope's *real* structure is its dependency poset. The list order is just one linearization of it. So, conjecture: completing the given sequence and making it semantically honest are the same move. Two givens inserted concurrently that don't depend on each other aren't a real conflict, and the poset is the correct object to store.

There's one hazard, which MODULES.md already names under "the tree-identity question": a different binder order gives a different `Pi` tree. If two merges produce different linearizations, they'd give equivalent but non-identical module types and break the cache. The fix is the one the doc already defers: normalize at formation, choosing a canonical linear extension of the dependency poset, say topological order with name as the tiebreak. Then merges commute all the way down to `tree_eq`. That's a concrete reason to move the telescope-normalization work up the list.

## What disp adds that other languages don't

**Cheap detection that both sides made the same change.** Because of hash-consing, if two branches reach the same tree for a definition, `tree_eq` reports no conflict in O(1). Within one process that comes for free; across machines you'd need stable hashes.

**Resolving conflicts by proof (a use for the 𝒟 arrow).**
- Take 𝒟 to be the cocompletion quotiented by certified equivalence. A conflicted definition `{e₁, e₂}` collapses to a single definition when the claim layer certifies `e₁ ~_T e₂`, as it already does for `dbl_step` and `dbl_step_add`.
- It's deterministic, unlike an LLM resolver, so it can qualify as an "automated" functor rather than a manual one.
- Whether collapsing equal alternatives preserves pushouts is the thing to prove. I'd guess it does, if the equivalence is a congruence.

**Semantic conflicts surface through checks that already exist.** Suppose one branch changes a given's type and another adds a `use` that fills it the old way. The module record merges cleanly, but the well-typed linking check fails for that fill. With claims as lenses, a patch could carry the lens for the claims it touches, and a merge whose lens law fails gets refuted with a concrete counterexample tree.

## What I'd actually do

1. **Now:** use Pijul (or jj) on the disp source text. The source is the ground truth, and the compiler is deterministic.
2. **Small theory experiment:** prove or refute the layer-1 conjecture in the style of Tataru's paper. It's self-contained and might be publishable, and fixed arity makes it the easiest case of "cocompletion for trees" anyone could attempt.
3. **The useful system:** version at the item/module level. Store definitions as a map from names to multi-valued entries, telescopes as dependency posets with canonical linearization, and node IDs taken from the creating patch, not from hash-cons IDs. Use compiled trees and claims only as the oracle that detects identical changes, equivalent changes, and semantic breaks.

I didn't check how disp orders record fields when it builds the tree. If field order changes the tree, records have the same canonicalization issue as telescopes.
