import filingsJson from '../../../filings.json';
import { detectAnomalies } from '../anomalies';
import { calculateFinancialMetrics } from '../calculations';
import { normalizeFilings } from '../normalize';
import { reconcileFilings } from '../reconcile';
import { validateDataset } from '../validate';
import type { RawDataset } from '../types';

function computeFor(raw: unknown) {
  const validated = validateDataset(raw);
  if (!validated.ok) {
    throw new Error(`Unexpected validation error: ${JSON.stringify(validated.errors)}`);
  }
  const normalized = normalizeFilings(validated.data);
  const reconciled = reconcileFilings(normalized.filings);
  const anomalies = detectAnomalies(reconciled, validated.warnings);
  return {
    reconciled,
    anomalies,
    calculated: calculateFinancialMetrics(reconciled, anomalies),
  };
}

describe('calculateFinancialMetrics on filings.json', () => {
  it('computes exact latest FY 2024-25 revenue, reported profit, and margin from source INR', () => {
    const { calculated } = computeFor(filingsJson);
    const { headlineMetrics } = calculated;

    // S1266: revenue = 1124.6 lakhs = 112,460,000 INR = ₹11.246 Cr (= ₹112.46 million)
    expect(headlineMetrics.latestRevenueInr.value).toBe(112_460_000);
    expect(headlineMetrics.latestRevenueInr.provenance.recordIds).toEqual(['S1266']);

    // S1266: profit = 102.3 lakhs = 10,230,000 INR = ₹1.023 Cr (= ₹10.23 million)
    expect(headlineMetrics.latestReportedProfitInr.value).toBe(10_230_000);
    expect(headlineMetrics.latestReportedProfitInr.provenance.recordIds).toEqual(['S1266']);

    // Reported profit margin: 10,230,000 / 112,460,000 * 100 ≈ 9.096567%
    expect(headlineMetrics.latestReportedProfitMarginPct.value).toBeCloseTo(
      (10_230_000 / 112_460_000) * 100,
      8,
    );
    expect(headlineMetrics.latestKnownShareholders.value).toBe(5);
    expect(headlineMetrics.latestKnownShareholders.provenance.recordIds).toEqual(['S1205']);
  });

  it('applies targeted eligibility: excludes S1239, retains S1129, dedups S1081, uses S1171 over S1166', () => {
    const { calculated } = computeFor(filingsJson);
    const byFy = new Map(calculated.yearSummaries.map((s) => [s.fy, s]));

    // S1081 counted once
    const fy1819 = byFy.get('2018-19');
    expect(fy1819?.activeAccount?.raw.id).toBe('S1081');
    expect(fy1819?.duplicateAccounts).toHaveLength(1);
    expect(fy1819?.activeAccount?.accounts?.revenueInr).toBe(21_470_000);
    expect(fy1819?.eligibility.status).toBe('eligible');

    // S1129 retained despite FILING_LAG_OUTLIER
    const fy1920 = byFy.get('2019-20');
    expect(fy1920?.activeAccount?.raw.id).toBe('S1129');
    expect(fy1920?.activeAccount?.anomalyStatus).toBe('potential_anomaly');
    expect(fy1920?.eligibility.status).toBe('eligible');
    expect(fy1920?.eligibility.triggeringRuleIds).toContain('FILING_LAG_OUTLIER');
    expect(fy1920?.activeAccount?.accounts?.reportedProfitInr).toBe(-2_260_000);

    // FY 2020-21 missing, never zero
    const fy2021 = byFy.get('2020-21');
    expect(fy2021?.hasAccounts).toBe(false);
    expect(fy2021?.activeAccount).toBeNull();
    expect(fy2021?.eligibility.status).toBe('excluded');
    expect(fy2021?.yoyRevenuePct).toBeNull();

    // S1171 selected over superseded S1166
    const fy2122 = byFy.get('2021-22');
    expect(fy2122?.activeAccount?.raw.id).toBe('S1171');
    expect(fy2122?.supersededAccounts.map((s) => s.raw.id)).toEqual(['S1166']);
    expect(fy2122?.activeAccount?.accounts?.revenueInr).toBe(41_290_000);
    expect(fy2122?.eligibility.status).toBe('eligible');
    expect(fy2122?.yoyRevenuePct).toBeNull(); // Previous FY 2020-21 missing!

    // S1239 excluded from reliable comparisons & selected totals, official value preserved
    const fy2324 = byFy.get('2023-24');
    expect(fy2324?.activeAccount?.raw.id).toBe('S1239');
    expect(fy2324?.activeAccount?.accounts?.revenueInr).toBe(891_000);
    expect(fy2324?.eligibility.status).toBe('excluded');
    expect(fy2324?.eligibility.triggeringRuleIds).toContain('SCALE_OUTLIER_UNIT_CHECK');
    expect(fy2324?.yoyRevenuePct).toBeNull();
    expect(fy2324?.reportedProfitMarginPct?.evidenceLevel).toBe('potential_anomaly');
    expect(fy2324?.reportedProfitMarginPct?.value).toBeCloseTo((77_000 / 891_000) * 100, 8);
  });

  it('computes exact last verified consecutive YoY (+54.52%, FY 2021-22 revised → FY 2022-23)', () => {
    const { calculated } = computeFor(filingsJson);
    const lastYoy = calculated.headlineMetrics.lastVerifiedConsecutiveYoyRevenuePct;

    expect(lastYoy.provenance.fyEndpoints).toEqual(['2021-22', '2022-23']);
    expect(lastYoy.provenance.recordIds).toEqual(['S1171', 'S1204']);
    expect(lastYoy.value).toBeCloseTo(((63_800_000 - 41_290_000) / 41_290_000) * 100, 8);
    expect(Number(lastYoy.value?.toFixed(2))).toBe(54.52);

    // Consecutive YoY on negative reported profit base returns null with explanation
    const byFy = new Map(calculated.yearSummaries.map((s) => [s.fy, s]));
    const fy1718ProfitYoy = byFy.get('2017-18')?.yoyReportedProfitPct;
    expect(fy1718ProfitYoy?.value).toBeNull();
    expect(fy1718ProfitYoy?.notMeaningfulReason?.toLowerCase()).toContain('negative');
  });

  it('computes exact "Sum of 7 Selected Reported FYs" (₹27.033 Cr rev, ₹1.827 Cr profit)', () => {
    const { calculated } = computeFor(filingsJson);
    const summary = calculated.expandedMetrics.selectedFysSummary;

    expect(summary.label).toBe('Sum of 7 Selected Reported FYs');
    expect(summary.includedFys).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2021-22',
      '2022-23',
      '2024-25',
    ]);
    expect(summary.excludedFys.map((e) => e.fy)).toEqual(['2020-21', '2023-24']);
    expect(summary.revenueInr.value).toBe(270_330_000);
    expect(summary.reportedProfitInr.value).toBe(18_270_000);
    expect(summary.aggregateMarginPct.value).toBeCloseTo((18_270_000 / 270_330_000) * 100, 8);
    expect(summary.revenueInr.caveat?.toLowerCase()).toContain('not lifetime revenue');
    expect(summary.revenueInr.provenance.recordIds).toEqual([
      'S1014',
      'S1042',
      'S1081',
      'S1129',
      'S1171',
      'S1204',
      'S1266',
    ]);
  });

  it('computes exact two-year revenue bridge (FY 2022-23 → FY 2024-25: +76.27%, +32.77% ann.)', () => {
    const { calculated } = computeFor(filingsJson);
    const { twoYearRevenueBridgePct, twoYearRevenueBridgeAnnualizedPct } =
      calculated.expandedMetrics;

    expect(twoYearRevenueBridgePct.provenance.fyEndpoints).toEqual(['2022-23', '2024-25']);
    expect(twoYearRevenueBridgePct.value).toBeCloseTo(
      ((112_460_000 - 63_800_000) / 63_800_000) * 100,
      8,
    );
    expect(Number(twoYearRevenueBridgePct.value?.toFixed(2))).toBe(76.27);

    expect(twoYearRevenueBridgeAnnualizedPct.value).toBeCloseTo(
      ((112_460_000 / 63_800_000) ** 0.5 - 1) * 100,
      8,
    );
    expect(Number(twoYearRevenueBridgeAnnualizedPct.value?.toFixed(2))).toBe(32.77);
    expect(twoYearRevenueBridgePct.caveat?.toLowerCase()).toContain(
      'not evidence of uninterrupted annual growth',
    );
  });

  it('computes reference-only endpoint CAGRs in expandedMetrics only (42.04% rev, 58.34% profit)', () => {
    const { calculated } = computeFor(filingsJson);
    const { endpointRevenueCagrFullFyPct, endpointProfitCagrFullFyPct } =
      calculated.expandedMetrics;

    // Excluded from headlineMetrics
    expect(Object.keys(calculated.headlineMetrics)).not.toContain('endpointRevenueCagrFullFyPct');
    expect(Object.keys(calculated.headlineMetrics)).not.toContain('selectedFysSummary');

    expect(endpointRevenueCagrFullFyPct.provenance.fyEndpoints).toEqual(['2017-18', '2024-25']);
    expect(endpointRevenueCagrFullFyPct.provenance.inputs.elapsedIntervals).toBe(7);
    expect(endpointRevenueCagrFullFyPct.value).toBeCloseTo(
      ((112_460_000 / 9_640_000) ** (1 / 7) - 1) * 100,
      8,
    );
    expect(Number(endpointRevenueCagrFullFyPct.value?.toFixed(2))).toBe(42.04);

    expect(endpointProfitCagrFullFyPct.value).toBeCloseTo(
      ((10_230_000 / 410_000) ** (1 / 7) - 1) * 100,
      8,
    );
    expect(Number(endpointProfitCagrFullFyPct.value?.toFixed(2))).toBe(58.34);

    expect(endpointRevenueCagrFullFyPct.label.toLowerCase()).toContain('reference-only');
    expect(endpointRevenueCagrFullFyPct.caveat?.toLowerCase()).toContain('conceal');
  });

  it('handles zero revenue and zero/negative reported profit gracefully on synthetic data', () => {
    const synthetic: RawDataset = {
      company: 'Zero Edge Co',
      filings: [
        {
          id: 'Z1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'rupees',
          revenue: 0,
          profit: 0,
        },
        {
          id: 'Z2',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'rupees',
          revenue: 500_000,
          profit: -100_000,
        },
        {
          id: 'Z3',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'rupees',
          revenue: 750_000,
          profit: 50_000,
        },
      ],
    };

    const { calculated } = computeFor(synthetic);
    const byFy = new Map(calculated.yearSummaries.map((s) => [s.fy, s]));

    expect(byFy.get('2021-22')?.reportedProfitMarginPct?.value).toBeNull();
    expect(byFy.get('2022-23')?.yoyRevenuePct?.value).toBeNull(); // prior rev === 0
    expect(byFy.get('2022-23')?.yoyReportedProfitPct?.value).toBeNull(); // prior profit === 0
    expect(byFy.get('2023-24')?.yoyRevenuePct?.value).toBeCloseTo(50, 8);
    expect(byFy.get('2023-24')?.yoyReportedProfitPct?.value).toBeNull(); // prior profit < 0
    expect(calculated.expandedMetrics.endpointProfitCagrFullFyPct.value).toBeNull();
  });
});
