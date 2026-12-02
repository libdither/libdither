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
| D1 Speed & scale | ✗ 18% (random relays) | 0 · ½(dir cache) · 0 | topology-oblivious 3-hop circuits over a few thousand volunteer relays; clients cache relay descriptors locally |
| D2 Adaptive privacy | ◐ 52% (3 hops, fixed) | 1 · ½(exits see clearnet) · 0 | strong 3-hop onion circuits hide endpoints; onion services hide lookups while clearnet exits see destinations; fixed circuit length |
| D3 Apps & light clients | ◐ 29% (transport only) | ½(TCP transport) · 0 · — | general TCP transport for any app with no built-in state, pub-sub, or storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | encrypted transport only; does not verify application data, state, or compute |
| D5 Coordination pressure | ✗ 15% (volunteers, wraps TCP) | 0 · 0 · 0 · 1 | purely unpaid volunteer relays and one global directory consensus; transparently wraps existing TCP/clearnet apps |
| D6 Anti-capture | ✗ 15% (dir. authorities) | 0 · ½(dir auth vetting) · 0 · 0 | small central set of directory authorities own relay consensus and manually vet bad exits; no community governance or forkable exit |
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
