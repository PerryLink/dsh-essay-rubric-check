import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { resolvePackageFile } from '../src/index.ts'
import { parseMaterial, runCheck, TOOL_NAME } from '../src/model.ts'
import { loadRuleset } from '../src/shared/ruleset.ts'

// The quickstart golden is a real tool result, not a hand-written expectation.
// This test holds the committed golden to the current implementation so a
// behaviour change (for example ER-003 switching from "always skipped" to
// summing the row scores) cannot silently drift away from the sample result
// documented in the five READMEs.
const sample = readFileSync(resolvePackageFile('samples/quickstart/input/ER-001-unsafe.json'), 'utf8')
const golden = JSON.parse(readFileSync(resolvePackageFile('samples/quickstart/expected/result.json'), 'utf8'))
const ruleset = loadRuleset(readFileSync(resolvePackageFile('rules/essay-rubric-check.yaml'), 'utf8'))

describe('quickstart golden', () => {
  it('matches the committed golden result', () => {
    const report = runCheck(parseMaterial(sample, 'inline'), ruleset, {
      plugin: TOOL_NAME,
      checkedAt: '2026-12-13T00:00:00.000Z',
      disabledRules: [],
      onlyRules: [],
    })
    expect({
      tool: TOOL_NAME,
      issueCount: report.issues.length,
      summary: report.summary,
      skippedCount: report.skipped.length,
    }).toEqual(golden)
  })
})
