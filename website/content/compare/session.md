---
title: "Session vs Dither"
projectSlug: "session"
projectName: "Session"
kind: "onion-routed messenger"
status: "live, millions of users"
weight: 29
---

## What it is

Session is a private messenger with no phone number or email: an account is an Ed25519 key pair, and its public key is the Account ID ([account IDs](https://docs.getsession.org/session-network/session-protocol/account-ids-and-self-managed-keys)). It started in 2019–2020 as a Signal fork and runs on the same staked relay network as [Lokinet](/compare/lokinet/) (Oxen, now the Session Network). Its [whitepaper](https://arxiv.org/abs/2002.04609) (v3, July 2024) sums it up as "decentralised storage servers and onion routing" giving "minimal exposure of user metadata."

Three pieces do the work:

- **Onion requests.** A light, message-based onion protocol, separate from Lokinet. The client picks "three random Session Nodes" as a path and wraps each request in three layers. The last hop forwards it to a storage node, the file server or a community server ([whitepaper §3.2](https://arxiv.org/pdf/2002.04609v3)). The docs call it "a relatively simple system, built using TCP" that "inherit[s] some of TCP's limitations" ([onion requests](https://docs.getsession.org/session-network/session-protocol/onion-requests-and-message-routing)).
- **Swarms (staked mailboxes).** Every Session Node locks a stake. Nodes are grouped into swarms of 5 to 10, and a node has "minimal influence over which swarm it joins" ([whitepaper §4.2](https://arxiv.org/pdf/2002.04609v3)). An Account ID hashes to the swarm with the numerically closest ID, so a sender computes the recipient's mailbox from a local node list, with no lookup service. One swarm node takes the message and copies it to the rest. Every node keeps it until it expires: "By default, chat messages expire after two weeks" ([docs](https://docs.getsession.org/session-network/session-protocol/onion-requests-and-message-routing)). The storage server caps public-inbox TTLs at [`14 * 24h`](https://github.com/session-foundation/session-storage-server/blob/2f623a52fe2a69116841ed5c7fc55c8527c69eb9/oxenss/common/ttl.h#L10-L15) (30 days for the owner's own namespaces). Phones poll their swarm to fetch messages, and can opt into push notifications.
- **The Session Protocol.** In December 2020 Session dropped the Signal Protocol for its own "simple stateless end-to-end encryption protocol" ([docs](https://docs.getsession.org/session-network/session-protocol)). Each message is encrypted straight to the recipient's long-term key. The [announcement](https://getsession.org/blog/session-protocol-explained) says what was lost: "Perfect Forward Secrecy (PFS) and deniability." The client code now lives in [`libsession`](https://github.com/session-foundation/libsession) (formerly libsession-util). It covers encryption, onion requests, group keys and the multi-device "config messages" (signed, mergeable settings records kept in your own swarm).

Group chats of up to 100 members ([FAQ](https://getsession.org/faq)) get their own swarm and a shared symmetric key, which an admin rotates when a member is removed ([whitepaper §5.4.1](https://arxiv.org/pdf/2002.04609v3)). Bigger groups, called **Communities**, are not on the swarm network at all. Each runs on one self-hosted Session Open Group Server (SOGS, [pysogs](https://github.com/session-foundation/session-pysogs)), and messages are "only encrypted in transit to the server rather than being fully end-to-end encrypted" ([FAQ](https://getsession.org/faq)). Attachments go to a central "untrusted, centralised server which stores data obliviously," run by the foundation ([whitepaper §6.2](https://arxiv.org/pdf/2002.04609v3); [file server](https://github.com/session-foundation/session-file-server)).

Stewardship moved from the Australian OPTF to the Swiss **Session Technology Foundation** (STF) in October 2024 ([FAQ](https://getsession.org/faq)). The network token moved from OXEN to **SESH** on Arbitrum in May 2025 (see [Lokinet](/compare/lokinet/) for the stake and reward details). **Session Pro** is a planned paid tier whose fees would be burned in SESH and re-minted into the node reward pool ([Pro docs](https://docs.getsession.org/readme/advanced-features/session-pro)). **Session Protocol v2** is meant to bring back forward secrecy and add post-quantum encryption ([v2 announcement](https://getsession.org/session-protocol-v2), Dec 2025). As of December 2026 neither Pro nor v2 has shipped.

### How a one-to-one message travels (v1)

1. The client keeps a list of Session Nodes (IP, port, Ed25519 key) and picks three of them at random as its path ([§3.2](https://arxiv.org/pdf/2002.04609v3)).
2. It hashes the recipient's Account ID to a swarm ID and picks one node of that swarm ([§4.4](https://arxiv.org/pdf/2002.04609v3)).
3. It encrypts the message to the recipient's long-term key, wraps it in three onion layers, and sends it with the recipient ID, timestamp, expiry and namespace ([onion requests](https://docs.getsession.org/session-network/session-protocol/onion-requests-and-message-routing)).
4. The swarm node copies it to the other swarm members, and each keeps it until expiry (at most 14 days in a public inbox).
5. The recipient polls its swarm through its own onion path, signing each request with its account key ([§8.1](https://arxiv.org/pdf/2002.04609v3)). It can also get a push via the STF push server (Account ID + device token) and Apple or Google (device token + IP).

Node-to-node traffic is moving to QUIC, and failed swarm copies are now retried instead of dropped ([Storage Server 2.12](https://getsession.org/blog/smaller-nodes-stronger-encryption), Oct 2026). Session Router (the Lokinet rewrite) is "the onion routing layer future versions of Session will use," but apps still use onion requests ([same post](https://getsession.org/blog/smaller-nodes-stronger-encryption)).

### Groups and communities

| | Groups (≤100) | Communities (100+) |
|---|---|---|
| Storage | Group's own swarm (14-day TTL) | One SOGS server, history kept by operator |
| Encryption | Shared XChaCha20-Poly1305 key, rotated on member removal ([§5.4.1](https://arxiv.org/pdf/2002.04609v3)) | Transport only, server reads plaintext ([§5.4.2](https://arxiv.org/pdf/2002.04609v3)) |
| Control | Admins hold the group master key ([`keys.hpp`](https://github.com/session-foundation/libsession/blob/80c4b26a94664a4ba24ce19794a506b3ac10fe73/include/session/config/groups/keys.hpp)) | Server operator is first admin, sets per-room permissions |
| Identity shown | Account ID | Per-server blinded ID |

A legacy "closed group" namespace still allows unauthenticated store and retrieval, and is marked deprecated ([`namespace.h`](https://github.com/session-foundation/session-storage-server/blob/2f623a52fe2a69116841ed5c7fc55c8527c69eb9/oxenss/common/namespace.h#L27-L29)).

### Crypto timeline

| When | What |
|---|---|
| Dec 2020 | Session Protocol replaces Signal Protocol, drops PFS and deniability ([post](https://getsession.org/blog/session-protocol-explained)) |
| Apr 2021 | Quarkslab audit of Android, iOS, Desktop; one severe Android issue, fixed ([Session post](https://getsession.org/session-code-audit), [report](https://blog.quarkslab.com/resources/2021-05-04_audit-of-session-secure-messaging-application/20-08-Oxen-REP-v1.4.pdf)) |
| Jan 2025 | Soatok's critique and Session's rebuttal ([1](https://soatok.blog/2025/01/14/dont-use-session-signal-fork/), [2](https://soatok.blog/2025/01/20/session-round-2/)) |
| Mar 2025 | Jaeger & Kumar group-chat analysis ([ePrint 2025/554](https://eprint.iacr.org/2025/554)) |
| Dec 2025 | Protocol v2 announced ([post](https://getsession.org/session-protocol-v2)) |
| Apr 2026 | v2 PFS + PQ for DMs merged in libsession; Yu & Haines attacks ([ePrint 2026/773](https://eprint.iacr.org/2026/773)) |
| Jun 2026 | Urushigaki et al. attacks ([ePrint 2026/1247](https://eprint.iacr.org/2026/1247)) |
| Oct 2026 | v2 spec public, device groups still in progress, no release date ([update](https://getsession.org/blog/session-protocol-v2-update)) |

### Numbers

| What | Value | Source |
|---|---|---|
| Swarm size | 5 min, 10 max | [whitepaper §4.2](https://arxiv.org/pdf/2002.04609v3) |
| Message TTL (public inbox) | 10 s – 14 days | [`ttl.h`](https://github.com/session-foundation/session-storage-server/blob/2f623a52fe2a69116841ed5c7fc55c8527c69eb9/oxenss/common/ttl.h#L10-L15) |
| Onion request hops | 3 | [whitepaper §3.2](https://arxiv.org/pdf/2002.04609v3) |
| Group size limit | 100 | [FAQ](https://getsession.org/faq) |
| Session Nodes | "over 1,500" (FAQ); 1,213 (staking page, undated) | [FAQ](https://getsession.org/faq), [staking](https://token.getsession.org/staking) |
| v2 key rotation / retention | ~12 h / 16 days | [v2 update](https://getsession.org/blog/session-protocol-v2-update) |
| Attachment size cap (file server default) | 6 MB, 3-week expiry | [`config_base.py`](https://github.com/session-foundation/session-file-server/blob/e96c2485af60f5f616468b6311c1ad5c596ec34f/fileserver/config_base.py#L24-L33) |
| Developers (mid-2026) | 2–3 | [The Future of Session](https://getsession.org/blog/the-future-of-session) |

† Not found, not confirmed absent: an STF response to ePrint 2026/773 and 2026/1247, or which of their findings are fixed; the full list of the seven Yu & Haines vulnerabilities (the PDF was not reachable from here, so this page cites only the abstract); an independent monthly-active-user figure; the file-server settings actually used in production, as opposed to the repo defaults.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 35% (random 3 hops) | 0 · 1 · 0 | clients compute the recipient's swarm locally and reach it in one onion request, but hops and swarms are picked at random and clients add no capacity |
| D2 Adaptive privacy | ◐ 68% (onion requests) | 1 · ½(inbox ID visible) · ½(call/push opt-ins) | 3-hop onion requests hide IPs and senders by default, but swarm nodes see which pseudonymous inbox is written and polled, and only calls and fast-mode push trade privacy for speed |
| D3 Apps & light clients | ◐ 65% (14-day swarms) | ½(chat silo) · ½(14-day TTL) · 1 | staked swarm mailboxes give phones offline delivery without overlapping uptime, but it is one chat app and anything past 14 days lives only on devices or SOGS servers |
| D4 Verification | ◐ 52% (signed envelopes) | 1 · ½(no seq binding) · 0 | attachments carry digests or AEAD keys and messages are signed, but signatures are checked in-band with no sequence binding and nodes are only tested for reachability, not storage |
| D5 Coordination pressure | ✗ 18% (stake rewards) | ½(node-only rewards) · 0 · 0 · 0 | staked nodes are paid from a SESH reward pool while clients pay nothing, all on one global appchain with no local clusters or bridges |
| D6 Anti-capture | ◐ 40% (STF + stake) | ½(STF servers) · ½(stake bond) · 0 · ½(keypair only) | staking replaces directory authorities, but the foundation runs file, push and TURN servers and owns the rewards contract, community servers have a single owner, and the keypair is the only portable state |
