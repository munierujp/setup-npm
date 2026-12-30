[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

リポジトリのルートで nvm と Corepack を使い、開発用の Node.js と npm を CI と揃えます。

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

開発用の Node.js（`.nvmrc`）と `@types/node`（`package.json`）はメジャー・マイナーを揃え、パッチはそれぞれの系列の最新版を使います。

`eslint-plugin-tsdoc` が古い `minimatch` を引き込むため、同プラグインの `@typescript-eslint/utils` を上書きしています。上書きなしで `npm audit` と ESLint の両方が通るようになったら削除してください。

名前付き関数は 1 ファイルに 1 つずつ定義し、ファイル名は関数名に揃えます。`src/readPackageManager.ts` で `packageManager` の検証、`src/installCorepack.ts` で Corepack のインストール、`src/setup.ts` で shim の作成と npm のキャッシュ、`src/index.ts` で PATH の更新とエラー報告を行います。ソース、依存関係、`rollup.config.ts` を変更したら、`npm run build` で圧縮済みの `dist/index.js` と依存パッケージのライセンス一覧 `dist/licenses.txt` を再生成し、変更を一緒にコミットしてください。CI でも再ビルドして差分を確認します。

Renovate は `.github/renovate.json` の設定に従い、`src/installCorepack.ts` の `COREPACK_VERSION` を更新します。更新時は両言語の README で Node.js の要件を確認してください。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は両言語の README を更新してください。CI では Ubuntu で Node.js 22・24・26、Windows で Node.js 24 をテストします。CI のジョブを変更する際は、`upload-codecov` を含むすべてのジョブと `main` の必須チェックを一致させてください。
