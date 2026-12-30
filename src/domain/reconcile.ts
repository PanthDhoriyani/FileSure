import { utcDaysBetweenIso } from './normalize';
import type {
  ContextTag,
  DuplicateGroup,
  NormalizedFiling,
  ReconciliationResult,
  RevisionComparison,
} from './types';

const REVISED_NOTE_PATTERN = /\brevised\b/i;

function addTag(tags: readonly ContextTag[], tag: ContextTag): readonly ContextTag[] {
  return tags.includes(tag) ? tags : [...tags, tag];
}

function buildCanonicalPayload(filing: NormalizedFiling): string {
  const { raw } = filing;

  switch (raw.form) {
    case 'Incorporation':
      return JSON.stringify({
        directors: [...raw.directors].sort(),
        capital_inr: raw.capital_inr,
      });
    case 'Accounts':
      return JSON.stringify({
        revenueInr: filing.accounts?.revenueInr ?? raw.revenue,
        reportedProfitInr: filing.accounts?.reportedProfitInr ?? raw.profit,
        note: raw.note ?? '',
      });
    case 'Annual return':
      return JSON.stringify({ shareholders: raw.shareholders });
    case 'Share allotment':
      return JSON.stringify({ shares: raw.shares, raised_inr: raw.raised_inr });
    case 'Loan registered':
    case 'Loan repaid':
      return JSON.stringify({
        lender: raw.lender.trim().toLowerCase(),
        amount_inr: raw.amount_inr,
      });
    case 'Director left':
    case 'Director joined':
      return JSON.stringify({ name: raw.name.trim().toLowerCase() });
  }
}

function buildCanonicalFingerprint(filing: NormalizedFiling): string {
  return [
    filing.raw.id,
    filing.raw.form,
    filing.filedIso ?? filing.raw.filed,
    filing.assignedFy ?? 'null',
    buildCanonicalPayload(filing),
  ].join('|');
}

function isExplicitlyRevised(filing: NormalizedFiling): boolean {
  return filing.raw.form === 'Accounts' && typeof filing.raw.note === 'string' && REVISED_NOTE_PATTERN.test(filing.raw.note);
}

/**
 * Reconciles normalized filings by detecting exact duplicates (after date & INR normalization)
 * and selecting authoritative revised Accounts filings without deleting or mutating raw records.
 *
 * All logic is ID-agnostic and uses Map-based grouping.
 */
