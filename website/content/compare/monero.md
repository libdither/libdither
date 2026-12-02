---
title: "Monero vs Dither"
projectSlug: "monero"
projectName: "Monero"
kind: "private digital cash"
status: "live since 2014"
weight: 37
---

## What it is

Monero is a proof-of-work cryptocurrency whose one goal is cash-like privacy for every payment, by default. It started in 2014 as a fork of Bytecoin and inherits the [CryptoNote design](https://www.getmonero.org/resources/research-lab/pubs/cryptonote-whitepaper.pdf): one-time "stealth" addresses hide the receiver, ring signatures hide which past output is being spent, and key images stop double-spends without revealing which output was spent. Amounts are hidden too, with [Ring Confidential Transactions (RingCT, MRL-0005)](https://www.getmonero.org/resources/research-lab/pubs/MRL-0005.pdf). The [FAQ](https://www.getmonero.org/get-started/faq/#anchor-different) sums it up: these "hide the sender, amount, and receiver in the transaction, respectively", and "all transactions on the network are private by mandate".

What runs today ([v0.18 "Fluorine Fermi", Aug 2022 upgrade](https://github.com/monero-project/monero/releases/tag/v0.18.0.0)): [CLSAG](https://eprint.iacr.org/2019/654) ring signatures with a fixed ring size of 16 (the real input plus 15 decoys), [Bulletproofs+](https://eprint.iacr.org/2020/735) range proofs, and view tags to speed up wallet scanning. Around that:

- **Network layer.** Transactions spread by [Dandelion++](https://arxiv.org/abs/1805.11060) (a private "stem" hand-off along one path, then a normal "fluff" broadcast), added in [v0.16](https://www.getmonero.org/2020/05/23/monero-0.16-released.html). Tor and I2P are optional, and the FAQ calls Tor support ["still in its infancies"](https://www.getmonero.org/get-started/faq/#anchor-tor-node).
- **Mining.** [RandomX](https://github.com/tevador/RandomX) is a proof-of-work "optimized for general-purpose CPUs" that runs random programs in a VM, so special mining chips gain little. [P2Pool](https://github.com/SChernykh/p2pool) is a pool with no operator: it runs a side chain with 10-second blocks, takes 0% fees and pays miners straight from the block reward.
- **Money supply.** The block reward fell to a permanent [tail emission](https://www.getmonero.org/get-started/faq/#max-supply) of 0.6 XMR per 2-minute block starting at block 2641623 (2022-06-09). That works out to "approximately 1% inflation for the first year" and keeps falling toward 0%. The [Moneropedia](https://www.getmonero.org/resources/moneropedia/tail-emission.html) gives the reason: miners always get paid even when fees fall to almost nothing.
- **Next upgrade (not live).** [FCMP++](https://github.com/kayabaNerve/fcmp-plus-plus-paper/blob/develop/fcmp++.pdf) ("full-chain membership proofs + spend authorization + linkability") replaces the 16-member ring with a zero-knowledge proof that you are spending *some* output out of every output on the chain. It ships with the [Carrot](https://github.com/jeffro256/carrot/blob/master/carrot.md) address scheme. Together they took over the upgrade path that was earlier planned as Seraphis/Jamtis (the work lives in the [`seraphis-migration` repo](https://github.com/seraphis-migration/monero/issues)). As of 2026-12 it runs on a beta stress-test network, and the project says ["a FCMP++ fork date is not set"](https://www.getmonero.org/2026/05/10/deprecating-unlock-time.html).

Monero sits in this survey because it is the best-tested answer to one of Dither's problems: money whose ledger doesn't reveal who paid whom. It also shows what that answer costs when it has to run on one global chain.

### How a Monero payment works

1. The sender derives a fresh one-time output key from the receiver's public address and a random number, so the chain never shows the receiver's address ([CryptoNote §4.3](https://www.getmonero.org/resources/research-lab/pubs/cryptonote-whitepaper.pdf)).
2. The amount goes into a Pedersen commitment, with a Bulletproofs+ range proof that it isn't negative; inputs minus outputs minus fee must commit to zero ([RingCT](https://www.getmonero.org/resources/research-lab/pubs/MRL-0005.pdf)).
3. The sender signs with CLSAG over 16 candidate outputs and publishes a key image tied to the real one. The same output can't be spent twice without repeating the key image.
4. The transaction goes out over the Dandelion++ stem, then fluffs. Miners put it in a 2-minute block mined with RandomX.
5. The receiver scans *every* new output with their view key (view tags let them skip most outputs early) and uses their spend key to spend.

FCMP++ replaces step 3: instead of a 16-member ring, a zero-knowledge proof over a "curve tree" of every output on the chain shows that the spent output is *somewhere* in the full set. It needs a database migration, and the [Carrot](https://github.com/jeffro256/carrot/blob/master/carrot.md) address scheme fixes two problems that come with it (the "burning bug" and the "Janus attack") while keeping today's addresses working.

### Governance in practice

There's no foundation token and no on-chain vote. Changes go through public [MRL](https://www.getmonero.org/resources/research-lab/) and dev meetings (logged as [`monero-project/meta`](https://github.com/monero-project/meta/issues) issues), developers are paid through the [Community Crowdfunding System](https://ccs.getmonero.org/), and the rules change through scheduled hard forks in node releases (now "every 9–12 months" per the [FAQ](https://www.getmonero.org/get-started/faq/); the last was August 2022). That is rough consensus among a small core, which is why D6(c) gets half credit: no single owner, but no formal community process either.

### Why the scorecard looks the way it does

- **D1:** gossip flooding ignores network topology, every node does all the work, and wallets scan the whole chain. Half credit only for not needing a DHT lookup.
- **D2:** ships strong on-chain hiding of senders, receivers and amounts, but within 16-member rings and with network-layer privacy weakened by spy nodes; light clients leak to remote nodes or view-key servers; view keys and node choice are a real but coarse dial.
- **D3:** a payment system, not an app platform. Payments wait on chain for offline receivers; phones hand off scanning.
- **D4:** a full node checks everything (hidden amounts included, via commitments). Delegated work is only checkable for proof-of-work; light-wallet scanning is trusted.
- **D5:** paid miners, unpaid relays and storage; one global consensus with flag-day forks; trustless BTC atomic swaps as a one-way bridge.
- **D6:** P2P after seed nodes, with optional DNS checkpoints added after the reorgs; proof-of-work orders blocks without fake identities, but rented hashrate reached about a third; anyone can fork the chain and take all balances with them, and any wallet takes your seed phrase.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (global gossip) | 0 · ½(no DHT, full scan) · 0 | topology-blind flood gossip where every full node checks every transaction and wallets scan the whole chain, though no DHT walk is needed |
| D2 Adaptive privacy | ◐ 50% (rings + Dandelion++) | ½(16-member rings) · ½(remote node leaks) · ½(view keys + node choice) | stealth addresses and RingCT hide receiver and amount while senders hide among 16 and spy nodes weaken Dandelion++; light clients leak to remote nodes; view keys and Tor/I2P are a coarse opt-in dial |
| D3 Apps & light clients | ◐ 30% (payments only) | 0 · ½(payments only) · ½(view-key server) | a single-purpose payment ledger where payments wait on chain for offline receivers, but phones hand their view key to a scanning server or trust a remote node |
| D4 Verification | ✅ 85% (full validation) | 1 · 1 · ½(PoW only) | hash-linked blocks and full-node checks of signatures, key images and hidden-amount commitments; only proof-of-work is verifiable delegated work while light-wallet scanning is trusted |
| D5 Coordination pressure | ◐ 25% (block reward) | ½(miners only) · 0 · 0 · ½(BTC atomic swaps) | block reward and tail emission pay miners but relays and storage are unpaid; one global chain upgraded by flag-day hard forks; trustless swaps run BTC to XMR only |
| D6 Anti-capture | ◐ 60% (CPU PoW + forkable) | ½(seeds + DNS checkpoints) · ½(PoW, rented hashrate) · ½(rough consensus) · 1 | P2P after seed nodes with optional DNS checkpoints added after reorgs; RandomX keeps out mining chips but rented hashrate reached about a third; no single owner and seed phrases plus forkable chain make exit cheap |
