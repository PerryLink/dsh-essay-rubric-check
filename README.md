# dsh-essay-rubric-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,563**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-essay-rubric-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-essay-rubric-check` 是一款面向教研员、语文教师与阅卷组的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的作文评分表（学生表头 + 每个评分项一行），依据随包规则库 `rules/essay-rubric-check.yaml`（`ER-001`–`ER-006`）逐条核对评分项/等级描述齐备性、单项得分不超过分值上限、各评分项得分跨行求和与表头总分一致、已打分项留有原文定位、评分项序号唯一以及表头学生与量表版本声明，输出逐行复核差异清单。

![dsh-essay-rubric-check 工具卡片截图](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/ER-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-essay-rubric-check
```

### 2. 运行离线快速验证

构建仓库后可直接运行内置样例 `samples/quickstart/input/ER-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出为 1 条 `warn`（`ER-001`）、0 条 `skipped`。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `essay_rubric_check` 工具：

```text
请用 essay_rubric_check 核对 samples/quickstart/input/ER-001-unsafe.json 这份作文评分表。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **6 条评分表自洽规则（`ER-001`–`ER-006`）**：覆盖评分项/等级描述填写、单项得分上限校验（`score <= maxScore`）、明细行得分求和与表头 `totalScore` 核对（容差 `0.01`）、已打分项原文定位必填、评分项序号唯一以及表头学生与量表版本声明。
- **规则包与代码分离**：全部规则与参数位于 `rules/essay-rubric-check.yaml`，加载期校验引文与依据分级（`derived-from-principle` 封顶 `warn`），替换 YAML 即可适配本机构评分量表。
- **未执行检查写入 `skipped`**：缺少可解析的「得分」列或表头「总分」时，`ER-003` 会将原因写入 `skipped` 而非静默通过。
- **支持两种输入形态并保留原列名**：支持本地文件路径 `file` 或内联文本 `material`，中英文列名匹配忽略大小写、空格、下划线与连字符。

## 工作原理

![dsh-essay-rubric-check 核验流程图](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. 只读读取 `file` 路径或 `material` 内联文本中的 JSON/YAML 作文评分表（受 `maxBytes` 上限保护）。
2. 归一化表头字段与评分项明细行字段，同时保留原始列名与行号。
3. 依次运行 `ER-001`–`ER-006`，包括跨行汇总明细 `score` 与表头 `totalScore` 比对，将命中项输出至 `issues[]`，无法执行项输出至 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `essay_rubric_check` | `R0`（纯只读） | 读取本地 JSON/YAML 作文评分表并输出逐行差异报告与汇总计数 |

完整的工具参数、字段映射、6 条规则定义及规则级参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的备注 |
| `maxBytes` | `number` | `20971520` | 材料文件与规则文件的最大字节数（默认 20 MiB） |

规则级参数（如 `ER-002` 比较字段、`ER-003` 合计字段与容差、`ER-004` 条件字段）及 profile patch 覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取传入的评分表文件或内联文本，不修改原件、不联网、不调用外部模型、不带遥测。
- **不评判作文质量与分数高低**：插件仅核对评分表自身的填写齐备、分值算术与定位留痕，看不到作文本身，不判断得分是否公允或评语是否恰当。
- **不校验原文引文真伪**：`ER-004` 仅核对已打分项是否填写了 `evidenceQuote` 栏，无法核实摘录句是否真实出自学生作文。
- **多档分项需独立序号**：同一维度分多档打分时，请为每行分配不同 `criterionNo`，或在配置中停用 `ER-005`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考依据**：《普通高中语文课程标准》、《普通高等学校招生全国统一考试评卷工作规定》

## 扩展与进阶

- **扩展表头必查项**：若本机构评分表要求在表头记录评阅日期，可将 `markedAt` 加入自定义规则包 `ER-006` 的 `fields` 列表并通过 `rulesFile` 引用。
- **单次聚焦核对**：调用工具时可通过 `only` 参数临时只运行指定规则（如 `["ER-002", "ER-003"]`）。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-essay-rubric-check` 或从 profile patch 移除对应条目。

## FAQ

**1. `ER-003` 是如何核对总分的？**  
`ER-003` 将所有评分项明细行的 `score` 跨行求和后与表头 `totalScore` 比较（容差 `0.01`）；若缺少可解析的得分列或表头总分，则自动写入 `skipped`。

**2. 如果有人随意填写一句假引文，`ER-004` 能发现吗？**  
不能。插件不读取作文原文，`ER-004` 仅检查已打分行是否填写了原文定位栏，引文真实性需由阅卷复核人确认。

**3. 评分表数据会被上传或落盘缓存吗？**  
不会。插件全程本地内存运算，不发网络请求也不另存副本。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-learning-gap-check`、`dsh-review-reply-check` 等教学与评审核查插件组合使用。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
