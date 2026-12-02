---
title: "Quiet vs Dither"
projectSlug: "quiet"
projectName: "Quiet"
kind: "serverless team chat"
status: "ships desktop & Android"
weight: 5
---

## What it is

[Quiet](https://tryquiet.org/#How-it-works) is a Slack/Discord replacement for small teams with no servers: each community is its own sealed network, members connect only to each other over [Tor onion services](https://github.com/TryQuiet/quiet/#technical-overview), every member keeps a full replica of the community's data, and replicas sync through OrbitDB, an IPFS-based CRDT log ([how it works](https://github.com/TryQuiet/quiet/#how-it-works)). The community owner acts as a certificate authority; an owner-signed certificate is required to connect to peers at all. It is the closest deployed example of the "real peer-to-peer, messages living on the members' own machines" attempt in the [stack overview's descent](/docs/stack/overview.html#the-descent) — and a useful one, because it shows which walls a well-built version of that design hits and which it sidesteps by staying small.

### Where Quiet agrees with Dither

No DHT (peers come from the synced member list), no blockchain (a CRDT log replaces global consensus), mutable shared state as the core primitive, and almost no servers (the remaining ones are GitHub for updates and Apple's push service — [FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#does-quiet-use-servers-at-all)).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ✗ 17% (via Tor) | 0 · ½ · 0 | routes exclusively over Tor onion services; peer list comes from the synced community log |
| D2 Privacy | ◐ 67% (Tor onions) | 1 · 1 · 0 | members connect only over Tor onion services with no dial; global passive observer still sees member activity |
| D3 Persistence | ✗ 0% (overlapping online) | 0 · 0 · 0 | requires a continuous chain of online members and full community replication on every device |
| D4 Incentives | ✗ 0% (none) | 0 · 0 · 0 | no strangers host data, so no payment layer exists |
| D5 Sybil & moderation | ✗ 17% (owner is CA) | ½ · 0 · 0 | community owner signs member certs; owner is single mod-king and member removal is incomplete |
| D6 No center | ◐ 50% (owner CA) | 0 · 1 · ½ | almost no servers (GitHub updates + Apple push), but community owner acts as central CA; message order trusts timestamps |
| D7 Apps | ◐ 50% (chat only) | 1 · ½ · 0 | OrbitDB CRDT log for team chat; live delivery requires online peers; single-app silo |
