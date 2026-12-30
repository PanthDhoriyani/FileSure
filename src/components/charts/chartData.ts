import type {
  CompanyIntelligenceReport,
  DisplayUnit,
  EvidenceLevel,
  MissingConflictKind,
  MonetaryUnit,
} from '../../domain/types';
import { formatFyLabel } from '../../utils/format';

export interface FinancialChartPoint {
  readonly fy: string;
  readonly fyLabel: string;
  readonly shortFy: string;
  readonly axisLabel: string;
  readonly isFirstReportedFy: boolean;
  readonly isMissing: boolean;
  readonly isRevised: boolean;
  readonly isScaleAnomaly: boolean;
  readonly isFilingLagOnly: boolean;
  readonly isNegativeProfit: boolean;
  readonly isNegativeMargin: boolean;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly sourceId: string | null;
  readonly rawRevenue: number | null;
  readonly rawProfit: number | null;
  readonly rawUnit: MonetaryUnit | null;
  readonly revenueInr: number | null;
  readonly reportedProfitInr: number | null;
  /** Official scaled revenue (never overwritten with hypothetical unit). `null` when missing. */
  readonly revenueDisplay: number | null;
  /** Official scaled reported profit for tooltip display. `null` when missing. */
  readonly reportedProfitDisplay: number | null;
  /** Reported profit series for continuous trend line — `null` on missing AND flagged scale-anomaly FYs. */
  readonly reportedProfitLineValue: number | null;
  /** Isolated amber marker value for flagged scale-anomaly FYs only. */
  readonly flaggedProfitValue: number | null;
  /** Pipeline-derived Reported profit margin (%) for tooltip display. */
  readonly marginPct: number | null;
  /** Margin trend line series — `null` on missing AND flagged scale-anomaly FYs. */
  readonly marginLineValue: number | null;
  /** Isolated amber marker value for flagged scale-anomaly margin only. */
  readonly flaggedMarginValue: number | null;
  readonly anomalyNote: string | null;
  readonly revisionNote: string | null;
  readonly relatedFindingId: string | null;
  readonly filingsDatedInMissingFy: readonly string[];
}

export interface FinancialChartSeries {
  readonly displayUnit: DisplayUnit;
  readonly unitShort: string;
  readonly unitLong: string;
  readonly points: readonly FinancialChartPoint[];
  readonly missingFyLabels: readonly string[];
  readonly scaleAnomalyPoints: readonly FinancialChartPoint[];
  readonly hasFirstReportedFy: boolean;
  readonly hasRevisedFy: boolean;
  readonly hasNegativeProfit: boolean;
  readonly hasNegativeMargin: boolean;
}

function toDisplayScale(valueInr: number, unit: DisplayUnit): number {
  return unit === 'crores' ? valueInr / 10_000_000 : valueInr / 100_000;
}

function toShortFy(fy: string): string {
  const parts = fy.split('-');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return fy;
  }
  return `${parts[0].slice(2)}–${parts[1]}`;
}

/**
 * Adapts a `CompanyIntelligenceReport` into Recharts-ready series without
 * recalculating financial figures, inventing missing values, or overriding official units.
 *
 * Key safeguards:
 * - Missing FYs remain `null` (never `0`) so lines break across gaps.
 * - Scale-anomaly FYs (e.g. S1239) preserve official reported values in bars/tooltips/markers
 *   while breaking continuous profit and margin trend lines around the flagged point.
 */
