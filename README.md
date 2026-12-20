**English** | [日本語](README.ja.md)

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)
[![Codecov](https://codecov.io/gh/munierujp/setup-npm/branch/main/graph/badge.svg)](https://app.codecov.io/gh/munierujp/setup-npm/branch/main)

# setup-npm

Set up a specific version of npm in GitHub Actions. Specify the version in `package.json` or with the `npm-version` input.

## Usage

See [action.yml](action.yml) for the input and output definitions. All inputs are optional.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    # An exact npm version skips reading package.json.
    # If omitted, the action reads packageManager from package.json.
    npm-version: ''

    # Path relative to the workspace root, such as apps/web/package.json.
    # Defaults to package.json at the workspace root.
    package-json-file: package.json
```

### Basic usage

Run this action after [actions/checkout](https://github.com/actions/checkout) and [actions/setup-node](https://github.com/actions/setup-node), before `npm ci`.

With no inputs, the action reads [`packageManager`](https://github.com/nodejs/corepack#when-authoring-packages) from `package.json` at the workspace root.

```json
{
  "packageManager": "npm@11.17.0"
}
```

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
  - uses: munierujp/setup-npm@v1
  - run: npm ci
```

### Specify the version in the workflow

The `npm-version` input skips reading the file even if you also set `package-json-file`.

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version: '11.17.0'
```

### Supported version syntax

Use an exact stable version in `X.Y.Z` format to get the same version on every run. Include the `npm@` prefix in `packageManager` and omit it in `npm-version`. Ranges, tags, prereleases and integrity suffixes are unsupported.

### Output

The `npm-version` output contains the verified version, for example `11.17.0`. Set `id: npm` on the action step to access it as `${{ steps.npm.outputs.npm-version }}` in later steps.

## Requirements

CI tests this action on Node.js 22, 24 and 26. The action ships with compiled JavaScript, so your workflow does not need to install TypeScript or build the action.

Use a runner with Bash, Node.js and npm on PATH. The selected npm release must support the active Node.js version. The runner needs registry access to download npm. The action verifies the version before returning. Run dependency installation separately.

## Versioning

The inputs and output follow semantic versioning. Breaking changes require a new major version.

Using `@v1` follows updates to the `v1` tag. A full commit SHA selects the same commit until you change the SHA. This example pins setup-npm to [v1.0.0](https://github.com/munierujp/setup-npm/releases/tag/v1.0.0).

```yaml
- uses: munierujp/setup-npm@5849cc94819e8ae71ae86e21b460e187cd12b92e # v1.0.0
```

Set the npm version separately with `packageManager` or `npm-version`.

If you cannot use a workflow dependency lockfile, GitHub recommends [pinning actions to a full-length commit SHA](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions).

## License

[MIT](LICENSE)

## Contributions

See the [contributing guide](CONTRIBUTING.md) for development setup, testing and pull requests.
