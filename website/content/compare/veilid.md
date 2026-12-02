---
title: "Veilid vs Dither"
projectSlug: "veilid"
projectName: "Veilid"
kind: "private P2P app framework"
status: "live network, chat beta"
weight: 5
---

## What it is

[Veilid](https://veilid.com/faq/#what-is-veilid) is "an open-source, peer-to-peer, mobile-first, networked application framework", announced by the Cult of the Dead Cow at [DEF CON 31 in August 2023](https://media.defcon.org/DEF%20CON%2031/DEF%20CON%2031%20presentations/Christien%20DilDog%20Rioux%20Katelyn%20Medus4%20Bowden%20-%20The%20Internals%20of%20Veilid%20a%20New%20Decentralized%20Application%20Framework.pdf) and now run by the non-profit Veilid Foundation ([FAQ](https://veilid.com/faq/#is-veilid-looking-for-funding)). It is a Rust library, `veilid-core`, that an app links in; [every copy of an app is a node](https://veilid.com/documentation/networking/), and the same core ships to [desktop, mobile and in-browser WebAssembly](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/README.md) with Flutter, Python and JavaScript bindings. The [README](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/README.md?plain=1#L13) says the target is social media: posts, images, songs, video, feeds and private messages. This write-up checks the source at tag [`v0.5.8`](https://gitlab.com/veilid/veilid/-/tree/v0.5.8) (November 2026).

It does three things:

- **Private routing.** Privacy is split between the two ends: the sender builds a *safety route* (protects the sender) and the receiver publishes a *private route* (protects the receiver); the two join into a *compiled route*, onion-style, where "each node hop only knows about the next one" ([docs](https://veilid.com/documentation/private-routing/#private-and-safety-routes)). The receiver hands out its private route as a "blob", usually by writing it into a DHT record ([developer book](https://veilid.gitlab.io/developer-book/concepts/private-routing.html#private-routing)). Every `RoutingContext` uses safety routes by default ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/routing_context.rs#L26)), and an app can switch them off, set the hop count, and pick low-latency or reliable hops per context ([`SafetySelection`](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/safety.rs#L236-L286)).
- **A DHT of small, signed, mutable records.** Records are found by XOR distance, Kademlia-style ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/routing_table/types/hash_coordinate.rs#L130-L138); [developer book](https://veilid.gitlab.io/developer-book/concepts/dht.html#distributing-the-hash-table-and-the-xor-metric)). A record's key is a hash of its owner key and its schema ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/dht/derivation.rs#L3-L28)). Each record holds up to 1024 subkeys of at most 32 KiB each, 1 MiB in all ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/dht/mod.rs#L36-L38), [schema limits](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/dht/schema/mod.rs#L22-L24)). Two schemas say who may write which subkeys: DFLT (owner only) and SMPL (owner plus up to 256 member keys, each with its own range) ([RPC docs](https://veilid.com/documentation/rpc/#distributed-hash-table)). Subkeys carry sequence numbers and are "eventually consistent". Since 0.5.0, record contents are encrypted by default ([changelog](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/CHANGELOG.md?plain=1#L492)). Apps can also *watch* a record and get pushed changes ([`watch_dht_values`](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/routing_context.rs#L818-L830)), and can commit several subkeys or records at once in transactions ([changelog](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/CHANGELOG.md?plain=1#L516)).
- **Connectivity for weak devices.** Each node advertises what it can do for others as four-letter capability flags: relay private routes (`ROUT`), reverse-connect signalling for nodes behind NAT (`SGNL`), act as an inbound relay (`RLAY`), check other nodes' addresses (`DIAL`), store DHT data (`DHTV`), and accept app messages (`APPM`) ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/veilid_capability.rs#L5-L22)). A browser node leaves out `RLAY` and `DIAL` ([source](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/types/veilid_capability.rs#L34-L49)) and stores less for others. The [networking docs](https://veilid.com/documentation/networking/#bootstrapping) describe NAT-type detection, hole punching, reverse connections, and inbound/outbound relays for "low-capability network classes".

Underneath: Ed25519, X25519, XChaCha20-Poly1305, BLAKE3 and Argon2 ([cryptography docs](https://veilid.com/documentation/cryptography/#current-cryptography-systems)), with keys tagged by cryptosystem so a new suite can run alongside the old one ([docs](https://veilid.com/documentation/cryptography/#upgrading-cryptography-systems)). Messages are Cap'n Proto RPCs of up to 64 KB over UDP, TCP and WebSocket ([networking](https://veilid.com/documentation/networking/#protocols), [RPC](https://veilid.com/documentation/rpc/#rpc-summary)). No token, no blockchain ([FAQ](https://veilid.com/faq/#does-veilid-have-a-cryptocurrency)).

### How a private-routed message travels

1. The receiver allocates a private route (default one hop) and writes the route blob into a DHT record ([developer book](https://veilid.gitlab.io/developer-book/concepts/private-routing.html#creating-a-private-route)).
2. The sender reads the record, imports the blob to get a route ID, and sends `AppMessage` or `AppCall` to that ID ([developer book](https://veilid.gitlab.io/developer-book/concepts/private-routing.html#consuming-a-private-route)).
3. The sender's routing context wraps the message in its own safety route (default one hop). The last safety hop hands it to the private route's first hop, which forwards it to the receiver ([`rpc_route.rs`](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/rpc_processor/rpc_route.rs#L628-L638)).
4. When the route dies, the receiver allocates a new one and rewrites the same subkey ([developer book](https://veilid.gitlab.io/developer-book/concepts/private-routing.html#creating-a-private-route)).

Since 0.5.8, routes are tested and swapped per delivery mode (ordered or unordered), and hops that killed a route are left out of new ones for a while ([changelog](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/CHANGELOG.md?plain=1#L29)).

### How hops are picked

Route building takes a snapshot of the routing table and throws out the slowest 20% of nodes by 90th-percentile latency. It then prefers, in order: nodes not already in your other routes, nodes not on your own IP block, nodes that can carry ordered traffic, and finally the fastest reliable nodes (`LowLatency`) or the longest-running reliable ones (`Reliable`, the default). It also prefers hops that can relay for NAT'd nodes ([`route_allocate.rs`](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/routing_table/route_spec_store/route_allocate.rs#L80-L90), [sort](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/routing_table/route_spec_store/route_allocate.rs#L689-L755)). This uses measured latency per node, but it has no model of where nodes sit relative to each other. That is the gap between Veilid's hop choice and Dither's latency coordinates.

### DHT defaults worth knowing

| Setting | Default | Source |
|---|---|---|
| Nodes asked to agree on a get / a set | 3 / 5 | [config](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_config.rs#L1008-L1011) |
| Nodes near a key that accept a record | 10 | [config](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_config.rs#L1013) |
| Longest watch before renewal | 10 min | [config](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_config.rs#L1017) |
| Anonymous watchers per record per node | 32 | [config](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_config.rs#L1019), [API docs](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_api/routing_context.rs#L824-L825) |
| Records stored for others (desktop / browser) | 128 / 64 | [config](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/veilid-core/src/veilid_config.rs#L340-L361) |

The watcher cap limits how far one record's live updates can fan out. That is fine for chats and small groups, but tight for a popular public feed.

### Out-of-date docs to watch for

Veilid's own docs disagree with the code in places. The developer book still lists a `DHTW` capability that was merged into `DHTV` in 0.5.0 ([changelog](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/CHANGELOG.md?plain=1#L489)). The private-routing page predates 0.5.0's "hop counts removed from private routes" and the doubled safety routes for direct traffic ([changelog](https://gitlab.com/veilid/veilid/-/blob/v0.5.8/CHANGELOG.md?plain=1#L500-L515)). Where they differ, this write-up follows the code at `v0.5.8`.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (XOR DHT) | ½(fast-hop sort) · 0 · ½(VPS backbone) | route hops are sorted by measured latency or uptime but data placement is random XOR distance; iterative fanout lookups run through safety routes; volunteer VPS nodes carry the heavy load |
| D2 Adaptive privacy | ✅ 82% (safety + private routes) | ½(1-hop default) · 1 · 1 | sender safety routes and receiver private routes hide endpoints and DHT queries are routed and encrypted by default; per-context dial sets hops, latency preference, or no privacy, though the default sender side is a single hop |
| D3 Apps & light clients | **✅ 85% (DHT records + watches)** | 1 · ½(LRU cache) · 1 | embeddable framework with multi-writer signed DHT records, push watches, and transactions; records are an LRU cache owners must rehydrate; nodes store a capped share for others |
| D4 Verification | ◐ 35% (signed subkeys) | ½(no block store) · ½(per-subkey seq) · 0 | record keys hash owner and schema and every subkey write is signed and schema-checked; no content-addressed block store yet, only per-subkey sequence numbers, and no verifiable compute |
| D5 Coordination pressure | ◐ 25% (goodwill + keyed nets) | 0 · 1 · 0 · 0 | nodes help without incentives or penalty; password-keyed private networks run with their own bootstraps and no global consensus but cannot merge with the main network; no bridges to existing platforms |
| D6 Anti-capture | ◐ 50% (free keys, self-held data) | ½(Foundation bootstrap) · ½(IP-block caps) · 0 · 1 | default join uses one Foundation-signed DNS bootstrap but can be overridden; node IDs are free keypairs, limited only by per-IP caps and IP-block hop diversity; no governance layer; self-held keys and local data make exit cheap |
