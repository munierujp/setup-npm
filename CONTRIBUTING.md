**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

Use the Node.js version in `.nvmrc` for development. With nvm, run these commands from the repository root.

```sh
nvm install
nvm use
npm ci
npm run lint:lockfile
npm run lint:secrets
npm run lint
npm run typecheck
npm test
```

The project saves exact dependency versions and disables install scripts. `npm run lint:lockfile` checks dependency sources and integrity metadata. `npm run lint:secrets` scans for accidentally committed secrets.

`npm run lint` checks the implementation and tests with ESLint. `npm run typecheck` checks both the implementation and the tests in strict mode. `npm test` runs `npm run build` and tests the same JavaScript file the action runs.

Edit `src/version.mts` to change version selection or validation. Commit any resulting changes to `dist/version.mjs` alongside the source. CI checks that the committed file matches the build output.

Open a pull request against `main`. Include a test for behavior changes and update the README when inputs or outputs change. CI exercises the local action on Linux, macOS and Windows.
