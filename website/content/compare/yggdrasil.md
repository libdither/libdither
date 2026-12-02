---
title: "Yggdrasil vs Dither"
projectSlug: "yggdrasil"
projectName: "Yggdrasil"
kind: "encrypted IPv6 mesh router"
status: "alpha, ~5–6k-node testnet"
weight: 6
---

## What it is

[Yggdrasil](https://yggdrasil-network.github.io/about.html#about) is a software router and routing protocol that gives every node an IPv6 address made from its own public key, and then gets packets between any two nodes using very little routing state. The routing core is [Ironwood](https://github.com/Arceliar/ironwood#routing), a Go library by Yggdrasil's main protocol designer. The public network is a testbed overlay running over TCP/TLS, QUIC, or WebSocket links on the ordinary internet ([implementation](https://yggdrasil-network.github.io/implementation.html#implementation)), but the design is meant to also run directly over physical links in a [mesh](https://yggdrasil-network.github.io/about.html#about).

How routing works in the current v0.5 line ([v0.5 design post](https://yggdrasil-network.github.io/2023/10/22/upcoming-v05-release.html#changes), [Ironwood README](https://github.com/Arceliar/ironwood#routing)):

- **A spanning tree defines the address space.** Nodes build one spanning tree over the whole network. The node with the [lowest public key wins as root](https://github.com/Arceliar/ironwood/blob/0712eccbb9625c96df38beca1d9649c9bfd1a4d2/network/router.go#L235-L330). A node's *tree coordinate* is its path of peer ports from the root, and the distance between two nodes is their [hop distance on the tree](https://github.com/Arceliar/ironwood/blob/0712eccbb9625c96df38beca1d9649c9bfd1a4d2/network/router.go#L676-L699). Tree state is per-link parent records [gossiped as a soft-state CRDT set](https://github.com/Arceliar/ironwood#spanning-tree), which stops the parent "flapping" v0.4 suffered from ([v0.5 post](https://yggdrasil-network.github.io/2023/10/22/upcoming-v05-release.html#crdt-tree)).
- **Greedy forwarding over every link, not just tree links.** A packet goes to whichever peer is strictly closer to the destination in tree distance. Tree distance is a metric in which greedy routing [always finds some path](https://yggdrasil-network.github.io/2018/07/17/world-tree.html#the-world-tree), the shortcut the designer takes instead of [Kleinberg's greedy hyperbolic embedding](http://www.cs.cornell.edu/~rdk/papers/pgr.pdf). Since [v0.5.9](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/CHANGELOG.md?plain=1#L169-L172) each link also gets an RTT-averaged cost, and since [v0.5.13](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/CHANGELOG.md?plain=1#L92) the next hop minimizes `link cost × remaining tree distance` among the loop-free candidates ([code](https://github.com/Arceliar/ironwood/blob/0712eccbb9625c96df38beca1d9649c9bfd1a4d2/network/router.go#L701-L774)).
- **Key → coordinate lookup by bloom filter, not DHT.** Each tree link carries an 8192-bit bloom filter of the keys reachable through it. A lookup travels the tree only toward links whose filter matches, like ARP/NDP without network-wide broadcast ([Lookups](https://github.com/Arceliar/ironwood#lookups)). v0.5 [dropped v0.4's DHT](https://yggdrasil-network.github.io/2023/10/22/upcoming-v05-release.html#destination-lookups) because it needed `O(n)` steps to converge and lots of state at some nodes.
- **Self-certifying addresses.** The IPv6 address in `0200::/7` is a [truncated, bit-packed form of the ed25519 public key](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/src/address/address.go#L51), so the TUN adapter lets [unmodified IPv6 apps](https://yggdrasil-network.github.io/about.html#about) talk to a key. Session traffic is end-to-end encrypted with Ironwood's [ratcheting nacl/box wrapper](https://github.com/Arceliar/ironwood#encrypted).
- **Peering is manual or link-local only.** Nodes peer with configured addresses (often [public peers](https://github.com/yggdrasil-network/public-peers)) or find LAN neighbors automatically by [multicast beacons](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/src/multicast/multicast.go#L71) on `ff02::114`. Yggdrasil [never creates remote peerings by itself and has no peer exchange](https://yggdrasil-network.github.io/implementation.html#how-do-nodes-peer-with-each-other), on purpose: it routes over the links it is given.

Anonymity is an explicit non-goal ([About](https://yggdrasil-network.github.io/about.html#how-does-yggdrasil-compare-to-other-projects), [FAQ](https://yggdrasil-network.github.io/faq.html#is-yggdrasil-anonymous)). The project calls itself an [alpha research project](https://yggdrasil-network.github.io/about.html#what-is-the-status-of-the-project) whose main goal is to test whether the routing scheme scales.

### Version history in one paragraph

v0.3 (2018) routed greedily over tree coordinates. [v0.4 (2021-07)](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/CHANGELOG.md?plain=1#L431) combined a DHT for first contact, tree pathfinding, and source routing along the found path. v0.5 ([2023-10-28](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/CHANGELOG.md?plain=1#L295-L323)) removed both the DHT and source routing in favor of greedy routing, the CRDT tree, and bloom-filter lookups ([why](https://yggdrasil-network.github.io/2023/10/22/upcoming-v05-release.html#background)). v0.5.9 (2024-10) added RTT link costs. v0.5.13 (2026-02) switched next-hop choice to `cost × tree distance`. v0.5.14 (2026-06) added `GroupPassword` closed overlays. v0.5.15 (2026-10) fixed disjoint-tree and stale-bloom-bit bugs ([changelog](https://github.com/yggdrasil-network/yggdrasil-go/blob/2c7f050fc5398ecd8ac5f77e9bb5bd91aa2e9e35/CHANGELOG.md?plain=1#L42-L46)).

### Tree coordinates vs. Dither's latency coordinates

| | Yggdrasil (Ironwood) | Dither (DAR design) |
|---|---|---|
| What a coordinate is | Path of peer ports from the root of one spanning tree | Position in a space fit to measured latencies |
| Distance means | Hops on the tree | Predicted round-trip delay |
| Greedy delivery guaranteed? | Yes, in a stable tree (tree metric is a greedy embedding) | No general guarantee; needs a fallback |
| Latency used | RTT link cost re-ranks loop-free next hops (since v0.5.9/0.5.13) | The coordinate itself |
| Global reference | Lowest-key root, elected network-wide | None (pairwise measurement) |
| What a coordinate leaks | Your branch of the tree and the peers on it | Rough geography (accepted in [routing §Usage](/docs/dither/02-routing.html#usage)) |
| Main attack | Lying about own ports (blackholes), root grinding | Coordinate poisoning / frog-boiling |
| Who picks links | User (manual or LAN multicast only) | Discovery protocol, chasing low latency |
| State per node | Peers × tree depth + one bloom filter per tree link | Not yet specified |

The two approaches complement each other rather than compete. Yggdrasil shows a tree metric can give guaranteed, loop-free, compact routing at thousands of nodes, and that latency can be layered on without breaking it. Dither wants coordinates that mean delay so that onion paths can be picked to hit latency targets, which a tree metric cannot do. A Dither design that keeps a tree (or similar) for reachability and uses latency coordinates for path choice gets both.

### Related designs

Ironwood's README notes that a soft-state DHT variant it rejected is ["similar to what was later adopted by Matrix's pinecone"](https://github.com/Arceliar/ironwood#lookups), the overlay routing used for peer-to-peer Matrix experiments. Yggdrasil itself grew out of experiments the designer [thought too risky to try in cjdns](https://yggdrasil-network.github.io/2018/07/17/world-tree.html#conclusion).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (tree coords) | ½(RTT tiebreak) · 1 · ½(public-peer hubs) | greedy spanning-tree routing with bloom-filter key lookups needs no DHT walk; measured RTT only re-ranks next hops, and leaves behind volunteer public peers route nothing |
| D2 Adaptive privacy | ✗ 0% (not a goal) | 0 · 0 · 0 | anonymity is an explicit non-goal; every packet and lookup carries source and destination keys in the clear, and peers see IPs |
| D3 Apps & light clients | ◐ 29% (transport only) | ½(IPv6 transport) · 0 · — | transparent IPv6 transport for any app with no state, pub-sub, or storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | end-to-end encrypted transport with self-certifying addresses; does not verify application data, state, or compute |
| D5 Coordination pressure | ◐ 52% (LAN mesh + TUN) | 0 · 1 · ½(binary link merge) · 1 | no reciprocity or accounting; LAN meshes work with no internet or registry; one link merges whole networks; TUN wraps every existing IPv6 app |
| D6 Anti-capture | ◐ 35% (self-made keys) | ½(public-peer list) · 0 · 0 · 1 | no authority beyond a GitHub public-peer list; lowest-key root is grindable and greedy coords let any node blackhole downstream; self-generated keys make exit free |
