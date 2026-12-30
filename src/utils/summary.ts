import type { CompanyIntelligenceReport, DisplayUnit } from '../domain/types';
import { formatFyLabel, formatInrAmount, formatPercent, getLatestMetricFy } from './format';

export interface ExecutiveSummaryContent {
  readonly availabilityLine: string;
  readonly profitabilityLine: string;
  readonly consecutiveYoyNote: string | null;
  readonly anomaliesLine: string;
  readonly missingAndConflictsLine: string;
}

export interface ReportCoverageStats {
  readonly totalFySpan: number;
  readonly reportedFyCount: number;
  readonly reportedFys: readonly string[];
  readonly missingFys: readonly string[];
  readonly rawFilingCount: number;
  readonly uniqueFilingIdCount: number;
  readonly deduplicatedCount: number;
  readonly revisedFyCount: number;
  readonly potentialAnomalyFindingsCount: number;
  readonly potentialAnomalyHighlights: readonly string[];
  readonly missingOrConflictingFindingsCount: number;
  readonly conflictingFindingsCount: number;
  readonly hasLoanFilingDateConflict: boolean;
}

/**
 * Computes compact, non-scored report coverage counts directly from CompanyIntelligenceReport.
 * Never produces an arbitrary percentage or business-quality score.
 */
export function buildReportCoverageStats(
  report: CompanyIntelligenceReport,
): ReportCoverageStats {
  const reportedFys = report.yearSummaries.filter((y) => y.hasAccounts).map((y) => y.fy);
  const missingFys = report.yearSummaries.filter((y) => !y.hasAccounts).map((y) => y.fy);

  const potentialAnomalyFindings = report.findings.filter(
    (f) => f.evidenceLevel === 'potential_anomaly',
  );
  const missingOrConflictingFindings = report.findings.filter(
    (f) => f.evidenceLevel === 'missing_conflicting',
  );
  const conflictingFindingsCount = missingOrConflictingFindings.filter(
    (f) => f.subKind === 'conflicting',
  ).length;

  const deduplicatedCount = report.duplicateGroups.reduce(
    (sum, g) => sum + g.duplicateRawIndices.length,
    0,
  );

  return {
    totalFySpan: report.yearSummaries.length,
    reportedFyCount: reportedFys.length,
    reportedFys,
    missingFys,
    rawFilingCount: report.filingCountRaw,
    uniqueFilingIdCount: report.uniqueFilingIdCount,
    deduplicatedCount,
    revisedFyCount: report.revisions.length,
    potentialAnomalyFindingsCount: potentialAnomalyFindings.length,
    potentialAnomalyHighlights: potentialAnomalyFindings.map((f) => f.title),
    missingOrConflictingFindingsCount: missingOrConflictingFindings.length,
    conflictingFindingsCount,
    hasLoanFilingDateConflict: report.loanDisclosures.hasFilingDateConflict,
  };
}

/**
 * Builds deterministic, fact-grounded executive summary sentences strictly from
 * CompanyIntelligenceReport fields and findings. Never introduces external facts or
 * describes "Reported profit" as PAT, PBT, or EBITDA.
 */
