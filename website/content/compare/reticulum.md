---
title: "Reticulum vs Dither"
projectSlug: "reticulum"
projectName: "Reticulum"
kind: "medium-agnostic mesh stack"
status: "stable 1.x, size unknown"
weight: 9
---

## What it is

[Reticulum](https://reticulum.network/manual/whatis.html#what-is-reticulum) (RNS) is "a cryptography-based networking stack for building both local and wide-area networks" that replaces IP rather than running on it, though it can also run over it. It runs in userland Python on [any half-duplex channel faster than 5 bits per second with a 500-byte MTU](https://reticulum.network/manual/whatis.html#where-can-reticulum-be-used): LoRa radios (RNode), packet radio TNCs, serial lines, Ethernet/Wi-Fi with no DHCP or routers ([AutoInterface](https://reticulum.network/manual/interfaces.html#auto-interface)), TCP/UDP, and [I2P](https://reticulum.network/manual/interfaces.html#i2p-interface), all mixed in one network. Its own framing is "not one network, it is a tool to build thousands of networks" ([motivation](https://reticulum.network/manual/understanding.html#motivation)).

The core ideas:

- **Addresses are key hashes.** A destination is a [16-byte truncated hash](https://reticulum.network/manual/understanding.html#introduction-basic-functionality) of an app name plus the owner's public key ([naming](https://reticulum.network/manual/understanding.html#destination-naming)). An identity is an X25519 + Ed25519 keypair. Nobody assigns addresses.
- **Announces flood, then routes are next-hop tables.** A destination broadcasts a signed 167-byte announce. Every transport node records which neighbor it heard it from and rebroadcasts it, up to [128 hops](https://reticulum.network/manual/understanding.html#the-announce-mechanism-in-detail), using at most 2% of each interface's bandwidth for announces by default. No node knows a full route, only "the most direct way to get a packet one hop closer" ([transport](https://reticulum.network/manual/understanding.html#reticulum-transport)). Missing paths are fetched with a 51-byte path request that nearby nodes answer recursively.
- **No source addresses.** Reticulum ["does not include source addresses on any packets"](https://reticulum.network/manual/whatis.html#what-does-reticulum-offer). A [link](https://reticulum.network/manual/understanding.html#link-establishment-in-detail) (an encrypted, forward-secret session) costs 3 packets, 297 bytes total, and "the link initiator remains completely anonymous" unless it chooses to identify itself inside the encrypted link.
- **Tiny overhead.** The [header](https://reticulum.network/manual/understanding.html#wire-format) is 2 bytes plus one or two 16-byte addresses plus a context byte. A link keepalive costs about 0.45 bits per second.
- **LXMF on top.** The [Lightweight Extensible Message Format](https://github.com/markqvist/LXMF#structure) (LXMF) is a signed message format with 111 bytes of overhead. It is delivered opportunistically in one packet, over a link, as a QR code on paper, or via [propagation nodes](https://github.com/markqvist/LXMF#propagation-nodes) that store and forward messages for offline recipients and sync with each other. Apps built on it include Sideband, Nomad Network (an off-grid mesh BBS with pages), MeshChatX, `rngit` (git over Reticulum) and LXST voice calls ([README](https://github.com/markqvist/Reticulum#examples-of-reticulum-applications)).

### Numbers worth remembering

| Thing | Value | Source |
|---|---|---|
| Destination address | 16 bytes (truncated SHA-256) | [manual](https://reticulum.network/manual/understanding.html#introduction-basic-functionality) |
| Announce / path request / link request / link proof | 167 / 51 / 83 / 115 bytes | [manual](https://reticulum.network/manual/understanding.html#link-establishment-in-detail) |
| Link setup | 3 packets, 297 bytes | [manual](https://reticulum.network/manual/understanding.html#link-establishment-in-detail) |
| Max announce hops | 128 | [Transport.py](https://github.com/markqvist/Reticulum/blob/f55c0c6ea618/RNS/Transport.py#L162) |
| Announce bandwidth cap | 2% per interface | [manual](https://reticulum.network/manual/understanding.html#the-announce-mechanism-in-detail) |
| Path retained after last liveness proof | 7 days (12 min for unused paths on leaf nodes) | [Transport.py](https://github.com/markqvist/Reticulum/blob/f55c0c6ea618/RNS/Transport.py#L227-L229) |
| Usable throughput range | ~150 bit/s to 1 Gbit/s | [README](https://github.com/markqvist/Reticulum#performance) |
| LXMF overhead | 111 bytes | [LXMF README](https://github.com/markqvist/LXMF#wire-format--overhead) |
| Propagation node message expiry | 30 days | [LXMRouter.py](https://github.com/markqvist/LXMF/blob/7dfc8353541f/LXMF/LXMRouter.py#L48) |
| Propagation node peers (default) | 20, auto-peering within 4 hops | [LXMRouter.py](https://github.com/markqvist/LXMF/blob/7dfc8353541f/LXMF/LXMRouter.py#L56-L58) |

### Cryptography

X25519 key exchange, Ed25519 signatures, HKDF, and Fernet-style tokens (AES-256-CBC + HMAC-SHA256, without Fernet's version and timestamp fields) ([primitives](https://reticulum.network/manual/understanding.html#cryptographic-primitives)). Packets to a single destination use a fresh ephemeral key each, with optional per-destination ratchets for forward secrecy without a link. Links use ephemeral ECDH per session ([reaching the destination](https://reticulum.network/manual/understanding.html#reaching-the-destination)). Group destinations use a pre-shared symmetric key and can't cross hops yet. Plain (unencrypted) destinations never leave the local segment, because "to be transportable over multiple hops in Reticulum, information must be encrypted" ([destinations](https://reticulum.network/manual/understanding.html#destinations)).

### Abuse handling, as of 1.6.1

- **Network stamps** (proof-of-work) on identities, announces, path requests and link requests. They are emitted by default in 1.6.1 and enforcement is planned for 1.6.2, after which unstamped traffic gets dropped ([changelog](https://github.com/markqvist/Reticulum/blob/f55c0c6ea618/Changelog.md#rns-160)).
- **Blackholes.** Each node can block identities at the transport layer and optionally subscribe to blackhole lists published by transport identities it trusts ([blackhole management](https://reticulum.network/manual/using.html#blackhole-management), [list sourcing](https://reticulum.network/manual/using.html#automated-list-sourcing)). The manual warns that subscribing "grants that source the ability to dictate who you can communicate with". It also states the flip side: "there is fundamentally no way to globally block or censor any identity or destination". A reputation-based, distributed version is listed as [future work](https://reticulum.network/manual/understanding.html#future-implications).
- **Network identities** let a group of transport nodes sign, and optionally encrypt, their interface-discovery announces, so a node can accept discovered entrypoints only from operators it trusts ([network identities](https://reticulum.network/manual/understanding.html#network-identities), [discovery](https://reticulum.network/manual/using.html#discovering-interfaces)).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (hop-count mesh) | ½(fewest hops) · 1 · ½(announce flooding) | announce-built next-hop tables make lookups a local hit or one recursive path request, but routes pick fewest hops rather than latency and every destination floods to every transport node |
| D2 Adaptive privacy | ◐ 50% (no source addresses) | ½(no source addr) · ½(dest hash leaks) · ½(I2P interface) | packets carry no source address so distant relays and destinations can't name the initiator, but the first hop sees both ends and path requests broadcast the wanted destination hash; I2P carriage is a per-interface option |
| D3 Apps & light clients | ◐ 65% (LXMF propagation) | ½(messaging + pages) · ½(LXMF only) · 1 | link and request APIs carry chat, pages, git, and voice without shared mutable state or fan-out; propagation nodes hold messages up to 30 days for offline users while leaf devices hold little |
| D4 Verification | ◐ 35% (signed packets) | ½(self-certifying addr) · ½(signed, no history) · 0 | data verifies against key-hash addresses over authenticated links rather than content hashes; LXMF messages are Ed25519-signed but ordering trusts sender timestamps; no verifiable compute |
| D5 Coordination pressure | ◐ 57% (volunteer mesh) | 0 · 1 · 1 · ½(rides IP & I2P) | transport and propagation nodes are volunteer-run with proof-of-work stamps only as an anti-spam cost; local meshes run alone and merge by adding one interface; rides TCP, UDP, I2P, and radio but wraps no existing apps |
| D6 Anti-capture | ◐ 75% (no global authority) | 1 · ½(PoW stamps) · ½(blackhole lists) · 1 | no directory or registry can globally block a destination; proof-of-work stamps and ingress limits raise spam cost but identities stay free; per-node blackhole list subscriptions; key-hash identities move between networks freely |
