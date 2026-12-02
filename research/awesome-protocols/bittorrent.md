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
| D1 Speed & scale | ◐ 30% (swarm bandwidth) | 0 · 0 · 1 | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| D2 Adaptive privacy | ✗ 0% (IPs public) | 0 · 0 · 0 | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| D3 Apps & light clients | ◐ 45% (static blobs) | 0 · ½(while seeded) · 1 | static immutable files only; stays up only while seeders stay online; peers store only swarms they choose |
| D4 Verification | ◐ 35% (piece hashes) | 1 · 0 · 0 | piece hashes verify every downloaded chunk against the infohash; no mutable state or verifiable compute |
| D5 Coordination pressure | ◐ 42% (per-swarm barter) | ½(per-swarm barter) · 1 · 0 · 0 | tit-for-tat works inside one active swarm and swarms run locally without global consensus; no cross-swarm accounting or bridging |
| D6 Anti-capture | ◐ 35% (open infohashes) | ½(DHT bootstrap) · 0 · 0 · 1 | Mainline DHT needs no central tracker once bootstrapped; no Sybil or governance layer; open infohashes give zero lock-in |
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
