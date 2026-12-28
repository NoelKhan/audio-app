#!/usr/bin/env bash
# audio-app checks. Usage: ci/run.sh   Runs the server's and the web app's checks side by side.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

check() { # folder, then npm scripts in order
  local dir=$1 step
  shift
  cd "$dir" || return 1
  [ -d node_modules ] || npm ci --no-fund --no-audit || return 1
  for step in "$@"; do
    echo "== $dir: $step"
    npm run -s "$step" || { echo "FAILED: $dir $step"; return 1; }
  done
}

check backend typecheck test build &
server=$!
check web typecheck lint test build &
web=$!
failed=0
wait "$server" || failed=1
wait "$web" || failed=1
[ "$failed" = 0 ] && echo "audio-app: all checks passed"
exit "$failed"
