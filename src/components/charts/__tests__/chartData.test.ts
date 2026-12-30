import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { buildFinancialChartSeries } from '../chartData';

function getReport() {
  const res = buildCompanyIntelligenceReport(filingsJson);
  if (!res.ok) {
    throw new Error('Expected valid filings.json report');
  }
  return res.report;
}

describe('buildFinancialChartSeries', () => {
  it('maps all 9 FYs cleanly in ₹ Crores and scales accurately in ₹ Lakhs', () => {
    const report = getReport();
    const cr = buildFinancialChartSeries(report, 'crores');
    const lk = buildFinancialChartSeries(report, 'lakhs');

    expect(cr.points).toHaveLength(9);
    expect(cr.unitLong).toBe('₹ Crores');
    expect(lk.unitLong).toBe('₹ Lakhs');

    const crLatest = cr.points.find((p) => p.fy === '2024-25');
    const lkLatest = lk.points.find((p) => p.fy === '2024-25');
    expect(crLatest?.revenueDisplay).toBeCloseTo(11.246, 6);
    expect(crLatest?.reportedProfitDisplay).toBeCloseTo(1.023, 6);
    expect(lkLatest?.revenueDisplay).toBeCloseTo(1124.6, 6);
    expect(lkLatest?.reportedProfitDisplay).toBeCloseTo(102.3, 6);
    expect(crLatest?.sourceId).toBe('S1266');
  });

  it('retains S1239 official lakhs values, marks potential anomaly, and breaks trend lines', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'lakhs');
    const s1239 = series.points.find((p) => p.fy === '2023-24');

    expect(s1239).toBeDefined();
    expect(s1239?.isScaleAnomaly).toBe(true);
    expect(s1239?.evidenceLevel).toBe('potential_anomaly');
    expect(s1239?.sourceId).toBe('S1239');
    expect(s1239?.rawUnit).toBe('lakhs');
    expect(s1239?.rawRevenue).toBe(8.91);
    expect(s1239?.rawProfit).toBe(0.77);
    expect(s1239?.revenueDisplay).toBeCloseTo(8.91, 6);
    expect(s1239?.reportedProfitDisplay).toBeCloseTo(0.77, 6);

    // Trend lines MUST be broken around S1239 (isolated marker only)
    expect(s1239?.reportedProfitLineValue).toBeNull();
    expect(s1239?.flaggedProfitValue).toBeCloseTo(0.77, 6);
    expect(s1239?.marginLineValue).toBeNull();
    expect(s1239?.flaggedMarginValue).toBeCloseTo((77_000 / 891_000) * 100, 6);
    expect(s1239?.anomalyNote).toBe(
      'Potential anomaly — source reports lakhs; unit interpretation requires verification.',
    );
    expect(s1239?.relatedFindingId).toBeTruthy();
  });

  it('represents missing FY 2020–21 as null (never zero) with zero connected trend', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'crores');
    const fy2021 = series.points.find((p) => p.fy === '2020-21');

    expect(fy2021?.isMissing).toBe(true);
    expect(fy2021?.revenueInr).toBeNull();
    expect(fy2021?.revenueDisplay).toBeNull();
    expect(fy2021?.reportedProfitInr).toBeNull();
    expect(fy2021?.reportedProfitLineValue).toBeNull();
    expect(fy2021?.marginPct).toBeNull();
    expect(fy2021?.marginLineValue).toBeNull();
    expect(fy2021?.anomalyNote).toBe('Missing accounts filing — not treated as zero.');
    expect(fy2021?.filingsDatedInMissingFy).toEqual(['S1129', 'S1130', 'S1131']);
  });

  it('preserves negative reported profit/margin, revised S1171, and first reported FY', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'crores');

    const fy1617 = series.points.find((p) => p.fy === '2016-17');
    expect(fy1617?.isFirstReportedFy).toBe(true);
    expect(fy1617?.isNegativeProfit).toBe(true);
    expect(fy1617?.isNegativeMargin).toBe(true);
    expect(fy1617?.axisLabel).toBe('2016–17*');

    const fy1920 = series.points.find((p) => p.fy === '2019-20');
    expect(fy1920?.isNegativeProfit).toBe(true);
    expect(fy1920?.isNegativeMargin).toBe(true);
    expect(fy1920?.isFilingLagOnly).toBe(true);
    // S1129 remains on the continuous profit/margin trend line (timing does not break figures)
    expect(fy1920?.reportedProfitLineValue).toBeCloseTo(-0.226, 6);

    const fy2122 = series.points.find((p) => p.fy === '2021-22');
    expect(fy2122?.isRevised).toBe(true);
    expect(fy2122?.sourceId).toBe('S1171');
    expect(fy2122?.revenueInr).toBe(41_290_000);
    expect(fy2122?.revisionNote).toContain('S1166');
  });

  it('does not mutate the source report', () => {
    const report = getReport();
    const before = JSON.stringify(report);
    buildFinancialChartSeries(report, 'crores');
    buildFinancialChartSeries(report, 'lakhs');
    expect(JSON.stringify(report)).toBe(before);
  });
});
