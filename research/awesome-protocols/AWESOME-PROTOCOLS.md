# Awesome Decentralized Protocols — Comparison Index

A structured, primary-source comparison of decentralized, peer-to-peer, and privacy networks against the seven axes Dither has to get right. See [`_AXES.md`](./_AXES.md) for the rubric, clauses, and where Dither stands in theory vs. today, and [`_SCORES.md`](./_SCORES.md) for the single-source-of-truth clause table.

> **Draft pass:** Only the six protocols ported from [`research/comparisons.md`](../comparisons.md) are populated so far. The axes, clauses, and scores are a starting point to iterate on before surveying more protocols.

## Master Scorecard

<!-- BEGIN:MASTER_TABLE -->
| Project | D1 Speed | D2 Privacy | D3 Persistence | D4 Incentives | D5 Sybil & moderation | D6 No center | D7 Apps | Avg |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---:|
| *Dither in theory* | ✅ 100% | ✅ 83% | ✅ 83% | ✅ 100% | ✅ 100% | ✅ 100% | ✅ 83% | 93% |
| *Dither today* | ✗ 17% | ✗ 17% | ✗ 0% | ✗ 0% | ✗ 0% | ✗ 0% | ✗ 0% | 5% |
| [**BitTorrent**](./bittorrent.md) | ◐ 33% | ✗ 0% | ◐ 50% | ✗ 17% | ✗ 0% | ✅ 83% | ✗ 0% | 26% |
| [**Tor**](./tor.md) | ✗ 17% | ◐ 50% | ✗ 0% | ✗ 0% | ✗ 17% | ◐ 25% | ◐ 33% | 20% |
| [**I2P**](./i2p.md) | ◐ 33% | ✅ 83% | ✗ 0% | ✗ 17% | ✗ 17% | ◐ 75% | ✗ 17% | 35% |
| [**Freenet**](./freenet.md) | ◐ 50% | ✗ 0% | ✅ 83% | ✗ 0% | ✗ 17% | ◐ 67% | **✅ 100%** | 45% |
| [**Quiet**](./quiet.md) | ✗ 17% | ◐ 67% | ✗ 0% | ✗ 0% | ✗ 17% | ◐ 50% | ◐ 50% | 29% |
| [**AT Protocol**](./atproto.md) | ◐ 67% | ✗ 0% | ✅ 83% | ✗ 0% | ◐ 50% | ◐ 33% | **✅ 100%** | 48% |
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
