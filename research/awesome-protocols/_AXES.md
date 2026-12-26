# Comparison Axes

Every file in `research/awesome-protocols/` scores a decentralized, peer-to-peer, or privacy network against the same six axes lifted from what Dither has to achieve (not how Dither happens to build it). Dither's chosen mechanisms sit in the unscored `Approach` table in [`_SCORES.md`](./_SCORES.md#approach-unscored) and in the `(how-tags)`, so a project built nothing like Dither can still score full marks — and a great single-purpose tool (like Tor or BitTorrent) can score low overall simply because it was never trying to solve all six problems.

## The one-sentence version of Dither

Move data fast (**D1**) with privacy you can dial across trust boundaries (**D2**), run general offline-friendly apps on light devices (**D3**) where fetched data and delegated work check themselves (**D4**), driven by local mutual coordination pressure that merges cleanly outward (**D5**) while anti-capture rules stop that pressure from centralizing (**D6**).

| # | Axis | What the goal requires |
|---|---|---|
| **D1** | **Speed & scale** | Fast enough for interactive apps, and getting bigger/faster as people join |
| **D2** | **Adaptive privacy** | Hides who talks to whom and what you fetch, while letting you dial privacy down with trusted peers/apps for speed |
| **D3** | **Apps & light clients** | General live apps whose history stays reachable offline, without phones holding everything |
| **D4** | **Verification** | Check fetched data, mutable state, and delegated work yourself instead of trusting servers or strangers |
| **D5** | **Coordination pressure** | Local mutual forces that drive peers to supply resources, merge clusters outward, and bridge existing platforms |
| **D6** | **Anti-capture** | Stops coordination pressure from collapsing into a landlord, whale, puppet army, or mod-king |

## Rating key

