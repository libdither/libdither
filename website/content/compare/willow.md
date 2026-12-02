---
title: "Willow vs Dither"
projectSlug: "willow"
projectName: "Willow"
kind: "3D sync data store"
status: "specs + Rust library, little deployment"
weight: 21
---

## What it is

[Willow](https://willowprotocol.org/#willow) is a family of specs for syncing data stores between peers, written by the people behind [Earthstar](https://earthstar-project.org/) (an older offline-first JS database). Willow "started out as a reimagining of Earthstar", and Earthstar v11 is being rebuilt on top of it ([comparison page](https://willowprotocol.org/more/willow_compared/#compare_es)). It is not a network: there is no routing, no peer discovery, and no global anything. It is a data model, a permission system, and protocols for two peers who already found each other to exchange exactly the data they share.

The pieces:

- **[Data Model](https://willowprotocol.org/specs/data-model/#data_model)** (Final). Each [Entry](https://willowprotocol.org/specs/data-model/#Entry) sits at a point in three dimensions inside a namespace: a *subspace* (usually one author's key), a hierarchical *path* (like a file path), and a claimed *timestamp*. It names a payload by its hash and length. A newer entry overwrites every older entry in the same subspace whose path it is a prefix of ([prefix pruning](https://willowprotocol.org/specs/data-model/#prefix_pruning)): "think of it as overwriting a directory in a file system with an empty file". The overwritten data is actually gone, not tombstoned. Stores form a join-semilattice ([store join](https://willowprotocol.org/specs/data-model/#store_join)), so any merge order gives the same result.
- **[Meadowcap](https://willowprotocol.org/specs/meadowcap/#meadowcap)** (Final). Read and write capabilities that can be delegated down a signed chain, each step narrowed to a smaller [Area](https://willowprotocol.org/specs/grouping-entries/#Area) (subspace, path prefix, time range). Namespaces are either [communal](https://willowprotocol.org/specs/meadowcap/#communal_namespace) (each author owns their own subspace, no root authority) or [owned](https://willowprotocol.org/specs/meadowcap/#owned_namespace) (one key owns everything and hands out access).
- **Sync protocols.** [Confidential Sync](https://willowprotocol.org/specs/confidential-sync/#willow_confidential_sync) (formerly WGPS, the "General Purpose Sync Protocol", [renamed Oct 2025](https://willowprotocol.org/more/changes/#changes)) reconciles the overlap of two peers' interests with 3D range-based set reconciliation and hides interests from peers who lack read access via [Private Interest Overlap](https://willowprotocol.org/specs/pio/#private_interest_overlap) detection. It is now a Proposal with design "paused" in favor of the simpler [Willow Transfer Protocol (WTP)](https://willowprotocol.org/specs/wtp/#wtp_spec) (Proposal as of 16.10.2026), which supports one-shot or live requests and [region-based set reconciliation](https://willowprotocol.org/specs/rbsr/#region_based_set_reconciliation) but sends requests and capabilities "naively".
- **[Drop Format](https://willowprotocol.org/specs/drop-format/#willow_drop_format)** (formerly "Sideloading"). A single bytestring of entries plus verifiable payload slices that can travel by USB stick, email, or torrent.
- **[Willow'25](https://willowprotocol.org/specs/willow25/#willow25_spec)** (Proposal). The recommended parameters: Ed25519 keys for namespaces and subspaces, the WILLIAM3 hash from the Bab family, 4096-byte path limits, and an additive fingerprint for reconciliation.

### Earthstar, briefly

Earthstar is "a specification and JavaScript library for building connected applications owned and run by their users" ([homepage](https://earthstar-project.org/)): signed, path-addressed documents in small offline-first groups, synced live or by sneakernet, with optional self-hosted servers ([what is it](https://earthstar-project.org/docs/what-is-it); its pre-Willow format is [es.5](https://earthstar-project.org/specs/data-spec-es5)). Willow keeps that shape (path-addressed, per-author, newest-wins) and generalizes it into the 3D model, prefix deletion, Meadowcap, and private sync. Earthstar's core maintainer co-authors Willow ([comparison](https://willowprotocol.org/more/willow_compared/#compare_es)).

### Why three dimensions

Entries are points in (subspace × path × time), and every query, capability, and sync region is a box in that space ([grouping entries](https://willowprotocol.org/specs/grouping-entries/#grouping_entries); [3D storage](https://willowprotocol.org/more/3dstorage/#d3storage)). That single geometry does four jobs at once: a capability is a box you may write in, an interest is a box you want, sync reconciles the intersection of two boxes, and a store answers box queries. Region-based reconciliation splits a box by entry count rather than numerically, so lopsided data still splits evenly ([RBSR](https://willowprotocol.org/specs/rbsr/#rbsr)).

### How Private Interest Overlap works

After a Noise-style handshake, both peers share a random value; each salts its interest hashes with its own salt and checks the other's hashes against hashes it computes locally with the other's salt, so a peer can't just echo hashes back ([PIO](https://willowprotocol.org/specs/pio/#pio_pio)). A match on the hash of a path prefix reveals an overlap; the peer with the more specific interest announces it with a hash only a real holder could compute, and the other side then reveals its read capability. An outsider who guesses an interest learns only how many more-specific interests you have, not what they are ([adversary analysis](https://willowprotocol.org/specs/pio/#goals)).

### Where Willow agrees with Dither

No global consensus or registry; small groups first, with "a plurality of small, private networks alongside big, public ones" ([why Willow](https://willowprotocol.org/more/why_willow/#why_willow)); find people with shared interests "without broadcasting those interests to the world"; and let others "distribute data on your behalf without letting them know what that data *is*". These are close to Dither's local-first zones ([2 · Coupling](/docs/stack/02-coupling.html#from-pairs-to-a-neighborhood)) and paid blind storage ([3 · The Market](/docs/stack/03-market.html)).

### Process note

The [worm-blossom LLM policy](https://codeberg.org/worm-blossom/willow_rs/src/branch/main/LLM_POLICY.md) says the team does not use LLM tooling in protocol design or implementation. Not relevant to scoring; noted only because contributions from Dither's side would need to respect it.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (pairwise sync) | 0 · ½(no discovery) · ½(any replica serves) | no routing or peer discovery in scope, but sync reaches differences in log rounds and any peer holding an area can serve it |
| D2 Adaptive privacy | ✗ 18% (salted-hash PIO) | 0 · ½(old-WGPS PAI) · 0 | direct links expose IPs; interest hiding shipped only in stale willow-js while the current private sync is paused and WTP sends requests in the clear |
| D3 Apps & light clients | ◐ 65% (3D partial sync) | ½(pairwise streaming) · ½(self-run replicas) · 1 | general path-addressed store with live pairwise streaming but no fan-out layer; offline reach needs your own always-on peer or a drop file; light devices sync only their Areas |
| D4 Verification | ◐ 52% (Meadowcap signatures) | 1 · ½(claimed timestamps) · 0 | payloads verify against WILLIAM3 digests and every entry is capability-signed, but newest-wins trusts author-claimed timestamps with no completeness proofs; no verifiable compute |
| D5 Coordination pressure | ◐ 38% (independent namespaces) | 0 · 1 · ½(same-namespace join) · 0 | no resource incentives; namespaces run with no registry or authority; replicas of one namespace merge by lattice join but separate namespaces cannot couple; no bridges |
| D6 Anti-capture | ◐ 55% (keys + capabilities) | 1 · ½(subspace isolation) · 0 · ½(namespace-bound signatures) | no required server or directory; fake authors cannot overwrite others' subspaces; owned namespaces have a fixed owner and no collective moderation; forking means re-signing into a new namespace |
