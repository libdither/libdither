#!/usr/bin/env node
/**
 * Stage research/ markdown chapters into Hugo content, sidebar data,
 * pre-rendered KaTeX HTML, static assets, and client-side search index.
 *
 * Single source of truth: research/SUMMARY.md + research/**\/*.md.
 * Run before `hugo --gc` (and automatically from website/build.sh).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WEBSITE_DIR, "..");
const RESEARCH_DIR = path.join(REPO_ROOT, "research");

const CONTENT_OUT = path.join(WEBSITE_DIR, "content", "docs");
const STATIC_OUT = path.join(WEBSITE_DIR, "static", "docs");
const DATA_OUT = path.join(WEBSITE_DIR, "data", "docs_nav.json");

const require = createRequire(import.meta.url);
const katex = require(path.join(__dirname, "vendor", "katex", "katex.min.js"));

const ASSET_EXTS = new Set([
  ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".pdf", ".html",
]);

function parseSummary(summaryPath) {
  const lines = fs.readFileSync(summaryPath, "utf8").split(/\r?\n/);
  const root = [];
  const stack = [{ indent: -1, children: root, ancestors: [] }];
  const chapters = [];

  for (const line of lines) {
    const m = /^(\s*)-\s+\[(.+?)\]\(([^)]*)\)\s*$/.exec(line);
    if (!m) continue;
    const indent = m[1].replace(/\t/g, "  ").length;
    let rawTitle = m[2].trim();
    const rawHref = m[3].trim();

    // Detect *Italic Title* (AI-drafted marker in SUMMARY.md)
    let ai = false;
    const italicMatch = /^\*([^*]+)\*(.*)$/.exec(rawTitle);
    if (italicMatch) {
      ai = true;
      rawTitle = (italicMatch[1] + italicMatch[2]).trim();
    }

    let rel = null;
    let url = null;
    if (rawHref) {
      rel = rawHref.replace(/^\.\//, "");
      url = "/docs/" + rel.replace(/\.md$/, ".html");
    }

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1];
    const node = {
      title: rawTitle,
      rel,
      url,
      ai,
      depth: stack.length - 1,
      children: [],
    };
    parent.children.push(node);

    const nextAncestors = [...parent.ancestors, rawTitle];
    if (rel) {
      chapters.push({
        title: rawTitle,
        rel,
        url,
        ai,
        crumb: parent.ancestors.length ? parent.ancestors.join(" · ") : "Documentation",
      });
    }
    stack.push({ indent, children: node.children, ancestors: nextAncestors });
  }

  return { tree: root, chapters };
}

/**
 * Split markdown into fenced code blocks vs prose segments so transforms
 * never alter fenced code.
 */
function mapOutsideFencedCode(md, fn) {
  const out = [];
  const lines = md.split(/\r?\n/);
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;
  let buf = [];

  const flush = (isCode) => {
    if (!buf.length) return;
    const chunk = buf.join("\n");
    out.push(isCode ? chunk : fn(chunk));
    buf = [];
  };

  for (const line of lines) {
    const fm = /^\s*(`{3,}|~{3,})/.exec(line);
    if (!inFence && fm) {
      flush(false);
      inFence = true;
      fenceChar = fm[1][0];
      fenceLen = fm[1].length;
      buf.push(line);
    } else if (inFence && new RegExp(`^\\s*${fenceChar}{${fenceLen},}\\s*$`).test(line)) {
      buf.push(line);
      flush(true);
      inFence = false;
    } else {
      buf.push(line);
    }
  }
  flush(inFence);
  return out.join("\n");
}

/**
 * Apply fn only outside inline `...` code spans.
 */
function mapOutsideInlineCode(text, fn) {
  const parts = [];
  let i = 0;
  let last = 0;
  while (i < text.length) {
    if (text[i] === "`") {
      let ticks = 1;
      while (text[i + ticks] === "`") ticks++;
      const delim = "`".repeat(ticks);
      const end = text.indexOf(delim, i + ticks);
      if (end !== -1) {
        if (i > last) parts.push(fn(text.slice(last, i)));
        parts.push(text.slice(i, end + ticks));
        i = end + ticks;
        last = i;
        continue;
      }
    }
    i++;
  }
  if (last < text.length) parts.push(fn(text.slice(last)));
  return parts.join("");
}

