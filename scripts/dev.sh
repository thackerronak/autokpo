#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$ROOT/.dev-server.pid"
cd "$ROOT"

cleanup() {
  trap - INT TERM
  if [[ -n "${TURBO_PID:-}" ]] && kill -0 "$TURBO_PID" 2>/dev/null; then
    kill -INT "$TURBO_PID" 2>/dev/null || true
    wait "$TURBO_PID" 2>/dev/null || true
  fi
  rm -f "$PID_FILE"
}

trap cleanup INT TERM EXIT

turbo run dev &
TURBO_PID=$!
echo "$TURBO_PID" > "$PID_FILE"
wait "$TURBO_PID"
