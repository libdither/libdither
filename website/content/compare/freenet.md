---
title: "Freenet vs Dither"
projectSlug: "freenet"
projectName: "Freenet"
kind: "decentralized app platform"
status: "live alpha, ~440 peers"
weight: 18
---

## What it is

Freenet is the oldest project in this comparison (started 1999 by Ian Clarke) and, relevantly, the one whose current incarnation is closest in ambition to Dither. There are two generations to keep distinct:

- **Classic Freenet** (2000–present, renamed [**Hyphanet**](https://www.hyphanet.org/) in 2023): an anonymous, censorship-resistant *static storage* network. Immutable content addressed by hash (CHK/SSK/USK), a datastore per node that evicts unpopular content (LRU), small-world routing, and an optional "darknet" mode connecting only to friends. Its practical record: extremely slow (fetches taking seconds to minutes), content silently dropping out of the network, no support for interactive or mutable applications, a heavy Java client, documented attacks on its location-swapping and opennet, and — despite millions of downloads over 25 years — a live network that never grew past the low thousands of concurrent nodes by most estimates, with a public reputation dominated by illicit content.
- **The new Freenet** (redesigned from scratch in Rust from 2019, live network since late 2025): a platform for *real-time decentralized applications* — "the original was a decentralized hard drive; the new one is a decentralized computer." This is the generation worth comparing against. The summary below is from its [architectural whitepaper](https://github.com/freenet/paper-1) and [reference implementation](https://github.com/freenet/freenet-core).

### How the new Freenet works

- **Contracts** are WebAssembly modules, content-addressed by `H(H(code)‖params)`, that define an application's *shared public state* plus its merge semantics. State must form an idempotent commutative monoid (a join-semilattice — i.e., a state-based CRDT whose lattice is supplied by the application instead of chosen from a fixed catalogue), with a `valid` predicate and a contract-defined `summarize`/`getDelta`/`applyDelta` synchronization protocol so replicas exchange only differences.
- **Delegates** are WASM modules that run only on the user's own device, holding private state (keys, secrets) behind a core-enforced message boundary. UIs are ordinary web frontends delivered as contract state, talking to the local node over a WebSocket.
- **Routing** happens on a one-dimensional small-world ring: peer locations derive from hashing the peer's IP *prefix*, contract locations from the contract key. Peers actively shape their neighbor sets toward Kleinberg's 1/d link distribution ("gap-targeted" connection requests, Kleinberg-scored acceptance), and forward by a per-neighbor learned performance model (isotonic regression over observed latency/failure/throughput) rather than by ring distance alone.
- **Subscriptions** form leased trees (8-minute leases, renewed every 2 minutes) rooted near a contract's location; updates merge and fan out along the tree, which is what makes real-time group chat possible without per-message lookups.
- Transport is UDP with X25519 + AEAD and NAT hole-punching; public-IP gateways are needed only for a peer's initial join.

### Where Dither agrees with Freenet's diagnosis

The new Freenet's motivating critique of existing P2P systems is nearly identical to Dither's, which is itself useful evidence:

- **DHTs are too slow** for interactive use (Dither: see [Directional Trail Search](/docs/dither/directional-trail-search.html) on IPFS; Freenet: replaces DHT routing tables with its small-world ring and subscription trees).
- **Global consensus is the wrong tool** for most applications (Dither: "No blockchain. Just gossip, signatures, and causality" in [Coupling](/docs/stack/02-coupling.html); Freenet: per-contract eventual consistency instead of global linearizability).
- **Immutable content-addressing alone is a poor fit** for chat, feeds, and collaborative apps; mutable shared state must be a first-class primitive.
- **Centralized platforms and federation are landlords**; the goal is applications with no servers at all.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 50% (learned routing) | ½(isotonic model) · ½(10-hop tail cap) · ½(440-peer alpha) | hash-ring locations are geographically random, partially recovered by per-neighbor isotonic models; tail hops hit the 10-hop cap at ~440 peers |
| D2 Adaptive privacy | ✗ 0% (removed) | 0 · 0 · 0 | anonymity was deliberately removed from core; ring locations leak IP /24 prefixes |
| D3 Apps & light clients | **✅ 100% (WASM contracts)** | 1 · 1 · 1 | WebAssembly CRDT contracts with leased subscription trees for live general-purpose apps; replicated for offline users and light clients |
| D4 Verification | ◐ 50% (WASM sandbox) | ½(code not state) · ½(valid predicate) · ½(WASM sandbox) | contract keys commit to code+params rather than state (stale-but-valid state possible; merge laws unverified); contracts run in WASM sandbox |
| D5 Coordination pressure | ✗ 12% (goodwill ring) | 0 · ½(no global chain) · 0 · 0 | relies on donated surplus capacity; avoids global consensus, but joins one global ring with no local-cluster merging or bridging |
| D6 Anti-capture | ◐ 40% (IP prefix + open code) | ½(join gateways) · ½(IP /24 hash) · 0 · ½(open contracts) | P2P after gateway join; IP /24 prefix hashing raises grinding cost while reputation contracts are deferred; open contracts clone without reputation |
