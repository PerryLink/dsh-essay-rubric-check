# Screenshot Storyboard — dsh-essay-rubric-check

> Target viewport: `1440x900` (DSH Desktop light theme, sanitized sample paths, zero personal/PII data).

## Shot 1 — Tool Card & Capability Overview
- **Existing asset**: `docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png`
- **Focus**: Plugin identity, `essay_rubric_check` `R0` read-only tool, 6 YAML rules (`ER-001`–`ER-006`), and offline boundary.

## Shot 2 — Quickstart Sample Audit Output
- **Existing asset**: `docs/assets/quickstart.png`
- **Input sample**: `samples/quickstart/input/ER-001-unsafe.json`
- **Prompt**: "用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"
- **Expected highlights**: 1 `warn` (`ER-001`) and 0 `skipped`, showing row-level localization and structured summary counts.

## Shot 3 — Rubric Verification Workflow Diagram
- **Existing asset**: `docs/assets/dsh-essay-rubric-check-flow-v5-light.svg`
- **Focus**: JSON/YAML rubric ingest (`file`/`material`, `maxBytes`) → bilingual header normalization → `ER-001`–`ER-006` checks → `markdown` / `reportJson` / `summary` / `skipped[]`.
