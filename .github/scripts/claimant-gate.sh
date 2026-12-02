#!/usr/bin/env bash
# =============================================================================
# claimant-gate.sh - decides whether a pull request belongs to one CI claimant
# Usage: bash .github/scripts/claimant-gate.sh frontend|docs, as the step of
#        claimant-gate.yml, which frontend-ci.yml and docs-pr-check.yml call as
#        their first job.
#
# Each claimant reports one required check (build-and-test-frontend,
# build-and-test-docs). A required check must report on every pull request: a
# workflow left out by a path filter never reports and blocks the merge, while
# a job skipped by `if:` reports success. So both workflows run on every pull
# request, and this script does the path filtering instead (ADR-011).
#
# Families: docs is docs/, scripts/docs/ and the docs workflows; frontend is
# everything that is not under docs/. scripts/docs/ belongs to both on purpose:
# the docs build runs it, and its unit tests run in the frontend suite.
# The push filter of frontend-ci.yml repeats the frontend list: change both.
#
# Produces: run=true|false on $GITHUB_OUTPUT (stdout when unset) and, for a
# skip, one line in the job summary. A push or a manual run is always true.
# FAILURE MODE: an unknown claimant, or a checkout without the parent commit
# (fetch-depth below 2), exits non-zero; the job and the required check fail
# rather than guess.
# =============================================================================
set -euo pipefail

out="${GITHUB_OUTPUT:-/dev/stdout}"
claimant="${1:-}"

docs='^(docs/|scripts/docs/|\.github/workflows/docs-[a-z-]+\.yml$)'
not_frontend='^docs/'

case "$claimant" in
  frontend|docs) ;;
  *) echo "::error::claimant must be frontend or docs, got '$claimant'" >&2; exit 2 ;;
esac

if [ "${GITHUB_EVENT_NAME:-}" != "pull_request" ]; then
  echo "run=true" >> "$out"
  exit 0
fi

# HEAD is the pull request's merge commit, so HEAD^..HEAD is its own diff.
changed=$(git diff --name-only HEAD^ HEAD)

case "$claimant" in
  docs) mine=$(grep -E "$docs" <<< "$changed" || true) ;;
  frontend) mine=$(grep -vE "$not_frontend" <<< "$changed" || true) ;;
esac

if [ -n "$mine" ]; then
  echo "run=true" >> "$out"
else
  echo "run=false" >> "$out"
  echo "No $claimant path in this pull request; its jobs are skipped and its check passes." >> "${GITHUB_STEP_SUMMARY:-/dev/stdout}"
fi
