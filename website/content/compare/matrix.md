---
title: "Matrix vs Dither"
projectSlug: "matrix"
projectName: "Matrix"
kind: "federated chat servers"
status: "live, 25+ countries deploying"
weight: 33
---

## What it is

[Matrix](https://spec.matrix.org/v1.19/) is an open standard for federated real-time communication, stewarded by the Matrix.org Foundation and mostly built by Element. It is the "federation" rung on the [descent](/docs/stack/overview.html#the-descent): instead of one company's server, many independently run **homeservers** share rooms.

A room is not hosted anywhere in particular. It is a signed, hash-linked event graph (a DAG of messages and state changes) that is copied to every homeserver with a member in it: the origin server of each event must itself ["deliver that event to its recipient servers"](https://spec.matrix.org/v1.19/server-server-api/#transactions), and each receiving server runs [signature, hash, and authorization checks](https://spec.matrix.org/v1.19/server-server-api/#checks-performed-on-receipt-of-a-pdu) before accepting it. When servers disagree about the room's key-value state (who is a member, who is a moderator, what the name is), a deterministic **state resolution** algorithm picks the winner; [room version 12](https://spec.matrix.org/v1.19/rooms/v12/#state-resolution) (2025) replaced State Resolution v2 with "v2.1" after "state resets" (rooms silently rolling back membership and permissions) became a [CVE-rated problem](https://matrix.org/blog/2025/08/project-hydra-improving-state-res/). The event graph is a proven CRDT (conflict-free replicated data type) with strong eventual consistency that stays available under partition ([Jacob et al.](https://arxiv.org/abs/2011.06488)).

Users are `@localpart:domain`, where the domain is ["the server name of the homeserver which allocated the account"](https://spec.matrix.org/v1.19/appendices/#user-identifiers). Messages can be end-to-end encrypted with Olm (pairwise double ratchet) and [Megolm](https://spec.matrix.org/v1.19/client-server-api/#mmegolmv1aes-sha2) (group ratchet), now implemented in Rust as vodozemac. [Application services](https://spec.matrix.org/v1.19/application-service-api/) let bridges puppet whole namespaces of users, which is how the large bridge ecosystem (e.g. [mautrix](https://github.com/mautrix) for WhatsApp, Signal, Telegram, Discord, Meta and more) works. [Matrix 2.0](https://matrix.org/blog/2024/10/29/matrix-2.0-is-here/) (announced 2024) adds Simplified Sliding Sync for instant mobile sync, OAuth/OIDC login, MatrixRTC calls, and "invisible" encryption.

### How a Matrix room works

- **Events.** Every message or state change is a PDU (persistent data unit) with `prev_events` (the DAG edges) and `auth_events` (the events that justify the sender's permission). Event IDs are hashes of the event ([signing events](https://spec.matrix.org/v1.19/server-server-api/#signing-events)), and since room v12 the [room ID is the hash of its create event](https://spec.matrix.org/v1.19/rooms/v12/#event-format), so each room has exactly one unforgeable root.
- **Receiving.** A server drops events with bad signatures, redacts ones with bad hashes, rejects ones that fail auth against their auth events or prior state, and "soft-fails" ones that fail against current state ([checks on receipt](https://spec.matrix.org/v1.19/server-server-api/#checks-performed-on-receipt-of-a-pdu)). Missing history is pulled with [backfill and `get_missing_events`](https://spec.matrix.org/v1.19/server-server-api/#backfilling-and-retrieving-missing-events).
- **State resolution v2.1.** Same as v2 except iterative auth checks start from an empty state map and replay the "conflicted state subgraph" (all events on auth paths between conflicting state), not just the conflicting events ([room v12](https://spec.matrix.org/v1.19/rooms/v12/#definitions)). Hydra phase 2 proposes separate state DAGs and stable member IDs (MSC4242, MSC4428, MSC4430), and phase 3 adds finality ([TWIM 2026-03-06](https://matrix.org/blog/2026/03/06/this-week-in-matrix-2026-03-06/)).
- **Discovery.** Server names resolve through [`.well-known/matrix/server` or DNS SRV](https://spec.matrix.org/v1.19/server-server-api/#resolving-server-names), so public federation depends on DNS and TLS certificates.
- **Media** uses [`mxc://<server-name>/<media-id>`](https://spec.matrix.org/v1.19/client-server-api/#content-repository) with an opaque server-chosen ID, not a content hash. Only [encrypted attachments](https://spec.matrix.org/v1.19/client-server-api/#sending-encrypted-attachments) carry a SHA-256 the client checks.
- **Rooms can opt out of federation** ([`m.federate: false` in the create event](https://spec.matrix.org/v1.19/client-server-api/#mroomcreate), fixed at creation) or block servers with [server ACLs](https://spec.matrix.org/v1.19/client-server-api/#server-access-control-lists-acls); a stuck room is replaced via [room upgrades and tombstones](https://spec.matrix.org/v1.19/client-server-api/#room-upgrades).

### Encryption record

- [Least Authority audited vodozemac](https://matrix.org/blog/2022/05/16/independent-public-audit-of-vodozemac-a-native-rust-reference-implementation-of-matrix-end-to-end-encryption/) in 2022: 10 issues, 8 fixed during the audit, MAC truncation scheduled for an Olm/Megolm v2. A 2026 blog post by Soatok argues [further cryptographic issues in vodozemac](https://soatok.blog/2026/02/17/cryptographic-issues-in-matrixs-rust-library-vodozemac/) remain (third-party, not checked against Matrix's response).
- [Ginesin and Nita-Rotaru](https://arxiv.org/abs/2408.12743) mechanized Olm+Megolm in Verifpal: comparable to Signal + Sender Keys *if* Olm pre-keys are signed, with provably worse post-compromise security otherwise.
- Megolm deliberately trades forward and post-compromise security for history sharing and key backup, which the Albrecht et al. formal model flags as a tension in how those goals should even be defined. [MSC4268 history sharing](https://matrix.org/blog/2026/07/08/matrix-v1.19-release/) landed in v1.19.

### Scoring rationale

- **D1:** direct server-to-server HTTPS is one hop, but the origin pushes to every server with no topology awareness (`½(direct mesh)`); clients get everything from one sync (1); each new homeserver pays for its own users, but per-room replication grows with server count and users pile onto `matrix.org` (`½(per-server bill)`).
- **D2:** servers see membership and timing (0); your homeserver sees every room and media you fetch (0); self-hosting and per-room E2EE are the only dial (`½(per-room E2EE)`).
- **D3:** custom event types and state with live sync in any room (1); always-on homeservers hold history (1); Sliding Sync clients hold almost nothing (1).
- **D4:** events are hash-identified, media is not (`½(events not media)`); servers verify signatures and auth rules but clients trust their homeserver's membership and state (`½(servers, not clients)`); bridges and bots are fully trusted (0).
- **D5:** no incentives (0); a homeserver runs a group alone with no global ledger (1); rooms federate server by server and partitions merge, but `m.federate` and server names are fixed (`½(per-room federation)`); best-in-class bridges (1).
- **D6:** no central directory, but DNS names and a dominant `matrix.org` (`½(DNS + matrix.org)`); no Sybil accounting (0); shared policy lists and policy servers, but creators are mod-kings (`½(policy lists)`); rooms survive any one server but accounts don't (`½(rooms, not accounts)`).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (federated mesh) | ½(direct mesh) · 1 · ½(per-server bill) | one-hop HTTPS between homeservers and single-sync clients are fast, but the origin pushes every event to every server in the room and users pile onto matrix.org |
| D2 Adaptive privacy | ✗ 15% (E2EE, metadata open) | 0 · 0 · ½(per-room E2EE) | Olm/Megolm hide message bodies, but every participating homeserver sees membership, senders, and timing; self-hosting and per-room encryption are the only dial |
| D3 Apps & light clients | **✅ 100% (rooms + Sliding Sync)** | 1 · 1 · 1 | custom event types and room state with live sync; always-on homeservers keep history for offline users and Sliding Sync lets phones fetch only the visible slice |
| D4 Verification | ◐ 35% (signed event DAG) | ½(events not media) · ½(servers, not clients) · 0 | event IDs are hashes and servers check signatures and auth rules, but media IDs are not content hashes, clients trust their homeserver for membership, and bridges see plaintext |
| D5 Coordination pressure | ◐ 52% (bridges, no incentives) | 0 · 1 · ½(per-room federation) · 1 | no in-protocol incentives and a Foundation running deficits; a homeserver runs a group alone and rooms federate server by server; best-in-class puppeting bridges |
| D6 Anti-capture | ◐ 35% (domain-bound IDs) | ½(DNS + matrix.org) · 0 · ½(policy lists) · ½(rooms, not accounts) | no central directory but DNS-bound server names and a dominant matrix.org; no Sybil accounting; policy lists and policy servers beside spec-level creator mod-kings; rooms outlive servers but accounts cannot migrate |
