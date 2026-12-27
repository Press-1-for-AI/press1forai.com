#!/usr/bin/env bash
# Emails webmaster@ when a check fails after merge (push to main, the weekly or
# daily watch, or a manual run). IT alerts go to webmaster@, never the owner's inbox.
# Sends through Resend's API (the same sender the NAS alerts use).
# Needs: secret ALERT_RESEND_KEY (a send-only Resend key).
# Optional repo variables: ALERT_TO (default webmaster@halcyon.dental),
#   ALERT_FROM (default alerts@denturehope.com; must be a domain verified in Resend).
# Exit 1 if the key is missing or the send fails, so the run stays red and the
# failure is never silent.
set -u
to="${ALERT_TO:-webmaster@halcyon.dental}"
from="${ALERT_FROM:-alerts@denturehope.com}"
api="${ALERT_API_URL:-https://api.resend.com/emails}"
run="${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY:-unknown}/actions/runs/${GITHUB_RUN_ID:-0}"
what="${ALERT_WHAT:-A check failed}"
if [ -z "${ALERT_RESEND_KEY:-}" ]; then
  echo "::error::Alert email is not set up: add the ALERT_RESEND_KEY secret. Nobody was emailed about this failure."
  exit 1
fi
subject="[${GITHUB_REPOSITORY:-repo}] ${what} (${GITHUB_EVENT_NAME:-run}, $(date -u +%F))"
text="${what} in ${GITHUB_REPOSITORY:-repo} on ${GITHUB_REF_NAME:-?} (event: ${GITHUB_EVENT_NAME:-?}, commit ${GITHUB_SHA:0:7}).
What is live may have the problem this check guards against.
Run log: ${run}
Fix it in a pull request. This email is automatic."
body=$(python3 -c 'import json,sys; print(json.dumps({"from":sys.argv[1],"to":[sys.argv[2]],"subject":sys.argv[3],"text":sys.argv[4]}))' "$from" "$to" "$subject" "$text")
resp=$(mktemp); code=$(curl -sS -o "$resp" -w '%{http_code}' -m 30 -X POST "$api" \
  -H "Authorization: Bearer ${ALERT_RESEND_KEY}" -H 'Content-Type: application/json' --data "$body") || code=000
if [ "${code:0:1}" = "2" ]; then echo "Alert emailed to ${to} (HTTP ${code})."; exit 0; fi
echo "::error::Alert email failed (HTTP ${code}): $(head -c 300 "$resp" 2>/dev/null)"
exit 1
