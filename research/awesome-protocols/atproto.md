# AT Protocol

- **Kind:** unbundled social servers
- **Status:** tens of millions of accounts
- **Anchor:** `at-protocol`

## What it is

The [Authenticated Transfer Protocol (atproto)](https://atproto.com/specs/atp) — the protocol behind Bluesky ([design paper](https://arxiv.org/abs/2402.03239)) — takes a different fork at the top of the [descent](../stack/overview.md#the-descent): instead of going peer-to-peer, it keeps servers and tries to neutralize the landlord problem by unbundling a social platform into independently replaceable roles.

Each account's public records live in a signed, content-addressed [Merkle Search Tree repository](https://atproto.com/specs/repository#mst-structure) hosted on a [Personal Data Server (PDS)](https://atproto.com/guides/overview#achieving-scale), anchored to a persistent [Decentralized Identifier (`did:plc` or `did:web`)](https://atproto.com/specs/did#blessed-did-methods) and a DNS-based handle. [Relays](https://atproto.com/specs/sync#repository-event-stream) aggregate updates from PDS hosts into a single network-wide event stream ("firehose"), [App Views](https://atproto.com/guides/overview#achieving-scale) index that stream for feeds and search, [Lexicons](https://atproto.com/specs/lexicon#overview-of-types) define shared record and API schemas across apps, and third-party [Labelers](https://atproto.com/specs/label#schema-and-data-model) supply composable moderation ("speech vs. reach" in [moderation](https://atproto.com/guides/moderation#about-moderation)). The bet is "credible exit": if your host, indexer, or moderator turns hostile, you take your identity and signed repository elsewhere.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 70% (hosted servers) | 1 · 1 · 0 | clearnet HTTPS and hosted AppView indexers make reads fast, but more users add server bill rather than peer capacity |
| D2 Adaptive privacy | ✗ 0% (public by default) | 0 · 0 · 0 | clearnet HTTPS over hosted PDSes; public firehose by default and Spaces explicitly offers access control, not E2EE |
| D3 Apps & light clients | **✅ 100% (Lexicons + PDS)** | 1 · 1 · 1 | typed Lexicon schemas, global firehose, and custom AppViews for many apps; always-on PDS hosts serve offline users and thin clients |
| D4 Verification | ✅ 85% (signed MST repos) | 1 · 1 · ½(Lexicon schemas) | signed Merkle Search Tree repos verify cryptographically; Lexicons validate record shapes, though AppView indexing and feeds are unverified |
| D5 Coordination pressure | ✗ 20% (outside funding) | 0 · 0 · ½(unbundled roles) · ½(open web) | outside funding pays for PDSes, Relays, and AppViews; relies on global firehose; unbundled roles and open HTTP/Lexicons allow bridges |
| D6 Anti-capture | ◐ 30% (credible exit + labelers) | 0 · 0 · ½(labelers) · 1 | relies on hosted PDSes and central did:plc directory (or DNS); no protocol Sybil accounting; third-party labelers and portable DID/repo exit |
<!-- END:SCORECARD -->

## Where it breaks

- **Still servers and landlords, just unbundled.** Ordinary users do not run a PDS, Relay, or App View; they rely on hosted providers (overwhelmingly Bluesky Social PBC today). Portability lets you *leave* a bad PDS — if you control a rotation key and have another host to move to — but by default your PDS holds your repository signing key, proxies your requests, and sees your traffic and metadata.
- **No anonymity, and public-by-default data.** Core atproto is explicitly a public broadcast system over plain HTTPS/WebSockets, with no onion routing or traffic-analysis protection. Even its permissioned-data extension ([Atproto Spaces](https://github.com/bluesky-social/proposals/blob/main/0016-permissioned-data/README.md#introduction)) specifies "access control, not confidentiality": it is not end-to-end encrypted, and both PDSes and authorized app services read the plaintext so server-side indexing and moderation keep working.
- **A central identity root (`did:plc`).** Most accounts rely on [`did:plc`](https://web.plc.directory/spec/v0.1/did-plc), where a single central directory validates and orders key-rotation and migration operations into a transparent log. Third-party read replicas and the move toward an independent governance organization soften operator capture, but a single logical directory remains a structural chokepoint and legal target; the alternative, [`did:web`](https://atproto.com/specs/did#did-web-in-at-protocol), inherits DNS/ICANN control and cannot migrate if you lose the domain.
- **No economic layer in the protocol.** Nothing in atproto pays for PDS storage, Relay bandwidth, App View indexing, or moderation labeling. Protocol work (such as Sync v1.1's inductive validation) has made Relays cheap to run, yet full-network App Views and large free PDS fleets still rely on outside funding — leaving the long-run incentive to subsidize infrastructure exposed to familiar platform drift.
- **Moderation and Sybil defense live outside the protocol.** Creating accounts and handles has no protocol-level Sybil accounting, so spam, botnets, and coordinated manipulation are fought downstream by server rate limits, operator bans, and external labeling pipelines ([Osprey/Ozone](https://atproto.com/guides/moderation#algorithmic-moderation)) rather than by the network's own rules.

## What Dither does instead

- **Replace the landlord role instead of only making landlords swappable.** Dither pushes storage, routing, and indexing into a peer-to-peer market paid directly by participants ([3 · The Market](../stack/03-market.md)) with verifiable work ([1 · The Agent](../stack/01-agent.md)), rather than depending on out-of-band funded PDS and App View operators.
- **Anonymity at the routing layer.** [Dither Anonymous Routing](../dither/02-routing.md) aims to hide who talks to whom and expose anonymity as a per-application dial, instead of routing clearnet HTTP through a PDS that observes every call.
- **No central identity directory or DNS root.** Dither aims for cryptographic and characteristic-based identification ([Identity](../dither/identity.md)) paired with correlation-aware Sybil weighting (`n_eff` in [5 · The Immune System](../stack/05-immune.md)) rather than a central PLC directory or ICANN domains.
- **Economics and governance inside the protocol.** Where atproto delegates moderation to subscribed labelers and leaves funding and governance out of band, Dither tries to build payment, Sybil-resistant collective judgment, and forkable treasuries directly into the [stack](../stack/overview.md).

## What Dither should borrow

- **Separating raw data ownership from indexing and views.** Keeping signed user data separate from replaceable indexers, feeds, and labelers delivers global search and fast social UX without locking users into one client or ranking algorithm — a clean pattern for how Dither's paid compute/indexing layer can sit over raw data trails.
- **Low-friction schema interoperability.** Lexicon's lightweight, namespace-scoped schemas got independent apps reading and writing shared records quickly; it sets a practical usability bar for [Disp](https://disp-lang.net).
- **Usability-first onboarding with an escape hatch.** Hiding keys and plumbing behind defaults that feel like a normal web app while preserving exportable data and portable identity is why atproto reached mainstream scale where pure P2P systems have struggled.

## Status honesty

AT Protocol runs at real consumer scale today — tens of millions of accounts on Bluesky plus independent PDSes, relays, labelers, and third-party apps — proving that unbundled servers can feel indistinguishable from a centralized social app. Dither is making a harder bet that is still mostly on paper: that unbundled servers still drift back toward surveillance, gatekeeping, and subsidy-driven centralization unless routing anonymity, Sybil accounting, and an internal resource market are built into the protocol itself.

## Notes & full write-up

### Where AT Protocol agrees with Dither

Content-addressed, self-authenticating user data (signed MST/CAR repositories vs. Dither's immutable hash-linked DAG plus [Reverse Hash Lookup](../dither/reverse-hash-lookup.md)), no global blockchain ([FAQ](https://atproto.com/guides/faq#is-the-at-protocol-a-blockchain); Dither's [2 · Coupling](../stack/02-coupling.md)), typed interoperable schemas across apps ([Lexicon](https://atproto.com/specs/lexicon#overview-of-types) vs. [Disp](https://disp-lang.net)), and cheap exit as the real check on institutional power (atproto's credible exit vs. Dither's shallow migration wall in [7 · Evolution](../stack/07-evolution.md#forks-are-typed-mergers-are-gradual-exit-is-geometry)).
