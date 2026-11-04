# Is NEAR coherent, given Dither?

*A T3 Code thread, 2026-10-13 to 2026-10-13: a blockchain against Dither's design. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-13 01:32

is NEAR coherent given context of dither and how fudging hard this problem seems to be to solve

## Claude · 2026-10-13 01:33

I've read Dither's docs on consensus and money. Now I'm looking up NEAR Protocol's current design so I can compare the two.

## Claude · 2026-10-13 01:35

NEAR is coherent, but it's solving a different problem from Dither. NEAR asks how to make one shared global ledger fast and cheap. Dither asks how strangers can cooperate privately with nobody in charge, and its own docs conclude that you mostly don't need a global ledger for that: payments need no consensus, and only contested things like "two buyers, one name" need a small local vote (`research/stack/mathematical-core.md:251`). So NEAR is good engineering on a problem Dither argues it can mostly skip.

## Where NEAR holds together

- **Scaling is real work.** The chain is split into shards (sub-chains that each process part of the traffic). Validators get a proof bundle with each block, so ["no validator ever needs to store the full state"](https://ethresear.ch/t/stateless-validation-in-a-sharded-blockchain/18763#:~:text=no%20validator%20ever%20needs%20to%20store%20the%20full%20state).
- **It quietly agrees with Dither.** Once NEAR split into shards, contracts started talking to each other by message: ["cross-contract calls are asynchronous and independent"](https://docs.near.org/smart-contracts/anatomy/crosscontract#:~:text=cross%2Dcontract%20calls%20are%20asynchronous%20and%20independent), with no automatic rollback if one fails. NEAR pays for a global order but gives up the main thing a global order buys, which is "all of these steps happen or none do." What's left looks a lot like Dither's model: signed receipts plus cause-and-effect ordering.
- **Storage pricing is clean.** You lock up tokens for the data you store, at ["100kb per NEAR token"](https://docs.near.org/protocol/storage/storage-staking#:~:text=100kb%20per%20NEAR%20token). That's close to Dither's idea of pricing storage in byte-months.

## Where it doesn't hold together, judged by Dither's goals

- **The bolt-ons add trust.** Chain Signatures (NEAR signing transactions on other chains) runs on a separate key-sharing network that is ["composed of 8 independent nodes"](https://docs.near.org/chain-abstraction/chain-signatures#:~:text=composed%20of%208%20independent%20nodes). The whole system is only as trustworthy as its weakest add-on, not its ~250 validators. Dither's money chapter admits the same trap about its own first design: "every feature except a reason the pieces belonged together" (`research/stack/04-money.md:6`).
- **Governance follows the stake.** The 2025 inflation cut needed a [two-thirds vote](https://cryptoslate.com/near-protocol-faces-pivotal-vote-to-slash-token-inflation-by-half/#:~:text=66.67%25%20threshold). It [failed](https://thedefiant.io/news/blockchains/near-protocol-halving-upgrade-community-vote), mostly because exchange-run validators sat out. The core team shipped it anyway, in a release that switched on once ["more than 80% of stake"](https://github.com/near/nearcore/releases/tag/2.9.0#:~:text=more%20than%2080%25%20of%20stake) had upgraded. So in practice, core developers propose and big stakeholders approve by running the update. That's normal for blockchains, and it's exactly the "deciding together without the decision being buyable" problem left unsolved.
- **Concentration.** A third-party audit (not a primary source) puts the number of entities that could jointly control NEAR at [7 by stake and 1 by software](https://web3decentralization.com/chains/near/), since there's only one client implementation.
- **Missing pieces.** Stake is the only defense against fake accounts, so more money means more power. There's also no privacy at the base layer, while private routing is a core Dither feature.

## On how hard this is

NEAR is a useful data point. A well-funded team worked for years and solved the part with a clean engineering spec: ledger throughput. The parts Dither is stuck on have no known good solutions: counting people without ID checks, private routing, and governance that money can't buy. NEAR either answers those with "stake" or doesn't try. It didn't find a shortcut; it picked a smaller problem. The difficulty you're feeling is real, and it doesn't mean Dither's framing is confused.

One practical use for NEAR: for a pilot, an existing chain could handle the one narrow job Dither does need a vote for (like a name registry), instead of building that vote system from scratch.

## Out-of-date doc

`research/stack/roadmap.md:54` still says "No concrete consensus/ledger design (Stellar+IOTA hybrid is a preference, not a spec)". Line 30 calls one shared timestamp/ordering service "likely the *only* global consensus the stack needs". Both conflict with `mathematical-core.md:251` ("needs a blockchain nowhere") and with `04-money.md:6`, which calls the Stellar+IOTA design a discarded first try. I'd update those roadmap lines rather than delete them; the rest of the roadmap is still current.
