# Programming in weight space

*A T3 Code thread, 2026-11-03 to 2026-11-03: weight-space programming against LoRAcles. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-11-03 17:57

evaluate https://rikiyat.github.io/blog/weight-space-programming/ and how close it is to what LoRAcles do

## Claude · 2026-11-03 18:03

Status: I've read the blog post and the LoRAcles abstracts and model cards. Now I'm checking a few setup details in the blog (Exp 3, 7, 8) before writing up the comparison.

## Claude · 2026-11-03 18:08

Status: sources are checked and the comparison is drafted. Now putting together the final reply.

## Claude · 2026-11-03 18:09

**Short answer:** they share a goal on the reading side: look at a network's weights and say in plain words what it does. They share exactly one experiment (Exp 7). Everything else differs. LoRAcles are a trained, read-only probe for the fine-tune changes of big models. On the blog's side, an untrained frontier model acts as an agent that reads and writes small networks. On the one task they share, the blog's approach failed from weights alone.

## Side by side

| | [Weight-space programming](https://rikiyat.github.io/blog/weight-space-programming/) (blog, Nov 2 2026) | [LoRAcles](https://neurips.cc/virtual/2026/loc/sydney/poster/154334#abstractText) (NeurIPS 2026 oral) |
|---|---|---|
| Authors | Takehi, Teoh, Zhang, Khattab (MIT) | De Schamphelaere, Bauer, Nanda, Ong |
| reader | a frontier model ("GPT-6 Astra"), no extra training | the base model plus a reading adapter, trained on 25k–100k LoRAs |
| What it reads | all weights of tiny networks (17k to 7M) | a fine-tune's weight change (a LoRA) on 14B–70B models |
| How the weights get in | decimal numbers in the prompt, or numpy in a Python sandbox | the LoRA's main directions, added into the base model's own hidden state at layer 1 |
| Output | words, or new weights | words only |
| Runs the target network? | in Exp 6–8 (up to 50 runs) and Exp 7 (attention patterns) | [never](https://huggingface.co/ceselder/loracle-qwen3coder-30b-moe#loracle--qwen3-coder-30b-a3b-moe-weight-reader) |

## Where they meet: Exp 7

Exp 7 is the LoRAcle task in miniature: two fine-tunes of the same Gemma 270M, find which one has the hidden behavior (sycophancy, always agreeing with the user's suggested answer). Astra had both full weight sets, so the difference was one subtraction away. But in all four tries, its answer was wrong.Only once it could see attention patterns on texts it wrote itself did it give the true answer. That's running the model, not reading weights.

LoRAcles claim the top score on AuditBench (a benchmark of models with hidden behaviors) from weights alone. That still isn't reliable. The one public LoRAcle model card with numbers reports [48.2%](https://huggingface.co/ceselder/dynamic-loracle-qwen3-14b#dynamic-rank-loracle-v2-rslora--qwen3-14b) for "any of 6 guesses matches" and 13.1% per guess, at the checkpoint picked on that same benchmark. The abstract itself says they are "[prone to hallucinations and currently only elicit the most salient behavioral changes](https://neurips.cc/virtual/2026/loc/sydney/poster/154334#abstractText)."

The gap makes sense. A rank-16 LoRA on a 14B model is tens of millions of numbers, which can't go into a prompt as text. LoRAcles solve this with a learned encoding. The LoRA's directions live in the same space as the base model's hidden state, so the base model reads them in its own internal language. The cost is that a LoRAcle works only on the one base model it was trained for ("[Direction tokens are base-model specific](https://huggingface.co/ceselder/loracle-qwen3coder-30b-moe#caveats)").

## The blog on its own terms

Stronger parts:
- **Exp 3 is the most convincing reading result.** It gets only the middle blocks and can't run the network (the authors checked every run). It still found every copying head (heads that repeat earlier text) in all three models, with no false hits. Copying heads can be computed from weights, but working that out on its own is a real result.
- Unlike LoRAcles, the writing side is new. Exp 5 shows what's going on. In Breakout, Astra "[programs the first layer to compute where the ball would land](https://rikiyat.github.io/blog/weight-space-programming/#figure-1)" and the second layer to move the paddle there. That's writing a rule-based policy and hand-compiling it into an MLP, like the Tracr compiler they cite. It wins hugely where a short rule exists (Breakout 517 vs PPO's 25) and loses where none does (Seaquest 53 vs 89).

Weaker parts:
- **Exp 1 and 2 may have a shortcut.** The input channels come with labels (agent, moving objects, reward targets, obstacles, previous frame). If you look at the per-channel first-layer weight maps, the game can probably be read off easily. The diffusion mistake fits that too: it drew outlines when the models make filled shape, which suggests it read edge templates in the first layer. There's no baseline, like a heatmap of those weights, to rule this out.
- **Exp 8's fix is a known technique the blog itself cites:** [subtract one direction from the weights](https://rikiyat.github.io/blog/weight-space-programming/#figure-2), the method [Arditi et al.](https://arxiv.org/pdf/2406.11717#page=6) used to remove refusal. With 10 or 25 runs the looping barely changed; the jump came at 50. In other words, this is standard editing with a measurement budget. There's no comparison against the standard recipe (mean activation on looping text minus non-looping text).
- One to three attempts per experiment, no error bars, a closed model with no version details, and no paper. The full logs are public, which helps.

## How close are they?

Roughly a third overlap. They share the same reading goal and one task. The method differs: trained vs untrained, injected directions vs text, weight changes vs whole networks. So does the scope: read-only vs read and write. On the writing side, the real neighbors are trained LoRA generators like [Text-to-LoRA](https://arxiv.org/pdf/2506.06105#page=1), which turn a task description into a LoRA. They do for writing LoRAs what LoRAcles do for reading them. LoRAcles' closest ancestor is [Diff Interpretation Tuning](https://arxiv.org/pdf/2510.05092#page=1), which trains an adapter so a model can "describe their own finetuning-induced modifications."

The two fit together more than they compete. For diffs too big for a prompt, a LoRAcle could do the reading and help an Astra-style agent. A LoRAcle's output could also seed the agent's edits.

*Automation Opportunity:* `scripts/verify-source.sh -g` shows only about 80 characters around each match, so I had to read its cache with a Python one-off to see each experiment's setup box. A `-C <chars>` flag for wider context would save that step.

## User · 2026-11-03 18:18

Is there anything yet that can do LoRA read-write / i.e. like a general LoRA-finetuned NLA thing?

## Claude · 2026-11-03 18:25

Status: I've found the pieces and checked the main papers. Now I'm verifying two last links and writing up the answer.

## Claude · 2026-11-03 18:28

**Short answer:** Not yet. At least, I couldn't find one. Nobody has published a weight-space NLA (natural language autoencoder). That would be a system that turns a LoRA into text, rebuilds the LoRA from that text alone, and trains both halves on how closely the rebuild matches. Both the reading side and the writing side already exist, but nobody has joined them into a round-trip yet. The NLA paper even names both as related work.

If you mean an NLA whose verbalizer and reconstructor are LoRA adapters, that already exists. For example, [these Ministral-3B checkpoints](https://huggingface.co/mjkenney/nla-ministral3-3b-codi#files-per-nla-folder) ship both halves as LoRAs. They still read and write activations, though, not LoRAs.)

## What exists

| Piece | Reads | Writes | Round-trip through text? |
|---|---|---|---|
| [NLAs](https://transformer-circuits.pub/2026/nla/) (Anthropic, May 2026) | an activation → text | text → activation | yes, trained with RL on rebuild quality |
| [LatentQA](https://arxiv.org/pdf/2412.08686#page=5) | activations → answer | weights, by backprop through the reader | no |
| [LoRAcles](https://neurips.cc/virtual/2026/loc/sydney/poster/154334#abstractText), [Diff Interpretation Tuning](https://arxiv.org/pdf/2510.05092#page=1) | LoRA / weight diff → text | — | no |
| [Text-to-LoRA](https://arxiv.org/pdf/2506.06105#page=1), [Doc-to-LoRA](https://pub.sakana.ai/doc-to-lora/#dtbody), [Drag-and-Drop](https://arxiv.org/pdf/2506.16406#page=1), [SOLAR](https://arxiv.org/pdf/2605.20189#page=8) | — | text or documents → LoRA | no |

The NLA paper has a related-work section literally titled "[Reconstructing activations and weights from text](https://transformer-circuits.pub/2026/nla/#nla-figure1-v2-hint-a)." It cites LoRA-behavior readers on one side and text-to-LoRA writers on the other, then builds only the activation version. It also mentions a parallel effort, Chalnev's "Cycle-Consistent Activation Oracles," which is again activations only. One telling detail: Euan Ong co-wrote both the NLA paper and LoRAcles. So that group already has both halves.

LatentQA is the oddest near-miss. It writes weights using language, but by a different trick: it [backpropagates the reader's answer loss into the target model](https://arxiv.org/pdf/2412.08686#page=5), so "make the reader say X" becomes a weight edit. You could do the same with a LoRAcle as the judge. Train a LoRA until the LoRAcle says "this makes the model talk like a pirate." The risk is getting weights that fool the reader rather than weights that actually do it. That's because a LoRAcle sees only a summary of the top directions.

## Why you can't just glue them together now

- Different base models: the public LoRAcles sit on Qwen3-14B, Qwen3-Coder-30B and OLMo. Text-to-LoRA is on Mistral-7B, and Doc-to-LoRA on Gemma-2-2b. A LoRA only means something on its own base.
- The LoRA shapes aren't the same either. Text-to-LoRA writes rank-8 adapters on two attention matrices. LoRAcles were trained on rank-16 adapters across attention and MLP layers.
- The text side lines up well, though: LoRAcles output one-sentence behavior summaries, and Text-to-LoRA takes short task descriptions.

## What a LoRA NLA would look like

1. **Verbalizer:** a LoRAcle (the LoRA's main directions go into the base model, and text comes out).
2. **Reconstructor:** a Text-to-LoRA-style hypernetwork on the same base model, text in, LoRA out.
3. **Loss on behavior, not matrices.** Compare base+original LoRA against base+rebuilt LoRA on a set of probe prompts (KL between their outputs). That's Doc-to-LoRA's training signal. Comparing the matrices directly is a bad idea for two reasons. The same LoRA has many equivalent (A, B) pairs, since you can multiply A by any invertible matrix and B by its inverse. And most of a LoRA's numbers don't affect behavior anyway.
4. **Training like NLAs:** a supervised warm start (LoRAcle Q/A data plus Text-to-LoRA descriptions), then RL on the verbalizer with reward = minus the KL, plus a penalty for drifting from readable text.
5. **Data:** LoRAcles' self-supervised pipeline already makes on the order of 100k LoRAs from small document sets. That's the training corpus.

Two reasons it might work better than the activation version. A LoRA's effect is usually a handful of salient changes, which is about what a few hundred tokens of text can hold. And the rebuild check measures real behavior, not a vector distance. The main risk is one the NLA paper already hit. As rebuild quality improves, the text turns into a private code that only the reconstructor understands. The cost is a forward pass of base+LoRA on the probe set for every reward. That's cheap per LoRA but adds up under RL.

## User · 2026-11-03 18:34

What does the lora embedding look like in the original loracle paper and how plausible is it that one could take like a frontier multimodal model and train across a variety of models so that it has to like reconstruct / intuitively absorb the nature of the model's latent space in order to correct write loras (as opposed to just being able to assume the Lora works in its own activation subspace) - this would basically just be like in-context learning of activation space (?). Give me your in-depth intuition on this.

## Claude · 2026-11-03 18:43

## What the LoRAcle input looks like

One caveat first: the paper's PDF is behind OpenReview's bot check (its API blocks scripts too), so I couldn't read the method section. What follows is from the authors' released model cards, which include the extraction and injection code.

- **Every token is one direction in the residual stream** (the main hidden-state vector each layer reads from and writes back to, width d_model). There are no learned projections.
- **Seven "sides" per layer.** Five are read sides: the directions that q, k, v, gate and up listen to. Two are write sides: the directions that o and down write into. For each side, the [code](https://huggingface.co/ceselder/loracle-qwen3coder-30b-moe#extracting-tokens-from-a-new-lora-you-want-to-interpret) builds a Gram matrix (ΔWᵀΔW for reads, ΔWΔWᵀ for writes) and takes the top-16 eigenvectors scaled by √eigenvalue. Those are just the residual-side singular vectors of the weight change.
- **Layout is rank-first.** All layers × sides for singular direction 0 come first, then direction 1, and so on. That gives 16 × 48 × 7 = 5376 tokens for the 30B MoE model. The 14B model [uses a variable rank](https://huggingface.co/ceselder/dynamic-loracle-qwen3-14b#architecture), K × 40 × 7.
- **How the tokens get in.** The prompt says "[This block encodes a weight update applied to you](https://huggingface.co/ceselder/loracle-qwen3coder-30b-moe#how-to-run-it-inject-tokens--generate)…", followed by `SVD 0: ? ? ?…` with 336 placeholders per rank. At the output of layer 1, each placeholder's hidden state h becomes h + ‖h‖·v̂. The code normalizes v to unit length first, so the singular-value size is dropped and only rank order says which direction is strongest.
- **It's an activation oracle in disguise.** This is the same injection [Activation Oracles](https://arxiv.org/pdf/2512.15674#page=3) use: " ?" placeholders, added after the second layer. A LoRAcle is an activation reader that gets handed LoRA singular directions as if they were activations.

What it throws away matters for your question:
- The non-residual side of each matrix: which query pattern, which MLP neurons, which heads.
- The pairing between what a module reads and what it writes.
- Which layer a token came from. Every token goes in at layer 1, and only its slot position encodes the layer.

So a LoRAcle sees "where in my residual stream this fine-tune listens and writes, ranked, per layer", not the wiring in between. It still works because a LoRA trained on dog-adoption documents writes toward the model's own dog-adoption directions, and the model already knows what its own directions mean. That's exactly the "own activation space" crutch you named, and it's why the card says the tokens don't transfer between base models.

## Splitting the cross-model idea

Writing a LoRA for some model M needs three kinds of knowledge:
1. **Basis:** what M's residual coordinates mean.
2. **Dynamics:** what happens to M's behavior if you push direction u at layer l.
3. **Task:** what behavior you want.

A frontier model already has the task part. "In-context learning of activation space" is a good name for learning the basis in context. My intuition is that the basis is the easy part and shouldn't be learned in context at all. The dynamics are the real problem, and they need interventions, not a snapshot of the space.

### The basis is mostly linear algebra
- Model representations [converge](https://arxiv.org/pdf/2405.07987#page=1), and steering interventions [transfer between models through learned mappings](https://arxiv.org/pdf/2503.04429#page=1) of their activation spaces.
- A [shared activation interface](https://arxiv.org/pdf/2608.09521#page=1) works with one linear adapter pair per model. A new model "joins by fitting only its adapter pair" on unlabeled text.
- Dar et al. already did cross-model weight writing: they built a classifier "[without training](https://arxiv.org/pdf/2209.02535#page=1)" by translating a fine-tuned classifier's parameters to another model through the shared vocabulary.
- Every model also has built-in anchors. The embedding and unembedding matrices tie residual directions to tokens, and the [tuned lens](https://arxiv.org/pdf/2303.08112) ties middle layers to the output.

Transformers can learn linear regression in context, so in-context basis inference is plausible. But pinning down a d-dimensional map takes on the order of d anchor vectors per layer: about 5120 for a 14B model, times 40 layers. That's far too much context for something a least-squares solve does exactly in seconds.

The better move is to make the writer basis-free. I'd call it **LoRA by example**: express each rank-1 piece uvᵀ as "read like M's activations on these texts, write like M's activations on those texts (or with-prompt minus without-prompt)". The writer outputs texts, weights and layers, and each target model compiles them into its own basis by running them. Difference-of-means steering, ROME-style edits and context distillation already work this way. M is the best model of M's own latent space, so let it do that part.

### The training-diversity problem
If you do insist on learning across models, the binding limit is how many genuinely different models exist (a few hundred base models), not context length. Below a [task-diversity threshold](https://arxiv.org/pdf/2306.15063#page=1), a transformer memorizes its training tasks instead of learning to infer new ones. Here that would mean a per-model lookup table.

The basis part has a free fix: [computational invariance](https://arxiv.org/pdf/2401.15024#page=2). You can rotate a transformer's residual stream by any orthogonal matrix and fold the rotation into the weights without changing what it computes. Shuffling heads and MLP neurons works the same way. That gives unlimited "new" bases and forces real basis inference. But rotated copies have identical circuits, so this does nothing for dynamics. You'd learn the easy part perfectly and still memorize the hard part.

### Dynamics are the hard part
- **A snapshot isn't enough.** Anchor activations tell you what a direction means, not what pushing it does.
- **Same-model writing isn't solved either.** Text-to-LoRA is limited, and LoRAcles only catch the most salient changes.
- **Alignment is weakest where LoRAs act.** The original LoRA paper found that ΔW "[only amplifies directions that are not emphasized in W](https://arxiv.org/pdf/2106.09685#page=12)", meaning fine-tunes act on quiet directions. Cross-model alignment is fit mostly on loud, high-variance directions. So a translated latent space is probably least accurate right where LoRAs operate. "Quiet in W" and "low variance in activations" aren't the same thing, so treat this as an intuition, not a result.
- **Anatomy priors probably do transfer.** Facts sit in mid-layer MLPs, refusal is roughly one direction, style lives late, induction heads are universal. A cross-model writer could learn where to edit, then fill in the exact directions with a few forward passes. That's the blog's forward-pass agent, but amortized.

## What I'd build and test
- **Do the canonical-space step explicitly**, with an anchor corpus and a per-layer solve or per-model adapters. Don't make it in-context.
- **Reading baseline:** for each LoRA direction, show a frontier model the anchor texts that activate it most (standard auto-interpretation). It needs no training and works on any model. If a trained cross-model LoRAcle can't beat this, "absorbing the latent space" isn't buying anything.
- **Writer:** LoRA by example, plus k forward passes for refinement. Train it on behavioral KL (context distillation) across many models, with rotation augmentation.
- **Decisive test:** hold out a whole model family and compare three things: the writer one-shot, the writer plus k forward passes, and plain context distillation at the same compute. Only a win over plain context distillation shows real cross-model understanding.

**Bottom line:** basis inference in context is plausible but low-value. Anchors plus a solver do it exactly, and rotation augmentation can make a learned version honest. What's worth learning across models is a dynamics prior: how transformers respond to edits. A cross-model writer with forward passes in the loop seems reachable now. A one-shot writer with no forward passes that works on an unseen architecture would surprise me.

*Automation Opportunity:* `scripts/verify-source.sh` can't get past OpenReview's bot check, and the `api2.openreview.net` API returns the same 403. A Wayback fallback for `openreview.net/pdf?id=` URLs might get through. Otherwise, for workshop papers like this one, the authors' Hugging Face or GitHub pages are the practical source.

## User · 2026-11-03 23:09

wait why do loras act on quiet directions? Also, how many models are there exactly on hugging face? Why wouldn't it be possible to do just a huge pretrain on all the ML models we have?

## Claude · 2026-11-03 23:14

## Why LoRAs act on quiet directions

First, a correction to my last message. The LoRA paper's evidence is narrower than I made it sound. It's one matrix (the query weights at layer 48 of GPT-3) at rank 4. Here's what they measured:

- They took the LoRA update's own top directions and asked how strongly the original weight matrix W uses them.
- Answer: 0.32. For comparison, W's own top directions score 21.67, and random directions score 0.02.
- So the directions already exist in W, but faintly, and the LoRA turns them up by a factor the authors call "[rather huge: 21.5](https://arxiv.org/pdf/2106.09685#page=12)."
- A later paper backs this up more broadly: LoRA creates "[new, high-ranking singular vectors, which we call intruder dimensions](https://arxiv.org/pdf/2410.21228#page=1)," and full fine-tuning doesn't.

My intuition for why (my reasoning, not the papers' explanation):

1. **The gradient points where the model is wrong.** A linear layer's gradient is (output error) × (input). The error is large only where the layer isn't already producing what the new task needs. If W already did that loudly, there'd be little error there. So updates land outside what W does strongly.
2. **Narrow tasks need features the model learned but rarely uses.** Pretraining picks up "talk like a pirate" or "answer in SQL" faintly, because they rarely help predict general text. A fine-tune makes one of them central. The fix is turning up the volume on a feature that's already there, which matches the 0.32-vs-0.02 result.
3. **Loud directions are load-bearing.** Everything the model does runs through its strongest directions, including handling the fine-tuning text itself. Big changes there raise the loss, so quiet directions are the cheap place to move.
4. **LoRA concentrates the change.** It starts at zero and has only a few directions to work with, so it piles a large change into a few of them. Full fine-tuning spreads small nudges across many directions instead.

This also weakens one claim from last time. I said cross-model alignment would be worst exactly where LoRAs act. But "quiet in W" isn't the same as "rare in activations": a LoRA's input side lines up with whatever activations show up on its training data, and those can be loud there. Treat that claim as a guess, not a result. Building LoRAs from examples sidesteps it either way, because the directions come from the model's own activations on text where the feature is active.

## How many models are on Hugging Face

Counts from the Hub today (Nov 3, 2026):

| Slice | Count |
|---|---|
| All model repos | 3,209,425 |
| Tagged text-generation | 433,381 |
| Using the PEFT library (mostly LoRA adapters) | 274,118 |

Direct children of two popular base models:

| Base | Adapters | Fine-tunes | Quantized | Merges |
|---|---|---|---|---|
| Llama-3.1-8B-Instruct | 3,032 | 3,306 | 956 | 105 |
| Qwen2.5-7B-Instruct | 2,891 | 3,247 | 446 | 170 |

Repos aren't distinct models: the count includes quantized copies, duplicates and test uploads. More importantly, "[fewer than 20 Model Trees cover most models](https://arxiv.org/pdf/2410.13569#page=2)" (a tree is one base model plus everything fine-tuned from it; that figure was measured in 2024). So my earlier "a few hundred models" was roughly right about independent bases that matter, but not about raw counts.

## Why not just pretrain on all of them?

You could, and part of it would probably work well. The Hub's base-model links give you millions of (base, change, model card) triples for free. That's the same format LoRAcles and Text-to-LoRA train on, just labeled by people. Four things limit it:

1. **The real diversity is small.** Within one tree, learning is easy: "[even a linear classifier trained on a single](https://arxiv.org/pdf/2410.13569#page=1)" tree works. Learning across trees is the hard part, and you get roughly 20 big trees plus a long tail. A giant pretrain would end up with excellent experts for each big tree and weak cross-model skill. That's the memorization regime from the task-diversity result last time. It's like pretraining on 3 million documents where most are near-copies of 20 books.
2. **The labels are weak.** "[Most models remain undocumented](https://arxiv.org/pdf/2503.10633#page=1)." Many cards are the auto-generated "fine-tuned version of X on an unknown dataset." Real labels mean running each model on test prompts. That's affordable for small models and expensive for 70B ones.
3. **The input is huge and full of symmetries.** A base model is billions of numbers, and its neurons and heads can be shuffled without changing what it does. Encoders that respect this exist ([graph metanetworks](https://arxiv.org/pdf/2312.04501#page=1) treat a network as a graph of neurons), but they've only been shown on small networks. Changes can be compressed (LoRA factors, or an SVD of the weight difference); whole base models can't, cheaply.
4. **Weights alone teach weight statistics, not function.** Masked weight prediction learns what Llama fine-tunes look like. Learning what they do needs a behavioral signal, which brings back the cost of running the models.

What I'd expect to work:
- **Per tree:** scale LoRAcle-style training to every child of each big base. Use cards as weak labels and test-prompt behavior as strong ones. That's a straightforward scale-up.
- **Free held-out test:** the roughly 3,000 real adapters per popular base. Ask the reader to describe a random adapter and compare against its card.
- **Across trees:** Hugging Face can't supply the independent roots this needs, so make them. Train thousands of small models from scratch with different seeds, data and architectures, and add shuffle/rotation augmentation. The open question is whether what's learned on small models carries over to 70B ones.

The bottleneck isn't the number of repos. It's the number of independent pretraining runs.
