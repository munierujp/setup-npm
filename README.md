**English** | [日本語](README.ja.md)

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

Select an exact npm version for the rest of a GitHub Actions job. The action installs npm in the runner's temporary directory and adds it to PATH. It leaves the bundled npm intact.

## Usage

> These examples target the upcoming `@v2` release. In `@v1`, the default source is `packageManager`.

See [action.yml](action.yml) for the input and output definitions. All inputs are optional.

```yaml
- uses: munierujp/setup-npm@v2
  with:
    # Exact npm version. Leave empty to read package.json.
    # An explicit version takes precedence over both inputs below.
    npm-version: ''

    # Choose devEngines.packageManager, packageManager or engines.npm.
    npm-version-source: devEngines.packageManager

    # Path relative to the workspace root.
    # Defaults to package.json at the workspace root.
    package-json-file: package.json
```

### Basic usage

Run this action after [actions/checkout](https://github.com/actions/checkout) and [actions/setup-node](https://github.com/actions/setup-node), before `npm ci`.

With no inputs, the action reads the npm version from `devEngines.packageManager.version` in `package.json` at the workspace root. Supply a single object with `name` set to `npm`. [npm documentation — `devEngines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#devengines)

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

Disable [automatic caching in actions/setup-node](https://github.com/actions/setup-node#caching-global-packages-data) so a version mismatch in the bundled npm does not block setup.

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
      package-manager-cache: false
  - uses: munierujp/setup-npm@v2
  - run: npm ci
```

### Supported version syntax

Only exact stable versions in `X.Y.Z` format are accepted. Ranges, tags, prereleases and integrity suffixes are unsupported.

### Output

The `npm-version` output contains the verified version without the `npm@` prefix, for example `11.17.0`. Set `id: npm` on the action step to access it as `${{ steps.npm.outputs.npm-version }}` in later steps.

## Choose the npm version

Use `npm-version-source` to choose which field to read from `package.json`.

| `npm-version-source` | Field in `package.json` |
| --- | --- |
| `devEngines.packageManager` (default) | `devEngines.packageManager.version` |
| `packageManager` | `packageManager` |
| `engines.npm` | `engines.npm` |

If the selected field is missing or invalid, the action fails without checking other fields. An explicit `npm-version` always takes precedence and skips reading the file.

### `npm-version`

Pin npm for a job. This input skips reading the manifest even when `package-json-file` is also set. It does not change the requirements npm enforces on later commands.

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version: '11.17.0'
```

### `packageManager`

Use this field to share a pin with Corepack. Include the `npm@` prefix. A different package manager causes an error. [Corepack documentation — `packageManager`](https://github.com/nodejs/corepack#when-authoring-packages)

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version-source: packageManager
```

```json
{
  "packageManager": "npm@11.17.0"
}
```

### `engines.npm`

This field declares npm compatibility for package consumers. To keep a range such as `>=11.10.0` here, pin npm using another field or the `npm-version` input. [npm documentation — `engines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#engines)

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version-source: engines.npm
```

```json
{
  "engines": {
    "npm": "11.17.0"
  }
}
```

## Choose a package.json in a monorepo

By default the action reads `package.json` at the workspace root. Use `package-json-file` to read the selected field from another file. This does not change the working directory of later steps.

```yaml
- uses: munierujp/setup-npm@v2
  with:
    package-json-file: apps/web/package.json
```

## Requirements

Use a runner with Bash, Node.js and npm on PATH. The selected npm release must support the active Node.js version. The runner needs registry access to download npm. The action verifies the version before returning. Run dependency installation separately.

## Versioning

The inputs and output follow semantic versioning. Use `@v2` for compatible updates or pin a release commit for reproducible workflows. Breaking changes require a new major version.

## License

[MIT](LICENSE)

## Contributions

See the [contributing guide](CONTRIBUTING.md) for development setup, testing and pull requests.
