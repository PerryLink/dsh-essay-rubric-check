# Essay rubric check (`dsh-essay-rubric-check`)

An offline, read-only DeepSeek Harness plugin for curriculum specialists, teachers, and grading panels. It reads a JSON or YAML essay grading rubric sheet (student header plus per-criterion rows) and evaluates `ER-001` through `ER-006` in `rules/essay-rubric-check.yaml` for criterion completeness, per-item score ceilings, row-to-total score arithmetic, evidence quote presence, unique criterion numbers, and header declarations.

![dsh-essay-rubric-check tool card screenshot](assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## When to Use

- **Score ceiling & total arithmetic checks (`ER-002`, `ER-003`)**: Verifies `score <= maxScore` and sums item scores against header `totalScore` within a `0.01` tolerance, reporting unrunnable cases transparently in `skipped[]`.
- **Completeness & evidence-quote audit (`ER-001`, `ER-004`, `ER-005`, `ER-006`)**: Checks criterion/level descriptions, `evidenceQuote` presence on scored items, unique `criterionNo`, and student/rubric-version headers.
- **Customizable institutional rubrics**: All 6 rules live in `rules/essay-rubric-check.yaml` with load-time citation and severity-cap enforcement (`derived-from-principle` capped at `warn`).

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/ER-001-unsafe.json`)*

![Quickstart run screenshot](assets/quickstart.png)

## Tools Included

| Tool | Permission Level | Purpose |
| :--- | :--- | :--- |
| `essay_rubric_check` | `R0` (Read-only) | Reads a JSON/YAML essay rubric via `file` or `material` and returns a `markdown` report, `reportJson`, `summary`, and `skipped[]` |

## Permissions & Security Boundaries

- **Read-only & offline**: `network: false`, `writes: []`, `external: []`; never modifies originals, uploads sheets, or caches copies.
- **No essay quality judgment**: Checks rubric arithmetic, completeness, and quote presence only; it never reads the student essay or verifies whether an evidence quote is authentic.
- **Multi-band criteria**: Assign distinct `criterionNo` values when splitting one dimension across multiple rows, or disable `ER-005`.
