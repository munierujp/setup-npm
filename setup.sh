#!/usr/bin/env bash
# Fail the action on command errors or unset variables before updating PATH.
set -eu

# Validate packageManager while the working directory is still the checkout.
manager=$(node "$GITHUB_ACTION_PATH/version.mjs")

# Isolate each invocation from the project's .npmrc, devEngines and dependencies.
cd "$RUNNER_TEMP"
cd "$(mktemp -d ./setup-npm.XXXXXXXX)"

# Install the pinned Corepack locally so its executable has the same path on every OS.
# Skip lifecycle scripts and reject unsupported Node.js versions during setup.
npm install \
  --prefix . \
  --no-save \
  --ignore-scripts \
  --engine-strict \
  --no-audit \
  --no-fund \
  "corepack@$COREPACK_VERSION"
corepack=./node_modules/.bin/corepack

# Keep npm and npx separate so adding them to PATH won't shadow Yarn or pnpm.
mkdir shims
"$corepack" enable npm --install-directory shims

# Cache the exact npm release for offline use without changing Corepack's defaults.
COREPACK_DEFAULT_TO_LATEST=0 "$corepack" install -g --cache-only "$manager"

# Use a native path even under Git Bash so later steps and nested npm scripts
# find the shims before the npm bundled with Node.js.
node -p "require('node:path').resolve('shims')" >> "$GITHUB_PATH"
