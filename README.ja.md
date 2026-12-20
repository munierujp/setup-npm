[English](README.md) | **日本語**

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

GitHub Actions のジョブで、後続のステップが使う npm のバージョンを指定できます。ランナーの一時ディレクトリに npm をインストールし、実行ファイルの場所を `PATH` に追加します。Node.js に同梱された npm はそのまま残ります。

## 使い方

> 以下は次期リリース `@v2` 向けの例です。`@v1` の既定の参照先は `packageManager` です。

入力と出力の定義は [action.yml](action.yml) を参照してください。すべての入力は省略できます。

```yaml
- uses: munierujp/setup-npm@v2
  with:
    # npm の完全なバージョン。空欄の場合は package.json から取得します。
    # 指定すると、以下の2つの入力より優先されます。
    npm-version: ''

    # devEngines.packageManager、packageManager、engines.npm から選択します。
    npm-version-source: devEngines.packageManager

    # ワークスペースのルートからの相対パスです。
    # 省略すると、ワークスペース直下の package.json を参照します。
    package-json-file: package.json
```

### 基本の使い方

[actions/checkout](https://github.com/actions/checkout) でリポジトリを取得し、[actions/setup-node](https://github.com/actions/setup-node) で Node.js をセットアップした後、`npm ci` の前にこのアクションを実行します。

入力を省略すると、ワークスペース直下の `package.json` の `devEngines.packageManager.version` から npm のバージョンを取得します。`name` が `npm` のオブジェクトを1つ指定してください。[npm 公式ドキュメント — `devEngines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#devengines)

```json
{
  "devEngines": {
    "packageManager": {
      "name": "npm",
      "version": "11.17.0"
    }
  }
}
```

セットアップ前に同梱の npm がバージョン要件を満たさずに失敗するのを防ぐため、[actions/setup-node の自動キャッシュ](https://github.com/actions/setup-node#caching-global-packages-data)を無効にします。

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
      package-manager-cache: false
  - uses: munierujp/setup-npm@v2
  - run: npm ci
```

### 指定できるバージョンの形式

指定できるのは `X.Y.Z` 形式の安定版だけです。バージョン範囲、タグ、プレリリース版、末尾にハッシュを付けた指定には対応していません。

### 出力

出力 `npm-version` には、実際に選択された npm のバージョンが `11.17.0` のように `npm@` なしで入ります。ステップに `id: npm` を指定すると、後続のステップで `${{ steps.npm.outputs.npm-version }}` として参照できます。

## npm のバージョンを指定する

`npm-version-source` で、`package.json` のどのフィールドから npm のバージョンを取得するかを選べます。

| `npm-version-source` | 参照するフィールド |
| --- | --- |
| `devEngines.packageManager`（既定） | `devEngines.packageManager.version` |
| `packageManager` | `packageManager` |
| `engines.npm` | `engines.npm` |

選択したフィールドに有効なバージョンがなければエラーになります。他のフィールドは参照しません。`npm-version` も指定した場合は直接指定した値を優先し、ファイルを読みません。

### `npm-version`

ジョブごとに npm のバージョンを固定します。`package-json-file` も指定した場合はファイルは読みません。後続のコマンドで npm 自身が行う要件の検査には影響しません。

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version: '11.17.0'
```

### `packageManager`

Corepack と同じ指定を使う場合は、`package.json` に `npm@` を付けて記載します。別のパッケージマネージャーを指定するとエラーになります。[Corepack 公式ドキュメント — `packageManager`](https://github.com/nodejs/corepack#when-authoring-packages)

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version-source: packageManager
```

```json
{
  "packageManager": "npm@11.17.0"
}
```

### `engines.npm`

このフィールドはパッケージが対応する npm のバージョンを示します。`>=11.10.0` などの範囲指定を維持する場合は、別のフィールドか `npm-version` でバージョンを固定してください。[npm 公式ドキュメント — `engines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#engines)

```yaml
- uses: munierujp/setup-npm@v2
  with:
    npm-version-source: engines.npm
```

```json
{
  "engines": {
    "npm": "11.17.0"
  }
}
```

## モノレポで参照する package.json を指定する

既定ではワークスペース直下の `package.json` を参照します。`package-json-file` で別のファイルを指定できます。後続ステップの作業ディレクトリは変わりません。

```yaml
- uses: munierujp/setup-npm@v2
  with:
    package-json-file: apps/web/package.json
```

## 動作要件

ランナーの `PATH` に Bash、Node.js、npm が含まれている必要があります。使用する Node.js に対応した npm を指定してください。npm のダウンロードにはレジストリへのアクセスが必要です。

アクションは終了前に、実際に使われる npm のバージョンが指定と一致することを確認します。プロジェクトの依存関係は、後続のステップで `npm ci` などを使ってインストールしてください。

## バージョン管理

アクションの入力と出力にはセマンティックバージョニングを適用します。互換性のある更新を取り込むには `@v2` を指定します。ワークフローの再現性を重視する場合は、リリース時のコミット SHA で固定してください。互換性を損なう変更を加える場合は、メジャーバージョンを上げます。

## ライセンス

[MIT](LICENSE)

## コントリビューション

開発環境の準備、テストの実行方法、プルリクエストの手順は[コントリビューションガイド](CONTRIBUTING.ja.md)を参照してください。
