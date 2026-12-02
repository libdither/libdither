---
title: "IPFS vs Dither"
projectSlug: "ipfs"
projectName: "IPFS"
kind: "content-addressed storage network"
status: "deployed, maintainer funding ended"
weight: 11
---

## What it is

The [InterPlanetary File System](https://specs.ipfs.tech/architecture/principles/#addressing) is a set of protocols for addressing data by its hash instead of by where it lives. Its own principles define it broadly: "any system that exposes interactions with resources based on CIDs is an IPFS implementation," and an implementation ["MUST verify that the CIDs it resolves match the resources they address"](https://specs.ipfs.tech/architecture/principles/#ipfs-implementation-requirements). It grew out of Protocol Labs, and its networking layer was split out as [libp2p](https://github.com/libp2p/specs), which many other P2P projects now use.

The public network (sometimes called "Amino" or "IPFS Mainnet") stacks these pieces:

- **CIDs and IPLD.** A [CID](https://github.com/multiformats/cid#what-is-it) is a "self-describing content-addressed identifier": a multihash plus a codec tag, so the same address scheme covers raw blocks, UnixFS files, and linked IPLD data structures (DAGs).
- **Amino DHT.** A [Kademlia DHT](https://specs.ipfs.tech/routing/kad-dht/) with [`k = 20`](https://specs.ipfs.tech/routing/kad-dht/#bucket-size) and up to [`α = 10`](https://specs.ipfs.tech/routing/kad-dht/#concurrency) parallel requests. It maps a CID's multihash to *provider records* (who has it). Records live [48 hours](https://specs.ipfs.tech/routing/kad-dht/#provide-validity) and must be [republished every 22 hours](https://specs.ipfs.tech/routing/kad-dht/#provider-record-republish-interval). Only publicly reachable nodes act as [DHT servers](https://specs.ipfs.tech/routing/kad-dht/#client-and-server-mode); NATed nodes are clients.
- **Bitswap.** The [block exchange protocol](https://specs.ipfs.tech/bitswap-protocol/#introduction): a node sends want-lists to peers it is connected to and doubles as "bare-bones content routing" for those peers ([v1.2.0](https://specs.ipfs.tech/bitswap-protocol/#bitswap-1-2-0)). Kubo asks connected peers first and only falls back to other routing after [`ProviderSearchDelay`, default 1s](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/config.md#L1813-L1819).
- **IPNS.** Mutable names: a [signed record](https://specs.ipfs.tech/ipns/ipns-record/#signature-bytes) pointing a public key to a CID, with a [sequence number](https://specs.ipfs.tech/ipns/ipns-record/#sequence-uint64), an [expiry](https://specs.ipfs.tech/ipns/ipns-record/#validity-bytes), and a [cache TTL hint](https://specs.ipfs.tech/ipns/ipns-record/#ttl-uint64). Records go into the DHT (read with a [quorum of 16 of 20](https://specs.ipfs.tech/routing/kad-dht/#quorum)) or, opt-in, over [pubsub](https://specs.ipfs.tech/ipns/ipns-pubsub-router/).
- **GossipSub.** libp2p's mesh pubsub, hardened in [v1.1 with peer scoring](https://github.com/libp2p/specs/blob/6c9c2dcc2b441cd30e787e9a479efa5f2458b8b7/pubsub/gossipsub/gossipsub-v1.1.md#peer-scoring). In Kubo it is [off by default and marked experimental](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/config.md#L2824-L2832).
- **Delegated routing.** An [HTTP API](https://specs.ipfs.tech/routing/http-routing-v1/#get-routing-v1-providers-cid) for asking a server "who has this CID?" instead of walking the DHT. [Someguy](https://github.com/ipfs/someguy) implements it; the [network indexer `cid.contact` (IPNI)](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/config.md#L668-L687) answers it at scale. Kubo's [default `Routing.Type = auto`](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/config.md#L3022-L3030) queries the DHT *and* these HTTP routers.
- **Implementations and gateways.** [Kubo](https://github.com/ipfs/kubo) (Go reference node), [Helia](https://github.com/ipfs/helia) (JS, browsers), [`@helia/verified-fetch`](https://github.com/ipfs/helia-verified-fetch), and HTTP gateways (`ipfs.io`, `dweb.link`, and [trustless gateways](https://specs.ipfs.tech/http-gateways/trustless-gateway/) that return only verifiable blocks or CAR files).

Incentives for storage are deliberately *not* part of IPFS: they live in [Filecoin](https://spec.filecoin.io/), a separate blockchain, and in paid pinning services.

### Measured numbers (with vantage points)

| Metric | Value | Source |
|---|---|---|
| DHT lookup median, all regions | ~0.27–0.31 s (weeks 40–45, 2026); APAC ~0.99 s | [ProbeLab week 46](https://discuss.ipfs.tech/t/probelab-s-notable-ipfs-performance-results-week-46-2026/20513), from AWS DHT servers |
| DHT publish median (ProbeLab probes) | ~24–25 s since mid-October 2026; Kubo end-to-end median ~1.6 s | same |
| Publish before optimistic provide | ~20 s median, tails >2 min | [ProbeLab blog](https://probelab.io/blog/optimistic-provide/) |
| IPNI (`cid.contact`) lookup median | ~5 ms cached, ~0.24 s uncached | [ProbeLab week 46](https://discuss.ipfs.tech/t/probelab-s-notable-ipfs-performance-results-week-46-2026/20513) |
| DHT servers in cloud | ~80%; top 3 providers 51.9% | [IMC'23](https://arxiv.org/abs/2309.16203) |
| Network reach | >2,700 ASes, 152 countries | [SIGCOMM'22](https://arxiv.org/abs/2208.05877) |
| Hole-punching success | ~70% ± 7.1% | [Trautwein et al.](https://arxiv.org/abs/2510.27500) |

The lookup figures are "time to first provider record" for successful operations only, measured by servers in data centers. A home client behind NAT, or one whose routing table is still cold, will do worse; no published series measures that case directly (?).

### Mandatory half-credit routes

- **D1(b) `½(sub-second walk)`:** still an iterative global DHT walk, but `α = 10` parallelism and IPNI make it sub-second from good vantage points.
- **D1(c) `½(cloud-heavy supply)`:** any node holding a block can serve it, but measured supply sits mostly in clouds and pinning services.
- **D3(a) `½(IPNS + pubsub)`:** mutable pointers and opt-in pubsub exist; a general live-app layer does not.
- **D3(b) `½(while pinned)`:** data survives its owner going offline only if someone else pins it.
- **D4(b) `½(IPNS freshness)`:** signatures and sequence numbers verify authorship and order of what you got, not that it is the latest.
- **D4(c) `½(trustless gateway)`:** delegated *retrieval* is verifiable block by block; delegated *routing* answers and any compute are not.
- **D5(c) `½(global CIDs)`:** DHT swarms that share a protocol ID ["will merge if they meet"](https://specs.ipfs.tech/routing/kad-dht/#creating-a-custom-dht-swarm) and CIDs carry data across, but merging is all-or-nothing, not gradual.
- **D6(a) `½(bootstrap + autoconf)`:** the DHT needs no authority once joined, but defaults fetch bootstrap peers, delegated routers, and DNS resolvers from one [autoconf URL](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/config.md#L601-L627).
- **D6(b) `½(IP diversity filter)`:** per-IP-group caps raise Sybil cost, but chosen-CID censorship and cloud concentration remain.
- **D6(c) `½(opt-in denylists)`:** each operator can load [IPIP-383](https://specs.ipfs.tech/ipips/ipip-0383/) denylists (none [ship by default](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/content-blocking.md#L20-L22)), so there is no mod-king, but also no collective moderation; denylists also [do not stop a DHT server from routing to blocked content](https://github.com/ipfs/kubo/blob/8d5e17c3c12149831a3936ea711a51f54f3afead/docs/content-blocking.md#L51-L66).

### Where IPFS agrees with Dither

Hash-addressed immutable data as the base layer, mutability as signed pointers on top (IPNS vs. [RHL](/docs/dither/reverse-hash-lookup.html)), no global blockchain in the core protocol, and "verify, don't trust" as the rule for anything fetched from strangers. The disagreement is about everything around that core: how to find data (DHT vs. trails), who pays to keep it (nobody/Filecoin vs. an internal market), and whether a fetch should reveal who asked (yes vs. no).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (Kademlia + IPNI) | 0 · ½(sub-second walk) · ½(cloud-heavy supply) | XOR-distance Kademlia ignores topology and its α=10 walks are sub-second only from well-connected cloud vantage points, while ~80% of DHT servers and most content providers sit in clouds |
| D2 Adaptive privacy | ✗ 0% (IPs public) | 0 · 0 · 0 | direct libp2p connections expose IPs, Bitswap wants and DHT keys reveal what you fetch, and double-hashed reader privacy never shipped |
| D3 Apps & light clients | ◐ 65% (files + pointers) | ½(IPNS + pubsub) · ½(while pinned) · 1 | content-addressed files with slow signed IPNS pointers and opt-in pubsub rather than a live app layer; data survives only while someone pins it, and light clients fetch only what they need |
| D4 Verification | ◐ 68% (CIDs + signed IPNS) | 1 · ½(IPNS freshness) · ½(trustless gateway) | CIDs verify every block and IPNS signatures verify author and sequence but not freshness; trustless gateways make delegated retrieval checkable while delegated routing answers are not |
| D5 Coordination pressure | ◐ 52% (altruism + gateways) | 0 · 1 · ½(global CIDs) · 1 | Bitswap has no enforced incentive and Filecoin is a separate chain; private swarms and LAN DHTs work locally, same-ID DHTs merge whole, and HTTP gateways bridge the web |
| D6 Anti-capture | ◐ 60% (open CIDs + DHT) | ½(bootstrap + autoconf) · ½(IP diversity filter) · ½(opt-in denylists) · 1 | DHT needs no authority once joined but defaults lean on one autoconf URL and hosted routers; IP caps blunt cheap Sybils while servers concentrate in clouds; per-node denylists only; CIDs and keys make exit free |
