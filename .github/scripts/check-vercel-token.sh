#!/usr/bin/env bash
# =============================================================================
# check-vercel-token.sh - diagnoses the Vercel deploy credentials without
# printing them
# Usage: bash .github/scripts/check-vercel-token.sh, with VERCEL_TOKEN,
#        VERCEL_ORG_ID and VERCEL_PROJECT_ID in the environment (the
#        vercel-token-check job of frontend-ci.yml).
#
# Prints, for each credential, its length, whether it carries the expected
# prefix, whether it contains whitespace or a line break, and a short SHA-256
# fingerprint (one-way: it identifies a value without revealing it). Then asks
# the Vercel API three separate questions, so a failure names its cause:
#   1. /v2/user      - is it a personal token? A team-scoped token has no user
#                      identity and answers 404 not_found, which is fine.
#   2. /v2/teams     - which teams can it see? Team-scoped tokens may not list
#                      teams (403); informational only.
#   3. /v9/projects  - can it reach the project in that scope? This decides.
# Each answer is reported as HTTP status plus Vercel's error code and message;
# response bodies are never printed.
#
# Produces: a diagnostic report on stdout.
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
  echo "$name: length ${#value}, starts with '$prefix': $pre, whitespace or line break: $ws, fingerprint $fp"
}

# Sets $code and prints one line; the body stays in $body for jq lookups.
call() {
  local label="$1" url="$2" err msg
  code="$(curl -s -o "$body" -w '%{http_code}' -H "Authorization: Bearer $token" "$url")"
  err="$(jq -r '.error.code // empty' "$body" 2>/dev/null)"
  msg="$(jq -r '.error.message // empty' "$body" 2>/dev/null)"
  echo "$label: HTTP $code${err:+, error code '$err'}${msg:+, message '$msg'}"
}

echo "== Credentials (values are never printed)"
describe "VERCEL_TOKEN" "$token" "vcp"
describe "VERCEL_ORG_ID" "$org" "team_"
describe "VERCEL_PROJECT_ID" "$project" "prj_"
if [ -z "$token" ] || [ -z "$org" ] || [ -z "$project" ]; then
  echo "::error::At least one Vercel secret is empty or not available to this run."
  exit 1
fi

echo "== 1. Token alone"
call "GET /v2/user" "$api/v2/user"
case "$code" in
  200) echo "Personal token, accepted for account '$(jq -r '.user.username // "?"' "$body")'." ;;
  404) echo "No user identity: a team-scoped token. Deploys only need step 3." ;;
  *) echo "::error::Vercel rejects the token itself (no team or project involved)." ;;
esac

echo "== 2. Teams visible to the token"
call "GET /v2/teams" "$api/v2/teams?limit=100"
if [ "$code" = "200" ]; then
  echo "Teams: $(jq -r '[.teams[].slug] | join(", ")' "$body")"
  if jq -e --arg id "$org" 'any(.teams[]; .id == $id)' "$body" >/dev/null; then
    echo "VERCEL_ORG_ID is one of these teams."
  else
    echo "::warning::VERCEL_ORG_ID is not among the teams this token can see."
  fi
else
  echo "The team list is not available to this token; step 3 decides."
fi

echo "== 3. Project in the configured scope"
scope=""
case "$org" in team_*) scope="?teamId=$org" ;; esac
call "GET /v9/projects/<VERCEL_PROJECT_ID>" "$api/v9/projects/$project$scope"
if [ "$code" = "200" ]; then
  echo "Project reachable: '$(jq -r '.name // "?"' "$body")'."
  exit 0
fi
echo "::error::The project is not reachable with these credentials (see the three answers above)."
exit 1
