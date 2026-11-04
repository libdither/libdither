# Interaction nets for tree calculus

*A T3 Code thread, 2026-11-03 to 2026-11-03: compiling tree calculus to a net. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-11-03 23:19

wait, why do we need interaction nets if TC redexs can be evaluated in parallel? What's the argument to even have the fabric or interaction net reduction explorations?

## Claude · 2026-11-03 23:19

I've read the evaluator map, the net designs, and the fabric note. Checking one more piece (the strand lattice's stated purpose), then I'll answer.

## Claude · 2026-11-03 23:20

**Short answer:** interaction nets don't add parallelism that tree calculus lacks. They add a way to run it in parallel **while sharing work, without any shared memory**. The repo's own measurements show that doesn't pay off on a CPU. What's left to justify them is the optimizer and a long-range hardware idea. The fabric note is mostly about moving away from nets.

## Why "redexes can run in parallel" isn't free

Tree calculus is confluent: you get the same answer whatever order you reduce in, so independent redexes can go in any order or at the same time. The catch is the S rule, `△(△x)yz → yz(xz)`, which uses `z` twice. That leaves two choices:

- **Copy `z`.** Any work inside `z` is done twice, and terms can blow up exponentially.
- **Share `z`.** Now the term is a graph. Two threads that reach the same unevaluated `z` need a lock or a "someone is already computing this" flag. Hash-consing (keeping one copy of each distinct subtree) is a global table that every allocation touches.

On a few CPU cores, the second option is fine. It's what `rust-eager` already does, minus the threads. On thousands of GPU threads, or a chip with no shared memory, that table and those flags become the bottleneck or simply can't exist. An interaction net replaces sharing with local copy agents that copy one node at a time, only when it's needed. Every step then touches just two neighbouring nodes: no locks, no global table, no addresses. That's the whole parallelism argument.

## What the repo measured

From `research/interaction-combinator/RUST_IC_NET_DESIGN.md:352-357`:

- On one thread, `rust-ic-net` (the net evaluator) is **20–550× slower** than `rust-eager-native`. For example, fib(10) takes 173 ms against 0.30 ms.
- With 8 threads it's about 2.4× faster than itself on one thread, then stops improving because it runs out of memory bandwidth.
- Even on its best case (fully independent work), it's still 1.5–1.7× behind `rust-eager` running on **one** thread.
- The reason is that hash-consing shares equal subtrees across the whole run, and a net copies them. `research/LINEAR_TREE_NETS.md` counted 109k copies of code against 76k uses.

So for the checker and test speed, nets lose. `EVALUATOR.md` already says so: `rust-ic-net` "cannot be a checker backend".

## The arguments that remain

1. **Telling candidates apart in the optimizer** (`research/OPTIMIZER.typ` §3). Hash-consing merges equal candidate programs, so you can't tell which one a cost came from. This is really an argument against hash-consing, not for nets: a plain tree reducer without hash-consing would also keep candidates apart. The net-specific part is the superposition rules (running many candidates in one net while sharing their common parts). As far as I can tell, that's unproven.
2. **Hardware.** This is the last bullet of `GOALS.md`: model the hardware, and eventually design it. Nets are the most local universal model of computation there is, so they suit a grid of cells with no global memory. `SPATIAL_IC.md`'s own verdict is "not competitive as a simulated runtime on today's CPUs/GPUs". It's useful as a cost model and a long-term bet.
3. **The fabric** (`research/SIGNAL_FABRIC.md:16-22`) concludes the opposite. The strand lattice (the net running on a grid of cells) costs about 2,800× the energy and 60–6,000× the time of ordinary circuits, because "a bit is a node, so moving a bit means moving matter." Its proposal compiles fixed-shape two-way (reversible) programs into plain circuits. The net lattice shrinks to a rarely used layer that rewires the circuit. In other words: most of the time, don't run the net.

## My take

