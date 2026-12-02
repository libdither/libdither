---
title: "Circles vs Dither"
projectSlug: "circles"
projectName: "Circles"
kind: "trust-graph personal currencies"
status: "v2 live on Gnosis Chain"
weight: 36
---

## What it is

[Circles](https://docs.aboutcircles.com/readme.md) is a basic-income currency where every registered person mints their own token, and those personal tokens turn into one spendable currency through a public trust graph. It is the closest thing running today to Dither's money design ([4 · Money](/docs/stack/04-money.html)): a currency that melts if you hoard it, a basic-income drip, local trust that composes into payments between strangers, and group currencies that act like local pools.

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

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 35% (hosted pathfinder) | 0 · 1 · 0 | one RPC call to a hosted max-flow pathfinder finds a route, but every payment is a global Gnosis Chain transaction and path search spans the whole trust graph |
| D2 Adaptive privacy | ✗ 0% (public ledger) | 0 · 0 · 0 | every trust edge, balance and payment is plain Gnosis Chain state and path queries go to a hosted RPC |
| D3 Apps & light clients | ✅ 80% (money app on EVM) | ½(money layer on EVM) · 1 · 1 | a currency protocol with mini apps on a general EVM chain; balances and payments wait on chain for offline owners and phones use hosted RPC |
| D4 Verification | ✅ 85% (on-chain flow check) | 1 · 1 · ½(route checked, not search) | profiles are hash-addressed and every transfer re-executes on chain; the Hub re-checks trust and flow conservation on pathfinder routes, but the Trust Score is a closed model |
| D5 Coordination pressure | ◐ 70% (trust-graph liquidity) | ½(liquidity, not infra) · ½(global chain) · 1 · 1 | the Rule of Trust turns holdings into shared routing liquidity and expiring trust edges merge clusters gradually, but infrastructure is Gnosis-subsidized on one global chain; ERC-20 wrappers, AMMs and Gnosis Pay bridge to fiat |
| D6 Anti-capture | ◐ 50% (relative Sybil bound) | ½(team-run pathfinder) · ½(trust-boundary bound) · ½(individual untrust) · ½(chain-bound fork) | one team runs pathfinder, invite quotas, group validation and an opaque Trust Score; Sybil reach is capped by fooled neighbors' holdings and demurrage caps hoards; groups are owner-run and forks are chain-bound |
