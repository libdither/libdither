# Quiet's design against disp's problems

*A T3 Code thread, 2026-10-27 to 2026-10-28: a messaging app's how-it-works page. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-27 21:38

investigate this in the context of the problems disp identifies https://tryquiet.org/#How-it-works (does it suffer from the problems? why/whynot?)

## Claude · 2026-10-27 21:41

Checking one link in the disp doc, then writing up.

## Claude · 2026-10-27 21:43

I read &quot;the problems disp identifies&quot; as the four bullets in research/disp/disp.md. (Disp is Dither's self-checking programming language.) If you meant Dither's broader goals instead, tell me and I'll redo it against those. Quiet is a chat app for small teams that runs peer-to-peer over Tor. Quiet has all four problems. That isn't a knock on Quiet in particular: any app built in a normal language is in the same spot. Quiet's changelog just happens to be a clear record of the cost.

## 1. Distributed code has to be bug-free

**Yes, it has this problem, and badly.** Quiet is TypeScript on Node. It uses OrbitDB (a shared database that merges edits from peers) over libp2p and Tor. There is no formal spec, no proof, and no audit. The [README](https://github.com/TryQuiet/quiet/) says "Quiet is not audited and should not be used when privacy and security are critical." The [protocol wiki page](https://github.com/TryQuiet/quiet/wiki/Protocol) is from 2022 and only covers connecting over Tor. The [threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model) lists invariants (rules that must always hold), but nothing checks the code against them. It also leaves out, on purpose, whether the chat history is complete and in the right order.

The [9.0.0 changelog](https://github.com/TryQuiet/quiet/blob/develop/CHANGELOG.md#900) shows exactly the kind of bug disp worries about:
- "Sigchain changes were not signed, so any community member could forge changes attributed to another member."
- A storage server "could add an identity it controlled to a community as a full member without any invitation."
- Anyone who saw an invite proof could reuse it to get in.
- A member "could post a message in that channel that all clients displayed as coming from a different member."
- A fix to who can grant roles "shipped in 7.3.x, was reverted in 8.0.0, and is restored." That's an old bug coming back, which is what a checked invariant would stop.

Sync bugs keep coming back too. [10.0.0](https://github.com/TryQuiet/quiet/blob/develop/CHANGELOG.md#1000) has "Recover peer synchronization across reconnects." [11.1.0](https://github.com/TryQuiet/quiet/blob/develop/CHANGELOG.md#1110) fixes a DM that would otherwise have been lost "permanently." Message order just trusts each sender's clock: "Quiet trusts that these timestamps are correct" ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ)). Each of these is a property you could write as a type.

## 2. Proven optimizations

**Not directly relevant.** Quiet doesn't try to do this. The closest symptom is size: the README puts the limit at "~30-100 members." That limit comes from the design (every peer gossips every message over Tor), not from slow low-level code. So disp's version, proven rewrites all the way down to assembly, wouldn't fix Quiet's main bottleneck. A proven rewrite of the *protocol* would, for example swapping the sync method without breaking anyone. That's really problem 3.

## 3. Ossification and safe upgrades

Yes, this is the clearest match. Quiet has no way to bring old data or old peers over to a new design. It just starts over:
- 11.0.0: "existing 10.x communities and identities are not migrated"
- 10.0.0: "existing 9.x communities and identities are not migrated"
- 8.0.0 changed the invite and signing format, breaking compatibility
- Older releases reportedly told users to "create a new community and re-invite members." I only saw this in a summary, not word for word.

Each community is its own closed network. Every member has to move to the new major version together. The history doesn't come along. This is exactly what disp's "no ossification" point is aimed at. With data addressed by its hash and proven equivalences, a new format could rewrite the old one, so nothing would need resetting. Strictly, Quiet has the opposite of ossification, since it changes freely. But it pays for every change by wiping data. Both problems come from the same missing tool: a way to prove that a change keeps the old meaning.

## 4. Program synthesis

**Doesn't apply.** Nobody expects a chat app to have it. The only link is indirect. Quiet's long list of hand-written fixes for timing bugs is the sort of work that "write the rule, let a tool find code that meets it" would cut down.

## Where Quiet *doesn't* have these problems

- It skips a lot of networking work by leaning on Tor for getting through home routers, finding peers, and hiding IP addresses. So the code Quiet writes itself stays small. The cost is a hard dependency: "For now, Quiet depends on Tor."
- Its trust model is deliberately simple: the community owner is the certificate authority, the one who signs everyone's membership. That's a single point of trust, but it's easy to reason about, so there's less to verify.

## Caveats about the sources

Quiet's own pages contradict each other:
- The landing page says there are no servers, but the changelog has a "storage service (QSS)" relay.
- The README says multi-device and DMs are missing, but 11.x ships both.
- The FAQ (2023) says there's no mobile app, but Android and iOS apps exist now.

Where they conflict, I went with the changelog. The changelog I read stops at 11.1.0, while releases go up to 11.3.x.

Nothing in `research/disp/` looked out of date for this question.

## User · 2026-10-27 21:45

sorry meant

investigate this in the context of the problems dither identifies https://tryquiet.org/#How-it-works (does it suffer from the problems? why/whynot?)

## Claude · 2026-10-27 21:47

Writing up the Quiet comparison now.

## Claude · 2026-10-27 21:48

Quiet is a well-built version of the overview's "second attempt" ([research/stack/overview.md](research/stack/overview.md)): chat where messages live only on the members' own devices. It avoids some of Dither's problems by staying small and trusted, and handles the rest by making the community owner the authority. It still runs into most of the walls Dither names, but it picks a group size where they don't hurt yet.

**How Quiet works:** each community is its own sealed network. Members reach each other only over Tor onion services ([README](https://github.com/TryQuiet/quiet/#technical-overview)). Every member keeps a full copy of the chat, and copies sync through OrbitDB, a shared log that merges without conflicts ([how it works](https://github.com/TryQuiet/quiet/#how-it-works)). The owner acts as a certificate authority: no certificate signed by the owner, no access.

## Against the nine walls in the stack overview

| Dither's problem | Does Quiet suffer from it? | Why |
|---|---|---|
| 1. Laptops sleep, so the archive has to live somewhere | **Yes, fully** | Delivery needs "a continuous chain of online peers" ([README #6](https://github.com/TryQuiet/quiet/#technical-overview)). Members must be online "at continuously overlapping times" ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#session)). The owner must be online for anyone to join ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#why-is-joining-a-community-so-slow-sometimes)). |
| 2. Paying strangers to store data | **Avoided by staying small** | Strangers never hold data. The cost is that every device holds everything, and the state "will grow and grow until it is too big for any user's device" ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-sending-images-and-files-work-in-quiet)). Their fix is to delete old messages after a set time, so the five-year archive in the overview's knitting-circle story is exactly what Quiet gives up. |
| 3. There is no market. |
| 4. Counting people (one person, a thousand fake accounts) | **Solved by a gatekeeper** | Joining is invite-only, and the owner signs every account. Known weak points: a bad owner can issue duplicate usernames ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-username-registration-work)), members can post messages that look like another member's, and a member can "prevent the owner from removing them" ([threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model#known-weaknesses)). |
| 5. All the Tor problems in comparisons.md exist in Quiet too. That means few relays, slow random routes, the same three hops for everyone, and central directory servers ([comparisons.md](research/comparisons.md)). Someone watching the whole network still "learns which members are communicating to each other, and when" ([threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model#known-weaknesses)). If Tor is down, Quiet is down ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#if-the-tor-network-goes-down-will-quiet-still-work)). |
| 6. Checking work done by others | **Mostly avoided** | Nobody stores or computes for anyone else, so there's little to check. One gap: message order relies on each sender's own timestamp ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#how-does-quiet-order-messages-right-now)). |
| 7. Moderation without a single boss | **Yes** | The owner is the boss, and moderation tools are planned for after 1.0 ([README](https://github.com/TryQuiet/quiet/#post-10-features)). Removing members isn't built yet. |
| 8. The only one with power is the owner. ([threat model](https://github.com/TryQuiet/quiet/wiki/Threat-Model#security-invariants)) |
| 9. Surviving a split | Not addressed | Everyone has a full copy, so a group that splits keeps the history in principle. There's no tooling for it, though. |

## Where it agrees with Dither

- **No DHT and no blockchain.** A DHT is a shared lookup table spread across many machines. Instead, peers find each other from the synced member list, and the merging log takes the place of global agreement. Both choices match the diagnosis in [comparisons.md](research/comparisons.md).
- **Almost no servers.** Two remain: GitHub for updates, and Apple's push service for iOS notifications ([FAQ](https://github.com/TryQuiet/quiet/wiki/Quiet-FAQ#does-quiet-use-servers-at-all)).
- **Phones.** Phones are the weak spot.It's the same as Dither's prediction for light devices. Phones hold full copies, and the iOS app has no notifications ([README](https://github.com/TryQuiet/quiet/#features)).

## What this means for Dither

Quiet sets the bar for small groups that trust each other: about 30 to 100 members, which is their stated limit ([README](https://github.com/TryQuiet/quiet/#post-10-features)). For small groups, Dither's machinery is probably overkill.

Dither starts to matter where Quiet's assumptions break:
- members who aren't online at the same time
- history too big for a phone
- groups too big or too open for one owner
- attackers who watch network traffic

That list is a good way to pitch Dither's chat app. Also, Quiet itself says it's beta and hasn't had a security audit ([README](https://github.com/TryQuiet/quiet/#contributing-to-quiet)).

**Docs:** [comparisons.md](research/comparisons.md) has no entry for small-group peer-to-peer chat apps like Quiet, Briar, Berty and Session. Quiet is the closest version of the overview's second attempt, so it would be a good entry. I haven't edited anything.

Separately, [research/dither/advantages.md](research/dither/advantages.md) looks out of date. It still has a "should I integrate this somewhere else?" note and an empty TODO list of problems. The overview's nine walls now cover those problems, so its "Disadvantages" half could be deleted or replaced with a link to the overview.

*Automation Opportunity:* none worth it. This took one page fetch and three file reads.

## User · 2026-10-27 22:03

lets update and push comparisons. additionally fix italisized sidebar in docs going away when on one of the italisized articles (push as well) [image not included]

## Claude · 2026-10-27 22:04

Confirmed: on nested pages the sidebar links become `../../stack/…`, so the CSS `href^="stack/"` prefix match fails. Now writing the comparisons entry and the CSS fix.

## Claude · 2026-10-27 22:04

I made both changes and pushed them to `main` as two commits.

**Sidebar italics** (`5fd6187`): the italics only applied to sidebar links that start with `stack/`. But mdBook writes sidebar links relative to the page you're on. On a page under `stack/notes/`, the link becomes `../../stack/01-agent.html` (I checked this on the live site), so the match failed. The fix in [research/custom.css](research/custom.css) matches `stack/` anywhere in a link, plus any link ending in `comparisons.html`. I couldn't build the docs here because mdbook isn't installed, so the fix is untested. Check it once the deploy finishes.

**Comparisons** (`3f47024`): I wrote a Quiet section at the end of comparisons.md, in the same format as the other entries. It covers Quiet's issues, where it agrees with Dither, and Dither's approach. A short status note says plainly that Quiet ships today and Dither's chat app doesn't exist yet ([research/comparisons.md](research/comparisons.md)). The section links to Quiet's README, FAQ and threat model, and back to the stack chapters.

*Automation Opportunity:* adding mdbook to the dev shell in `flake.nix` would let me check docs changes locally before pushing.

## User · 2026-10-28 04:32

do automation op, and commit+push

## Claude · 2026-10-28 04:32

The website's own flake already has mdbook. I'll add mdbook and mdbook-katex to the root dev shell too, then use it to check the sidebar fix.

## Claude · 2026-10-28 04:33

The local mdbook (0.4.50) draws the sidebar with `toc.js` instead of inline HTML. Checking that the new selector still matches there:

## Claude · 2026-10-28 04:33

Both versions write links that the new selector matches. Committing and pushing:

## Claude · 2026-10-28 04:33

I added mdbook and mdbook-katex to the dev shell in the root [flake.nix](flake.nix) and pushed it as `89a35ce`. Now `nix develop` and then `mdbook build research -d /tmp/docs` builds the docs locally.

I used it to check the sidebar fix, and the build worked. The two mdbook versions write sidebar links differently:
- **Local (0.4.50):** a script adds the `../` prefix to each link.
- **CI (0.4.31):** the links are written straight into each page.

The new selector matches both forms, so the italics should stay on nested pages with either version.

Two caveats:
- mdbook-katex was built for mdbook 0.4.48, so it prints a version mismatch warning on every build. The build still succeeds.
- The dev shell's mdbook isn't the version CI pins, so a local build won't exactly match the live site.

The website's own flake already had mdbook; this just saves you from switching into it.
