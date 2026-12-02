---
title: "Ethereum vs Dither"
projectSlug: "ethereum"
projectName: "Ethereum"
kind: "global smart-contract chain"
status: "live since 2015"
weight: 38
---

## What it is

Ethereum is one shared computer that every full node runs in lockstep: a single global state (accounts, balances, contract storage) changed only by transactions ordered into blocks that everyone agrees on. Contracts run in the EVM (Ethereum Virtual Machine), a deterministic sandbox where every instruction costs "gas", so any node can re-run any block and get the same answer. It is the baseline this survey compares Dither's opposite bet against: one global state machine secured by wealth-weighted stake, versus Dither's local, consensus-free coupling between peers.

What runs today (2026-12):

- **Consensus.** Since [the Merge (2022-09-15)](https://ethereum.org/en/roadmap/) Ethereum runs proof of stake. Validators lock ETH (32 ETH minimum; [up to 2048 ETH per validator since Pectra](https://ethereum.org/ethereum-forks/)) and vote under [Gasper](https://arxiv.org/abs/2003.03052), which pairs the LMD-GHOST fork-choice rule with the Casper FFG finality gadget. Time runs in [12-second slots and 32-slot epochs](https://ethereum.org/developers/docs/consensus-mechanisms/pos/); a block is final once two-thirds of stake votes for a later checkpoint (about two epochs, ~13 minutes), and reverting it would burn "at least one-third of the total supply of staked ETH". If finality stalls for more than four epochs, an *inactivity leak* drains the stake of validators that aren't voting until the rest regain two-thirds.
- **Clients.** The protocol is a written spec ([`consensus-specs`](https://github.com/ethereum/consensus-specs), [`execution-specs`](https://github.com/ethereum/execution-specs)) with several independent implementations on each side (Geth, Nethermind, Besu, Erigon, Reth; Lighthouse, Prysm, Teku, Nimbus, Lodestar, Grandine). ethereum.org warns that a bug in a client with over a third of stake can [stop finality, and one with two-thirds can finalize a wrong chain](https://ethereum.org/developers/docs/nodes-and-clients/client-diversity/).
- **Fees.** [EIP-1559](https://eips.ethereum.org/EIPS/eip-1559) sets a per-block base fee that moves up to 12.5% a block toward a half-full target, and "the base fee per gas is burned". Proposers keep only tips plus MEV (maximal extractable value: what a block builder earns by ordering transactions).
- **Scaling by rollups.** L1 throughput is capped by the gas limit ([60M by default since Fusaka](https://ethereum.org/roadmap/fusaka/)). Most activity moved to *rollups*: separate chains that post their data to Ethereum and prove their state on it, by fraud proofs (anyone can challenge a wrong result) or validity proofs (a ZK proof shows the result is right). [EIP-4844 "blobs" (Dencun, 2024-03-13)](https://ethereum.org/en/roadmap/) gave rollups cheap, temporary data space, and [PeerDAS (Fusaka, 2025-12-03)](https://ethereum.org/roadmap/fusaka/) lets each node hold "only 1/8th of the data" while sampling the rest.
- **Block building.** Proposers mostly sell block construction to specialized builders through MEV-Boost, an off-protocol auction run by trusted *relays*. [Enshrined proposer-builder separation (EIP-7732)](https://ethereum.org/roadmap/glamsterdam/) moves that auction into the protocol in the next upgrade, Glamsterdam, which went live on the Sepolia testnet in October 2026 and is [scheduled for the Hoodi testnet in mid-December 2026](https://www.kucoin.com/news/flash/ethereum-s-glamsterdam-upgrade-to-activate-on-hoodi-testnet-on-dec-16), with no mainnet date set.
- **Light clients.** Since Altair, a rotating [sync committee of 512 validators, replaced every 256 epochs (~27 hours)](https://github.com/ethereum/consensus-specs/blob/master/specs/altair/beacon-chain.md), signs headers so that phones and bridges can follow the chain from a trusted starting block ([sync protocol](https://github.com/ethereum/consensus-specs/blob/master/specs/altair/light-client/sync-protocol.md)). [Helios](https://github.com/a16z/helios) wraps this into a client that "converts an untrusted centralized RPC endpoint into a safe unmanipulable local RPC".

### How a transaction lands

1. A wallet signs a transaction and sends it, usually through an RPC provider, to the public mempool, where nodes gossip it.
2. Builders pick transactions, order them for MEV and bid for the slot through MEV-Boost relays; the proposer signs the highest-paying header without seeing its contents (or builds locally).
3. Every validator re-executes the block, and a committee attests to it; after two-thirds of stake votes through two checkpoints, it's final.
4. Rollups batch their own transactions into blobs and post proofs or claims to L1; withdrawals wait for the proof (validity rollups) or a challenge window, usually 7 days (optimistic rollups).
5. A light client follows sync-committee-signed headers and checks state with Merkle proofs (`eth_getProof`) from an untrusted RPC.

### Why the scorecard looks the way it does

- **D1:** gossip ignores network topology and L1 capacity is a social parameter, not one that grows with nodes. Half credit on lookup only because every full node holds the whole state locally (or a single RPC call does it), not because of any routing.
- **D2:** a public ledger and public mempool by default. Half credit on the dial because users can choose opt-in privacy apps (Privacy Pools, Aztec) per use.
- **D3:** fully general contracts with event subscriptions, state that's reachable while its owner is offline, and light clients that hold only headers. The catch (everything costs gas and takes 12 seconds) shows up in D1, not here.
- **D4:** every block re-executes deterministically, state is Merkle-proved, and rollup work is checked by live fraud and validity proofs. The sync committee's missing slashing and rollup security councils are trust gaps for light clients and L2 users, not for full verifiers.
- **D5:** stake earns issuance and fees, but storage, relaying and RPC service are unpaid, and light devices earn nothing. One global consensus with flag-day forks; rollups attach and mature stage by stage; stablecoins, EVM-compatible chains and [ENS's DNS import](https://docs.ens.domains/learn/dns) give real on-ramps from existing systems.
- **D6:** P2P with no directory authority, but MEV-Boost relays, two or three builders and default RPC providers have already acted as chokepoints. Stake stops fake identities but not pooling of wealth. Off-chain rough consensus (EIPs, All Core Devs calls, client teams) rather than one owner. The 2016 DAO fork left [Ethereum Classic](https://ethereum.org/ethereum-forks/) running as a separate chain, proof that a minority can fork away with every balance.

### Numbers that move

Builder and relay shares change week to week ([relayscan.io](https://www.relayscan.io/)); staking shares change by the month ([Lido's half-year report](https://lido.fi/ldo-hub/reports/h1-2026) put total stake at 43.1M ETH on 2026-06-30); client shares are measured several ways and disagree ([clientdiversity.org](https://clientdiversity.org/)). † marks a figure seen only through articles quoting a live dashboard.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (global replica) | 0 · ½(full replica) · 0 | gossip ignores topology and every full node re-executes everything; reads are local only because each node holds the whole state, and L1 capacity is a social gas limit |
| D2 Adaptive privacy | ✗ 15% (public ledger) | 0 · 0 · ½(opt-in ZK apps) | public mempool, ledger, and RPC queries by default; users can opt into privacy apps like Privacy Pools or Aztec per use |
| D3 Apps & light clients | **✅ 100% (EVM contracts)** | 1 · 1 · 1 | general gas-metered contracts with event subscriptions; on-chain state stays reachable while owners are offline; light clients keep only headers |
| D4 Verification | ✅ 100% (replay + proofs) | 1 · 1 · 1 | every block re-executes deterministically with Merkle-proved state, and rollup work is checked by live fraud and validity proofs |
| D5 Coordination pressure | ◐ 45% (stake rewards) | ½(validators only) · 0 · ½(rollups attach) · 1 | issuance and fees pay validators but not storage, relaying, or RPC; one global consensus; rollups attach and mature stage by stage; stablecoins and EVM chains bridge in |
| D6 Anti-capture | ◐ 60% (stake-weighted PoS) | ½(builders + RPC) · ½(stake not identities) · ½(ACD rough consensus) · 1 | no directory authority but a few builders, relays, and RPC providers act as chokepoints; stake stops Sybils but not wealth pooling; forks like Ethereum Classic survive |