export function reconcileFilings(inputFilings: readonly NormalizedFiling[]): ReconciliationResult {
  const working: NormalizedFiling[] = inputFilings.map((f) => ({
    ...f,
    tags: [...f.tags],
  }));

  // 1. Canonical duplicate detection
  const fingerprintGroups = new Map<string, number[]>();
  for (let i = 0; i < working.length; i += 1) {
    const filing = working[i];
    if (!filing) {
      continue;
    }
    const fp = buildCanonicalFingerprint(filing);
    const group = fingerprintGroups.get(fp);
    if (group) {
      group.push(i);
    } else {
      fingerprintGroups.set(fp, [i]);
    }
  }

  const duplicateGroups: DuplicateGroup[] = [];
  for (const [fingerprint, indices] of fingerprintGroups) {
    if (indices.length <= 1) {
      continue;
    }

    const activeIdx = indices[0];
    if (activeIdx === undefined) {
      continue;
    }

    const activeFiling = working[activeIdx];
    if (!activeFiling) {
      continue;
    }

    const duplicateRawIndices: number[] = [];
    const recordIds: string[] = [activeFiling.raw.id];

    working[activeIdx] = {
      ...activeFiling,
      tags: addTag(activeFiling.tags, 'deduplicated'),
    };

    for (let j = 1; j < indices.length; j += 1) {
      const dupIdx = indices[j];
      if (dupIdx === undefined) {
        continue;
      }
      const dupFiling = working[dupIdx];
      if (!dupFiling) {
        continue;
      }

      duplicateRawIndices.push(dupFiling.rawIndex);
      recordIds.push(dupFiling.raw.id);

      working[dupIdx] = {
        ...dupFiling,
        lifecycleStatus: 'duplicate',
        duplicateOfRawIndex: activeFiling.rawIndex,
        tags: addTag(dupFiling.tags, 'deduplicated'),
      };
    }

    duplicateGroups.push({
      fingerprint,
      activeRawIndex: activeFiling.rawIndex,
      duplicateRawIndices,
      recordIds,
    });
  }

  // 2. Revision selection for non-duplicate Accounts sharing the same assigned FY
  const accountsByFy = new Map<string, number[]>();
  for (let i = 0; i < working.length; i += 1) {
    const filing = working[i];
    if (
      !filing ||
      filing.raw.form !== 'Accounts' ||
      filing.lifecycleStatus === 'duplicate' ||
      filing.assignedFy === null ||
      filing.accounts === undefined
    ) {
      continue;
    }

    const existing = accountsByFy.get(filing.assignedFy);
    if (existing) {
      existing.push(i);
    } else {
      accountsByFy.set(filing.assignedFy, [i]);
    }
  }

  const revisions: RevisionComparison[] = [];
  const ambiguousFys: string[] = [];

  for (const [fy, indices] of accountsByFy) {
    if (indices.length <= 1) {
      continue;
    }

    const groupFilings = indices
      .map((idx) => ({ idx, filing: working[idx] }))
      .filter(
        (entry): entry is { idx: number; filing: NormalizedFiling } => entry.filing !== undefined,
      );

    const revisedCandidates = groupFilings.filter((e) => isExplicitlyRevised(e.filing));
    const allHaveValidDates = groupFilings.every((e) => e.filing.filedIso !== null);

    let winner: { idx: number; filing: NormalizedFiling } | null = null;

    if (revisedCandidates.length > 0 && allHaveValidDates) {
      const sortedRevised = [...revisedCandidates].sort((a, b) =>
        (b.filing.filedIso ?? '').localeCompare(a.filing.filedIso ?? ''),
      );
      const topRevised = sortedRevised[0];
      const secondRevised = sortedRevised[1];

      const hasTieAtMaxRevised =
        secondRevised !== undefined &&
        topRevised !== undefined &&
        secondRevised.filing.filedIso === topRevised.filing.filedIso;

      const isStrictlyLaterThanAllOthers =
        topRevised !== undefined &&
        groupFilings
          .filter((e) => e.idx !== topRevised.idx)
          .every((e) => (topRevised.filing.filedIso ?? '') > (e.filing.filedIso ?? ''));

      if (topRevised && !hasTieAtMaxRevised && isStrictlyLaterThanAllOthers) {
        winner = topRevised;
      }
    }

    if (!winner) {
      ambiguousFys.push(fy);
      for (const entry of groupFilings) {
        working[entry.idx] = {
          ...entry.filing,
          anomalyStatus: 'conflicting',
          evidenceLevel: 'missing_conflicting',
          subKind: 'conflicting',
        };
      }
      continue;
    }

    const winnerAccounts = winner.filing.accounts;
    if (!winnerAccounts) {
      continue;
    }

    working[winner.idx] = {
      ...winner.filing,
      lifecycleStatus: 'active',
      tags: addTag(winner.filing.tags, 'revised'),
    };

    const priorEntries = groupFilings
      .filter((e) => e.idx !== winner.idx)
      .sort((a, b) => (a.filing.filedIso ?? '').localeCompare(b.filing.filedIso ?? ''));

    for (const prior of priorEntries) {
      const priorAccounts = prior.filing.accounts;
      if (!priorAccounts) {
        continue;
      }

      working[prior.idx] = {
        ...prior.filing,
        lifecycleStatus: 'superseded',
        supersededByRawIndex: winner.filing.rawIndex,
        tags: addTag(prior.filing.tags, 'superseded'),
      };

      const revenueDeltaInr = winnerAccounts.revenueInr - priorAccounts.revenueInr;
      const reportedProfitDeltaInr =
        winnerAccounts.reportedProfitInr - priorAccounts.reportedProfitInr;
      const marginDeltaPp =
        winnerAccounts.reportedProfitMarginPct !== null &&
        priorAccounts.reportedProfitMarginPct !== null
          ? winnerAccounts.reportedProfitMarginPct - priorAccounts.reportedProfitMarginPct
          : null;
      const filingDateGapDays =
        prior.filing.filedIso !== null && winner.filing.filedIso !== null
          ? utcDaysBetweenIso(prior.filing.filedIso, winner.filing.filedIso)
          : null;

      revisions.push({
        fy,
        activeRawIndex: winner.filing.rawIndex,
        activeId: winner.filing.raw.id,
        supersededRawIndex: prior.filing.rawIndex,
        supersededId: prior.filing.raw.id,
        revenueDeltaInr,
        reportedProfitDeltaInr,
        marginDeltaPp,
        filingDateGapDays,
        provenance: {
          recordIds: [prior.filing.raw.id, winner.filing.raw.id],
          rawIndices: [prior.filing.rawIndex, winner.filing.rawIndex],
          fields: ['financial_year', 'filed', 'unit', 'revenue', 'profit', 'note'],
          details: {
            fy,
            supersededFiledDate: prior.filing.filedIso ?? prior.filing.raw.filed,
            revisedFiledDate: winner.filing.filedIso ?? winner.filing.raw.filed,
            ...(filingDateGapDays !== null ? { filingDateGapDays } : {}),
            revenueDeltaInr,
            reportedProfitDeltaInr,
          },
        },
      });
    }
  }

  return {
    filings: working,
    duplicateGroups,
    revisions,
    ambiguousFys,
  };
}
