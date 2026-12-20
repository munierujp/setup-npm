[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

開発には Node.js 22.18.0 以降の 22 系、24 系、26 系のいずれかを使用してください。テストは Node.js の組み込み機能で TypeScript を直接実行します。リポジトリのルートで次のコマンドを実行してください。

```sh
npm ci
npm run typecheck
npm test
```

`npm run typecheck` は実装とテストを `strict` モードで型チェックします。`npm test` は `npm run build` で JavaScript を生成し、アクションと同じファイルをテストします。

バージョンの取得・検証処理は `src/version.mts` を編集してください。生成された `dist/version.mjs` に変更があれば一緒にコミットしてください。CI はビルド結果とコミットされたファイルが一致するか確認します。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は README を更新してください。CI では、このリポジトリのアクションを Linux、macOS、Windows でテストします。
