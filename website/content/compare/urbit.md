---
title: "Urbit vs Dither"
projectSlug: "urbit"
projectName: "Urbit"
kind: "personal server OS"
status: "live; ~1.3k planets online"
weight: 24
---

## What it is

Urbit is a clean-slate personal server: one deterministic virtual machine per person (a "ship"), with its own identity, its own encrypted network, and its own apps. It is the closest thing in this survey to Dither's "node as software" idea taken all the way down to the instruction set. There are four layers:

- **Nock**, the instruction set. A [combinator interpreter](https://docs.urbit.org/nock/definition.md) whose whole spec ("Nock 4K") is [a 47-line standard for general computation](https://docs.urbit.org/nock/what-is-nock.md). Data is just "nouns": a natural number or a pair of nouns. Everything else compiles down to it.
- **Hoon and Arvo**, the language and the kernel. Urbit OS is described as an ["operating function"](https://docs.urbit.org/urbit-os/what-is-urbit-os.md): "the current state of your urbit is computed by running its history through one function". Arvo's kernel modules ("vanes") handle networking (Ames), files (Clay), apps (Gall), the HTTP server (Eyre), keys (Jael) and so on ([kernel docs](https://docs.urbit.org/urbit-os/kernel.md)).
- **Vere**, the C runtime that interprets Nock and talks to the host computer. It keeps an [event log of every Arvo event plus periodic snapshots of memory](https://docs.urbit.org/build-on-urbit/core-academy/ca06.md#event-log-snapshotting): every event is written to disk before its effects happen, and a reboot replays the log from the last snapshot. Speed comes from ["jets"](https://docs.urbit.org/nock/jetting.md), C functions the runtime swaps in for known Nock code, which "must return the *same result*" as the slow Nock would.
- **Ames and Azimuth**, the network and the identity system. [Ames](https://docs.urbit.org/urbit-os/kernel/ames.md) is an encrypted peer-to-peer overlay over UDP where an address *is* an identity. [Azimuth (Urbit ID)](https://docs.urbit.org/urbit-id/what-is-urbit-id.md) is the public-key registry for those identities, stored as NFTs in Ethereum contracts. It splits the address space into ranks: 256 **galaxies** (they form the "Galactic Senate", vote on contract upgrades and do peer discovery), 65,536 **stars** (they sponsor planets and pass software updates down), ~4 billion **planets** (one per person), moons (devices under a planet) and free, throwaway **comets**. Since 2021 most identity changes go through a cheap ["Layer 2" naive rollup](https://docs.urbit.org/urbit-id/l2.md): batches are posted to Ethereum, but each ship computes the resulting identity state itself with `naive.hoon`.

In practice most people meet Urbit as **Tlon Messenger** on a ship hosted by Tlon, the company that built Urbit. Tlon is the only managed host listed on urbit.org. It gives you a free Layer 2 planet "controlled by a master ticket which Tlon will co-custody with you", and keeps your management proxy key ([hosting providers](https://urbit.org/overview/running-urbit/hosting-providers)).

### Nock vs. Disp

Both projects bet on a small, formally specified evaluator that names code by content and evaluates it deterministically. The differences matter for Dither:

- **Nock is untyped and its jets are trusted.** Hoon adds types above Nock, but the substrate is bare nouns. Speed comes from jets that the runtime matches against known Nock code, and correctness rests on the jet author ([jetting docs](https://docs.urbit.org/nock/jetting.md)). Disp aims to verify delegated work itself, by predicates, sampling and bisection.
- **Nock keeps its state on one machine.** An Urbit ship is a single-owner state machine. No one else replays your event log, so determinism buys crash recovery and portability, not third-party verification. Dither wants the replay to be something strangers can check.
- **Nock is reused as a proving target elsewhere.** Nockchain describes itself as ["a Proof-of-Work blockchain whose Hoon consensus kernel runs on NockVM"](https://github.com/zorp-corp/nockchain). A tiny frozen VM makes a practical target for proof systems, which supports Disp's bet on a small core.

### Azimuth vs. `n_eff`

Azimuth handles Sybils with scarcity: planets cost money, galaxies cost a lot, and comets are free but ["zero-reputation instances, in principle spammers or bots"](https://docs.urbit.org/build-on-urbit/hoon-school/c-azimuth.md). Reputation tools are thin: a [Censures contract](https://docs.urbit.org/urbit-id/what-is-urbit-id.md#smart-contracts) lets galaxies and stars flag points. Sponsorship can change through `escape` and `adopt`, but only to another sponsor that accepts you, inside the same fixed hierarchy ([Ecliptic reference](https://docs.urbit.org/urbit-id/ecliptic.md)). Planets moved to Layer 2 [cannot move back to Layer 1](https://docs.urbit.org/urbit-id/l2.md#layer-2).

Dither's `n_eff` aims at the same problem without a price list: count independence, not accounts or dollars. Urbit shows what scarcity alone gets you: spam stays manageable, but the people who own the scarce identities govern, and their share can be bought outright.

### Data sources and caveats

- Network counts come from the official explorer API ([planets](https://network-explorer-api.arvo.network/get-aggregate-status?nodeType=planet), [stars](https://network-explorer-api.arvo.network/get-aggregate-status?nodeType=star), [galaxies](https://network-explorer-api.arvo.network/get-aggregate-status?nodeType=galaxy), front end at [network.urbit.org](https://network.urbit.org/)), read on 2026-12-02 for the day 2026-12-01. "Online" means the radar ship reached it that day. Some days read zero because of collection gaps (for example 2025-06-01), so treat single days loosely.
- The galaxy allocation is Tlon's own 2016 statement. How the galaxies are held today has not been checked against on-chain data here (`?`).
- How many ships Tlon hosts is not published anywhere this survey could find (`?`).

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 68% (galaxy intro + UDP) | ½(direct after intro) · 1 · ½(self-hosted only) | galaxies introduce peers in one hop and ships then talk directly over UDP, but routing ignores latency and hosted ships add a company server bill |
| D2 Adaptive privacy | ✗ 18% (encrypted, not anonymous) | 0 · ½(E2E, host sees you) · 0 | Ames encrypts payloads end to end, but sender and receiver addresses travel in the clear, relays record origin IPs, and there is no dial |
| D3 Apps & light clients | **✅ 85% (personal server)** | 1 · ½(always-on host) · 1 | Gall agents with subscriptions run general live apps on each ship and phones are thin clients, but data is only reachable while the owner's ship or its host stays up |
| D4 Verification | ◐ 50% (authenticated Ames) | ½(sender-signed) · ½(authenticated host) · ½(pure Nock VM) | data is authenticated by the sender's Azimuth keys rather than checked against a hash, the identity rollup state is computed locally but app history trusts the host ship, and code runs as deterministic Nock with trusted C jets and no proof of delegated work |
| D5 Coordination pressure | ✗ 8% (address-space sales) | 0 · 0 · 0 · ½(Eyre/Iris HTTP) | relaying and sponsorship ride on owning valuable address space and Tlon-subsidized hosting, every ship needs the global Ethereum-anchored registry, and the HTTP server and client give only a web bridge |
| D6 Anti-capture | ◐ 35% (scarce hierarchy) | 0 · ½(paid IDs, concentrated) · ½(galaxy senate) · ½(escape + portable pier) | 256 galaxies plus urbit.org DNS and bootstrap defaults are the root, paid identities slow Sybils but concentrate senate votes in insiders and buyers, and escaping to a new sponsor stays inside the same hierarchy |
