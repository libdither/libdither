#!/usr/bin/env python
"""Single-source-of-truth score sync & site generator for research/awesome-protocols/.

Usage:
  python scripts/awesome-protocols.py          # report & validate (no writes)
  python scripts/awesome-protocols.py --write  # recompute % and sync all outputs

Reads:
  research/awesome-protocols/_AXES.md
  research/awesome-protocols/_SCORES.md
  research/awesome-protocols/<slug>.md

Writes (with --write):
  1. research/awesome-protocols/_SCORES.md          (recomputed % column)
  2. research/awesome-protocols/_AXES.md            (Dither in theory & Dither today tables)
  3. research/awesome-protocols/<slug>.md           (<!-- BEGIN:SCORECARD --> block)
  4. research/awesome-protocols/AWESOME-PROTOCOLS.md (<!-- BEGIN:MASTER_TABLE --> block)
  5. research/comparisons.md                        (synced docs chapter)
  6. website/data/compare.json                      (data for /compare/ and /compare/<slug>/)
  7. website/content/compare/_index.md              (seeded only if missing; hand-edited intro prose)
  8. website/content/compare/<slug>.md              (Hugo versus pages, one per protocol)
"""

from __future__ import annotations

import html
import json
import math
import pathlib
import re
import sys
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTO_DIR = ROOT / "research" / "awesome-protocols"
COMPARISONS_MD = ROOT / "research" / "comparisons.md"
COMPARE_JSON = ROOT / "website" / "data" / "compare.json"
COMPARE_CONTENT_DIR = ROOT / "website" / "content" / "compare"

THEORY_NAME = "Dither (in theory)"
TODAY_NAME = "Dither (today)"
VAL_MAP = {"1": 1.0, "½": 0.5, "0": 0.0, "?": 0.0, "—": None}
DOT_MAP = {"1": "1", "½": "0.5", "0": "0", "?": "?", "—": "—"}


def symbol(pct: int) -> str:
    return "✗" if pct < 25 else "◐" if pct < 80 else "✅"


def parse_clause_val(raw: str, ctx: str) -> tuple[str, str]:
    """Return (base_symbol, raw_token) for a clause cell like '1', '½(route)', '0', '?', '—'."""
    m = re.match(r"^(1|½|0|\?|—)(?:\(([^)]+)\))?†?$", raw.strip())
    if not m:
        sys.exit(f"ERROR: {ctx}: invalid clause value {raw!r}")
    if m.group(1) == "½" and not m.group(2):
        sys.exit(f"ERROR: {ctx}: bare ½ without a route tag in {raw!r} — write ½(route)")
    return m.group(1), raw.strip()


def compute_pct(bases: list[str], weights: list[float]) -> int:
    xs = [(VAL_MAP[b], w) for b, w in zip(bases, weights) if VAL_MAP[b] is not None]
    if not xs:
        return 0
    return round(sum(v * w for v, w in xs) / sum(w for _, w in xs) * 100)


def parse_axes() -> tuple[list[dict[str, Any]], dict[str, str]]:
    """Parse _AXES.md for axis definitions, clauses, and today's commit/summary."""
    text = (PROTO_DIR / "_AXES.md").read_text(encoding="utf-8")
    axes: list[dict[str, Any]] = []
    by_id: dict[str, dict[str, Any]] = {}

    for line in text.splitlines():
        m = re.match(r"^\|\s*\*\*(D\d+)\*\*\s*\|\s*\*\*(.+?)\*\*\s*\|\s*(.+?)\s*\|$", line)
        if m:
            ax = {"id": m.group(1), "name": m.group(2).strip(), "blurb": m.group(3).strip(), "clauses": []}
            axes.append(ax)
            by_id[ax["id"]] = ax

    for line in text.splitlines():
        m = re.match(r"^\|\s*\*\*(D\d+)\s+[^*]+\*\*\s*\|\s*(.+?)\s*\|$", line)
        if m and m.group(1) in by_id:
            raw_clauses = [c.strip() for c in m.group(2).split("·")]
            clauses = []
            clause_details = []
            for idx, c in enumerate(raw_clauses):
                c = c.strip()
                if not c:
                    continue
                cm = re.match(r"^\(([a-z])\)\s*\*\*(.+?)\*\*(?:\s*—\s*(.+?))?(?:\s*\(weight\s+(\d+(?:\.\d+)?)\))?$", c)
                if cm:
                    key = cm.group(1)
                    label = cm.group(2).strip()
                    detail = (cm.group(3) or "").strip()
                    wt = float(cm.group(4)) if cm.group(4) else None
                    clauses.append(label)
                    clause_details.append({"key": key, "label": label, "detail": detail, "weight": int(wt) if (wt is not None and wt.is_integer()) else wt})
                else:
                    label = re.sub(r"^\([a-z]\)\s*", "", c).strip()
                    clauses.append(label)
                    clause_details.append({"key": chr(ord("a") + idx), "label": label, "detail": "", "weight": None})
            by_id[m.group(1)]["clauses"] = clauses
            by_id[m.group(1)]["clauseDetails"] = clause_details

    if not axes:
        sys.exit("ERROR: no axes found in _AXES.md")

    commit_m = re.search(r"as of commit `([0-9a-f]+)`(?:\s*\(([^)]+)\))?", text)
    meta = {
        "todayCommit": commit_m.group(1) if commit_m else "",
        "todayDate": commit_m.group(2) if (commit_m and commit_m.group(2)) else "",
        "todayNote": "routing sim + Noise TCP node",
    }
    return axes, meta


