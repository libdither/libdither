#!/usr/bin/env bash
# Build the full site into public/. Used by both `nix develop` locally and CI.
set -euo pipefail
cd "$(dirname "$0")"

# Hugo never removes stale output, so old fingerprinted assets accumulate
# across builds. Start clean instead.
rm -rf public

# Hugo first: it owns the site root. mdbook then fills in /docs/ underneath.
hugo --gc
mdbook build ../research -d ../website/public/docs

# research/book.toml sets src = ".", so mdbook copies every non-markdown
# file in that directory into the output -- including any stale build dir
# left behind by running `mdbook build` there without -d. A fresh CI checkout
# has none; drop it so local builds match.
rm -rf public/docs/public

# learner-theory's pages, served at /learner-theory/: the talk (the folder's
# landing page), the explainer, the timeline, and the two model pages they link to. They are
# plain HTML and JavaScript, copied as they are; the explainer's links to the
# markdown docs are pointed at GitHub, which renders them.
LT=public/learner-theory
mkdir -p "$LT/experiments"
cp -r ../learner-theory/talk ../learner-theory/explainer ../learner-theory/timeline "$LT/"
cp -r ../learner-theory/experiments/one-model ../learner-theory/experiments/playdough-city "$LT/experiments/"
find "$LT" \( -name '*.test.mjs' -o -name 'README.md' -o -name 'serve.mjs' \) -delete
rm -rf "$LT/talk/make" "$LT/timeline/make" # the scripts that made the pictures and the dots
sed -i -E 's#href="\.\./((docs/[^"]+|NEXT_STEPS)\.md)#href="https://github.com/libdither/libdither/blob/main/learner-theory/\1#g' "$LT/explainer/index.html"
cat > "$LT/index.html" <<'EOF'
<!doctype html>
<meta charset="utf-8">
<title>Learner theory</title>
<meta http-equiv="refresh" content="0; url=talk/">
<link rel="canonical" href="https://dither.link/learner-theory/talk/">
<p>Moved to <a href="talk/">the talk</a>. Also: <a href="explainer/">the explainer</a>,
<a href="experiments/one-model/">one model, two readings</a>.</p>
EOF

# Fail on dangling internal links. Offline: only file links are checked, never
# http(s). --base resolves root-relative hrefs (/docs/...) from the Hugo pages
# against public/. print.html is mdbook's concatenation of every chapter, and
# its rewritten relative links are artifacts of that concatenation, not of the
# sources. Known-dangling links that predate this check are allowlisted in
# .lycheeignore, which lychee reads from the working directory.
lychee --offline --no-progress --base public \
  --exclude-path public/docs/print.html public
