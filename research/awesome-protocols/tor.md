# Tor

- **Kind:** onion routing
- **Status:** deployed, millions of users
- **Anchor:** `tor`

## What it is

Anonymity network using onion routing over volunteer-run relays, typically three hops per circuit, with relay discovery via centrally operated directory authorities.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ✗ 17% (random relays) | 0 · ½ · 0 | topology-oblivious 3-hop circuits over a few thousand volunteer relays |
| D2 Privacy | ◐ 50% (3 hops, fixed) | 1 · ½ · 0 | strong 3-hop onion routing hides endpoints, but fixed circuit length with no per-app dial |
| D3 Persistence | ✗ 0% (no storage) | 0 · 0 · — | transport layer only; no persistence model |
| D4 Incentives | ✗ 0% (volunteers) | 0 · 0 · 0 | purely unpaid volunteer relays |
| D5 Sybil & moderation | ✗ 17% (dir. authorities) | ½ · 0 · 0 | directory authorities manually vet relays and block bad exits |
| D6 No center | ◐ 25% (dir. authorities) | 0 · ½ · — | small fixed set of centrally operated directory authorities enumerate the relay consensus |
| D7 Apps | ◐ 33% (a transport) | 0 · 0 · 1 | general TCP transport for any app, with no built-in state or pub-sub layer |
<!-- END:SCORECARD -->

## Where it breaks

- **Too few relays.** Routing is unpaid and purely voluntary, so a few thousand relays carry traffic for millions of users. The result is chronically low bandwidth and high latency.
- **Topology-oblivious relay selection.** Relays are chosen randomly, ignoring latency and bandwidth between them. Circuits routinely cross oceans multiple times, making Tor unusable for latency-sensitive or high-throughput applications.
- **One-size-fits-all anonymity.** Every application gets the same three-hop circuit whether it needs strong anonymity or just a little cover traffic. There is no dial.
- **Centralized trust root.** The directory authorities that enumerate the network are a small set of centrally managed servers — a structural single point of failure and pressure target for an otherwise decentralized system.

## What Dither does instead

- Nodes self-organize into a latency-based coordinate space, and a world model predicts latency/bandwidth/cost between nodes, so relay chains can be chosen to *meet targets* instead of at random ([Dither Anonymous Routing](../dither/02-routing.md)).
- The anonymity/performance trade-off is explicit and per-application: the user or developer states the latency, bandwidth, cost, and anonymity requirements, and the protocol selects routes accordingly.
- Every node is a potential relay, and contribution accounting (route in proportion to what you contribute) targets a far larger relay pool than volunteer-only networks achieve.
- Route setup plans to use a modified [HORNET](https://arxiv.org/abs/1507.05724v3)-style stateless onion protocol, with support for onion, garlic, multi-path, and pool routing, and pluggable encryption/transport schemes to hedge against any single one breaking.
- There are no directory authorities; peer discovery is designed to expose as little of the network's structure as possible (see [Discovery](../dither/discovery.md)).

## Status honesty

Tor works today for millions of users and has decades of attack research behind it; Dither's routing exists only in a Rust simulator.
