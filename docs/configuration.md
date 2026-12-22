# dsh-essay-rubric-check 配置与规则参考

本文档列出 `dsh-essay-rubric-check` 的插件配置项、工具输入参数、评分表字段及 6 条内置规则（`ER-001`–`ER-006`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用规则会在报告 `skipped` 中列明 |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `maxBytes` | `number` | `20971520` | 材料文件与规则文件的最大字节数（默认 20 MiB） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-essay-rubric-check
      name: dsh-essay-rubric-check
      config:
        onlyRules: [ER-001, ER-002, ER-004]
        skipNotes: 本次只核对填写、算术与定位
```

## 工具参数（`essay_rubric_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 作文评分表路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 评分表文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 评分表字段

列名匹配忽略大小写、空格、下划线与连字符，报告保留评分表原始列名：

- **表头字段**：`student`（学生）、`assignment`（作文题）、`rubricName`（量表名称）、`rubricVersion`（量表版本）、`totalScore`（总分）、`fullScore`（满分）、`markedAt`（评阅日期）
- **评分项行字段**：`criterionNo`（序号）、`criterion`（评分项）、`maxScore`（分值）、`levelDesc`（等级描述）、`score`（得分）、`evidenceQuote`（原文定位）、`paragraph`（所在段落）、`comment`（评语）、`marker`（评分人）

## 规则一览（`rules/essay-rubric-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `ER-001` | 每行评分项名称 `criterion` 或等级描述 `levelDesc` 至少填写一项 | `warn` | `derived-from-principle` | — |
| `ER-002` | 得分 `score` 不超过该项分值 `maxScore` | `warn` | `derived-from-principle` | `leftField` / `rightField` / `relation`（默认 `score <= maxScore`） |
| `ER-003` | 各评分项明细行 `score` 跨行求和等于表头 `totalScore`（容差 `0.01`） | `warn` | `derived-from-principle` | `field` / `headerField` / `tolerance` |
| `ER-004` | 已填写 `score` 的评分项必须留有原文定位 `evidenceQuote` | `warn` | `derived-from-principle` | `conditionField` / `requiredFields` |
| `ER-005` | 评分项序号 `criterionNo` 在表内唯一（忽略空白） | `warn` | `derived-from-principle` | — |
| `ER-006` | 表头声明学生 `student` 与量表版本 `rubricVersion` | `warn` | `derived-from-principle` | `fields`（可扩展加入 `markedAt`） |

## 参考依据

- 《普通高中语文课程标准》（`ER-001`、`ER-002`、`ER-003`、`ER-005`、`ER-006`）
- 《普通高等学校招生全国统一考试评卷工作规定》（`ER-004`）
