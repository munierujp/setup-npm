[English](README.md) | **日本語**

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)
[![Codecov](https://codecov.io/gh/munierujp/setup-npm/branch/main/graph/badge.svg)](https://app.codecov.io/gh/munierujp/setup-npm/branch/main)

# setup-npm

[Corepack](https://github.com/nodejs/corepack) を使って、GitHub Actions とローカル開発で npm のバージョンを揃えます。アクションが固定バージョンの Corepack をインストールし、同じジョブの後続ステップで npm と npx を使えるようにします。

## 使い方

ワークスペースのルートにある `package.json` でバージョンを指定します。

```json
{
  "packageManager": "npm@11.17.0"
}
```

チェックアウトと Node.js のセットアップ後に実行します。

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
      package-manager-cache: false
  - uses: munierujp/setup-npm@v3
  - run: npm ci
  - run: npm test
```

更新を固定するには、[完全なコミット SHA を指定](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions)します。

このアクションに入力と出力はありません。ルートの `packageManager` に `npm@X.Y.Z` 形式の安定版を指定してください。指定がない場合や、他のパッケージマネージャー、タグ、範囲、URL、プレリリース、整合性ハッシュ付きの指定はエラーになります。

後続ステップでは Corepack が作業ディレクトリに応じてバージョンを選択します。サブプロジェクトに独自の `packageManager` があれば、その指定が使われます。セットアップ時の検証対象はルートの指定だけです。後続の npm と npx には通常の Corepack 設定（`.corepack.env` など）が適用されます。

## 動作要件

Node.js 24 の JavaScript Action に対応したランナーを使用してください。アクション自体はランナー内蔵の Node.js で動作します。Corepack のインストールと実行には、ジョブの PATH にある Node.js と npm を使用します。Linux、macOS、Windows のいずれでもレジストリへの接続が必要です。[Corepack 0.37.0](https://github.com/nodejs/corepack/blob/v0.37.0/package.json) の要件に合わせ、テスト対象の Node.js 22 系は 22.22.2 以上、24 系は 24.15.0 以上、26 系は 26.0.0 以上を使用してください。npm も使用する Node.js に対応したバージョンを選択してください。

## バージョン方針

[セマンティック バージョニング](https://semver.org/lang/ja/) に従います。公開 API はアクションの入出力、ルートの `packageManager` の指定方法、後続ステップでの npm と npx のバージョン選択です。互換性を壊す変更はメジャー、互換性のある機能追加はマイナー、互換性のある修正はパッチを上げます。段階的に廃止する機能は、削除前に[リリースノート](https://github.com/munierujp/setup-npm/releases)で移行方法を案内します。

## ライセンス

[MIT](LICENSE)

## コントリビューション

[コントリビューションガイド](CONTRIBUTING.ja.md)を参照してください。
