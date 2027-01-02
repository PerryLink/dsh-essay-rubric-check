# dsh-essay-rubric-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,563** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-essay-rubric-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-essay-rubric-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for curriculum specialists, teachers, and grading panels. It reads a JSON or YAML essay grading rubric sheet (student header plus one row per rubric criterion) and runs 6 data-driven rules (`ER-001` through `ER-006`) covering criterion/level completeness, per-item score ceilings, row-to-total score arithmetic, evidence quote presence for scored items, unique criterion numbers, and student/rubric-version header declarations.

![dsh-essay-rubric-check tool card screenshot](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/ER-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-essay-rubric-check
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/ER-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected output: 1 `warn` (`ER-001`) and 0 `skipped`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `essay_rubric_check` on your rubric sheet:

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Core Capabilities

- **6 Self-Consistency Rubric Rules (`ER-001`–`ER-006`)**: Checks criterion/level-description presence, score ceiling (`score <= maxScore`), sum of item scores against header `totalScore` (tolerance `0.01`), evidence quote presence on scored items, unique `criterionNo`, and student/rubric-version headers.
- **Data-Driven Rule Pack**: Rules and parameters live in `rules/essay-rubric-check.yaml` with load-time citation and severity-cap validation (`derived-from-principle` capped at `warn`).
- **Transparent Skip Accounting**: When parseable `score` rows or header `totalScore` are absent, `ER-003` reports itself in `skipped[]` with a reason instead of passing silently.
- **Flexible Input & Original Header Preservation**: Accepts either `file` path or inline `material` text and matches bilingual column aliases case- and punctuation-insensitively.

## How It Works

![dsh-essay-rubric-check workflow diagram](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Loads the JSON or YAML grading rubric from `file` or inline `material` within the configured `maxBytes` limit.
2. Normalizes header and criterion-row fields while preserving original column labels and row indices.
3. Evaluates `ER-001`–`ER-006`, summing item `score` values against header `totalScore`, routing findings to `issues[]` and unrunnable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (read-only) | Reads a local JSON/YAML essay grading rubric and returns row-level discrepancy findings and summary counts |

For full tool parameters, field mappings, and all 6 rule definitions, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `maxBytes` | `number` | `20971520` | Maximum byte size for material and rule files (default 20 MiB) |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`leftField`/`rightField`, `field`/`headerField`/`tolerance`, `conditionField`) and override examples.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only provided rubric files or inline text; never modifies originals, makes network calls, invokes external models, or collects telemetry.
- **No Essay Quality Judgment**: Checks rubric arithmetic, completeness, and quote presence only; it never reads the student essay or evaluates whether a score or comment is fair.
- **Does Not Verify Quote Authenticity**: `ER-004` checks only that `evidenceQuote` is non-empty when `score` is present; it cannot verify whether the quoted text actually appears in the essay.
- **Distinct Row IDs for Multi-Band Criteria**: Assign distinct `criterionNo` values when splitting one dimension across multiple rows, or disable `ER-005`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Basis**: *General Senior High School Chinese Curriculum Standards* and *National College Entrance Examination Grading Work Provisions*

## Extensions & Advanced Usage

- **Require Additional Header Fields**: Add `markedAt` to `ER-006` `fields` in a custom rule pack referenced via `rulesFile`.
- **Per-Call Rule Scoping**: Pass `only` in tool arguments to run specific rules (e.g., `["ER-002", "ER-003"]`) on a single sheet.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-essay-rubric-check` or remove the entry from your profile patch.

## FAQ

**1. How does `ER-003` verify the total score?**  
`ER-003` sums `score` across all criterion rows and compares the sum against header `totalScore` within a `0.01` tolerance; if either is missing or unparseable, the rule records itself in `skipped[]`.

**2. Can `ER-004` detect a fabricated quote?**  
No. Because the plugin does not read the essay text itself, `ER-004` verifies only that the evidence-quote field is populated; human reviewers must verify quote accuracy.

**3. Are rubric sheets uploaded or stored externally?**  
No. All parsing and rule evaluation run locally in memory with no network access or external storage.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-learning-gap-check` and `dsh-review-reply-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->
