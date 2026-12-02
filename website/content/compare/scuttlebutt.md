---
title: "Secure Scuttlebutt vs Dither"
projectSlug: "scuttlebutt"
projectName: "Secure Scuttlebutt"
kind: "offline-first social gossip"
status: "shipped; ecosystem winding down"
weight: 20
---

## What it is

Secure Scuttlebutt (SSB) is a peer-to-peer social network with no servers, started by Dominic Tarr in 2014 ([SSB turned 10 "on May 11th" 2024](https://www.manyver.se/blog/2024-07-03/)). Each identity is an Ed25519 keypair that owns one append-only feed. Every message carries the previous message's hash and a sequence number, and is signed by the author ([protocol guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#message-format)). Peers replicate the feeds of people they follow, plus friends-of-friends. The default `ssb-friends` setting replicates 2 hops ([Kermarrec, Lavoie & Tschudin 2020, §4](https://dicg2020.github.io/papers/kermarrec.pdf)), and Patchwork replicated 3 hops while showing 2 ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#follow-graph)). So everything you read is already on your own disk, and reading never needs the network ([Tarr et al. 2019, "Resilience"](http://conferences.sigcomm.org/acm-icn/2019/proceedings/icn19-19.pdf)).

The pieces:

- **Secret Handshake + Box Stream.** A 4-message authenticated key exchange, followed by an encrypted, framed stream ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#handshake), [box stream](https://ssbc.github.io/scuttlebutt-protocol-guide/#box-stream)). The [Secret Handshake paper (Tarr 2015)](https://dominictarr.github.io/secret-handshake-paper/shs.pdf) treats the server's public key as an access capability: "All long term keys are kept secret from any unauthenticated actors." A shared network key separates whole networks from each other.
- **Discovery.** Peers broadcast UDP packets on the local network once a second ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#local-network)). Over the internet, discovery uses invite codes to **pubs** (always-online peers that follow you back so "everyone is now within 2 hops of each other": [guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#pubs)) or **rooms**. Rooms are relays that tunnel a doubly encrypted connection between two members and "do not store any user data" ([Rooms 2.0 spec](https://ssbc.github.io/rooms2/#tunneled-connection), [announcement](https://www.manyver.se/blog/announcing-ssb-rooms/)).
- **Epidemic Broadcast Trees (EBT).** Replication "loosely based on plumtree": peers swap per-feed sequence numbers (vector clocks), skip feeds that haven't changed since last time, and ask only one peer to actively send each feed ([EBT README](https://github.com/ssbc/epidemic-broadcast-trees#epidemic-broadcast-trees)).
- **Blobs** (images, files) are addressed by sha256 hash. "Want" requests spread up to 2 hops ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#want-and-have)).
- **Private messages.** Encrypted messages go into the public feed. Each one hides its recipients and how many there are, with a maximum of 7 ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#private-messages)). The later "envelope" private groups allow 16 slots ([private-group spec](https://github.com/ssbc/private-group-spec#recipient-restrictions)).

Clients included Patchwork (desktop, [retired 2021](https://github.com/ssbc/patchwork#warning-patchwork-v3181-was-the-last-release-warning)), Manyverse (mobile and desktop), Planetary (iOS, whose company [pivoted to Nostr in 2023](https://relay.nos.social/blog/pivoting-from-ssb-to-nostr)), and Oasis. A run of redesigns then tried to fix the format: metafeeds and Bendy Butt for partial replication, Buttwoo as a binary format, and finally PPPPP, which was renamed **PZP** ([launch post](https://www.manyver.se/blog/2024-07-03/)).

### Maintenance state (checked 2026-12-01)

- **Protocol proposals.** The SSB Improvement Proposals list ends at SIP 11 (July 2023) ([ssbc/sips](https://github.com/ssbc/sips)). The metafeeds spec repo was archived on March 9, 2023, and its text moved into SIP 2 ([repo](https://github.com/ssbc/ssb-meta-feeds-spec)).
- **Reference server.** `ssb-server` has no archive banner, but its README still installs Node 10 and calls its own API docs "out of date" ([repo](https://github.com/ssbc/ssb-server)).
- **Manyverse.** The release GitHub marks "Latest" is 0.2310.9-beta (Oct 2023). The newest tag is the pre-release 0.2407.28-beta (Aug 2024) ([releases](https://github.com/staltz/manyverse/releases)). The Manyverse Open Collective has posted nothing since the July 2024 PZP launch ([updates](https://opencollective.com/manyverse/updates)).
- **PZP.** On the first page of the [Codeberg `pzp` org](https://codeberg.org/pzp), every repo's last-updated time falls within the same minute on 2024-12-03, which looks like a bulk change rather than ongoing development, and nothing is newer. Whether anyone still develops it is `?`.

### How the format evolved

1. **Classic feeds (2014–).** Canonical JSON, signed with Ed25519, one feed per key, all message types mixed in one feed ([guide](https://ssbc.github.io/scuttlebutt-protocol-guide/#structure)). Replication used `createHistoryStream`, then EBT.
2. **Metafeeds + Bendy Butt (2021–2023).** A tree of subfeeds per identity, with app feeds sharded 16 ways "to allow for efficient partial replication" ([spec](https://github.com/ssbc/ssb-meta-feeds-spec#v1)). Multi-device support was explicitly out of scope: "A metafeed is tied to a single identity and thus should only be used on a single device." Index feeds were "only a claim, never a proof that some messages were not left out" ([spec](https://github.com/ssbc/ssb-meta-feeds-spec#claims-or-indexes)).
3. **Buttwoo.** A binary (BIPF) format that signs the content's hash, with subfeeds. It reports about half the validation time and roughly 20% less network traffic ([spec](https://github.com/ssbc/ssb-buttwoo-spec#performance)).
4. **PPPPP (2023) → PZP (2024).** Feeds became "tangles" (DAGs). Message types got separate feeds under one keypair, content became deletable, and old messages are pruned "at a rate that is proportional [to] fetching new messages" to "keep storage usage stable" ([May 2023](https://www.manyver.se/blog/2023-05-05/)). It also added per-device keys in an Account tangle and a 100 MB default cap ([PZP launch](https://www.manyver.se/blog/2024-07-03/)). It is not wire-compatible with SSB. Moving Manyverse to it would "probably lose backwards compatibility with the current SSB main network", which its new lead does not "think … is very likely to happen" (same post).

### Scoring notes

- **D1.** (a) is 0 because there is no topology-aware routing or placement. Data sits wherever followers happen to be, and EBT's 3-second timeout only switches source peers. (b) gets ½ because reads hit a local replica with zero network round trips, but there is no lookup at all outside your hop range. (c) gets ½ because followers re-serve feeds, so "the load on the original publisher is limited" ([Kermarrec §4.3](https://dicg2020.github.io/papers/kermarrec.pdf)), but every device's storage and sync cost grows with its neighborhood.
- **D3.** (a) gets ½ rather than 1. Apps can define any message type on live-replicated logs (Patchwork, git-ssb, private groups), but shared state is only visible within follow hops. (c) gets ½ because phones store their hop neighborhood rather than the whole network, but that store only grows and partial replication never shipped.
- **D4.** (b) is 1. Authorship and order within each feed are checked by signatures and hash chains, and threads link back causally ("tangles", [SIP 9](https://github.com/ssbc/sips)). Ordering across feeds uses claimed timestamps, the same as AT Protocol, which also scores 1.
- **D5.** (c) gets ½. Separate LAN or friend clusters join the main network gradually and reversibly through follow and block edges. But the joining is social rather than driven by any resource surplus, and networks that use a different network key can never join.
- **D6.** (a) is 1. No pub or room is required (LAN onboarding needs no server at all), and anyone can run one. (b) gets ½ for follow-gated replication with transitive blocks, with no defense against eclipse attacks. (c) gets ½ because each user blocks for themselves, with no mod-king but also no way for a group to set shared rules. (d) is 1 because your key and log are on your own device and any client can read them.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (follow-graph gossip) | 0 · ½(local replica) · ½(hop-bounded growth) | no topology-aware routing; reads hit a local replica of followed feeds, and followers re-serve data, but every device's store grows with its hop neighborhood |
| D2 Adaptive privacy | ✗ 18% (pseudonymous) | ½(boxed DM recipients) · 0 · 0 | Secret Handshake hides keys from eavesdroppers and boxed DMs hide recipients, but direct IPs, public follows, and replication requests expose the social graph with no dial |
| D3 Apps & light clients | ◐ 65% (per-author logs) | ½(follow-scoped) · 1 · ½(hop-bounded) | any app can define message types on live-replicated logs held by followers while owners sleep, but visibility is scoped to follow hops and phones keep their whole neighborhood forever |
| D4 Verification | ◐ 70% (signed hash chains) | 1 · 1 · 0 | sha256 blobs and signed, hash-chained per-author feeds verify locally; index feeds are claims, and nothing sandboxes or proves delegated work |
| D5 Coordination pressure | ◐ 38% (LAN-first, no economy) | 0 · 1 · ½(follow-edge merge) · 0 | works on a LAN or a private network key with no global state, and clusters join gradually through follows, but hosting is volunteer pubs and there are no platform bridges |
| D6 Anti-capture | ◐ 75% (subjective follows) | 1 · ½(follow-gated) · ½(subjective blocks) · 1 | no required pub or room and keys and logs stay on the device; follow-gated replication filters Sybils but not eclipse attacks; blocks are per-user with no collective governance |
