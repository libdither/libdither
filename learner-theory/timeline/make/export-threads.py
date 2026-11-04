# Export the research threads the timeline links to, from the local T3 Code database, as markdown in
# ../threads/. Run from learner-theory/timeline/:  python make/export-threads.py
#
# Only the words of the conversation are kept: the user's messages and the assistant's replies (its
# progress notes included), not tool calls or their output. Two things are changed on the way out:
#   - Japanese. The assistant's replies were partly written in Japanese as a reading aid ("Japanese
#     Weave"): each Japanese word is wrapped in <abbr title="reading · meaning">, and each Japanese or
#     mixed sentence ends in an <abbr> whose title is the whole sentence in English. Those sentences are
#     replaced by their English, and any remaining word by its meaning.
#   - Private details. Tailnet addresses, private artifact links, email addresses, access tokens and
#     pasted images are replaced by a bracketed note, and so is whatever matches the patterns in
#     ~/.config/learner-theory/redact.tsv (hostnames and personal details, kept out of the repo).
# Threads before 7 October 2026 aren't in the database; TRANSCRIPT.md is the record of those.
import json
import os
import re
import sqlite3
import sys

DB = os.path.expanduser("~/.t3/userdata/statev2.sqlite")
OUT = "../threads"

# id, file name, title, what it's about (one line, for the index and the timeline)
THREADS = [
    ("fd3fe587-4bcc-480b-9230-1472b97e2a93", "2026-10-07-cellular-automata", "Interaction nets on a cellular automaton", "disp's lattice runtime, iterated over three weeks"),
    ("46dde0da-2e66-4618-b218-214fc4e7b187", "2026-10-09-strands-prior-art", "Has the strands design been done before?", "prior art for interaction nets on cellular automata"),
    ("f140635c-bb78-428f-bc53-35d9b44abee1", "2026-10-09-chumsky-partial-programs", "Can a parser check partial programs?", "chumsky and valid continuations"),
    ("1527e8c4-a600-415d-8157-032ddf31d7ce", "2026-10-09-llm-welfare", "A coherent philosophy of LLM welfare", "agent foundations and learner theory on whether to worry"),
    ("e608c8ea-9879-4cbf-819d-dfd8f9e094b0", "2026-10-12-metr-swarm", "Did METR's agents fail to individuate?", "checking a hypothesis against a METR report"),
    ("22ddbff6-407f-436a-9180-c30d65a3d95c", "2026-10-13-near-and-dither", "Is NEAR coherent, given Dither?", "a blockchain against Dither's design"),
    ("02eb2b17-9ec3-4bdf-9613-ad9fa58831fe", "2026-10-13-paper-concern", "How concerning is this paper?", "an arXiv result and whether training removes it"),
    ("f7f08663-b708-4d0b-99ac-8acf23642a4a", "2026-10-13-loose-yoneda", "A loose Yoneda theory for equipments", "a talk abstract, taught from what's familiar"),
    ("a88ee53b-3f35-49f9-b3a4-30d60213c756", "2026-10-14-logics-as-functions", "Logics as functions on programs", "why logic feels odd without computation"),
    ("78e6a49a-334d-4e6a-8be2-32b26e0fc513", "2026-10-15-marx-and-george", "Marx and George", "did Marx judge capitalists morally, from the German"),
    ("869ebe14-9af1-45c9-b8a1-4a64077cc4e9", "2026-10-17-type-checkers-and-lob", "Type checkers and Löb's theorem", "what a figure means for disp"),
    ("78936a32-b6bb-4bbb-ab3b-eaab65bc96d2", "2026-10-18-georgist-recessions", "Are recessions land speculation?", "a literature review and data analysis of the Georgist claim"),
    ("1d3bc4f3-d3b9-4254-986a-89408a90c860", "2026-10-19-world-models-and-doom", "World-model ability and AI doom", "does better world modelling raise risk"),
    ("b037b640-5101-4c54-b8db-735e9385959d", "2026-10-19-lob-via-lenses", "Löb's theorem via lenses in disp", "certificates, lenses and the floor"),
    ("80166394-4028-4032-a272-2357e298b0b3", "2026-10-20-learning-rate-claim", "Scott's good/evil learning-rate claim", "power as not having to learn"),
    ("9d198dfb-9f48-42b7-8cf2-bd08de69d64d", "2026-10-23-type-theory-in-type-theory", "MIRI's type theory in type theory", "what the outputs mean for disp"),
    ("c119dcc0-7404-44f7-9ead-2c396371ee49", "2026-10-27-quiet-vs-disp", "Quiet's design against disp's problems", "a messaging app's how-it-works page"),
    ("a02af7cf-1889-4bd7-8f33-55472a3cfc12", "2026-10-27-evaluation-coherence", "Is disp's evaluation coherent?", "a review of five evaluation goals"),
    ("58a90cfa-e636-4ea7-b8a5-3a84d7378018", "2026-10-27-ethereum-algorithm", "The algorithm that broke Ethereum", "reading the paper, the Lean proofs and the commentary"),
    ("2e81009a-3f8f-488e-a8de-573c415b6a32", "2026-10-28-pientka", "Brigitte Pientka's work and disp", "contextual types and Beluga"),
    ("ee29ba78-4fd1-4107-86e2-fcca826b3c1f", "2026-10-30-collusion", "Vitalik on the limits of collusion", "mechanism design and empty cores"),
    ("0ced84dd-74d8-4c1b-ae10-d34b86ae3af0", "2026-10-30-capital-and-unlearning", "Capital, unlearning and reversibility", "the lock-in model and forgetting at the churn rate"),
    ("d42e6a35-5109-4272-8ee9-dd215ff7966b", "2026-10-30-disp-problem-and-approach", "Explaining disp's problem and approach", "a history of how programs are checked"),
    ("cc3bb2f1-84f4-454a-b4a5-c0f1b6b2ac62", "2026-10-31-evaluation-substrate", "The evaluation substrate's history and flaws", "what disp's runtimes got wrong"),
    ("d84e6a6f-3134-4a14-a66c-834f0e8753ba", "2026-11-01-claims-and-fuzzy-logic", "Claims in type theory and fuzzy logic", "claims over trees as truth values"),
    ("b2759995-1415-4106-830e-9d115231fccf", "2026-11-02-neighborhood-semantics", "Understanding neighborhood semantics", "modal logic without Kripke frames"),
    ("fa1eb1dc-5d05-40ed-a085-e3e38290f7b9", "2026-11-03-physical-ca-substrate", "A physical CA substrate paper", "comparing DendroNN with disp's lattice"),
    ("8f3ba9a3-4545-47ed-ba4c-fe7e408b5f27", "2026-11-03-weight-space-programming", "Programming in weight space", "weight-space programming against LoRAcles"),
    ("c8af7b39-43d8-4dfc-8b9f-e020b9e8259d", "2026-11-03-patch-theory", "Pijul and categorical patch theory", "version control as category theory"),
    ("12b71028-6496-4204-9694-33cc633c7604", "2026-11-03-interaction-nets-tree-calculus", "Interaction nets for tree calculus", "compiling tree calculus to a net"),
]