export function buildExecutiveSummary(
  report: CompanyIntelligenceReport,
  displayUnit: DisplayUnit,
): ExecutiveSummaryContent {
  const coverage = buildReportCoverageStats(report);
  const latestFyRaw = getLatestMetricFy(
    report.headlineMetrics.latestRevenueInr.provenance.recordIds,
    report.yearSummaries,
  );
  const latestFyText = formatFyLabel(latestFyRaw) ?? 'the latest available year';

  const latestRevText = formatInrAmount(
    report.headlineMetrics.latestRevenueInr.value,
    displayUnit,
  );
  const latestProfitVal = report.headlineMetrics.latestReportedProfitInr.value;
  const latestProfitText = formatInrAmount(latestProfitVal, displayUnit);
  const latestMarginText = formatPercent(
    report.headlineMetrics.latestReportedProfitMarginPct.value,
  );

  // 1. Financial reporting availability
  const availabilityLine =
    coverage.reportedFyCount === 0
      ? `No Accounts filings with usable financial figures are present across ${report.filingCountRaw} supplied record(s).`
      : `Supplied records contain ${coverage.reportedFyCount} reported financial year(s) of Accounts across a ${coverage.totalFySpan}-year span (${report.uniqueFilingIdCount} unique filing IDs from ${coverage.rawFilingCount} raw records${coverage.deduplicatedCount > 0 ? `, with ${coverage.deduplicatedCount} duplicate entry excluded from totals` : ''}${coverage.revisedFyCount > 0 ? ` and ${coverage.revisedFyCount} revised FY filing selected over superseded figures` : ''}).`;

  // 2. Latest reported revenue & profit / loss
  let profitabilityLine: string;
  if (latestRevText === null && latestProfitText === null) {
    profitabilityLine =
      'Latest eligible revenue and Reported profit are unavailable from the supplied records.';
  } else if (latestProfitVal === null) {
    profitabilityLine = `In ${latestFyText}, eligible reported revenue was ${latestRevText ?? 'unavailable'}; Reported profit is unavailable.`;
  } else if (latestProfitVal > 0) {
    profitabilityLine = `In ${latestFyText}, eligible reported revenue was ${latestRevText ?? 'unavailable'} with a positive Reported profit of ${latestProfitText}${latestMarginText ? ` (Reported profit margin: ${latestMarginText})` : ''}. The accounting basis of Reported profit is not stated in the filings.`;
  } else if (latestProfitVal < 0) {
    profitabilityLine = `In ${latestFyText}, eligible reported revenue was ${latestRevText ?? 'unavailable'} with a Reported profit loss of ${latestProfitText}${latestMarginText ? ` (Reported profit margin: ${latestMarginText})` : ''}. The accounting basis of Reported profit is not stated in the filings.`;
  } else {
    profitabilityLine = `In ${latestFyText}, eligible reported revenue was ${latestRevText ?? 'unavailable'} with zero Reported profit${latestMarginText ? ` (Reported profit margin: ${latestMarginText})` : ''}. The accounting basis of Reported profit is not stated in the filings.`;
  }

  // 3. Most recent verified consecutive revenue YoY (clearly scoped to its exact endpoints)
  const lastYoy = report.headlineMetrics.lastVerifiedConsecutiveYoyRevenuePct;
  const lastYoyFormatted = formatPercent(lastYoy.value, { showPlus: true });
  const endpoints = lastYoy.provenance.fyEndpoints;
  const consecutiveYoyNote =
    lastYoyFormatted !== null && endpoints
      ? `Most recent consecutive eligible revenue YoY: ${lastYoyFormatted}, calculated from ${formatFyLabel(endpoints[0])}${report.revisions.some((r) => r.fy === endpoints[0]) ? ' (revised)' : ''} and ${formatFyLabel(endpoints[1])} filing values (${lastYoy.provenance.recordIds.join(', ')}).${latestFyRaw !== null && endpoints[1] !== latestFyRaw ? ` This is not ${formatFyLabel(latestFyRaw)} YoY.` : ''}`
      : null;

  // 4. Potential anomaly summary
  const scaleOutlierFinding = report.findings.find(
    (f) => f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK',
  );
  const lagFinding = report.findings.find((f) => f.ruleId === 'FILING_LAG_OUTLIER');
  const anomalyParts: string[] = [];

  if (scaleOutlierFinding) {
    const affected = scaleOutlierFinding.affectedFys.map((fy) => formatFyLabel(fy)).join(', ');
    anomalyParts.push(
      `a potential unit-scale anomaly in ${affected} (official reported unit retained and excluded from reliable comparisons pending verification)`,
    );
  }
  if (lagFinding) {
    const affected = lagFinding.affectedFys.map((fy) => formatFyLabel(fy)).join(', ');
    anomalyParts.push(
      `unusual filing timing for ${affected} (reported financial amounts remain eligible)`,
    );
  }

  const otherAnomalyCount =
    coverage.potentialAnomalyFindingsCount -
    (scaleOutlierFinding ? 1 : 0) -
    (lagFinding ? 1 : 0);
  if (otherAnomalyCount > 0) {
    anomalyParts.push(`${otherAnomalyCount} additional potential anomaly finding(s)`);
  }

  const anomaliesLine =
    anomalyParts.length > 0
      ? `Verification flags include ${anomalyParts.join('; ')}.`
      : 'No potential anomalies were flagged by the automated rule checks.';

  // 5. Missing or conflicting information
  const missingParts: string[] = [];
  if (coverage.missingFys.length > 0) {
    missingParts.push(
      `missing Accounts for ${coverage.missingFys.map((fy) => formatFyLabel(fy)).join(', ')} (not treated as zero or inactivity)`,
    );
  }
  if (report.loanDisclosures.hasFilingDateConflict) {
    missingParts.push(
      'an unresolved loan filing-date conflict (actual event dates and outstanding debt cannot be established)',
    );
  }
  const missingArFinding = report.findings.find((f) => f.ruleId === 'MISSING_ANNUAL_RETURNS');
  if (missingArFinding) {
    missingParts.push(
      `${missingArFinding.affectedFys.length} financial year(s) without Annual return filings`,
    );
  }
  if (report.missingDisclosures.length > 0) {
    missingParts.push(
      `${report.missingDisclosures.length} standard corporate/accounting disclosure categories not supplied (such as CIN, balance sheet, cash flows, and profit definition)`,
    );
  }

  const missingAndConflictsLine =
    missingParts.length > 0
      ? `Limitations include ${missingParts.join('; ')}.`
      : 'No missing financial years or filing-date conflicts were identified.';

  return {
    availabilityLine,
    profitabilityLine,
    consecutiveYoyNote,
    anomaliesLine,
    missingAndConflictsLine,
  };
}
