[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

開発には `.nvmrc` の Node.js と `package.json` の `packageManager` で指定した npm を使用してください。リポジトリのルートで次のコマンドを実行すると、nvm と Node.js に同梱された Corepack を使って CI と同じバージョンを選択できます。

```sh
nvm install
nvm use
corepack npm --version
```

以降のコマンドでは `corepack npm` がプロジェクトの npm を呼び出します。

```sh
corepack npm ci
corepack npm run lint:lockfile
corepack npm run lint:secrets
corepack npm run lint
corepack npm run typecheck
corepack npm test
```

`.npmrc` で `min-release-age=7` を設定し、依存パッケージのバージョンを固定し、インストールスクリプトを無効にしています。`npm run lint:lockfile` は依存パッケージの取得元と整合性情報を、`npm run lint:secrets` は秘密情報の混入を検査します。

`npm run lint` は ESLint で実装とテストを検査します。`npm run typecheck` は実装、テスト、ESLint と lockfile-lint の設定を `strict` モードで型チェックします。`npm test` は `npm run build` で JavaScript を生成し、アクションと同じファイルをテストします。

カバレッジを確認するには、ビルド後に次のコマンドを実行します。アクションが実行する `dist/version.mjs` の結果を端末に表示し、README のバッジを更新します。`.github/coverage.svg` に変更があれば一緒にコミットしてください。

```sh
corepack npm run test:coverage
```

バージョンの取得・検証処理は `src/version.mts` を編集してください。生成された `dist/version.mjs` に変更があれば一緒にコミットしてください。CI はビルド結果とコミットされたファイルが一致するか確認します。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は README を更新してください。CI では、このリポジトリのアクションを Linux、macOS、Windows でテストします。
