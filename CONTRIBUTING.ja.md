[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

Bash と [対応する Node.js](README.ja.md#動作要件) を使用してください。依存パッケージのインストールやビルドは不要です。

```sh
bash -n setup.sh
node --test
node --experimental-test-coverage --test-coverage-include=version.mjs --test
```

`packageManager` の検証は `version.mjs`、Corepack のセットアップは `setup.sh` を編集してください。Renovate は共有プリセットを通じて `action.yml` のコメント付きの `COREPACK_VERSION` を更新します。Corepack の更新時には両言語の README で Node.js の要件を確認してください。

プルリクエストのマージ先は `main` です。動作を変更する場合はテストを追加し、入力や出力を変更する場合は両言語の README を更新してください。CI では Ubuntu で Node.js 22・24・26、Windows で Node.js 24 をテストします。CI のジョブを変更する際は、`upload-codecov` を含むすべてのジョブと `main` の必須チェックを一致させてください。
