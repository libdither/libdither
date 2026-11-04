# A physical CA substrate paper

*A T3 Code thread, 2026-11-03 to 2026-11-03: comparing DendroNN with disp's lattice. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-11-03 03:14

[image not included] lookup the paper and compare to what im doing with physical ca substrate stuff

## Claude · 2026-11-03 03:16

Paper's read and I've got your signal-fabric notes; checking the paper links now, then writing up the comparison.

## Claude · 2026-11-03 03:19

## The paper

[DendroNN](https://arxiv.org/abs/2603.09274) (Krausse et al., March 2026, a preprint under review). Each unit is a fixed list of (input channel, gap) pairs. It fires once when channel a spikes, then b spikes exactly Δ1 later, then c spikes Δ2 after that. So a unit is an AND over delayed input lines, and position sets the order: [the spatially first spine expects the temporally first spike](https://arxiv.org/html/2603.09274#S2.SS1.SSS1.p2.m1).

- **Training without gradients.** Units are wired at random. A unit whose pattern shows up often and mostly in one class is kept, and the rest are redrawn ([potentially useful features are sequences that are commonly observed](https://arxiv.org/html/2603.09274#S2.SS2.SSS1.p1.1)). Only the readout layer on top, a small int8 linear layer, uses backprop.
- **Hardware.** Delays aren't wires or shift registers. They're a time wheel: a ring of 256 slots and one pointer that moves forward each step. In other words, &quot;fire Δ later&quot; means &quot;set slot pointer+Δ&quot;. The design [relies exclusively on always-on pointer computations and event-driven memory access](https://arxiv.org/html/2603.09274#S2.SS4.SSS4.p3.m2): it only touches memory for units wired to a channel that just spiked.
- **Numbers.** On spoken digits (SHD) it scores 89%, against 94% for the best spiking nets, using a few percent of their memory. At similar accuracy it claims up to 4.1 times less energy than other neuromorphic chips. These are post-layout simulations in a 22 nm process, not silicon, and the baselines come from mixed sources.

## Against your signal fabric (`research/SIGNAL_FABRIC.md`)

**Same bet.** The slide's &quot;verilog for workloads&quot; is the same as netlist.ts. Both turn a program into a fixed circuit instead of interpreting it. The difference is where the circuit comes from. Theirs is found by random search over data and is only approximate. Yours is derived exactly from disp's rules for a two-way program, so it's correct on every input.

**Different signal encoding. This is the real gap.** Your model carries values as restored digital levels, analog charge and stochastic bitstreams. DendroNN's information is in the timing of the edges. That's race logic, which your notes only mention under Sources as checked but not used. Their unit is race logic's AND (it passes the last arrival) with fixed delays in front. The slide's "earliest arrival, phase encoding" comes from the same family. `model.mjs` has no tier for timing, and that's where their energy win comes from: a wire that doesn't spike costs nothing, while your fabric pays for every gate on every run.

**The time wheel fixes something your player ran into.** Your 8-bit adder layout spent about 26 wire cells a gate, and adiabatic clocking lost because each ramp waits for the longest wire. If delay were a physical wire, temporal coding would make that worse. The time wheel separates delay from distance: a delay is an address in a small local memory. Your signal tree (`tree/engine.ts`) already passes signals one event at a time, so it's a closer fit for this than the gate fabric.

**Where they don't fit.**
- **Reversibility.** A coincidence AND maps many inputs to one output, so it erases what it narrows. It gets none of the adiabatic saving disp's bijections get. There, flip has no meaning.
- **Exactness.** A unit is a learned feature detector with some tolerance, not a function you can check by running it back.
- **Repair.** They don't do fault handling. Your self-test and routing-around would carry over. Their connections are binary, so a broken one can just be redrawn, which is close to what their rewiring step already does.

**The slide's drawback, "can't do matmuls".** That matches your table: analog and stochastic multiply-accumulate only beat digital below about 4 bits. DendroNN avoids matmul in the feature layer. But the readout still has a small int8 layer. "Algebraic AI instead of vector inference" is roughly where disp sits: programs as trees compiled to gates, not weights.

## What I'd take from it

1. Add a timing tier to `model.mjs`: values as arrival times, AND/OR as max/min, energy paid only per edge. Then price a coincidence detector against your digital and analog rows.
2. Try a time-wheel delay in the signal tree instead of delay by wire length.
3. Their rewiring loop (redraw what rarely fires, freeze what often fires) is a cheap search over discrete wiring. It's worth a look next to your combinator search, but that's a separate question.

## Stale doc

`research/AC_IDEA.md` describes the "cascade reducer" substrate, and an Oct 18 commit says that was archived. It should probably be deleted or folded into `SIGNAL_FABRIC.md`. I only read its opening.

## User · 2026-11-03 18:42

delete the stale doc

## Claude · 2026-11-03 18:42

I deleted `research/AC_IDEA.md` and removed its name from the list of research notes in `README.md` (line 228). Nothing else in the repo pointed to it. I haven't committed either change.

*Uncommitted Session Files?*: `research/AC_IDEA.md` (deletion, staged), `README.md`
