---
title: 'Dither'
---

# Dither

*An open-source toolbox for creating privacy-respecting decentralized applications capable of replacing centralized internet services.*

Vast swaths of the internet depend on a handful of companies to stay running. That creates central points of failure, censorship, and surveillance, with personal data sitting in corporate datacenters at the whim of companies and governments. Dither's goal is to let programmers build applications with no central points of failure, no single organization in control, and user-controlled data.

In practice, Dither is meant to run as small, interdependent modules on your machine: a core process that handles networking and sandboxing, a swarm of services for routing, storage, and identity, and lightweight user interfaces on top.{{< note >}}Details on the local process model live in [the main spec](/docs/dither.html#structure).{{< /note >}} Once the core pieces work, the first target application is a decentralized chat app ([Dither Chat](/docs/applications/dither-chat.html)). Three principles guide the design:{{< note >}}See [Core Design Tenets](/docs/dither.html#core-design-tenets). Most of Dither is still in design and simulation rather than finished software.{{< /note >}}

- Dither should be as modular as possible.
- Protocols, formats, and communities should interoperate with existing ones wherever possible.
- Over time, Dither should rely on itself rather than centralized infrastructure.

![Figure 1. Planned node layout: a sandboxed core process hosting a modular swarm of peer-to-peer services beneath thin application interfaces.](/diagrams/node.svg)

## Research Projects

Getting from that goal to something usable means solving problems that still trip up existing decentralized networks: Tor and I2P are slow, BitTorrent and IPFS lookups leak queries and burn round trips, Quiet breaks when laptops sleep, the new Freenet omits privacy and incentives, and AT Protocol keeps hosted servers.{{< note >}}Full side-by-side notes in [Comparisons to Other Networks](/docs/comparisons.html), including where those deployed systems are ahead of Dither today.{{< /note >}} Each thread below attacks one of those walls.

### Distance-based anonymous routing

*Simulated in Rust · [whitepaper PDF](/papers/distance-based-routing-whitepaper.pdf) · [spec](/docs/dither/02-routing.html)*

Conventional onion networks pick relay hops randomly, ignoring geography and bandwidth, and give every application the same fixed circuit length. Dither embeds nodes in a measured latency-coordinate space so applications can choose how untraceable a connection should be and bound its latency overhead.{{< note >}}Trade-off: latency coordinates leak coarse geography. Tighter latency bounds give a smaller anonymity set, exposing the privacy-vs-speed dial explicitly instead of hiding it.{{< /note >}} Every node acts as a potential relay, with contribution accounting replacing volunteer-only capacity.

![Figure 2. Peer positions reflect measured latency. Restricting relay choice to an ellipse between endpoints bounds round-trip overhead while preserving onion routing.](/diagrams/routing.svg)

### Directional trail search & mutable hash links

*Design notes · [Directional Trail Search](/docs/dither/directional-trail-search.html) · [Reverse Hash Lookup](/docs/dither/reverse-hash-lookup.html)*

Finding public data through a Kademlia DHT (BitTorrent, IPFS) takes iterative round trips across random peers and leaks what you are looking for. Directional Trail Search has hosts lay short counting Bloom-filter trails toward coordinate landmarks, so lookups intersect a trail and follow it over anonymous routes.{{< note >}}Open limitation: trails work well for popular content, but rare items have no persistence guarantee without paid hosting.{{< /note >}} On top of immutable content hashes, Reverse Hash Lookup indexes signed pointer links to support mutable feeds and comment trees.

![Figure 3. Instead of stepping through distant hash-space peers, hosts advertise content along coordinate trails that queries intersect and follow.](/diagrams/trails.svg)

### Disp: hash-addressed verifiable programs

*Working prototype · [GitHub](https://github.com/libdither/disp) · [spec](/docs/disp/disp.html) · [walkthrough](/disp/interactive-walkthrough.html)*

A decentralized internet needs more than a way to move data around; it needs a way to send someone a program and have their computer verify what it does before running it, without trusting whoever wrote it. Disp stores programs as hash-addressed data structures instead of text files, checked by a type system written inside the language itself.{{< note >}}Most active implementation work is going into Disp at the moment, since much of the rest of Dither is meant to be built with it.{{< /note >}}

![Figure 4. Programs travel as content-addressed data structures and are checked locally against a Disp-defined type system before running.](/diagrams/disp.svg)

### The Decentralization Stack: markets, immunity, and forks

*Design draft · [7-chapter overview](/docs/stack/overview.html) · [open questions](/docs/stack/open-questions.html)*

Even with fast routing and verifiable code, a real community hits economic and social walls. Pure members-only P2P (Quiet) breaks when laptops sleep; goodwill hosting (Freenet) has no incentive layer; swappable cloud servers (AT Protocol, Matrix) keep landlords in the loop. The stack drafts explore an integrated answer: verifying strangers' storage and compute work, paying for it with slowly decaying pool shares (demurrage) that resist hoarding, weighting accounts by behavioral independence (`n_eff`) instead of an identity authority, and keeping forks cheap.{{< note >}}Chapters were drafted with an AI collaborator under author direction ([disclosure](/docs/stack/ai-disclosure.html)). The load-bearing open problem is separating honest agreement from coordinated puppet accounts in finite data ([ch. 5](/docs/stack/05-immune.html)).{{< /note >}}

![Figure 5. Where Dither's research layers sit alongside the layers existing decentralized systems mostly cover.](/diagrams/stack.svg)

### Learner Theory: markets and neural nets as one price system

*Published · [talk & slides](/learner-theory/) · [interactive explainer](/learner-theory/explainer/) · [timeline](/learner-theory/timeline/)*

Investigating whether Dither's decentralized price and credit-assignment loops stay stable spun off a standalone math thread. Learner Theory shows that urban land markets (rent, height limits, sprawl) and competing neural layers (adaptation, firing caps, credit assignment) obey the exact same equilibrium model, with live interactive simulations you can drag and test in the browser.{{< note >}}Lives in `learner-theory/` in the main repo alongside derivations and browser experiments.{{< /note >}}

## Index & Status

| Project | State | Entry points |
| --- | --- | --- |
| Prior-art comparisons | active notes | [BitTorrent, Tor, I2P, Freenet, Quiet, ATProto](/docs/comparisons.html) |
| Anonymous routing | simulated | [spec](/docs/dither/02-routing.html), [whitepaper PDF](/papers/distance-based-routing-whitepaper.pdf), Rust simulator in `node/` |
| Trail search & links | design notes | [Directional Trail Search](/docs/dither/directional-trail-search.html), [Reverse Hash Lookup](/docs/dither/reverse-hash-lookup.html) |
| Disp language | prototype | [repository](https://github.com/libdither/disp), [spec](/docs/disp/disp.html), [walkthrough](/disp/interactive-walkthrough.html) |
| Decentralization stack | design draft | [7-chapter overview](/docs/stack/overview.html), [open questions](/docs/stack/open-questions.html) |
| Learner Theory | published | [talk](/learner-theory/), [interactive explainer](/learner-theory/explainer/), [timeline](/learner-theory/timeline/) |
