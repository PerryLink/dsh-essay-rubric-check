# 量表评分核对（`dsh-essay-rubric-check`）

面向教研员、语文教师与阅卷组的 DeepSeek Harness 纯离线只读核查插件。读取 JSON 或 YAML 格式的作文评分表（学生表头 + 逐项评分明细），按 `rules/essay-rubric-check.yaml`（`ER-001`–`ER-006`）核对评分项齐备性、单项得分上限、跨行总分算术合计、原文定位留痕、序号唯一性与表头声明，输出逐行复核差异清单。

![dsh-essay-rubric-check 工具卡片截图](assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## 适用场景

- **阅卷复核与分值算术核对（`ER-002`、`ER-003`）**：核对每项得分不超过 `maxScore`，并将各评分项 `score` 跨行求和与表头 `totalScore` 比对（容差 `0.01`）；缺少可解析得分或表头总分时显式写入 `skipped`。
- **评分项完整性与原文定位检查（`ER-001`、`ER-004`、`ER-005`、`ER-006`）**：检查评分项/等级描述齐备性、已打分项是否留有 `evidenceQuote`、评分项序号唯一以及学生与量表版本表头。
- **自定义机构量表**：全部 6 条规则声明于 `rules/essay-rubric-check.yaml`，支持通过 `rulesFile` 替换并保留加载期引文与严重级上限（`derived-from-principle` 封顶 `warn`）校验。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（内置样例：`samples/quickstart/input/ER-001-unsafe.json`）*

![快速上手运行截图](assets/quickstart.png)

## 工具清单

| 工具 | 权限等级 | 核心功能 |
| :--- | :--- | :--- |
| `essay_rubric_check` | `R0`（纯只读） | 读取本地 JSON/YAML 作文评分表（`file` 或 `material`），输出 `markdown` 报告、`reportJson`、`summary` 与 `skipped` |

## 权限与安全边界

- **纯只读与零外联**：`network: false`、`writes: []`、`external: []`，不上传、不缓存、不修改原评分表。
- **不评判作文质量与分数高低**：仅核对评分表自身填写齐备、分值算术与定位留痕，不读取作文正文，也不核实引文是否真实出自原文。
- **多档分项提示**：同一维度拆为多行打分时，需为每行分配不同 `criterionNo` 或停用 `ER-005`。