function renderMathInProse(text, rel, state) {
  // 1. Display math $$...$$ (can span lines)
  let out = text.replace(/\$\$([\s\S]+?)\$\$/g, (match, tex) => {
    const trimmed = tex.trim();
    if (!trimmed) return match;
    state.hasMath = true;
    state.mathCount++;
    const rendered = katex.renderToString(trimmed, {
      displayMode: true,
      throwOnError: true,
    });
    return `\n<div class="katex-display-wrap">${rendered}</div>\n`;
  });

  // 2. Inline math $...$ (Pandoc currency-safe rules: no space after opening $,
  //    no space before closing $, closing $ not followed by digit, no newlines,
  //    skip obvious currency ranges).
  out = out.replace(
    /(^|[^\\$A-Za-z0-9])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![0-9A-Za-z$])/g,
    (match, lead, tex) => {
      // Reject currency/prose false positives (e.g. "$31.3 million ... $51,140")
      if (/"|\]\(|https?:/.test(tex)) return match;
      if (/^\d[\d,.]*(\s+[a-zA-Z]{2,}|\/|\s*$)/.test(tex)) return match;
      try {
        const rendered = katex.renderToString(tex, {
          displayMode: false,
          throwOnError: true,
        });
        state.hasMath = true;
        state.mathCount++;
        return `${lead}<span class="katex-inline">${rendered}</span>`;
      } catch (err) {
        throw new Error(`KaTeX error in ${rel} for $${tex}$: ${err.message}`);
      }
    }
  );

  return out;
}

