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

### Override the project version

```yaml
- uses: munierujp/setup-npm@v3
  with:
    npm-version: '11.21.3'
```

The optional [`npm-version` input](action.yml) takes precedence even if the project specifies another manager or has no manifest. Without it, setup fails unless the root declares `npm@X.Y.Z`. Both forms require an exact stable release. Tags, ranges, URLs, prereleases and integrity suffixes are rejected.

By default, Corepack follows the project in the current working directory. A nested project can select a different version. The override applies across directories. The action ignores `.corepack.env` and scopes Corepack settings to npm, npx and their child processes. It leaves other commands in the job unchanged.

## Requirements and migration from v2

- Use Bash, Node.js and npm with registry access on Linux, macOS or Windows. [Corepack 0.37.0](https://github.com/nodejs/corepack/blob/v0.37.0/package.json) requires Node.js 22.22.2+, 24.15.0+ or 26+ within the tested lines. Choose an npm release compatible with your Node.js version.
- Change the action reference to `@v3`. For immutable builds, [pin a full commit SHA](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions).
- Remove `package-json-file`. Put the version in the root manifest or pass `npm-version` for a subproject.
- Replace the `npm-version` output with `npm --version` in a later step if needed.

## License

[MIT](LICENSE)

## Contributions

See the [contributing guide](CONTRIBUTING.md).