ABBR = re.compile(r'<abbr title="([^"]*)">(.*?)</abbr>', re.S)
END = re.compile(r'<abbr title="([^"]*)">([。？！])</abbr>')
CJK = re.compile(r"[぀-ヿ㐀-鿿！-｠]")


def meaning(title):
    """'reading · meaning / other' → 'meaning'; a bare meaning stays as it is."""
    m = title.split(" · ", 1)[-1]
    return m.split(" / ")[0].strip()


def unweave_line(line):
    # a line's leading markup (list marker, quote, heading, bold) stays put
    lead = re.match(r"^(\s*(?:[-*>]|\d+\.|#+)?\s*(?:\*\*)?)", line).group(1)
    body = line[len(lead):]
    out, pos = [], 0
    for m in END.finditer(body):
        seg = body[pos:m.start()]
        # the sentence starts after the last English sentence end in this stretch, outside any tag
        masked = ABBR.sub(lambda a: "x" * len(a.group(0)), seg)
        cut = 0
        for e in re.finditer(r"[.!?:;](?:\*\*)?\s+(?=\S)", masked):
            cut = e.end()
        out.append(seg[:cut])
        out.append(m.group(1).strip())
        pos = m.end()
    out.append(body[pos:])
    text = "".join(out)
    # words left in English sentences
    text = ABBR.sub(lambda a: meaning(a.group(1)) if CJK.search(a.group(2)) else a.group(2), text)
    return lead + text


# What the rule above can't reach: glosses that lost their title, lone number words, particles left after
# a swapped word, and two progress notes written wholly in Japanese.
WORDS = {"モデル": "model", "木": "tree", "チェッカー": "checker", "同じ": "same", "式": "formula", "型": "type",
         "外": "outside", "自分": "itself", "場所": "places", "四つ": "four", "一": "one", "二": "two", "三": "three"}
FIXES = [
    (re.compile(r"<abbr>それ</abbr> is"), "That is"),
    (re.compile(r"<abbr>それ</abbr>"), "that"),
    (re.compile(r"<abbr>([^<]+)</abbr>"), lambda m: WORDS.get(m.group(1), m.group(1))),
    (re.compile(r"(?<![\u3040-\u30ff\u3400-\u9fff])(四つ|一|二|三)(?![\u3040-\u30ff\u3400-\u9fff])"), lambda m: WORDS[m.group(1)]),
    (re.compile(r"\byourselfの"), "your own"),
    (re.compile(r"\byourselfで"), "yourself"),
    (re.compile(r"\bnowの"), "the current"),
    (re.compile(r"\b(o|O)therの"), lambda m: m.group(1) + "ther"),
    (re.compile(r"Physics では情報が field で動きますが、lattice では data が matter です。"),
     "In physics information moves through a field; in the lattice, data is the matter."),
    (re.compile(r"^アダートレースでは.*$", re.M),
     "In the adder trace, the carry into the upper half came out wrong. It was a nesting mistake: the carry check "
     "looked at the pair itself instead of the state inside it. Fixing it now."),
    (re.compile(r"^まだ設計段階で.*$", re.M),
     "Still at the design stage, with no changes to the repo yet. One approach (making each step reversible on its "
     "own) is out, because branch output has to stay readable; the core will branch on tags. Next I start "
     "experimenting in /tmp/rtc4."),
    (re.compile(r"^One fix to my last reply: the hover reading on .*$\n?", re.M), ""),
]