Each axis splits into three or four weighted clauses (see [Grading](#grading-clauses-and-weights) below). Every clause scores `0` (not met), `½(route)` (halfway or narrow — must name the specific half-credit condition taken; bare `½` is rejected by `scripts/awesome-protocols.py`), `1` (met), `?` (unsettled, scored 0), or `—` (does not apply, left out of the mean and the remaining weights renormalize).

- ✅ — 80% or more: meets what Dither needs on this axis
- ◐ — 25 to 79%: partial or narrower version
- ✗ — under 25%: does not meet it (design-only counts as `0` for external projects)
- **bold** — ahead of *Dither in theory* on that axis

## Grading: clauses and weights

| Axis | Clauses |
|---|---|
| **D1 Speed & scale** | (a) **latency/bandwidth-aware routing & placement** — routes and placement follow real network topology, not random hops (weight 35) · (b) **low-round-trip lookup** — finding content or peers avoids slow iterative global DHT walks (weight 35) · (c) **capacity scales with users** — more participants add bandwidth/storage capacity rather than a central server bill (weight 30) |
| **D2 Adaptive privacy** | (a) **hides who talks to whom** — outsiders and relays cannot link sender and receiver (weight 35) · (b) **hides what you fetch or look up** — queries and content requests aren't broadcast in the clear (weight 35) · (c) **tunable dial per app or trust boundary** — apps and trusted local clusters can trade anonymity for speed instead of one fixed setting (weight 30) |
| **D3 Apps & light clients** | (a) **general mutable apps with live updates** — arbitrary interactive apps with shared mutable state and live fan-out, not files-only or one silo (weight 40) · (b) **async offline reachability** — data and messages stay reachable when owners sleep, without overlapping uptime (weight 30) · (c) **light devices hold only their share** — phones don't carry the entire community or network archive (weight 30) |
| **D4 Verification** | (a) **static content checks itself** — fetched blobs verify cryptographically against their hash (weight 35) · (b) **mutable state & history verify locally** — readers verify state transitions, authorship, and ordering without trusting a replica or server (weight 35) · (c) **untrusted code & delegated work are verifiable** — running third-party code or offloading compute/indexing is sandboxed, proved, or challengeable (weight 30) |
| **D5 Coordination pressure** | (a) **in-protocol mutual resource pressure** — routing, storage, and compute are driven by built-in reciprocity or economic incentives rather than pure altruism or outside subsidies, including for light devices (weight 35) · (b) **local-first mutualism** — a small group operates usefully while adversarial to the outside, with no global consensus or registry (weight 25) · (c) **gradual, reversible merging** — separate clusters couple and merge into larger networks as mutual surplus grows, without a flag day (weight 25) · (d) **bridging / transition ramp** — can interoperate with or wrap existing protocols/platforms so adoption is incremental (weight 15) |
| **D6 Anti-capture** | (a) **no structural chokepoint** — no central directory authority, DNS root, or required hosted landlord can censor or pull the plug (weight 30) · (b) **Sybil & concentration resistance** — fake identities don't multiply influence, and wealth or hub centrality can't become an uncontestable monopoly (weight 30) · (c) **collective moderation & governance** — communities moderate and change rules without a single owner/mod-king (weight 20) · (d) **cheap exit & survivable forks** — portable data, identity, and group state cap what any hub or moderator can extract (weight 20) |

## Where Dither could get, in theory

**This is not what Dither has.** Each clause scores what the current design docs argue Dither could reach. Where a design doc itself flags an open problem (`⚠️`) or leaves a mechanism unspecified, the theoretical row stops short too. Every external project is graded on what ships today, so "ahead of Dither" means ahead of this row.

<!-- BEGIN:DITHER_THEORY -->
| Axis | Dither in theory | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✅ 100% (latency coords) | 1 · 1 · 1 | latency-coordinate routing + directional trail search + every peer contributes capacity |
| D2 Adaptive privacy | ✅ 82% (DAR + dial) | 1 · ½(coord leak) · 1 | onion/garlic routing with per-app and trust-boundary dial; latency coordinates leak coarse geography |
| D3 Apps & light clients | ✅ 80% (RHL + market) | ½(fan-out open) · 1 · 1 | general app platform with signed mutable hash links and offline stranger storage; live update fan-out not yet specified |
| D4 Verification | ✅ 100% (DAG + Disp) | 1 · 1 · 1 | immutable hash DAG, signed mutable links + gossip receipts, and Disp predicate/sampled/bisection verification ladder |
| D5 Coordination pressure | ✅ 82% (local market + merge) | ½(clearing open) · 1 · 1 · 1 | local-first zones, trade-driven cross-holdings, and adversarial bridging; clearing layer and pool-valuation bootstrap remain open |
| D6 Anti-capture | ✅ 85% (n_eff + cheap exit) | 1 · ½(estimator open) · 1 · 1 | no chokepoints, collective governance, and survivable forks; correlation-decomposition estimator (n_eff) remains an open problem |
<!-- END:DITHER_THEORY -->

### The arguments

Each clause's epistemic strength: **pinned** (runs in code, tests, or simulator), **designed** (written down in the spec or stack docs), or **open** (admitted gap — score stops short).

- **D1 Speed & scale (100%):** (a) latency-coordinate routing + world model ([02-routing.md](../dither/02-routing.md), simulated in `node/` — **pinned in sim / designed**); (b) Directional Trail Search ([directional-trail-search.md](../dither/directional-trail-search.md) — **designed**); (c) every peer is a potential relay/storer under contribution accounting (**designed**; ISP load-balancing conflicts remain WIP).
- **D2 Adaptive privacy (82%):** (a) onion, garlic, multi-path, and pool routing via HORNET-style setup ([02-routing.md](../dither/02-routing.md) — **designed**); (b) `½(coord leak)` — trail search runs over anonymous routes, but latency coordinates leak coarse geography (explicitly accepted in `02-routing.md` §Usage, and predictive-materialization query privacy is flagged `⚠️` in [01-agent.md](../stack/01-agent.md)); (c) explicit per-app latency/bandwidth/cost/anonymity targets and lower overhead inside trusted clusters (**designed**).
- **D3 Apps & light clients (80%):** (a) `½(fan-out open)` — general app platform with signed mutable Reverse Hash Lookup links is designed ([reverse-hash-lookup.md](../dither/reverse-hash-lookup.md)), but live update fan-out (like leased subscription trees) is not yet specified (**open**); (b) stranger storage keeps archives reachable while laptops sleep ([03-market.md](../stack/03-market.md) — **designed**); (c) selective caching and materialization policies let phones hold only their share ([01-agent.md](../stack/01-agent.md) — **designed**).
- **D4 Verification (100%):** (a) immutable hash-linked DAG (**designed**); (b) signed mutable hash links + gossip receipt timestamps ([02-coupling.md](../stack/02-coupling.md) — **designed**); (c) certainty-per-cost ladder via [Disp](https://disp-lang.net) predicates, sampled k-replication, and trace bisection ([01-agent.md](../stack/01-agent.md) — **designed**; Disp runs separately as a self-hosted native compiler, with an initial spec/scorer foundation in `protocol/`).
- **D5 Coordination pressure (82%):** (a) `½(clearing open)` — unified resource market and demurrage pool shares are designed ([03-market.md](../stack/03-market.md), [04-money.md](../stack/04-money.md)), but the clearing layer, thin-boundary quote manipulation, and pool-valuation bootstrap are flagged `⚠️` (**open**); (b) local-first zones and pairwise coupling with no global consensus ([02-coupling.md](../stack/02-coupling.md) — **designed**); (c) trade-driven cross-holdings and typed session coercions merge networks gradually ([04-money.md](../stack/04-money.md), [07-evolution.md](../stack/07-evolution.md) — **designed**); (d) adversarial interoperability ([interoperability.md](../dither/interoperability.md) — **designed**, with `dither-chat` already bridging 7 platforms on the client side).
- **D6 Anti-capture (85%):** (a) no directory authorities, DNS root, or hosted landlords (**designed**); (b) `½(estimator open)` — independence weighting (`n_eff`), demurrage, and contestability rent-tax are designed ([05-immune.md](../stack/05-immune.md), [contestability.md](../stack/notes/contestability.md)), but the core correlation-decomposition estimator (resisting Sybil halo inflation without rewarding performative disagreement) is explicitly flagged `⚠️` across chapters 5, 6, and contestability (**open**); (c) slow-market evidence + `n_eff`-weighted quadratic voting + blind resolution ([06-governance.md](../stack/06-governance.md) — **designed**); (d) portable logs, split cap-table treasury, and content-addressed archive keep exit cheap ([07-evolution.md](../stack/07-evolution.md) — **designed**).

## Where Dither is today

What actually runs in `libdither` as of commit `ac241ac49f20` (2026-12-25): a Rust routing simulator, a Noise-encrypted TCP node, and an initial kernel-verified Disp spec/scorer foundation under `protocol/`. (`dither-chat` is a separate self-hosted bridge client, not running on Dither's P2P protocol yet, and `protocol/` is spec/scoring only with no live network verification yet.)

<!-- BEGIN:DITHER_TODAY -->
| Axis | Dither today | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (simulated) | ½(sim only) · 0 · 0 | coordinate routing runs in simulation only; no live lookup or network |
| D2 Adaptive privacy | ✗ 18% (Noise + sim) | ½(Noise + sim) · 0 · 0 | Noise-encrypted TCP links and simulated routing; no live onion routing |
| D3 Apps & light clients | ✗ 0% (designed) | 0 · 0 · 0 | design docs only |
| D4 Verification | ✗ 0% (designed) | 0 · 0 · 0 | design docs plus an initial kernel-verified Disp spec/scorer foundation in protocol/; no live verification yet |
| D5 Coordination pressure | ✗ 0% (designed) | 0 · 0 · 0 · 0 | design docs only in libdither (dither-chat bridge client is separate) |
| D6 Anti-capture | ✗ 0% (designed) | 0 · 0 · 0 · 0 | design docs only |
<!-- END:DITHER_TODAY -->
