import filingsJson from '../../../filings.json';
import { buildCompanyIntelligenceReport } from '../pipeline';
import type { RawFilingRecord } from '../types';

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

describe('buildCompanyIntelligenceReport pipeline', () => {
  it('produces a complete, deterministic report for filings.json without mutating input', () => {
    const frozen = deepFreeze(structuredClone(filingsJson));
    const snapshotBefore = JSON.stringify(frozen);

    const run1 = buildCompanyIntelligenceReport(frozen);
    const run2 = buildCompanyIntelligenceReport(frozen);

    expect(JSON.stringify(frozen)).toBe(snapshotBefore);
    expect(run1).toEqual(run2);
    expect(run1.ok).toBe(true);
    if (!run1.ok) {
      return;
    }

    const { report } = run1;
    expect(run1.status).toBe('valid');
    expect(report.company).toBe('Tarangini Packaging Private Limited');
    expect(report.isFictionalDataset).toBe(true);
    expect(report.filingCountRaw).toBe(19);
    expect(report.uniqueFilingIdCount).toBe(18);
    expect(report.yearSummaries).toHaveLength(9);

    // Capital & share allotment kept strictly separate
    expect(report.equityDisclosures.initialCapitalFiling?.capitalInr).toBe(100_000);
    expect(report.equityDisclosures.shareAllotments).toHaveLength(1);
    expect(report.equityDisclosures.shareAllotments[0]).toMatchObject({
      shares: 15_000,
      raisedInr: 4_500_000,
      impliedIssuePriceInr: 300,
    });
    expect(Object.keys(report.equityDisclosures)).not.toContain('totalEquityInr');

    // Loan disclosures preserve conflict without asserting zero debt
    expect(report.loanDisclosures.hasFilingDateConflict).toBe(true);
    expect(report.loanDisclosures.debtStatusCaveat.toLowerCase()).toContain('never assumed to be zero');

    // Every timeline event carries dateRole: 'filing_date' and explicit Filed: display
    for (const ev of report.timelineEvents) {
      expect(ev.dateRole).toBe('filing_date');
      if (ev.category !== 'gap') {
        expect(ev.dateDisplay.startsWith('Filed: ')).toBe(true);
      }
    }

    // Complete provenance on every headline and expanded metric
    const keyMetrics = [
      report.headlineMetrics.latestRevenueInr,
      report.headlineMetrics.latestReportedProfitInr,
      report.headlineMetrics.latestReportedProfitMarginPct,
      report.headlineMetrics.lastVerifiedConsecutiveYoyRevenuePct,
      report.headlineMetrics.latestKnownShareholders,
      report.expandedMetrics.selectedFysSummary.revenueInr,
      report.expandedMetrics.selectedFysSummary.reportedProfitInr,
      report.expandedMetrics.twoYearRevenueBridgePct,
      report.expandedMetrics.twoYearRevenueBridgeAnnualizedPct,
      report.expandedMetrics.endpointRevenueCagrFullFyPct,
      report.expandedMetrics.endpointProfitCagrFullFyPct,
    ];
    for (const metric of keyMetrics) {
      expect(metric.provenance.formula.length).toBeGreaterThan(0);
      expect(metric.provenance.recordIds.length).toBeGreaterThan(0);
      expect(metric.provenance.eligibilityNote.length).toBeGreaterThan(0);
    }
  });

  it('handles empty filings array gracefully', () => {
    const result = buildCompanyIntelligenceReport({
      company: 'Empty Co Pvt Ltd',
      filings: [],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('empty');
    expect(result.report.filingCountRaw).toBe(0);
    expect(result.report.yearSummaries).toHaveLength(0);
    expect(result.report.headlineMetrics.latestRevenueInr.value).toBeNull();
  });

  it('returns structured failure outcomes for invalid root, invalid filing, and normalization error', () => {
    expect(buildCompanyIntelligenceReport(null)).toMatchObject({
      ok: false,
      status: 'invalid_root',
    });

    expect(
      buildCompanyIntelligenceReport({
        company: 'Bad Filing Co',
        filings: [{ id: 'B1', form: 'Invalid', filed: '2024-01-01', financial_year: null }],
      }),
    ).toMatchObject({
      ok: false,
      status: 'invalid_filing',
    });

    expect(
      buildCompanyIntelligenceReport({
        company: 'Fractional Co',
        filings: [
          {
            id: 'F1',
            form: 'Accounts',
            filed: '2024-10-15',
            financial_year: '2023-24',
            unit: 'rupees',
            revenue: 100.5,
            profit: 10,
          },
        ],
      }),
    ).toMatchObject({
      ok: false,
      status: 'normalization_error',
    });
  });

  it('preserves unexpected fields as valid_with_warnings status', () => {
    const result = buildCompanyIntelligenceReport({
      company: 'Warn Co',
      extra_root_key: 'keep-me',
      filings: [
        {
          id: 'W1',
          form: 'Annual return',
          filed: '2024-11-01',
          financial_year: '2023-24',
          shareholders: 3,
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('valid_with_warnings');
    expect(result.report.validationWarnings.some((w) => w.field === 'extra_root_key')).toBe(true);
  });

  it('processes a large synthetic filing history cleanly and measures runtime', () => {
    const syntheticFilings: RawFilingRecord[] = [];
    for (let i = 0; i < 60; i += 1) {
      const startYear = 1970 + i;
      const fy = `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
      syntheticFilings.push({
        id: `SYN-A-${i}`,
        form: 'Accounts',
        filed: `${startYear + 1}-10-28`,
        financial_year: fy,
        unit: 'lakhs',
        revenue: 100 + i * 5,
        profit: 10 + i,
      });
      syntheticFilings.push({
        id: `SYN-AR-${i}`,
        form: 'Annual return',
        filed: `${startYear + 1}-11-28`,
        financial_year: fy,
        shareholders: 2 + (i % 5),
      });
    }

    const start = performance.now();
    const result = buildCompanyIntelligenceReport({
      company: 'Long History Synthetic Ltd',
      filings: syntheticFilings,
    });
    const elapsedMs = performance.now() - start;

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.report.filingCountRaw).toBe(120);
    expect(result.report.yearSummaries).toHaveLength(60);
    expect(elapsedMs).toBeGreaterThanOrEqual(0);
  });
});
