# Continuity under selection

> **Proposed design principle for Dither.** This draft asks what every mechanism should preserve as it learns. The examples below are design tests. The protocol does not enforce them yet. [About this draft](ai-disclosure.md)

The [knitting circle](overview.md) has five years of messages. A new way to store them costs half as much. The new store passes every test the circle agreed on, including a byte-for-byte comparison of the messages.

One member wrote a tool that lets people find a pattern from a fragment of an old conversation. Its index includes years of corrections from the knitters. Those live only in the old search service. She could transfer them in a week with both stores running. She finds out about the switch the morning after the old service shuts down.

What did the circle learn? It learned that there's a cheaper way to store messages. It also made a decision about whether the search tool was worth keeping. Nobody got to try the cheaper store *with* the tool.

## The proposed rule

**Let selection act on the smallest thing the evidence gives us reason to replace. Give the people and systems that depend on it time and means to carry what they value into what comes next.**

A strategy can lose a trial. Its author can learn from the result and try again. Parts of the losing strategy can enter the winner. A group can split, merge with another group, or decide that a practice has run its course. All of these are compatible with continuity.

The danger is that losing one contest can take away the means to enter the next. A route loses traffic, so the network stops learning how well it works. A member loses income, so their needs disappear from bids. A group loses a vote, so its members lose the records needed to make their case next time. In each case the winner can look increasingly good even if nothing about it improves.

This is how an early advantage can become permanent. Paying for a little traffic on alternative routes keeps measurements coming in. Returning a share of common income to members lets them express demand after a setback. Letting a group take its history with it gives a rival institution a chance to demonstrate a better rule. Each preserves a way for the system to discover that its last decision was wrong.

It also gives a reason for [Dither's design tenets](../dither.md). Modularity limits what one decision can displace. Interoperability lets a community change one part while the others keep working. Being able to run the system ourselves keeps a provider from deciding unilaterally when our opportunity to adapt ends.

## What should continue?

Three different answers matter. A design can preserve any one while losing the others.

- **Knowledge.** Can a successor use what someone learned? A working importer can preserve years of work after the original program disappears.
- **Influence.** Could an objection or a better proposal have changed the result? Two unanimous votes can differ here if one was held after the change became irreversible.
- **The participant.** Can the person or community keep living, working and forming preferences of its own? A perfect copy of its records says little about that.

At each scale, ask whose continuity is at stake. The network can thrive while a small community disappears. A community can preserve its traditions by closing off opportunities for newcomers. The owner of a relay can lose a profitable position while everyone who relied on it keeps service. Which of these losses deserve protection is a choice the community has to make explicit.

## A test for changes

Before comparing candidates on cost or performance, write down **what may lose, who depends on it, and what they must still be able to do**. Include people who could disappear from the measurements after the change. Decide what evidence would justify retiring the old arrangement.

Under this proposal a change qualifies only if each promised ability survives directly or the affected party has a feasible way to carry it forward before it is lost. Among qualifying changes, optimize freely. If none qualify, the tradeoff belongs to the people deciding the promises. Adding a penalty to a score would let enough savings elsewhere silently buy away any one group's protection.

For each promised ability, walk through a response under realistic limits on time, money, access and attention. When will the affected party find out? Can they get the necessary information, organize, and actually finish an appeal, repair, migration or fork? Who keeps the old service available and pays for the overlap?

For a time-limited change, check that **time left at notice ≥ time to complete a response**. Start the clock when the affected party can reasonably learn enough to act. A response that lacks permission, funding or a working destination is unavailable, however long the clock runs. Test the whole sequence of changes together. A week to export an archive buys very little if the key needed to read it expires tomorrow.

In the circle, suppose the old store will stay online for ten days after the announcement. The maintainer checks in weekly. That leaves as little as three days for a seven-day transfer. **Reject this schedule** if keeping the corrections is part of the promise, however large the storage savings. The circle could fund a longer overlap, test a converter before switching, or decide openly to retire the corrections.

Apply the same test to a change in the promise itself. If the new rules remove someone's right to appeal, give them a chance to challenge that change while the old rules still apply.

## How this constrains the stack

| Decision | What may lose | What to check before accepting the change |
|---|---|---|
| [Programs and verification](01-agent.md) | A slower implementation | Can a peer still check the result against the original specification and run a fallback without the winning provider? |
| [Routing and storage](02-coupling.md) | The usual relay or host | Move a community's actual load to an independent provider within its privacy and price limits. Can it finish the move before service ends? |
| [Markets and forecasts](03-market.md) | A poor prediction | Can the forecaster correct it and earn trust again? Can a competing explanation still reach the people who will check it? |
| [Money](04-money.md) | A business or an accumulated advantage | After income stops, can a member still communicate, express demand and try another line of work? Price those actions against the proposed basic income. |
| [Identity](notes/node-as-software.md) | Confidence that two accounts act independently | Can two people wrongly grouped together reach a reviewer without spending the very entitlement under dispute? |
| [Governance](06-governance.md) | A proposal | Can the losing group inspect the reasons, organize and bring new evidence before implementation closes that option? |
| [Protocol evolution](07-evolution.md) | A version or an entire institution | Can a minority run its own version with the records it is entitled to keep and still transact with willing peers? |

For a safety incident, waiting can itself destroy what people need. A node may have to stop using a compromised key immediately. Separate that decision from erasing a member's history or ending their membership. Where recovery needs prior arrangements, test them before the incident. Privacy, consent and agreed deletion limits still apply to every copy.

## What this adds to Dither's theory

The [five viability conditions](mathematical-core.md) ask how a network stays capable of learning and governing itself. The [payment rule](notes/protocols-as-priors.md) asks whose expected loss a payment reduces. Continuity asks **who will still be able to register a loss after the update**. A change can improve every measured outcome among the remaining participants by making the worst-served ones disappear from the sample.

Cheap exit covers part of this. A member might be able to leave for free and take every message, yet lose the chance to contribute the search tool to the new system. There is value in being able to stay and change the outcome, too.

This matters especially when software improves itself. A hundred individually reasonable updates can go by before a community sees the effects of the first. A proposed optimizer should have to demonstrate the promised abilities across the whole run, including when the rules for scoring it change. A faster search can spend some of its gains testing alternatives before anyone has to live with the result.

## Where the theory could be wrong

**The engineering bet** is that preserving opportunities to respond improves learning enough to justify the cost. Try a variation on the [alternative route experiment](notes/contestability.md). Give three networks equal budgets. One always buys the cheapest route and forgets the rest, one saves the alternatives' descriptions, and one regularly pays them to carry traffic. Change demand after different intervals. Track cost, recovery time and service to the original set of users, including anyone who dropped out. Look for when the extra spending crowds out better entrants or buys no improvement in recovery.

**The moral question** survives even if the experiment fails. Suppose we knew the displaced members would never teach the network anything useful again. What would we still owe them? An answer to that question determines which promises we keep even when breaking them would improve the score.