def unweave(text):
    text = "\n".join(unweave_line(l) for l in text.split("\n"))
    for pat, rep in FIXES:
        text = pat.sub(rep, text)
    return text


REDACT = [
    (re.compile(r"/home/zyansheep/"), "~/"),
    (re.compile(r"\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b"), "[tailnet address]"),
    (re.compile(r"https?://claude\.ai/(?:artifact|chat|share)/\S+"), "[private link]"),
    (re.compile(r"!\[[^\]]*\]\(t3-context://[^)]*\)"), "[image not included]"),
    (re.compile(r"!\[([^\]]*)\]\((?:~|/home/|/tmp/)[^)]*\)"), lambda m: f"[image not included: {m.group(1)}]" if m.group(1) else "[image not included]"),
    (re.compile(r"t3-context://\S+"), "[attachment]"),
    (re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b"), "[email]"),
    (re.compile(r"(?i)\b(key|token|password|passphrase)( is|:|=)\s*[A-Za-z0-9_-]{16,}"), r"\1\2 [secret]"),
    (re.compile(r"\b(?:sk-[\w-]{20,}|ghp_\w{20,}|github_pat_\w{20,}|xox[abp]-[\w-]{10,}|AKIA[0-9A-Z]{16}|eyJ[\w-]{15,}\.[\w-]{15,}\.[\w-]+)\b"), "[secret]"),
]


# details about the user that aren't anyone else's business: patterns kept outside the repo (one per line,
# "regex<TAB>replacement"), so the patterns themselves aren't published
PRIVATE_RULES = os.path.expanduser("~/.config/learner-theory/redact.tsv")
PERSONAL = [(re.compile(r"\[Assistant quote\]\(t3-citation://[^)]*\)"), "(quoting an earlier reply)")]
if os.path.exists(PRIVATE_RULES):
    for line in open(PRIVATE_RULES):
        if line.strip():
            pat, rep = line.rstrip("\n").split("\t")
            PERSONAL.append((re.compile(pat), rep))


def redact(text):
    for pat, rep in PERSONAL:
        text = pat.sub(rep, text)
    for pat, rep in REDACT:
        text = pat.sub(rep, text)
    return text


def main():
    os.makedirs(OUT, exist_ok=True)
    db = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    left = []
    index = []
    for tid, name, title, about in THREADS:
        rows = db.execute(
            "select role, created_at, json_extract(payload_json, '$.text') from orchestration_v2_projection_messages "
            "where thread_id = ? and streaming = 0 and role in ('user', 'assistant') and "
            "coalesce(json_extract(payload_json, '$.createdBy'), 'user') in ('user', 'agent') order by created_at, message_id",
            (tid,),
        ).fetchall()
        if not rows:
            sys.exit(f"{name}: no messages")
        parts = [
            f"# {title}\n",
            f"*A T3 Code thread, {rows[0][1][:10]} to {rows[-1][1][:10]}: {about}. Exported {os.environ.get('EXPORT_DATE', '2026-11-04')}; "
            "the assistant's replies had Japanese in them as a reading aid, put back into English here. "
            "Tool calls and their output are left out, and private details are replaced by a note in brackets.*\n",
        ]
        for role, at, text in rows:
            text = (text or "").strip()
            if not text:
                continue
            if role == "assistant":
                text = unweave(text)
            else:  # the user sometimes quotes a woven reply back
                for pat, rep in FIXES:
                    text = pat.sub(rep, text)
            text = redact(text)
            who = "User" if role == "user" else "Claude"
            parts.append(f"## {who} · {at[:16].replace('T', ' ')}\n\n{text}\n")
        body = "\n".join(parts)
        residue = len(CJK.findall(body))
        if residue:
            left.append((name, residue))
        with open(f"{OUT}/{name}.md", "w") as f:
            f.write(body)
        index.append((name, title, about, rows[0][1][:10]))
    with open(f"{OUT}/README.md", "w") as f:
        f.write("# Threads\n\nResearch conversations from T3 Code (7 October 2026 on), exported by "
                "[`../timeline/make/export-threads.py`](../timeline/make/export-threads.py). The "
                "[timeline](https://dither.link/learner-theory/timeline/) links to each. Earlier conversations "
                "aren't kept; [`../TRANSCRIPT.md`](../TRANSCRIPT.md) records those from 24 September to 7 October.\n\n")
        f.write("| Date | Thread | About |\n|---|---|---|\n")
        for name, title, about, d in index:
            f.write(f"| {d} | [{title}]({name}.md) | {about} |\n")
    json.dump([dict(id=t[1], title=t[2], about=t[3]) for t in THREADS], open("make/threads.json", "w"), ensure_ascii=False, indent=1)
    for name, n in left:
        print(f"{name}: {n} Japanese characters left")


if __name__ == "__main__":
    main()