None of this sits on the near-term path (faster type checking, test iteration speed, the optimizer's search). If you want parallel speed for the checker, the direct route is fork-join on the hash-consed reducer: evaluate `yz` and `xz` from the S rule on separate threads, with a thread-safe hash-consing table and memo cache. That keeps the sharing that actually wins.

One catch: the kernel relies on K throwing away arguments that would never finish evaluating (`EVALUATOR.md`, "Discard-laziness"). So any thread computing something ahead of time must be cancellable. Before building anything, it's worth measuring the longest chain of steps that can't run in parallel in a real checker workload. If that chain is long, no evaluator design will help much.

I'd treat the net and fabric work as a paused long-range bet, not something to keep pouring effort into.

## Stale docs

- **`RUST_IC_NET_DESIGN.md:356-357` contradicts itself.** The M2c bullet says the scheduler rework landed, but the M2d bullet still lists it as remaining work. The crate is built, so I'd move the verdict (§0 and the M2d numbers) into `EVALUATOR.md` and delete most of this doc.
- **`EVALUATOR.md` is missing `rust-ic-linear-strands`.** It doesn't appear in the backend map or the layout section, and it still points to an archived file (`archive/live-kernel/TYPE_THEORY.typ`) as the type system's spec.

## User · 2026-11-03 23:50

So the general thing I was trying to get at with like linear nets / cellular automata is think about chips as kinda like where certain kind of program reconfigurations are not allowed (i.e. representing static circuits) and that this could enable thinking more clearly about how ideal optimization should work. Is this coherent? Is this at all related to that one category theory using category theory to re-derive flash attention? Thoughts?

## Claude · 2026-11-03 23:51

Found the paper (Abbott & Zardini, "FlashAttention on a Napkin"). Pulling its key claims from the PDF so I can cite the exact passages.

## Claude · 2026-11-03 23:54

**Short answer:** yes, it's coherent, and the repo already has pieces of it under three different names. The usual name for the idea is *binding time*. The FlashAttention paper is the same idea applied to programs whose shape never depends on the data.

## The idea, stated plainly

Every structural decision in a run gets fixed at some point. That includes which operation runs, which wire connects to what, and where data sits. There are three points it can be fixed at:

- **When the chip is made.** You get a fixed circuit, and only values move.
- **When the chip is configured.** This is an FPGA, or the fabric note's configuration layer.
- **On every step.** This is an interaction net, where every rewrite rewires. A CPU is a fixed circuit pretending to be this, by interpreting code.

"Reconfigurations not allowed" means some decisions are fixed early. Moving a decision earlier is partial evaluation (the Futamura line in `FOUNDATIONS.md` §3). `research/signal-fabric/netlist.ts` already does this: the program's shape is known, the bits are unknown, and what comes out is a circuit.

## Why it helps with optimization

It splits the optimizer's job into three choices that behave differently:

1. **What to compute.** Changing this needs a proof that the new program equals the old one.
2. **When each decision is fixed.** This is a trade. Fixing early makes each run cheaper but costs setup, so it only pays off with reuse. The repo has measured this twice:
   - A fixed 8-bit adder unit beats making copies after about 30–60 calls (`research/COARSE_GRAINED_LATTICE.md`).
   - Configuring an adder region on the fabric costs about as much as a few hundred runs (`research/SIGNAL_FABRIC.md`).
3. **Where and when work runs.** Strong confluence means this can't change the answer, so it's purely a cost question. `SPATIAL_IC.md` §2.1 says the same: "geometry can only be a scheduler".

A machine then becomes "a fixed part plus a list of allowed changes, each with a price". A pure interaction net lets everything change at one flat price, which no real machine does. A fixed chip allows no changes. Real hardware costs are shaped by what isn't allowed.

## Caveats

- **"Not allowed" usually means "expensive".** As a hard rule, it works like a type: does this program fit fixed hardware? As a price, it becomes the optimization problem. Both views are useful.
- **Most disp programs change shape with their input.** A fixed circuit handles that in one of two ways:
  - Bound the size.
  - Fold the recursion into one shared circuit with a stack. In Geometry of Synthesis (Ghica's compiler from programs to fixed hardware), a function used twice becomes ["a stateful multiplexer-demultiplexer"](https://www.microsoft.com/en-us/research/wp-content/uploads/2011/09/Compiling-Affine-Recursion-into-Static-Hardware.pdf#page=6) in front of a single circuit.

  So the static slice is the fixed-shape programs. Everything else needs an interpreter somewhere, and where that line falls is exactly choice 2.
- **You don't need the cellular automaton to think this way.** The lattice made the prices physical. The fabric note's finding was that the all-dynamic end is the expensive end. The framing holds up without the lattice.

## FlashAttention on a Napkin

This is [Abbott & Zardini, 2024](https://arxiv.org/abs/2412.03317). What they do:

- **They describe the hardware by what's allowed where.** An algorithm is drawn as a diagram and placed on a GPU memory hierarchy made of levels joined by pipes. In their words, ["the available algorithms are restricted to those provided at each level of the hierarchy"](https://arxiv.org/pdf/2412.03317#page=4). That's nearly your framing word for word.
- **Tiling and streaming are relabellings of the diagram.** Each relabelling comes with a cost formula counting memory transfers ([p.1](https://arxiv.org/pdf/2412.03317#page=1)), and you then solve for the best block sizes.
- **FlashAttention falls out of one fact.** Softmax followed by a weighted sum can be streamed ["by maintaining a running maximum and sum on chip"](https://arxiv.org/pdf/2412.03317#page=29). Their [condition for streaming](https://arxiv.org/pdf/2412.03317#page=7) is roughly this, in my paraphrase: the function splits along an axis into chunks that are combined through a small fixed-size state.

In terms of the three choices:

- Attention's shape never depends on the data, so choice 2 is trivial: everything is static.
- They optimize choice 3 (which memory level, what block size), and it fits on a napkin.
- Choice 1 enters as a single fact about softmax, proved once as a theorem.

Takeaways for disp:

- **The fixed-shape corner is small.** The paper shows that in this corner the search shrinks enough to solve by hand, and costs add up along the diagram.
- **The hard part of FlashAttention wasn't the tiling.** Once the diagram is drawn, tiling is mechanical. The hard part was knowing softmax could be streamed. In disp that's a claim (a proved equivalence). My inference, not the paper's: the optimizer's real search is over facts like that, and placement and tiling are the cheap mechanical step once a fact is known.
- **It doesn't cover disp's main territory.** Recursion, shape that depends on the data, and programs treated as data are all outside it. That's also where choice 2 gets interesting.

## My take

The idea is coherent and worth keeping as the frame for the optimizer's cost model. The cellular automaton isn't needed for it. If you want to test it cheaply, here are two options. Both are investigation only, and I'd need your go-ahead before writing any new disp definitions.

- **A napkin-style cost by hand.** Take one fixed-shape program, say `addw` at 8 bits (which `netlist.ts` already turns into 61 gates). Write its cost across two memory levels and see whether the best split matches the measured numbers.
- **Streamability as a claim.** State "streamable" as a disp claim and see whether a FlashAttention-style rewrite follows from it mechanically.

## Doc note

This same idea appears under three names in three docs:

- "resident machines" in `SPATIAL_IC.md` Part II (fixed circuits entered by a proved-equivalent rewrite, which is choices 1 and 2 together)
- "stuck silicon" in `COARSE_GRAINED_LATTICE.md`
- "configuration layer" in `SIGNAL_FABRIC.md`

`LINEAR_TREE_NETS.md` §3 covers the Geometry of Synthesis side of it. I'd fold all of these into one short section of `research/OPTIMIZER.typ` built around the three choices above, then delete the overlapping parts.
