#!/usr/bin/env bash
# =============================================================================
# architecture-gate.sh - decides which docs-deploy.yml run publishes the
# architecture site for a merge
# Usage: git diff --name-only HEAD^ HEAD | bash .github/scripts/architecture-gate.sh
#        Reads the changed paths of the merge on stdin; the event comes from
#        GITHUB_EVENT_NAME (push, workflow_run or workflow_dispatch).
#
# GitHub Pages builds gh-pages once per commit and cancels a build that a
# newer commit overtakes, so each merge must reach gh-pages as one commit.
# A merge that touches docs/ and anything else starts two docs-deploy runs:
# push (docs paths) and workflow_run (after frontend-ci.yml, which runs on
# every change outside docs/). Only the workflow_run run publishes then,
# together with the coverage report and the SBOM. The push run publishes only
# when every path is under docs/, because frontend-ci.yml, and with it the
# workflow_run run, does not start for such a merge.
#   push          true when every changed path is under docs/
#   workflow_run  true when a path is under docs/ or scripts/docs/
#   manual run    always true
#
# Produces: run=true|false in $GITHUB_OUTPUT (stdout when unset) and one line
# naming the reason.
# FAILURE MODE: an unknown event exits 2. An empty list on push publishes:
# nothing proves the merge irrelevant.
# =============================================================================
set -euo pipefail

out="${GITHUB_OUTPUT:-/dev/stdout}"
event="${GITHUB_EVENT_NAME:-}"
changed="$(cat)"

case "$event" in
  workflow_dispatch)
    run=true; reason="manual run" ;;
  push)
    outside="$(grep -v '^docs/' <<< "$changed" || true)"
    if [ -z "$outside" ]; then
      run=true; reason="every changed path is under docs/"
    else
      run=false; reason="$(head -n 1 <<< "$outside") is outside docs/, so the workflow_run run publishes"
    fi ;;
  workflow_run)
    docs="$(grep -E '^(docs|scripts/docs)/' <<< "$changed" || true)"
    if [ -n "$docs" ]; then
      run=true; reason="$(head -n 1 <<< "$docs")"
    else
      run=false; reason="no path under docs/ or scripts/docs/"
    fi ;;
  *)
    echo "::error::unsupported event '$event'" >&2; exit 2 ;;
esac

echo "run=$run" >> "$out"
echo "[architecture-gate] $event: run=$run ($reason)"
