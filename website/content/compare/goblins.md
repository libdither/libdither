---
title: "Spritely Goblins vs Dither"
projectSlug: "goblins"
projectName: "Spritely Goblins"
kind: "distributed app framework"
status: "0.18.0 for Guile, experimental network protocol"
weight: 25
---

## What it is

[Spritely Goblins](https://spritely.institute/goblins/) lets you grant access to individual objects across machines. Imagine inviting a friend to a shared notebook. You send them a [reference](https://files.spritely.institute/docs/guile-goblins/0.18.0/Using-the-CapTP-API.html) that lets them read entries and add comments. You keep the reference that can delete the notebook. A reference that carries permission like this is called an *object capability*.

Each object (an *actor*) handles messages and can change its own state. Goblins groups actors into event loops called *vats*. Within one vat, a [transaction](https://files.spritely.institute/docs/guile-goblins/0.18.0/Transactions-make-errors-survivable.html) can update the notebook and its index together. Across machines, the [Object Capability Network (OCapN)](https://files.spritely.institute/docs/guile-goblins/0.18.0/OCapN.html) carries messages and references between peers using the Capability Transport Protocol (CapTP).

### What happens when two people edit offline?

Spritely's [Brassica Chat experiment](https://spritely.institute/news/composing-capability-security-and-conflict-free-replicated-data-types.html) shows what an app adds. Alice gives Bob and Carol separate invitations to her chat room. If Alice goes offline, both can still write to their local copies. They exchange those edits when Alice returns, or sooner if they share references directly with each other.

The app keeps a signed history of edits and uses certificates to decide which changes each replica should accept. That separates permission to *connect to a replica* from permission to *edit a particular post*. Goblins supplies the first. The chat app implements the second.

### What does the verification score miss?

In [Spritely's chat tutorial](https://files.spritely.institute/docs/guile-goblins/0.18.0/Example-Simple-chat-via-TCP_002dTLS.html), a room can introduce two peers by passing a reference between them. Neither peer needs an account in a global directory. Creating a thousand new accounts on your own machine gives you no extra rights to someone else's private objects.

That protection matters even though it earns no points for verification. Dither's rubric asks whether a reader can check data, verify a remote computation or safely run someone else's code. As [Spritely's design paper](https://files.spritely.institute/papers/spritely-core.html#application-library-safety) explains, limiting what remote peers can call still leaves the host responsible for safely running local code.

## Full clause scorecard

| Axis | Score | Clauses | Why |
|---|:--:|---|---|
| D1 Speed & scale | ◐ 32% (direct references) | 0 · ½(known objects) · ½(self-hosted actors) | a shared reference locates a known object and pipelining cuts round trips. Peers can host their own objects, but Goblins does no latency-based placement or load balancing |
| D2 Adaptive privacy | ◐ 50% (Tor or direct TLS) | ½(opt-in Tor) · ½(relay can read) · ½(per-reference transport) | apps choose a transport when sharing a reference. Tor hides endpoints, direct TLS exposes addresses, and the optional 0.18.0 relay can read calls |
| D3 Apps & light clients | ◐ 70% (actors + subscriptions) | 1 · 0 · 1 | clients can subscribe to updates and call remote actors without copying the archive. Saving an actor to disk lets its host restart, but calls need a live host |
| D4 Verification | ✗ 0% (access control) | 0 · 0 · 0 | capabilities limit who can call an object. A caller gets no built-in content hash, verifiable history or proof of a remote result, and running untrusted code needs a separate sandbox |
| D5 Coordination pressure | ◐ 38% (shared references) | 0 · 1 · ½(peer introductions) · 0 | groups can run privately and introduce peers by passing references. Apps handle merging histories, paying hosts and bridging to other protocols |
| D6 Anti-capture | ◐ 55% (object capabilities) | 1 · ½(explicit grants) · 0 · ½(local state only) | peers need no central directory. Extra identities confer no extra permissions, but one host can control a shared object. Apps set group rules and users can export only the state they hold |
