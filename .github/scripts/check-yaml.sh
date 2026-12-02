#!/usr/bin/env bash
# =============================================================================
# check-yaml.sh - YAML hygiene for every tracked .yml and .yaml file
# Usage: bash .github/scripts/check-yaml.sh, from the repository root, with the
#        js-yaml CLI on PATH (yaml-lint.yml installs a pinned version).
#
# Every file must parse (js-yaml rejects duplicate keys), end with a newline
# and carry no trailing whitespace. No style linter and no Python dependency:
# the rules a reviewer cannot see in a diff are the ones worth a gate.
#
# Produces: one line per finding (PARSE, SPACE, NEWLINE) and a summary line.
# FAILURE MODE: exits 1 when any file has a finding, which fails the YAML lint
# job and the caller's required check.
# =============================================================================
set -uo pipefail

failed=0
files="$(git ls-files '*.yml' '*.yaml')"
count="$(wc -l <<< "$files")"
echo "Checking $count YAML file(s)."

for f in $files; do
  if ! out="$(js-yaml "$f" 2>&1 >/dev/null)"; then
    echo "PARSE   $f"
    echo "        ${out%%$'\n'*}"
    failed=1
  fi
  if spaces="$(git grep -nI ' $' -- "$f")"; then
    while IFS= read -r line; do echo "SPACE   $line"; done <<< "$spaces"
    failed=1
  fi
  if [ -n "$(tail -c 1 "$f")" ]; then
    echo "NEWLINE $f has no terminating newline"
    failed=1
  fi
done

if [ "$failed" -ne 0 ]; then
  echo "YAML check failed."
  exit 1
fi
echo "All $count file(s) parse, end with a newline, and carry no trailing whitespace."
