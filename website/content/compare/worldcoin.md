---
title: "Worldcoin vs Dither"
projectSlug: "worldcoin"
projectName: "Worldcoin"
kind: "biometric personhood registry"
status: "live, ~18M Orb-verified"
weight: 39
---

## What it is

Worldcoin, renamed **World** in 2024 and run by Tools for Humanity (TFH, the company) and the World Foundation (WF, a Cayman foundation), tries to answer "is this account a distinct human?" with one global registry built on iris scans. Its [whitepaper](https://whitepaper.world.org/) has four parts. The pipeline:

1. **The Orb** is a custom camera that images face and iris, runs liveness and anti-spoofing checks [inside a TEE on the device](https://whitepaper.world.org/achieving-proof-of-human#the-orb), and turns the iris into an "iris code" using [Gabor-wavelet phase features](https://whitepaper.world.org/achieving-proof-of-human#world-s-implementation-creating-a-unique-iris-code). Raw images go to the user's phone as an encrypted [Personal Custody Package](https://whitepaper.world.org/achieving-proof-of-human#world-s-implementation-personal-custody-package) and are deleted from the Orb.
2. **Uniqueness check (AMPC, "anonymized multi-party computation").** The iris code is split into secret shares and sent to independent node operators: today [Nethermind, FAU Erlangen-Nürnberg and UC Berkeley RDI](https://whitepaper.world.org/achieving-proof-of-human#world-s-implementation-anonymized-multi-party-computation-ampc). They compare it against every enrolled code without anyone seeing it in plaintext, and reveal only "a single bit per invocation: whether the individual has previously verified." The [3-party, semi-honest, honest-majority code](https://github.com/worldcoin/iris-mpc) is open source, and the [underlying paper](https://arxiv.org/abs/2405.04463) reports 4.29 billion comparisons per second on 8 H100 GPUs per party.
3. **The registry and ZK proofs.** A user who passes gets a World ID: a secret key whose public part goes into an on-chain Merkle set. Version 3 was [Semaphore on Ethereum, bridged to other chains](https://whitepaper.world.org/achieving-proof-of-human#world-s-implementation-semaphore-set-registration). [Semaphore](https://docs.semaphore.pse.dev/) proves "I'm in the set" in zero knowledge and emits a [nullifier `Poseidon(scope ‖ secret)`](https://github.com/zkspecs/zkspecs/blob/main/specs/3-semaphore-v4/README.md), so each human gets one stable but unlinkable pseudonym per app and action. [World ID 4.0](https://docs.world.org/world-id/4-0-migration.md) moves the registry to World Chain (chain id [`480`](https://github.com/worldcoin/world-id-protocol)). It also computes nullifiers through a distributed OPRF network, makes nullifiers one-time-use with a separate `session_id` for continuity, adds recovery agents, and treats the Orb as one [credential issuer](https://docs.world.org/world-id/concepts) next to passports and face checks.
4. **WLD and World Chain.** WLD is an [ERC-20 capped at 10B, with 75% for the "community" and 25% for TFH team, investors and reserve](https://whitepaper.world.org/designing-for-scale#wld-token-allocation). Verified humans get [monthly grants](https://whitepaper.world.org/designing-for-scale#user-tokens-target-allocation-60) (25 WLD at sign-up, falling to 1.36 WLD a month by August 2026). [World Chain](https://docs.world.org/world-chain/quick-start/features.md) is an OP Stack L2 in the Superchain. It gives verified humans priority blockspace and a WF-funded gas allowance.

The whitepaper claims [about 40M World App users and about 18M Orb-verified humans](https://whitepaper.world.org/achieving-proof-of-human#world-id-today). It is the largest deployed attempt at "proof of personhood" (proving each account is a distinct human), and so the clearest contrast with Dither's choice to never ask that question.

### How a World ID proof works, end to end

1. The user goes to an Orb; it checks liveness, computes the iris code, and sends AMPC shares (each encrypted to one party) via the user's phone ([PCP](https://whitepaper.world.org/achieving-proof-of-human#world-s-implementation-personal-custody-package)).
2. AMPC parties compute fractional Hamming distances against every stored share set and return "seen before: yes/no" ([privacy protections](https://whitepaper.world.org/achieving-proof-of-human#privacy-protections)). Neither WF nor TFH is an AMPC party.
3. On "no", WF issues the Orb credential, and the user's public key is inserted into the registry tree. The insertion is batched by the identity sequencer and checked by a ZK validity proof ([protocol section](https://whitepaper.world.org/advancing-decentralization#publicly-available-merkle-tree)).
4. To use it, an app (the "relying party") requests a proof for an `action`. The phone fetches its Merkle path, gets a nullifier (OPRF network in 4.0), and produces a ZK proof. The app checks that the proof is valid and that the nullifier is fresh ([concepts](https://docs.world.org/world-id/concepts), [session proofs](https://docs.world.org/world-id/idkit/session-proofs.md)).

### Error rates and accessibility

The whitepaper targets a false-match rate of 10⁻¹² across both eyes and reports [about 1 in a trillion in the field](https://whitepaper.world.org/achieving-proof-of-human#limitations). It also concedes global uniqueness needs ~10⁻²⁰ and that severe eye conditions hurt accuracy. Its two statements of false-rejection rate at billion-person scale disagree (0.1% vs 0.001%), and it defines FNMR inconsistently. Distribution needs [physical Orbs and operators](https://whitepaper.world.org/achieving-proof-of-human#distribution); Vitalik's 2023 point that "there are only a few hundred Orbs" against billions of phones has improved since but stays structural. The current Orb count is not stated in the whitepaper (†).

### Vitalik's comparison, mapped onto Dither

[Vitalik's post](https://vitalik.eth.limo/general/2023/07/24/biometric.html) ranks specialized-hardware biometrics high on privacy but low on decentralization robustness. It ranks social-graph proof of personhood high on decentralization and pseudonymity and gives graded rather than yes/no scores, but finds it weak on bootstrapping and vulnerable to well-connected people getting multiple IDs. Dither's `n_eff` posterior is a social-graph-and-behaviour approach that also takes attestors (biometric included) as input streams, so it sits where Vitalik ends up: "a social-graph-based system bootstrapped off tens of millions of biometric ID holders, however, could actually work." The difference is that Dither weights by measured *independence* rather than graph connectivity. The "well-connected person farms IDs" attack then shows up as correlation, though only if the [estimator](/docs/stack/05-immune.html#the-one-estimation-problem) can be built.

### Scoring notes

- D1: the hosted indexer runs in US, EU and AP regions and lookups are one HTTPS round trip, but more users add load to WF- and TFH-funded servers, AWS GPU MPC nodes and Orbs, not peer capacity.
- D2: ZK unlinkability is real but sits at the application layer. There is no transport anonymity, and inclusion-proof fetches reveal `leaf_index` to the indexer. Apps choose linkability per action (one-time nullifier vs `session_id`), which earns half credit on the dial.
- D3: World Chain hosts arbitrary EVM apps, but every state write is gas-metered, which limits live mutable apps.
- D4: World ID proofs verify locally against the on-chain root. The root still trusts the sequencer and Orb signing, and AMPC and Orb computation carry no proof of correct execution.
- D6: the strongest Sybil attempt in this survey. It still gets only half on (b), because credentials are rentable, one manufacturer can mint unlimited humans, and 25% of WLD sits with TFH insiders.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 52% (hosted registry) | ½(regional indexers) · 1 · 0 | one-round-trip HTTPS lookups to regionally hosted indexers, but more users add load to foundation-funded servers, GPU MPC nodes and Orbs |
| D2 Adaptive privacy | ◐ 32% (ZK nullifiers) | ½(ZK, not network) · 0 · ½(nullifier scope) | ZK proofs hide which human proved, but traffic is clearnet and inclusion-proof fetches reveal the user's leaf index to the indexer; apps choose per-action vs session linkability |
| D3 Apps & light clients | ✅ 80% (EVM L2 + phone) | ½(gas-metered EVM) · 1 · 1 | World Chain hosts arbitrary EVM apps but every state write costs gas; the chain and indexers stay up while users sleep and phones hold only their credential |
| D4 Verification | ◐ 50% (ZK membership) | ½(chain data only) · ½(trusts sequencer) · ½(ZK, trusted AMPC) | membership proofs verify locally against an on-chain root, but the sequencer isn't proven to accept only Orb keys and MPC/Orb results come with no proof |
| D5 Coordination pressure | ◐ 32% (foundation-paid) | ½(paid Orb ops) · 0 · 0 · 1 | WLD pays Orb operators while foundation and company fund servers and gas; one global registry with no local operation or merging; state bridges and IDKit let any chain or web app verify |
| D6 Anti-capture | ◐ 25% (foundation roots) | 0 · ½(iris dedup, rentable) · 0 · ½(open code, no set) | foundation signs firmware and issues credentials while one company builds every Orb; iris dedup stops cheap duplicates but credentials are rentable; no community vote; code forks but the uniqueness set doesn't |
