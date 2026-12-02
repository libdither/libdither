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
| D1 Speed & scale | ◐ 32% (random tunnels) | 0 · ½(floodfill) · ½(transit default) | tunnel hops mostly ignore latency; every router contributes transit by default, though light devices struggle |
| D2 Adaptive privacy | **✅ 85% (garlic routing)** | 1 · 1 · ½(hop knob) | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency/trust targeting) |
| D3 Apps & light clients | ◐ 29% (transport silo) | ½(internal silo) · 0 · — | transport overlay mostly used by I2P-internal apps, with no storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | encrypted transport only; does not verify application data, state, or compute |
| D5 Coordination pressure | ◐ 25% (routes by default) | ½(transit default) · 0 · 0 · ½(outproxies) | every router carries transit by default (unfriendly to light devices); single global floodfill netDb; marginal clearnet outproxies |
| D6 Anti-capture | ◐ 40% (reseed + profiling) | ½(reseed servers) · ½(peer profiling) · 0 · ½(open routers) | P2P floodfill netDb after reseed bootstrap; local peer profiling mitigates bad routers under Sybil pressure; no moderation/governance |
