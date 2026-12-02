---
title: "Filecoin vs Dither"
projectSlug: "filecoin"
projectName: "Filecoin"
kind: "paid storage blockchain"
status: "live since 2020, shrinking"
weight: 12
---

## What it is

Filecoin is a blockchain whose miners ("storage providers", SPs) win blocks in proportion to how much disk they can *prove* they hold, rather than how much hashing they do. It came out of Protocol Labs (the team behind IPFS) and launched in 2020. It is the largest deployed attempt at what Dither's [market chapter](/docs/stack/03-market.html) calls the "hold in time" edge: paying strangers to keep your bytes, and checking that they did.

The machinery, from the [spec](https://spec.filecoin.io/):

- **Proof-of-Replication (PoRep).** Before a sector (a fixed-size chunk of disk) counts, the SP "seals" it: a slow, deliberately expensive encoding that binds "i) the data itself, ii) the miner actor that performs the sealing and iii) the time", then compresses the result into a SNARK posted on-chain ([spec §PoRep](https://spec.filecoin.io/algorithms/pos/porep/#section-algorithms.pos.porep)). The point is that one physical copy can't be claimed as two, and that the SP can't regenerate the encoding on demand when challenged. Sealing hardware is serious: the official reference design gives the phase-1 sealing server "1TB of memory", SHA-extension CPUs, ~450 GiB of NVMe scratch per parallel seal, and GPUs for later phases ([reference architecture](https://docs.filecoin.io/storage-providers/infrastructure/reference-architectures)).
- **Proof-of-Spacetime (PoSt).** Every sector is re-audited "at least once in any 24-hour period": the day is split into 48 half-hour deadlines, each proving partitions of 2349 sectors with 10 challenges each, and a missed proof is a fault that burns pledge collateral and drops the SP's power ([spec §WindowPoSt](https://spec.filecoin.io/algorithms/pos/post/#section-algorithms.pos.post.windowpost)). The block winner also proves a small sample on the spot (WinningPoSt), with no penalty if it misses ([spec §WinningPoSt](https://spec.filecoin.io/algorithms/pos/post/#section-algorithms.pos.post.winningpost)).
- **Collateral.** Each sector locks an initial pledge of about 20 days of expected block reward plus a "consensus pledge" sized so that "approximately 30% of the network's circulating supply" stays locked ([spec §Initial Pledge](https://spec.filecoin.io/systems/filecoin_mining/miner_collaterals/#section-systems.filecoin_mining.miner_collaterals.initial-pledge-collateral)). Rewards vest linearly and are slashable on faults ([spec §Block Reward Collateral](https://spec.filecoin.io/systems/filecoin_mining/miner_collaterals/#section-systems.filecoin_mining.miner_collaterals.block-reward-collateral)).
- **Quality-adjusted power (QAP).** Consensus power is raw bytes times a multiplier. The spec sets plain-deal and empty ("committed capacity", CC) sectors equal "to make self dealing irrational" and gives sectors holding *verified* deals a higher weight ([spec §Sector Quality](https://spec.filecoin.io/systems/filecoin_mining/sector/sector-quality/#section-systems.filecoin_mining.sector.sector-quality)). In practice that weight was 10×, and "verified" meant **Filecoin Plus (Fil+)**: humans (first "notaries", from 2024 "allocators", [notary-governance #984](https://github.com/filecoin-project/notary-governance/issues/984)) handed out *DataCap*, a token that let a client's data earn 10× power.
- **Filecoin Virtual Machine (FVM).** A WASM VM with an Ethereum-compatible runtime (FEVM), live since the v18 "Hygge" upgrade on 2023-03-14 ([Filecoin docs roadmap](https://docs.filecoin.io/smart-contracts/fundamentals/roadmap), [fil.org launch post](https://fil.org/blog/the-filecoin-virtual-machine-has-arrived)). It lets storage deals, payments and proofs be driven by contracts.
- **Fast finality (F3).** A BFT gadget (GossiPBFT) beside the longest-chain consensus that "reduces finalization time from 7.5 hours to tens of seconds", tolerating "less than ⅓ QAP" adversarial ([FIP-0086](https://github.com/filecoin-project/FIPs/blob/33d1d879afb50c67433bdf812c0a2b79b5593209/FIPS/fip-0086.md#simple-summary)). Live on mainnet since 2025-04-29 ([FilOz launch post](https://medium.com/@filoz/the-f3-journey-f3-comes-to-mainnet-launch-date-and-preparation-guide-2addc240aaf2)).
- **Proof of Data Possession (PDP) and the hot-storage turn.** PoRep sectors are cold: serving them fast needs a second, unsealed copy, and without one "they will have to unseal the sealed data first" ([network performance docs](https://docs.filecoin.io/networks-and-tools/networks/mainnet/network-performance)). PDP is a separate, sealing-free proof run as an FVM contract: the SP keeps raw data, and each proving period the contract asks for Merkle proofs of a few randomly chosen 32-byte leaves across the whole data set ([PDP design doc](https://github.com/FilOzone/pdp/blob/591b8746fe6e678ed1ed1abb7f84c295a9389d73/docs/design.md#per-piece-security-guarantees)). It underpins **Filecoin Onchain Cloud** (FOC), live on mainnet since 2026-03-26: two replicas by default, "PDP proofs verify data onchain every 24 hours", "Payments halt automatically if proofs stop", from "$2.50 per TiB per month per copy" ([launch post](https://www.filecoin.io/blog/filecoin-onchain-cloud-is-live-on-mainnet)).
- **Solstice (FIP-0118, Oct 2026): Fil+ is gone.** Network version 29, activated at epoch 6470279 on 2026-10-19 ([Lotus PR #13874](https://github.com/filecoin-project/lotus/pull/13874)), stopped all DataCap minting and gave **every** new sector 10× power "regardless of content" ([FIP-0118 §1](https://github.com/filecoin-project/FIPs/blob/33d1d879afb50c67433bdf812c0a2b79b5593209/FIPS/fip-0118.md#1-datacap-deprecation)). It splits the minted block reward into a consensus stream (ramping from 95% down to 50% over ~9 quarters), a service stream paid to registered "Service Orchestrators" in proportion to settled Filecoin Pay volume, and a burn for whatever the service stream fails to earn; the service share only rises 5 points a quarter if paid volume clears a USD gate ([FIP-0118 §Simple Summary](https://github.com/filecoin-project/FIPs/blob/33d1d879afb50c67433bdf812c0a2b79b5593209/FIPS/fip-0118.md#simple-summary)).

Filecoin sits in this survey because it is the most-tested answer to "how do you pay strangers to keep data, and know they kept it?", and because its six-year record shows what goes wrong when the payment is a minted subsidy and "useful data" is judged by humans.

### Timeline

- **2020:** mainnet launch.
- **2022-08:** raw capacity peaks at 17,302 PiB ([Bitquery](https://bitquery.io/investigations/filecoin-storage-in-numbers)).
- **2023-01:** proposal to remove six notaries for collusion ([#811](https://github.com/filecoin-project/notary-governance/issues/811)). **2023-03-14:** FVM/FEVM live (nv18).
- **2024:** notaries replaced by allocators ([#984](https://github.com/filecoin-project/notary-governance/issues/984)); allocators told to require Spark retrieval rates above 75% ([Allocator-Governance](https://github.com/filecoin-project/Allocator-Governance)). **2024-06-01:** Saturn CDN wound down.
- **2025-04-29:** F3 fast finality live. **2025:** PDP contracts on mainnet (month unverified ?; Zellic audit April 2025, [PDP README](https://github.com/FilOzone/pdp/blob/591b8746fe6e678ed1ed1abb7f84c295a9389d73/README.md#security-audits)).
- **2026-03-26:** Filecoin Onchain Cloud on mainnet. **2026-10-19:** Solstice (FIP-0118) ends Fil+ and splits block reward into consensus, service and burn streams.

### PDP vs. PoRep at a glance

| | PoRep + PoSt | PDP |
|---|---|---|
| Data form | Sealed (encoded) replica | Raw bytes |
| Setup cost | Heavy sealing (1 TB RAM, GPUs) | Merkle tree only |
| Proof cadence | Every sector once per 24 h, 10 challenges per partition | One proof per period, K random leaves per data set (5 in the design doc example) |
| Proves unique copy | Yes, by design | No |
| Serving | Needs unsealed copy or 1–5 h unseal | Hot |
| Pays via | Block reward (consensus power) | Filecoin Pay streams, halted on missed proofs |

### Numbers not verified

- Messari's 2023 claim that block rewards were ">99.9% of supply-side revenue" appears in search snippets, but the report now redirects to a paywall and was not read. †
- The exact USD gate schedule in FIP-0118 §3.1.1 was not read in full. †

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (IPNI + paid SPs) | 0 · ½(IPNI index) · ½(subsidized SPs) | providers are picked off-chain with no topology-aware routing; IPNI gives one-hop content lookup, and capacity followed the minted subsidy rather than user count |
| D2 Adaptive privacy | ✗ 0% (public deals) | 0 · 0 · 0 | deals, clients and providers are public on-chain, and retrieval is plain HTTP to the provider after an indexer lookup in the clear |
| D3 Apps & light clients | ◐ 65% (FVM + paid storage) | ½(FEVM contracts) · ½(RSR ~13%) · 1 | EVM-compatible contracts give general on-chain state but no live fan-out; paid storage outlives the client while network-wide retrieval success sat near 13%; clients hold only their own data |
| D4 Verification | ✅ 85% (PoRep/PoSt/PDP) | 1 · 1 · ½(storage, not serving) | content-addressed pieces and a full-node-verifiable chain with F3 finality certificates; storage is proved by SNARK or Merkle challenges, but retrieval and indexing are not proved |
| D5 Coordination pressure | ◐ 25% (block reward) | ½(minted subsidy) · 0 · 0 · ½(EVM + IPFS CIDs) | storage supply is paid by minted block reward rather than client demand and needs data-centre hardware; one global chain with no local merging; EVM and IPFS CID compatibility ease adoption |
| D6 Anti-capture | ◐ 50% (storage power + FIPs) | ½(gov multisigs) · ½(storage-weighted) · ½(FIP process) · ½(CIDs, SP-gated) | permissionless chain, but reward gates were run by Fil+ allocators and now by two multisigs; storage-weighted power resists fake identities, yet Fil+ was gamed by self-dealing; content-addressed data can move but only if the current provider serves it |