def parse_scores(axes: list[dict[str, Any]]) -> tuple[dict[str, list[dict[str, Any]]], dict[str, list[float]], dict[str, Any], list[str]]:
    """Parse _SCORES.md axis tables and the unscored Approach table."""
    lines = (PROTO_DIR / "_SCORES.md").read_text(encoding="utf-8").splitlines()
    axis_ids = {a["id"] for a in axes}
    scores: dict[str, list[dict[str, Any]]] = {}
    weights: dict[str, list[float]] = {}
    approach: dict[str, Any] = {"columns": [], "rows": []}

    cur_ax: str | None = None
    in_approach = False
    n_clauses: dict[str, int] = {}

    for i, line in enumerate(lines):
        if line.startswith("## "):
            in_approach = False
            cur_ax = None
            m = re.match(r"^##\s+(D\d+)\b", line)
            if m and m.group(1) in axis_ids:
                cur_ax = m.group(1)
                scores[cur_ax] = []
            elif line.startswith("## Approach"):
                in_approach = True
            continue

        if cur_ax:
            wm = re.match(r"^Weights?:\s*(.+?)\s*$", line)
            if wm:
                weights[cur_ax] = [float(x) for x in re.split(r"\s*[·,]\s*|\s+", wm.group(1)) if x]
                continue
            if line.startswith("| Project "):
                hdr = [c.strip() for c in line.split("|")[1:-1]]
                pct_idx = hdr.index("%")
                n_clauses[cur_ax] = pct_idx - 1
                continue
            if line.startswith("| ") and not line.startswith("|---"):
                cells = [c.strip() for c in line.split("|")[1:-1]]
                k = n_clauses.get(cur_ax, 3)
                if len(cells) < k + 4:
                    sys.exit(f"ERROR: _SCORES.md:{i + 1}: expected at least {k + 4} columns, got {len(cells)}")
                name = cells[0]
                raw_vals = cells[1 : 1 + k]
                how = cells[2 + k]
                why = cells[3 + k]
                parsed = [parse_clause_val(v, f"{cur_ax} {name}") for v in raw_vals]
                bases = [b for b, _ in parsed]
                ws = weights.get(cur_ax) or [1.0] * len(bases)
                if len(ws) != len(bases):
                    sys.exit(f"ERROR: {cur_ax} {name}: {len(bases)} clauses vs {len(ws)} weights")
                pct = compute_pct(bases, ws)
                scores[cur_ax].append(
                    {
                        "name": name,
                        "vals": [r for _, r in parsed],
                        "bases": bases,
                        "dots": [DOT_MAP[b] for b in bases],
                        "pct": pct,
                        "prov": any("?" in v for v in raw_vals),
                        "knowledge": any("†" in v for v in raw_vals),
                        "how": how,
                        "why": why,
                        "line": i,
                        "pct_col": 1 + k,
                    }
                )
        elif in_approach:
            if line.startswith("| Project "):
                approach["columns"] = [c.strip() for c in line.split("|")[1:-1]][1:]
            elif line.startswith("| ") and not line.startswith("|---"):
                cells = [c.strip() for c in line.split("|")[1:-1]]
                if len(cells) >= 2:
                    approach["rows"].append({"name": cells[0], "cells": cells[1:]})

    for a in axes:
        if a["id"] not in scores:
            sys.exit(f"ERROR: axis {a['id']} missing from _SCORES.md")

    return scores, weights, approach, lines


