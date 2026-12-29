[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

開発には Node.js 24 と npm を使用します。

```sh
npm ci
npm run typecheck
npm run test:coverage
npm run build
```

`src/setup.ts` で `packageManager` の検証と Corepack のセットアップを行い、`src/index.ts` で PATH の更新とエラー報告を行います。ソースや依存関係を変更したら、`npm run build` で配布用の `dist/` を再生成し、変更を一緒にコミットしてください。CI でも再ビルドして差分を確認します。

Renovate は `.github/renovate.json` の設定に従い、`src/setup.ts` の `corepackVersion` を更新します。更新時は両言語の README で Node.js の要件を確認してください。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は両言語の README を更新してください。CI では Ubuntu で Node.js 22・24・26、Windows で Node.js 24 をテストします。CI のジョブを変更する際は、`upload-codecov` を含むすべてのジョブと `main` の必須チェックを一致させてください。
