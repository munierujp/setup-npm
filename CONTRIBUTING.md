**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

Use Bash and a [supported Node.js version](README.md#requirements-and-migration-from-v2). No dependency installation or build is required.

```sh
bash -n setup.sh
node --test
node --experimental-test-coverage --test-coverage-include=version.mjs --test
```

Edit `packageManager` validation in `version.mjs` and Corepack setup in `setup.sh`. Renovate tracks the annotated `COREPACK_VERSION` in `action.yml` through the shared preset. Check the Node.js requirements in both READMEs when upgrading Corepack.

Target `main` for pull requests. Add tests for behavior changes and update both READMEs for interface changes. CI exercises this action on Linux, macOS and Windows.
