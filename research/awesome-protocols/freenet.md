# Freenet

- **Kind:** decentralized app platform
- **Status:** live alpha, ~440 peers
- **Anchor:** `freenet`

## What it is

Freenet is the oldest project in this comparison (started 1999 by Ian Clarke) and, relevantly, the one whose current incarnation is closest in ambition to Dither. There are two generations to keep distinct:

- **Classic Freenet** (2000–present, renamed [**Hyphanet**](https://www.hyphanet.org/) in 2023): an anonymous, censorship-resistant *static storage* network. Immutable content addressed by hash (CHK/SSK/USK), a datastore per node that evicts unpopular content (LRU), small-world routing, and an optional "darknet" mode connecting only to friends. Its practical record: extremely slow (fetches taking seconds to minutes), content silently dropping out of the network, no support for interactive or mutable applications, a heavy Java client, documented attacks on its location-swapping and opennet, and — despite millions of downloads over 25 years — a live network that never grew past the low thousands of concurrent nodes by most estimates, with a public reputation dominated by illicit content.
- **The new Freenet** (redesigned from scratch in Rust from 2019, live network since late 2025): a platform for *real-time decentralized applications* — "the original was a decentralized hard drive; the new one is a decentralized computer." This is the generation worth comparing against. The summary below is from its [architectural whitepaper](https://github.com/freenet/paper-1) and [reference implementation](https://github.com/freenet/freenet-core).

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 50% (learned routing) | ½(isotonic model) · ½(10-hop tail cap) · ½(440-peer alpha) | hash-ring locations are geographically random, partially recovered by per-neighbor isotonic models; tail hops hit the 10-hop cap at ~440 peers |
| D2 Adaptive privacy | ✗ 0% (removed) | 0 · 0 · 0 | anonymity was deliberately removed from core; ring locations leak IP /24 prefixes |
| D3 Apps & light clients | **✅ 100% (WASM contracts)** | 1 · 1 · 1 | WebAssembly CRDT contracts with leased subscription trees for live general-purpose apps; replicated for offline users and light clients |
| D4 Verification | ◐ 50% (WASM sandbox) | ½(code not state) · ½(valid predicate) · ½(WASM sandbox) | contract keys commit to code+params rather than state (stale-but-valid state possible; merge laws unverified); contracts run in WASM sandbox |
| D5 Coordination pressure | ✗ 12% (goodwill ring) | 0 · ½(no global chain) · 0 · 0 | relies on donated surplus capacity; avoids global consensus, but joins one global ring with no local-cluster merging or bridging |
| D6 Anti-capture | ◐ 40% (IP prefix + open code) | ½(join gateways) · ½(IP /24 hash) · 0 · ½(open contracts) | P2P after gateway join; IP /24 prefix hashing raises grinding cost while reputation contracts are deferred; open contracts clone without reputation |
<!-- END:SCORECARD -->

## Where it breaks

- **No anonymity, by design.** Unlike classic Freenet (and unlike Dither), anonymity was deliberately removed from the core and deferred to future application-layer services that do not exist yet. Today, peer locations leak your IP prefix and traffic is only hop-by-hop encrypted.
- **No incentive layer.** Peers are expected to donate "surplus resources" out of goodwill. The whitepaper itself lists the missing incentive/abuse layer as the open problem that "determines whether the network grows past a small community."
- **Weak Sybil resistance.** Locations are hashes of IP /24 prefixes — a mitigation that raises, not eliminates, the cost of grinding chosen ring locations. Defenses (reputation contracts like "Ghost Keys") are deferred to the application layer, which itself routes through the same vulnerable ring — a bootstrap circularity the whitepaper concedes.
- **State is not content-verifiable.** A contract key commits to code and params, not to state. Readers must trust replicas' `valid` predicates, and nothing stops a peer from serving *stale-but-valid* state. Correctness of the merge function is entirely the contract author's burden — if it isn't truly associative/commutative/idempotent, replicas silently diverge, and the platform "detects this as a downstream symptom."
- **Unproven at scale.** Deployed evidence is a single 24-hour snapshot at ~440 concurrent peers, where p95/p99 GET path lengths were already at the 10-hop cap (truncating the tail, so the real tail is unmeasured). Congestion control is unsolved (the production default is a fixed-rate token bucket; LEDBAT/BBR variants are experimental). The live network is alpha-quality: mandatory telemetry, forced auto-updates, and an issue tracker full of propagation-stall and replica-divergence bugs.
- **Community baggage.** The 2023 rewrite was pushed through over the objection of the existing maintainers, who took the old network (and its anonymity mission) to Hyphanet. The new project kept the famous name but dropped the purpose the name stood for — alienating part of its own base while inheriting the old network's reputation.

## What Dither does instead

- **Anonymity is first-class, not a future service.** DAR onion-routes connections by default and exposes anonymity as a per-application dial alongside latency, bandwidth, and cost ([routing](../dither/02-routing.md), [measuring anonymity](../dither/measuring-anonymity.md)). Freenet's answer to anonymity is currently "build it yourself on top."
- **Data stays verifiable.** Dither's substrate is an immutable hash-linked DAG — any fetched object checks against its hash — with mutability layered on top via [Reverse Hash Lookup](../dither/reverse-hash-lookup.md) links rather than by trusting unverifiable mutable state held by strangers.
- **Latency-coordinate routing instead of a hash ring.** Freenet's ring locations are cryptographic (geographically random) and recover performance through a learned per-neighbor cost model; Dither's routing coordinates *are* measured latency, so the overlay reflects physical topology directly. Dither accepts the coarse-location leak this implies because it makes efficient onion routing cheap; Freenet avoids the leak but pays with geography-oblivious routes and a more complex adaptive layer.
- **The economy is designed in, not deferred.** Freenet runs on altruism and lists incentives, Sybil resistance, and abuse-resistance as open problems. Dither's [stack](../stack/overview.md) is built around exactly these layers from the start: markets for storage/bandwidth/compute, pool-equity money with demurrage, correlation-aware (n_eff) Sybil accounting, and governance mechanisms. The bet is that a network without an economy never grows one; Freenet's trajectory will test the opposite bet.
- **Verification has a budget ladder.** Where Freenet offers per-contract validity predicates, Dither's [agent layer](../stack/01-agent.md) treats verification as a certainty-per-cost dial: predicate checks in [Disp](https://disp-lang.net), sampled k-replication, and Truebit-style bisection of execution traces, chosen per stake of the claim.

## What Dither should borrow

- **Application-defined summary/delta sync** is a clean generalization of anti-entropy: each application supplies its own summary and delta types, so reconciliation cost tracks application semantics. Something like it would fit naturally over DTS/RHL data structures.
- **Learned adaptive routing** (per-neighbor isotonic-regression models of latency/failure/throughput) is a concrete, deployed mechanism for the "world model" DAR wants, and simpler than full RL.
- **Leased subscription trees** are a working solution for real-time update fan-out that Dither Chat will need some equivalent of.
- **Deterministic whole-network simulation** (Freenet uses a Turmoil-based harness where an entire network replays bit-for-bit from a seed) is the right way to test DBR/DTS before deployment.
- **Honesty as documentation practice**: the whitepaper's explicit deployed/implemented/experimental/open status table is worth imitating.

## Status honesty

Freenet is ahead of Dither in the only currency that ultimately counts: it has a running network, a working real-time chat app (River), and published measurements. Dither has, so far, a deeper design — especially on incentives, Sybil resistance, verification, and anonymity, which are precisely the areas where Freenet's own whitepaper admits it has no solution yet. Whether those layers can be retrofitted onto a running network (Freenet's path) or must be designed in from the start (Dither's path) is an open empirical question, and Freenet is the experiment most worth watching.

## Notes & full write-up

### How the new Freenet works

- **Contracts** are WebAssembly modules, content-addressed by `H(H(code)‖params)`, that define an application's *shared public state* plus its merge semantics. State must form an idempotent commutative monoid (a join-semilattice — i.e., a state-based CRDT whose lattice is supplied by the application instead of chosen from a fixed catalogue), with a `valid` predicate and a contract-defined `summarize`/`getDelta`/`applyDelta` synchronization protocol so replicas exchange only differences.
- **Delegates** are WASM modules that run only on the user's own device, holding private state (keys, secrets) behind a core-enforced message boundary. UIs are ordinary web frontends delivered as contract state, talking to the local node over a WebSocket.
- **Routing** happens on a one-dimensional small-world ring: peer locations derive from hashing the peer's IP *prefix*, contract locations from the contract key. Peers actively shape their neighbor sets toward Kleinberg's 1/d link distribution ("gap-targeted" connection requests, Kleinberg-scored acceptance), and forward by a per-neighbor learned performance model (isotonic regression over observed latency/failure/throughput) rather than by ring distance alone.
- **Subscriptions** form leased trees (8-minute leases, renewed every 2 minutes) rooted near a contract's location; updates merge and fan out along the tree, which is what makes real-time group chat possible without per-message lookups.
- Transport is UDP with X25519 + AEAD and NAT hole-punching; public-IP gateways are needed only for a peer's initial join.

### Where Dither agrees with Freenet's diagnosis

The new Freenet's motivating critique of existing P2P systems is nearly identical to Dither's, which is itself useful evidence:

- **DHTs are too slow** for interactive use (Dither: see [Directional Trail Search](../dither/directional-trail-search.md) on IPFS; Freenet: replaces DHT routing tables with its small-world ring and subscription trees).
- **Global consensus is the wrong tool** for most applications (Dither: "No blockchain. Just gossip, signatures, and causality" in [Coupling](../stack/02-coupling.md); Freenet: per-contract eventual consistency instead of global linearizability).
- **Immutable content-addressing alone is a poor fit** for chat, feeds, and collaborative apps; mutable shared state must be a first-class primitive.
- **Centralized platforms and federation are landlords**; the goal is applications with no servers at all.
