---
title: "Tahoe-LAFS vs Dither"
projectSlug: "tahoe-lafs"
projectName: "Tahoe-LAFS"
kind: "capability-secured storage grid"
status: "maintained, v1.20.0 (Dec 2024)"
weight: 16
---

## What it is

[Tahoe-LAFS](https://tahoe-lafs.readthedocs.io/en/latest/about-tahoe.html#what-is-tahoe-lafs) (Least-Authority File Store) is a distributed storage system from 2007–2008, built by allmydata.com as the back end of a commercial backup service ([Wilcox-O'Hearn & Warner, StorageSS '08](https://papers.agoric.com/assets/pdf/papers/tahoe-the-least-authority-filesystem.pdf#page=1), [DOI](https://doi.org/10.1145/1456469.1456474)). It is not an overlay network. It is a **grid**: a set of storage servers you choose, plus a client ("gateway") on your own machine that encrypts, erasure-codes, and checks everything. Its motto is **provider-independent security**: "[The service provider never has the ability to read or modify your data in the first place](https://tahoe-lafs.readthedocs.io/en/latest/about-tahoe.html#what-is-provider-independent-security)". You rely on servers only for availability.

How it works, bottom up:

- **Erasure coding.** Each file is encrypted, cut into segments, and each segment is [Reed-Solomon-coded](https://papers.agoric.com/assets/pdf/papers/tahoe-the-least-authority-filesystem.pdf#page=2) (the `zfec` library) into `N` shares, any `k` of which rebuild it. Defaults are [3-of-10, and an upload only counts as done if shares land on at least 7 distinct servers](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#server-selection) ("servers of happiness"). Merkle trees over ciphertext and shares let a reader [check each segment as it streams in](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#file-encoding).
- **Capabilities ("caps") as keys.** A file's name *is* its access right: a short string holding the decryption key and a hash that pins the content. Holding it is the permission; there are no accounts or ACLs. Caps come in [one-way tiers](https://tahoe-lafs.readthedocs.io/en/latest/specifications/uri.html#tahoe-uris): a **write-cap** yields a **read-cap**, which yields a **verify-cap**, never the reverse. The verify-cap lets someone [check, and with the repairer, regenerate missing shares without being able to decrypt](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#file-repairer).
- **Immutable files (CHK).** `URI:CHK:<key>:<UEB hash>:<k>:<N>:<size>` ([spec](https://tahoe-lafs.readthedocs.io/en/latest/specifications/uri.html#chk-uris)). The key is a hash of the content plus a per-client [convergence secret](https://tahoe-lafs.readthedocs.io/en/latest/convergence-secret.html#what-is-it), so the same client uploading the same file gets the same cap (scoped de-duplication). Files ≤55 bytes live inside the cap itself (`URI:LIT:`).
- **Mutable files (SSK/SDMF, MDMF).** Each mutable slot has its own RSA key pair; the write-cap holds a key that decrypts the signing key, the read-cap holds a key hashed from it, and both carry a hash of the public key ([spec](https://tahoe-lafs.readthedocs.io/en/latest/specifications/uri.html#mutable-file-uris)). SDMF rewrites the whole file; MDMF (opt-in since 1.9) [edits 128 KiB segments in place](https://tahoe-lafs.readthedocs.io/en/latest/specifications/mutable.html#sdmf-vs-mdmf). Servers check a per-server **write enabler** before accepting a write, so a server can't reuse what it saw to overwrite shares elsewhere ([spec](https://tahoe-lafs.readthedocs.io/en/latest/specifications/mutable.html#sdmf-slots-overview)).
- **Directories (dirnodes).** Mutable files holding tables of child caps (`URI:DIR2:`, `URI:DIR2-RO:`, and the verify form `URI:DIR2-Verifier:` in [`uri.py`](https://github.com/tahoe-lafs/tahoe-lafs/blob/b9f1c90e92ab94de1c9009819a71ae236cb857c0/src/allmydata/uri.py#L691)). A read-only dircap only reveals read-only caps to its children, so read-only access is [transitive](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#the-file-store-layer).
- **Introducers.** Servers announce themselves to an [introducer, and every client connects to every server it hears about](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#the-key-value-store) (a "bi-clique"). Clients may list [several introducers and merge their announcements](https://tahoe-lafs.readthedocs.io/en/latest/configuration.html#introducer-definitions), or skip introducers with a [static server list](https://tahoe-lafs.readthedocs.io/en/latest/configuration.html#static-server-definitions).
- **Leases, garbage collection, repair.** Servers hold shares under [leases that clients renew; GC is off by default](https://tahoe-lafs.readthedocs.io/en/latest/garbage-collection.html#overview) (the suggested setting is renew weekly, 31-day leases). `tahoe deep-check --add-lease --repair` walks a tree, renews leases, and [re-uploads missing shares](https://tahoe-lafs.readthedocs.io/en/latest/garbage-collection.html#client-side-renewal).
- **Extensions.** **GBS** ("Great Black Swamp") is the [HTTPS storage protocol](https://tahoe-lafs.readthedocs.io/en/latest/specifications/http-storage-node-protocol.html#storage-node-protocol-great-black-swamp-gbs) that replaces the Python-only Foolscap RPC (on by default since 1.19); servers are identified by a pinned TLS key hash and authorized by a secret "swissnum" in their address. **ZKAPAuthorizer** is a [storage-server plugin](https://tahoe-lafs.readthedocs.io/en/latest/configuration.html#storage-server-plugin-configuration) from PrivateStorage.io that charges for storage in [Zero-Knowledge Access Passes](https://github.com/PrivateStorageio/ZKAPAuthorizer/blob/05c1e11786a3a054b098bb1b00811d92ff3ae38d/README.rst): blind-signed tokens derived from [Privacy Pass](https://privacypass.github.io/), spent per [byte × month](https://github.com/PrivateStorageio/ZKAPAuthorizer/blob/05c1e11786a3a054b098bb1b00811d92ff3ae38d/docs/source/designs/costs.rst#storage-time), so a paid server can't link payments to a user. **Tor and I2P** are supported as [transports for clients and servers](https://tahoe-lafs.readthedocs.io/en/latest/anonymity-configuration.html#use-cases).

### Capability tiers at a glance

| Object | Write | Read | Verify (check and repair, no read) |
|---|---|---|---|
| Immutable file | — | `URI:CHK:` | `URI:CHK-Verifier:` |
| Mutable file (SDMF) | `URI:SSK:` | `URI:SSK-RO:` | `URI:SSK-Verifier:` |
| Mutable file (MDMF) | `URI:MDMF:` | `URI:MDMF-RO:` | `URI:MDMF-Verifier:` |
| Directory | `URI:DIR2:` | `URI:DIR2-RO:` | `URI:DIR2-Verifier:` |

All from [`src/allmydata/uri.py`](https://github.com/tahoe-lafs/tahoe-lafs/blob/b9f1c90e92ab94de1c9009819a71ae236cb857c0/src/allmydata/uri.py#L124), which the spec names as the authoritative definition. The verify prefix is `-Verifier`, not `-VERIFY`. Immutable and literal directories also exist (`URI:DIR2-CHK:`, `URI:DIR2-LIT:`). Caps name no grid or server, so the same cap works on any grid that holds its shares.

### Why three tiers, not two

The 2008 paper explains why a plain key pair isn't enough: with write-cap = private key and verify-cap = public key, "[the read-cap would be unspecified](https://papers.agoric.com/assets/pdf/papers/tahoe-the-least-authority-filesystem.pdf#page=4)". Tahoe needs three levels, each computable from the one above, with the write-cap able to sign and the read-cap able to check signatures. That's why the mutable write-cap holds a symmetric key that unlocks an RSA signing key stored (encrypted) on the servers, rather than the signing key itself.

### Freshness, not consistency

Mutable reads run in two phases: ask `k + E` servers for share metadata, keep asking until `k` shares of the highest sequence number turn up, then download. The paper is explicit that this only makes stale reads less likely "[provided that enough of the servers are honest and have fresh data](https://papers.agoric.com/assets/pdf/papers/tahoe-the-least-authority-filesystem.pdf#page=4)", and that Tahoe enforces no consistency beyond per-file freshness. The mutable spec adds that the design favours "[design simplicity, then slightly favor read availability](https://tahoe-lafs.readthedocs.io/en/latest/specifications/mutable.html#consistency-vs-availability)" and leaves merging to apps.

### How ZKAPs flow

1. A user buys a voucher, and the client redeems it at the issuer using Ristretto-flavoured Privacy Pass, getting a batch of blind-signed tokens ([configuration](https://github.com/PrivateStorageio/ZKAPAuthorizer/blob/05c1e11786a3a054b098bb1b00811d92ff3ae38d/docs/source/configuration.rst?plain=1#L15-L52); the docs' example sets `default-token-count = 32768` passes per voucher).
2. On each upload or lease renewal, the client attaches passes worth `size × duration` (default pass value 1 MiB-month, rounded up; [costs](https://github.com/PrivateStorageio/ZKAPAuthorizer/blob/05c1e11786a3a054b098bb1b00811d92ff3ae38d/docs/source/designs/costs.rst#storage-time)).
3. The server checks the passes with the issuer's key and records them as spent. Because the tokens were blind-signed, the server can't link them to the voucher purchase.

The privacy is real, but the trust shape is still one issuer and its servers: every server holds the signing key, and clients only use servers that announce the same issuer URL.

### Deployment notes

- Releases: [1.19.0 (2024-01-04)](https://github.com/tahoe-lafs/tahoe-lafs/blob/b9f1c90e92ab94de1c9009819a71ae236cb857c0/NEWS.rst) added GBS (HTTPS storage); 1.20.0 (2024-12-03) is the latest tag as of 2026-12-01. HTTPS doesn't yet carry I2P, so [I2P traffic still uses Foolscap](https://tahoe-lafs.readthedocs.io/en/latest/architecture.html#the-key-value-store).
- No public figure exists for how many grids or users run Tahoe today (`?`).
- The [known-issues page](https://tahoe-lafs.readthedocs.io/en/latest/known_issues.html#known-issues) was last updated for v1.10.3 (2016), so it is not a current list.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 50% (full-mesh grid) | 0 · 1 · ½(full-mesh grid) | hash-permuted share placement ignores latency, but clients query every known server in one round; adding servers adds capacity until the client-to-every-server mesh stops scaling |
| D2 Adaptive privacy | ◐ 50% (opt-in Tor/I2P) | ½(opt-in Tor/I2P) · ½(opaque storage index) · ½(per-server handlers) | no anonymity by default; Tor/I2P transports hide IPs, but servers see opaque storage indexes that still link sessions and sharing; connection handlers set per node and per static server |
| D3 Apps & light clients | ✅ 80% (caps + grid) | ½(no live push) · 1 · 1 | mutable files and directories but no subscriptions and a no-concurrent-writers rule; always-on servers keep data while owners sleep; clients hold only caps |
| D4 Verification | ◐ 68% (Merkle + verify-caps) | 1 · ½(k-server rollback) · ½(verify-cap repair) | Merkle-hashed CHK caps self-verify; RSA-signed mutable slots stop forgery but k colluding servers can roll back; verify-caps let strangers audit and repair ciphertext |
| D5 Coordination pressure | ◐ 62% (friendnet + vouchers) | ½(single-issuer ZKAP) · 1 · ½(multi-introducer) · ½(SFTP/HTTP frontends) | core runs on goodwill or an operator bill with paid storage only via a single-issuer voucher plugin (PrivateStorage retiring); private grids need no global registry; clients can merge several introducers; SFTP/HTTP gateways serve existing tools |
| D6 Anti-capture | ◐ 50% (grid-free caps) | ½(per-grid introducer) · ½(grid-manager whitelist) · 0 · 1 | each grid leans on its introducer (multi or static lists soften it); Sybil defence is an optional central Grid Manager whitelist; no governance; caps name no grid so data moves freely |
