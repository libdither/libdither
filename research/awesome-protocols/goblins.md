# Spritely Goblins

- **Kind:** distributed app framework
- **Status:** 0.18.0 for Guile, experimental network protocol
- **Anchor:** `spritely-goblins`

## What it is

[Spritely Goblins](https://spritely.institute/goblins/) lets you grant access to individual objects across machines. Imagine inviting a friend to a shared notebook. You send them a [reference](https://files.spritely.institute/docs/guile-goblins/0.18.0/Using-the-CapTP-API.html) that lets them read entries and add comments. You keep the reference that can delete the notebook. A reference that carries permission like this is called an *object capability*.

Each object (an *actor*) handles messages and can change its own state. Goblins groups actors into event loops called *vats*. Within one vat, a [transaction](https://files.spritely.institute/docs/guile-goblins/0.18.0/Transactions-make-errors-survivable.html) can update the notebook and its index together. Across machines, the [Object Capability Network (OCapN)](https://files.spritely.institute/docs/guile-goblins/0.18.0/OCapN.html) carries messages and references between peers using the Capability Transport Protocol (CapTP).

## Scorecard

<!-- BEGIN:SCORECARD -->
| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (direct references) | 0 · ½(known objects) · ½(self-hosted actors) | a shared reference locates a known object and pipelining cuts round trips. Peers can host their own objects, but Goblins does no latency-based placement or load balancing |
| D2 Adaptive privacy | ◐ 50% (Tor or direct TLS) | ½(opt-in Tor) · ½(relay can read) · ½(per-reference transport) | apps choose a transport when sharing a reference. Tor hides endpoints, direct TLS exposes addresses, and the optional 0.18.0 relay can read calls |
| D3 Apps & light clients | ◐ 70% (actors + subscriptions) | 1 · 0 · 1 | clients can subscribe to updates and call remote actors without copying the archive. Saving an actor to disk lets its host restart, but calls need a live host |
| D4 Verification | ✗ 0% (access control) | 0 · 0 · 0 | capabilities limit who can call an object. A caller gets no built-in content hash, verifiable history or proof of a remote result, and running untrusted code needs a separate sandbox |
| D5 Coordination pressure | ◐ 38% (shared references) | 0 · 1 · ½(peer introductions) · 0 | groups can run privately and introduce peers by passing references. Apps handle merging histories, paying hosts and bridging to other protocols |
| D6 Anti-capture | ◐ 55% (object capabilities) | 1 · ½(explicit grants) · 0 · ½(local state only) | peers need no central directory. Extra identities confer no extra permissions, but one host can control a shared object. Apps set group rules and users can export only the state they hold |
<!-- END:SCORECARD -->

## Where it breaks

- **The host can go offline.** [Persistence](https://files.spritely.institute/docs/guile-goblins/0.18.0/Persistence.html) lets your laptop restore the notebook after a restart. If it holds the only copy, your friend has to wait for it to come back online.
- **The host can give a wrong answer.** Your friend can ask for all comments by a particular author. The reference alone gives them no way to check whether the host ran the search correctly or left out a result.
- **Privacy depends on the connection.** Apps can expose an object through a [Tor onion service](https://files.spritely.institute/docs/guile-goblins/0.18.0/Tor-Onion-Services.html) or use [direct TLS](https://files.spritely.institute/docs/guile-goblins/0.18.0/TCP-_002b-TLS.html), which exposes peer addresses. With [Prelay](https://files.spritely.institute/docs/guile-goblins/0.18.0/Prelay.html), the optional relay in Goblins 0.18.0, the relay operator can read and change messages.

## What Dither does instead

- Dither's proposed [resource market](../stack/03-market.md) would pay other peers to hold copies and serve them while the author is offline.
- Dither's design lets the reader [check delegated work](../stack/01-agent.md#certainty-has-a-price-list), for example by asking independent peers to repeat a search on the same snapshot.
- Dither aims to let each app set [privacy and latency targets](../dither/02-routing.md) for its traffic. The routing design still leaks some information about a peer's location.

## What Dither should borrow

- **Make limited access easy to share.** A [facet](https://files.spritely.institute/docs/guile-goblins/0.18.0/Facet.html) wraps an object and exposes just the operations the recipient needs. A search worker could get read access to one snapshot and a place to send results.
- **Send dependent requests together.** With [promise pipelining](https://files.spritely.institute/docs/guile-goblins/0.18.0/Promise-pipelining.html), a client can ask a peer to open a notebook and immediately ask the returned object for its first page. That saves a network round trip when the peer can handle both requests.

## Status honesty

This scores [Guile Goblins 0.18.0](https://files.spritely.institute/docs/guile-goblins/0.18.0/), which ships distributed objects and [live subscriptions](https://files.spritely.institute/docs/guile-goblins/0.18.0/Pubsub.html). Spritely announced [end-to-end encrypted relays](https://spritely.institute/news/end-to-end-encrypted-relays-for-ocapn.html) for a later release. Its separate [ActivityPub prototype](https://spritely.institute/news/mandy-activitypub-on-goblins.html) handles HTTP requests but leaves federation for future work. Dither's storage market and checks on delegated searches are still design proposals.

## Notes & full write-up

### What happens when two people edit offline?

Spritely's [Brassica Chat experiment](https://spritely.institute/news/composing-capability-security-and-conflict-free-replicated-data-types.html) shows what an app adds. Alice gives Bob and Carol separate invitations to her chat room. If Alice goes offline, both can still write to their local copies. They exchange those edits when Alice returns, or sooner if they share references directly with each other.

The app keeps a signed history of edits and uses certificates to decide which changes each replica should accept. That separates permission to *connect to a replica* from permission to *edit a particular post*. Goblins supplies the first. The chat app implements the second.

### What does the verification score miss?

In [Spritely's chat tutorial](https://files.spritely.institute/docs/guile-goblins/0.18.0/Example-Simple-chat-via-TCP_002dTLS.html), a room can introduce two peers by passing a reference between them. Neither peer needs an account in a global directory. Creating a thousand new accounts on your own machine gives you no extra rights to someone else's private objects.

That protection matters even though it earns no points for verification. Dither's rubric asks whether a reader can check data, verify a remote computation or safely run someone else's code. As [Spritely's design paper](https://files.spritely.institute/papers/spritely-core.html#application-library-safety) explains, limiting what remote peers can call still leaves the host responsible for safely running local code.
