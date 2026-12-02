---
title: "Iroh vs Dither"
projectSlug: "iroh"
projectName: "Iroh"
kind: "P2P QUIC networking toolkit"
status: "stable 1.x, widely deployed"
weight: 23
---

## What it is

[Iroh](https://github.com/n0-computer/iroh) is a Rust library from n0, inc. that lets apps "dial keys instead" of IP addresses: every endpoint is an Ed25519 public key (`EndpointId`), and iroh finds and keeps the fastest working path to it. It started in 2022 as a Rust IPFS implementation, then [dropped Kubo interop in early 2023](https://www.iroh.computer/blog/a-new-direction-for-iroh) to build a smaller, faster stack of its own. [Iroh 1.0 shipped on 15 June 2026](https://www.iroh.computer/blog/v1) with a promise of [wire and API stability across v1](https://www.iroh.computer/blog/v1); the current release is [v1.5.0 (19 November 2026)](https://github.com/n0-computer/iroh/releases/tag/v1.5.0). n0 says its public relays saw ["more than 200 million endpoints created, in the last 30 days alone"](https://www.iroh.computer/blog/v1).

It is a toolkit, not a network with its own rules. The core crate does connections; everything else is a separate protocol crate you mount on a `Router` by ALPN (a per-protocol tag in the QUIC handshake):

- **Connections.** QUIC (via the `noq` QUIC library, with [n0's own QUIC multipath and QUIC NAT traversal](https://www.iroh.computer/blog/v1)) with end-to-end encryption that [relays cannot read](https://docs.iroh.computer/concepts/security-privacy#data-privacy-with-end-to-end-encryption). Peers first meet through a relay, swap their observed public addresses, and then [punch holes by sending at the same time](https://docs.iroh.computer/concepts/nat-traversal#how-nat-traversal-works-in-iroh). If that fails, traffic stays on the relay.
- **Home relays.** Each endpoint keeps a connection to one ["home relay"](https://docs.iroh.computer/concepts/address-lookup#the-approach), much like Tailscale's DERP servers (the docs' own example relay URL is `euw1-1.derp.iroh.network`). Iroh [hardcodes a set of free public relays run by n0](https://docs.iroh.computer/concepts/relays); the [relay server is open source](https://github.com/n0-computer/iroh/tree/main/iroh-relay) and self-hostable, and n0 sells [hosted relays](https://www.iroh.computer/pricing).
- **Address lookup.** An endpoint signs a small [Pkarr](https://github.com/Nuhvi/pkarr/) record (its key plus home relay URL) and by default publishes it to [`dns.iroh.link`, a server run by n0](https://docs.iroh.computer/concepts/address-lookup#endpoint-address-lookup-via-dns); dialers resolve `_iroh.<z32-id>.dns.iroh.link` as a normal DNS TXT query. [BitTorrent Mainline DHT lookup](https://docs.iroh.computer/connecting/dht-address-lookup) (opt-in, "slower lookups than DNS") and [mDNS on the local network](https://docs.iroh.computer/connecting/local-address-lookup) remove the hosted dependency.
- **`iroh-blobs`.** Content-addressed transfer where [every blob is named by its BLAKE3 root hash](https://docs.iroh.computer/protocols/blobs) and streamed as a [BLAKE3 verified stream](https://github.com/n0-computer/iroh-blobs/blob/b798eea75b9fdfce3d35c28b6213a67f8c9d8a3b/README.md#L5-L9) (the Bao format, via the [`bao-tree` crate](https://github.com/n0-computer/iroh-blobs/blob/b798eea75b9fdfce3d35c28b6213a67f8c9d8a3b/Cargo.toml#L18)). Each 1 KiB chunk is checked as it arrives, and [range requests fetch any byte range plus only the tree nodes needed to verify it](https://docs.iroh.computer/protocols/blobs).
- **`iroh-gossip`.** Topic pub/sub built on [HyParView](https://asc.di.fct.unl.pt/~jleitao/pdf/dsn07-leitao.pdf) (small partial membership views) and [PlumTree](https://asc.di.fct.unl.pt/~jleitao/pdf/srds07-leitao.pdf) (epidemic broadcast trees). A single topic ["scales to a few thousand peers"](https://docs.iroh.computer/connecting/gossip#structuring-your-application).
- **`iroh-docs`.** A multi-writer key-value store: entries are signed by an author key and a namespace (write-capability) key, values are BLAKE3 hashes of blobs, replicas converge by [range-based set reconciliation](https://arxiv.org/abs/2212.13567), and gossip pushes [live updates](https://docs.iroh.computer/protocols/documents#reacting-to-sync).

There is no token, no global ledger, and no anonymity layer in the default stack.

### Defaults vs. what you can turn on

| Piece | Default (`presets::N0`) | Self-hosted / opt-in |
|---|---|---|
| Relays | n0 public relays (US, EU, Singapore per [pricing](https://www.iroh.computer/pricing)), rate-limited, unauthenticated | [Self-hosted `iroh-relay`](https://github.com/n0-computer/iroh/tree/main/iroh-relay) with endpoint allowlists or tokens; paid shared/dedicated relays |
| Address lookup | Pkarr records on `dns.iroh.link` via DNS | Own `iroh-dns-server`, [Mainline DHT](https://docs.iroh.computer/connecting/dht-address-lookup), [mDNS](https://docs.iroh.computer/connecting/local-address-lookup), tickets |
| Content discovery | None (tickets name providers) | [Experimental Mainline announce](https://www.iroh.computer/blog/iroh-global-content-discovery) |
| IP privacy | None (direct paths expose IPs) | Experimental [Tor](https://docs.iroh.computer/transports/tor) / [Nym](https://docs.iroh.computer/transports/nym) transports; relay-only mode "upcoming" |
| Direct paths, port mapping, local discovery, relaying | On | [Each can be turned off separately](https://docs.iroh.computer/concepts/security-privacy#can-we-turn-parts-of-it-off) |

### Iroh vs. libp2p, in n0's words

The [FAQ](https://docs.iroh.computer/about/faq#how-do-iroh-and-libp2p-compare) says iroh was founded by people "deeply involved with libp2p" and trades libp2p's bundled DHT, pubsub, and transport negotiation for one reliable connection layer plus separate protocols. It claims smoother NAT traversal and peer lookup, and concedes the missing DHT. Iroh's TLS handshake still borrows [libp2p's self-signed-certificate spec](https://github.com/libp2p/specs/blob/master/tls/tls.md), with a planned move to raw public keys ([RFC 7250](https://datatracker.ietf.org/doc/html/rfc7250)).

### What BLAKE3 Bao costs

With the default 1 KiB chunks, the verification tree is a [~6% overhead](https://docs.iroh.computer/protocols/blobs) on the blob size; iroh stores chunk hashes beside the unchanged file. Chunk size can change without changing the root hash, so the overhead/granularity trade-off can be tuned later. Verified streaming is described in Section 6.4 of the [BLAKE3 paper](https://github.com/BLAKE3-team/BLAKE3-specs).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 50% (direct QUIC) | ½(path selection) · ½(peer-only DNS) · ½(hosted relays) | picks the lowest-latency direct path or nearest relay per connection and resolves peers in one DNS query, but has no content lookup and relayed traffic runs on hosted relays |
| D2 Adaptive privacy | ◐ 32% (direct, IPs exposed) | 0 · ½(point-to-point fetch) · ½(experimental Tor/Nym) | direct paths expose IPs and relays see who pairs with whom; requests go encrypted to one chosen peer, and Tor/Nym transports are experimental opt-ins |
| D3 Apps & light clients | **✅ 85% (docs + gossip)** | 1 · ½(while a replica's online) · 1 | signed multi-writer docs with gossip live updates support general apps, and range fetches plus per-key download filters keep devices light, but data is reachable only while some replica is online |
| D4 Verification | ◐ 52% (BLAKE3 Bao) | 1 · ½(writer timestamps) · 0 | BLAKE3 verified streaming checks every chunk and byte range; docs entries are signed but ordered by writer-claimed timestamps with no kept history; no sandbox or verifiable compute |
| D5 Coordination pressure | ◐ 45% (toolkit, no incentives) | 0 · 1 · ½(shared key space) · ½(TCP tunnels) | no reciprocity or payment for relaying or storage; small groups run over mDNS with no global consensus, any v1 endpoint can dial any other, and dumbpipe wraps TCP |
| D6 Anti-capture | ◐ 35% (self-hostable defaults) | ½(n0 default infra) · 0 · 0 · 1 | defaults lean on n0's relays and DNS server though both are open source and replaceable; no Sybil or governance layer; key identity, content-addressed data and MIT/Apache code make exit cheap |