export function buildFinancialChartSeries(
  report: CompanyIntelligenceReport,
  displayUnit: DisplayUnit,
): FinancialChartSeries {
  const unitShort = displayUnit === 'crores' ? 'Cr' : 'L';
  const unitLong = displayUnit === 'crores' ? '₹ Crores' : '₹ Lakhs';

  const points: FinancialChartPoint[] = report.yearSummaries.map((summary) => {
    const active = summary.activeAccount;
    const accounts = active?.accounts;
    const isMissing = !summary.hasAccounts || !active || !accounts;
    const isFirstReportedFy = summary.tags.includes('first_reported_fy');
    const isRevised = summary.tags.includes('revised');
    const isScaleAnomaly = summary.eligibility.triggeringRuleIds.includes(
      'SCALE_OUTLIER_UNIT_CHECK',
    );
    const isFilingLagOnly =
      !isScaleAnomaly && summary.eligibility.triggeringRuleIds.includes('FILING_LAG_OUTLIER');

    const revenueInr = isMissing ? null : accounts.revenueInr;
    const reportedProfitInr = isMissing ? null : accounts.reportedProfitInr;
    const revenueDisplay = revenueInr !== null ? toDisplayScale(revenueInr, displayUnit) : null;
    const reportedProfitDisplay =
      reportedProfitInr !== null ? toDisplayScale(reportedProfitInr, displayUnit) : null;

    const marginPct = isMissing ? null : (summary.reportedProfitMarginPct?.value ?? null);

    // Break continuous trend lines at BOTH missing FYs and flagged scale-anomaly FYs.
    const breakTrendLine = isMissing || isScaleAnomaly;
    const reportedProfitLineValue = breakTrendLine ? null : reportedProfitDisplay;
    const flaggedProfitValue = !isMissing && isScaleAnomaly ? reportedProfitDisplay : null;
    const marginLineValue = breakTrendLine ? null : marginPct;
    const flaggedMarginValue = !isMissing && isScaleAnomaly ? marginPct : null;

    let anomalyNote: string | null = null;
    let relatedFindingId: string | null = null;

    if (isMissing) {
      anomalyNote = 'Missing accounts filing — not treated as zero.';
      relatedFindingId =
        report.findings.find(
          (f) => f.ruleId === 'MISSING_FY_ACCOUNTS' && f.affectedFys.includes(summary.fy),
        )?.id ?? null;
    } else if (isScaleAnomaly) {
      anomalyNote = `Potential anomaly — source reports ${accounts.rawUnit}; unit interpretation requires verification.`;
      relatedFindingId =
        report.findings.find(
          (f) => f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK' && f.affectedFys.includes(summary.fy),
        )?.id ?? null;
    } else if (isFilingLagOnly) {
      anomalyNote =
        'Potential anomaly (filing timing only) — reported financial amounts remain eligible.';
      relatedFindingId =
        report.findings.find(
          (f) => f.ruleId === 'FILING_LAG_OUTLIER' && f.affectedFys.includes(summary.fy),
        )?.id ?? null;
    }

    const revisionNote =
      isRevised && summary.revisionComparison
        ? `Revised filing selected (supersedes ${summary.revisionComparison.supersededId}).`
        : isRevised
          ? 'Revised Accounts filing selected.'
          : null;

    const fyLabel = formatFyLabel(summary.fy) ?? summary.fy;
    const axisLabel = `${summary.fy.replace('-', '–')}${isFirstReportedFy ? '*' : ''}`;

    return {
      fy: summary.fy,
      fyLabel,
      shortFy: `${toShortFy(summary.fy)}${isFirstReportedFy ? '*' : ''}`,
      axisLabel,
      isFirstReportedFy,
      isMissing,
      isRevised,
      isScaleAnomaly,
      isFilingLagOnly,
      isNegativeProfit: reportedProfitInr !== null && reportedProfitInr < 0,
      isNegativeMargin: marginPct !== null && marginPct < 0,
      evidenceLevel: summary.evidenceLevel,
      ...(summary.subKind !== undefined ? { subKind: summary.subKind } : {}),
      sourceId: active?.raw.id ?? null,
      rawRevenue: accounts?.rawRevenue ?? null,
      rawProfit: accounts?.rawReportedProfit ?? null,
      rawUnit: accounts?.rawUnit ?? null,
      revenueInr,
      reportedProfitInr,
      revenueDisplay,
      reportedProfitDisplay,
      reportedProfitLineValue,
      flaggedProfitValue,
      marginPct,
      marginLineValue,
      flaggedMarginValue,
      anomalyNote,
      revisionNote,
      relatedFindingId,
      filingsDatedInMissingFy: summary.filingsDatedInThisFy.map((f) => f.raw.id),
    };
  });

  return {
    displayUnit,
    unitShort,
    unitLong,
    points,
    missingFyLabels: points.filter((p) => p.isMissing).map((p) => p.fyLabel),
    scaleAnomalyPoints: points.filter((p) => p.isScaleAnomaly),
    hasFirstReportedFy: points.some((p) => p.isFirstReportedFy),
    hasRevisedFy: points.some((p) => p.isRevised),
    hasNegativeProfit: points.some((p) => p.isNegativeProfit),
    hasNegativeMargin: points.some((p) => p.isNegativeMargin),
  };
}

const COMPACT_IN_FORMAT = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export function formatAxisCurrency(value: number, unit: DisplayUnit): string {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  const suffix = unit === 'crores' ? 'Cr' : 'L';
  return `${sign}₹${COMPACT_IN_FORMAT.format(abs)}\u00A0${suffix}`;
}

export function formatAxisPercent(value: number): string {
  const sign = value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(0)}%`;
}
