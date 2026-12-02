# Awesome Decentralized Protocols — Comparison Index

A structured, primary-source comparison of decentralized, peer-to-peer, and privacy networks against the six axes Dither has to get right. See [`_AXES.md`](./_AXES.md) for the rubric, clauses, and where Dither stands in theory vs. today, and [`_SCORES.md`](./_SCORES.md) for the single-source-of-truth clause table.

> **Draft pass:** Only the six protocols ported from [`research/comparisons.md`](../comparisons.md) are populated so far. The axes, clauses, and scores are a starting point to iterate on before surveying more protocols.

## Master Scorecard

<!-- BEGIN:MASTER_TABLE -->
| Project | D1 Speed & scale | D2 Adaptive privacy | D3 Apps & light clients | D4 Verification | D5 Coordination pressure | D6 Anti-capture | Avg |
|---|:---:|:---:|:---:|:---:|:---:|:---:|---:|
| *Dither in theory* | ✅ 100% | ✅ 82% | ✅ 80% | ✅ 100% | ✅ 82% | ✅ 85% | 88% |
| *Dither today* | ✗ 18% | ✗ 18% | ✗ 0% | ✗ 0% | ✗ 0% | ✗ 0% | 6% |
| [**BitTorrent**](./bittorrent.md) | ◐ 30% | ✗ 0% | ◐ 45% | ◐ 35% | ◐ 42% | ◐ 35% | 31% |
| [**Tor**](./tor.md) | ✗ 18% | ◐ 52% | ◐ 29% | ✗ 0% | ✗ 15% | ✗ 15% | 22% |
| [**I2P**](./i2p.md) | ◐ 32% | **✅ 85%** | ◐ 29% | ✗ 0% | ◐ 25% | ◐ 40% | 35% |
| [**Freenet**](./freenet.md) | ◐ 50% | ✗ 0% | **✅ 100%** | ◐ 50% | ✗ 12% | ◐ 40% | 42% |
| [**Quiet**](./quiet.md) | ✗ 18% | ◐ 70% | ✗ 20% | ◐ 52% | ◐ 25% | ✗ 15% | 33% |
| [**AT Protocol**](./atproto.md) | ◐ 70% | ✗ 0% | **✅ 100%** | ✅ 85% | ✗ 20% | ◐ 30% | 51% |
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
