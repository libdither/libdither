---
title: "Tor vs Dither"
projectSlug: "tor"
projectName: "Tor"
kind: "onion routing"
status: "deployed, millions of users"
weight: 2
---

## What it is

Anonymity network using onion routing over volunteer-run relays, typically three hops per circuit, with relay discovery via centrally operated directory authorities.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (random relays) | 0 · ½(dir cache) · 0 | topology-oblivious 3-hop circuits over a few thousand volunteer relays; clients cache relay descriptors locally |
| D2 Adaptive privacy | ◐ 52% (3 hops, fixed) | 1 · ½(exits see clearnet) · 0 | strong 3-hop onion circuits hide endpoints; onion services hide lookups while clearnet exits see destinations; fixed circuit length |
| D3 Apps & light clients | ◐ 29% (transport only) | ½(TCP transport) · 0 · — | general TCP transport for any app with no built-in state, pub-sub, or storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | encrypted transport only; does not verify application data, state, or compute |
| D5 Coordination pressure | ✗ 15% (volunteers, wraps TCP) | 0 · 0 · 0 · 1 | purely unpaid volunteer relays and one global directory consensus; transparently wraps existing TCP/clearnet apps |
| D6 Anti-capture | ✗ 15% (dir. authorities) | 0 · ½(dir auth vetting) · 0 · 0 | small central set of directory authorities own relay consensus and manually vet bad exits; no community governance or forkable exit |
