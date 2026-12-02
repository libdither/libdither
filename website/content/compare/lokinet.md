---
title: "Lokinet vs Dither"
projectSlug: "lokinet"
projectName: "Lokinet"
kind: "staked onion router"
status: "live, ~1,200 staked relays"
weight: 4
---

## What it is

Lokinet is an IP-level onion router: a TUN interface that carries any IP packet anonymously, either to hidden services inside the network or out to the normal internet. The [README](https://github.com/oxen-io/lokinet#readme) calls it "the reference implementation of LLARP (low latency anonymous routing protocol), a layer 3 onion routing protocol." LLARP's [design note](https://github.com/oxen-io/lokinet/blob/v0.8.0/docs/high-level.txt) frames it as "What if I2P was made in the current year (2018)?": keep I2P's lack of hard-coded trust, keep Tor's split between strong relays and light clients, drop Tor's TCP-only limit, and fix I2P's weak Sybil defense "by creating a financial barrier to running multiple relays."

That barrier is the main difference from Tor and I2P. Only **Service Nodes** relay traffic, and each one must lock a stake in the project's token. The relay list comes from the chain, not from directory authorities ([proto spec](https://github.com/oxen-io/lokinet/blob/v0.8.0/docs/proto_v0.txt): "without a centralised trusted party"). Clients relay nothing. Peer quorums test each node and can demote or eject it ([testing quorums](https://docs.getsession.org/session-network/session-nodes/deregistration#testing-quorums)).

Three name changes to keep straight:

- **Loki → Oxen → Session Network.** The project started as Loki, was renamed Oxen, and on [May 21, 2025](https://token.getsession.org/blog/session-lab-update-tge-and-beyond) moved onto the Session Network. The stake is now the **SESH** token on Arbitrum One. Oxen nodes and stakes were migrated automatically at 1 OXEN = 0.54 SESH ([key parameters](https://oxen.io/blog/session-migration-key-parameters)). A full node stake is 25,000 SESH, and pooled nodes need at least a quarter of that from the operator. The Session Technology Foundation (STF), a Swiss foundation, now runs the project.
- **Lokinet → Session Router.** The STF rewrote Lokinet "from the ground up with a new communication layer (built on the QUIC protocol)" and shipped it as [Session Router 1.0.0](https://github.com/session-foundation/session-router/releases/tag/v1.0.0) in October 2025. It ran alongside the old Lokinet because it lacked exits, GUI clients and Windows/macOS builds. [1.1.0](https://github.com/session-foundation/session-router/releases/tag/v1.1.0) (October 16, 2026) adds a forward-secret, post-quantum handshake. The last old-Lokinet release, [v0.9.14](https://github.com/oxen-io/lokinet/releases/tag/v0.9.14) (July 2025), only repointed the bootstrap list at new STF servers.
- **`.loki` → `.sesh`.** Addresses are Ed25519 public keys: `.snode` for relays and `.loki` for clients and hidden services ([DNS overview](https://github.com/oxen-io/lokinet/blob/dev/docs/dns-overview.md#snode)). Readable names come from the on-chain Oxen Name System ([ONS](https://docs.oxen.io/oxen-docs/products-built-on-oxen/lokinet/snapps/domain-names-for-lokinet-ons)). Since [Session Router 1.0.2](https://github.com/session-foundation/session-router/releases/tag/v1.0.2) the default suffix is `.sesh`, and `.loki` "still resolves, but is now a CNAME."

The Session messenger runs on the same staked nodes but does **not** use Lokinet yet. It sends messages through its own lighter "onion request" paths into storage **swarms** (small groups of nodes that hold a user's inbox) ([Session paper](https://arxiv.org/abs/2002.04609); [Oct 2026 dev update](https://getsession.org/blog/development-update-stability-fixes-and-network-improvements): "Messages are sent through onion request paths"). Making Session Router "the default networking layer for the Session app" is still the plan ([11.6.0 post](https://token.getsession.org/blog/node-upgrade-11-6-0)). This page scores the routing protocol (Lokinet / Session Router) on its stake-bonded relay network. The swarms are Session's separate storage service and come up only as context.

### How a Lokinet / Session Router path works

- **Relay list.** Every relay is a staked Service Node with an Ed25519 identity (`.snode`). Clients fetch the whole relay list (about 840 relay contacts at the time of the [1.1.0 notes](https://github.com/session-foundation/session-router/releases/tag/v1.1.0)), so lookups go straight to known nodes and never walk a DHT step by step.
- **Path build.** The old Lokinet sent a fixed 8-record build message with dummy padding records. "Four hops are typically used," with a "sticky" first hop ([architecture](https://github.com/oxen-io/lokinet/blob/dev/docs/architecture.md)). Session Router keeps the 8-hop ceiling ([`BUILD_LENGTH = 8`](https://github.com/session-foundation/session-router/blob/8bb07fd9da198b1063531d2c2b8d2905c7b94c93/src/constants/path.hpp#L21)). By default a client uses 3 hops to a "pivot" relay ([`client-hops`](https://github.com/session-foundation/session-router/blob/8bb07fd9da198b1063531d2c2b8d2905c7b94c93/src/config/config.cpp#L1465)), and the other side adds its own inbound hops (3 by default). Client-to-client traffic therefore crosses about 6 hops. `relay-hops` (1–8) sets the hop count for talking to relays directly ([config](https://github.com/session-foundation/session-router/blob/8bb07fd9da198b1063531d2c2b8d2905c7b94c93/src/config/config.cpp#L1483)). Users can also pin first hops (`strict-edge`) and, in GeoIP builds, exclude countries.
- **Wire.** The old LLARP used its own datagram protocol (IWP, [wire spec](https://github.com/oxen-io/lokinet/blob/v0.8.0/docs/wire-protocol.txt)). Session Router uses QUIC over UDP between hops.
- **Exits.** Any client can act as an exit without a stake, and exits may charge. Exits are not built in: users find them out of band ([net comparisons](https://github.com/oxen-io/lokinet/blob/dev/docs/net-comparisons.md)). Exit setup is documented for Session Router ([exit setup](https://github.com/session-foundation/session-router/blob/8bb07fd9da198b1063531d2c2b8d2905c7b94c93/docs/exit-setup.md)), but 1.0.0 shipped without exit support.

### Staking and policing (Session Network, 2025–)

- **Stake.** 25,000 SESH for a full node, and an operator's share of a pooled node is at least 6,250 ([key parameters](https://oxen.io/blog/session-migration-key-parameters)). An exit request unlocks the stake after 15 days. A deregistered node's stake stays locked for 30 days, and a liquidation costs 0.2% of the operator's stake ([running a node](https://docs.getsession.org/contribute-to-the-session-network/running-a-session-node)).
- **Rewards.** The pool started with about 63M of the 240M max supply and pays out 14% of the pool per year ([genesis tokenomics](https://docs.getsession.org/session-token-sesh/tokenomics/genesis-tokenomics)). Fees from Session Pro and name registrations are burned, and 90% is re-minted into the pool ([staking reward pool](https://docs.getsession.org/session-network/staking/staking-reward-pool)). Reward claims carry BLS signatures (aggregated signatures) from most of the network ([rewards contract post](https://token.getsession.org/blog/session-token-rewards-contract)).
- **Policing.** Uptime proofs every 2 hours, IP-change checks, and checkpoint votes, judged by random quorums. Failing nodes spend credits (at most 1,440 blocks, about 48h), then get decommissioned, then deregistered ([deregistration](https://docs.getsession.org/session-network/session-nodes/deregistration#testing-quorums)).

### Numbers

| What | Value | Source |
|---|---|---|
| Staked nodes | 1,213 (live counter, undated) | [staking page](https://token.getsession.org/staking) |
| Relay contacts clients fetch | ~840 | [Session Router 1.1.0](https://github.com/session-foundation/session-router/releases/tag/v1.1.0) |
| Stake per node | 25,000 SESH | [key parameters](https://oxen.io/blog/session-migration-key-parameters) |
| Reward rate | 14% of pool per year | [reward pool](https://docs.getsession.org/session-network/staking/staking-reward-pool) |
| Default hops | 3 client + 3 inbound (max 8) | [config.cpp](https://github.com/session-foundation/session-router/blob/8bb07fd9da198b1063531d2c2b8d2905c7b94c93/src/config/config.cpp#L1465) |
| Third-party audit of the router | none found † | — |

† The original Loki whitepaper (with the staking-requirement rationale and the swarm design) used to be at `loki.network/wp-content/uploads/2020/02/Whitepaper.pdf`. That address now redirects to getsession.org, so this page cites the LLARP design note and the Session docs instead. The audit gap is "not found," not "confirmed absent."

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (random staked hops) | 0 · ½(staked list) · 0 | hops drawn at random from staked relays with only /24 diversity; lookups go straight to known DHT-closest relays from the full staked list; capacity grows with stake rather than users |
| D2 Adaptive privacy | **✅ 85% (staked onion paths)** | 1 · 1 · ½(hop knob) | multi-hop onion paths with key-blinded service lookups and no default exits; hop counts tunable per instance from 1 to 8 but not by latency or trust |
| D3 Apps & light clients | ◐ 29% (IP transport) | ½(IP transport) · 0 · — | carries any IP traffic for unmodified apps via TUN but has no state, pub-sub, or storage layer (Session's message swarms are a separate service) |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | encrypted transport with key-derived addresses; does not verify application data, state, or compute |
| D5 Coordination pressure | ◐ 32% (paid staked relays) | ½(stake rewards) · 0 · 0 · 1 | a token reward pool pays staked relays while clients contribute nothing; one chain-registered global relay list; wraps unmodified IP apps via a TUN device |
| D6 Anti-capture | ◐ 30% (stake bond + owner key) | ½(contract owner) · ½(stake bond) · 0 · 0 | no directory authorities but the foundation owns the pausable rewards contract and bootstrap list; stake makes Sybils costly yet relay share grows with wealth; no governance and relays tied to one token registry |
