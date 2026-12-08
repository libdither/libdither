---
title: "How Dither compares"
description: "Comparing decentralized, peer-to-peer, and privacy networks against the 6 things Dither has to get right."
outputs: ["HTML", "JSON"]
---

This page is a living *reference source* compiled via *AI-autoresearch* from protocol specs, papers, and repos ([AI disclosure](/docs/stack/ai-disclosure.html)). You should treat it as a (potentially unaccurate) map to compare Dither to other projects. Projects are scored on Dither's six general specification goals, so great single-purpose tools like Tor or BitTorrent score low simply because they target only part of the stack. *Dither in theory* is what the current design docs claims it might reach; *Dither today* is what is actually implemented (most projects here are deployed and Dither is not, so read the second row first).

The columns represent properties that I've realized are important for an endgame decentralized network to have. The argument goes: Replacing centralized services means staying fast as the network grows (**D1**) while hiding traffic from would-be information-exploiters without forcing every app onto one slow anonymity setting (**D2**). It means running offline-tolerant apps on phones (**D3**) where users can verify data and delegated work cheaply themselves (**D4**). And it means building-in incentives (shared maintained commons) to supply capacity and cohere groups together (**D5**) so that the network can self-sustain at any scale, without going so far that the coherence effect creates chokepoints/monopoly positions, or is exploited by sybils (**D6**).
