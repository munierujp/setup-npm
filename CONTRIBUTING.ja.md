[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

開発には 開発には `.nvmrc` で指定した Node.js を使用してください。nvm を使う場合は、リポジトリのルートで次のコマンドを実行します。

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

開発依存はバージョンを固定し、インストール時のスクリプトを無効にしています。`npm run lint:lockfile` は依存パッケージの取得元と整合性情報を、`npm run lint:secrets` は秘密情報の混入を検査します。

`npm run lint` は ESLint で実装とテストを検査します。`npm run typecheck` は実装とテストを `strict` モードで型チェックします。`npm test` は `npm run build` で JavaScript を生成し、アクションと同じファイルをテストします。

バージョンの取得・検証処理は `src/version.mts` を編集してください。生成された `dist/version.mjs` に変更があれば一緒にコミットしてください。CI はビルド結果とコミットされたファイルが一致するか確認します。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は README を更新してください。CI では、このリポジトリのアクションを Linux、macOS、Windows でテストします。