def parse_bullets(block: str) -> list[str]:
    items: list[str] = []
    for line in block.splitlines():
        s = line.strip()
        if s.startswith("- "):
            items.append(s[2:].strip())
        elif s and items:
            items[-1] += " " + s
    return items


def parse_protocol_files(project_order: list[str]) -> list[dict[str, Any]]:
    """Parse every <slug>.md file in research/awesome-protocols/."""
    found: dict[str, dict[str, Any]] = {}
    for path in sorted(PROTO_DIR.glob("*.md")):
        if path.name in {"_AXES.md", "_SCORES.md", "AWESOME-PROTOCOLS.md"} or path.name.startswith("_"):
            continue
        slug = path.stem
        text = path.read_text(encoding="utf-8")
        lines = text.splitlines()
        title_m = re.match(r"^#\s+(.+?)\s*$", lines[0] if lines else "")
        if not title_m:
            sys.exit(f"ERROR: {path.name}: missing '# Title' on line 1")
        name = title_m.group(1)

        meta: dict[str, str] = {"kind": "", "status": "", "anchor": slug}
        sections: dict[str, list[str]] = {}
        cur_sec: str | None = None
        for line in lines[1:]:
            sec_m = re.match(r"^##\s+(.+?)\s*$", line)
            if sec_m:
                cur_sec = sec_m.group(1)
                sections[cur_sec] = []
                continue
            if cur_sec is None:
                mm = re.match(r"^-\s+\*\*(.+?):\*\*\s*(.+?)\s*$", line)
                if mm:
                    key = mm.group(1).strip().lower()
                    val = mm.group(2).strip().strip("`")
                    meta[key] = val
            else:
                sections[cur_sec].append(line)

        def sec_text(key: str) -> str:
            return "\n".join(sections.get(key, [])).strip()

        found[name] = {
            "slug": slug,
            "file": path.name,
            "path": path,
            "name": name,
            "kind": meta["kind"],
            "status": meta["status"],
            "anchor": meta["anchor"] or slug,
            "what_it_is": sec_text("What it is"),
            "issues": parse_bullets(sec_text("Where it breaks")),
            "approach": parse_bullets(sec_text("What Dither does instead")),
            "learn": parse_bullets(sec_text("What Dither should borrow")),
            "honesty": sec_text("Status honesty"),
            "notes": sec_text("Notes & full write-up"),
        }

    ordered: list[dict[str, Any]] = []
    for name in project_order:
        if name not in found:
            sys.exit(f"ERROR: protocol {name!r} is in _SCORES.md but has no <slug>.md file in research/awesome-protocols/")
        ordered.append(found[name])

    extras = set(found.keys()) - set(project_order)
    if extras:
        sys.exit(f"ERROR: protocol files missing from _SCORES.md: {', '.join(sorted(extras))}")

    return ordered


def rewrite_links(text: str, mode: str, slug_to_anchor: dict[str, str]) -> str:
    """Rewrite relative markdown links from research/awesome-protocols/ to target mode.

    mode == 'docs':    ../<p>.md -> ./<p>.md ; ./<slug>.md -> #<anchor>
    mode == 'website': ../<p>.md -> /docs/<p>.html ; ./<slug>.md -> /compare/<slug>/
    """

    def repl(m: re.Match[str]) -> str:
        label, url = m.group(1), m.group(2)
        if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", url) or url.startswith("#") or url.startswith("/"):
            return m.group(0)
        frag = ""
        if "#" in url:
            url, frag = url.split("#", 1)
            frag = "#" + frag
        if url.startswith("../") and url.endswith(".md"):
            rel = url[3:]
            if mode == "docs":
                return f"[{label}](./{rel}{frag})"
            if mode == "website":
                return f"[{label}](/docs/{rel[:-3]}.html{frag})"
        if url.startswith("./") and url.endswith(".md"):
            fname = url[2:]
            if fname in {"_AXES.md", "_SCORES.md", "AWESOME-PROTOCOLS.md"}:
                return f"[{label}](https://github.com/libdither/libdither/blob/main/research/awesome-protocols/{fname}{frag})"
            slug = fname[:-3]
            if slug in slug_to_anchor:
                if mode == "docs":
                    return f"[{label}](#{slug_to_anchor[slug]})"
                if mode == "website":
                    return f"[{label}](/compare/{slug}/)"
        return m.group(0)

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl, text)


