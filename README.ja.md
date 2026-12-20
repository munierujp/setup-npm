[English](README.md) | **日本語**

[![actionlint](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/actionlint.yml)
[![Test](https://github.com/munierujp/setup-npm/actions/workflows/test.yml/badge.svg)](https://github.com/munierujp/setup-npm/actions/workflows/test.yml)

# setup-npm

GitHub Actions のジョブで、後続のステップが使う npm のバージョンを指定できます。ランナーの一時ディレクトリに npm をインストールし、実行ファイルの場所を `PATH` に追加します。Node.js に同梱された npm はそのまま残り、Corepack も不要です。

## 使い方

入力と出力の定義は [action.yml](action.yml) を参照してください。すべての入力は省略できます。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    # npm の完全なバージョン。空欄の場合は package.json から取得します。
    # 指定すると、以下の2つの入力より優先されます。
    npm-version: ''

    # auto、packageManager、devEngines.packageManager、engines.npm から選択します。
    npm-version-source: auto

    # ワークスペースのルートからの相対パスです。
    package-json-file: package.json
```

### 基本の使い方

[actions/checkout](https://github.com/actions/checkout) でリポジトリを取得し、[actions/setup-node](https://github.com/actions/setup-node) で Node.js をセットアップした後、`npm ci` の前にこのアクションを実行します。

入力を省略すると、[自動選択時の優先順位](#自動選択時の優先順位)に従って `package.json` から npm のバージョンを取得します。

```yaml
steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: '24'
  - uses: munierujp/setup-npm@v1
  - run: npm ci
```

### 指定できるバージョンの形式

指定できるのは `X.Y.Z` 形式の安定版だけです。バージョン範囲、タグ、プレリリース版、末尾にハッシュを付けた指定には対応していません。

### 出力

出力 `npm-version` には、実際に選択された npm のバージョンが `11.17.0` のように `npm@` なしで入ります。ステップに `id: npm` を指定すると、後続のステップで `${{ steps.npm.outputs.npm-version }}` として参照できます。

## 自動選択時の優先順位

次の4か所を上から順に確認し、最初に見つかったバージョンを使います。選ばれた値が不正な場合は、次の候補を試さずにエラーで終了します。

| 優先順位 | 指定箇所 | 指定例 |
| --- | --- | --- |
| 1 | `npm-version`（アクションの入力） | `11.17.0` |
| 2 | `packageManager` | `npm@11.17.0` |
| 3 | `devEngines.packageManager.version` | `11.17.0` |
| 4 | `engines.npm` | `11.17.0` |

例えば、`packageManager` が `npm@11.17.0`、`devEngines.packageManager.version` が `>=11.10.0`、`engines.npm` が `>=10` なら、`11.17.0` を使います。`engines.npm` の `>=10` しかない場合や、どこにもバージョンがない場合はエラーになります。

### 1. `npm-version`

ジョブごとに npm のバージョンを固定します。`package-json-file` も指定した場合はファイルは読みません。後続のコマンドで npm 自身が行う要件の検査には影響しません。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version: '11.17.0'
```

### 2. `packageManager`

Corepack と同じ指定を使う場合は、`package.json` に `npm@` を付けて記載します。別のパッケージマネージャーを指定するとエラーになります。[Corepack 公式ドキュメント — `packageManager`](https://github.com/nodejs/corepack#when-authoring-packages)

```json
{
  "packageManager": "npm@11.17.0"
}
```

### 3. `devEngines.packageManager.version`

開発時に使う npm のバージョンを `package.json` で指定します。`name` が `npm` のオブジェクトを1つ指定してください。`auto` では `version` を省略すると次の候補を確認します。[npm 公式ドキュメント — `devEngines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#devengines)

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

同梱の npm が `devEngines.packageManager` の要件を満たさず、[actions/setup-node のキャッシュ取得](https://github.com/actions/setup-node#caching-global-packages-data)で失敗する場合は、`actions/setup-node` の `with` に `package-manager-cache: false` を追加してください。

### 4. `engines.npm`

パッケージが対応する npm を1つのバージョンに限定している場合は、この指定を最後の候補として使えます。このフィールドはパッケージ利用者にも対応バージョンを示します。範囲指定を維持したい場合は、優先順位の高い別の方法で npm を固定してください。[npm 公式ドキュメント — `engines`](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#engines)

```json
{
  "engines": {
    "npm": "11.17.0"
  }
}
```

## 応用例

### バージョンの参照先を選ぶ

`npm-version-source` で、`package.json` のどのフィールドから npm のバージョンを取得するかを選べます。

| 指定値 | 動作 |
| --- | --- |
| `auto`（既定） | [既定の優先順位](#自動選択時の優先順位)で選択します。 |
| `packageManager` | `packageManager` の `npm@X.Y.Z` から取得します。 |
| `devEngines.packageManager` | `name` が `npm` のオブジェクトの `version` を使います。 |
| `engines.npm` | `engines.npm` に指定されたバージョンを使います。 |

例えば、`packageManager` も設定されているプロジェクトで、開発用のバージョンを選ぶには次のように指定します。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    npm-version-source: devEngines.packageManager
```

参照先を明示した場合、そのフィールドに有効なバージョンがなければエラーになります。他のフィールドは参照しません。`npm-version` も指定した場合は直接指定した値を優先し、ファイルを読みません。

### モノレポで参照する package.json を指定する

既定ではワークスペース直下の `package.json` を参照します。`package-json-file` で別のファイルを指定しても、各フィールドの優先順位は同じです。後続ステップの作業ディレクトリは変わりません。

```yaml
- uses: munierujp/setup-npm@v1
  with:
    package-json-file: apps/web/package.json
```

## 動作要件

ランナーの `PATH` に Bash、Node.js、npm が含まれている必要があります。使用する Node.js に対応した npm を指定してください。npm のダウンロードにはレジストリへのアクセスが必要です。

アクションは終了前に、実際に使われる npm のバージョンが指定と一致することを確認します。プロジェクトの依存関係は、後続のステップで `npm ci` などを使ってインストールしてください。

## バージョン管理

アクションの入力と出力にはセマンティックバージョニングを適用します。互換性のある更新を取り込むには `@v1` を指定します。ワークフローの再現性を重視する場合は、リリース時のコミット SHA で固定してください。互換性を損なう変更を加える場合は、メジャーバージョンを上げます。

## ライセンス

[MIT](LICENSE)

## コントリビューション

開発環境の準備、テストの実行方法、プルリクエストの手順は[コントリビューションガイド](CONTRIBUTING.ja.md)を参照してください。
