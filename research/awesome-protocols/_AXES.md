# Comparison Axes

Every file in `research/awesome-protocols/` scores a decentralized, peer-to-peer, or privacy network against the same seven axes lifted from what Dither has to achieve (not how Dither happens to build it). A project built completely differently from Dither can still score full marks, and a great single-purpose tool (like Tor or BitTorrent) can score low overall simply because it was never trying to solve all seven problems.

> **Draft rubric:** These axes and initial scores are a first pass ported from [`research/comparisons.md`](../comparisons.md) so the comparison site and pipeline work end-to-end. Expect the axes, clauses, and scores to evolve as we review them and survey more protocols.

| # | Axis | What Dither needs |
|---|---|---|
| **D1** | **Speed** | Fast enough for interactive apps, and getting faster as people join |
| **D2** | **Privacy** | Hides who talks to whom and what you look up, at a level each app picks |
| **D3** | **Persistence** | Data stays reachable while its owners sleep, without every phone holding everything |
| **D4** | **Incentives** | Every resource someone spends on the network gets paid for |
| **D5** | **Sybil & moderation** | Fake identities are costly and groups judge collectively, with no single king |
| **D6** | **No center** | Nothing central to seize: no directory, no DNS root, no hosted servers, data checks itself |
| **D7** | **Apps** | A platform for any app, not one silo: shared mutable state with live updates |

## Rating key

Each axis splits into three clauses. Every clause scores `0` (not met), `½` (halfway or narrow), `1` (met), `?` (unsettled, scored 0), or `—` (does not apply, left out of the mean). The axis percentage is the weighted mean of applicable clauses (currently equal weights `1 · 1 · 1`).

- ✅ — 80% or more: meets what Dither needs on this axis
- ◐ — 25 to 79%: partial or narrower version
- ✗ — under 25%: does not meet it (design-only counts as `0` for external projects)
- **bold** — ahead of *Dither in theory* on that axis

## Clauses

| Axis | Clauses |
|---|---|
| **D1 Speed** | (a) routes follow measured latency and bandwidth · (b) lookups take few round trips · (c) capacity grows with users |
| **D2 Privacy** | (a) hides who talks to whom · (b) hides what you fetch or look up · (c) anonymity is a per-app dial |
| **D3 Persistence** | (a) reachable while the owner is offline · (b) rare data survives · (c) light devices hold only their share |
| **D4 Incentives** | (a) routing work is counted · (b) storage and bandwidth are paid · (c) a light device can pay in another resource |
| **D5 Sybil & moderation** | (a) Sybil accounting in the protocol · (b) moderation without one owner · (c) governance and forks |
| **D6 No center** | (a) no central directory or identity root · (b) no hosted servers needed · (c) data verifies against its hash |
| **D7 Apps** | (a) shared mutable state · (b) live updates fan out · (c) any app, not one silo |

## Where Dither could get, in theory

**This is not what Dither has.** Each clause scores what the current design docs argue Dither could reach; where the design itself admits a gap (e.g., rare-data persistence on trail search alone, or live update fan-out not yet specified), the theoretical row stops short too.

<!-- BEGIN:DITHER_THEORY -->
| Axis | Dither in theory | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ✅ 100% (latency coords) | 1 · 1 · 1 | latency-coordinate routing + directional trail search + every peer contributes capacity |
| D2 Privacy | ✅ 83% (DAR + dial) | 1 · ½ · 1 | onion/garlic routing with per-app dial; latency coordinates leak coarse geography |
| D3 Persistence | ✅ 83% (storage market) | 1 · ½ · 1 | paid stranger storage for offline owners; rare unpaid data still lacks a guarantee on trail search |
| D4 Incentives | ✅ 100% (market) | 1 · 1 · 1 | cross-network contribution accounting and resource market for routing, storage, and compute |
| D5 Sybil & moderation | ✅ 100% (n_eff) | 1 · 1 · 1 | correlation-based independence weighting (n_eff), collective judgment, and survivable forks |
| D6 No center | ✅ 100% (hash DAG) | 1 · 1 · 1 | no directory authorities or hosted servers; immutable hash-linked DAG verified locally |
| D7 Apps | ✅ 83% (RHL links) | 1 · ½ · 1 | general app platform with signed mutable hash links; live subscription fan-out still to be designed |
<!-- END:DITHER_THEORY -->

## Where Dither is today

What actually runs in `libdither` as of commit `6f9663b9c60f` (2026-12-01): a Rust routing simulator and a Noise-encrypted TCP node. (`dither-chat` is a separate self-hosted bridge client, not running on Dither's P2P protocol yet.)

<!-- BEGIN:DITHER_TODAY -->
| Axis | Dither today | Clauses | Why |
|---|:--:|---|---|
| D1 Speed | ✗ 17% (simulated) | ½ · 0 · 0 | coordinate routing runs in simulation only; no live lookup or network |
| D2 Privacy | ✗ 17% (simulated) | ½ · 0 · 0 | Noise-encrypted links and simulated routing; no live onion routing |
| D3 Persistence | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
| D4 Incentives | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
| D5 Sybil & moderation | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
| D6 No center | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
| D7 Apps | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
<!-- END:DITHER_TODAY -->