function rewriteRelativeMdLinks(text) {
  // Match markdown links [label](target) but NOT images ![alt](target)
  return text.replace(
    /(^|[^!])(\[[^\]]*\])\(([^)\s]+)([^)]*)\)/g,
    (match, pre, label, target, rest) => {
      if (
        /^(https?:|mailto:|tel:|#|\/|data:)/i.test(target) ||
        !/\.md(#|$)/i.test(target)
      ) {
        return match;
      }
      const nextTarget = target
        .replace(/^\.\//, "")
        .replace(/\.md(#|$)/i, ".html$1");
      return `${pre}${label}(${nextTarget}${rest})`;
    }
  );
}

function escapeHugoShortcodes(text) {
  return text
    .replace(/\{\{</g, "{{/*<")
    .replace(/\{\{%/g, "{{/*%");
}

function transformMarkdown(raw, rel) {
  const state = { hasMath: false, mathCount: 0 };
  const transformed = mapOutsideFencedCode(raw, (prose) =>
    mapOutsideInlineCode(prose, (chunk) => {
      let s = renderMathInProse(chunk, rel, state);
      s = rewriteRelativeMdLinks(s);
      return s;
    })
  );
  return {
    body: escapeHugoShortcodes(transformed),
    hasMath: state.hasMath,
    mathCount: state.mathCount,
  };
}

function extractSearchRecord(raw, ch) {
  const headings = [];
  const noCode = raw.replace(/^```[\s\S]*?^```/gm, " ");
  for (const m of noCode.matchAll(/^#{1,3}\s+(.+)$/gm)) {
    const clean = m[1]
      .replace(/\s*\{#[^}]+\}\s*$/, "")
      .replace(/[*_`~]/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .trim();
    if (clean) headings.push(clean);
  }
  const plain = noCode
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\{#[^}]+\}/g, "")
    .replace(/[`*_~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title: ch.title,
    crumb: ch.crumb,
    url: ch.url,
    ai: ch.ai,
    headings: headings.slice(0, 24),
    body: plain.slice(0, 8000),
  };
}

function copyResearchAssets(srcDir, dstDir) {
  let copied = 0;
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      if (dir === srcDir && (entry.name === "public" || entry.name === "archive")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (ASSET_EXTS.has(path.extname(entry.name).toLowerCase())) {
        const rel = path.relative(srcDir, full);
        const target = path.join(dstDir, rel);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(full, target);
        copied++;
      }
    }
  }
  walk(srcDir);
  return copied;
}

function writeLegacyRedirects(staticOut) {
  // Preserved from research/book.toml: dither.md linked inspirations.md at this path for years.
  const target = path.join(staticOut, "dither", "inspirations.html");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Redirecting…</title>
  <meta http-equiv="refresh" content="0; url=../inspirations.html">
  <link rel="canonical" href="/docs/inspirations.html">
</head>
<body>
  <p>Redirecting to <a href="../inspirations.html">Inspirations</a>…</p>
</body>
</html>
`
  );
}

function main() {
  const summaryPath = path.join(RESEARCH_DIR, "SUMMARY.md");
  const { tree, chapters } = parseSummary(summaryPath);

  fs.rmSync(CONTENT_OUT, { recursive: true, force: true });
  fs.rmSync(STATIC_OUT, { recursive: true, force: true });
  fs.mkdirSync(CONTENT_OUT, { recursive: true });
  fs.mkdirSync(STATIC_OUT, { recursive: true });
  fs.mkdirSync(path.dirname(DATA_OUT), { recursive: true });

  const searchIndex = [];
  let totalMath = 0;
  let mathPages = 0;

  chapters.forEach((ch, idx) => {
    const srcPath = path.join(RESEARCH_DIR, ch.rel);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Chapter listed in SUMMARY.md not found: ${srcPath}`);
    }
    const raw = fs.readFileSync(srcPath, "utf8");
    const { body, hasMath, mathCount } = transformMarkdown(raw, ch.rel);
    if (hasMath) {
      mathPages++;
      totalMath += mathCount;
    }

    const prev = idx > 0 ? { title: chapters[idx - 1].title, url: chapters[idx - 1].url } : null;
    const next =
      idx < chapters.length - 1
        ? { title: chapters[idx + 1].title, url: chapters[idx + 1].url }
        : null;

    const frontmatter = {
      title: ch.title,
      url: ch.url,
      type: "docs",
      layout: "single",
      docsRel: ch.rel,
      docsUrl: ch.url,
      crumb: ch.crumb,
      ai: ch.ai,
      hasMath,
      sourcePath: `research/${ch.rel}`,
      prev,
      next,
    };

    const destPath = path.join(CONTENT_OUT, ch.rel);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, `${JSON.stringify(frontmatter, null, 2)}\n\n${body}\n`);

    // First chapter also powers /docs/index.html
    if (idx === 0) {
      const idxFm = {
        ...frontmatter,
        url: "/docs/",
        layout: "list",
        canonicalUrl: ch.url,
      };
      fs.writeFileSync(
        path.join(CONTENT_OUT, "_index.md"),
        `${JSON.stringify(idxFm, null, 2)}\n\n${body}\n`
      );
    }

    searchIndex.push(extractSearchRecord(raw, ch));
  });

  fs.writeFileSync(
    DATA_OUT,
    JSON.stringify({ tree, chapters }, null, 2) + "\n"
  );
  fs.writeFileSync(
    path.join(STATIC_OUT, "search-index.json"),
    JSON.stringify(searchIndex)
  );
  const assetsCopied = copyResearchAssets(RESEARCH_DIR, STATIC_OUT);
  writeLegacyRedirects(STATIC_OUT);

  console.log(
    `Staged ${chapters.length} docs chapters (${mathPages} with KaTeX, ${totalMath} formulas), ${assetsCopied} assets, search index (${Math.round(
      fs.statSync(path.join(STATIC_OUT, "search-index.json")).size / 1024
    )} KB).`
  );
}

main();