def inline_md_to_html(text: str) -> str:
    """Convert inline markdown (links, bold, italic, code) to safe HTML."""
    tokens: list[str] = []

    def stash(fragment: str) -> str:
        idx = len(tokens)
        tokens.append(fragment)
        return f"\x00TOK{idx}\x00"

    # Extract inline code first so markdown inside backticks is untouched.
    def code_repl(m: re.Match[str]) -> str:
        return stash(f"<code>{html.escape(m.group(1))}</code>")

    s = re.sub(r"`([^`]+)`", code_repl, text)

    # Extract markdown links (preserving nested formatting inside link labels).
    def link_repl(m: re.Match[str]) -> str:
        label_html = format_emphasis(m.group(1))
        url = html.escape(m.group(2), quote=True)
        return stash(f'<a href="{url}">{label_html}</a>')

    def format_emphasis(chunk: str) -> str:
        esc = html.escape(chunk)
        esc = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", esc)
        esc = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"<em>\1</em>", esc)
        return esc

    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link_repl, s)
    s = format_emphasis(s)

    for idx in range(len(tokens) - 1, -1, -1):
        s = s.replace(f"\x00TOK{idx}\x00", tokens[idx])
    return s


def strip_md(text: str) -> str:
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    s = re.sub(r"[*_`]", "", s)
    return s


def replace_block(path: pathlib.Path, marker: str, body: str) -> None:
    text = path.read_text(encoding="utf-8")
    pattern = re.compile(
        rf"(<!-- BEGIN:{re.escape(marker)} -->\n).*?(<!-- END:{re.escape(marker)} -->)",
        re.DOTALL,
    )
    if not pattern.search(text):
        sys.exit(f"ERROR: {path}: missing <!-- BEGIN:{marker} --> / <!-- END:{marker} --> markers")
    new_text = pattern.sub(rf"\1{body.rstrip()}\n\2", text, count=1)
    path.write_text(new_text, encoding="utf-8")


def avg_pct(by_axis: dict[str, dict[str, Any]], axes: list[dict[str, Any]]) -> int:
    vals = [by_axis[a["id"]]["pct"] for a in axes]
    return round(sum(vals) / len(vals)) if vals else 0


def render_dither_table(label: str, axes: list[dict[str, Any]], by_axis: dict[str, dict[str, Any]]) -> str:
    rows = [
        f"| Axis | {label} | Clauses | Why |",
        "|---|:--:|---|---|",
    ]
    for a in axes:
        r = by_axis[a["id"]]
        pct_s = f"{r['pct']}%{'?' if r['prov'] else ''}"
        rows.append(
            f"| {a['id']} {a['name']} | {symbol(r['pct'])} {pct_s} ({r['how']}) | {' · '.join(r['vals'])} | {r['why']} |"
        )
    return "\n".join(rows)


def render_scorecard_table(axes: list[dict[str, Any]], by_axis: dict[str, dict[str, Any]], theory_by_axis: dict[str, dict[str, Any]]) -> str:
    rows = [
        "| Axis | Score | Clauses | Why |",
        "|---|:--:|---|---|",
    ]
    for a in axes:
        r = by_axis[a["id"]]
        pct_s = f"{r['pct']}%{'?' if r['prov'] else ''}"
        score_txt = f"{symbol(r['pct'])} {pct_s} ({r['how']})"
        if r["pct"] > theory_by_axis[a["id"]]["pct"]:
            score_txt = f"**{score_txt}**"
        rows.append(f"| {a['id']} {a['name']} | {score_txt} | {' · '.join(r['vals'])} | {r['why']} |")
    return "\n".join(rows)


def render_master_table(
    axes: list[dict[str, Any]],
    projects: list[dict[str, Any]],
    by_name: dict[str, dict[str, dict[str, Any]]],
    theory_by_axis: dict[str, dict[str, Any]],
) -> str:
    hdr = "| Project | " + " | ".join(f"{a['id']} {a['name']}" for a in axes) + " | Avg |"
    sep = "|---|" + ":---:|" * len(axes) + "---:|"
    lines = [hdr, sep]

    def fmt_cell(r: dict[str, Any], check_ahead: bool) -> str:
        t = f"{symbol(r['pct'])} {r['pct']}%{'?' if r['prov'] else ''}"
        if check_ahead and r["pct"] > theory_by_axis[r["axis"]]["pct"]:
            return f"**{t}**"
        return t

    for special_name, label in [(THEORY_NAME, "*Dither in theory*"), (TODAY_NAME, "*Dither today*")]:
        row_axes = by_name[special_name]
        cells = [fmt_cell({**row_axes[a["id"]], "axis": a["id"]}, False) for a in axes]
        lines.append(f"| {label} | " + " | ".join(cells) + f" | {avg_pct(row_axes, axes)}% |")

    for p in projects:
        row_axes = by_name[p["name"]]
        cells = [fmt_cell({**row_axes[a["id"]], "axis": a["id"]}, True) for a in axes]
        lines.append(
            f"| [**{p['name']}**](./{p['file']}) | " + " | ".join(cells) + f" | {avg_pct(row_axes, axes)}% |"
        )
    return "\n".join(lines)


