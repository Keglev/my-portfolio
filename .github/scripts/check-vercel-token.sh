#!/usr/bin/env bash
# =============================================================================
# check-vercel-token.sh - proves the Vercel deploy credentials reach the
# project, without printing them
# Usage: bash .github/scripts/check-vercel-token.sh, with VERCEL_TOKEN,
#        VERCEL_ORG_ID and VERCEL_PROJECT_ID in the environment (the
#        vercel-token-check job of frontend-ci.yml).
#
# One request decides: /v9/projects in the team scope. On success the script
# prints one line. On failure it prints a diagnosis that names the cause
# without revealing a value: per credential its length, expected prefix,
# whitespace and a short SHA-256 fingerprint (one-way), then whether Vercel
# accepts the token at all (/v2/user: 200 personal token, 404 team-scoped
# token, anything else rejected). Response bodies are never printed; only
# Vercel's error code and message.
#
# Produces: one line on stdout, or the diagnosis and an ::error:: annotation.
# FAILURE MODE: exits 1 unless the project request answers 200, which fails
# the job and build-and-test-frontend.
# =============================================================================
set -uo pipefail

api="https://api.vercel.com"
token="${VERCEL_TOKEN:-}"
org="${VERCEL_ORG_ID:-}"
project="${VERCEL_PROJECT_ID:-}"
body="$(mktemp)"
trap 'rm -f "$body"' EXIT

describe() {
  local name="$1" value="$2" prefix="$3" ws="no" pre="no" fp
  [[ "$value" =~ [[:space:]] ]] && ws="yes"
  [[ "$value" == "$prefix"* ]] && pre="yes"
  fp="$(printf '%s' "$value" | sha256sum | cut -c1-12)"
  echo "$name: length ${#value}, starts with '$prefix': $pre, whitespace: $ws, fingerprint $fp"
}

# Sets $code; the body stays in $body for jq lookups.
call() {
  code="$(curl -s -o "$body" -w '%{http_code}' -H "Authorization: Bearer $token" "$1")"
}

# Vercel's error code and message from the last answer, never the body itself.
answer() {
  local err msg
  err="$(jq -r '.error.code // empty' "$body" 2>/dev/null)"
  msg="$(jq -r '.error.message // empty' "$body" 2>/dev/null)"
  echo "$1: HTTP $code${err:+, error code \"$err\"}${msg:+, message \"$msg\"}"
}

diagnose() {
  describe "VERCEL_TOKEN" "$token" "vcp"
  describe "VERCEL_ORG_ID" "$org" "team_"
  describe "VERCEL_PROJECT_ID" "$project" "prj_"
  [ -n "$token" ] || return 0
  call "$api/v2/user"
  answer "GET /v2/user (200 personal, 404 team-scoped, else rejected)"
}

if [ -n "$token" ] && [ -n "$org" ] && [ -n "$project" ]; then
  scope=""
  case "$org" in team_*) scope="?teamId=$org" ;; esac
  call "$api/v9/projects/$project$scope"
  if [ "$code" = "200" ]; then
    echo "Vercel credentials reach project '$(jq -r '.name // "?"' "$body")'."
    exit 0
  fi
  answer "GET /v9/projects/<VERCEL_PROJECT_ID>"
fi

diagnose
echo "::error::The Vercel credentials do not reach the project (diagnosis above, values not printed)."
exit 1
