---
title: "ActivityPub vs Dither"
projectSlug: "activitypub"
projectName: "ActivityPub"
kind: "federated social servers"
status: "W3C standard, ~1M monthly users"
weight: 35
---

## What it is

[ActivityPub](https://www.w3.org/TR/activitypub/) is the protocol behind the "fediverse": Mastodon, Lemmy, PeerTube, Pixelfed, and the federated side of Meta's Threads. It became a W3C Recommendation on 23 January 2018. It defines "a client to server API for creating, updating and deleting content" and "a federated server to server API for delivering notifications and content". Its data model is [ActivityStreams 2.0](https://www.w3.org/TR/activitystreams-core/), a shared vocabulary of activities (`Create`, `Follow`, `Like`, `Announce`, `Move`, ...) and objects (`Note`, `Video`, `Image`, `Event`, ...) from the [Activity Vocabulary](https://www.w3.org/TR/activitystreams-vocabulary/).

How it works in practice:

- **Actors with an inbox and an outbox.** Every account is an actor document at an HTTPS URL on its home server. To talk to someone, "You can POST to someone's inbox to send them a message" ([§2 Overview](https://www.w3.org/TR/activitypub/#Overview)). When you post, your server POSTs a copy to the inbox of each recipient's server ([§7.1 Delivery](https://www.w3.org/TR/activitypub/#delivery)). An optional [`sharedInbox`](https://www.w3.org/TR/activitypub/#shared-inbox-delivery) sends one copy per server instead of one per follower. Delivery is push: each server gets a copy of whatever was addressed to its users.
- **Identity is a domain name.** Handles like `@alice@example.social` resolve through [WebFinger](https://docs.joinmastodon.org/spec/webfinger/#intro): a GET to `/.well-known/webfinger` on the domain returns the actor URL. So identity is "this account on this server", and the server's domain is part of the name.
- **Authentication is outside the spec.** The spec admits that "at the time of standardization, there are no strongly agreed upon mechanisms for authentication" ([§B.1](https://www.w3.org/TR/activitypub/#authorization)). In practice servers sign each POST with [HTTP Signatures](https://docs.joinmastodon.org/spec/security/#http-signatures). Mastodon still requires the old `draft-cavage` version and is moving to RFC 9421. The signing keys belong to the actor, but the server creates and holds them.
- **Trust the origin.** A receiving server is told to do "something at least as robust as checking that the object appears as received at its origin", and the spec adds that "No particular mechanism for verification is authoritatively specified by this document" ([§3](https://www.w3.org/TR/activitypub/#obj), [§B.2](https://www.w3.org/TR/activitypub/#security-verification)).
- **Moderation is per server.** "Moderation in Mastodon is always applied locally, i.e. as seen from the particular server" ([Mastodon moderation docs](https://docs.joinmastodon.org/admin/moderation/#individual-moderation)). Admins can limit or suspend whole remote servers with [domain blocks](https://docs.joinmastodon.org/admin/moderation/#server-wide-moderation). This is "defederation".
- **Many apps, one vocabulary.** Microblogs, video (PeerTube), photos (Pixelfed), and forums all speak the same activities. Forum-style apps follow the finalized [FEP-1b12 Group federation](https://codeberg.org/fediverse/fep/src/branch/main/fep/1b12/fep-1b12.md) (a FEP is a Fediverse Enhancement Proposal), "based on existing group implementations in Lemmy, Friendica, Hubzilla, Lotide and Peertube". So a Mastodon user can follow a Lemmy community or a PeerTube channel.

### Scoring notes

- **D1:** Each hop is a direct HTTPS POST between servers, and looking up a known `user@domain` costs a WebFinger round trip. But there is no global index, so finding content outside what your server already federates with is partial (½). Capacity grows only as volunteers stand up more servers (½), not as users join.
- **D2:** No relay or onion layer. Both admins can read private mentions, and visibility levels (public, unlisted, followers, mentioned-only) are access control, not anonymity. Scored 0, matching AT Protocol (Bluesky's protocol).
- **D3:** Covers many app types (microblog, video, photos, forums, events) with live push to followers' servers, but threads arrive in pieces, hence ½. Always-on servers keep data for offline users, and phones are thin clients.
- **D4:** No content hashes (0). Authorship checks against server-held HTTP Signature keys and origin fetches (½). No verifiable compute (0).
- **D5:** No resource incentives (0). One server works as a self-governed community with no global registry beyond DNS (1). Federation is pairwise and gradual, but unfederating destroys follows permanently (½). It is the bridge target other platforms adopt (Threads) or bridge to (Bridgy Fed) (1).
- **D6:** No single central directory, but every user has a domain-holding landlord (½). No Sybil resistance, and users concentrate heavily (0). Many small mod-kings rather than one (½). Exit moves followers only (½).

### Versus AT Protocol

AT Protocol (Bluesky's protocol) keeps the server but makes the user's repository signed and portable: a [DID](https://atproto.com/specs/did) (a decentralized identifier) plus a signed Merkle repo means you can leave a host without its help. ActivityPub keeps the server *as* the identity and the store. That is why it loses to AT Protocol on verification (D4) and cheap exit (D6d). It wins on local autonomy (D5b): any server works alone, with no global firehose or central `did:plc` directory. It also wins slightly on chokepoints (D6a), because its landlords are many and small rather than one big directory.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (server-to-server HTTPS) | 1 · ½(known handles) · ½(volunteer instances) | direct HTTPS POSTs and one-hop WebFinger lookups are fast for known handles, but there is no global index and capacity grows only as volunteers add servers |
| D2 Adaptive privacy | ✗ 0% (admins read all) | 0 · 0 · 0 | plain server-to-server HTTPS shows both servers who talks to whom, and private mentions are readable by both admins since visibility levels are access control, not encryption |
| D3 Apps & light clients | ✅ 80% (shared vocabulary) | ½(partial threads) · 1 · 1 | ActivityStreams carries microblogs, video, photos and forums with live push to followers' servers, but replies reach only servers that already follow the poster, so threads arrive in pieces |
| D4 Verification | ✗ 18% (trust the origin) | 0 · ½(origin-server sigs) · 0 | objects are named by HTTPS URLs with no content hashes, authorship checks against server-held HTTP Signature keys, and FEP-8b32 integrity proofs are still a draft that Mastodon only starts verifying in unreleased 4.7 |
| D5 Coordination pressure | ◐ 52% (federating servers) | 0 · 1 · ½(lossy defederation) · 1 | donation-run servers have no resource incentives, but each runs as a self-governed community, federates pairwise, and is the bridge target Threads and Bridgy Fed plug into |
| D6 Anti-capture | ◐ 35% (many small mod-kings) | ½(domain landlords) · 0 · ½(per-instance admins) · ½(followers-only move) | no central directory but every account lives on an admin's domain, users pile onto a few big servers, each admin moderates alone, and migration moves followers but not posts |
