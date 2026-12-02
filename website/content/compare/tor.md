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
| D1 Speed | ✗ 17% (random relays) | 0 · ½ · 0 | topology-oblivious 3-hop circuits over a few thousand volunteer relays |
| D2 Privacy | ◐ 50% (3 hops, fixed) | 1 · ½ · 0 | strong 3-hop onion routing hides endpoints, but fixed circuit length with no per-app dial |
| D3 Persistence | ✗ 0% (no storage) | 0 · 0 · — | transport layer only; no persistence model |
| D4 Incentives | ✗ 0% (volunteers) | 0 · 0 · 0 | purely unpaid volunteer relays |
| D5 Sybil & moderation | ✗ 17% (dir. authorities) | ½ · 0 · 0 | directory authorities manually vet relays and block bad exits |
| D6 No center | ◐ 25% (dir. authorities) | 0 · ½ · — | small fixed set of centrally operated directory authorities enumerate the relay consensus |
| D7 Apps | ◐ 33% (a transport) | 0 · 0 · 1 | general TCP transport for any app, with no built-in state or pub-sub layer |
