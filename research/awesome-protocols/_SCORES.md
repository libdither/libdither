# Scores

Single source of truth for every protocol score in `research/awesome-protocols/` and on `/compare/` (draft pass, 2026-12-01). Run `python scripts/awesome-protocols.py --write` after editing any clause, how-tag, or rationale to propagate changes to every write-up, `AWESOME-PROTOCOLS.md`, `research/comparisons.md`, and `website/`.

Clause values: `1` (met), `½` (halfway / partial), `0` (not met), `?` (unsettled, scored 0), `—` (does not apply, omitted from mean).

## D1 Speed

(a) routes follow measured latency and bandwidth · (b) lookups take few round trips · (c) capacity grows with users

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | latency coords | latency-coordinate routing + directional trail search + every peer contributes capacity |
| Dither (today) | ½ | 0 | 0 | 17 | simulated | coordinate routing runs in simulation only; no live lookup or network |
| BitTorrent | 0 | 0 | 1 | 33 | swarm bandwidth | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| Tor | 0 | ½ | 0 | 17 | random relays | topology-oblivious 3-hop circuits over a few thousand volunteer relays |
| I2P | 0 | ½ | ½ | 33 | random tunnels | tunnel hops mostly ignore latency, though every router contributes transit by default |
| Freenet | ½ | ½ | ½ | 50 | learned routing | hash-ring locations are geographically random, partially recovered by per-neighbor isotonic models; tail hops hit the 10-hop cap at ~440 peers |
| Quiet | 0 | ½ | 0 | 17 | via Tor | routes exclusively over Tor onion services; peer list comes from the synced community log |
| AT Protocol | 1 | 1 | 0 | 67 | hosted servers | clearnet HTTPS and centralized/hosted AppViews make reads fast, but more users add server cost rather than peer capacity |

## D2 Privacy

(a) hides who talks to whom · (b) hides what you fetch or look up · (c) anonymity is a per-app dial

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | ½ | 1 | 83 | DAR + dial | onion/garlic routing with per-app dial; latency coordinates leak coarse geography |
| Dither (today) | ½ | 0 | 0 | 17 | simulated | Noise-encrypted links and simulated routing; no live onion routing |
| BitTorrent | 0 | 0 | 0 | 0 | IPs public | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| Tor | 1 | ½ | 0 | 50 | 3 hops, fixed | strong 3-hop onion routing hides endpoints, but fixed circuit length with no per-app dial |
| I2P | 1 | 1 | ½ | 83 | garlic routing | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency targeting) |
| Freenet | 0 | 0 | 0 | 0 | removed | anonymity was deliberately removed from core; ring locations leak IP /24 prefixes |
| Quiet | 1 | 1 | 0 | 67 | Tor onions | members connect only over Tor onion services with no dial; global passive observer still sees member activity |
| AT Protocol | 0 | 0 | 0 | 0 | public by default | clearnet HTTPS over hosted PDSes; public firehose by default and Spaces explicitly offers access control, not E2EE |

## D3 Persistence

(a) reachable while the owner is offline · (b) rare data survives · (c) light devices hold only their share

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | ½ | 1 | 83 | storage market | paid stranger storage for offline owners; rare unpaid data still lacks a guarantee on trail search |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | ½ | 0 | 1 | 50 | while seeded | stays online only while seeders remain up; rare files with few seeders die |
| Tor | 0 | 0 | — | 0 | no storage | transport layer only; no persistence model |
| I2P | 0 | 0 | — | 0 | no storage | transport layer only; no persistence model |
| Freenet | 1 | ½ | 1 | 83 | replicated contracts | contract state is replicated across peer network while peers stay up; altruism-only caching risks eviction of rare state |
| Quiet | 0 | 0 | 0 | 0 | overlapping online | requires a continuous chain of online members and full community replication on every device |
| AT Protocol | 1 | ½ | 1 | 83 | PDS hosts | always-on PDS servers serve offline users and light clients, though rare repos vanish if a host shuts down unmirrored |

## D4 Incentives

(a) routing work is counted · (b) storage and bandwidth are paid · (c) a light device can pay in another resource

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | market | cross-network contribution accounting and resource market for routing, storage, and compute |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | 0 | ½ | 0 | 17 | tit-for-tat | tit-for-tat choking incentivizes bandwidth only within one active download swarm |
| Tor | 0 | 0 | 0 | 0 | volunteers | purely unpaid volunteer relays |
| I2P | ½ | 0 | 0 | 17 | routes by default | every router carries transit traffic by default, but light devices cannot trade another resource for bandwidth |
| Freenet | 0 | 0 | 0 | 0 | goodwill | relies on donated surplus capacity; whitepaper flags missing incentive layer as an open problem |
| Quiet | 0 | 0 | 0 | 0 | none | no strangers host data, so no payment layer exists |
| AT Protocol | — | 0 | 0 | 0 | outside funding | nothing in the protocol pays for PDS hosting, Relays, AppViews, or moderation labelers |

