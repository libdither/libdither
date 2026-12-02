# Scores

Single source of truth for every protocol score in `research/awesome-protocols/` and on `/compare/`. Run `python scripts/awesome-protocols.py --write` after editing any clause, weight, how-tag, or rationale to propagate changes to every write-up, `AWESOME-PROTOCOLS.md`, `research/comparisons.md`, and `website/`.

Clause values: `1` (met), `½(route)` (halfway / partial — must name the specific half-credit condition taken), `0` (not met), `?` (unsettled, scored 0), `—` (does not apply, omitted from weighted mean).

## D1 Speed & scale

(a) latency/bandwidth-aware routing & placement · (b) low-round-trip lookup · (c) capacity scales with users

Weights: 35 · 35 · 30

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | latency coords | latency-coordinate routing + directional trail search + every peer contributes capacity |
| Dither (today) | ½(sim only) | 0 | 0 | 18 | simulated | coordinate routing runs in simulation only; no live lookup or network |
| BitTorrent | 0 | 0 | 1 | 30 | swarm bandwidth | iterative DHT lookups take seconds across distant peers, but swarm download capacity scales with peers |
| Tor | 0 | ½(dir cache) | 0 | 18 | random relays | topology-oblivious 3-hop circuits over a few thousand volunteer relays; clients cache relay descriptors locally |
| I2P | 0 | ½(floodfill) | ½(transit default) | 32 | random tunnels | tunnel hops mostly ignore latency; every router contributes transit by default, though light devices struggle |
| Freenet | ½(isotonic model) | ½(10-hop tail cap) | ½(440-peer alpha) | 50 | learned routing | hash-ring locations are geographically random, partially recovered by per-neighbor isotonic models; tail hops hit the 10-hop cap at ~440 peers |
| Quiet | 0 | ½(member log) | 0 | 18 | via Tor | routes exclusively over Tor onion services; peer list comes from the synced community log with no DHT |
| AT Protocol | 1 | 1 | 0 | 70 | hosted servers | clearnet HTTPS and hosted AppView indexers make reads fast, but more users add server bill rather than peer capacity |

## D2 Adaptive privacy

(a) hides who talks to whom · (b) hides what you fetch or look up · (c) tunable dial per app or trust boundary

Weights: 35 · 35 · 30

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | ½(coord leak) | 1 | 82 | DAR + dial | onion/garlic routing with per-app and trust-boundary dial; latency coordinates leak coarse geography |
| Dither (today) | ½(Noise + sim) | 0 | 0 | 18 | Noise + sim | Noise-encrypted TCP links and simulated routing; no live onion routing |
| BitTorrent | 0 | 0 | 0 | 0 | IPs public | peer IPs are visible to swarms and trackers; DHT queries broadcast what hash you want |
| Tor | 1 | ½(exits see clearnet) | 0 | 52 | 3 hops, fixed | strong 3-hop onion circuits hide endpoints; onion services hide lookups while clearnet exits see destinations; fixed circuit length |
| I2P | 1 | 1 | ½(hop knob) | 85 | garlic routing | internal garlic-routed tunnels hide endpoints and lookups; apps can tune tunnel hop counts (without latency/trust targeting) |
| Freenet | 0 | 0 | 0 | 0 | removed | anonymity was deliberately removed from core; ring locations leak IP /24 prefixes |
| Quiet | 1 | 1 | 0 | 70 | Tor onions | members connect only over Tor onion services with no dial; global passive observer still sees member activity |
| AT Protocol | 0 | 0 | 0 | 0 | public by default | clearnet HTTPS over hosted PDSes; public firehose by default and Spaces explicitly offers access control, not E2EE |

## D3 Apps & light clients

(a) general mutable apps with live updates · (b) async offline reachability · (c) light devices hold only their share

Weights: 40 · 30 · 30

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | ½(fan-out open) | 1 | 1 | 80 | RHL + market | general app platform with signed mutable hash links and offline stranger storage; live update fan-out not yet specified |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | 0 | ½(while seeded) | 1 | 45 | static blobs | static immutable files only; stays up only while seeders stay online; peers store only swarms they choose |
| Tor | ½(TCP transport) | 0 | — | 29 | transport only | general TCP transport for any app with no built-in state, pub-sub, or storage layer |
| I2P | ½(internal silo) | 0 | — | 29 | transport silo | transport overlay mostly used by I2P-internal apps, with no storage layer |
| Freenet | 1 | 1 | 1 | 100 | WASM contracts | WebAssembly CRDT contracts with leased subscription trees for live general-purpose apps; replicated for offline users and light clients |
| Quiet | ½(chat silo) | 0 | 0 | 20 | chat only | OrbitDB CRDT log for team chat only; requires continuous chain of online members and full community replica on every device |
| AT Protocol | 1 | 1 | 1 | 100 | Lexicons + PDS | typed Lexicon schemas, global firehose, and custom AppViews for many apps; always-on PDS hosts serve offline users and thin clients |

## D4 Verification

(a) static content checks itself · (b) mutable state & history verify locally · (c) untrusted code & delegated work are verifiable

Weights: 35 · 35 · 30

