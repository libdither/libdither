# Vitalik on the limits of collusion

*A T3 Code thread, 2026-10-30 to 2026-10-30: mechanism design and empty cores. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-30 03:00

what's vitalik's take on the limits of collusion in mechanism design?

## Claude · 2026-10-30 03:04

His main writing on this is the 2019 post ["On Collusion"](https://vitalik.eth.limo/general/2019/04/03/collusion.html). short version: The short version: collusion is not a bug but a fundamental limit. So the honest move is to pick mechanisms whose way of failing under collusion you can live with.

**The core argument**
- Classic game theory always has a stable Nash equilibrium. Once players can form coalitions, though, large classes of games have no stable outcome at all (an empty core).
- His example is a majority game: any group with more than half the players can grab a fixed pot and split it. Whatever split you pick, some other majority profits by overturning it, and that new coalition can then be overturned in turn. His argument: His argument: more than Arrow's theorem, this is why politics has no 'end of history.'
- So a mechanism that only works when players act alone is fragile. If it pays out per identity, an attacker can make many fake accounts, or keep one and pay real users a cent each to act for them.

**The tradeoff he lands on**
- Identity-free mechanisms (coin-weighted voting, staking) are immune to fake accounts, since splitting coins across accounts changes nothing. But whales can vote for themselves, and votes can be rented by borrowing tokens.
- Identity-based mechanisms (one account, one vote; Gitcoin's quadratic funding) resist whales but fall to cheap fake accounts and vote buying.
- For public-goods funding he concludes there is "an impossible tradeoff between either failing to incentivize legitimate public goods or over-subsidizing plutocracy" unless identity and collusion are solved directly.

**What he proposes**
1. Stay identity-free and design for limited collusion. Proof of work is safe against colluding groups with up to about 23% of hashpower (50% with clever engineering). Prediction markets, futarchy and security deposits make a bribed vote costly to the voter.
2. Attack the problem head-on: make votes unprovable, so a voter can secretly swap their key and a bribe can't be enforced. This is the cryptographic version of the secret ballot, and it later became MACI (Minimal Anti-Collusion Infrastructure). Pair it with identities that are hard to sell.
3. He says openly that this "will not solve collusion completely": friends on the same couch can still coordinate. The goal is to make collusion costly and manageable.

**Later refinement**
In 'Coordination, Good and Bad' (2020), collusion is just coordination we don't like. A mechanism can't tell good coordination from bad by itself, so he adds defenses outside the mechanism: decentralization that makes bad coordination harder, and the ability to fork away from an attacking coalition.

Bottom line: in general, no mechanism is collusion-proof. Choose how it fails on purpose, use cryptography to make bribes unenforceable, and keep a social backstop.
