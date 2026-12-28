#!/usr/bin/env bash
set -euo pipefail

manager=$(node "$GITHUB_ACTION_PATH/version.mjs")
prefix=$(node -p "require('node:fs').mkdtempSync(require('node:path').join(process.env.RUNNER_TEMP, 'setup-npm-'))")
bin="$prefix/bin"
if [[ "$RUNNER_OS" == Windows ]]; then
  prefix=${prefix//\\//}
  bin="$prefix"
fi

# Bootstrap outside the checkout, without replacing the runner's package managers.
cd "$prefix"
npm install --global --prefix "$prefix" --ignore-scripts --engine-strict --no-audit --no-fund "corepack@$COREPACK_VERSION"
mkdir shims
"$bin/corepack" enable npm --install-directory "$prefix/shims"

# Cache the exact validated release even when devEngines specifies a range.
COREPACK_DEFAULT_TO_LATEST=0 "$bin/corepack" install -g --cache-only "$manager"
echo "$prefix/shims" >> "$GITHUB_PATH"
