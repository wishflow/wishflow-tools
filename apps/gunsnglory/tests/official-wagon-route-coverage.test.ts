import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectOfficialWagonRouteCoverage } from './helpers/official-wagon-route-coverage';

test('official covered-wagon and stagecoach requests map to all formal routes', () => {
  const coverage = inspectOfficialWagonRouteCoverage();

  assert.equal(coverage.officialStageCount, 45);
  assert.deepEqual(coverage.missingScenarioIds, []);
  assert.equal(coverage.requestPoolRowCount, 848);
  assert.equal(coverage.uniqueRequestCaseCount, 329);
  assert.equal(coverage.missingRouteCaseCount, 0);
  assert.equal(coverage.branchCases.length, 211);
  assert.deepEqual(coverage.regionCounts, {
    'new-mexico': { uniqueRequestCaseCount: 50, branchCaseCount: 24 },
    mississippi: { uniqueRequestCaseCount: 84, branchCaseCount: 68 },
    oregon: { uniqueRequestCaseCount: 86, branchCaseCount: 48 },
    'dakota-nevada': { uniqueRequestCaseCount: 109, branchCaseCount: 71 },
  });
});
