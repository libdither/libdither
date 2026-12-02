# I2P

- **Kind:** garlic routing
- **Status:** deployed, small
- **Anchor:** `i2p`

## What it is

A fully internal anonymity network ("garlic routing" over peer-to-peer tunnels). Unlike Tor it is not primarily a proxy to the clearnet; every participant routes traffic for others by default.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (random tunnels) | 0 · ½(floodfill) · ½(transit default) | tunnel hops mostly ignore latency; every router contributes transit by default, though light devices struggle |
| D2 Adaptive privacy | **✅ 85% (garlic routing)** | 1 · 1 · ½(hop knob) | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency/trust targeting) |
| D3 Apps & light clients | ◐ 29% (transport silo) | ½(internal silo) · 0 · — | transport overlay mostly used by I2P-internal apps, with no storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | encrypted transport only; does not verify application data, state, or compute |
| D5 Coordination pressure | ◐ 25% (routes by default) | ½(transit default) · 0 · 0 · ½(outproxies) | every router carries transit by default (unfriendly to light devices); single global floodfill netDb; marginal clearnet outproxies |
| D6 Anti-capture | ◐ 40% (reseed + profiling) | ½(reseed servers) · ½(peer profiling) · 0 · ½(open routers) | P2P floodfill netDb after reseed bootstrap; local peer profiling mitigates bad routers under Sybil pressure; no moderation/governance |
<!-- END:SCORECARD -->

## Where it breaks

- **Same slowness class as Tor.** Tunnel hops are still selected with little regard for measured latency or bandwidth, so I2P inherits low data rates and high latency.
- **Unfriendly to light devices.** The participation model assumes every node contributes routing bandwidth. Phones, metered connections, and low-uptime laptops can't meaningfully pull their weight, and there is no good mechanism for them to trade some other resource (storage, compute, money) for network use.
- **Small, enumerable network.** The netDb floodfill mechanism lets anyone enumerate most of the network's routers, and the total network is small enough that traffic-analysis and Sybil pressure are realistic concerns.
- **Application silo.** I2P is its own walled garden; using it means building specifically for it, and reaching the normal internet through it is marginal.

## What Dither does instead

- The same latency/bandwidth-aware relay selection as described for Tor applies here: DAR's coordinate routing and world model directly target I2P's "random hops are slow" problem.
- The bandwidth-exchange scheme is meant to be friendly to devices that can't contribute much bandwidth: contribution is measured across resource types (routing, storage, compute), and the planned market layers let a light device pay for network use with whatever it *can* provide — see the routing doc's incentive analysis and the [stack overview](../stack/overview.md) for the economic layers.
- Dither aims to be a general application platform (chat, comments, files, search), not a single-purpose anonymity silo.

## Status honesty

Running since 2003 with every node routing by default; Dither has no live network yet.
