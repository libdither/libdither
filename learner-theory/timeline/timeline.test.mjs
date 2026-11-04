// Checks on the timeline's dots and the conversations they link to.  node --test timeline.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { lanes, events } = new Function(`${readFileSync(join(here, 'events.js'), 'utf8')}; return TIMELINE;`)();
const threads = join(here, '..', 'threads');

test('every dot has a date in range, an area, a kind, a title and a link', () => {
  assert.ok(events.length > 200);
  for (const e of events) {
    assert.match(e.d, /^2026-(0[2-9]|1[01])-\d\d$/, e.title);
    assert.ok(e.lane >= 0 && e.lane < lanes.length, e.title);
    assert.ok(['doc', 'page', 'thread'].includes(e.kind), e.title);
    assert.ok(e.title.length > 2, e.path);
    assert.match(e.url, /^https:\/\//, e.title);
  }
});

test('efforts list their files, and the highlights are a small share that includes every live page', () => {
  for (const e of events.filter((e) => e.items)) {
    assert.ok(e.items.length >= 2, e.title);
    for (const x of e.items) assert.match(x.url, /^https:\/\//, `${e.title}: ${x.path}`);
    if (e.d2) assert.ok(e.d2 > e.d, e.title);
  }
  const stars = events.filter((e) => e.star);
  assert.ok(stars.length >= 30 && stars.length <= events.length / 2, `${stars.length} highlights`);
  for (const e of events.filter((e) => e.kind === 'page' && !e.gone)) assert.ok(e.star, e.title);
});

test('every exported conversation is on the timeline, and every conversation dot exists', () => {
  const files = readdirSync(threads).filter((f) => f !== 'README.md');
  const linked = new Set(events.filter((e) => e.path.startsWith('learner-theory/threads/')).map((e) => e.path.split('/').pop()));
  for (const f of files) assert.ok(linked.has(f), f);
  for (const f of linked) assert.ok(existsSync(join(threads, f)), f);
});

test('the conversations hold no private details, and no Japanese outside quoted data', () => {
  const PRIVATE = [/\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+\b/, /claude\.ai\/(artifact|chat|share)\//, /t3-context:\/\//, /\/home\/zyansheep\//, /\b(sk-[\w-]{20,}|ghp_\w{20,}|github_pat_)/, /\b(key|token|password) is [A-Za-z0-9_-]{16,}/i, /t3-citation:/, /<abbr/];
  // and the personal patterns export-threads.py redacts, if this machine has them
  const rules = join(homedir(), '.config', 'learner-theory', 'redact.tsv');
  if (existsSync(rules)) for (const line of readFileSync(rules, 'utf8').split('\n').filter(Boolean)) PRIVATE.push(new RegExp(line.split('\t')[0].replace(/^\(\?i\)/, ''), 'i'));
  for (const f of readdirSync(threads)) {
    const text = readFileSync(join(threads, f), 'utf8');
    for (const p of PRIVATE) assert.doesNotMatch(text, p, `${f}: ${p}`);
    const japanese = text.split('\n').filter((l) => /[぀-ヿ㐀-鿿]/.test(l) && !/`[^`]*[぀-ヿ㐀-鿿][^`]*`/.test(l));
    assert.deepEqual(japanese, [], f);
  }
});
