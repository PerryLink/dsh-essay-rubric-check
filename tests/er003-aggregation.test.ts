import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { resolvePackageFile } from '../src/index.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import { loadRuleset } from '../src/shared/ruleset.ts'

const ruleset = loadRuleset(readFileSync(resolvePackageFile('rules/essay-rubric-check.yaml'), 'utf8'))

const material = (totalScore: string, scores: string[]) => ({
  student: '某某考生',
  rubricVersion: '2026 版',
  totalScore,
  fullScore: String(scores.length * 10),
  rows: scores.map((score, index) => ({
    序号: String(index + 1),
    评分项: `项${index + 1}`,
    分值: '10',
    等级描述: '等级描述',
    得分: score,
    原文定位: '原文',
    评分人: '王老师',
  })),
})

const run = (totalScore: string, scores: string[]) =>
  runCheck(parseMaterial(JSON.stringify(material(totalScore, scores)), 'inline'), ruleset, {
    plugin: 'dsh-essay-rubric-check',
    checkedAt: '2026-12-12T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
  })

const er003 = (totalScore: string, scores: string[]) =>
  run(totalScore, scores).issues.filter((issue) => issue.ruleId === 'ER-003')

describe('ER-003 cross-row score aggregation', () => {
  it('sums three rows against the header total', () => {
    expect(er003('18', ['8', '5', '5'])).toHaveLength(0)
  })

  it('reports a multi-row total mismatch with the summed value', () => {
    const issues = er003('17', ['8', '5', '5'])
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('合计 18')
    expect(issues[0]?.found).toContain('17')
  })

  it('keeps the single-row behavior unchanged', () => {
    expect(er003('18', ['18'])).toHaveLength(0)
    expect(er003('15', ['18'])).toHaveLength(1)
  })
})
