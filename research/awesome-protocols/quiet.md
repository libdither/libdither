# Quiet

- **Kind:** serverless team chat
- **Status:** ships desktop & Android
- **Anchor:** `quiet`

## What it is

[Quiet](https://tryquiet.org/#How-it-works) is a Slack/Discord replacement for small teams with no servers: each community is its own sealed network, members connect only to each other over [Tor onion services](https://github.com/TryQuiet/quiet/#technical-overview), every member keeps a full replica of the community's data, and replicas sync through OrbitDB, an IPFS-based CRDT log ([how it works](https://github.com/TryQuiet/quiet/#how-it-works)). The community owner acts as a certificate authority; an owner-signed certificate is required to connect to peers at all. It is the closest deployed example of the "real peer-to-peer, messages living on the members' own machines" attempt in the [stack overview's descent](../stack/overview.md#the-descent) — and a useful one, because it shows which walls a well-built version of that design hits and which it sidesteps by staying small.

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ✗ 18% (via Tor) | 0 · ½(member log) · 0 | routes exclusively over Tor onion services; peer list comes from the synced community log with no DHT |
| D2 Adaptive privacy | ◐ 70% (Tor onions) | 1 · 1 · 0 | members connect only over Tor onion services with no dial; global passive observer still sees member activity |
| D3 Apps & light clients | ✗ 20% (chat only) | ½(chat silo) · 0 · 0 | OrbitDB CRDT log for team chat only; requires continuous chain of online members and full community replica on every device |
| D4 Verification | ◐ 52% (OrbitDB log) | 1 · ½(trusts timestamps) · 0 | content-addressed IPFS/OrbitDB entries; message order trusts senders' timestamps and threat model notes spoofing risk |
| D5 Coordination pressure | ◐ 25% (sealed local group) | 0 · 1 · 0 · 0 | no resource incentives; works locally and adversarially to outsiders, but communities are sealed 30–100 person silos that cannot merge outward |
| D6 Anti-capture | ✗ 15% (owner is mod-king) | ½(owner CA) · 0 · 0 · 0 | almost no servers (GitHub updates + Apple push), but community owner acts as central CA and single mod-king; no exit with community certs |
<!-- END:SCORECARD -->

## Where it breaks

- **Liveness-bound delivery.** Messages arrive only through "a continuous chain of online peers" ([README](https://github.com/TryQuiet/quiet/#technical-overview)); communities "rely on community members being online, at continuously overlapping times" ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#session)). The owner must be online for anyone to join ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#why-is-joining-a-community-so-slow-sometimes)). This is wall 1 of the descent ("laptops sleep"), unsolved.
- **Full replication on every device.** No stranger ever holds data, so there is nothing to pay for — but a group's state "will grow and grow until it is too big for any user's device" ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-sending-images-and-files-work-in-quiet)), and the planned answer is timed deletion. A multi-year community archive is exactly what the design gives up. Phones carry the full replica too, and the iOS app has no notifications without a central push service ([README](https://github.com/TryQuiet/quiet/#features)).
- **Inherits Tor's problems.** Everything listed under [Tor](./tor.md) applies: few relays, topology-oblivious routes, one fixed anonymity level, central directory authorities. If Tor is down, Quiet does not work ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#if-the-tor-network-goes-down-will-quiet-still-work)), and a global passive observer still "learns which MEMBERS are communicating to each other, and when" ([threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model#known-weaknesses)).
- **The owner is the mod-king.** Sybil resistance, membership, moderation, and governance all reduce to one owner's key. A malicious owner can issue duplicate usernames ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-username-registration-work)); member removal and moderation tools are not yet built ([README](https://github.com/TryQuiet/quiet/#post-10-features)), and the threat model concedes a member can "prevent the owner from removing them" and send messages that appear to come from another member ([threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model#known-weaknesses)).
- **Small by construction.** The stated limit is roughly 30–100 members per community ([README](https://github.com/TryQuiet/quiet/#post-10-features)). Message order trusts senders' timestamps ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-quiet-order-messages-right-now)). The project describes itself as unaudited and not for security-critical use ([README](https://github.com/TryQuiet/quiet/#contributing-to-quiet)).

## What Dither does instead

- For a small group that trusts its owner and is online at overlapping times, Quiet's design is close to sufficient, and most of Dither's machinery would be overkill. Dither's case begins exactly where Quiet's assumptions break: members who are rarely online together, history larger than a phone, groups too large or too open for a single owner, and adversaries who watch traffic.
- Persistence across sleeping members is meant to come from paid storage by non-members ([3 · The Market](../stack/03-market.md)), with possession checked rather than trusted ([1 · The Agent](../stack/01-agent.md)), instead of from full replication on every member's device.
- Membership and moderation are meant to rest on correlation-aware Sybil accounting and group mechanisms ([5 · The Immune System](../stack/05-immune.md), [6 · Governance](../stack/06-governance.md)) rather than a single certificate authority.
- Anonymity comes from [Dither Anonymous Routing](../dither/02-routing.md) instead of a dependency on Tor, with the same caveats as in the [Tor](./tor.md) section.

## Status honesty

Quiet ships working desktop and Android apps today; Dither Chat does not exist yet. Quiet is the baseline Dither Chat has to beat for small groups, and the honest pitch is the list of conditions above under which Quiet stops working.

## Notes & full write-up

### Where Quiet agrees with Dither

No DHT (peers come from the synced member list), no blockchain (a CRDT log replaces global consensus), mutable shared state as the core primitive, and almost no servers (the remaining ones are GitHub for updates and Apple's push service — [FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#does-quiet-use-servers-at-all)).
