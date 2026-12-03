#!/usr/bin/env bash
# =============================================================================
# publish-gh-pages.sh - writes a staged site to gh-pages as one commit
# Usage: GH_TOKEN=... bash .github/scripts/publish-gh-pages.sh <staging-dir> <message>
#        Called by the publish job of docs-deploy.yml. GITHUB_REPOSITORY
#        names the repository.
#
# One commit per run, because GitHub Pages cancels the build of a gh-pages
# commit that a newer commit overtakes. The staged tree is laid over the
# branch: coverage/ and sbom/ are replaced whole when staged (a report never
# keeps pages of a previous run); every other staged file overwrites its
# namesake, and nothing outside the staged paths is deleted (pages removed
# from docs/ stay until removed by hand). .nojekyll is always kept: without
# it Jekyll drops _theme/ and the site loses its CSS and JS.
#
# After the push the script waits until GitHub's "pages build and deployment"
# run for that commit has finished. The caller holds the gh-pages-deploy
# concurrency group meanwhile, so the next publish, even of a merge seconds
# later, cannot overtake a running Pages build and cancel it.
#
# The token reaches git through GIT_CONFIG_* environment variables, never a
# command line or the clone URL; gh reads it from GH_TOKEN.
#
# Produces: one commit on gh-pages and its finished Pages build, or the line
# "nothing to publish" when the staged tree matches the branch.
# FAILURE MODE: a missing staging directory or token exits 2; a failed clone
# or a rejected push fails the job, and gh-pages keeps its previous commit. A
# Pages build that fails, is cancelled or has not finished within five minutes
# fails the job, so a site that did not go live never looks published.
# =============================================================================
set -euo pipefail

staging="${1:-}"
message="${2:-}"
[ -d "$staging" ] && [ -n "$message" ] || { echo "::error::usage: publish-gh-pages.sh <staging-dir> <message>" >&2; exit 2; }
[ -n "${GH_TOKEN:-}" ] || { echo "::error::GH_TOKEN is not set" >&2; exit 2; }

export GIT_CONFIG_COUNT=1
export GIT_CONFIG_KEY_0="http.https://github.com/.extraheader"
GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
export GIT_CONFIG_VALUE_0

work="$(mktemp -d)"
git clone --quiet --depth 1 --branch gh-pages "https://github.com/${GITHUB_REPOSITORY}.git" "$work"

for dir in coverage sbom; do
  if [ -d "$staging/$dir" ]; then rm -rf "${work:?}/$dir"; fi
done
cp -a "$staging/." "$work/"
touch "$work/.nojekyll"

cd "$work"
git add --all
if git diff --cached --quiet; then
  echo "[publish-gh-pages] nothing to publish"
  exit 0
fi
git -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit --quiet -m "$message"
git push --quiet origin gh-pages
sha="$(git rev-parse HEAD)"
echo "[publish-gh-pages] pushed ${sha:0:7}: $message"

# GitHub starts the Pages run a few seconds after the push; poll for it, then
# for its result. 60 polls of 5 s bound the wait at five minutes.
for _ in $(seq 60); do
  sleep 5
  run="$(gh api "repos/${GITHUB_REPOSITORY}/actions/runs?event=dynamic&head_sha=${sha}" \
    --jq '.workflow_runs[0] | select(.) | "\(.status) \(.conclusion)"')"
  case "$run" in
    "completed success") echo "[publish-gh-pages] Pages build for ${sha:0:7} succeeded"; exit 0 ;;
    completed*) echo "::error::Pages build for ${sha:0:7} ended: ${run#completed }"; exit 1 ;;
  esac
done
echo "::error::Pages build for ${sha:0:7} did not finish within five minutes"
exit 1
