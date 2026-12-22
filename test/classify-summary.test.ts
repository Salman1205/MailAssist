import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addTotals, countOutcomes, describeClassifyRun, EMPTY_TOTALS } from '../lib/classify-summary';

test('counts each outcome separately', () => {
  const totals = countOutcomes(['classified', 'unmatched', 'classified', 'failed', 'skipped']);
  assert.deepEqual(totals, { processed: 5, classified: 2, unmatched: 1, skipped: 1, failed: 1 });
  assert.equal(EMPTY_TOTALS.processed, 0);
});

test('adds batches together', () => {
  const batch = countOutcomes(['classified', 'unmatched']);
  assert.deepEqual(addTotals(batch, batch), { processed: 4, classified: 2, unmatched: 2, skipped: 0, failed: 0 });
});

test('reports results, leftovers and the reason nothing happened', () => {
  const days = 30;
  assert.equal(describeClassifyRun(countOutcomes(['classified']), { days }), '1 of 1 ticket classified.');
  assert.match(describeClassifyRun(countOutcomes(['classified', 'unmatched']), { days, more: true }), /^1 of 2 tickets classified, 1 matched no workstream\. More tickets/);
  assert.match(describeClassifyRun(countOutcomes(['failed']), { days }), /0 of 1 ticket classified, 1 failed/);
  assert.match(describeClassifyRun(EMPTY_TOTALS, { days: 7 }), /last 7 days/);
  assert.match(describeClassifyRun(EMPTY_TOTALS, { days, reason: 'no_departments' }), /Create a workstream/);
  assert.match(describeClassifyRun(EMPTY_TOTALS, { days, reason: 'ai_disabled' }), /turned off/);
});
