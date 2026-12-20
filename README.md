**English** | [日本語](README.ja.md)

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

Select an exact npm version for the rest of a GitHub Actions job. The action installs npm in the runner's temporary directory and adds it to PATH. It leaves the bundled npm intact and works without Corepack.

## Use the version in package.json

Set `"packageManager": "npm@11.17.0"` in your project's package.json. Run this action after selecting a compatible Node.js version.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: '24'
      - uses: munierujp/setup-npm@v1
      - run: npm ci
      - run: npm test
```

## Select a version explicitly

```yaml
- uses: munierujp/setup-npm@v1
  id: npm
  with:
    npm-version: '11.17.0'
- run: echo "Selected npm ${{ steps.npm.outputs.npm-version }}"
```

## Inputs and output

| Input | Default | Purpose |
| --- | --- | --- |
| `npm-version` | Read from the manifest | Exact version such as `11.17.0`. When supplied, the manifest is skipped. |
| `package-json-file` | `package.json` | Path from the workspace root, for example `apps/web/package.json`. |

The `npm-version` output contains the verified version without the `npm@` prefix. Both inputs accept only stable versions in X.Y.Z form as the version component. Ranges, tags, prereleases and integrity suffixes are unsupported.

## Requirements

Use a runner with Bash, Node.js and npm on PATH. The selected npm release must support the active Node.js version. The runner needs registry access to download npm. The action verifies the version before returning. Run dependency installation separately.

## Versioning

The inputs and output follow semantic versioning. Use `@v1` for compatible updates or pin a release commit for reproducible workflows. Breaking changes require a new major version.

## License

[MIT](LICENSE)
