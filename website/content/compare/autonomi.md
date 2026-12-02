---
title: "Autonomi vs Dither"
projectSlug: "autonomi"
projectName: "Autonomi"
kind: "pay-once encrypted storage"
status: "2.0 live since Apr 2026"
weight: 15
---

## What it is

Autonomi is a peer-to-peer storage network: you pay once in a token, your file is encrypted on your own machine, and the pieces are spread across home computers and kept forever. It is the SAFE Network, which David Irvine and his company MaidSafe began building "[twenty years ago](https://autonomi.com/publications/autonomi-2026-built-for-this-moment)". Its token goes back to the [April 2014 MaidSafeCoin crowd-sale](https://docs.autonomi.com/how-it-works/network-economics/token-supply).

It has been rebuilt several times, which matters when reading older material:

- **Own money, own networking (to 2024).** The SAFE design paid nodes in a token native to the network: [`sn_dbc`](https://crates.io/crates/sn_dbc) (digital bearer certificates, 2021–2023), then [`sn_transfers`](https://crates.io/crates/sn_transfers) (last release Nov 2024), on its own networking crate, [`sn_networking`](https://crates.io/crates/sn_networking).
- **Autonomi 1.0 (Feb 2025 to Apr 2026).** Renamed Autonomi. It ran on libp2p Kademlia ([`ant-networking`](https://crates.io/crates/ant-networking) depends on `libp2p ^0.55`) and replaced the native money with [ANT, an ERC-20 token on Arbitrum One](https://arbiscan.io/token/0xa78d8321b20c4ef90ecd72f2588aa985a4bdb684) (Arbitrum is an Ethereum "layer 2" chain). The [token launched in February 2025](https://autonomi.com/publications/autonomi-2026-built-for-this-moment). Its signed data types were scratchpads, graph entries and pointers, with registers built on top of them (client crate [`autonomi` 0.10](https://crates.io/crates/autonomi)).
- **Autonomi 2.0 (live [15 Apr 2026](https://autonomi.com/publications/autonomi-2.0-is-live)).** A "wholesale switch", not a migration: "[seamless transfer of data from 1.0 to 2.0 is not possible](https://autonomi.com/publications/autonomi-2026-built-for-this-moment)". libp2p is gone, replaced by `saorsa-core`, a custom QUIC + Kademlia stack using only post-quantum signatures and key exchange (ML-DSA-65 and ML-KEM-768) ([system overview](https://docs.autonomi.com/developers/architecture/system-overview)). The node keeps [only two kinds of record](https://docs.autonomi.com/developers/architecture/system-overview): immutable chunks and owner-signed pointers. Registers, scratchpads and graph entries did not carry over. Payment stayed on Arbitrum. The code moved from GitHub to [GitLab](https://docs.autonomi.com/developers/reference-extras/source-repositories), and the old GitHub addresses "no longer load".

How 2.0 works today:

- **Self-encryption.** The client splits a file into chunks. Each chunk is compressed with Brotli, encrypted with ChaCha20-Poly1305, and XORed with a pad ([`encrypt.rs`](https://gitlab.com/autonomi/self_encryption/-/blob/master/src/encrypt.rs)). The key, nonce and pad for chunk *n* come from a BLAKE3 key derivation over the plaintext hashes of chunk *n* and the two chunks before it ([`utils.rs` `get_pki`](https://gitlab.com/autonomi/self_encryption/-/blob/master/src/utils.rs)). So the same file always produces the same chunks (convergent encryption, which lets the network store a duplicate only once), and no single chunk can be decrypted alone. A `DataMap` lists the chunk hashes. Keep it yourself and the data is private; [publish it and the data is public](https://docs.autonomi.com/developers/core-concepts/data-types).
- **Close groups.** Every chunk lives on the [7 nodes nearest its address](https://gitlab.com/autonomi/ant-protocol/-/blob/main/src/chunk.rs) in XOR distance (Kademlia's measure of "nearness" between IDs). When nodes come and go, replicas are repaired by neighbours syncing with each other, every 10–20 minutes in the [replication spec](https://gitlab.com/autonomi/ant-node/-/blob/main/docs/REPLICATION_DESIGN.md)'s reference settings. Nodes publish a signed Merkle commitment over what they hold, and their neighbours audit it ([ADR-0002](https://gitlab.com/autonomi/ant-node/-/blob/main/docs/adr/ADR-0002-gossip-triggered-contiguous-subtree-audit.md); [system overview](https://docs.autonomi.com/developers/architecture/system-overview): "Nodes audit each other").
- **Quote and pay.** Before an upload, the client asks the close group for prices. Each node signs a quote whose price is a public formula, `BASELINE + K×(n/D)²`, where `n` is the number of chunks that node has committed to holding. The client then pays the median quoter **3×** in one Arbitrum transaction. Batches of 64 chunks or more go through one Merkle-tree payment instead. Every node that stores the chunk re-checks the payment on-chain before writing it ([ADR-0008](https://gitlab.com/autonomi/ant-node/-/blob/main/docs/adr/ADR-0008-storage-economics-and-payment-protocol.md), one of the project's architecture decision records, or ADRs; the rest of this page cites them by number). Reads are free.
- **Pointers** are the only thing that can change: a 5,303-byte record, signed with ML-DSA, at an address derived from the owner's key. It carries a counter and names a target. Ownership can be handed over by writing one final redirect ([`pointer.rs`](https://gitlab.com/autonomi/ant-protocol/-/blob/main/src/pointer.rs)). Each write [costs about one chunk](https://docs.autonomi.com/developers/core-concepts/data-types).

### Sources and versions read

Source read on 2026-12-01: `ant-node` `43f672e8a335` (crate 0.24.0), `ant-protocol` `add6017823d4` (crate 6.0.0), `saorsa-core` `a224bd15952a` (crate 0.30.0), `self_encryption` `bb4b987223ac` (crate 0.36.2), all from [gitlab.com/autonomi](https://docs.autonomi.com/developers/reference-extras/source-repositories). Links above point at `main` or `master`, because GitLab blocks anonymous visitors from links pinned to a commit. `self_encryption` was [relicensed from GPL-3.0 to MIT OR Apache-2.0 in 0.36.1](https://gitlab.com/autonomi/self_encryption/-/blob/master/CHANGELOG.md).

### Stale docs to watch for

- The [Kademlia explainer](https://docs.autonomi.com/how-it-works/network-architecture/building-on-kademlia) still says close groups are 5. The code says [7](https://gitlab.com/autonomi/ant-protocol/-/blob/main/src/chunk.rs).
- The `self_encryption` README still describes AES-256-CBC and SHA3. The code uses ChaCha20-Poly1305 and BLAKE3, as the [docs page](https://docs.autonomi.com/developers/core-concepts/self-encryption) says.
- The `ant-node` README lists Scratchpad and GraphEntry as "Complete" and mainnet as "Planned". The [system overview](https://docs.autonomi.com/developers/architecture/system-overview) says nodes store only chunks and pointers, and 2.0 is live.
- The [2.0 launch posts](https://autonomi.com/publications/autonomi-2026-built-for-this-moment) promise Bluetooth/LoRa transport, software attestation of nodes and EigenTrust. None of these appeared in the node or core code read here.

### Token

The supply is capped at 1.2B ANT. The [split](https://docs.autonomi.com/how-it-works/network-economics/token-supply) is: 38% to MaidSafeCoin and eMAID holders (converted 1:1), 20% to an emissions pool (paused), a Foundation share unlocking over 50 years, and 214,748,365 ANT to MaidSafe shareholders. Rule changes ship as node releases signed with one project key built into the binary (see the auto-upgrade point above). Nothing read here describes on-chain or community governance of the protocol.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 30% (XOR Kademlia) | 0 · 0 · 1 | XOR close groups ignore geography and production reads spend 82% of their time in ~6 s iterative lookups, but every home node adds paid storage |
| D2 Adaptive privacy | ✗ 18% (direct QUIC) | 0 · ½(opaque chunk addrs) · 0 | clients dial close-group nodes directly with no onion routing and uploads are public Arbitrum payments; self-encrypted chunks hide content though convergent addresses allow confirmation attacks |
| D3 Apps & light clients | ✅ 80% (archive + pointers) | ½(single-writer pointers) · 1 · 1 | pay-once encrypted chunks stay reachable with owners offline and clients hold nothing, but the only mutable type is a single-writer pointer with no shared state or push updates |
| D4 Verification | ◐ 68% (hashed chunks) | 1 · ½(latest-only pointers) · ½(storage audits) | BLAKE3-addressed chunks verify themselves; ML-DSA-signed pointer counters verify only the latest state and forks are left to the client; neighbours audit signed storage commitments but there is no verifiable compute |
| D5 Coordination pressure | ◐ 25% (pay-once ANT) | ½(upload-only pay) · 0 · 0 · ½(ERC-20 + REST) | one upload payment to a median quoter funds storage forever while reads and bandwidth go unpaid; needs a global DHT plus Arbitrum; 1.0 to 2.0 was a flag-day switch; ERC-20 rails and a REST/MCP daemon ease adoption |
| D6 Anti-capture | ◐ 40% (signed auto-upgrade) | ½(auto-upgrade key) · ½(IP subnet caps) · 0 · ½(re-upload exit) | P2P after 7 hard-coded bootstraps, but every node must auto-install binaries signed by one project key; per-IP and per-/24 caps plus response-rate trust; no governance; open code and deterministic chunks allow re-upload |
