**English** | [日本語](README.ja.md)

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)
[![Codecov](https://codecov.io/gh/munierujp/setup-npm/branch/main/graph/badge.svg)](https://app.codecov.io/gh/munierujp/setup-npm/branch/main)

# setup-npm

Use the same npm version in GitHub Actions and local development with [Corepack](https://github.com/nodejs/corepack). The action installs its own pinned Corepack and enables npm and npx for later steps in the job.

## Usage

Set an exact version in the workspace root's `package.json`.

```json
{
  "packageManager": "npm@11.17.0"
}
```

Run setup-npm after checkout and Node.js setup.

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
      package-manager-cache: false
  - uses: munierujp/setup-npm@v3
  - run: npm ci
  - run: npm test
```

For immutable builds, [pin a full commit SHA](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions).

The action has no inputs or outputs. Set the root `packageManager` to an exact stable release in the form `npm@X.Y.Z`. Setup fails for missing values, other package managers, tags, ranges, URLs, prereleases and integrity suffixes.

In later steps, Corepack selects the version for the working directory. A nested project can specify its own `packageManager`. Setup validates only the root declaration. Normal Corepack settings, including `.corepack.env`, apply to subsequent npm and npx commands.

## Requirements

Use a runner that supports JavaScript actions on Node.js 24. The action runs on the runner’s built-in Node.js runtime and uses Node.js and npm from the job’s PATH to install and run Corepack. Linux, macOS and Windows require registry access. [Corepack 0.37.0](https://github.com/nodejs/corepack/blob/v0.37.0/package.json) requires Node.js 22.22.2+, 24.15.0+ or 26+ within the tested lines. Choose an npm release compatible with your Node.js version.

## Versioning

We follow [Semantic Versioning](https://semver.org/). The public API covers action inputs and outputs, the root `packageManager` declaration and how subsequent steps select npm and npx versions. Breaking changes bump the major version, backward-compatible features bump the minor version and backward-compatible fixes bump the patch version. We announce deprecations and migration steps in the [release notes](https://github.com/munierujp/setup-npm/releases) before removal.

## License

[MIT](LICENSE)

## Contributions

See the [contributing guide](CONTRIBUTING.md).
