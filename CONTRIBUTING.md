**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

Use the Node.js version in `.nvmrc` and the npm version in `package.json` (`packageManager`). From the repository root, use nvm and the bundled Corepack to select the same versions as CI.

```sh
nvm install
nvm use
corepack npm --version
```

The commands below use `corepack npm` to run the project’s pinned npm version.

```sh
corepack npm ci
corepack npm run lint:lockfile
corepack npm run lint:secrets
corepack npm run lint
corepack npm run typecheck
corepack npm test
```

The project sets `min-release-age=7`, saves exact dependency versions and disables install scripts in `.npmrc`. `npm run lint:lockfile` checks dependency sources and integrity metadata. `npm run lint:secrets` scans for accidentally committed secrets.

`npm run lint` checks the implementation and tests with ESLint. `npm run typecheck` checks the implementation, tests, ESLint config and lockfile-lint config in strict mode. `npm test` runs `npm run build` and tests the same JavaScript file the action runs.

After building, run the following command to measure coverage of `dist/version.mjs`, the script the action runs. It prints a summary and regenerates the README badge. Commit any changes to `.github/coverage.svg` alongside your code.

```sh
corepack npm run test:coverage
```

Edit `src/version.mts` to change version selection or validation. Commit any resulting changes to `dist/version.mjs` alongside the source. CI checks that the committed file matches the build output.

Open a pull request against `main`. Include a test for behavior changes and update the README when inputs or outputs change. CI exercises the local action on Linux, macOS and Windows.
