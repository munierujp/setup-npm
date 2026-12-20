**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

Use Node.js 22 (22.18.0 or later), 24 or 26 for development. The test runner uses built-in TypeScript support. Run these commands from the repository root.

```sh
npm ci
npm run typecheck
npm test
```

`npm run typecheck` checks both the implementation and the tests in strict mode. `npm test` runs `npm run build` and tests the same JavaScript file the action runs.

Edit `src/version.mts` to change version selection or validation. Commit any resulting changes to `dist/version.mjs` alongside the source. CI checks that the committed file matches the build output.

Open a pull request against `main`. Include a test for behavior changes and update the README when inputs or outputs change. CI exercises the local action on Linux, macOS and Windows.
