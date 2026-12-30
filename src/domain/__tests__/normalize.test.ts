import filingsJson from '../../../filings.json';
import { deriveIndianFinancialYear, normalizeFilings } from '../normalize';
import { validateDataset } from '../validate';
import type { RawDataset } from '../types';

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

describe('deriveIndianFinancialYear', () => {
  it('applies April–March Indian FY boundaries accurately including century wrap', () => {
    expect(deriveIndianFinancialYear('2020-03-31')).toBe('2019-20');
    expect(deriveIndianFinancialYear('2020-04-01')).toBe('2020-21');
    expect(deriveIndianFinancialYear('2016-07-11')).toBe('2016-17');
    expect(deriveIndianFinancialYear('2019-02-15')).toBe('2018-19');
    expect(deriveIndianFinancialYear('1999-12-31')).toBe('1999-00');
    expect(deriveIndianFinancialYear('2000-03-31')).toBe('1999-00');
    expect(deriveIndianFinancialYear('2000-04-01')).toBe('2000-01');
  });
});

describe('normalizeFilings', () => {
  it('normalizes filings.json dates, FYs, and INR values without mutating the source', () => {
    const validated = validateDataset(filingsJson);
    expect(validated.ok).toBe(true);
    if (!validated.ok) {
      return;
    }

    const frozen = deepFreeze(structuredClone(validated.data));
    const snapshotBefore = JSON.stringify(frozen);

    const result = normalizeFilings(frozen);

    expect(result.errors).toHaveLength(0);
    expect(result.filings).toHaveLength(19);
    expect(JSON.stringify(frozen)).toBe(snapshotBefore);

    // Non-ISO DD/MM/YYYY date normalized while raw string & format preserved
    const dmyEntry = result.filings[6];
    expect(dmyEntry?.raw.filed).toBe('29/10/2019');
    expect(dmyEntry?.filedFormat).toBe('dmy');
    expect(dmyEntry?.filedIso).toBe('2019-10-29');
    expect(dmyEntry?.hasValidFilingDate).toBe(true);

    // Null financial_year preserved verbatim; inferredFy derived separately
    const incorp = result.filings[0];
    expect(incorp?.assignedFy).toBeNull();
    expect(incorp?.inferredFy).toBe('2016-17');
    expect(incorp?.raw.financial_year).toBeNull();
    expect(incorp?.tags).toContain('inferred_fy');

    // Mixed units converted into safe integer INR with raw preserved
    const croresEntry = result.filings[15];
    expect(croresEntry?.accounts).toEqual({
      rawRevenue: 6.38,
      rawReportedProfit: 0.54,
      rawUnit: 'crores',
      revenueInr: 63_800_000,
      reportedProfitInr: 5_400_000,
      reportedProfitMarginPct: (5_400_000 / 63_800_000) * 100,
    });

    const lakhsSmall = result.filings[17];
    expect(lakhsSmall?.accounts?.rawUnit).toBe('lakhs');
    expect(lakhsSmall?.accounts?.revenueInr).toBe(891_000);
    expect(lakhsSmall?.accounts?.reportedProfitInr).toBe(77_000);

    // Lifecycle & anomaly status start cleanly separated
    expect(lakhsSmall?.lifecycleStatus).toBe('active');
    expect(lakhsSmall?.anomalyStatus).toBe('none');
    expect(lakhsSmall?.evidenceLevel).toBe('verified');
  });

  it('preserves invalid or unrecognized dates without inventing replacements', () => {
    const dataset: RawDataset = {
      company: 'Synthetic Co',
      filings: [
        {
          id: 'A1',
          form: 'Director joined',
          filed: '2021-02-29',
          financial_year: null,
          name: 'Sample Name',
        },
        {
          id: 'A2',
          form: 'Director left',
          filed: 'Not-A-Date',
          financial_year: null,
          name: 'Sample Name',
        },
      ],
    };

    const result = normalizeFilings(dataset);

    expect(result.filings[0]?.raw.filed).toBe('2021-02-29');
    expect(result.filings[0]?.filedIso).toBeNull();
    expect(result.filings[0]?.hasValidFilingDate).toBe(false);
    expect(result.filings[0]?.inferredFy).toBeNull();
    expect(result.filings[0]?.assignedFy).toBeNull();

    expect(result.filings[1]?.raw.filed).toBe('Not-A-Date');
    expect(result.filings[1]?.filedFormat).toBe('unrecognized');
    expect(result.filings[1]?.filedIso).toBeNull();
    expect(result.filings[1]?.inferredFy).toBeNull();
  });

  it('surfaces monetary conversion errors instead of rounding or coercing to zero', () => {
    const dataset: RawDataset = {
      company: 'Synthetic Co',
      filings: [
        {
          id: 'A3',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'rupees',
          revenue: 100.5,
          profit: 10,
        },
      ],
    };

    const result = normalizeFilings(dataset);

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({
      recordIndex: 0,
      recordId: 'A3',
      field: 'revenue',
    });
    expect(result.filings[0]?.accounts).toBeUndefined();
  });

  it('does not overwrite assigned financial_year with filing-date-derived FY', () => {
    const dataset: RawDataset = {
      company: 'Synthetic Co',
      filings: [
        {
          id: 'A4',
          form: 'Accounts',
          filed: '2021-01-12',
          financial_year: '2019-20',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
      ],
    };

    const result = normalizeFilings(dataset);
    expect(result.filings[0]?.assignedFy).toBe('2019-20');
    expect(result.filings[0]?.inferredFy).toBeNull();
    expect(result.filings[0]?.tags).not.toContain('inferred_fy');
  });
});
