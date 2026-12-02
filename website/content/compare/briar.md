---
title: "Briar vs Dither"
projectSlug: "briar"
projectName: "Briar"
kind: "friend-to-friend messenger"
status: "shipped, now maintenance-only"
weight: 27
---

## What it is

[Briar](https://briarproject.org/how-it-works/) is a messenger for activists and journalists with no servers at all: "messages are synchronized directly between the users' devices", over Tor when the internet is up and over Bluetooth, Wi-Fi or memory cards when it is down. Your phone only ever connects to your own contacts, and only accepts connections from them ([protocol overview](https://code.briarproject.org/briar/briar/-/wikis/A-Quick-Overview-of-the-Protocol-Stack#connecting-to-contacts)). Contacts are added by scanning QR codes in person or by swapping `briar://` links.

Underneath sits **Bramble**, a small suite of written specs:

- **BTP** (transport security): one encrypted, forward-secret channel that works over any transport able to carry bytes, "with latencies varying from milliseconds to days", including "disks sent through the mail" ([BTP §1.1–1.2](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BTP.md#11-motivation)). It has no plaintext headers, so streams look random.
- **BSP** (sync): syncs immutable, hash-addressed messages inside "groups". Each message names its dependencies, so all devices deliver messages in causal order ([BSP §5](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BSP.md#5-the-message-graph)).
- **BQP / BRP / BHP** (key agreement): QR-code key exchange in person ([BQP](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BQP.md#1-introduction)); per-pair Tor onion addresses derived from the two keys for adding contacts remotely ([BRP §2.2](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BRP.md#22-creating-network-endpoints)); and a handshake that upgrades to forward-secret keys ([BHP](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BHP.md#1-introduction)).

Private chat, private groups, forums, blogs and imported RSS feeds are all "clients" running on that one sync layer ([data sync](https://code.briarproject.org/briar/briar/-/wikis/A-Quick-Overview-of-the-Protocol-Stack#data-sync)). [Briar Mailbox](https://briarproject.org/news/2023-briar-mailbox-released/) (2023) is a companion app for a spare, always-on Android phone. It holds encrypted messages while you are offline. In July 2026 the team said the project is in [maintenance mode](https://briarproject.org/news/2026-maintenance-mode/): unfunded, with only essential security fixes.

### How a Briar message travels

1. **Meeting.** Two phones scan each other's QR codes, connect over Bluetooth or LAN, swap ephemeral keys matching the QR commitments, and derive a master key ([BQP §1.1](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BQP.md#11-outline)). Remote adds use `briar://` links and BRP onion rendezvous instead.
2. **Connecting.** Each transport plugin advertises how to reach you (onion address, LAN IP and port, Bluetooth address) to contacts only, through an internal "transport properties" client.
3. **Securing.** BTP tags each stream with a one-time pseudo-random tag both sides can predict, so the receiver knows which key to use without any plaintext header. Keys rotate per period, at least 24 hours because phone clocks drift ([BTP §1.5](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BTP.md#15-prerequisites)). Primitives are BLAKE2b and XSalsa20/Poly1305 ([BTP §1.7](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BTP.md#17-cryptographic-primitives)).
4. **Syncing.** BSP swaps offers, requests, messages and acks for groups both sides share. Message IDs hash the group ID, timestamp and body with BLAKE2b ([BSP §2.4](https://code.briarproject.org/briar/briar-spec/blob/master/protocols/BSP.md#24-messages)). The client checks each message only after its dependencies arrive. An invalid message, and everything depending on it, is deleted.
5. **Spreading.** A forum or blog post goes to a contact only if both of you subscribe and have told each other so. Each recipient then applies the same rule "across the social graph" ([FAQ](https://code.briarproject.org/briar/briar/-/wikis/FAQ#when-do-posts-in-forumsgroupsblogs-get-shared-with-others)). Private-group posts are signed and chain to the author's previous post ([`GroupMessageFactoryImpl`](https://github.com/briar/briar/blob/e48ed0217e0480774fdb8d247d4aac5ac170549c/briar-core/src/main/java/org/briarproject/briar/privategroup/GroupMessageFactoryImpl.java#L82-L94)). Joining needs an invite signed by the creator ([`GroupMessageValidator`](https://github.com/briar/briar/blob/e48ed0217e0480774fdb8d247d4aac5ac170549c/briar-core/src/main/java/org/briarproject/briar/privategroup/GroupMessageValidator.java#L110-L117)). Forum posts are signed too ([`ForumPostFactoryImpl`](https://github.com/briar/briar/blob/e48ed0217e0480774fdb8d247d4aac5ac170549c/briar-core/src/main/java/org/briarproject/briar/forum/ForumPostFactoryImpl.java#L46)).

### Audits

- **Cure53, March 2017** ([report](https://briarproject.org/raw/BRP-01-report.pdf)): 6 testers, 13 days, Android app plus the BQP/BSP/BTP specs. They found 12 issues, one High: a DNS leak during RSS import that could break the anonymity promise. Crypto code was "exceptionally clear and sound, with no vulnerabilities spotted". They advised a second audit once development was complete. Briar says everything was fixed before the first public release ([FAQ](https://code.briarproject.org/briar/briar/-/wikis/FAQ#has-briar-been-independently-audited)).
- **ETH Zürich, 2023**: three issues, including a "poorly designed cryptographic handshake" in BHP that Tor kept from being exploitable. All were fixed in 1.4.22 and 1.5.3 ([post](https://briarproject.org/news/2023-three-security-issues-found-and-fixed/)).
- **Radically Open Security, Sept–Oct 2023**: Android and desktop apps plus protocols. Six issues (one moderate, five low); four were fixed by the 2024 retest, and OTF-003 (Tor over unsandboxed TCP) and OTF-005 (remote contacts can't be fully verified) are still open ([OTF summary](https://www.opentech.fund/security-safety-audits/briar-security-audit/), [report PDF](https://www.opentech.fund/wp-content/uploads/2024/06/report_briar-android.pdf)).

### Where Briar agrees with Dither

Both have no servers, no DHT (Briar peers come straight from the contact list) and no blockchain. Briar's ordering comes from hash-linked dependencies rather than global consensus, close to "gossip, signatures, and causality" in [2 · Coupling](/docs/stack/02-coupling.html). Both treat mutable shared state as messages in an immutable hash DAG, and both fear a few big providers capturing everyone (Briar's one-user-one-mailbox rule, Dither's [anti-landlord stack](/docs/stack/overview.html#the-descent)).

### Source access note

`code.briarproject.org` refused automated fetches (HTTP 403) while this was written. The spec, wiki and FAQ text cited above was read from Wayback Machine copies of the same URLs (snapshots from late 2025 to Nov 2026), and source-code claims were checked on the [GitHub mirror](https://github.com/briar/briar) at commit `e48ed021` (2026-11-26). The links point at the canonical pages. GitLab heading anchors were derived from heading text and not clicked through†.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 35% (Tor + nearby) | ½(nearby links) · ½(contact list) · 0 | long-range sync rides topology-oblivious Tor onion circuits while same-Wi-Fi or Bluetooth contacts connect directly; peers come from the contact list with no DHT walk |
| D2 Adaptive privacy | **✅ 85% (per-contact onions)** | 1 · 1 · ½(transport toggles) | per-contact Tor onion addresses hide the social graph from outsiders and sync is offered only to contacts; users can switch Tor, Wi-Fi and Bluetooth on or off, but nearby links are linkable and contacts learn device addresses |
| D3 Apps & light clients | ◐ 35% (built-in clients) | ½(built-in clients) · ½(own mailbox) · 0 | one generic group-sync layer carries chat, private groups, forums and blogs but no third-party apps; offline delivery needs your own always-on spare phone as a Mailbox and every subscriber stores the whole forum |
| D4 Verification | ◐ 70% (signed hash DAG) | 1 · 1 · 0 | messages are addressed by BLAKE2b hash with hash-linked dependencies and author signatures so readers verify causal history; no third-party code or verifiable delegated work |
| D5 Coordination pressure | ◐ 45% (friend-to-friend sync) | 0 · 1 · ½(forum spread) · ½(RSS import) | no resource incentives; works between nearby phones with no internet or registry, forums spread contact-to-contact across clusters, and RSS feeds import as blogs, but Briar only talks to Briar |
| D6 Anti-capture | ◐ 40% (no servers, no mods) | ½(Tor for distance) · ½(contacts only) · 0 · ½(forums outlive creator) | no servers but long-range reach depends on Tor directory authorities; strangers reach you only through accepted contacts; no forum moderation, private groups die with their creator, and no backup or multi-device |
