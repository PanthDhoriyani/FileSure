import type {
  CompanyIntelligenceReport,
  Finding,
  FinancialYearSummary,
  NormalizedFiling,
} from '../../domain/types';

export type LedgerStatusFilter =
  | 'all'
  | 'active'
  | 'duplicate'
  | 'superseded'
  | 'potential_anomaly'
  | 'missing_conflicting';

export interface LedgerFilterState {
  readonly search: string;
  readonly form: string;
  readonly financialYear: string;
  readonly status: LedgerStatusFilter;
}

export const DEFAULT_LEDGER_FILTERS: LedgerFilterState = {
  search: '',
  form: 'all',
  financialYear: 'all',
  status: 'all',
};

export interface LedgerEntry {
  readonly filing: NormalizedFiling;
  readonly relatedFindings: readonly Finding[];
  readonly fyEligibility: FinancialYearSummary['eligibility'] | null;
  readonly matchesAnomaly: boolean;
  readonly matchesConflictOrMissing: boolean;
  readonly searchText: string;
}

export interface LedgerSummaryCounts {
  readonly totalOriginalRecords: number;
  readonly distinctFilingIds: number;
  readonly duplicateRecords: number;
  readonly supersededRecords: number;
  readonly potentialAnomalyRecords: number;
}

function collectPrimitiveStrings(value: unknown, out: string[]): void {
  if (value === null) {
    out.push('null');
    return;
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    out.push(String(value).toLowerCase());
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectPrimitiveStrings(item, out);
    }
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      out.push(k.toLowerCase());
      collectPrimitiveStrings(v, out);
    }
  }
}

function findApplicableFindings(
  findings: readonly Finding[],
  rawIndex: number,
): readonly Finding[] {
  return findings.filter((finding) => {
    // Dataset-level disclosure summaries list every record for context rather than flagging each row.
    if (finding.ruleId === 'MISSING_CRITICAL_DISCLOSURES') {
      return false;
    }
    // SCALE_OUTLIER_UNIT_CHECK attaches neighbor records as context; target only the flagged record.
    if (finding.ruleId === 'SCALE_OUTLIER_UNIT_CHECK') {
      if (finding.unverifiedHypothesis) {
        return finding.unverifiedHypothesis.rawIndex === rawIndex;
      }
      const ref = finding.sourceRefs[0];
      return ref?.rawIndices[1] === rawIndex;
    }
    // MISSING_ANNUAL_RETURNS lists existing annual returns as context, not anomalies on those rows.
    if (finding.ruleId === 'MISSING_ANNUAL_RETURNS') {
      return false;
    }
    return finding.sourceRefs.some((ref) => ref.rawIndices.includes(rawIndex));
  });
}

/**
 * Builds read-only ledger entries strictly preserving original array order and raw records.
 * Does not mutate `report` or any underlying `raw` record object.
 */
export function buildLedgerEntries(report: CompanyIntelligenceReport): readonly LedgerEntry[] {
  const fySummaryByFy = new Map(report.yearSummaries.map((s) => [s.fy, s]));

  return report.filings.map((filing) => {
    const relatedFindings = findApplicableFindings(report.findings, filing.rawIndex);
    const fyEligibility =
      filing.raw.form === 'Accounts' && filing.assignedFy !== null
        ? filing.lifecycleStatus === 'duplicate'
          ? {
              status: 'excluded' as const,
              reason: 'Duplicate record retained for audit; counted once via the active record.',
              triggeringRuleIds: ['EXACT_DUPLICATE' as const],
            }
          : filing.lifecycleStatus === 'superseded'
            ? {
                status: 'excluded' as const,
                reason: 'Superseded by a later revised Accounts filing for the same financial year.',
                triggeringRuleIds: ['REVISION_SELECTION' as const],
              }
            : (fySummaryByFy.get(filing.assignedFy)?.eligibility ?? null)
        : null;

    const matchesAnomaly =
      filing.anomalyStatus === 'potential_anomaly' ||
      relatedFindings.some((f) => f.evidenceLevel === 'potential_anomaly');
    const matchesConflictOrMissing =
      filing.anomalyStatus === 'conflicting' ||
      filing.evidenceLevel === 'missing_conflicting' ||
      relatedFindings.some((f) => f.evidenceLevel === 'missing_conflicting');

    const parts: string[] = [];
    collectPrimitiveStrings(filing.raw, parts);

    return {
      filing,
      relatedFindings,
      fyEligibility,
      matchesAnomaly,
      matchesConflictOrMissing,
      searchText: parts.join(' '),
    };
  });
}

export function getLedgerSummaryCounts(report: CompanyIntelligenceReport): LedgerSummaryCounts {
  return {
    totalOriginalRecords: report.filingCountRaw,
    distinctFilingIds: report.uniqueFilingIdCount,
    duplicateRecords: report.filings.filter((f) => f.lifecycleStatus === 'duplicate').length,
    supersededRecords: report.filings.filter((f) => f.lifecycleStatus === 'superseded').length,
    potentialAnomalyRecords: report.filings.filter(
      (f) => f.anomalyStatus === 'potential_anomaly',
    ).length,
  };
}

export function getAvailableForms(entries: readonly LedgerEntry[]): readonly string[] {
  return [...new Set(entries.map((e) => e.filing.raw.form))].sort();
}

export function getAvailableRawFinancialYears(entries: readonly LedgerEntry[]): readonly string[] {
  return [
    ...new Set(
      entries
        .map((e) => e.filing.raw.financial_year)
        .filter((fy): fy is string => fy !== null),
    ),
  ].sort();
}

export function filterLedgerEntries(
  entries: readonly LedgerEntry[],
  filters: LedgerFilterState,
): readonly LedgerEntry[] {
  const query = filters.search.trim().toLowerCase();

  return entries.filter((entry) => {
    if (query.length > 0 && !entry.searchText.includes(query)) {
      return false;
    }

    if (filters.form !== 'all' && entry.filing.raw.form !== filters.form) {
      return false;
    }

    if (filters.financialYear === '__null__') {
      if (entry.filing.raw.financial_year !== null) {
        return false;
      }
    } else if (
      filters.financialYear !== 'all' &&
      entry.filing.raw.financial_year !== filters.financialYear
    ) {
      return false;
    }

    switch (filters.status) {
      case 'all':
        return true;
      case 'active':
        return entry.filing.lifecycleStatus === 'active';
      case 'duplicate':
        return entry.filing.lifecycleStatus === 'duplicate';
      case 'superseded':
        return entry.filing.lifecycleStatus === 'superseded';
      case 'potential_anomaly':
        return entry.matchesAnomaly;
      case 'missing_conflicting':
        return entry.matchesConflictOrMissing;
    }
  });
}
