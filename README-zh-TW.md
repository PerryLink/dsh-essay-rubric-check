# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-essay-rubric-check` 是一款面向教研員、語文教師與閱卷組的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的作文評分表（學生表頭 + 每個評分項一列），依據隨包規則庫 `rules/essay-rubric-check.yaml`（`ER-001`–`ER-006`）逐條核對評分項/等級描述齊備性、單項得分不超過分值上限、各評分項得分跨列加總與表頭總分一致、已打分項留有原文定位、評分項序號唯一以及表頭學生與量表版本聲明，輸出逐列覆核差異清單。

![dsh-essay-rubric-check 工具卡片截圖](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*（內建樣例路徑：`samples/quickstart/input/ER-001-unsafe.json`）*

### 2. 執行離線快速驗證

建置專案後可直接執行內建樣例 `samples/quickstart/input/ER-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出為 1 筆 `warn`（`ER-001`）、0 筆 `skipped`。

![快速上手運行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 對話中呼叫

向 DeepSeek Harness 傳送自然語言指令即可觸發 `essay_rubric_check` 工具：

```text
請用 essay_rubric_check 核對 samples/quickstart/input/ER-001-unsafe.json 這份作文評分表。
```

## 核心能力

- **6 條評分表自洽規則（`ER-001`–`ER-006`）**：涵蓋評分項/等級描述填寫、單項得分上限校驗（`score <= maxScore`）、明細列得分加總與表頭 `totalScore` 核對（容差 `0.01`）、已打分項原文定位必填、評分項序號唯一以及表頭學生與量表版本聲明。
- **規則包與程式碼分離**：全部規則與參數位於 `rules/essay-rubric-check.yaml`，載入期校驗引文與依據分級（`derived-from-principle` 封頂 `warn`），替換 YAML 即可適配本機構評分量表。
- **未執行檢查寫入 `skipped`**：缺少可解析的「得分」欄或表頭「總分」時，`ER-003` 會將原因寫入 `skipped` 而非靜默通過。
- **支援兩種輸入形態並保留原欄名**：支援本機檔案路徑 `file` 或內嵌文字 `material`，中英文欄名比對忽略大小寫、空白、底線與連字號。

## 工作原理

![dsh-essay-rubric-check 核驗流程圖](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. 唯讀讀取 `file` 路徑或 `material` 內嵌文字中的 JSON/YAML 作文評分表（受 `maxBytes` 上限保護）。
2. 正規化表頭欄位與評分項明細列欄位，同時保留原始欄名與列號。
3. 依序執行 `ER-001`–`ER-006`，包含跨列彙總明細 `score` 與表頭 `totalScore` 比對，將命中項輸出至 `issues[]`，無法執行項輸出至 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `essay_rubric_check` | `R0`（純唯讀） | 讀取本機 JSON/YAML 作文評分表並輸出逐列差異報告與彙總計數 |

完整工具參數、欄位對映、6 條規則定義及規則級參數請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項概覽如下：

| 配置項 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每筆 `skipped` 原因後的備註 |
| `maxBytes` | `number` | `20971520` | 材料檔案與規則檔案的最大位元組數（預設 20 MiB） |

規則級參數及覆寫範例請見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取傳入的評分表檔案或內嵌文字，不修改原件、不連網、不呼叫外部模型、不帶遙測。
- **不評判作文品質與分數高低**：外掛僅核對評分表本身的填寫齊備、分值算術與定位留痕，看不到作文本身，不判斷得分是否公允或評語是否恰當。
- **不校驗原文引文真偽**：`ER-004` 僅核對已打分項是否填寫了 `evidenceQuote` 欄，無法核實摘錄句是否真實出自學生作文。
- **多檔分項需獨立序號**：同一維度分多檔打分時，請為每列分配不同 `criterionNo`，或在配置中停用 `ER-005`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考依據**：《普通高中語文課程標準》、《普通高等學校招生全國統一考試評卷工作規定》

## 擴充與進階

- **擴充表頭必查項**：若本機構評分表要求在表頭記錄評閱日期，可將 `markedAt` 加入自訂規則包 `ER-006` 的 `fields` 清單並透過 `rulesFile` 引用。
- **單次聚焦核對**：呼叫工具時可透過 `only` 參數臨時僅執行指定規則（如 `["ER-002", "ER-003"]`）。
- **解除安裝外掛**：執行 `dsh plugin --profile <name> remove dsh-essay-rubric-check` 或從 profile patch 移除對應項目。

## FAQ

**1. `ER-003` 是如何核對總分的？**
`ER-003` 將所有評分項明細列的 `score` 跨列加總後與表頭 `totalScore` 比較（容差 `0.01`）；若缺少可解析的得分欄或表頭總分，則自動寫入 `skipped`。

**2. 如果有人隨意填寫一句假引文，`ER-004` 能發現嗎？**
不能。外掛不讀取作文原文，`ER-004` 僅檢查已打分列是否填寫了原文定位欄，引文真實性需由閱卷覆核人確認。

**3. 評分表資料會被上傳或落盤快取嗎？**
不會。外掛全程於本機記憶體運算，不發網路請求也不另存副本。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-learning-gap-check`、`dsh-review-reply-check` 等教學與評審核查外掛組合使用。完整 99 外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

### 本機開發與驗證

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。

### 授權條款

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