| Project | a | b | c | % | How | Why |
|---|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | 1 | 1 | 100 | DAG + Disp | immutable hash DAG, signed mutable links + gossip receipts, and Disp predicate/sampled/bisection verification ladder |
| Dither (today) | 0 | 0 | 0 | 0 | designed | design docs only in libdither (Disp language prototype is separate) |
| BitTorrent | 1 | 0 | 0 | 35 | piece hashes | piece hashes verify every downloaded chunk against the infohash; no mutable state or verifiable compute |
| Tor | 0 | 0 | 0 | 0 | transport only | encrypted transport only; does not verify application data, state, or compute |
| I2P | 0 | 0 | 0 | 0 | transport only | encrypted transport only; does not verify application data, state, or compute |
| Freenet | ½(code not state) | ½(valid predicate) | ½(WASM sandbox) | 50 | WASM sandbox | contract keys commit to code+params rather than state (stale-but-valid state possible; merge laws unverified); contracts run in WASM sandbox |
| Quiet | 1 | ½(trusts timestamps) | 0 | 52 | OrbitDB log | content-addressed IPFS/OrbitDB entries; message order trusts senders' timestamps and threat model notes spoofing risk |
| AT Protocol | 1 | 1 | ½(Lexicon schemas) | 85 | signed MST repos | signed Merkle Search Tree repos verify cryptographically; Lexicons validate record shapes, though AppView indexing and feeds are unverified |

## D5 Coordination pressure

(a) in-protocol mutual resource pressure · (b) local-first mutualism · (c) gradual, reversible merging · (d) bridging / transition ramp

Weights: 35 · 25 · 25 · 15

| Project | a | b | c | d | % | How | Why |
|---|:-:|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | ½(clearing open) | 1 | 1 | 1 | 82 | local market + merge | local-first zones, trade-driven cross-holdings, and adversarial bridging; clearing layer and pool-valuation bootstrap remain open |
| Dither (today) | 0 | 0 | 0 | 0 | 0 | designed | design docs only in libdither (dither-chat bridge client is separate) |
| BitTorrent | ½(per-swarm barter) | 1 | 0 | 0 | 42 | per-swarm barter | tit-for-tat works inside one active swarm and swarms run locally without global consensus; no cross-swarm accounting or bridging |
| Tor | 0 | 0 | 0 | 1 | 15 | volunteers, wraps TCP | purely unpaid volunteer relays and one global directory consensus; transparently wraps existing TCP/clearnet apps |
| I2P | ½(transit default) | 0 | 0 | ½(outproxies) | 25 | routes by default | every router carries transit by default (unfriendly to light devices); single global floodfill netDb; marginal clearnet outproxies |
| Freenet | 0 | ½(no global chain) | 0 | 0 | 12 | goodwill ring | relies on donated surplus capacity; avoids global consensus, but joins one global ring with no local-cluster merging or bridging |
| Quiet | 0 | 1 | 0 | 0 | 25 | sealed local group | no resource incentives; works locally and adversarially to outsiders, but communities are sealed 30–100 person silos that cannot merge outward |
| AT Protocol | 0 | 0 | ½(unbundled roles) | ½(open web) | 20 | outside funding | outside funding pays for PDSes, Relays, and AppViews; relies on global firehose; unbundled roles and open HTTP/Lexicons allow bridges |

## D6 Anti-capture

(a) no structural chokepoint · (b) Sybil & concentration resistance · (c) collective moderation & governance · (d) cheap exit & survivable forks

Weights: 30 · 30 · 20 · 20

| Project | a | b | c | d | % | How | Why |
|---|:-:|:-:|:-:|:-:|--:|---|---|
| Dither (in theory) | 1 | ½(estimator open) | 1 | 1 | 85 | n_eff + cheap exit | no chokepoints, collective governance, and survivable forks; correlation-decomposition estimator (n_eff) remains an open problem |
| Dither (today) | 0 | 0 | 0 | 0 | 0 | designed | design docs only |
| BitTorrent | ½(DHT bootstrap) | 0 | 0 | 1 | 35 | open infohashes | Mainline DHT needs no central tracker once bootstrapped; no Sybil or governance layer; open infohashes give zero lock-in |
| Tor | 0 | ½(dir auth vetting) | 0 | 0 | 15 | dir. authorities | small central set of directory authorities own relay consensus and manually vet bad exits; no community governance or forkable exit |
| I2P | ½(reseed servers) | ½(peer profiling) | 0 | ½(open routers) | 40 | reseed + profiling | P2P floodfill netDb after reseed bootstrap; local peer profiling mitigates bad routers under Sybil pressure; no moderation/governance |
| Freenet | ½(join gateways) | ½(IP /24 hash) | 0 | ½(open contracts) | 40 | IP prefix + open code | P2P after gateway join; IP /24 prefix hashing raises grinding cost while reputation contracts are deferred; open contracts clone without reputation |
| Quiet | ½(owner CA) | 0 | 0 | 0 | 15 | owner is mod-king | almost no servers (GitHub updates + Apple push), but community owner acts as central CA and single mod-king; no exit with community certs |
| AT Protocol | 0 | 0 | ½(labelers) | 1 | 30 | credible exit + labelers | relies on hosted PDSes and central did:plc directory (or DNS); no protocol Sybil accounting; third-party labelers and portable DID/repo exit |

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
