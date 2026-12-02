---
title: "BitTorrent vs Dither"
projectSlug: "bittorrent"
projectName: "BitTorrent"
kind: "file sharing"
status: "deployed, huge"
weight: 1
---

## What it is

The dominant P2P file-sharing protocol. Swarms exchange pieces of files, peers find each other via trackers or the Kademlia-based Mainline DHT, and tit-for-tat choking enforces a minimum of sharing within a swarm.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ◐ 33% (swarm bandwidth) | 0 · 0 · 1 | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| D2 Privacy | ✗ 0% (IPs public) | 0 · 0 · 0 | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| D3 Persistence | ◐ 50% (while seeded) | ½ · 0 · 1 | stays online only while seeders remain up; rare files with few seeders die |
| D4 Incentives | ✗ 17% (tit-for-tat) | 0 · ½ · 0 | tit-for-tat choking incentivizes bandwidth only within one active download swarm |
| D5 Sybil & moderation | ✗ 0% (none) | 0 · 0 · 0 | no identity, Sybil, or moderation layer |
| D6 No center | ✅ 83% (infohash) | ½ · 1 · 1 | Mainline DHT needs no central tracker once bootstrapped; piece hashes verify every downloaded chunk |
| D7 Apps | ✗ 0% (files only) | 0 · 0 · 0 | distributes static immutable file blobs only |
