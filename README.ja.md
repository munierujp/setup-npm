[English](README.md) | **日本語**

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

GitHub Actions のジョブで、後続のステップが使う npm のバージョンを指定できます。ランナーの一時ディレクトリに npm をインストールし、実行ファイルの場所を `PATH` に追加します。Node.js に同梱された npm はそのまま残り、Corepack も不要です。

## package.json で指定したバージョンを使う

プロジェクトの `package.json` に `"packageManager": "npm@11.17.0"` を設定します。指定した npm に対応する Node.js をセットアップしてから、このアクションを実行します。

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: '24'
      - uses: munierujp/setup-npm@v1
      - run: npm ci
      - run: npm test
```

## ワークフローでバージョンを指定する

```yaml
- uses: munierujp/setup-npm@v1
  id: npm
  with:
    npm-version: '11.17.0'
- run: echo "Selected npm ${{ steps.npm.outputs.npm-version }}"
```

## 入力と出力

| 入力 | 既定値 | 説明 |
| --- | --- | --- |
| `npm-version` | `package.json` の `packageManager` から取得 | `11.17.0` のようにバージョンを指定します。指定すると `package.json` は読み込みません。 |
| `package-json-file` | `package.json` | `apps/web/package.json` のように、ワークスペースのルートからの相対パスを指定します。 |

出力 `npm-version` には、実際に選択された npm のバージョンが `11.17.0` のように `npm@` なしで入ります。

`npm-version` と `packageManager` のどちらで指定する場合も、バージョンには `X.Y.Z` 形式の安定版を使用してください。バージョン範囲、タグ、プレリリース版、末尾に整合性検証用のハッシュを付けた指定には対応していません。

## 動作要件

ランナーの `PATH` に Bash、Node.js、npm が含まれている必要があります。使用する Node.js に対応した npm を指定してください。npm のダウンロードにはレジストリへのアクセスが必要です。

アクションは終了前に、実際に使われる npm のバージョンが指定と一致することを確認します。プロジェクトの依存関係は、後続のステップで `npm ci` などを使ってインストールしてください。

## バージョン管理

アクションの入力と出力にはセマンティックバージョニングを適用します。互換性のある更新を取り込むには `@v1` を指定します。ワークフローの再現性を重視する場合は、リリース時のコミット SHA で固定してください。互換性を損なう変更を加える場合は、メジャーバージョンを上げます。

## ライセンス

[MIT](LICENSE)