## D5 Sybil & moderation

(a) Sybil accounting in the protocol · (b) moderation without one owner · (c) governance and forks

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | n_eff | correlation-based independence weighting (n_eff), collective judgment, and survivable forks |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | 0 | 0 | 0 | 0 | none | no identity, Sybil, or moderation layer |
| Tor | ½ | 0 | 0 | 17 | dir. authorities | directory authorities manually vet relays and block bad exits |
| I2P | ½ | 0 | 0 | 17 | peer profiling | local peer profiling mitigates bad routers, but small enumerable netDb faces Sybil pressure |
| Freenet | ½ | 0 | 0 | 17 | IP prefixes | locations hash IP /24 prefixes to raise grinding cost; reputation contracts deferred to app layer |
| Quiet | ½ | 0 | 0 | 17 | owner is CA | community owner signs member certs; owner is single mod-king and member removal is incomplete |
| AT Protocol | 0 | 1 | ½ | 50 | labelers | no protocol-level Sybil accounting, but composable third-party labelers separate speech from reach; exit is portable though did:plc is central |

## D6 No center

(a) no central directory or identity root · (b) no hosted servers needed · (c) data verifies against its hash

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | hash DAG | no directory authorities or hosted servers; immutable hash-linked DAG verified locally |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | ½ | 1 | 1 | 83 | infohash | Mainline DHT needs no central tracker once bootstrapped; piece hashes verify every downloaded chunk |
| Tor | 0 | ½ | — | 25 | dir. authorities | small fixed set of centrally operated directory authorities enumerate the relay consensus |
| I2P | ½ | 1 | — | 75 | reseed servers | peer-to-peer floodfill netDb needs no central servers after initial reseed bootstrap |
| Freenet | ½ | 1 | ½ | 67 | state unverified | peer-to-peer after gateway join, but contract keys commit to code/params rather than state (stale-but-valid state possible) |
| Quiet | 0 | 1 | ½ | 50 | owner CA | almost no servers (GitHub updates + Apple push), but community owner acts as central CA; message order trusts timestamps |
| AT Protocol | 0 | 0 | 1 | 33 | did:plc | signed Merkle Search Tree repositories verify cryptographically, but accounts rely on hosted PDSes and the central PLC directory (or DNS) |

## D7 Apps

(a) shared mutable state · (b) live updates fan out · (c) any app, not one silo

Weights: 1 · 1 · 1

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | ½ | 1 | 83 | RHL links | general app platform with signed mutable hash links; live subscription fan-out still to be designed |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | 0 | 0 | 0 | 0 | files only | distributes static immutable file blobs only |
| Tor | 0 | 0 | 1 | 33 | a transport | general TCP transport for any app, with no built-in state or pub-sub layer |
| I2P | 0 | 0 | ½ | 17 | silo | transport overlay mostly used by I2P-specific internal apps |
| Freenet | 1 | 1 | 1 | 100 | WASM contracts | WebAssembly CRDT contracts with leased subscription trees for real-time general-purpose apps |
| Quiet | 1 | ½ | 0 | 50 | chat only | OrbitDB CRDT log for team chat; live delivery requires online peers; single-app silo |
| AT Protocol | 1 | 1 | 1 | 100 | lexicons | typed Lexicon schemas, global firehose relays, and custom AppViews powering many independent social/web apps |

## Approach (unscored)

Architectural choices tracked for context, not graded as good/bad.

| Project | Transport | Identity | State / Consistency | Economics | Verifiable code |
|---|---|---|---|---|---|
| Dither (design) | Latency-coordinate onion/garlic (HORNET-style) | Cryptographic + `n_eff` independence weight | Immutable hash DAG + Reverse Hash Lookup | Internal resource market + demurrage pool shares | Disp (hash-addressed verifiable language) |
| BitTorrent | Direct TCP/uTP + Kademlia DHT | None (IP:port) | Immutable piece-hashed blobs | Per-swarm tit-for-tat choking | None |
| Tor | 3-hop volunteer onion circuits over TCP | Directory authorities + onion service keys | Stateless transport | Volunteer relays | None |
| I2P | Garlic-routed peer tunnels over UDP/TCP | Cryptographic destinations + floodfill netDb | Stateless transport | Every peer routes by default | None |
| Freenet | UDP (X25519 + AEAD) on 1D small-world ring | IP /24 prefix hash + local WASM delegates | App-defined join-semilattice WASM contracts + leased subscription trees | Altruism / surplus capacity | Sandboxed WASM contracts (`valid` predicate) |
| Quiet | Tor onion services (members-only mesh) | Owner-signed X.509 certificates | Full-replica OrbitDB CRDT log | None (members host own replica) | None |
| AT Protocol | Clearnet HTTPS + WebSocket firehose | `did:plc` (central transparent log) or `did:web` (DNS) | Signed per-user MST/CAR repos + AppView indexers + Lexicons | Out-of-band (hosting/VC/donations) | Declarative Lexicon schemas |
