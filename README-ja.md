# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-essay-rubric-check` は、教研担当者・国語教員・採点チーム向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式の作文ルーブリック採点表（生徒ヘッダー＋評価基準ごとの行）を読み込み、同梱ルール `rules/essay-rubric-check.yaml`（`ER-001`–`ER-006`）に基づき項目・水準記述の網羅性、各項目の上限点、行合計とヘッダー総点の算術一致、採点済み項目の根拠引用有無、項目番号の一意性、およびヘッダー情報を点検します。

![dsh-essay-rubric-check ツールカード](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### インストール後の最初のプロンプト例

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（同梱サンプル：`samples/quickstart/input/ER-001-unsafe.json`）*

### 2. オフラインでのクイック検証

パッケージをビルドし、同梱サンプル（`samples/quickstart/input/ER-001-unsafe.json`）を実行します。

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待出力は `warn` 1 件（`ER-001`）、`skipped` 0 件です。

![クイックスタート実行画面](docs/assets/quickstart.png)

### 3. DSH セッション内からの呼び出し

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## 主な機能

- **6 つのルーブリック整合性ルール（`ER-001`–`ER-006`）**: 評価項目・水準記述の有無、項目上限（`score <= maxScore`）、項目合計とヘッダー `totalScore` の一致（許容差 `0.01`）、採点済み行の `evidenceQuote` 記入、一意な `criterionNo`、生徒・ルーブリック版のヘッダー宣言を検証します。
- **データ駆動のルールパック**: 全ルールは `rules/essay-rubric-check.yaml` に分離され、読み込み時に引用と重要度上限（`derived-from-principle` は `warn` 上限）を強制します。
- **透明なスキップ記録**: 解析可能な `score` 列やヘッダー `totalScore` が欠けている場合、`ER-003` は無言通過せず理由を添えて `skipped[]` に記録します。
- **柔軟な入力と元列名の保持**: `file` パスまたはインライン `material` に対応し、大文字小文字や記号を無視して中英列エイリアスを照合します。

## 動作の仕組み

![dsh-essay-rubric-check ワークフロー](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. 設定された `maxBytes` 上限内で `file` または `material` から JSON/YAML 採点表を読み込みます。
2. 元の列名と行番号を保持したままヘッダーと評価項目行を正規化します。
3. `ER-001`–`ER-006` を順に評価し、指摘を `issues[]`、実行不可項目を `skipped[]` に出力します。
4. `markdown` レポート、`reportJson`、`summary` 集計を返却します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します。

| ツール名 | 権限レベル | 主な用途 |
| --- | --- | --- |
| `essay_rubric_check` | `R0`（読み取り専用） | ローカル JSON/YAML 作文採点表を読み込み行単位の差異レポートと集計を返却 |

詳細な引数、列マッピング、6 ルールの定義は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定オプションは次のとおりです。

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | プラグインルートからの YAML ルールファイルパス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の許可リスト（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由の末尾に付与する注記 |
| `maxBytes` | `number` | `20971520` | 材料ファイルおよびルールファイルの最大バイト数（既定 20 MiB） |

ルール固有パラメータや上書き例は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **読み取り専用・完全オフライン**: 指定された採点表またはテキストのみを読み取り、原本変更・通信・外部モデル呼び出し・テレメトリを行いません。
- **作文品質や点数の妥当性は判定しない**: 採点表の算術・記載漏れ・引用欄の有無のみを確認し、作文本文は読みません。
- **引用の真偽は検証しない**: `ER-004` は `score` がある行に `evidenceQuote` が入力されているかのみを確認し、実在する抜粋かは判定しません。
- **複数段階の分割行には別番号が必要**: 同一観点を複数行に分ける場合は異なる `criterionNo` を割り当てるか、`ER-005` を無効化してください。

## 互換性

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**: `^24.22.3 || >=26.13.1`（純 ESM）
- **参照基準**: 『普通高中語文課程標準』および『普通高等学校招生全国統一考試評巻工作規定』

## 拡張と高度な使い方

- **必須ヘッダー項目の追加**: カスタム YAML の `ER-006` の `fields` に `markedAt` を追加し、`rulesFile` で指定できます。
- **単発のルール絞り込み**: ツール引数 `only` で対象ルール（例：`["ER-002", "ER-003"]`）のみ実行できます。
- **アンインストール**: `dsh plugin --profile <name> remove dsh-essay-rubric-check` を実行するか profile patch から削除します。

## FAQ

**1. `ER-003` はどのように総点を検証しますか？**
全評価項目行の `score` を合算し、ヘッダーの `totalScore` と許容差 `0.01` で照合します。解析不可の場合は `skipped[]` に記録します。

**2. `ER-004` は架空の引用を見抜けますか？**
いいえ。作文本文を読み込まないため、引用欄が入力されているかのみを確認します。真偽確認は採点査読者が行います。

**3. 採点表データは外部送信・保存されますか？**
いいえ。処理はすべてローカルメモリ上で完結し、通信やキャッシュ保存は行いません。

## エコシステムと相互運用性

本プラグインは PerryLink DSH プラグイン群の一員であり、`dsh-learning-gap-check` や `dsh-review-reply-check` と組み合わせて利用できます。全 99 プラグインの一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

### ローカル開発と検証

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順次実行します。

### ライセンス

[Apache-2.0](LICENSE) ライセンスのもとで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
