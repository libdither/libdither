# Awesome Decentralized Protocols — Comparison Index

A structured, primary-source comparison of decentralized, peer-to-peer, and privacy networks against the six axes Dither has to get right. See [`_AXES.md`](./_AXES.md) for the rubric, clauses, and where Dither stands in theory vs. today, and [`_SCORES.md`](./_SCORES.md) for the single-source-of-truth clause table.

> **40-protocol primary-source survey (December 2026):** Covers routing & privacy overlays, storage & resource markets, local-first & agent-centric platforms, private messaging & darknets, and federated/economic/identity baselines. Every score is computed from [`_SCORES.md`](./_SCORES.md).

## Master Scorecard

<!-- BEGIN:MASTER_TABLE -->
| Project | D1 Speed & scale | D2 Adaptive privacy | D3 Apps & light clients | D4 Verification | D5 Coordination pressure | D6 Anti-capture | Avg |
|---|:---:|:---:|:---:|:---:|:---:|:---:|---:|
| *Dither in theory* | ✅ 100% | ✅ 82% | ✅ 80% | ✅ 100% | ✅ 82% | ✅ 85% | 88% |
| *Dither today* | ✗ 18% | ✗ 18% | ✗ 0% | ✗ 0% | ✗ 0% | ✗ 0% | 6% |
| [**Tor**](./tor.md) | ✗ 18% | ◐ 52% | ◐ 29% | ✗ 0% | ✗ 15% | ✗ 15% | 22% |
| [**I2P**](./i2p.md) | ◐ 32% | **✅ 85%** | ◐ 29% | ✗ 0% | ◐ 25% | ◐ 40% | 35% |
| [**Nym**](./nym.md) | ◐ 32% | ◐ 68% | ◐ 50% | ✗ 15% | ◐ 32% | ◐ 25% | 37% |
| [**Lokinet**](./lokinet.md) | ✗ 18% | **✅ 85%** | ◐ 29% | ✗ 0% | ◐ 32% | ◐ 30% | 32% |
| [**Veilid**](./veilid.md) | ◐ 32% | ✅ 82% | **✅ 85%** | ◐ 35% | ◐ 25% | ◐ 50% | 52% |
| [**Yggdrasil**](./yggdrasil.md) | ◐ 68% | ✗ 0% | ◐ 29% | ✗ 0% | ◐ 52% | ◐ 35% | 31% |
| [**Cjdns**](./cjdns.md) | ✅ 85% | ✗ 0% | ◐ 29% | ✗ 0% | ◐ 40% | ◐ 35% | 32% |
| [**GNUnet**](./gnunet.md) | ◐ 48% | ◐ 50% | ◐ 65% | ◐ 70% | ◐ 70% | ◐ 50% | 59% |
| [**Reticulum**](./reticulum.md) | ◐ 68% | ◐ 50% | ◐ 65% | ◐ 35% | ◐ 57% | ◐ 75% | 58% |
| [**BitTorrent**](./bittorrent.md) | ◐ 30% | ✗ 0% | ◐ 45% | ◐ 35% | ◐ 42% | ◐ 35% | 31% |
| [**IPFS**](./ipfs.md) | ◐ 32% | ✗ 0% | ◐ 65% | ◐ 68% | ◐ 52% | ◐ 60% | 46% |
| [**Filecoin**](./filecoin.md) | ◐ 32% | ✗ 0% | ◐ 65% | ✅ 85% | ◐ 25% | ◐ 50% | 43% |
| [**Arweave**](./arweave.md) | ◐ 68% | ✗ 0% | ✅ 80% | ◐ 68% | ◐ 25% | ◐ 60% | 50% |
| [**Ethereum Swarm**](./swarm.md) | ◐ 48% | ◐ 35% | ✅ 80% | ◐ 68% | ◐ 55% | ◐ 40% | 54% |
| [**Autonomi**](./autonomi.md) | ◐ 30% | ✗ 18% | ✅ 80% | ◐ 68% | ◐ 25% | ◐ 40% | 44% |
| [**Tahoe-LAFS**](./tahoe-lafs.md) | ◐ 50% | ◐ 50% | ✅ 80% | ◐ 68% | ◐ 62% | ◐ 50% | 60% |
| [**Tribler**](./tribler.md) | ◐ 32% | ◐ 50% | ◐ 45% | ◐ 35% | ◐ 45% | ◐ 35% | 40% |
| [**Freenet**](./freenet.md) | ◐ 50% | ✗ 0% | **✅ 100%** | ◐ 50% | ✗ 12% | ◐ 40% | 42% |
| [**Holochain**](./holochain.md) | ◐ 68% | ✗ 0% | ◐ 70% | ✅ 85% | ◐ 50% | ◐ 50% | 54% |
| [**Secure Scuttlebutt**](./scuttlebutt.md) | ◐ 32% | ✗ 18% | ◐ 65% | ◐ 70% | ◐ 38% | ◐ 75% | 50% |
| [**Willow**](./willow.md) | ◐ 32% | ✗ 18% | ◐ 65% | ◐ 52% | ◐ 38% | ◐ 55% | 43% |
| [**Hypercore**](./hypercore.md) | ◐ 48% | ✗ 18% | **✅ 100%** | ✅ 85% | ◐ 25% | ◐ 60% | 56% |
| [**Iroh**](./iroh.md) | ◐ 50% | ◐ 32% | **✅ 85%** | ◐ 52% | ◐ 45% | ◐ 35% | 50% |
| [**Urbit**](./urbit.md) | ◐ 68% | ✗ 18% | **✅ 85%** | ◐ 50% | ✗ 8% | ◐ 35% | 44% |
| [**Spritely Goblins**](./goblins.md) | ◐ 32% | ◐ 50% | ◐ 70% | ✗ 0% | ◐ 38% | ◐ 55% | 41% |
| [**Radicle**](./radicle.md) | ◐ 32% | ◐ 32% | ◐ 65% | ◐ 70% | ◐ 52% | ◐ 60% | 52% |
| [**Quiet**](./quiet.md) | ✗ 18% | ◐ 70% | ✗ 20% | ◐ 52% | ◐ 25% | ✗ 15% | 33% |
| [**Briar**](./briar.md) | ◐ 35% | **✅ 85%** | ◐ 35% | ◐ 70% | ◐ 45% | ◐ 40% | 52% |
| [**SimpleX**](./simplex.md) | ◐ 35% | ◐ 68% | ◐ 50% | ◐ 52% | ◐ 45% | ◐ 60% | 52% |
| [**Session**](./session.md) | ◐ 35% | ◐ 68% | ◐ 65% | ◐ 52% | ✗ 18% | ◐ 40% | 46% |
| [**Cwtch**](./cwtch.md) | ✗ 18% | **✅ 85%** | ◐ 35% | ◐ 52% | ◐ 25% | ◐ 35% | 42% |
| [**RetroShare**](./retroshare.md) | ◐ 32% | ◐ 50% | ◐ 50% | ◐ 52% | ◐ 45% | ◐ 75% | 51% |
| [**AT Protocol**](./atproto.md) | ◐ 70% | ✗ 0% | **✅ 100%** | ✅ 85% | ✗ 20% | ◐ 30% | 51% |
| [**Matrix**](./matrix.md) | ◐ 68% | ✗ 15% | **✅ 100%** | ◐ 35% | ◐ 52% | ◐ 35% | 51% |
| [**Nostr**](./nostr.md) | ◐ 52% | ◐ 32% | **✅ 100%** | ◐ 52% | ◐ 62% | ◐ 75% | 62% |
| [**ActivityPub**](./activitypub.md) | ◐ 68% | ✗ 0% | ✅ 80% | ✗ 18% | ◐ 52% | ◐ 35% | 42% |
| [**Circles**](./circles.md) | ◐ 35% | ✗ 0% | ✅ 80% | ✅ 85% | ◐ 70% | ◐ 50% | 53% |
| [**Monero**](./monero.md) | ✗ 18% | ◐ 50% | ◐ 30% | ✅ 85% | ◐ 25% | ◐ 60% | 45% |
| [**Ethereum**](./ethereum.md) | ✗ 18% | ✗ 15% | **✅ 100%** | ✅ 100% | ◐ 45% | ◐ 60% | 56% |
| [**Worldcoin**](./worldcoin.md) | ◐ 52% | ◐ 32% | ✅ 80% | ◐ 50% | ◐ 32% | ◐ 25% | 45% |
<!-- END:MASTER_TABLE -->

## Updating scores

Edit [`_SCORES.md`](./_SCORES.md) or any protocol write-up in this folder, then run:

```bash
python scripts/awesome-protocols.py --write
```

That recomputes all percentages and syncs:
1. `_SCORES.md` (`%` column)
2. `_AXES.md` (`Dither in theory` and `Dither today` tables)
3. Each protocol file's `<!-- BEGIN:SCORECARD -->` table
4. This index (`<!-- BEGIN:MASTER_TABLE -->`)
5. `research/comparisons.md` (rendered in the mdBook docs at `/docs/comparisons.html`)
6. `website/data/compare.json` and `website/content/compare/` (the interactive `/compare/` matrix and `/compare/<slug>/` versus pages)
