#!/usr/bin/env bash
set -euo pipefail

version=$(node "$GITHUB_ACTION_PATH/version.mjs")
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

# Keep the default version and project override local to npm and npx.
export COREPACK_HOME="$prefix/cache"
export COREPACK_DEFAULT_TO_LATEST=0
"$bin/corepack" install -g "npm@$version"
project_spec=1
if [[ -n "$NPM_VERSION_INPUT" ]]; then
  project_spec=0
fi

mkdir commands
# Quote the runner path when embedding it in a shell script.
printf -v shell_prefix '%q' "$prefix"
for command in npm npx; do
  cat > "commands/$command" <<EOF_SH
#!/usr/bin/env bash
export COREPACK_HOME=$shell_prefix/cache
export COREPACK_ENABLE_PROJECT_SPEC=$project_spec
export COREPACK_ENV_FILE=0
export COREPACK_DEFAULT_TO_LATEST=0
exec $shell_prefix/shims/$command "\$@"
EOF_SH
  chmod +x "commands/$command"
  if [[ "$RUNNER_OS" == Windows ]]; then
    cat > "commands/$command.cmd" <<EOF_CMD
@echo off
setlocal
set "COREPACK_HOME=%~dp0..\cache"
set "COREPACK_ENABLE_PROJECT_SPEC=$project_spec"
set "COREPACK_ENV_FILE=0"
set "COREPACK_DEFAULT_TO_LATEST=0"
"%~dp0..\shims\\$command.cmd" %*
EOF_CMD
  fi
done
echo "$prefix/commands" >> "$GITHUB_PATH"
