---
title: "SimpleX vs Dither"
projectSlug: "simplex"
projectName: "SimpleX"
kind: "identifier-free relay messaging"
status: "~480k monthly users"
weight: 28
---

## What it is

[SimpleX](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/overview-tjr.md#what-is-simplex) is a messaging network whose users have no identifiers at all: no phone number, no username, and not even a long-lived random public key ([README](https://github.com/simplex-chat/simplex-chat/blob/stable/README.md)). The unit of the network is a **simplex queue**: a one-way mailbox on a relay server ("SMP router"), created by the recipient, with a random recipient ID, a different random sender ID, and fresh keys used for that queue alone ([SMP spec](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/simplex-messaging.md#smp-model)). A conversation is two queues, usually on different routers, set up by passing a link or QR code out of band. Each contact gets its own queues, so two contacts can't tell they are talking to the same person, and a router only ever sees queues, not people ([security properties](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/overview-tjr.md#security)).

The stack has three layers ([channels whitepaper](https://github.com/simplex-chat/simplex-chat/blob/stable/docs/protocol/channels-overview.md#channels-as-transport-layer)):

1. **SMP** (SimpleX Messaging Protocol, v23): stateless one-way delivery in fixed 16,384-byte padded blocks ([block structure](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/simplex-messaging.md#smp-transmission-and-transport-block-structure)). Since SMP v8, **private message routing** sends each message through a router the sender picked, which forwards it to the router the recipient picked: a 2-hop onion where neither side's router sees the other side's IP ([proxying](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/simplex-messaging.md#proxying-sender-commands)). It has been on by default since v6.0 ([v6.0 post](https://simplex.chat/blog/20240814-simplex-chat-vision-funding-v6-private-routing-new-user-experience.html)). Routers buffer messages "from seconds to days" for whoever is offline ([network model](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/overview-tjr.md#network-model)).
2. **Agents** ([agent protocol](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/agent-protocol.md#communication-between-smp-agents)): pairwise duplex connections with a post-quantum double ratchet, sequential message IDs plus the previous message's hash, and [queue rotation](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/agent-protocol.md#rotating-messaging-queue) to move to another router. Files go over **XFTP**, which splits a padded, encrypted file into 64 KB–4 MB chunks across file routers and hands recipients a "file description" with chunk locations, keys and hashes ([XFTP](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/xftp.md#xftp-qualities-and-features)).
3. **Channels** (beta since v6.5, April 2026): one-to-many publishing through **chat relays**, which are ordinary SimpleX clients that forward and cache content. Relays see the posts but not who reads them, and the channel's identity is the hash of a root key held by its owners, not by any relay ([whitepaper](https://github.com/simplex-chat/simplex-chat/blob/stable/docs/protocol/channels-overview.md#identity-and-ownership)).

Routers are AGPL-3.0 Haskell ([simplexmq](https://github.com/simplex-chat/simplexmq/blob/stable/README.md)), anyone can self-host one, and there is no list of all routers. The apps ship preset routers run by SimpleX Chat and, since v6.2, by [Flux](https://simplex.chat/blog/20241210-simplex-network-v6-2-servers-by-flux-business-chats.html). Tor is opt-in through a SOCKS proxy such as Orbot, and the preset routers also have `.onion` addresses ([v5.8 post](https://simplex.chat/blog/20240604-simplex-chat-v5.8-private-message-routing-chat-themes.html)).

### Where SimpleX agrees with Dither

No global consensus or registry for messaging (names are an opt-in add-on), all application logic on endpoints, servers as interchangeable commodity primitives (the commercial RFC wants data to move between operators "continuously and automatically"), and post-quantum end-to-end encryption by default ([v5.6 post](https://simplex.chat/blog/20240314-simplex-chat-v5-6-quantum-resistance-signal-double-ratchet-algorithm.html)).

### Scoring notes

- **D1 (b) = 1:** no lookup step at all. A queue link carries the router address, so delivery is a fixed 2 hops. The spec targets 100 ms–1 s of added latency ([objectives](https://github.com/simplex-chat/simplexmq/blob/stable/protocol/overview-tjr.md#simplex-objectives)).
- **D2 (a) = 1:** comparable to Tor's 3 hops in strength. It has fewer hops, but there are no persistent user IDs for contacts or routers to link. Collusion between the proxy and the destination router, and global passive correlation, are conceded in the threat model.
- **D4 (b) = ½:** pairwise connections verify order and integrity through hash chains. Group and channel content is unsigned by default for deniability; v7.1 adds opt-in signing of every channel message ([v7.1](https://github.com/simplex-chat/simplex-chat/releases/tag/v7.1.0)), and transcript-integrity Merkle roots are future work.
- **Trail of Bits 2026:** an implementation assessment was scheduled for June 2026 ([SECURITY.md](https://github.com/simplex-chat/simplex-chat/blob/stable/docs/SECURITY.md)), and the August post says it is "to be published". Findings are unknown (†).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 35% (fixed 2 hops) | 0 · 1 · 0 | links carry the router address so delivery is a fixed 2 hops with no lookup, but routes ignore topology and more users add operator server bills |
| D2 Adaptive privacy | ◐ 68% (no user IDs) | 1 · ½(receive side direct) · ½(global toggles) | per-contact one-way queues with no user identifiers plus default 2-hop private routing; receiving and file routers see the fetcher's IP unless Tor, and privacy knobs are app-wide toggles |
| D3 Apps & light clients | ◐ 50% (chat + channels) | ½(messaging layer) · ½(expiring buffers) · ½(full own history) | chat, P2P groups and relay-fanned channels rather than general apps; routers buffer messages up to 21 days and files 2 days, and devices keep all history themselves |
| D4 Verification | ◐ 52% (pairwise hash chains) | 1 · ½(pairwise only) · 0 | XFTP chunks verify against hashes in the file description; pairwise queues hash-chain messages but group and channel content is unsigned by default |
| D5 Coordination pressure | ◐ 45% (VC + donations) | 0 · 1 · ½(open router mesh) · ½(bot bridges) | routers are funded by VC, donations and equity crowdfunding with Community Credits still a draft; no global registry, and any self-hosted router joins the network at once |
| D6 Anti-capture | ◐ 60% (swap routers freely) | 1 · 0 · ½(multi-owner groups) · 1 | no directory or router list and users switch routers at will; no Sybil accounting, preset operators carry most traffic, and group owners moderate alone |
