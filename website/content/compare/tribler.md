---
title: "Tribler vs Dither"
projectSlug: "tribler"
projectName: "Tribler"
kind: "anonymous BitTorrent client"
status: "live v8; credit ledger removed"
weight: 17
---

## What it is

Tribler is a desktop BitTorrent client from TU Delft's distributed systems lab, run since 2005 as a "living laboratory" for decentralization research ([TrustChain paper author bios, p. 11](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=11)). It downloads from ordinary BitTorrent swarms through libtorrent, and wraps that traffic in its own Tor-like onion circuits. The lab reported 1.8 million downloads and about 40,000 monthly users in 2023 ([de Vos et al., deployment-first methodology, §III](https://arxiv.org/pdf/2301.04508#page=4)).

What ships today (v8.4.3, June 2026, [release notes](https://github.com/Tribler/tribler/releases/tag/v8.4.3)):

- **Overlay.** [IPv8](https://github.com/Tribler/py-ipv8) is the lab's Python networking library: authenticated UDP messages between public keys, many small "communities" (overlays), random-walk peer discovery from [hard-coded TU Delft bootstrap servers](https://github.com/Tribler/py-ipv8/blob/5b165e802d1e/ipv8/configuration.py#L11-L33), and a small DHT. The circuit data path has moved to a Rust engine, [`ipv8-rust-tunnels`](https://github.com/Tribler/ipv8-rust-tunnels), using X25519 key exchange and [ChaCha20-Poly1305](https://github.com/Tribler/ipv8-rust-tunnels/blob/c424327d73b4/src/crypto/cipher.rs#L158).
- **A per-download anonymity slider.** Every download has a hop count from 0 (direct, "no anonymity") to 3; the [add-download dialog is a 0–3 slider](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/ui/src/dialogs/SaveAs.tsx#L396-L413) labelled ["High speed / Minimum anonymity" to "Low speed / High anonymity"](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/ui/public/locales/en_US.json#L58-L59), and the hop count can be changed while a download runs. The [default is anonymity on, 1 hop](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/tribler_config.py#L342-L344), with "safe seeding" (seeding through circuits) on.
- **Exit nodes.** Traffic to normal BitTorrent peers leaves through an exit node, [picked at random](https://github.com/Tribler/ipv8-rust-tunnels/blob/c424327d73b4/src/community/tasks.rs#L270-L297) from known peers that set an exit flag. Every user relays by default; [exit is off by default](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/core/tunnel/community.py#L42) and one setting away. At 1 hop the single relay *is* the exit, and exits also make DHT and tracker lookups for you ([ctrl.blog review, 2021](https://www.ctrl.blog/entry/tribler-onion-routed-bittorrent/)).
- **Hidden seeding.** Between two Tribler users, swarms can be joined end to end with Tor-style introduction and rendezvous points found through the IPv8 DHT, so neither side needs an exit ([IPv8 docs, "Hidden services"](https://github.com/Tribler/py-ipv8/blob/5b165e802d1e/doc/further-reading/anonymization.rst#L36-L45); [`monitor_hidden_swarms`](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/core/tunnel/community.py#L228-L263)).
- **Search.** Keyword search is a [remote SQL-like query sent to 20 random peers](https://github.com/Tribler/tribler/blob/ec470669b1ef/src/tribler/core/content_discovery/community.py#L252-L273), which answer from their local database of torrent metadata. Peers also gossip torrent "health" (seeder and leecher counts).

What *used to* ship, and is the reason Tribler matters to Dither:

- **TrustChain** ([Otte, de Vos, Pouwelse, FGCS 2020](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf)): every peer keeps its own hash chain of transactions. Each record is signed by both sides and points back into both parties' chains, so the chains tangle into a DAG with no global consensus. The design goal was that "fraud can be detected, even after it has been committed already" rather than prevented ([§4, p. 3](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=3)). On top sat **NetFlow**, a max-flow reputation score seen from each peer's own position, with a proof that Sybils can't extract more than they put in ([§6.3, Theorem 1, p. 7](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=7)). It was the latest version of a line the lab ran since BarterCast in 2007.
- **Bandwidth tokens.** Downloaders "paid" relays and exits in MB-denominated tokens when a circuit closed, and busy relays gave scarce circuit slots to the highest balance. In Oct 2020 TrustChain was swapped for a much simpler ledger ([issue #5623](https://github.com/Tribler/tribler/issues/5623), [PR #5626](https://github.com/Tribler/tribler/pull/5626)), and TrustChain itself [left IPv8 for the AnyDex trading project](https://github.com/Tribler/py-ipv8/pull/939).
- **Channels** (GigaChannel): signed, subscribable torrent collections that anyone could publish.

Both are gone. Channels were [retired in Nov 2023](https://github.com/Tribler/tribler/issues/7669) ([PR #7726](https://github.com/Tribler/tribler/pull/7726)), and the bandwidth ledger was [deleted in Jan 2024](https://github.com/Tribler/tribler/pull/7798) because it kept crashing Tribler and "has not been used for at least a couple of years" ([issue #7336](https://github.com/Tribler/tribler/issues/7336)). The lab lead agreed to "delete it all now", to make room for a future MeritRank reputation layer. Tribler 8 ([Sept 2024](https://github.com/Tribler/tribler/releases/tag/v8.0.0)) is a slimmed-down client: a web UI, faster tunnels, and no credit or reputation system.

### Timeline of Tribler's incentive experiments

| When | What | Source |
|---|---|---|
| 2007 | BarterCast: first deployed max-flow reputation for upload/download | [TrustChain paper §2](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=2) |
| 2016–2017 | TrustChain + NetFlow; one-month trial with 917 volunteers | [TrustChain §7.2.2](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=9) |
| 2018 | Tribler 7.0: earn tokens by seeding and relaying, sell them for Bitcoin in an in-app market; reputation computation removed as unused | [commit c272e8a](https://github.com/Tribler/tribler/commit/c272e8a69c6c), [TorrentFreak](https://torrentfreak.com/researchers-use-a-blockchain-to-boost-anonymous-torrent-sharing-180129/) |
| 2018–2020 | ConTrib trial: 160M records, 94k users, 127k fraud proofs, median balance −713 MB | [ConTrib §7](https://doi.org/10.1016/j.comnet.2021.108081) |
| Dec 2019 | Market community removed from Tribler | [commit e23f99d](https://github.com/Tribler/tribler/commit/e23f99d32b85) |
| Oct 2020 | TrustChain replaced by per-pair counters; TrustChain moved to AnyDex | [#5623](https://github.com/Tribler/tribler/issues/5623), [#5626](https://github.com/Tribler/tribler/pull/5626), [py-ipv8 #939](https://github.com/Tribler/py-ipv8/pull/939) |
| Apr 2022–Apr 2023 | Contribution-graph crawl for MeritRank-style ranking: 27,259 peers, median degree 1 | [arXiv 2308.07148 §IV-E](https://arxiv.org/pdf/2308.07148v1#page=8) |
| Nov 2023 | Channels removed | [#7726](https://github.com/Tribler/tribler/pull/7726) |
| Jan 2024 | Bandwidth accounting removed | [#7798](https://github.com/Tribler/tribler/pull/7798) |
| Sept 2024 | Tribler 8: web UI, faster tunnels | [v8.0.0](https://github.com/Tribler/tribler/releases/tag/v8.0.0) |
| Nov 2025–Jan 2026 | ISP blacklisting cuts ~20% of users off anonymity; fixed in 8.3 with "2 hops (or more)" as the workaround | [#8807](https://github.com/Tribler/tribler/issues/8807), [v8.4.0](https://github.com/Tribler/tribler/releases/tag/v8.4.0) |

### How the token-gated relay worked (Tribler 7.x)

Each relay or exit had 5 random slots and 15 competitive slots ([v7.10 source](https://github.com/Tribler/tribler/blob/84f74d5629f0/src/tribler-core/tribler_core/modules/tunnel/community/triblertunnel_community.py#L70-L94)). A new circuit took a free random slot if there was one. Otherwise the relay sent a balance request back down the circuit, and the initiator answered with its balance. If that beat the lowest competitive slot holder, the holder's circuit was torn down (`DESTROY_REASON_BALANCE`). When a circuit closed, the downloader paid the first hop, and each hop kept a cut and passed the rest on. For a 50 MB download over three hops, the first relay got 250 MB of tokens and passed 150 MB on ([ConTrib §7.1](https://doi.org/10.1016/j.comnet.2021.108081)). Relays that didn't pass the payout on were blacklisted. Over three weeks, the lab's 48 exits logged 1.4 million rejections; the median rejected balance was −181.4 GB (§7.4). So it did push out heavy takers, but the inputs were self-reported.

### Why TrustChain-style ledgers stayed local

TrustChain's half-blocks gave per-transaction consensus between two parties ("consensus is reached among participants of a specific transaction instead of consensus on a global level", [§4](https://devos50.github.io/assets/pdf/1-s2.0-S0167739X17318988-main.pdf#page=3)). This is the same insight Dither's [coupling chapter](/docs/stack/02-coupling.html) cites from Guerraoui et al.: single-owner payments need no global consensus. Tribler's experience adds that cross-party *visibility* is the weak point. Detection works only if records reach a checker before the cheater moves on, and the crawler itself missed data due to churn ([deployment-first §III-C](https://arxiv.org/pdf/2301.04508#page=4)).

### Out-of-date or uncertain points

- The ctrl.blog review covers v7.10 (2021). Its points on hop defaults and plaintext search still match the v8.4.3 code linked above. Its point on the torrent checker leaking lookups may be stale (`?`).
- The forum's "2–10× slower" figure is a support answer, not a measurement (`†`).
- The 2019 TorrentFreak report that the lab bought 14.4 PB of bandwidth for its exits ([TorrentFreak](https://torrentfreak.com/university-buys-14-4-petabyte-bandwidth-to-boost-anonymous-torrent-client-190131/)) is secondary; how many exits the lab runs today is unpublished (`?`).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (random circuits) | 0 · ½(1-round search) · ½(exit bottleneck) | exits picked at random with no latency model; keyword search is one round to 20 random peers, but anonymous throughput is capped by a small volunteer exit pool that doesn't grow with users |
| D2 Adaptive privacy | ◐ 50% (0–3 hop slider) | ½(1-hop default) · ½(search in clear) · ½(per-download hops) | onion circuits default to one hop, so the exit sees your IP and torrent; downloads are tunneled but keyword search goes out unencrypted; per-download 0–3 hop slider with no trust-boundary targeting |
| D3 Apps & light clients | ◐ 45% (static torrents) | 0 · ½(while seeded) · 1 | files only since channels were removed in 2023; content stays up only while seeders are online; peers hold only what they download |
| D4 Verification | ◐ 35% (piece hashes) | 1 · 0 · 0 | BitTorrent piece hashes verify content; metadata signatures are optional, health gossip is trusted, and the credit ledger was removed |
| D5 Coordination pressure | ◐ 45% (swarm barter + BT compat) | ½(per-swarm barter) · ½(needs global exits) · 0 · 1 | tit-for-tat inside swarms and relaying on by default but no credit system after the 2024 removal; anonymity depends on the global exit pool; fully BitTorrent-compatible |
| D6 Anti-capture | ◐ 35% (open swarms) | ½(lab bootstrap + exits) · 0 · 0 · 1 | hard-coded TU Delft bootstrap servers and a blacklistable exit pool; no Sybil defence or moderation ships; open torrents give zero lock-in |