def render_comparisons_md(
    axes: list[dict[str, Any]],
    projects: list[dict[str, Any]],
    by_name: dict[str, dict[str, dict[str, Any]]],
    theory_by_axis: dict[str, dict[str, Any]],
    slug_to_anchor: dict[str, str],
) -> str:
    """Regenerate research/comparisons.md from research/awesome-protocols/."""
    parts = [
        "<!-- Generated by scripts/awesome-protocols.py from research/awesome-protocols/. Edit source files there and re-run with --write. -->",
        "",
        "# Comparisons to Other P2P Networks",
        "",
        "> **Interactive scorecard & head-to-head view:** See [`/compare/`](/compare/) for the sortable matrix, radar chart, and side-by-side versus pages. Source data lives in [`research/awesome-protocols/`](https://github.com/libdither/libdither/tree/main/research/awesome-protocols).",
        ">",
        "> **This document was drafted by an AI collaborator**, working from the author's designs and direction — see [what that means](./stack/ai-disclosure.md) before trusting a fluent sentence. As a result it may be missing detail, lack absolute coherence, or read in a non-ideal writing style; claims about other projects were made from a mix of primary sources and the AI's training knowledge, spot-checked rather than systematically verified.",
        "",
        "As Dither aims to be the best possible design, it must improve in ideas and implementation over the competition. This page exists to provide an active list of how Dither improves (or doesn't) over other P2P network implementations.",
        "",
        "Each section states what the existing project does, what its concrete problems are, and what Dither aims to do about them. Be aware of the asymmetry: most projects listed here are (or were) deployed and running, while Dither is still mostly under active design.",
        "",
    ]

    for p in projects:
        rw = lambda s: rewrite_links(s, "docs", slug_to_anchor)
        parts.append(f"## {p['name']}")
        parts.append("")
        parts.append(f"*{p['kind']} · {p['status']} · [versus view](/compare/{p['slug']}/)*")
        parts.append("")
        parts.append(rw(p["what_it_is"]))
        parts.append("")
        parts.append("### Scorecard")
        parts.append("")
        parts.append(render_scorecard_table(axes, by_name[p["name"]], theory_by_axis))
        parts.append("")
        parts.append("### Where it breaks")
        parts.append("")
        for item in p["issues"]:
            parts.append(f"- {rw(item)}")
        parts.append("")
        parts.append("### What Dither does instead")
        parts.append("")
        for item in p["approach"]:
            parts.append(f"- {rw(item)}")
        parts.append("")
        if p["learn"]:
            parts.append("### What Dither should borrow")
            parts.append("")
            for item in p["learn"]:
                parts.append(f"- {rw(item)}")
            parts.append("")
        if p["notes"]:
            parts.append(rw(p["notes"]))
            parts.append("")
        parts.append("### Status honesty")
        parts.append("")
        parts.append(rw(p["honesty"]))
        parts.append("")

    return "\n".join(parts).rstrip() + "\n"


