---
title: "Cjdns vs Dither"
projectSlug: "cjdns"
projectName: "Cjdns"
kind: "encrypted IPv6 mesh"
status: "maintained since 2011 (v22.4)"
weight: 7
---

## What it is

[Cjdns](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/README.md) (started 2011 by Caleb James DeLisle) is an encrypted IPv6 overlay and mesh network, with routers that can run over UDP on the ordinary internet or straight over Ethernet/Wi-Fi links. Its volunteer network was called **Hyperboria**. Today it's also the transport under the PKT token project and is supported as a network type in [Bitcoin Core since 23.0](https://github.com/bitcoin/bitcoin/blob/master/doc/release-notes/release-notes-23.0.md). Three ideas carry it:

- **Self-certifying addresses.** A node's IPv6 address is the first 16 bytes of SHA-512(SHA-512(public key)), and keys are brute-forced until the address starts with `0xFC`, so every address sits in `fc00::/8` ([whitepaper §Pulling It All Together](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/Whitepaper.md#pulling-it-all-together)). Owning the address means owning the key: packets to an `fc` address are end-to-end encrypted to that key, and spoofing a source address requires its private key ([security specification](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/security_specification.md#integrity-and-confidentiality)).
- **Stateless label switching.** Every packet carries a 64-bit *route label*, a concatenation of variable-width per-hop *directors*. Each switch reads the low bits as its outgoing port, shifts the label right, and writes its own bit-reversed *incoming* port into the freed high bits. No per-flow state and no table lookup, and any hop can derive the return path by reversing the whole label ([whitepaper §The Switch / Operation](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/Whitepaper.md#operation)). Labels can be spliced and unspliced without knowing other switches' encodings ([§Route Label Manipulations](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/Whitepaper.md#route-label-manipulations)).
- **Path-finding on top.** The original router was a Kademlia-style DHT over the XOR distance of addresses: ask nodes "who do you know closer to X?", splice the returned labels onto your own, and forward to whoever is closest ([whitepaper §The Router](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/Whitepaper.md#the-router)). After the 2016 "Drawbridge" failures, v18–v20 replaced it by default with a **subnode/supernode** split. Ordinary nodes announce their links to a trusted **route server** (supernode, "snode"), which keeps the whole network's link state and answers path queries ([Version.c v18–v20 notes](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/util/version/Version.c#L361-L435); [`cjdnsnode`](https://github.com/cjdelisle/cjdnsnode/blob/fb12868203e6561b030810f1ecb1faed34a97747/readme.md)).

Peering used to be strictly manual: you got a password and public key from someone already on the network ([FAQ](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/faq/general.md#what-is-hyperboria)). Since v22.1 (Jan 2025) nodes auto-peer from a DNS seed by default ([CHANGELOG 22.1](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/CHANGELOG.md#version-221---seedy); [peering.md](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/peering.md#peering)).

### Timeline of the routing layer

- **2011–2016, DHT path-finder.** XOR-metric search. Replies must not offer nodes farther from the responder than the target, and (on the honor system) must not route back down the asker's interface, which prevents loops ([whitepaper §The Router](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/doc/Whitepaper.md#the-router)). Routes are learned by splicing labels from search replies.
- **v18 "Rimpasto" (May 2016).** Drawbridge Bug and path stretch acknowledged. "we accept that the problem is harder than it was intially thought to be" (sic). Subnode/supernode introduced as an opt-in build flag ([Version.c](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/util/version/Version.c#L361-L408)).
- **v20 (Mar 2017).** Nodes solicit supernodes from peers by default and query both the old DHT and the supernode ([Version.c](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/util/version/Version.c#L425-L435)).
- **v21 (Jun 2020).** Announcements to the route server are filtered by peer number. In subnode mode a node sets "do not disturb", so it stops serving DHT queries ([Version.c](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/util/version/Version.c#L438-L454)).
- **v22–22.4 (2021–2026).** Noise for direct links, a rewrite in Rust, DNS seeding (22.1), and WebSocket peering (22.4) ([CHANGELOG](https://github.com/cjdelisle/cjdns/blob/0800214f6b812f6263cd96755247a2982e575e7f/CHANGELOG.md)).

### Yggdrasil as the fork in the road

[Yggdrasil](https://yggdrasil-network.github.io/faq.html#why-yggdrasil) was "motivated in particular by significant performance and scaling issues that were present in cjdns", and is a separate project, not a fork. It kept the hash-of-key IPv6 addressing ([addressing post](https://yggdrasil-network.github.io/2018/07/28/addressing.html#addressing-in-yggdrasil)) but replaced the DHT path-finder with spanning-tree coordinates, so that "packets are routed based on `coords`, with no regard to the structure of the DHT." Cjdns and Yggdrasil split at the same point Dither has to decide: who holds the map. Cjdns chose a trusted server, Yggdrasil a tree embedding, and Dither latency coordinates.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✅ 85% (route server) | 1 · 1 · ½(snode holds whole map) | route server runs Dijkstra over measured lag/throughput/drop link costs and answers paths in one query, but one process must hold the entire network's link state |
| D2 Adaptive privacy | ✗ 0% (not anonymous) | 0 · 0 · 0 | explicitly not anonymous; addresses are permanent key fingerprints, labels encode the physical path, and the route server sees every source-target path query |
| D3 Apps & light clients | ◐ 29% (IPv6 transport) | ½(IPv6 transport) · 0 · — | any unmodified IPv6 app runs over it, but there is no state, pub-sub, or storage layer |
| D4 Verification | ✗ 0% (transport only) | 0 · 0 · 0 | self-certifying addresses authenticate packets but nothing verifies application data, state, or compute |
| D5 Coordination pressure | ◐ 40% (peering, wraps IPv6) | 0 · ½(own route server) · ½(peering merge) · 1 | volunteer forwarding with PKT stake yields outside the protocol; meshes merge with one peering and no renumbering but need a shared route server; wraps any IPv6 app and is a Bitcoin Core network |
| D6 Anti-capture | ◐ 35% (seeded route server) | ½(trusted route server) · 0 · 0 · 1 | default routing trusts a supernode named by the first DNS seed (overridable); identities cost about 256 key tries; key-derived addresses and self-hostable route servers keep exit cheap |
