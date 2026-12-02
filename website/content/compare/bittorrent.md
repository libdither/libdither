---
title: "BitTorrent vs Dither"
projectSlug: "bittorrent"
projectName: "BitTorrent"
kind: "file sharing"
status: "deployed, huge"
weight: 10
---

## What it is

The dominant P2P file-sharing protocol. Swarms exchange pieces of files, peers find each other via trackers or the Kademlia-based Mainline DHT, and tit-for-tat choking enforces a minimum of sharing within a swarm.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 30% (swarm bandwidth) | 0 · 0 · 1 | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| D2 Adaptive privacy | ✗ 0% (IPs public) | 0 · 0 · 0 | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| D3 Apps & light clients | ◐ 45% (static blobs) | 0 · ½(while seeded) · 1 | static immutable files only; stays up only while seeders stay online; peers store only swarms they choose |
| D4 Verification | ◐ 35% (piece hashes) | 1 · 0 · 0 | piece hashes verify every downloaded chunk against the infohash; no mutable state or verifiable compute |
| D5 Coordination pressure | ◐ 42% (per-swarm barter) | ½(per-swarm barter) · 1 · 0 · 0 | tit-for-tat works inside one active swarm and swarms run locally without global consensus; no cross-swarm accounting or bridging |
| D6 Anti-capture | ◐ 35% (open infohashes) | ½(DHT bootstrap) · 0 · 0 · 1 | Mainline DHT needs no central tracker once bootstrapped; no Sybil or governance layer; open infohashes give zero lock-in |