def build_compare_json(
    axes: list[dict[str, Any]],
    meta: dict[str, str],
    projects: list[dict[str, Any]],
    by_name: dict[str, dict[str, dict[str, Any]]],
    approach_table: dict[str, Any],
    slug_to_anchor: dict[str, str],
) -> dict[str, Any]:
    theory = by_name[THEORY_NAME]
    today = by_name[TODAY_NAME]

    def format_tip(name: str, a: dict[str, Any], r: dict[str, Any]) -> str:
        clauses = a.get("clauseDetails") or [{"label": c, "weight": None} for c in a["clauses"]]
        parts = []
        for idx, cl in enumerate(clauses):
            raw_v = str(r["vals"][idx]).strip() if idx < len(r["vals"]) else "0"
            if raw_v.startswith("1"):
                verdict = "met"
            elif raw_v.startswith("½"):
                m = re.search(r"\(([^)]+)\)", raw_v)
                verdict = f"half ({m.group(1)})" if m else "halfway"
            elif raw_v.startswith("—"):
                verdict = "n/a"
            elif raw_v.startswith("?"):
                verdict = "open (?)"
            else:
                verdict = "not met"
            wt = f" ({cl['weight']}%)" if cl.get("weight") is not None else ""
            parts.append(f"{cl['label']}{wt}: {verdict}")
        head = f"{name} · {a['id']} {a['name']}: {r['pct']}%{'?' if r['prov'] else ''}"
        if r["how"]:
            head += f" ({r['how']})"
        tail = f" {r['why']}" if r["why"] else ""
        return f"{head} — {'; '.join(parts)}.{tail}"

    def pack_scores(name: str, row_axes: dict[str, dict[str, Any]], check_ahead: bool) -> dict[str, Any]:
        out = {}
        for a in axes:
            r = row_axes[a["id"]]
            out[a["id"]] = {
                "dots": r["dots"],
                "vals": r["vals"],
                "pct": r["pct"],
                "how": r["how"],
                "why": r["why"],
                "prov": r["prov"],
                "ahead": bool(check_ahead and r["pct"] > theory[a["id"]]["pct"]),
                "tip": format_tip(name, a, r),
            }
        return out

    rw_web = lambda s: rewrite_links(s, "website", slug_to_anchor)

    json_projects = []
    for fam_idx, p in enumerate(projects):
        json_projects.append(
            {
                "slug": p["slug"],
                "name": p["name"],
                "kind": p["kind"],
                "status": p["status"],
                "anchor": p["anchor"],
                "url": f"/compare/{p['slug']}/",
                "docsUrl": f"/docs/comparisons.html#{p['anchor']}",
                "sourceFile": f"research/awesome-protocols/{p['file']}",
                "familyIndex": fam_idx,
                "avg": avg_pct(by_name[p["name"]], axes),
                "scores": pack_scores(p["name"], by_name[p["name"]], True),
                "issues": [inline_md_to_html(rw_web(x)) for x in p["issues"]],
                "issuesPlain": [strip_md(x) for x in p["issues"]],
                "approach": [inline_md_to_html(rw_web(x)) for x in p["approach"]],
                "learn": [inline_md_to_html(rw_web(x)) for x in p["learn"]],
                "honesty": inline_md_to_html(rw_web(p["honesty"])),
                "hasNotes": bool(p["notes"]),
            }
        )

    # Pareto frontier peeling (matching Disp's comparison rubric):
    # Layer 0 = non-dominated frontier (no other surveyed protocol matches or
    # beats it on every axis at once); ties within each layer break by average desc.
    axis_ids = [a["id"] for a in axes]

    def score_vec(proj: dict[str, Any]) -> list[int]:
        return [proj["scores"][aid]["pct"] for aid in axis_ids]

    def dominates(a: list[int], b: list[int]) -> bool:
        return all(x >= y for x, y in zip(a, b)) and any(x > y for x, y in zip(a, b))

    pool = list(json_projects)
    layer = 0
    while pool:
        vecs = {p["slug"]: score_vec(p) for p in pool}
        front = [
            p for p in pool
            if not any(q is not p and dominates(vecs[q["slug"]], vecs[p["slug"]]) for q in pool)
        ]
        front_slugs = {p["slug"] for p in front}
        for p in front:
            p["paretoLayer"] = layer
        pool = [p for p in pool if p["slug"] not in front_slugs]
        layer += 1

    json_projects.sort(key=lambda p: (p["paretoLayer"], -p["avg"], p["familyIndex"]))

    # Precompute static radar SVG geometry for zero-JS first paint
    R = 98.0
    n_axes = len(axes)

    def pt(i: int, frac: float) -> tuple[float, float]:
        t = -math.pi / 2.0 + (2.0 * math.pi * i) / n_axes
        return (math.cos(t) * R * frac, math.sin(t) * R * frac)

    def poly(vals: list[float]) -> str:
        return " ".join(f"{pt(i, v / 100.0)[0]:.1f},{pt(i, v / 100.0)[1]:.1f}" for i, v in enumerate(vals))

    def label_lines(name: str) -> list[str]:
        if len(name) <= 13 or " " not in name:
            return [name]
        parts = name.split(" ")
        mid = math.ceil(len(parts) / 2)
        return [" ".join(parts[:mid]), " ".join(parts[mid:])]

    by_slug = {p["slug"]: p for p in json_projects}
    default_picks = [s for s in ("nostr", "gnunet") if s in by_slug]
    if not default_picks and json_projects:
        default_picks = [p["slug"] for p in json_projects[:2]]

    radar_rings = [
        {"points": poly([r * 100.0] * n_axes), "strokeWidth": 1.2 if r == 1.0 else 0.7}
        for r in (0.25, 0.5, 0.75, 1.0)
    ]
    radar_spokes = []
    for i, a in enumerate(axes):
        x2, y2 = pt(i, 1.0)
        lx, ly = pt(i, 1.24)
        lines = label_lines(a["name"])
        radar_spokes.append(
            {
                "x2": round(x2, 1),
                "y2": round(y2, 1),
                "lx": round(lx, 1),
                "ly": round(ly if len(lines) == 1 else ly - 5.0, 1),
                "lines": lines,
            }
        )

    theory_packed = pack_scores("Dither in theory", theory, False)
    today_packed = pack_scores("Dither today", today, False)
    pick_colors = ["var(--c1)", "var(--c2)"]
    radar_series = [
        {
            "name": "Dither in theory",
            "color": "var(--c0)",
            "dash": "4 3",
            "fill": False,
            "points": poly([theory_packed[a["id"]]["pct"] for a in axes]),
        },
        {
            "name": "Dither today",
            "color": "var(--c0)",
            "dash": "",
            "fill": True,
            "points": poly([today_packed[a["id"]]["pct"] for a in axes]),
        },
    ]
    for slot, slug in enumerate(default_picks):
        p = by_slug[slug]
        radar_series.append(
            {
                "name": p["name"],
                "color": pick_colors[slot % len(pick_colors)],
                "dash": "",
                "fill": False,
                "points": poly([p["scores"][a["id"]]["pct"] for a in axes]),
            }
        )

    return {
        "meta": {
            "draft": True,
            "todayCommit": meta["todayCommit"],
            "todayDate": meta["todayDate"],
            "todayNote": meta["todayNote"],
        },
        "axes": axes,
        "dither": {
            "theoryAvg": avg_pct(theory, axes),
            "todayAvg": avg_pct(today, axes),
            "todayNote": meta["todayNote"],
            "theory": theory_packed,
            "today": today_packed,
        },
        "defaultPicks": default_picks,
        "radar": {
            "rings": radar_rings,
            "spokes": radar_spokes,
            "series": radar_series,
        },
        "projects": json_projects,
        "approachTable": approach_table,
    }


