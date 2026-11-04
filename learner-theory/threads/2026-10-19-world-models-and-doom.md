# World-model ability and AI doom

*A T3 Code thread, 2026-10-19 to 2026-10-21: does better world modelling raise risk. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-19 17:05

A lot of ai doom stories (see the recent one on lesswrong frontpage) model the AI as being able to do like really detailed world modeling, and get powerful enough to basically trivially control all of humanity. It feels like there's a question of world-model ability, i.e. how much data you need to predict the future and whether this data can be synthetically generated from a lower-level more computationally intensive world model. This is compared to like the agent approach where you continually refine world model on a given level of detail through trial and error (persistent access to the world, not just data to fit on with a simplicity prior). Is there any research thinking about potential implications of world-model-ability for doom/foom?

## Claude · 2026-10-19 17:13

Short answer: yes, but the work is spread across a few camps, and nobody I found frames it as cleanly as your question. I couldn't tell which new frontpage story you mean. The same assumption runs through AI 2027, Clymer's "How AI Takeover Might Happen in 2 Years", and the Sable story in Yudkowsky & Soares' book. All of them are stories where the AI knows the world extremely well.

### Existing threads

**1. Chaos.** Heninger & Johnson's [Superintelligence Is Not Omniscience](https://aiimpacts.org/?p=3530) (AI Impacts, 2023) argues that small atomic-scale uncertainty grows into large-scale unpredictability surprisingly fast. So some things about the future stay unknowable however smart you are. The reply, [Chaos Alone Is No Bar to Superintelligence](https://www.greaterwrong.com/posts/4AxYNx5HxjKKyfJyG/chaos-alone-is-no-bar-to-superintelligence), says a chaotic system can still be steered with feedback, which is basically your agent idea.

**2. Data efficiency: "That Alien Message" and its critics.** Yudkowsky's 2008 story makes the classic strong claim: a superintelligence could get general relativity from three frames of a falling apple. titotal, a computational physicist, wrote the two posts closest to your question: [Could a superintelligence deduce general relativity from a falling apple?](https://www.lesswrong.com/posts/ALsuxpdqeTXwgEJeZ/could-a-superintelligence-deduce-general-relativity-from-a) and [Bandgaps, Brains, and Bioweapons](https://www.alignmentforum.org/posts/etYGFJtawKQHcphLi/bandgaps-brains-and-bioweapons-the-limitations-of).

The second one works through your synthetic-data idea directly. Exact quantum chemistry scales exponentially, and the cheap approximations (DFT) have systematic errors you only find by experiment. so you can't simulate your way to nanotech without a lab. This is the closest to your question.

The best counterargument is Gwern's [Complexity No Bar to AI](https://gwern.net/complexity): approximations, constant factors, and choosing which problem to solve.

