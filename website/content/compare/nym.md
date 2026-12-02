---
title: "Nym vs Dither"
projectSlug: "nym"
projectName: "Nym"
kind: "incentivized mixnet"
status: "mainnet live, ~1,200 bonded nodes"
weight: 3
---

## What it is

Nym is a token-paid [mixnet](https://nym.com/docs/network): a network that hides *who talks to whom, when, and how much* from an observer who can watch the whole internet, not just from the relays. It is the production descendant of [Loopix](https://arxiv.org/abs/1703.00536) (USENIX Security 2017), designed in the [Nym whitepaper](https://nym.com/nym-whitepaper.pdf) (Diaz, Halpin, Kiayias, 2021) with its economics in [Reward Sharing for Mixnets](https://nym.com/nym-cryptoecon-paper.pdf) (2022).

In mixnet mode a client wraps each message in fixed-size [Sphinx](https://cypherpunks.ca/~iang/pubs/Sphinx_Oakland09.pdf) packets and sends them through an entry gateway, [three mix layers, and an exit gateway](https://nym.com/docs/network/mixnet-mode/loopix#stratified-topology), picking a fresh path for every packet. Each mix holds each packet for a [random, exponentially distributed delay](https://nym.com/docs/network/mixnet-mode/loopix#continuous-time-mixing), so arrival order says nothing about departure order. Clients and mixes keep up a [Poisson stream of dummy "loop" packets](https://nym.com/docs/network/mixnet-mode/cover-traffic#loop-traffic) that circle back to the sender, so an observer can't tell when a user is actually sending. Replies come back through [single-use reply blocks (SURBs)](https://nym.com/docs/network/mixnet-mode/anonymous-replies#how-surbs-work), and entry gateways [hold messages for clients that go offline](https://nym.com/docs/network/infrastructure/nym-nodes#node-modes). A second, faster [dVPN mode](https://nym.com/docs/network/dvpn-mode#how-dvpn-mode-works) runs the same nodes as a 2-hop WireGuard VPN with no mixing or cover traffic; NymVPN, Nym's paid consumer app, offers both.

Where Nym departs from Loopix ([its own list](https://nym.com/docs/network/mixnet-mode/loopix#nyms-modifications)): the directory server is replaced by **Nyx**, a Cosmos SDK chain whose [contracts hold node bonds, delegations, and the topology](https://nym.com/docs/network/infrastructure/nyx#smart-contracts); mixes are paid in the **NYM** token instead of volunteering; and access is paid with **zk-nyms**, [anonymous credentials built from Coconut and offline e-cash](https://nym.com/docs/network/cryptography/zk-nym) ([Coconut](https://arxiv.org/abs/1802.07344), [offline ecash](https://arxiv.org/abs/2303.08221)). These are threshold-issued by a "Quorum" of validators, re-randomized on every use so two spends can't be linked, and checked by gateways [without learning who paid](https://nym.com/docs/network).

### How a Nym mixnet packet travels

1. The client fetches the topology (bonded nodes, layers, keys) from [nym-api](https://nym.com/docs/network/infrastructure/nyx#nym-api), refreshing every 5 minutes by default ([config](https://github.com/nymtech/nym/blob/b4f0a92f185c/common/client-core/config-types/src/lib.rs#L29)).
2. It presents a zk-nym ticket to its chosen entry gateway, which checks the ticket's serial number locally and later batches serials to the Quorum ([double-spend protection](https://nym.com/docs/network/cryptography/zk-nym/double-spend-prot)).
3. Every packet, real or cover, is a fixed-size Sphinx packet routed entry gateway → layer 1 → layer 2 → layer 3 → exit gateway, with a fresh path per packet. Each mix strips one layer, checks integrity, waits its encoded exponential delay, and forwards ([nym-nodes](https://nym.com/docs/network/infrastructure/nym-nodes#node-modes)).
4. Exit gateways hand the payload to a SOCKS proxy (Network Requester) or a raw IP tunnel (IP Packet Router), or deliver it to another Nym client's gateway. Replies return through SURBs that are valid for about [24 epochs](https://nym.com/docs/network/mixnet-mode/anonymous-replies#single-use).
5. Each hour (one epoch) the rewarded set is re-drawn by `stake_saturation × performance^20`, with the rule that "a node cannot be assigned to the same layer in two following epochs" ([rewarded set selection](https://nym.com/docs/operators/tokenomics/mixnet-rewards#rewarded-set-selection)). Rewards pay each node 1/240 of the epoch budget scaled by performance, with operator cost and a minimum 20% profit margin taken before delegators share the rest.

### Where Nym agrees with Dither

- **Volunteer relays don't scale** (Nym: incentives "[rather than relying on volunteers](https://nym.com/docs/network/mixnet-mode/loopix#nyms-modifications)"; Dither: [Preventing Network Abuse](/docs/dither/02-routing.html#preventing-network-abuse)).
- **Privacy is a trade-off to expose, not a constant.** The whitepaper says the latency/privacy trade-off "can be tuned by changing the mean of the exponential distribution" and cover traffic by "changing the Poisson parameter values" ([§4.8, p. 17](https://nym.com/nym-whitepaper.pdf#page=17)), the same stance as Dither's per-app dial.
- **Anonymity sets are shared infrastructure.** Nym's argument that one multi-app network gives every app a bigger, more diverse anonymity set than any single-purpose tool ([§3.5, p. 10](https://nym.com/nym-whitepaper.pdf#page=10)) is the case for Dither routing all apps over one substrate.

### Where they split

Nym assumes a global passive adversary and pays the cost (constant cover traffic, mixing delay, random topology-blind hops) to beat it. Dither optimizes routes by measured latency and accepts that coordinates leak coarse location, betting that cheap onion routing everywhere buys more privacy overall. A Dither "max anonymity" setting that adds Loopix-style delays and loops on top of coordinate routing would be the natural meeting point. Whether coordinate-chosen hops undo the mixing gains against a global observer is an open research question, not settled by either side.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (random layers) | 0 · ½(cached topology) · ½(fixed paid set) | per-packet hops are drawn at random per layer with no latency awareness; clients cache nym-api topology, and a fixed 240-node paid set does not grow with users |
| D2 Adaptive privacy | ◐ 68% (Loopix mixing) | 1 · ½(exits see clearnet) · ½(per-app knobs) | Sphinx packets with exponential per-hop delays and loop cover traffic resist a global passive observer; exit gateways see clearnet destinations; clients tune delay and cover rates or drop to 2-hop dVPN, with no trust-boundary targeting |
| D3 Apps & light clients | ◐ 50% (transport + mailbox) | ½(packet transport) · ½(gateway mailbox) · — | general message, SOCKS, and IP transport with no state or pub-sub layer; entry gateways hold messages for offline clients |
| D4 Verification | ✗ 15% (monitored relaying) | 0 · 0 · ½(loop probes) | no data or state verification; relaying is checked by clients' own loop packets and a quorum-run network monitor that sets rewards, not by proofs |
| D5 Coordination pressure | ◐ 32% (token-paid nodes) | ½(reserve emissions) · 0 · 0 · 1 | NYM rewards pay operators but come mostly from a pre-minted reserve while users only consume; one global Nyx chain and topology; SOCKS and IP tunnels wrap existing apps |
| D6 Anti-capture | ◐ 25% (whitelisted chain) | 0 · ½(stake saturation) · ½(5-of-12 multisig) · 0 | 16 whitelisted validators and a quorum-run monitor control topology and credentials; per-node stake saturation flattens concentration but not multi-node owners; parameters sit with a 5-of-12 admin multisig |
