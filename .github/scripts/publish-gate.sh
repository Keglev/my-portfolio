#!/usr/bin/env bash
# =============================================================================
# publish-gate.sh - decides whether a merge needs a site deploy or a report
# publish
# Usage: git diff --name-only HEAD^ HEAD | bash .github/scripts/publish-gate.sh site|reports
#        Reads the changed paths of the merge on stdin. The gate job of
#        frontend-deploy.yml asks for `site`, the gate job of docs-deploy.yml
#        for `reports` (coverage report and SBOM).
#
# frontend-ci.yml runs on every change outside docs/, so a merge that touched
# only tests, CI files or docs still gets a full CI run. Deploying or
# republishing after it would ship nothing new. Each target skips only when
# every changed path is on its list below; any other path publishes,
# including paths added later: a new file defaults to a publish, never to a
# silent skip.
#   both     skip CI files (.github/, the deploy workflows included: a change
#            to the deploy itself is proven with a manual run), docs, lint
#            and editor config.
#   site     also skips tests and their mocks and the scripts/ tools; none
#            of them reaches the bundle.
#   reports  also skips static assets and site-only config; neither the
#            coverage (vite.config.mjs measures src/, scripts/ and config/)
#            nor the runtime dependencies can change with them.
# The merge is a squash commit (the ruleset allows nothing else on main), so
# HEAD^..HEAD is the whole pull request.
#
# A manual run (GITHUB_EVENT_NAME=workflow_dispatch) always publishes.
#
# Produces: run=true|false in $GITHUB_OUTPUT (stdout when unset) and one line
# naming the path that decided it.
# FAILURE MODE: an unknown target exits 2. An empty list publishes: nothing
# proves the merge irrelevant.
# =============================================================================
set -euo pipefail

out="${GITHUB_OUTPUT:-/dev/stdout}"
target="${1:-}"
case "$target" in
  site|reports) ;;
  *) echo "::error::target must be site or reports, got '$target'" >&2; exit 2 ;;
esac

changed="$(cat)"
run=false
reason="every changed path is on the $target skip list"
if [ "${GITHUB_EVENT_NAME:-}" = "workflow_dispatch" ]; then
  run=true
  reason="manual run"
  changed=""
elif [ -z "$changed" ]; then
  run=true
  reason="no changed paths were reported"
fi

# Exit 0 when the path is on the skip list of the target.
skippable() {
  case "$target:$1" in
    *:.github/*|*:docs/*|*:README.md|*:LICENSE) ;;
    *:.gitignore|*:.env.example|*:eslint.config.mjs|*:jsconfig.json) ;;
    site:src/__tests__/*|site:__mocks__/*|site:config/vitest/*|site:scripts/*) ;;
    reports:public/*|reports:index.html|reports:vercel.json) ;;
    *) return 1 ;;
  esac
}

# A here-string, not a pipe: the loop must set variables in this shell.
while IFS= read -r path; do
  [ -n "$path" ] || continue
  if ! skippable "$path"; then
    run=true
    reason="$path"
    break
  fi
done <<< "$changed"

echo "run=$run" >> "$out"
echo "[publish-gate] $target: run=$run ($reason)"
