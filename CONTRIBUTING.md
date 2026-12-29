**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

From the repository root, use nvm and Corepack to match the Node.js and npm versions used in CI.

```sh
nvm install
corepack enable npm
node -v
npm -v
npm ci
npm audit
npm run lint:lockfile
npm run lint:secrets
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

Keep the major and minor versions of Node.js in `.nvmrc` and `@types/node` in `package.json` aligned. Use the latest patch available for each in that series.

The scoped `@typescript-eslint/utils` override prevents `eslint-plugin-tsdoc` from pulling in a vulnerable `minimatch` release. Remove it once both `npm audit` and ESLint pass without it.

Use one named function per file and match the file name to the function name, e.g. `readPackageManager.ts`. Edit manifest validation in `src/readPackageManager.ts`, Corepack installation in `src/installCorepack.ts` and shim creation and caching in `src/setup.ts`. The entry point in `src/index.ts` handles PATH updates and errors. After changing source, dependencies or `rollup.config.ts`, run `npm run build` and commit the minified bundle (`dist/index.js`) and third-party notices (`dist/licenses.txt`). CI rebuilds the bundle and checks for differences.

Renovate tracks `COREPACK_VERSION` in `src/installCorepack.ts` through `.github/renovate.json`. Check the Node.js requirements in both READMEs when upgrading Corepack.

Target `main` for pull requests. Add tests for behavior changes and update both READMEs for interface changes. CI tests Node.js 22, 24 and 26 on Ubuntu and Node.js 24 on Windows. When changing CI jobs, keep the required checks for `main` in sync, including `upload-codecov`.
