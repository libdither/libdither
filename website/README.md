# www.dither.link website

Website for Dither, hosts the entirety of the Dither spec (the repo's
`research/` directory, rendered at `/docs/`) in addition to an introduction
to Dither

More to be added in the future (such as a blog and perhaps a simple commenting system).

## Publishing

Pushing to `main` builds and deploys the site to <https://dither.link> via
GitHub Actions (`.github/workflows/deploy.yml`). There is nothing to run by
hand — `public/` is build output and is no longer committed.

The spec lives directly in this repo at `research/` — edit it, commit, and
push like any other file; a push to `main` touching it triggers the deploy.

The learner-theory pages (`/learner-theory/`: the talk, the explainer and the
model pages) are copied from `../learner-theory/` by `build.sh` on every
build, so editing them there and pushing publishes them.

## Local development

Requires [nix](https://nixos.org) with flakes (or hugo-extended, nodejs and lychee on `PATH`). `direnv allow` picks up the devshell automatically.

```sh
nix develop                 # hugo-extended, nodejs, lychee
node scripts/stage-docs.mjs # stage research/ chapters for live server
hugo server                 # live preview of /, /compare/, and /docs/
./build.sh                  # full build (stages docs + Hugo + lychee) into public/
node scripts/perf-transitions.mjs # low-end CPU (4x) page-transition perf test
```

CI pins the same tool versions the devshell provides, so a local `./build.sh`
produces byte-identical output to a deploy. When bumping `flake.lock`, update
the pinned versions in `.github/workflows/deploy.yml` to match.

`build.sh` ends by running [lychee](https://github.com/lycheeverse/lychee) over
`public/` and fails on any internal link whose target was not generated (a
typo in a path, or a spec page that exists but is not listed in
`research/SUMMARY.md` -- `stage-docs.mjs` only renders chapters listed there). Known
dangling links that predate the check are allowlisted in `.lycheeignore`;
remove an entry once its page is listed or the link is fixed.
