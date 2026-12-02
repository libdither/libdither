---
title: "AT Protocol vs Dither"
projectSlug: "atproto"
projectName: "AT Protocol"
kind: "unbundled social servers"
status: "tens of millions of accounts"
weight: 6
---

## What it is

The [Authenticated Transfer Protocol (atproto)](https://atproto.com/specs/atp) — the protocol behind Bluesky ([design paper](https://arxiv.org/abs/2402.03239)) — takes a different fork at the top of the [descent](/docs/stack/overview.html#the-descent): instead of going peer-to-peer, it keeps servers and tries to neutralize the landlord problem by unbundling a social platform into independently replaceable roles.

Each account's public records live in a signed, content-addressed [Merkle Search Tree repository](https://atproto.com/specs/repository#mst-structure) hosted on a [Personal Data Server (PDS)](https://atproto.com/guides/overview#achieving-scale), anchored to a persistent [Decentralized Identifier (`did:plc` or `did:web`)](https://atproto.com/specs/did#blessed-did-methods) and a DNS-based handle. [Relays](https://atproto.com/specs/sync#repository-event-stream) aggregate updates from PDS hosts into a single network-wide event stream ("firehose"), [App Views](https://atproto.com/guides/overview#achieving-scale) index that stream for feeds and search, [Lexicons](https://atproto.com/specs/lexicon#overview-of-types) define shared record and API schemas across apps, and third-party [Labelers](https://atproto.com/specs/label#schema-and-data-model) supply composable moderation ("speech vs. reach" in [moderation](https://atproto.com/guides/moderation#about-moderation)). The bet is "credible exit": if your host, indexer, or moderator turns hostile, you take your identity and signed repository elsewhere.

### Where AT Protocol agrees with Dither

Content-addressed, self-authenticating user data (signed MST/CAR repositories vs. Dither's immutable hash-linked DAG plus [Reverse Hash Lookup](/docs/dither/reverse-hash-lookup.html)), no global blockchain ([FAQ](https://atproto.com/guides/faq#is-the-at-protocol-a-blockchain); Dither's [2 · Coupling](/docs/stack/02-coupling.html)), typed interoperable schemas across apps ([Lexicon](https://atproto.com/specs/lexicon#overview-of-types) vs. [Disp](https://disp-lang.net)), and cheap exit as the real check on institutional power (atproto's credible exit vs. Dither's shallow migration wall in [7 · Evolution](/docs/stack/07-evolution.html#forks-are-typed-mergers-are-gradual-exit-is-geometry)).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ◐ 67% (hosted servers) | 1 · 1 · 0 | clearnet HTTPS and centralized/hosted AppViews make reads fast, but more users add server cost rather than peer capacity |
| D2 Privacy | ✗ 0% (public by default) | 0 · 0 · 0 | clearnet HTTPS over hosted PDSes; public firehose by default and Spaces explicitly offers access control, not E2EE |
| D3 Persistence | ✅ 83% (PDS hosts) | 1 · ½ · 1 | always-on PDS servers serve offline users and light clients, though rare repos vanish if a host shuts down unmirrored |
| D4 Incentives | ✗ 0% (outside funding) | — · 0 · 0 | nothing in the protocol pays for PDS hosting, Relays, AppViews, or moderation labelers |
| D5 Sybil & moderation | ◐ 50% (labelers) | 0 · 1 · ½ | no protocol-level Sybil accounting, but composable third-party labelers separate speech from reach; exit is portable though did:plc is central |
| D6 No center | ◐ 33% (did:plc) | 0 · 0 · 1 | signed Merkle Search Tree repositories verify cryptographically, but accounts rely on hosted PDSes and the central PLC directory (or DNS) |
| D7 Apps | **✅ 100% (lexicons)** | 1 · 1 · 1 | typed Lexicon schemas, global firehose relays, and custom AppViews powering many independent social/web apps |
