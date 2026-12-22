/**
 * Turns auto-classify counts into the message shown to the user.
 */

export type ClassifyOutcome = 'classified' | 'unmatched' | 'skipped' | 'failed';

/** Why a run did nothing at all. */
export type ClassifyBlockedReason = 'ai_disabled' | 'no_departments';

export interface ClassifyTotals {
  processed: number;
  classified: number;
  unmatched: number;
  skipped: number;
  failed: number;
}

export const EMPTY_TOTALS: ClassifyTotals = { processed: 0, classified: 0, unmatched: 0, skipped: 0, failed: 0 };

export function countOutcomes(outcomes: readonly ClassifyOutcome[]): ClassifyTotals {
  return outcomes.reduce<ClassifyTotals>(
    (totals, outcome) => ({ ...totals, processed: totals.processed + 1, [outcome]: totals[outcome] + 1 }),
    EMPTY_TOTALS
  );
}

export function addTotals(a: ClassifyTotals, b: ClassifyTotals): ClassifyTotals {
  return {
    processed: a.processed + b.processed,
    classified: a.classified + b.classified,
    unmatched: a.unmatched + b.unmatched,
    skipped: a.skipped + b.skipped,
    failed: a.failed + b.failed,
  };
}

export function describeClassifyRun(
  totals: ClassifyTotals,
  options: { days: number; more?: boolean; reason?: ClassifyBlockedReason }
): string {
  if (options.reason === 'ai_disabled') return 'AI automation is turned off, so no tickets were classified.';
  if (options.reason === 'no_departments') return 'Create a workstream first, then run Auto-Classify again.';
  if (totals.processed === 0) return `No new tickets to classify from the last ${options.days} days.`;

  const parts = [`${totals.classified} of ${totals.processed} ticket${totals.processed === 1 ? '' : 's'} classified`];
  if (totals.unmatched > 0) parts.push(`${totals.unmatched} matched no workstream`);
  if (totals.skipped > 0) parts.push(`${totals.skipped} skipped (AI classification is turned off or not set up)`);
  if (totals.failed > 0) parts.push(`${totals.failed} failed`);
  return `${parts.join(', ')}.${options.more ? ' More tickets are waiting: run it again to continue.' : ''}`;
}
