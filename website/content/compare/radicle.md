---
title: "Radicle vs Dither"
projectSlug: "radicle"
projectName: "Radicle"
kind: "P2P Git code forge"
status: "live, transport fix pending"
weight: 25
---

## What it is

[Radicle](https://radicle.dev/guides/protocol#introduction) is a peer-to-peer replacement for GitHub-style forges. Its current protocol generation is called **Heartwood** ([RIP-1](https://radicle.network/nodes/seed.radicle.dev/rad:z3trNYnLWS11cJWC6BbxDs5niGo82/tree/0001-heartwood.adoc)), with a Rust reference implementation ([`heartwood`](https://github.com/radicle-dev/heartwood), mirrored on GitHub). The pieces:

- **Every user runs a node.** A node is identified by an [Ed25519 key written as a `did:key`](https://radicle.dev/guides/protocol#node-identifiers-nids), created offline with no registration. It stores the repositories it chooses to [seed](https://radicle.dev/guides/protocol#seeding-repositories); cloning a repository also seeds it.
- **Repositories are plain Git, plus a signed identity.** Each repository starts from an [identity document](https://radicle.dev/guides/protocol#identity-document) (name, default branch, a list of **delegates**, and a signature **threshold**); the [Repository ID](https://radicle.dev/guides/protocol#repository-identifier-rid) is the hash of its first version. Every peer gets its own [Git namespace](https://radicle.dev/guides/protocol#storage-layout) (a "soft fork") inside one shared object store, and [signs all its refs](https://radicle.dev/guides/protocol#signed-refs) as one `refs/rad/sigrefs` blob, so a clone is [self-certifying](https://radicle.dev/guides/protocol#self-certifying-repositories): no trusted host needed.
- **Canonical branches come from a delegate quorum.** There is no central `main`. A commit becomes canonical when [`threshold` of the delegates have pushed it](https://radicle.dev/guides/protocol#canonical-branches); since 2025, [canonical reference rules](https://radicle.dev/2025/08/12/canonical-references.html#a-quick-guide-to-canonical-references) extend this to any ref pattern (e.g. release tags needing 2 of 3 maintainers). Changing the delegates or threshold itself needs signatures meeting the *previous* document's threshold ([RIP-2, Verification](https://radicle.network/nodes/seed.radicle.dev/rad:z3trNYnLWS11cJWC6BbxDs5niGo82/tree/0002-identity.adoc)).
- **Issues and patches live in the repo as Collaborative Objects (COBs).** Each COB is a [DAG of signed Git commits](https://radicle.dev/guides/protocol#concurrency--consistency), one commit per change; syncing two peers just unions their commit graphs, and state is rebuilt by replaying the DAG in topological order (ties broken by commit hash). The code calls them ["graphs of CRDTs"](https://github.com/radicle-dev/heartwood/blob/7ba9e5b6f1873f04cb53ccabdc0edc76b4bdd238/crates/radicle-cob/src/lib.rs#L5-L6) and [rejects unsigned changes](https://github.com/radicle-dev/heartwood/blob/7ba9e5b6f1873f04cb53ccabdc0edc76b4bdd238/crates/radicle-cob/src/backend/git/change.rs#L78-L81). Issue, patch and identity types ship built in; anyone can [define new COB types](https://radicle.dev/guides/protocol#extending-cobs) under their own namespace (`com.acme.task`).
- **Gossip, then Git fetch.** Nodes exchange three signed [gossip messages](https://radicle.dev/guides/protocol#gossip-protocol): node announcements (addresses), inventory announcements (which repos a node seeds), and ref announcements (new signed refs, sent only to interested peers). Every node keeps the [whole repo→seed routing table](https://radicle.network/nodes/seed.radicle.dev/rad:z3trNYnLWS11cJWC6BbxDs5niGo82/tree/0001-heartwood.adoc) locally (RIP-1, "Routing"), then pulls data with the [ordinary Git fetch protocol](https://radicle.dev/guides/protocol#replication-via-git) multiplexed over the same connection. New nodes start from two team-run [bootstrap nodes](https://radicle.dev/guides/protocol#bootstrap-nodes), `iris` and `rosa`.
- **Seed nodes keep things online.** Because laptops sleep, the network relies on [always-on seed nodes](https://radicle.dev/guides/seeder#the-need-for-seed-nodes), either permissive (replicate everything, like `iris`) or selective ([seeding policies](https://radicle.dev/guides/seeder#seeding-policies)). Since June 2026 the non-profit behind Radicle also sells hosted always-on nodes ([radicle.garden](https://radicle.dev/2026/06/02/announcing-radicle-garden.html)).
- **Optional Tor and I2P.** Nodes can run as [Tor onion services](https://radicle.dev/guides/user#4-embracing-the-onion), in "mixed" (only `.onion` peers via Tor) or [full proxy](https://radicle.dev/guides/user#full-proxy-mode) mode; [I2P hostnames arrived in 1.9.0](https://radicle.dev/2026/05/19/radicle-1.9.0.html#introducing-i2p-support).

### Scoring notes

- **D1:** lookups are local table reads (`½(capped full table)` because the table is global and inventories truncate at 2,973). Capacity partly grows with users since cloning seeds (`½(cloners seed)`), but always-on availability still comes from a handful of seeds.
- **D2:** `½(opt-in Tor)` for hiding IPs when a node runs behind Tor; fetch interest is broadcast in signed inventory announcements (0). The dial is node-wide Tor modes; the per-repo private allow-list dial is currently broken.
- **D3:** COBs are extensible but scoped to a Git repository and its tooling (`½(repo-scoped COBs)`). Offline reachability is met through permissive and paid seeds. Light devices store only the repos they seed, but every node holds the global routing table (`½(global routing table)`).
- **D4:** Git hashes plus signed refs, threshold-signed identity history, and signed COB changes verify locally. Nothing verifies delegated work (CI results are reported, not proven).
- **D6:** bootstrap nodes and team-run permissive seeds are soft chokepoints; delegate key lists block fake identities from gaining influence over a repo but not at the network layer.

### Lineage

Heartwood replaced the earlier Radicle Link protocol; the team [moved from QUIC to a Noise-based wire protocol](https://x.com/radicle/status/1648336186862194693) partly to allow Tor. Radicle borrows its gossip design from Secure Scuttlebutt and the Lightning Network ([protocol guide](https://radicle.dev/guides/protocol#peer-to-peer-protocol)) and its verification model from The Update Framework ([signed refs](https://radicle.dev/guides/protocol#signed-refs)). The RAD token launched on Ethereum in [February 2021](https://twitter.com/radicle/status/1362418650720911362) as a governance token for the treasury now run as Radworks. In 2026 Radicle [moved domains](https://radicle.dev/2026/04/23/domain-move.html) from `radicle.xyz` to `radicle.dev` / `radicle.network` after several ISPs blocked the old domain, which the team believes was over content shown on its web explorer.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (gossiped seed table) | 0 · ½(capped full table) · ½(cloners seed) | latency-blind unstructured gossip where every node stores the whole repo-to-seed table (inventories truncate at 2,973 repos) and cloners seed, but uptime rests on a few always-on seeds |
| D2 Adaptive privacy | ◐ 32% (opt-in Tor) | ½(opt-in Tor) · 0 · ½(node-wide Tor modes) | the Noise transport has never actually encrypted and signed inventories broadcast what each node seeds, while optional Tor/I2P modes hide IPs node-wide |
| D3 Apps & light clients | ◐ 65% (extensible COBs) | ½(repo-scoped COBs) · 1 · ½(global routing table) | signed CRDT issues, patches and custom COB types live inside Git repos, permissive and paid seeds serve sleeping owners, and every node still keeps the global routing table |
| D4 Verification | ◐ 70% (self-certifying repos) | 1 · 1 · 0 | Git hashes, signed refs, threshold-signed identity history and signed COB changes all verify locally, but CI and delegated work are unverified |
| D5 Coordination pressure | ◐ 52% (Git-native, unpaid) | 0 · 1 · ½(soft-fork namespaces) · 1 | no hosting incentives exist (RAD seed rewards are unshipped), groups run selective seeds with no global consensus, forks merge back by patch, and plain Git keeps GitHub mirrors and CI working |
| D6 Anti-capture | ◐ 60% (delegate quorums) | ½(bootstrap seeds) · ½(delegate key lists) · ½(per-repo quorum) · 1 | team-run bootstrap and permissive seeds are soft chokepoints, explicit m-of-n delegate sets resist fake keys per repo but not network-wide, and Git namespaces make forks and exit free |
