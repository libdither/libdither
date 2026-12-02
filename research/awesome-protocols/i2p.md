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
| D1 Speed | ◐ 33% (random tunnels) | 0 · ½ · ½ | tunnel hops mostly ignore latency, though every router contributes transit by default |
| D2 Privacy | ✅ 83% (garlic routing) | 1 · 1 · ½ | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency targeting) |
| D3 Persistence | ✗ 0% (no storage) | 0 · 0 · — | transport layer only; no persistence model |
| D4 Incentives | ✗ 17% (routes by default) | ½ · 0 · 0 | every router carries transit traffic by default, but light devices cannot trade another resource for bandwidth |
| D5 Sybil & moderation | ✗ 17% (peer profiling) | ½ · 0 · 0 | local peer profiling mitigates bad routers, but small enumerable netDb faces Sybil pressure |
| D6 No center | ◐ 75% (reseed servers) | ½ · 1 · — | peer-to-peer floodfill netDb needs no central servers after initial reseed bootstrap |
| D7 Apps | ✗ 17% (silo) | 0 · 0 · ½ | transport overlay mostly used by I2P-specific internal apps |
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
