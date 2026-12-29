**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

Use Node.js 24 and npm for development.

```sh
npm ci
npm run typecheck
npm run test:coverage
npm run build
```

Edit validation and Corepack setup in `src/setup.ts`. The entry point in `src/index.ts` handles PATH updates and errors. After changing source or dependencies, run `npm run build` and commit the updated `dist/` files. CI rebuilds the bundle and checks for differences.

Renovate tracks `corepackVersion` in `src/setup.ts` through `.github/renovate.json`. Check the Node.js requirements in both READMEs when upgrading Corepack.

Target `main` for pull requests. Add tests for behavior changes and update both READMEs for interface changes. CI tests Node.js 22, 24 and 26 on Ubuntu and Node.js 24 on Windows. When changing CI jobs, keep the required checks for `main` in sync, including `upload-codecov`.