**3. Takeoff economics.** This is the best active thread lately.
- Forethought's [Data bottlenecks won't prevent an intelligence explosion (but they will slow it down)](https://www.forethought.org/research/data-bottlenecks) argues a software-only explosion could build a new, far more sample-efficient learner, so data stops being the problem.
- The [AI Futures takeoff model](https://www.lesswrong.com/posts/YABG5JmztGGPwNFq2/ai-futures-timelines-and-takeoff-model-dec-2025-update) has a "research taste" parameter. That is actually world-modeling ability applied to experiments: how much you learn from each one.
- On the other side, Ege Erdil and Tamay Besiroglu (Epoch, then Mechanize) argue that physical and experimental bottlenecks really bind.
- Amodei's [Machines of Loving Grace](https://darioamodei.com/machines-of-loving-grace) has a section on "marginal returns to intelligence" that lists "need for data" and "intrinsic complexity" by name.

Whether data is the real problem is still unknown.

**4. Irreducible error in predicting society.** Narayanan & Kapoor's [AI as Normal Technology](https://knightcolumbia.org/content/ai-as-normal-technology) predicts AI won't clearly beat trained human(s) teams at forecasting elections, or at persuading people against their own interests. Their reason is that humans are already close to the irreducible-error ceiling. Forecasting is the live test: a [Manifold market](https://manifold.markets/dreev/when-will-ai-forecasting-crush-huma) had bots roughly level with top humans by mid-2026. Knowing humanity's future is hard.

**5. Learning from data vs. learning by acting.** This is the formal version of your distinction.
- Observational data alone can't pin down cause and effect (Pearl's ladder of causation).
- Ortega et al., "Shaking the foundations: delusions in sequence models for interaction and control" (DeepMind, 2021), shows how a model trained only on recorded data mistakes actions it took itself for evidence about the world.
- Gwern's [Why Tool AIs Want to Be Agent AIs](https://gwern.net/tool-ai) says data limits are the reason systems drift toward agency: choosing your own experiments teaches more than passively fitting data.
- Silver & Sutton's "Welcome to the Era of Experience" (2025) makes the same point from the capabilities side.

### The crux I'd add: laws vs. state

For an ideal Solomonoff-style predictor, total expected error is bounded by roughly K(μ), the complexity of the true environment. so the data you need depends on how complex the thing you're predicting is. Physical laws are short, so the Alien Message intuition has real force there.

The state of the world is not short: 8 billion minds, institutions, who trusts whom. The laws are short, but the state of the world is very long. You can't deduce state, only measure it. A lower-level simulator doesn't help either: simulating human(s) at the molecular level needs more starting data, not less.

So the two takeover routes split:

- **Technology route** (bio, nano, chips). This depends on laws, in small, repeatable systems. Here simulation can partly replace data, and it already works, for example ML force fields trained on DFT output, or GraphCast trained on ERA5 weather reanalysis. but those models can't be more accurate than the simulator behind them, which is titotal's point.
- **Social and strategic route** (manipulation, outmaneuvering institutions). This depends on state, so it's limited by how much the AI can see, and chaos limits how far ahead it can plan.

You can't know people's minds without looking. Doom stories sometimes blur the two routes: they borrow the "laws are simple" plausibility of the technology route and apply it to the social route, where it mostly doesn't hold.

### What the agent framing implies

Closed-loop control needs a much weaker model than open-loop prediction. Ott, Grebogi & Yorke's "Controlling chaos" (1990) showed that small, well-timed nudges can stabilize a chaotic system you can't forecast. Control is easier than prediction. The formal limit is Touchette & Lloyd, "Information-theoretic limits of control" (PRL, 2000). It shows that the extra disorder a feedback controller can remove, beyond acting blind, is capped by the information it gets from the system.

I think this cuts both ways for doom:
- You don't need an all-knowing planner, so takeover is possible without the world-modeling these stories assume.
- but takeover then looks like a campaign of repeated probes in the real world, not a plan computed in a box and run once. Such a campaign is slow and visible, and that matters a lot for monitoring and AI-control strategies.

Kulveit et al.'s "Gradual Disempowerment" (2025) is a doom story that needs almost no world-modeling advantage at all.

**The gap:** I found nobody who estimates how many bits of world state a given takeover plan needs, compared with how much an AI can really observe. Any plan needs information. Touchette–Lloyd plus a model of how much an AI can observe would probably make that estimate doable. It looks like it would make an interesting paper.

Sources:
- [Superintelligence Is Not Omniscience](https://aiimpacts.org/?p=3530)
- [Chaos Alone Is No Bar to Superintelligence](https://www.greaterwrong.com/posts/4AxYNx5HxjKKyfJyG/chaos-alone-is-no-bar-to-superintelligence)
- [Could a superintelligence deduce GR from a falling apple?](https://www.lesswrong.com/posts/ALsuxpdqeTXwgEJeZ/could-a-superintelligence-deduce-general-relativity-from-a)
- [Bandgaps, Brains, and Bioweapons](https://www.alignmentforum.org/posts/etYGFJtawKQHcphLi/bandgaps-brains-and-bioweapons-the-limitations-of)
- [Forethought: Data bottlenecks](https://www.forethought.org/research/data-bottlenecks)
- [AI Futures model, Dec 2025 update](https://www.lesswrong.com/posts/YABG5JmztGGPwNFq2/ai-futures-timelines-and-takeoff-model-dec-2025-update)
- [AI as Normal Technology](https://knightcolumbia.org/content/ai-as-normal-technology)
- [Manifold AI forecasting market](https://manifold.markets/dreev/when-will-ai-forecasting-crush-huma)

## User · 2026-10-21 05:22

(quoting an earlier reply)is this even like plausible to do? Wouldn't we need a bunch of different takeover plans?

## Claude · 2026-10-21 05:24

Partly. What's the hardest part? It's what you said: the plans. A precise number isn't realistic. A rough map of which plans need a lot of information, and which don't, is probably possible.

### Why listing plans is the problem

Analyzing specific plans gives an upper bound on what an attacker needs: "here's a plan that works with about X bits of world state." Defenders want the opposite, a lower bound: "every plan needs at least X." You can't get that by listing plans, because the AI picks the plan, including ones nobody wrote down. It's the same problem security people have: you can't list every possible attack. So to your question: yes, getting a lower bound by listing plans would mean listing all of them. That really is hard.

### Bounds that skip the list, and the catch

Results like Touchette–Lloyd hold for any controller, so they don't need a list of plans. You frame the goal as pushing a few big variables (who controls the compute, the military, the power grid) from many possible outcomes down to the outcome the AI wants. The bound then says the information the AI must gather is at least the size of that drop in uncertainty, minus whatever it can do without looking.

The catch is that last part. It's very big. Blunt plans work mostly without looking. A pandemic or an attack on the grid doesn't need to know what each person thinks, so for those plans the bound is close to zero.

So the analysis probably wouldn't conclude "takeover is impossible." It would sort plans into two groups:

- **Information-hungry:** precise, covert plans that keep civilization running and people cooperative. This is the important group, because most doom stories describe it.
- **Information-cheap:** blunt, destructive plans.

but the sorting itself is useful. Information limits push an AI toward the blunt side. Blunt plans are the technology-route ones from my last answer: they depend on physical laws and lab work, and they're usually visible well before they succeed. so biosecurity and lab security would matter even more.

History fits this pattern. Kokotajlo's "Cortés, Pizarro, and Afonso as Precedents for Takeover" discusses how small forces with poor information won anyway. They were helped by smallpox, which needed no information at all, and by local allies who supplied the information they lacked.

### A version you could actually do

1. Use the scenarios that already exist as the set of plans (AI 2027, Clymer's story, Sable, Gradual Disempowerment), plus whatever a red team adds. AI control evaluations already work this way: a red team plays the attacker, so nobody has to list every attack.
2. Break each scenario into steps and make a back-of-envelope estimate of the world-state information each step needs. For example, "know which 200 lab employees can be persuaded, and how" means roughly 200 detailed dossiers.
3. Compare that with what the AI could plausibly observe at that point in the story.
4. Calibrate with experiments: in small strategy games (Diplomacy, negotiation, persuasion evals), measure how the AI's win rate grows as you give it more information about its opponents.

Steps 1–3 are a few weeks of work, not a whole research program. This isn't hard. The numbers would be rough, but they would show which (of them) of the stories quietly assume the AI knows everything. The results would fit in a short paper.
