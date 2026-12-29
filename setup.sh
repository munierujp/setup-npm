#!/usr/bin/env bash
set -euo pipefail

manager=$(node "$GITHUB_ACTION_PATH/version.mjs")

# Install Corepack outside the checkout and expose only npm and npx.
cd "$RUNNER_TEMP"
cd "$(mktemp -d ./setup-npm.XXXXXXXX)"
npm install --prefix . --no-save --ignore-scripts --engine-strict \
  --no-audit --no-fund "corepack@$COREPACK_VERSION"

corepack=./node_modules/.bin/corepack
mkdir shims
"$corepack" enable npm --install-directory shims

# Cache the exact validated release even when devEngines specifies a range.
COREPACK_DEFAULT_TO_LATEST=0 "$corepack" install -g --cache-only "$manager"
node -p "require('node:path').resolve('shims')" >> "$GITHUB_PATH"
