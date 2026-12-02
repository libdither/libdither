# Circles

- **Kind:** trust-graph personal currencies
- **Status:** v2 live on Gnosis Chain
- **Anchor:** `circles`

## What it is

[Circles](https://docs.aboutcircles.com/readme.md) is a basic-income currency where every registered person mints their own token, and those personal tokens turn into one spendable currency through a public trust graph. It is the closest thing running today to Dither's money design ([4 · Money](../stack/04-money.md)): a currency that melts if you hoard it, a basic-income drip, local trust that composes into payments between strangers, and group currencies that act like local pools.

The [v2 whitepaper (v2.2.1)](https://whitepaper.aboutcircles.com/#page=4) says the whole protocol comes down to five rules:

1. **Universal access.** Anyone can open an account.
2. **Distributed issuance.** Each human account mints **1 CRC per hour**. Unclaimed minting expires after [14 days](https://docs.aboutcircles.com/overview/how-it-works/personal-currency.md).
3. **Demurrage.** Every CRC loses **7% a year**. The loss is applied daily as a factor of `0.93^(1/365.25)` ([whitepaper p.4, fn. 8](https://whitepaper.aboutcircles.com/#page=4)).
4. **Rule of Trust.** If A trusts B, anyone holding B-CRC can swap it 1:1 for any CRC that A holds. Chaining these swaps lets you pay people you don't trust directly ([transitive transfers, p.12–14](https://whitepaper.aboutcircles.com/#page=12)).
5. **Groups.** A group mints its own CRC 1:1 against members' CRC, which it locks in a vault. Any holder of the group's CRC can redeem it 1:1 against whatever sits in that vault ([p.22](https://whitepaper.aboutcircles.com/#page=22)).

Organizations (shops, apps, AI agents) hold and spend CRC but [can't mint any](https://whitepaper.aboutcircles.com/#page=4).

**Two generations:**

- **v1** launched on xDai in October 2020 ([The Block](https://www.theblock.co/post/355133/circles-v2-launches-martin-koppelmann-gnosis-dao)). xDai is the chain later renamed Gnosis Chain.
  - **Issuance went up over time.** The [v1 Hub](https://github.com/CirclesUBI/circles-contracts/blob/ddd53e50b6b12d26d13151ac16cc049e9eeb75ea/contracts/Hub.sol#L10-L16) raised its `issuance` rate by 7% a year instead of using demurrage.
  - **Trust had a size.** Each trust edge was a [percentage limit from 0 to 100](https://github.com/CirclesUBI/circles-contracts/blob/ddd53e50b6b12d26d13151ac16cc049e9eeb75ea/contracts/Hub.sol#L139-L151).
  - **Payments were checked on chain.** Routes were found off-chain by a Rust max-flow [pathfinder](https://github.com/CirclesUBI/pathfinder2), then run through [`transferThrough`](https://github.com/CirclesUBI/circles-contracts/blob/ddd53e50b6b12d26d13151ac16cc049e9eeb75ea/contracts/Hub.sol#L323).
  - **Joining took 3 trusts.** An account needed trust from three existing members to start minting ([Frontiers 2024](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)).
  - **The Berlin pilot** was run by the Circles Coop on top of v1.
- **v2** went live on Gnosis Chain on 21 May 2025 ([The Block](https://www.theblock.co/post/355133/circles-v2-launches-martin-koppelmann-gnosis-dao), [Gnosis blog](https://www.gnosis.io/blog/introducing-circles-v2-money-for-a-multipolar-world)).
  - **One contract holds everything.** A single [ERC-1155 Hub](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol) holds every personal and group token.
  - **Issuance is flat and holdings decay.** Minting stays at 1 CRC an hour, and demurrage takes 7% a year.
  - **Trust is on/off with an end date.** Trust edges are [binary with an expiry time](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L355-L370).
  - **Payments are a flow matrix.** They go through [`operateFlowMatrix`](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L553-L586), and the routes come from a pathfinder built into the team's [Nethermind indexer plugin](https://github.com/aboutcircles/circles-nethermind-plugin/blob/19516f7156f6f05d4b9eb3bfc9af1eca9ec7e30d/src/Pathfinder/Circles.Pathfinder/README.md).
  - **Groups and wrappers are new.** v2 adds group currencies, plus [ERC-20 wrappers](https://docs.aboutcircles.com/circles-sdk/wrapping-and-unwrapping.md) for DeFi.
  - **Joining costs the inviter.** One inviter burns 96 CRC and the newcomer gets 48 CRC ([`INVITATION_COST` / `WELCOME_BONUS`](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L30-L35)).
  - **The main apps are Gnosis products.** Users reach it mostly through the Metri / Gnosis App wallet and the Gnosis Pay Visa card.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 35% (hosted pathfinder) | 0 · 1 · 0 | one RPC call to a hosted max-flow pathfinder finds a route, but every payment is a global Gnosis Chain transaction and path search spans the whole trust graph |
| D2 Adaptive privacy | ✗ 0% (public ledger) | 0 · 0 · 0 | every trust edge, balance and payment is plain Gnosis Chain state and path queries go to a hosted RPC |
| D3 Apps & light clients | ✅ 80% (money app on EVM) | ½(money layer on EVM) · 1 · 1 | a currency protocol with mini apps on a general EVM chain; balances and payments wait on chain for offline owners and phones use hosted RPC |
| D4 Verification | ✅ 85% (on-chain flow check) | 1 · 1 · ½(route checked, not search) | profiles are hash-addressed and every transfer re-executes on chain; the Hub re-checks trust and flow conservation on pathfinder routes, but the Trust Score is a closed model |
| D5 Coordination pressure | ◐ 70% (trust-graph liquidity) | ½(liquidity, not infra) · ½(global chain) · 1 · 1 | the Rule of Trust turns holdings into shared routing liquidity and expiring trust edges merge clusters gradually, but infrastructure is Gnosis-subsidized on one global chain; ERC-20 wrappers, AMMs and Gnosis Pay bridge to fiat |
| D6 Anti-capture | ◐ 50% (relative Sybil bound) | ½(team-run pathfinder) · ½(trust-boundary bound) · ½(individual untrust) · ½(chain-bound fork) | one team runs pathfinder, invite quotas, group validation and an opaque Trust Score; Sybil reach is capped by fooled neighbors' holdings and demurrage caps hoards; groups are owner-run and forks are chain-bound |
<!-- END:SCORECARD -->

## Where it breaks

- **One public global ledger.** Every trust edge, balance, mint, and payment is plain state on Gnosis Chain. So the social graph Circles is built on is fully public, and nothing hides who pays whom. Every payment is also a global chain transaction, so throughput is whatever Gnosis Chain gives a single contract.
- **Your balance isn't what you can send.** What you can actually send someone is the max flow through the trust graph *and* the current holdings of everyone along the path. The [docs](https://docs.aboutcircles.com/user-guides/circles-features/circles-transfer-and-rule-of-trust.md) give an example of a user with 8,602 CRC who can only send 6,800 to a particular person. The limit is different for every recipient and changes as other people's holdings move.
- **Routing runs through one team's servers.** Clients call the hosted `rpc.aboutcircles.com` pathfinder ([SDK docs](https://docs.aboutcircles.com/circles-sdk/pathfinder.md)). Its code is open, but its "deployment orchestration … [is] managed in a separate private infrastructure repository" ([plugin README](https://github.com/aboutcircles/circles-nethermind-plugin/blob/19516f7156f6f05d4b9eb3bfc9af1eca9ec7e30d/README.md#deployment-note)). Berlin interviewees called the v1 pathfinder "very complex," saying "it does not work in practice," and cited complexity that grows with the network ([Frontiers 2024](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)).
- **Sybil defense slides back to central helpers.** The core guarantee is [relative Sybil resistance](https://whitepaper.aboutcircles.com/#page=16): fake accounts can only take as much as the trusted holdings of the honest people they fooled. In practice that bound has been topped up by central tools:
  - **Opaque Trust Score.** Its Risk Score model is "[intentionally not transparent](https://docs.aboutcircles.com/user-guides/circles-features/trust-score.md)," and it gates access to the Gnosis group and some offers.
  - **Invite quotas from the team.** Quota is handed out by the team ("[reach out to our team on Telegram](https://docs.aboutcircles.com/circles-sdk/invitations-and-referrals.md)") and spent through an `InviteFarm` bot. Eligible Gnosis Pay users get free invites.
  - **Team-validated groups.** Groups are validated by the team once they have [10 members](https://docs.aboutcircles.com/user-guides/circles-groups/validation-and-use-cases.md).
  - **The whitepaper expected this.** It says the team must "[provide tools and intelligence](https://whitepaper.aboutcircles.com/#page=17)" to help people spot and untrust fakes.
- **The invite cost is sunk.** The inviter burns 96 CRC whether the newcomer turns out real or fake ([Hub `registerHuman`](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L236-L278)). Nothing later charges the inviter if the invitee proves to be a sock puppet. The only lasting penalty is the Rule of Trust exposure, and that lasts only until someone revokes trust.
- **The euro exit ate the Berlin economy.** The 2021–2023 Berlin pilot paid select businesses euros for their CRC.
  - **That cash-out was most of the economy.** Spending at subsidized businesses was about [44% of all transaction volume](https://doi.org/10.1145/3582515.3609538) (GoodIT '23, §4.3). "the vast majority converts the Circles tokens to Euro," and businesses were "cashing out 90% of their CRC into EUR" ([Frontiers 2024](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)).
  - **The pilot shrank.** Between the paper's two snapshots, users fell from 3,977 to 1,991 and trade links from 8,879 to 4,262 ([GoodIT '23 §4.1](https://doi.org/10.1145/3582515.3609538)).
  - **Big bills stayed in euros.** The Coop itself wrote that rent, electricity, internet, water and taxes still couldn't be paid in CRC. It had to keep cutting the exchange cap: €4,000 to €2,000 a month, then 10,000 CRC (about €1,000) a month with a phase-out ([Coop post, archived](https://web.archive.org/web/2023/https://joincircles.net/lessons-learned-from-circles-berlin-pilots-subsidy-program/)).
  - **The money ran out.** The Coop had spent "more than €2.3 million in donations" and stopped operating in January 2024 ([Frontiers 2024](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)).
- **v2 still runs on outside money.** v2 swaps donations for a sponsor: GnosisDAO committed €1.7M under GIP-88 to seed AMM liquidity that gives CRC a minimum price, and Gnosis matches people who back their own Circles with $100 ([The Block](https://www.theblock.co/post/355133/circles-v2-launches-martin-koppelmann-gnosis-dao)). The pathfinder, indexer, gas relaying, and group validation are all run by the team or by Gnosis. Nothing in the protocol pays for them.
- **Issuance assumes one account per person.** 1 CRC/hour per human account is the root of all money. Every fake account that gets past an inviter is a small money printer, held back only by the trust boundary. Organizations can't mint, so there is no way to issue against contributed capacity.
- **No protocol governance.** The docs describe no rule-changing process above the contracts. Groups are customized through owner-set mint, redeem, and burn policies and an owner/service address ([technical group details](https://docs.aboutcircles.com/user-guides/circles-groups/technical-group-details.md)), so each group is run by its owner.
- **Docs disagree on numbers.** The invite cost appears as 96 CRC ([Hub contract](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L30-L35), [invitations guide](https://docs.aboutcircles.com/circles-sdk/invitations-and-referrals.md)) and as 100 CRC ([older SDK page](https://docs.aboutcircles.com/circles-sdk/circles-avatars/personal-human-avatars/inviting-and-accepting-human-avatars.md), [migration guide](https://docs.aboutcircles.com/user-guides/migrate-v1-account/migrate-circles-v1-account-to-v2.md)). The steady-state balance appears as 120,804 CRC ([whitepaper p.8](https://whitepaper.aboutcircles.com/#page=8)), "125.000" ([personal currency docs](https://docs.aboutcircles.com/overview/how-it-works/personal-currency.md)), and 125,143 ([Frontiers](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)). The contract and the whitepaper are the sources to trust.

## What Dither does instead

- **Money is a share of real capacity, not of personhood.** A Dither zone (a tightly linked cluster of peers) has money that is a share of the zone's measured storage, bandwidth, and compute capacity ([4 · Money](../stack/04-money.md#shares-of-a-pool)). Circles issues money per person, so it has to settle "who is a person" before money can exist. Dither's supply tracks capacity, so a fake account mints nothing unless it brings real disks.
- **Every node needs what the money buys.** The goods Dither's money is priced in (byte-months, transfers, compute steps) are things every node consumes, so the business-to-business loop Berlin could never close is built in. Circles' money had to find merchants willing to take it.
- **Path payments pay their hops.** In Dither, each hop in a path payment applies its own local exchange rate and takes a spread ([4 · Money](../stack/04-money.md#exchange-rates-are-discovered-not-decreed)). In Circles every swap is fixed at 1:1, so intermediaries carry the risk of the token mix they end up holding and get nothing for it.
- **Rates float between clusters.** Dither discovers rates between zones and lets them drift toward 1 as cross-holdings grow ([coupling note](../stack/notes/coupling-and-merging.md#money-is-the-merge-protocol)). Circles forces 1:1 inside the trust graph, and different prices only show up outside it, in AMMs.
- **Each zone sets its own decay rate.** Dither has a per-zone rate `δ_z` above a network-wide floor `δ_min`, set by boundary reputation and governance feedback ([4 · Money](../stack/04-money.md#the-remaining-crux)). Circles uses one global 7%, fixed in a contract.
- **The drip is weighted by independence.** Dither weights each member's basic-income drip by `n_eff` (an independence-weighted head count, [5 · The Immune System](../stack/05-immune.md)), so a farm of accounts shares one drip. Circles pays every registered human the same and relies on the trust boundary to contain fakes.
- **No global ledger.** Dither settles inside a zone with single-owner account transfers and no consensus ([2 · Coupling](../stack/02-coupling.md)). Between zones it routes over anonymous paths ([Dither Anonymous Routing](../dither/02-routing.md)), so it needs neither a public chain nor a hosted pathfinder.

## What Dither should borrow

- **The 7% calibration as a starting `δ`.** Circles is the only system that has shipped flat issuance plus demurrage at scale, and it has two stated reasons for its numbers ([whitepaper p.7–8](https://whitepaper.aboutcircles.com/#page=7)).
  - **Same as dollar inflation.** 7% a year roughly matches long-run M2 dollar growth, and demurrage is economically equivalent to an inflationary issuance rate.
  - **Fair across generations.** At that rate an account reaches its ceiling (about 120,804 CRC) after about 80 years, roughly a lifetime. Once minting stops, balances halve about every 10 years.
  - **Dither's formula fits.** Dither's steady state `w* = B + Φ/δ` maps directly onto this, so 7% a year with a lifetime-scale saturation is a defensible first value for `δ_min` and something to test the [open question Q8](../stack/open-questions.md) loop against.
  - **One lesson from the switch.** v1→v2 swapped "issuance grows 7% a year" for "issuance flat, holdings decay 7% a year" and kept the economics. Showing the decay as a [daily burn](https://docs.aboutcircles.com/user-guides/circles-features/daily-burn-demurrage.md) (about 0.02% a day) was the version they shipped to users.
- **Trust as a liability, plus a hard leak bound.** Under the Rule of Trust, trusting someone lets anyone swap your holdings for their tokens. Trust is a real exposure, not a like button, and it puts the cost of a bad vouch on the voucher automatically.
  - **A provable cap.** The whitepaper turns this into a bound: a Sybil cluster's reach into the honest network is at most the trusted holdings of the accounts it fooled, `T(M→R) ≤ B_T(F→R)` ([p.16](https://whitepaper.aboutcircles.com/#page=16)).
  - **Use it as a fallback.** Dither should keep a bound like this as the worst case under `n_eff` (an independence-weighted head count): even if the estimator is fooled, the damage stays capped by what boundary members hold. That covers the open estimator problem in [5 · The Immune System](../stack/05-immune.md).
- **Max-flow over trust × holdings, with untrusted search and cheap checks.** Circles splits payment routing in two.
  - **Untrusted search.** An off-chain max-flow solver over trust edges and current holdings finds the route.
  - **Cheap checks.** The Hub checks every edge for trust and every vertex for flow conservation ([`_verifyFlowMatrix`](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L769)). Each intermediary's trusted balance [can't be reduced](https://whitepaper.aboutcircles.com/#page=14) by a payment passing through it.
  - **Why it fits Dither.** Dither's multi-hop path payments need exactly this pairing: anyone may search, and every hop checks netting locally.
  - **What to show users.** The "send limit ≠ balance" experience is the real face of path payments, so Dither's wallet should show per-recipient sendable amounts.
- **Group currencies as optional fast lanes.** A group's CRC is backed 1:1 by members' tokens in a vault and redeemable against that vault. The whitepaper frames it as a choice between [efficiency and resilience](https://whitepaper.aboutcircles.com/#page=25): join a loose group for easy fungibility, or stay on personal trust for safety. Groups can trust groups, which makes membership transitive and lets groups federate ([p.23–24](https://whitepaper.aboutcircles.com/#page=23)).
  - **A design for clearing nodes.** This is a working shape for Dither's clearing nodes and zone pools.
  - **A risk to design against.** A hazard we infer (no source shows it happening): if anyone can redeem against *any* collateral in the vault, the best collateral leaves first and the weakest stays. Dither's pool shares should price their collateral, not peg it 1:1.
- **Trust that expires, and opt-in routing limits.**
  - **Expiry dates.** v2 trust edges carry an [expiry time](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L646-L649), a lease, which matches Dither's reversible coupling.
  - **Consented flow.** This [opt-in flag](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L652-L675) lets your balances route only to accounts you trust back. It is a per-account dial on exposure that Dither's coupling contracts could copy.
- **A drip share that groups compete for.** Each member's chosen affiliate group receives [1/12 of their daily mint](https://docs.aboutcircles.com/user-guides/circles-groups/technical-group-details.md) (2 of 24 CRC a day), and members can switch groups any time. That is a ready-made way for Dither zones to compete for members' drip without a central allocator.
- **Berlin's lessons for bootstrapping.**
  - **A fiat exit becomes the sink.** The euro cash-out absorbed nearly half of all volume and most merchant income ([GoodIT '23](https://doi.org/10.1145/3582515.3609538)).
  - **Retailers can respend, service firms can't.** Retailers could pass CRC on to suppliers; service businesses couldn't ([Coop post](https://web.archive.org/web/2023/https://joincircles.net/lessons-learned-from-circles-berlin-pilots-subsidy-program/)).
  - **What worked was local.** Köppelmann's own lesson is that the v1 communities that worked were "ultra-local, in-person" ([The Block](https://www.theblock.co/post/355133/circles-v2-launches-martin-koppelmann-gnosis-dao)).
  - **For Dither.** Bootstrap inside dense local zones, price money in resources the members themselves consume, and treat any fiat bridge as a rate-limited boundary rather than a subsidy window.
- **How invite-based Sybil defense goes wrong.** Each of these is a known way the invitation-graph approach fails.
  - **Sunk invite costs.** A burned invite fee doesn't care whether the invitee is real.
  - **Invite bots and quotas.** Invites run through farm bots and team-held quotas.
  - **Sign-up rewards.** Invitation and welcome bonuses push mass sign-ups.
  - **Drift toward a central scorer.** The fix ends up being an opaque central score.
  - **The design rule for Dither.** Vouching stake should be *slashable later*, based on how the vouchee actually behaves (the stake-backed vouching evidence stream in the [coupling note](../stack/notes/coupling-and-merging.md#identity-is-subjective-local-and-stake-scaled)). Any scorer should be [contestable](../stack/notes/contestability.md) and rebuildable from public evidence, not a hidden risk model.

## Status honesty

Circles has done what Dither's money layer hasn't: it shipped demurrage plus basic-income money with trust-routed path payments to real people.

- **v1:** about 100,000 people joined by Köppelmann's count ([The Block](https://www.theblock.co/post/355133/circles-v2-launches-martin-koppelmann-gnosis-dao)), about 200,000 accounts by another ([Frontiers](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2024.1362939/full)). Most of them went inactive.
- **Berlin:** the pilot ran about two years with around 20 businesses, and we have network data from it.
- **v2:** live since May 2025, with contracts that have been [externally reviewed](https://github.com/aboutcircles/circles-contracts-v2#disclaimer) but are still labeled beta. Current active v2 users: `?` (a third-party rating site estimates about 10,000 by late 2025 †).

Its record is also a warning for Dither's design.

- **Liquidity and merchants were the hard part.** The bottlenecks were merchant adoption and liquidity, not cryptography.
- **Subsidies stood in for the missing loop.** Outside money covered the economic loop the currency couldn't close by itself.
- **Defenses drifted to the center.** Sybil defense and routing both slid toward a central team.

Dither's design answers each of these on paper (capacity-backed shares, priced hops, slashable vouching, no global ledger), but none of that runs yet. Circles is the experiment to keep watching for real numbers on demurrage rates, the shape of trust graphs, and group-currency liquidity.

## Notes & full write-up

### How a Circles payment works

1. **The sender asks for a route.** The sender's wallet sends a `findPath` request (from, to, amount) to the pathfinder ([SDK](https://docs.aboutcircles.com/circles-sdk/pathfinder.md)).
2. **The pathfinder solves for max flow.** It builds a graph from trust edges and who holds whose tokens, including ERC-20-wrapped balances when asked, plus group mints routed through a `BaseGroupMintRouter` ([pathfinder README](https://github.com/aboutcircles/circles-nethermind-plugin/blob/19516f7156f6f05d4b9eb3bfc9af1eca9ec7e30d/src/Pathfinder/Circles.Pathfinder/README.md)).
3. **It returns ordered hops.** The result is a list of legs `{from, to, tokenOwner, value}` and the achievable `maxFlow`. A `maxTransfers` setting caps hops, trading flow for speed.
4. **The client packs a flow matrix.** It turns the legs into a flow matrix and calls `operateFlowMatrix` on the Hub.
5. **The Hub checks and settles.** It confirms operator approval, then checks that every vertex is registered and every edge respects trust or consented flow, applies the transfers, runs acceptance checks, and confirms the streams' net flow matches the matrix ([Hub](https://github.com/aboutcircles/circles-contracts-v2/blob/39338244683e4d9c38cb05c60db8846b5851318b/src/hub/Hub.sol#L553-L586)). A wrong or malicious route makes the call revert. It can't move tokens against anyone's trust.

### Whitepaper results worth keeping

- **Value flows opposite to trust.** With arbitrage-free exchange rates, if `n` trusts `n'` then `V(n') ≥ V(n)`: your tokens are worth at least as much as those of anyone who trusts you ([p.20](https://whitepaper.aboutcircles.com/#page=20)).
- **Clusters can stay separate.** Liquidity clusters (sets of tokens that are mutually 1:1 convertible) can form separate currencies with real exchange rates between them, linked by one-way trust ([p.19–21](https://whitepaper.aboutcircles.com/#page=19)). The whitepaper calls this "technically and economically feasible" but focuses on the single-currency case. This is the same picture as Dither's exchange-rate field `χ` between zones.
- **A measure of fungibility.** The *average spendable fraction* (ASF) is the mean, over pairs of accounts, of how much of one's balance can reach the other. It's a useful metric for any Dither zone's internal fungibility ([p.18](https://whitepaper.aboutcircles.com/#page=18)).
- **Bottlenecks clear themselves.** Ongoing minting refills drained intermediaries, so blocked paths reopen without anyone stepping in ([p.19](https://whitepaper.aboutcircles.com/#page=19)).

### Scoring notes

- **D1:** the route lookup is one RPC call to a hosted max-flow service (full credit on lookup, matching AT Protocol and World ID's hosted indexers). Nothing routes by network topology, though. Every payment is a global Gnosis Chain transaction, and path search covers the whole graph, so more users add load, not capacity.
- **D2:** nothing is hidden. Consented flow limits *exposure*, not visibility.
- **D3:** Circles is a money layer. General apps come from the EVM chain it lives on and from its web "mini apps," so (a) gets half. Balances and payments wait on chain for owners who are offline, and phones use hosted RPC.
- **D4:**
  - (a) Profiles are content-addressed: the NameRegistry stores a sha256 metadata digest.
  - (b) Every transfer re-executes on Gnosis Chain.
  - (c) Gets half. Pathfinder output is re-checked on chain, so a bad route can't steal, but nothing checks that the route is *optimal*, and the Trust Score's risk model is closed.
- **D5:** scores high for a currency.
  - (a) Gets half. The Rule of Trust turns members' holdings into shared routing liquidity, and demurrage pushes money to circulate. But the infrastructure (pathfinder, indexer, relayers, AMM seed liquidity) is paid for by Gnosis or the team, not by the protocol.
  - (b) Gets half. Trust and groups are local, but everything settles on one global chain.
  - (c) Full credit. Adding or expiring trust edges merges or splits liquidity clusters gradually, with no flag day.
  - (d) Full credit. ERC-20 wrappers, CoW Swap, AMM pools, and Gnosis Pay connect it to DeFi and fiat.
- **D6:** every clause gets half.
  - (a) Gnosis Chain has no single operator, but the pathfinder, invite quotas, group validation, and Trust Score come from one team.
  - (b) Damage from fake accounts is bounded by the trust boundary, and demurrage caps hoards, but sign-ups are farmed and the backstop is a closed score.
  - (c) Moderation is each person revoking trust, and groups are run by their owners.
  - (d) The graph is public and v1→v2 migration showed it can be carried over, but liquidity is tied to one chain and one Hub.