def write_hugo_content(
    axes: list[dict[str, Any]],
    projects: list[dict[str, Any]],
    by_name: dict[str, dict[str, dict[str, Any]]],
    theory_by_axis: dict[str, dict[str, Any]],
    slug_to_anchor: dict[str, str],
) -> None:
    COMPARE_CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    index_path = COMPARE_CONTENT_DIR / "_index.md"
    if not index_path.exists():
        index_md = (
            "---\n"
            'title: "How Dither compares"\n'
            f'description: "Comparing decentralized, peer-to-peer, and privacy networks against the {len(axes)} things Dither has to get right."\n'
            "---\n\n"
            f"Every network Dither learns from, scored on the same {len(axes)} things Dither has to get right, as a "
            "percentage of what Dither needs on each. *Dither in theory* is what the design documents argue it can reach; "
            "*Dither today* is what runs. Most projects here are deployed and Dither is not, so read the second row first.\n"
        )
        index_path.write_text(index_md, encoding="utf-8")

    expected = {"_index.md"}
    for idx, p in enumerate(projects, start=1):
        fname = f"{p['slug']}.md"
        expected.add(fname)
        rw = lambda s: rewrite_links(s, "website", slug_to_anchor)

        body_parts = [
            "## What it is",
            "",
            rw(p["what_it_is"]),
            "",
        ]
        if p["notes"]:
            body_parts.append(rw(p["notes"]))
            body_parts.append("")
        body_parts.extend(
            [
                "## Full clause scorecard",
                "",
                render_scorecard_table(axes, by_name[p["name"]], theory_by_axis),
                "",
            ]
        )

        fm = (
            "---\n"
            f'title: "{p["name"]} vs Dither"\n'
            f'projectSlug: "{p["slug"]}"\n'
            f'projectName: "{p["name"]}"\n'
            f'kind: "{p["kind"]}"\n'
            f'status: "{p["status"]}"\n'
            f"weight: {idx}\n"
            "---\n\n"
        )
        (COMPARE_CONTENT_DIR / fname).write_text(fm + "\n".join(body_parts), encoding="utf-8")

    for existing in COMPARE_CONTENT_DIR.glob("*.md"):
        if existing.name not in expected:
            existing.unlink()


