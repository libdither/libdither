---
title: "I2P vs Dither"
projectSlug: "i2p"
projectName: "I2P"
kind: "garlic routing"
status: "deployed, small"
weight: 3
---

## What it is

A fully internal anonymity network ("garlic routing" over peer-to-peer tunnels). Unlike Tor it is not primarily a proxy to the clearnet; every participant routes traffic for others by default.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ◐ 33% (random tunnels) | 0 · ½ · ½ | tunnel hops mostly ignore latency, though every router contributes transit by default |
| D2 Privacy | ✅ 83% (garlic routing) | 1 · 1 · ½ | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency targeting) |
| D3 Persistence | ✗ 0% (no storage) | 0 · 0 · — | transport layer only; no persistence model |
| D4 Incentives | ✗ 17% (routes by default) | ½ · 0 · 0 | every router carries transit traffic by default, but light devices cannot trade another resource for bandwidth |
| D5 Sybil & moderation | ✗ 17% (peer profiling) | ½ · 0 · 0 | local peer profiling mitigates bad routers, but small enumerable netDb faces Sybil pressure |
| D6 No center | ◐ 75% (reseed servers) | ½ · 1 · — | peer-to-peer floodfill netDb needs no central servers after initial reseed bootstrap |
| D7 Apps | ✗ 17% (silo) | 0 · 0 · ½ | transport overlay mostly used by I2P-specific internal apps |
