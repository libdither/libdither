# The timeline

Every doc, page and research conversation behind Dither, learner theory and disp from February to November
2026, on one zoomable timeline: **[dither.link/learner-theory/timeline](https://dither.link/learner-theory/timeline/)**.
One band per area (Dither, learner theory, disp, other); a dot's colour is its kind, blue for a doc, orange
for a page you can open and play with, green for a conversation. A ring is a file that has since been removed;
it opens the version first committed. Scroll or pinch to zoom, drag to pan, click a dot to open it.
`#from=2026-10-01&to=2026-11-04` in the URL opens that range.

Drawn with WebGL (`timeline.js`, no libraries); the words over it are HTML.

| File | What it holds |
|---|---|
| `index.html`, `timeline.js`, `timeline.css` | The page |
| `events.js` | The dots, generated |
| `make/events.mjs` | Builds `events.js` from git history: each doc or page's first commit since 1 February, the log sections of `../TRANSCRIPT.md`, and the exported conversations |
| `make/export-threads.py` | Exports the research conversations from the local T3 Code database into [`../threads/`](../threads/) |
| `timeline.test.mjs` | Checks the dots and the exported conversations |

```bash
python make/export-threads.py     # only on the machine that has the conversations
node make/events.mjs              # needs ~/Projects/disp and ~/Projects/egraph-vis beside libdither
node --test timeline.test.mjs
```

Conversations before 7 October 2026 weren't kept; the log in `../TRANSCRIPT.md` stands in for 24 September to
7 October, and nothing stands in for before that. The exports keep the user's messages and the assistant's
replies, not tool calls; the replies' Japanese reading aid is put back into English, and private details
(addresses, hostnames, private links, tokens, pasted images) are replaced by a note in brackets.
