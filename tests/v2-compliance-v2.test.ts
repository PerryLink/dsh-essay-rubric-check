import { describe, it, expect } from 'vitest';
import { runEssayRubricCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-essay-rubric-check v2 compliance', () => {
  it('flags invalid weight sum and enforces student record offlineOnly guard', () => {
    const res = runEssayRubricCheckV2(
      { docId: 'RUB-1', text: 'Grading rubric', fields: { rubricWeightSum: 90 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
