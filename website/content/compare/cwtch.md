---
title: "Cwtch vs Dither"
projectSlug: "cwtch"
projectName: "Cwtch"
kind: "metadata-resistant group chat"
status: "ships desktop & Android"
weight: 30
---

## What it is

[Cwtch](https://docs.cwtch.im/security/intro#what-is-cwtch) (Welsh for "a hug that creates a safe place") is a chat app and protocol from the [Open Privacy Research Society](https://openprivacy.ca), a small Vancouver non-profit. It started in 2017 as a group-chat extension to Ricochet, alpha shipped in [February 2019](https://openprivacy.ca/blog/2019/02/14/cwtch-alpha/), [1.13 was the first "stable" release](https://docs.cwtch.im/blog/cwtch-1-13) in September 2023, and the current release is [1.17.2 (October 2026)](https://docs.cwtch.im/blog/cwtch-1-17-2). The design comes from Sarah Jamie Lewis's [2018 whitepaper](https://cwtch.im/cwtch.pdf).

It has three layers:

- **Peer-to-peer chat.** Every profile is a Tor v3 onion service. Two contacts connect onion-to-onion and run Tapir's (Cwtch's networking library) [3-way Diffie-Hellman handshake](https://docs.cwtch.im/security/components/tapir/authentication_protocol), which proves each side holds its onion key and gives a session key. Transcripts are deniable afterwards. Both people [must be online](https://docs.cwtch.im/docs/chat/introduction#how-p2p-chat-works-under-the-hood) to talk.
- **Untrusted-server groups** (now called legacy groups). A group is just [a shared secret key plus the address of one Cwtch server](https://docs.cwtch.im/docs/groups/introduction#how-groups-work-under-the-hood). Members post messages encrypted with that key, padded to [a fixed 1,800-byte body](https://docs.cwtch.im/security/components/cwtch/message_formats#plaintext--decrypted-group-messages), and signed with the sender's key. They connect with a fresh throwaway onion identity each session. The server stores every message from every group it hosts, and each member [downloads everything and tries to decrypt it](https://docs.cwtch.im/security/components/cwtch/server#efficiency) ("naive PIR": private information retrieval by downloading everything). So the server is never told which group a message belongs to or who is in a group. This is how Cwtch gets offline delivery without trusting anyone. To post, a member first does a small proof-of-work and gets blinded [Privacy Pass](https://openprivacy.ca/research/OPTR2019-01/) tokens (anonymous one-use passes), then spends one token per message.
- **Hybrid groups** (experimental since [1.17, September 2026](https://docs.cwtch.im/blog/cwtch-1-17#hybrid-groups)). A trusted host relays messages over normal Cwtch P2P links. The host sees messages and metadata, and in return the group gets member lists, IRC-style roles, moderation, and much less bandwidth.

### Cwtch vs. Quiet on the same walls

| Wall | Quiet | Cwtch |
|---|---|---|
| Laptops sleep | needs a continuous chain of online members | untrusted server stores ciphertext; groups only, not 1-to-1 or contact setup |
| History bigger than a phone | full replica on every device | own group's history stored if "save history" is on, and every group's traffic on the server is downloaded |
| Who is in charge | owner is CA and sole moderator | legacy: nobody, and no moderation at all; hybrid: trusted host + permanent admins, IRC-style roles |
| Spam / Sybil | owner's certificates | 16-bit proof-of-work → blinded tokens; paid tokens designed only |
| Transport | Tor onion services | Tor onion services, plus a fresh throwaway identity per server session |

### Scoring notes

- **D1 (18%).** Same as Quiet. (b) `½(invite addresses)`: contacts and servers come as onion addresses inside invites, so there's no DHT walk, but every connection still pays for Tor's descriptor fetch and circuit setup. The whitepaper measured [2.6–2.7 s mean latency with one group on one server, rising to ~7.2 s with 20 peers in 4 groups](https://cwtch.im/cwtch.pdf#page=12), with 30–50% of it spent on the proof-of-work. (c) 0: server load grows with every group it hosts, and new users add no capacity.
- **D2 (85%).** (a) and (b) are full marks on the same basis as Quiet and I2P: onion-to-onion links, a throwaway identity per session, and download-everything reads. The admitted session-tracking leak and Tor's global-adversary limits are in "Where it breaks". (c) `½(hybrid host)`: legacy vs. hybrid groups is a real per-group trust dial, but it covers only group hosting (routing is always Tor), and hybrid groups are an experiment shipped in September 2026.
- **D3 (35%).** (a) `½(chat silo)`: a chat app with a bot framework ([building a Cwtch app](https://docs.cwtch.im/developing/building-a-cwtch-app/intro)) and getVal/retVal profile fields, not general shared state. (b) `½(groups only)`: offline delivery works for groups, not for 1-to-1 or first contact. (c) 0: devices fetch every group's traffic on their server and keep their own group's full history.
- **D4 (52%).** (a) 1: file shares check every chunk against SHA-256 chunk hashes and a SHA-512 root hash (`protocol/files/manifest.go`, [package docs](https://pkg.go.dev/cwtch.im/cwtch/protocol/files)). (b) `½(gaps detectable)`: messages are signed and chained to the previous signature, so forgery and gaps are detectable. But order uses sender timestamps, a dropped message can't be recovered, and a hybrid host is trusted for key rotation. (c) 0: there's no proof that a server stored or relayed anything, and tapir's auditable store is marked ["sketch implementation, not suitable for production"](https://pkg.go.dev/git.openprivacy.ca/cwtch.im/tapir/primitives/auditable).
- **D5 (25%).** Same as Quiet. (b) is 1 because there's ["no Cwtch service or Cwtch network"](https://docs.cwtch.im/security/intro#what-is-cwtch) and a group is just a key plus a server. (a), (c), and (d) are 0: proof-of-work only rations posting and pays nobody, groups can't merge, and there are no bridges.
- **D6 (35%).** (a) `½(Tor dir auths)`: no Cwtch-run service, and servers are swappable, but everything depends on Tor's directory authorities. (b) 0: a 16-bit proof-of-work doesn't stop Sybils. (c) `½(IRC roles)`: hybrid groups spread moderation over operators and moderators, but under permanent admins and a trusted host, and legacy groups have no moderation at all. (d) `½(self-owned keys)`: identity is a self-generated key with no account to leave. A group can't move servers or carry its shared state into a fork, though; members start a new group and keep whatever history they saved locally.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (via Tor) | 0 · ½(invite addresses) · 0 | routes only over Tor onion services; contacts and servers come as onion addresses inside invites, with no DHT |
| D2 Adaptive privacy | **✅ 85% (onions + blind server)** | 1 · 1 · ½(hybrid host) | onion-to-onion links, throwaway identities per server session, and download-everything group reads; per-group choice of trusting a host for speed |
| D3 Apps & light clients | ◐ 35% (server mailbox) | ½(chat silo) · ½(groups only) · 0 | untrusted servers hold encrypted group messages for sleeping members, but 1-to-1 chat and contact setup need both online and phones fetch every group's traffic |
| D4 Verification | ◐ 52% (signed chain) | 1 · ½(gaps detectable) · 0 | file chunks verify against hashes; group messages are signed and chained so gaps show, but order trusts sender timestamps and server storage is unproven |
| D5 Coordination pressure | ◐ 25% (volunteer servers) | 0 · 1 · 0 · 0 | no Cwtch network or registry so groups run alone, but servers are unpaid volunteers and groups cannot merge or bridge |
| D6 Anti-capture | ◐ 35% (discardable servers) | ½(Tor dir auths) · 0 · ½(IRC roles) · ½(self-owned keys) | swappable untrusted servers over Tor; 16-bit proof-of-work tokens stop no Sybils; hybrid groups add IRC-style roles under permanent admins |
