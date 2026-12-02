---
title: "Quiet vs Dither"
projectSlug: "quiet"
projectName: "Quiet"
kind: "serverless team chat"
status: "ships desktop & Android"
weight: 26
---

## What it is

[Quiet](https://tryquiet.org/#How-it-works) is a Slack/Discord replacement for small teams with no servers: each community is its own sealed network, members connect only to each other over [Tor onion services](https://github.com/TryQuiet/quiet/#technical-overview), every member keeps a full replica of the community's data, and replicas sync through OrbitDB, an IPFS-based CRDT log ([how it works](https://github.com/TryQuiet/quiet/#how-it-works)). The community owner acts as a certificate authority; an owner-signed certificate is required to connect to peers at all. It is the closest deployed example of the "real peer-to-peer, messages living on the members' own machines" attempt in the [stack overview's descent](/docs/stack/overview.html#the-descent) — and a useful one, because it shows which walls a well-built version of that design hits and which it sidesteps by staying small.

### Where Quiet agrees with Dither

No DHT (peers come from the synced member list), no blockchain (a CRDT log replaces global consensus), mutable shared state as the core primitive, and almost no servers (the remaining ones are GitHub for updates and Apple's push service — [FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#does-quiet-use-servers-at-all)).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (via Tor) | 0 · ½(member log) · 0 | routes exclusively over Tor onion services; peer list comes from the synced community log with no DHT |
| D2 Adaptive privacy | ◐ 70% (Tor onions) | 1 · 1 · 0 | members connect only over Tor onion services with no dial; global passive observer still sees member activity |
| D3 Apps & light clients | ✗ 20% (chat only) | ½(chat silo) · 0 · 0 | OrbitDB CRDT log for team chat only; requires continuous chain of online members and full community replica on every device |
| D4 Verification | ◐ 52% (OrbitDB log) | 1 · ½(trusts timestamps) · 0 | content-addressed IPFS/OrbitDB entries; message order trusts senders' timestamps and threat model notes spoofing risk |
| D5 Coordination pressure | ◐ 25% (sealed local group) | 0 · 1 · 0 · 0 | no resource incentives; works locally and adversarially to outsiders, but communities are sealed 30–100 person silos that cannot merge outward |
| D6 Anti-capture | ✗ 15% (owner is mod-king) | ½(owner CA) · 0 · 0 · 0 | almost no servers (GitHub updates + Apple push), but community owner acts as central CA and single mod-king; no exit with community certs |
