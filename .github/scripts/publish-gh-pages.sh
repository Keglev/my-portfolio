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
# The token reaches git through GIT_CONFIG_* environment variables, never a
# command line or the clone URL.
#
# Produces: one commit on gh-pages, or the line "nothing to publish" when the
# staged tree matches the branch.
# FAILURE MODE: a missing staging directory or token exits 2; a failed clone
# or a rejected push fails the job, and gh-pages keeps its previous commit.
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
echo "[publish-gh-pages] published $(git rev-parse --short HEAD): $message"
