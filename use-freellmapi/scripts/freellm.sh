#!/usr/bin/env bash
# Minimal FreeLLMAPI client.
#   freellm.sh chat "<prompt>" | chat -     (stdin)   -> answer on stdout, route on stderr
#   freellm.sh models [all]                           -> model ids (ready ones unless 'all')
#   freellm.sh usage                                  -> this month's usage JSON
# Env: FREELLMAPI_URL (default http://localhost:3001), FREELLMAPI_KEY (required),
#      FREELLM_MODEL (default auto), FREELLM_SYSTEM (optional system prompt)
set -euo pipefail
URL="${FREELLMAPI_URL:-http://localhost:3001}"; URL="${URL%/}"; URL="${URL%/v1}"
: "${FREELLMAPI_KEY:?set FREELLMAPI_KEY to your unified freellmapi- key}"
command -v jq >/dev/null || { echo "jq is required" >&2; exit 1; }
AUTH=(-H "Authorization: Bearer ${FREELLMAPI_KEY}")

case "${1:-}" in
  chat)
    prompt="${2:-}"; [[ "$prompt" == "-" || -z "$prompt" ]] && prompt="$(cat)"
    body=$(jq -n --arg m "${FREELLM_MODEL:-auto}" --arg p "$prompt" --arg s "${FREELLM_SYSTEM:-}" \
      '{model:$m, messages:((if $s=="" then [] else [{role:"system",content:$s}] end)+[{role:"user",content:$p}])}')
    hdr=$(mktemp); trap 'rm -f "$hdr"' EXIT
    resp=$(curl -sS -D "$hdr" "${AUTH[@]}" -H "Content-Type: application/json" \
      "$URL/v1/chat/completions" -d "$body")
    route=$(grep -i '^x-routed-via:' "$hdr" | cut -d' ' -f2- | tr -d '\r' || true)
    if jq -e '.choices[0].message.content' >/dev/null 2>&1 <<<"$resp"; then
      jq -r '.choices[0].message.content' <<<"$resp"
      [[ -n "$route" ]] && echo "[routed via $route]" >&2
    else
      echo "FreeLLMAPI error: $resp" >&2; exit 1
    fi ;;
  models)
    q="?available=true"; [[ "${2:-}" == "all" ]] && q=""
    curl -sS --fail-with-body "${AUTH[@]}" "$URL/v1/models$q" | jq -r '.data[].id' ;;
  usage)
    curl -sS --fail-with-body "${AUTH[@]}" "$URL/v1/usage" | jq . ;;
  *) sed -n '2,7p' "$0"; exit 2 ;;
esac
