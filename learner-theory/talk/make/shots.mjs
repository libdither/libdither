// Screenshots of the things the deck links to. Run from talk/:  node make/shots.mjs
// Needs Chromium on PATH (or CHROME=/path) and a network connection: it shoots the live pages, so run it after
// a deploy. Drives headless Chromium over the DevTools protocol (Node's built-in WebSocket) and writes
// img/shot-*.webp. ONLY=name shoots just the matching entries.
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const SITE = 'https://dither.link/learner-theory';
const LT = 'https://github.com/libdither/libdither/blob/main/learner-theory';
const DISP = 'https://github.com/libdither/disp/blob/main/research';
// name; url; at: a heading's text or a CSS selector to start from (default: the top); dy: extra scroll on the
// site's pages; mark: a phrase to ring in red, the way the video circles things; below: how far down the shot
// to put it; zoom: a crop of whole lines around the ring, shot at twice the resolution to read at slide size;
// tall: that crop's height
export const SHOTS = [
  { name: 'explainer', url: `${SITE}/explainer/` },
  { name: 'explainer-level', url: `${SITE}/explainer/`, at: '#level', dy: -10 },
  { name: 'playdough', url: `${SITE}/experiments/playdough-city/` },
  { name: 'stack-immune', url: 'https://github.com/libdither/libdither/blob/main/research/stack/05-immune.md', mark: 'truth is the unique equilibrium', zoom: true },
  { name: 'transcript', url: `${LT}/TRANSCRIPT.md`, mark: 'Gradient descent is a central planner', zoom: true },
  { name: 'doc-land', url: `${LT}/docs/2-what-plays-land-in-a-network.md`, mark: 'Meets all six', below: 560 },
  { name: 'doc-breaks', url: `${LT}/docs/5-learners-as-economies.md`, mark: '0.0077' },
  { name: 'doc-blackhole', url: `${LT}/docs/6-derivations.md`, mark: '18.1 at reach 1.25', zoom: true, tall: 230 },
  { name: 'disp-lob', url: `${DISP}/LOB_AND_CURRY.md`, mark: 'the same loop seen through a box', zoom: true },
  { name: 'disp-nets', url: `${DISP}/LINEAR_TREE_NETS.md`, mark: '31–37% of rewrites are duplicators', zoom: true },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const port = 9300 + Math.floor(Math.random() * 500);
const profile = `/tmp/talk-shots-${port}`;
const chrome = spawn(process.env.CHROME || 'chromium', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank',
], { stdio: 'ignore' });
let pageUrl = null;
for (let i = 0; i < 300 && !pageUrl; i++) {
  await sleep(100);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    pageUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
}
if (!pageUrl) throw new Error('Chromium did not start');
const ws = new WebSocket(pageUrl);
await new Promise((r) => ws.addEventListener('open', r));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });

for (const { name, url, at: target = null, dy = 0, mark = null, below = 260, zoom = false, tall = 300 } of SHOTS) {
  if (ONLY && !ONLY.test(name)) continue;
  await send('Page.navigate', { url });
  await sleep(url.includes('github.com') ? 5000 : 4000);
  // GitHub pages: clip the rendered markdown from the heading down; the site's own pages: the viewport
  const clip = await evaluate(`(() => {
    const t = ${JSON.stringify(target)};
    const mark = ${JSON.stringify(mark)};
    let el = null;
    if (t && t.startsWith('#')) el = document.querySelector(t);
    else if (t) el = [...document.querySelectorAll('h1, h2, h3')].find((h) => h.textContent.trim().startsWith(t));
    if (t && !el) return false;
    let lead = 110; // GitHub's sticky file bar
    if (mark) {
      // wrap the phrase in a red ring, the way the video circles things
      const walk = document.createTreeWalker(document.querySelector('article') || document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walk.nextNode()) && !node.data.includes(mark));
      if (!node) return false;
      const at = node.data.indexOf(mark);
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + mark.length);
      el = document.createElement('span');
      el.style.cssText = 'outline: 3px solid #e3261b; outline-offset: 4px; border-radius: 45% / 60%;';
      range.surroundContents(el);
      lead = ${below};
    }
    const art = document.querySelector('article.markdown-body');
    const y = el ? el.getBoundingClientRect().top + scrollY : 0;
    if (art) {
      // GitHub scrolls smoothly; jump instead, then clip the screen's top, file bar included
      scrollTo({ top: (el ? y : art.getBoundingClientRect().top + scrollY) - lead, behavior: 'instant' });
      const a = art.getBoundingClientRect();
      if (${zoom}) {
        // the text column's full width, from the top of the ring's paragraph (or row) to the last block that
        // fits, so no word or line is cut
        const blocks = [...art.querySelectorAll('p, li, tr, h1, h2, h3, pre')].map((b) => b.getBoundingClientRect());
        const top = el.closest('p, li, tr').getBoundingClientRect().top - 3;
        const bottom = Math.max(...blocks.filter((b) => b.top >= top && b.bottom <= top + ${tall}).map((b) => b.bottom)) + 3;
        return { x: a.left - 12, y: scrollY + top, width: a.width + 24, height: bottom - top, scale: 2 };
      }
      return { x: a.left - 24, y: scrollY, width: a.width + 48, height: 620, scale: 1 };
    }
    scrollTo({ top: y + ${dy}, behavior: 'instant' });
    return null;
  })()`);
  if (clip === false) throw new Error(`${name}: no ${mark || target}`);
  await sleep(600);
  const opts = { format: 'webp', quality: 82 };
  if (clip) opts.clip = clip;
  const { data } = await send('Page.captureScreenshot', opts);
  writeFileSync(`img/shot-${name}.webp`, Buffer.from(data, 'base64'));
  console.log(`img/shot-${name}.webp`);
}
ws.close();
chrome.kill();
await sleep(300);
rmSync(profile, { recursive: true, force: true });
