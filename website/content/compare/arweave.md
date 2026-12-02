---
title: "Arweave vs Dither"
projectSlug: "arweave"
projectName: "Arweave"
kind: "permanent storage blockchain"
status: "live since 2018"
weight: 13
---

## What it is

Arweave is a blockchain built to store data forever for a one-time fee. Its [2023 paper](https://github.com/ArweaveTeam/arweave/blob/master/papers/whitepaper_2023.pdf) names three parts: proofs that miners really hold copies of the data, a **storage endowment** that pays them over time, and fork-based "incentivized evolution" for upgrades. The chain is called the "blockweave" because each block also points back at older data that miners must prove they can read ([yellow paper §2.1](https://github.com/ArweaveTeam/arweave/blob/master/papers/yellow_paper.pdf)). As of the block at [height 2,054,058](https://arweave.net/block/height/2054058) (early December 2026) it holds about 393 TB (`weave_size` 393,244,407,013,622 bytes).

There are four layers to keep apart:

- **Mining (the base chain).** Blocks come about every 2 minutes ([`TARGET_BLOCK_TIME, 120`](https://github.com/ArweaveTeam/arweave/blob/master/apps/arweave_lib/include/arweave_lib_constants_base.hrl#L60)). Since 2.6, a SHA-256 hash chain (a "verifiable delay function", or VDF) ticks about once a second, and each tick lets a miner test a few chunks from each 3.6 TB "partition" of the data it stores (Succinct Proofs of Replication, SPoRes, in [2023 paper §3.6](https://github.com/ArweaveTeam/arweave/blob/master/papers/whitepaper_2023.pdf)). Half the challenges land anywhere in the whole dataset, so a miner earns most by holding a *complete* copy, not many copies of the same part (§4.1). Data is "packed" (mixed with RandomX-derived noise tied to the miner's address) so one stored copy can't pose as many. [Arweave 2.9](https://github.com/ArweaveTeam/arweave/blob/master/papers/arweave2_9_2024.pdf) (Dec 2024 draft, [production in 2.9.1](https://github.com/ArweaveTeam/arweave/releases/tag/N.2.9.1)) replaced packing with "replica.2.9", where one large RandomX computation ("RandomXSquared") makes noise for many chunks at once. The paper claims about 99.3% less packing work for honest miners, and it lets the network cut the disk read speed it demands from 200 MiB/s to about 5 MiB/s. An [NCC Group audit](https://github.com/ArweaveTeam/arweave/blob/master/papers/NCC_Group_ForwardResearch_E020578_Report_2024-12-06_v1.0.pdf) sits in the repo.
- **The endowment.** Uploaders pay up front for "20 replicas for 200 years, at present costs" ([2023 paper §5.1](https://github.com/ArweaveTeam/arweave/blob/master/papers/whitepaper_2023.pdf)), with the storage price estimated from recent mining difficulty and rewards. Most of the fee goes into a pool, which pays miners only when block rewards plus fees fall short of the cost of storing the whole dataset. The code assumes storage gets 0.5% cheaper each year ([`PRICE_DECAY_ANNUAL, {995, 1000}`](https://github.com/ArweaveTeam/arweave/blob/master/apps/arweave_lib/include/arweave_lib_constants_pricing.hrl#L102)) and targets [20 replicas since fork 2.6](https://github.com/ArweaveTeam/arweave/blob/master/apps/arweave_lib/include/arweave_lib_constants_pricing.hrl#L11). The paper compares that with an observed ≈38.5% yearly fall in storage cost over 50 years (§5.3). The pool held about 385,700 AR at height 2,054,058 (`reward_pool`), and storing 1 GiB [cost about 13.1 AR](https://arweave.net/price/1073741824) that day.
- **Gateways and bundlers (how people actually use it).** The base chain takes at most 1,000 transactions per block (§4.5), so nearly all uploads go through **bundlers**. These pack many signed "data items" ([ANS-104](https://github.com/ArweaveTeam/arweave-standards/blob/master/ans/ANS-104.md)) into one transaction and take payment in other currencies; the 2023 paper counts "at least 18 different payment modes". Reads go through **gateways**: HTTP servers that index, cache and serve weave data. The [ar.io network](https://docs.ar.io/learn/gateways/) stakes gateways, tests them every 24 hours with up to 50 "observer" gateways chosen each epoch ([Observation & Incentive Protocol](https://docs.ar.io/learn/oip/)), and runs ArNS, a name system. In 2026 ar.io moved its token and contracts from AO to Solana ([ar.io](https://ar.io/solana-migration/); [AO contract repo archived](https://github.com/ar-io/ar-io-network-process)). The ar.io/ArDrive team's own upload service, [Turbo](https://docs.ar.io/build/upload/bundling-services), is "an ar.io gateway run by the ArDrive team" that sells prepaid credits for card or crypto.
- **AO (compute).** AO, the "hyper parallel computer", runs programs as **processes** that talk only by messages. A scheduler gives each message a slot number and logs it on Arweave, so a process's state is "implied 'holographically' by the Arweave-hosted log of messages" and anyone can recompute it ([AO spec draft](https://hackmd.io/@ao-docs/ryYWoX98T)). Mainnet and the AO token launched in February 2025 ([The Block](https://www.theblock.co/post/339450/arweaves-computing-platform-ao-goes-live-on-mainnet)), with 36% of the 21M supply minted to AR holders and 64% to people who bridged in assets from other chains ([Community Labs](https://ventures.communitylabs.com/blog/airdrops-vs-aos-fair-launch)). Its newer node software is [HyperBEAM](https://github.com/permaweb/HyperBEAM), an Erlang node where operators pick "devices" (WASM, scheduler, payments) and can optionally run inside AMD SEV-SNP secure enclaves ([HyperBEAM draft](https://hackmd.io/xUzZdCCzQZ-EwV2n0KALFg), [`hb-os`](https://github.com/permaweb/hb-os)).

Arweave is in this survey because it is the strongest working answer to one of Dither's problems: keeping data reachable after its owner goes offline, paid for by the protocol instead of by goodwill. It is also the clearest opposite of Dither's storage economics. Arweave charges once and bets on falling prices; Dither charges ongoing rent and lets idle money decay.

### Pay once vs. pay as you go

| | Arweave | Dither (design) |
|---|---|---|
| Who pays | Uploader, once | Whoever wants the data kept or served, continuously |
| Unit | AR, held in one global pool | Local pool shares that decay when idle |
| Price signal | Recent mining difficulty and rewards, assumed 0.5%/yr cheaper | Local supply and demand, per zone |
| What gets kept | Everything accepted, ~20 copies, until the pool runs dry | What someone values more than holding it costs |
| Failure mode | Pool runs dry → higher fees, then new tokens minted | Nobody pays → data drops out (unless a group subsidises it) |
| Serving reads | Outside the protocol (gateways, side deals) | Same market as storage |

The two answer different questions. Arweave asks "how do I guarantee this survives without anyone caring later?"; Dither asks "how do I make sure what people care about is fast and cheap, and that no one hoards?". A Dither zone could still act like Arweave for a chosen archive by paying a fund up front that streams rent out, but that fund would be a visible, governable pool, not a protocol constant.

### Mining, release by release

- **1.x (2018):** Proof of Access. Each block names a random old "recall block" that miners must hold ([yellow paper §2.1](https://github.com/ArweaveTeam/arweave/blob/master/papers/yellow_paper.pdf)). Rare blocks pay better to hold, because fewer rivals can mine with them.
- **2.x SPoRA, then 2.6 SPoRes (2023):** a hash-chain clock and 3.6 TB partitions; challenges split between "your partition" and "anywhere in the weave", so full copies pay best ([2023 paper §3–4](https://github.com/ArweaveTeam/arweave/blob/master/papers/whitepaper_2023.pdf)). Replication target dropped from 45 to [20](https://github.com/ArweaveTeam/arweave/blob/master/apps/arweave_lib/include/arweave_lib_constants_pricing.hrl#L11).
- **2.8:** optional harder packing in exchange for lower read speed ([2.9 paper §1](https://github.com/ArweaveTeam/arweave/blob/master/papers/arweave2_9_2024.pdf)).
- **2.9 (2025):** replica.2.9 packing with RandomXSquared. Its bugs were fixed in point releases, e.g. a packing bug for storage modules not starting on a partition boundary (2.9.4), per the [release history](https://github.com/ArweaveTeam/arweave/releases).

### Content policy in the yellow paper

The yellow paper ([§5](https://github.com/ArweaveTeam/arweave/blob/master/papers/yellow_paper.pdf)) describes three layers. (1) A "voting phase": nodes that reject a transaction refuse blocks containing it, forks race, and the majority wins. (2) A "storage phase": each node stores only what fits its policy. (3) Gateways index only what fits theirs. The 2023 paper ([§6](https://github.com/ArweaveTeam/arweave/blob/master/papers/whitepaper_2023.pdf)) adds that miners "are subject to the local laws and regulations of their state". The reference node implements (2) through `transaction_blacklist` / `transaction_blacklist_url` config, and ar.io gateways implement (3) with admin block lists and a [phishing scanner sidecar](https://github.com/ar-io/ar-io-content-scanner).

### Verification, layer by layer

- **Static data:** strong. Each transaction commits to a Merkle root over 256 KiB chunks, and an ANS-104 data item's ID is a hash of its signature over the data, so bytes check against their ID wherever they come from ([ar.io data verification](https://docs.ar.io/learn/gateways/data-verification/), [ANS-104](https://github.com/ArweaveTeam/arweave-standards/blob/master/ans/ANS-104.md)).
- **Chain:** checking blocks needs the hash-chain clock outputs and storage proofs. The yellow paper says Arweave has no "typical notion of full and light clients – merely clients that downloaded more or less of the blockweave"; we found no widely used light client today (`?`).
- **Indexes and names:** GraphQL tag queries are unproven, and ArNS now lives on Solana.
- **AO compute:** re-execution from the Arweave log always works in principle; signed results, optional SEV-SNP attestation, and spec'd but unconfirmed slashing in practice.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (gateway caches) | ½(gateway routing) · 1 · ½(miners not users) | storage placement ignores topology but HTTP gateways cache and serve by ID in one round trip; added capacity comes from paid miners and gateway operators rather than users |
| D2 Adaptive privacy | ✗ 0% (public ledger) | 0 · 0 · 0 | every upload is a public wallet-signed transaction and gateways see each read over plain HTTPS with no privacy setting |
| D3 Apps & light clients | ✅ 80% (permaweb + AO) | ½(AO, no push fan-out) · 1 · 1 | data stays reachable forever without its owner and light clients read through gateways; AO message-passing processes give general apps but no live update fan-out |
| D4 Verification | ◐ 68% (Merkle data roots) | 1 · ½(re-execute log) · ½(re-exec + opt. TEE) | chunks and data items verify against signed data roots; mutable state is recomputable from Arweave-logged AO messages but apps mostly trust gateway indexes; AO slashing is specified while TEE attestation is optional |
| D5 Coordination pressure | ◐ 25% (endowment mining) | ½(storage, not reads) · 0 · 0 · ½(HTTP + multi-chain keys) | the protocol pays miners to prove complete replicas but not to serve reads; one global chain and token with no local zones; bundlers take other chains' keys and payments and gateways serve the plain web |
| D6 Anti-capture | ◐ 60% (open weave + policies) | ½(gateway/bundler funnels) · ½(storage-weighted mining) · ½(node content policies) · 1 | anyone can mine or run a gateway, but reads and writes funnel through a few gateways and bundlers; packing ties mining power to unique stored replicas; each node and gateway runs its own blocklist; the data is public and forkable |
