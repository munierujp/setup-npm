**English** | [日本語](README.ja.md)

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

Select an exact npm version for the rest of a GitHub Actions job. The action installs npm in the runner's temporary directory and adds it to PATH. It leaves the bundled npm intact and works without Corepack.

## Usage

See [action.yml](action.yml) for the input and output definitions. All inputs are optional.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    # Exact npm version. Leave empty to read package.json.
    # An explicit version takes precedence over both inputs below.
    npm-version: ''

    # Choose auto, packageManager, devEngines.packageManager or engines.npm.
    npm-version-source: auto

    # Path relative to the workspace root.
    package-json-file: package.json
```

### Basic usage

Run this action after [actions/checkout](https://github.com/actions/checkout) and [actions/setup-node](https://github.com/actions/setup-node), before `npm ci`.

With no inputs, the action reads the npm version from `package.json` using the [default order of precedence](#version-precedence-in-auto-mode).

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
  - uses: munierujp/setup-npm@v1
  - run: npm ci
```

### Supported version syntax

Only exact stable versions in `X.Y.Z` format are accepted. Ranges, tags, prereleases and integrity suffixes are unsupported.

### Output

The `npm-version` output contains the verified version without the `npm@` prefix, for example `11.17.0`. Set `id: npm` on the action step to access it as `${{ steps.npm.outputs.npm-version }}` in later steps.

## Version precedence in auto mode

The action checks these four sources in order and uses the first version it finds. If the selected value is invalid, the action fails without trying the next source.

| Priority | Source | Example |
| --- | --- | --- |
| 1 | `npm-version` input | `11.17.0` |
| 2 | `packageManager` | `npm@11.17.0` |
| 3 | `devEngines.packageManager.version` | `11.17.0` |
| 4 | `engines.npm` | `11.17.0` |

For example, if `packageManager` is `npm@11.17.0`, `devEngines.packageManager.version` is `>=11.10.0`, and `engines.npm` is `>=10`, the action selects `11.17.0`. With only `engines.npm: ">=10"`, it fails. If no version is specified, it also fails.

### 1. `npm-version`

Pin npm for a job. This input skips reading the manifest even when `package-json-file` is also set. It does not change the requirements npm enforces on later commands.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version: '11.17.0'
```

### 2. `packageManager`

Use this field to share a pin with Corepack. Include the `npm@` prefix. A different package manager causes an error. [Corepack documentation — `packageManager`](https://github.com/nodejs/corepack#when-authoring-packages)

```json
{
  "packageManager": "npm@11.17.0"
}
```

### 3. `devEngines.packageManager.version`

Use this field in `package.json` to specify the npm version for development. Supply a single object with `name` set to `npm`. In `auto` mode, the action checks the next source if the object omits `version`. [npm documentation — `devEngines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#devengines)

```json
{
  "devEngines": {
    "packageManager": {
      "name": "npm",
      "version": "11.17.0"
    }
  }
}
```

If the bundled npm fails the `devEngines.packageManager` check during [cache lookup](https://github.com/actions/setup-node#caching-global-packages-data), add `package-manager-cache: false` to the `with` block of `actions/setup-node`.

### 4. `engines.npm`

If your package already declares a single supported npm version, the action can use it as a fallback. This field also declares compatibility for package consumers. To keep a range here, pin npm using a higher priority source. [npm documentation — `engines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#engines)

```json
{
  "engines": {
    "npm": "11.17.0"
  }
}
```

## Advanced usage

### Choose a version source

Use `npm-version-source` to choose which field to read from `package.json`.

| Value | Behavior |
| --- | --- |
| `auto` (default) | Follow the [default order of precedence](#version-precedence-in-auto-mode). |
| `packageManager` | Read the version from `npm@X.Y.Z` in `packageManager`. |
| `devEngines.packageManager` | Read `version` from the object with `name` set to `npm`. |
| `engines.npm` | Read the version from `engines.npm`. |

For example, select the development version even when the project also sets `packageManager`.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version-source: devEngines.packageManager
```

If the selected field is missing or invalid, the action fails without checking other fields. An explicit `npm-version` always takes precedence and skips reading the file.

### Choose a package.json in a monorepo

By default the action reads `package.json` at the workspace root. Use `package-json-file` to read the same fields from another file. This does not change the working directory of later steps.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    package-json-file: apps/web/package.json
```

## Requirements

Use a runner with Bash, Node.js and npm on PATH. The selected npm release must support the active Node.js version. The runner needs registry access to download npm. The action verifies the version before returning. Run dependency installation separately.

## Versioning

The inputs and output follow semantic versioning. Use `@v1` for compatible updates or pin a release commit for reproducible workflows. Breaking changes require a new major version.

## License

[MIT](LICENSE)

## Contributions

See the [contributing guide](CONTRIBUTING.md) for development setup, testing and pull requests.
