# BitTorrent

- **Kind:** file sharing
- **Status:** deployed, huge
- **Anchor:** `bittorrent`

## What it is

The dominant P2P file-sharing protocol. Swarms exchange pieces of files, peers find each other via trackers or the Kademlia-based Mainline DHT, and tit-for-tat choking enforces a minimum of sharing within a swarm.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ◐ 33% (swarm bandwidth) | 0 · 0 · 1 | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| D2 Privacy | ✗ 0% (IPs public) | 0 · 0 · 0 | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| D3 Persistence | ◐ 50% (while seeded) | ½ · 0 · 1 | stays online only while seeders remain up; rare files with few seeders die |
| D4 Incentives | ✗ 17% (tit-for-tat) | 0 · ½ · 0 | tit-for-tat choking incentivizes bandwidth only within one active download swarm |
| D5 Sybil & moderation | ✗ 0% (none) | 0 · 0 · 0 | no identity, Sybil, or moderation layer |
| D6 No center | ✅ 83% (infohash) | ½ · 1 · 1 | Mainline DHT needs no central tracker once bootstrapped; piece hashes verify every downloaded chunk |
| D7 Apps | ✗ 0% (files only) | 0 · 0 · 0 | distributes static immutable file blobs only |
<!-- END:SCORECARD -->

## Where it breaks

- **High-latency content discovery.** Finding providers for a hash means iterative DHT lookups — many round trips to far-away nodes before a transfer can even start, and cold lookups routinely take seconds.
- **No anonymity.** Every peer's IP address is visible to the swarm, to the DHT, and to anyone monitoring a tracker. DHT lookups also broadcast *what you are looking for* to every node on the lookup path.
- **Narrow incentives.** Tit-for-tat works only inside one swarm for as long as you are actively downloading. There is no accounting across swarms or for routing, so rare files with few seeders simply die.
- **Files only.** The protocol distributes static blobs; there is no notion of mutable data, naming, or interactive applications.

## What Dither does instead

- [Directional Trail Search](../dither/directional-trail-search.md) replaces DHT lookups with data trails laid toward routing coordinates and announced through counting bloom filters, aiming for far fewer round trips to popular data. The admitted trade-off: no persistence guarantee for rare data (see the "Downsides" section there).
- Hosting and retrieval can run over [Dither Anonymous Routing](../dither/02-routing.md), so neither seeders nor leechers expose their addresses to each other.
- Contribution accounting applies across the whole network (routing, hosting, and fetching all count), rather than barter inside a single swarm — see "Preventing Network Abuse" in the routing doc.

## Status honesty

Deployed at enormous scale for twenty years; Dither's lookup design is only sketched and simulated.
