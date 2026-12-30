import filingsJson from '../../../filings.json';
import { normalizeFilings } from '../normalize';
import { reconcileFilings } from '../reconcile';
import { validateDataset } from '../validate';
import type { RawDataset } from '../types';

describe('reconcileFilings', () => {
  it('deduplicates S1081 across date formats while retaining both raw records', () => {
    const validated = validateDataset(filingsJson);
    expect(validated.ok).toBe(true);
    if (!validated.ok) {
      return;
    }

    const normalized = normalizeFilings(validated.data);
    const reconciled = reconcileFilings(normalized.filings);

    // Total raw record count preserved
    expect(reconciled.filings).toHaveLength(19);
    expect(reconciled.duplicateGroups).toHaveLength(1);

    const dupMatches = reconciled.filings.filter((f) => f.raw.id === 'S1081');
    expect(dupMatches).toHaveLength(2);
    expect(dupMatches[0]?.lifecycleStatus).toBe('active');
    expect(dupMatches[0]?.raw.filed).toBe('29/10/2019');
    expect(dupMatches[0]?.filedIso).toBe('2019-10-29');
    expect(dupMatches[0]?.tags).toContain('deduplicated');

    expect(dupMatches[1]?.lifecycleStatus).toBe('duplicate');
    expect(dupMatches[1]?.raw.filed).toBe('2019-10-29');
    expect(dupMatches[1]?.filedIso).toBe('2019-10-29');
    expect(dupMatches[1]?.duplicateOfRawIndex).toBe(dupMatches[0]?.rawIndex);
    expect(dupMatches[1]?.tags).toContain('deduplicated');
  });

  it('selects revised S1171 over superseded S1166 and records exact deltas and filing-date gap', () => {
    const validated = validateDataset(filingsJson);
    expect(validated.ok).toBe(true);
    if (!validated.ok) {
      return;
    }

    const normalized = normalizeFilings(validated.data);
    const reconciled = reconcileFilings(normalized.filings);

    expect(reconciled.ambiguousFys).toHaveLength(0);
    expect(reconciled.revisions).toHaveLength(1);

    const rev = reconciled.revisions[0];
    expect(rev).toMatchObject({
      fy: '2021-22',
      activeId: 'S1171',
      supersededId: 'S1166',
      revenueDeltaInr: 1_000_000,
      reportedProfitDeltaInr: -170_000,
      filingDateGapDays: 49,
    });
    expect(rev?.marginDeltaPp).toBeCloseTo(
      (2_980_000 / 41_290_000) * 100 - (3_150_000 / 40_290_000) * 100,
      10,
    );

    const orig = reconciled.filings.find((f) => f.raw.id === 'S1166');
    const revised = reconciled.filings.find((f) => f.raw.id === 'S1171');
    expect(orig?.lifecycleStatus).toBe('superseded');
    expect(orig?.supersededByRawIndex).toBe(revised?.rawIndex);
    expect(orig?.tags).toContain('superseded');
    expect(revised?.lifecycleStatus).toBe('active');
    expect(revised?.tags).toContain('revised');
  });

  it('flags ambiguous multiple Accounts for the same FY as conflicting instead of guessing', () => {
    const dataset: RawDataset = {
      company: 'Renamed Synthetic Pvt Ltd',
      filings: [
        {
          id: 'R901',
          form: 'Accounts',
          filed: '2023-10-10',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'R902',
          form: 'Accounts',
          filed: '2023-11-10',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 120,
          profit: 12,
        },
      ],
    };

    const normalized = normalizeFilings(dataset);
    const reconciled = reconcileFilings(normalized.filings);

    expect(reconciled.revisions).toHaveLength(0);
    expect(reconciled.ambiguousFys).toEqual(['2022-23']);
    expect(reconciled.filings[0]?.lifecycleStatus).toBe('active');
    expect(reconciled.filings[1]?.lifecycleStatus).toBe('active');
    expect(reconciled.filings[0]?.anomalyStatus).toBe('conflicting');
    expect(reconciled.filings[1]?.anomalyStatus).toBe('conflicting');
    expect(reconciled.filings[0]?.evidenceLevel).toBe('missing_conflicting');
    expect(reconciled.filings[0]?.subKind).toBe('conflicting');
  });

  it('reconciles duplicates using renamed IDs and reversed order', () => {
    const dataset: RawDataset = {
      company: 'Other Co',
      filings: [
        {
          id: 'Z555',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'crores',
          revenue: 2.5,
          profit: 0.25,
        },
        {
          id: 'Z555',
          form: 'Accounts',
          filed: '15/10/2022',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 250,
          profit: 25,
        },
      ],
    };

    const normalized = normalizeFilings(dataset);
    const reconciled = reconcileFilings(normalized.filings);

    expect(reconciled.duplicateGroups).toHaveLength(1);
    expect(reconciled.filings[0]?.lifecycleStatus).toBe('active');
    expect(reconciled.filings[1]?.lifecycleStatus).toBe('duplicate');
  });
});
