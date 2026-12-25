#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
BUILD_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="/home/runner/work/_temp/omgithub-web/deployment-output.json"

run() {
  /usr/bin/time -p "$@"
}

[[ "$PORT" =~ ^[0-9]+$ ]] || { printf 'PORT must be numeric, got %s\n' "$PORT" >&2; exit 1; }
run mkdir -p "$BUILD_DIR" "$(dirname "$DEPLOYMENT_FILE")"

if [[ -f "$PROJECT_DIR/package.json" ]]; then
  if [[ -f "$PROJECT_DIR/package-lock.json" ]]; then
    run npm ci
  else
    run npm install
  fi
  if run node -e "process.exit(require('./package.json').scripts?.build ? 0 : 1)"; then
    run npm run build
  else
    run rm -rf "$BUILD_DIR"
    run mkdir -p "$BUILD_DIR"
    run cp "$PROJECT_DIR/index.html" "$BUILD_DIR/index.html"
  fi
else
  run rm -rf "$BUILD_DIR"
  run mkdir -p "$BUILD_DIR"
  run cp "$PROJECT_DIR/index.html" "$BUILD_DIR/index.html"
fi

run node - "$PROJECT_DIR" "$BUILD_DIR" "$DEPLOYMENT_FILE" <<'NODE'
const fs = require('node:fs')
const path = require('node:path')
const [project, directory, output] = process.argv.slice(2).map(value => path.resolve(value))
if (!directory.startsWith(project + path.sep)) throw new Error('Built directory must be inside the project directory')
fs.writeFileSync(output, JSON.stringify({ project, directory }, null, 2) + '\n')
NODE

printf 'Serving %s on port %s\n' "$BUILD_DIR" "$PORT"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"
