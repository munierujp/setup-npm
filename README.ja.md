[English](README.md) | **日本語**

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)
[![Codecov](https://codecov.io/gh/munierujp/setup-npm/branch/main/graph/badge.svg)](https://app.codecov.io/gh/munierujp/setup-npm/branch/main)

# setup-npm

GitHub Actions で指定したバージョンの npm をセットアップします。バージョンは `package.json` またはアクションの入力で指定できます。

## 使い方

入力と出力の定義は [action.yml](action.yml) を参照してください。すべての入力は省略できます。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    # npm のバージョンを直接指定すると、package.json は読み込みません。
    # 省略すると、package.json の packageManager から取得します。
    npm-version: ''

    # apps/web/package.json のように、ワークスペースのルートからの相対パスで指定します。
    # 省略すると、ワークスペース直下の package.json を参照します。
    package-json-file: package.json
```

### 基本の使い方

[actions/checkout](https://github.com/actions/checkout) でリポジトリを取得し、[actions/setup-node](https://github.com/actions/setup-node) で Node.js をセットアップした後、`npm ci` の前にこのアクションを実行します。

入力を省略すると、ワークスペース直下の `package.json` にある [`packageManager`](https://github.com/nodejs/corepack#when-authoring-packages) から npm のバージョンを取得します。

```json
{
  "packageManager": "npm@11.17.0"
}
```

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
  - uses: munierujp/setup-npm@v1
  - run: npm ci
```

### ワークフローでバージョンを指定する

両方の入力を指定すると、`npm-version` が優先され、ファイルは読み込まれません。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version: '11.17.0'
```

### 指定できるバージョンの形式

実行時期にかかわらず同じバージョンを使えるように、`X.Y.Z` 形式の安定版を指定してください。`packageManager` では `npm@` を付け、`npm-version` ではバージョンだけを指定します。範囲指定、タグ、プレリリース版、末尾にハッシュを付けた指定には対応していません。

### 出力

出力 `npm-version` には、セットアップ後に確認したバージョンが `11.17.0` のように入ります。ステップに `id: npm` を指定すると、後続のステップで `${{ steps.npm.outputs.npm-version }}` として参照できます。

## 動作要件

Node.js 22、24、26 で動作を検証しています。アクションにはビルド済みの JavaScript が含まれているため、利用するワークフローで TypeScript のインストールやビルドを行う必要はありません。

ランナーの `PATH` に Bash、Node.js、npm が含まれている必要があります。使用する Node.js に対応した npm を指定してください。npm のダウンロードにはレジストリへのアクセスが必要です。

アクションは終了前に、実際に使われる npm のバージョンが指定と一致することを確認します。プロジェクトの依存関係は、後続のステップで `npm ci` などを使ってインストールしてください。

## バージョン管理

アクションの入力と出力にはセマンティックバージョニングを適用します。互換性を損なう変更を加える場合は、メジャーバージョンを上げます。

`@v1` を指定すると、`v1` タグの更新に追従します。完全なコミット SHA を指定すると、SHA を書き換えるまで同じコミットを使用します。次の例では setup-npm を [v1.0.0](https://github.com/munierujp/setup-npm/releases/tag/v1.0.0) に固定します。

```yaml
- uses: munierujp/setup-npm@5849cc94819e8ae71ae86e21b460e187cd12b92e # v1.0.0
```

npm 自体のバージョンは `packageManager` または `npm-version` で別途指定します。

ワークフロー依存関係のロックファイルを導入できない場合、GitHub は[アクションを完全なコミット SHA で固定する方法](https://docs.github.com/ja/actions/reference/security/secure-use#using-third-party-actions)を推奨しています。

## ライセンス

[MIT](LICENSE)

## コントリビューション

開発環境の準備、テストの実行方法、プルリクエストの手順は[コントリビューションガイド](CONTRIBUTING.ja.md)を参照してください。
