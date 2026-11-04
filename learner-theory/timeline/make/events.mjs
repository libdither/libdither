// The timeline's dots, from git history and the exported threads. Run from learner-theory/timeline/:
//   node make/events.mjs        (needs ~/Projects/disp and ~/Projects/egraph-vis checked out beside libdither)
// Writes events.js: one entry per doc, page or conversation since 1 February 2026, each with the date it was
// first committed (or held), its area (lane), its kind, a title and a link.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const SINCE = '2026-02-01';
const LIB = join(import.meta.dirname, '..', '..', '..');
const DISP = process.env.DISP || join(homedir(), 'Projects', 'disp');
const EGRAPH = process.env.EGRAPH || join(homedir(), 'Projects', 'egraph-vis');
export const LANES = ['Dither', 'learner theory', 'disp', 'other'];
export const KINDS = ['doc', 'page', 'thread'];

const git = (repo, ...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });

// every file of these kinds first added since SINCE on the branch everyone sees, with its commit and date
function added(repo) {
  const out = git(repo, 'log', 'origin/main', `--since=${SINCE}`, '--diff-filter=A', '--name-only', '--format=@%H %ad', '--date=short');
  const files = new Map();
  let sha = null;
  let date = null;
  for (const line of out.split('\n')) {
    if (line.startsWith('@')) [sha, date] = line.slice(1).split(' ');
    else if (line && /\.(md|typ|pdf|html)$/.test(line)) files.set(line, { sha, date }); // log is newest first: keep the oldest
  }
  return files;
}
const atHead = (repo, file) => {
  try {
    git(repo, 'cat-file', '-e', `origin/main:${file}`);
    return true;
  } catch {
    return false;
  }
};
const show = (repo, rev, file) => {
  try {
    return git(repo, 'show', `${rev}:${file}`);
  } catch {
    return '';
  }
};
// an html page's <title>, a markdown file's first heading, a Typst file's document title; else its name
function titleOf(text, file) {
  const typst = /\.(typ|pdf)$/.test(file);
  const t =
    text.match(/<title>([^<]+)<\/title>/)?.[1] ||
    (!typst && text.match(/^#\s+(.+)$/m)?.[1]) ||
    (typst && (text.match(/document\(\s*title:\s*"([^"]+)"/)?.[1] || text.match(/\btitle:\s*\[([^\]]+)\]/)?.[1] || text.match(/\btitle:\s*"([^"]+)"/)?.[1])) ||
    file.split('/').pop().replace(/\.(md|typ|pdf|html)$/, '').replace(/[_-]+/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  return t.replace(/[*`]/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 140);
}

const events = [];
function fromRepo(repo, gh, rules) {
  const files = added(repo);
  for (const [file, { sha, date }] of files) {
    const rule = rules(file);
    if (!rule) continue;
    // a .typ with a rendered .pdf beside it is shown once, as the pdf
    if (file.endsWith('.typ') && files.has(file.replace(/\.typ$/, '.pdf'))) continue;
    const head = atHead(repo, file);
    const rev = head ? 'origin/main' : sha;
    const source = file.endsWith('.pdf') ? show(repo, rev, file.replace(/\.pdf$/, '.typ')) : show(repo, rev, file);
    const kind = file.endsWith('.html') ? 'page' : 'doc';
    const url = (kind === 'page' && head && rule.live?.(file)) || `${gh}/blob/${head ? 'main' : sha}/${file}`;
    events.push({ d: date, lane: rule.lane, kind, title: titleOf(source, file), url, path: file, gone: !head || undefined, repo: gh, sha });
  }
}

// libdither: Dither's design docs, and this folder
fromRepo(LIB, 'https://github.com/libdither/libdither', (f) => {
  if (/(^|\/)(CLAUDE|AGENTS)\.md$|^\.github\/|^learner-theory\/threads\//.test(f)) return null;
  if (f === 'learner-theory/transcript/conversation.md') return null; // listed below as a conversation
  if (f.startsWith('learner-theory/'))
    return {
      lane: 1,
      live: (p) =>
        ({
          'learner-theory/explainer/index.html': 'https://dither.link/learner-theory/explainer/',
          'learner-theory/talk/index.html': 'https://dither.link/learner-theory/talk/',
          'learner-theory/experiments/one-model/index.html': 'https://dither.link/learner-theory/experiments/one-model/',
          'learner-theory/experiments/playdough-city/index.html': 'https://dither.link/learner-theory/experiments/playdough-city/',
          'learner-theory/timeline/index.html': 'https://dither.link/learner-theory/timeline/',
        })[p],
    };
  if (f.startsWith('website/static/disp/')) return { lane: 2, live: (p) => `https://dither.link/${p.slice('website/static/'.length)}` };
  if (f.startsWith('research/')) return { lane: 0, live: (p) => `https://dither.link/docs/${p.slice('research/'.length)}` };
  return null;
});

// disp: its docs, research notes and pages (served at disp-lang.net/repo/)
fromRepo(DISP, 'https://github.com/libdither/disp', (f) => {
  if (/^(archive|website|editors|test|tests|bench|examples|tree_eval_test|node_modules)\//.test(f)) return null;
  if (/(^|\/)(CLAUDE|AGENTS|BRIEF)\.md$|-check\.html$|\.src\.html$|\/fixtures\//.test(f)) return null;
  if (/^evaluators\/[^/]+\/.+\/.+\.md$/.test(f)) return null; // an evaluator's inner notes; its README stays
  return { lane: 2, live: (p) => `https://disp-lang.net/repo/${p}` };
});

// egraph-vis: an e-graph visualizer, two releases
for (const line of git(EGRAPH, 'log', `--since=${SINCE}`, '--format=%ad %s', '--date=short').split('\n')) {
  const [d, ...rest] = line.split(' ');
  if (/^feat|^fix: engine/.test(rest.join(' ')))
    events.push({ d, lane: 2, kind: 'page', title: `egraph-vis: ${rest.join(' ').replace(/^\w+: /, '')}`, url: 'https://zontasticality.github.io/egraph-vis/', path: 'zontasticality/egraph-vis' });
}

// conversations: the log of 24 September to 7 October, a section a step, and the exported threads
const MONTHS = { Sep: '09', Oct: '10', Nov: '11' };
const transcript = readFileSync(join(LIB, 'learner-theory', 'TRANSCRIPT.md'), 'utf8');
for (const [, head, title, day, mon] of transcript.matchAll(/^## ((\d+)\. (.+?)) \((\d+)(?:–\d+)? (\w{3})\)$/gm).map((m) => [m[0], m[1], m[3], m[4], m[5]])) {
  const anchor = head.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
  events.push({ d: `2026-${MONTHS[mon]}-${day.padStart(2, '0')}`, lane: 1, kind: 'thread', title, url: `https://github.com/libdither/libdither/blob/main/learner-theory/TRANSCRIPT.md#${anchor}`, path: 'learner-theory/TRANSCRIPT.md' });
}
events.push({ d: '2026-09-24', lane: 1, kind: 'thread', title: 'The first conversation, verbatim', url: 'https://github.com/libdither/libdither/blob/main/learner-theory/transcript/conversation.md', path: 'learner-theory/transcript/conversation.md' });

// which lane each exported thread belongs to
const THREAD_LANE = {
  'cellular-automata': 2, 'strands-prior-art': 2, 'chumsky-partial-programs': 2, 'loose-yoneda': 2, 'logics-as-functions': 2,
  'type-checkers-and-lob': 2, 'lob-via-lenses': 2, 'type-theory-in-type-theory': 2, 'quiet-vs-disp': 2, 'evaluation-coherence': 2,
  'pientka': 2, 'disp-problem-and-approach': 2, 'evaluation-substrate': 2, 'claims-and-fuzzy-logic': 2, 'neighborhood-semantics': 2,
  'physical-ca-substrate': 2, 'interaction-nets-tree-calculus': 2, 'patch-theory': 2,
  'capital-and-unlearning': 1, 'learning-rate-claim': 1, 'georgist-recessions': 1, 'marx-and-george': 1, 'collusion': 1, 'weight-space-programming': 1,
  'near-and-dither': 0,
};
for (const t of JSON.parse(readFileSync(join(import.meta.dirname, 'threads.json'), 'utf8'))) {
  const slug = t.id.slice(11);
  events.push({ d: t.id.slice(0, 10), lane: THREAD_LANE[slug] ?? 3, kind: 'thread', title: t.title, about: t.about, url: `https://github.com/libdither/libdither/blob/main/learner-theory/threads/${t.id}.md`, path: `learner-theory/threads/${t.id}.md` });
}

// ---------------------------------------------------------------- research efforts
// Docs (or pages) added to one folder within a few days of each other are one effort, and so are files added
// to the top of a repo in one commit; each effort becomes one dot that lists its files.
function effortDir(e) {
  if (!e.repo) return null;
  const p = e.path.split('/');
  if (p[0] === 'learner-theory') return p[1] === 'docs' ? 'learner-theory/docs' : p[1] === 'experiments' ? null : null;
  if (p.length === 1) return '';
  if (p[0] === 'research' && p.length === 2) return e.repo.endsWith('/libdither') ? 'research' : null;
  return p.slice(0, 2).join('/');
}
const groups = [];
const pool = events.filter((e) => e.kind !== 'thread' && effortDir(e) !== null);
const loose = events.filter((e) => !pool.includes(e));
const byKey = new Map();
for (const e of pool) {
  const key = `${e.repo} ${e.kind} ${effortDir(e)}`;
  if (!byKey.has(key)) byKey.set(key, []);
  byKey.get(key).push(e);
}
for (const [key, list] of byKey) {
  list.sort((a, b) => a.d.localeCompare(b.d));
  const top = key.endsWith(' ');
  let cur = null;
  for (const e of list) {
    const near = cur && (top ? cur.some((c) => c.sha === e.sha) : dayOf(e.d) - dayOf(cur.at(-1).d) <= 5);
    if (near) cur.push(e);
    else groups.push((cur = [e]));
  }
}
const EFFORTS = JSON.parse(readFileSync(join(import.meta.dirname, 'efforts.json'), 'utf8'));
const merged = loose.slice();
for (const g of groups) {
  if (g.length === 1) {
    merged.push(g[0]);
    continue;
  }
  const dir = effortDir(g[0]);
  const name = EFFORTS[`${dir}@${g[0].d}`] || EFFORTS[dir];
  const lead = g.find((e) => /README\.md$|index\.html$/.test(e.path)) || g[0];
  const head = g.some((e) => !e.gone);
  const tree = `${g[0].repo}/tree/${head ? 'main' : g[0].sha}/${dir}`;
  merged.push({
    d: g[0].d,
    d2: g.at(-1).d === g[0].d ? undefined : g.at(-1).d,
    lane: g[0].lane,
    kind: g[0].kind,
    title: name || `${lead.title}, and ${g.length - 1} more`,
    url: dir ? tree : lead.url,
    path: dir ? `${dir}/ (${g.length} files)` : `${g.length} files`,
    gone: g.every((e) => e.gone) || undefined,
    items: g.map(({ d, title, url, path, gone }) => ({ d, title, url, path, gone })),
  });
}
events.length = 0;
events.push(...merged.map(({ repo, sha, ...e }) => e));

// highlights, the default view: every page you can play with, every effort of four or more files, and the
// notes and conversations that carried an idea forward
const STAR_PATHS = [
  /^learner-theory\/(TRANSCRIPT|WALKTHROUGH)\.md$/, /^learner-theory\/transcript\//,
  /^research\/(NATURE_OF_AGENTS|NATURE_OF_OPTIMIZERS|LOB_AND_CURRY|REVERSIBLE_PIPELINE|THE_NATURE_OF_ABSTRACTION|CLAIMS_OVER_TREES|SIGNAL_FABRIC|LINEAR_TREE_NETS|COARSE_GRAINED_LATTICE|PAST_CA_WORK)\./,
  /^(OPTIMIZER|TYPE_THEORY|GOALS|FOUNDATIONS)\.(md|pdf)$/,
];
const STAR_THREADS = /(cellular-automata|llm-welfare|marx-and-george|georgist-recessions|world-models-and-doom|lob-via-lenses|learning-rate-claim|collusion|capital-and-unlearning|disp-problem-and-approach|evaluation-substrate|claims-and-fuzzy-logic|neighborhood-semantics|weight-space-programming)\.md$/;
const STAR_LOG = /^(The video and machine-learning analogies|The play-dough city|What plays the role of land|One model, two readings|The formal pass|Learners as economies|The centre is an input|An interactive explainer)/;
for (const e of events) {
  e.star =
    (e.kind === 'page' && !e.gone) ||
    (e.items?.length ?? 0) >= 4 ||
    (e.kind !== 'thread' && STAR_PATHS.some((r) => r.test(e.path))) ||
    STAR_THREADS.test(e.path) ||
    (e.path === 'learner-theory/TRANSCRIPT.md' && STAR_LOG.test(e.title)) ||
    undefined;
}
function dayOf(iso) {
  return Date.parse(iso) / 86400000;
}

events.sort((a, b) => a.d.localeCompare(b.d) || a.lane - b.lane || a.title.localeCompare(b.title));
// a script, not JSON, so the page also works opened straight from disk
const data = JSON.stringify({ lanes: LANES, kinds: KINDS, events }, null, 0).replace(/\},\{/g, '},\n{');
writeFileSync(join(import.meta.dirname, '..', 'events.js'), `// generated by make/events.mjs\nvar TIMELINE = ${data};\n`);
const count = (k) => events.filter((e) => e.kind === k).length;
console.log(`${events.filter((e) => e.star).length} highlights`);
console.log(`${events.length} events: ${count('doc')} docs, ${count('page')} pages, ${count('thread')} conversations; ${events[0].d} to ${events.at(-1).d}`);