def main() -> None:
    write_mode = "--write" in sys.argv
    axes, meta = parse_axes()
    scores, weights, approach_table, score_lines = parse_scores(axes)

    first_ax = axes[0]["id"]
    project_order = [r["name"] for r in scores[first_ax] if r["name"] not in {THEORY_NAME, TODAY_NAME}]
    projects = parse_protocol_files(project_order)
    slug_to_anchor = {p["slug"]: p["anchor"] for p in projects}

    by_name: dict[str, dict[str, dict[str, Any]]] = {}
    for ax_id, rows in scores.items():
        for r in rows:
            by_name.setdefault(r["name"], {})[ax_id] = r

    for required in [THEORY_NAME, TODAY_NAME, *project_order]:
        missing = [a["id"] for a in axes if a["id"] not in by_name.get(required, {})]
        if missing:
            sys.exit(f"ERROR: {required!r} missing from _SCORES.md axes: {', '.join(missing)}")

    theory = by_name[THEORY_NAME]
    today = by_name[TODAY_NAME]

    if write_mode:
        # 1. Recompute % column in _SCORES.md
        for rows in scores.values():
            for r in rows:
                parts = score_lines[r["line"]].split("|")
                pct_str = f"{r['pct']}{'?' if r['prov'] else ''}"
                parts[1 + r["pct_col"]] = f" {pct_str} "
                score_lines[r["line"]] = "|".join(parts)
        (PROTO_DIR / "_SCORES.md").write_text("\n".join(score_lines) + "\n", encoding="utf-8")

        # 2. Update Dither tables in _AXES.md
        replace_block(PROTO_DIR / "_AXES.md", "DITHER_THEORY", render_dither_table("Dither in theory", axes, theory))
        replace_block(PROTO_DIR / "_AXES.md", "DITHER_TODAY", render_dither_table("Dither today", axes, today))

        # 3. Update every protocol scorecard block
        for p in projects:
            replace_block(p["path"], "SCORECARD", render_scorecard_table(axes, by_name[p["name"]], theory))

        # 4. Update AWESOME-PROTOCOLS.md master table
        replace_block(
            PROTO_DIR / "AWESOME-PROTOCOLS.md",
            "MASTER_TABLE",
            render_master_table(axes, projects, by_name, theory),
        )

        # 5. Regenerate research/comparisons.md
        COMPARISONS_MD.write_text(
            render_comparisons_md(axes, projects, by_name, theory, slug_to_anchor),
            encoding="utf-8",
        )

        # 6. Emit website/data/compare.json
        COMPARE_JSON.parent.mkdir(parents=True, exist_ok=True)
        COMPARE_JSON.write_text(
            json.dumps(build_compare_json(axes, meta, projects, by_name, approach_table, slug_to_anchor), indent=2, ensure_ascii=False)
            + "\n",
            encoding="utf-8",
        )

        # 7. Emit website/content/compare/_index.md and <slug>.md
        write_hugo_content(axes, projects, by_name, theory, slug_to_anchor)

        print(
            f"written: _SCORES.md, _AXES.md, AWESOME-PROTOCOLS.md, {len(projects)} protocol scorecards, "
            f"research/comparisons.md, website/data/compare.json, website/content/compare/"
        )

    # Report
    for a in axes:
        ax_id = a["id"]
        ws = weights.get(ax_id) or [1.0] * len(a["clauses"])
        w_str = " · ".join(str(int(w)) if w.is_integer() else str(w) for w in ws)
        print(f"\n== {ax_id} {a['name']}  (Dither theory {theory[ax_id]['pct']}%, today {today[ax_id]['pct']}%; weights {w_str})")
        for r in sorted(scores[ax_id], key=lambda x: -x["pct"]):
            ahead = r["name"] not in {THEORY_NAME, TODAY_NAME} and r["pct"] > theory[ax_id]["pct"]
            flag = "  ahead" if ahead else ""
            if r["prov"]:
                flag += "  ?"
            print(f"  {r['pct']:>3}% {symbol(r['pct'])} {r['name']:<20} {' '.join(r['vals']):<7} ({r['how']}){flag}")


if __name__ == "__main__":
    main()
