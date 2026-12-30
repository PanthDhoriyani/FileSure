import { formatFyFromStartYear, getFyStartYear } from './normalize';
import type {
  AnomalyDetectionResult,
  CalculationEligibility,
  ContextTag,
  EvidenceLevel,
  ExcludedFySummary,
  ExpandedMetrics,
  Finding,
  FindingRuleId,
  FinancialYearSummary,
  HeadlineMetrics,
  MetricValue,
  NormalizedFiling,
  ReconciliationResult,
  SelectedFysSummary,
} from './types';

/**
 * Explicit eligibility rules:
 * Only findings that undermine the reliability/comparability of reported financial amounts
 * exclude an Accounts record from reliable comparisons and selected financial totals.
 *
 * Findings such as `FILING_LAG_OUTLIER` concern filing timing only and MUST NOT exclude
 * an otherwise valid Accounts filing from financial calculations.
 */
export const EXCLUDING_FINANCIAL_RULE_IDS: ReadonlySet<FindingRuleId> = new Set<FindingRuleId>([
  'SCALE_OUTLIER_UNIT_CHECK',
  'AMBIGUOUS_DUPLICATE_FY',
]);

export interface CalculationResult {
  readonly yearSummaries: readonly FinancialYearSummary[];
  readonly headlineMetrics: HeadlineMetrics;
  readonly expandedMetrics: ExpandedMetrics;
}

function buildRulesByRawIndex(
  findings: readonly Finding[],
): Map<number, Set<FindingRuleId>> {
  const map = new Map<number, Set<FindingRuleId>>();
  for (const finding of findings) {
    for (const ref of finding.sourceRefs) {
      // SCALE_OUTLIER_UNIT_CHECK attaches its neighbors in sourceRefs for context;
      // only the affected FY record itself is disqualified!
      if (finding.ruleId === 'SCALE_OUTLIER_UNIT_CHECK') {
        if (finding.unverifiedHypothesis) {
          const targetIdx = finding.unverifiedHypothesis.rawIndex;
          const set = map.get(targetIdx) ?? new Set<FindingRuleId>();
          set.add(finding.ruleId);
          map.set(targetIdx, set);
        } else if (ref.rawIndices.length === 3) {
          const middleIdx = ref.rawIndices[1];
          if (middleIdx !== undefined) {
            const set = map.get(middleIdx) ?? new Set<FindingRuleId>();
            set.add(finding.ruleId);
            map.set(middleIdx, set);
          }
        }
        continue;
      }

      for (const rawIndex of ref.rawIndices) {
        const set = map.get(rawIndex) ?? new Set<FindingRuleId>();
        set.add(finding.ruleId);
        map.set(rawIndex, set);
      }
    }
  }
  return map;
}

export function evaluateAccountEligibility(
  filing: NormalizedFiling | null,
  rulesByRawIndex: ReadonlyMap<number, ReadonlySet<FindingRuleId>>,
): CalculationEligibility {
  if (!filing) {
    return {
      status: 'excluded',
      reason: 'No Accounts filing assigned to this financial year; never treated as zero.',
      triggeringRuleIds: ['MISSING_FY_ACCOUNTS'],
    };
  }

  if (filing.lifecycleStatus === 'duplicate') {
    return {
      status: 'excluded',
      reason: 'Duplicate record retained for audit; counted once via the active record.',
      triggeringRuleIds: ['EXACT_DUPLICATE'],
    };
  }

  if (filing.lifecycleStatus === 'superseded') {
    return {
      status: 'excluded',
      reason: 'Superseded by a later revised Accounts filing for the same financial year.',
      triggeringRuleIds: ['REVISION_SELECTION'],
    };
  }

  if (!filing.accounts) {
    return {
      status: 'excluded',
      reason: 'Accounts record lacks valid safe-integer INR monetary values.',
      triggeringRuleIds: [],
    };
  }

  const ruleSet = rulesByRawIndex.get(filing.rawIndex);
  const triggering = ruleSet ? [...ruleSet] : [];
  const excluding = triggering.filter((r) => EXCLUDING_FINANCIAL_RULE_IDS.has(r));

  if (excluding.length > 0) {
    const explanation = excluding.includes('SCALE_OUTLIER_UNIT_CHECK')
      ? 'Excluded from reliable comparisons and selected totals due to a potential unit-scale anomaly; official value remains preserved.'
      : 'Excluded because multiple conflicting Accounts filings exist for this financial year without an authoritative revision.';

    return {
      status: 'excluded',
      reason: explanation,
      triggeringRuleIds: excluding,
    };
  }

  if (triggering.includes('FILING_LAG_OUTLIER')) {
    return {
      status: 'eligible',
      reason:
        'Included in calculations: reported financial amounts are retained despite the filing-timing finding (timing does not invalidate the figures).',
      triggeringRuleIds: ['FILING_LAG_OUTLIER'],
    };
  }

  return {
    status: 'eligible',
    reason: 'Active Accounts filing with validated safe-integer INR amounts.',
    triggeringRuleIds: [],
  };
}

function emptyMetric<T>(
  label: string,
  reason: string,
  formula = 'N/A',
): MetricValue<T> {
  return {
    value: null,
    label,
    evidenceLevel: 'missing_conflicting',
    subKind: 'missing',
    tags: [],
    notMeaningfulReason: reason,
    provenance: {
      recordIds: [],
      rawIndices: [],
      fields: [],
      formula,
      inputs: {},
      eligibilityNote: reason,
    },
  };
}

function computeYoyMetric(
  label: string,
  prev: NormalizedFiling,
  curr: NormalizedFiling,
  field: 'revenue' | 'profit',
  prevEligibilityNote: string,
  currEligibilityNote: string,
): MetricValue<number> {
  const prevInr =
    field === 'revenue'
      ? (prev.accounts?.revenueInr ?? 0)
      : (prev.accounts?.reportedProfitInr ?? 0);
  const currInr =
    field === 'revenue'
      ? (curr.accounts?.revenueInr ?? 0)
      : (curr.accounts?.reportedProfitInr ?? 0);
  const fromFy = prev.assignedFy ?? '';
  const toFy = curr.assignedFy ?? '';
  const evidenceLevel: EvidenceLevel =
    prev.evidenceLevel === 'potential_anomaly' || curr.evidenceLevel === 'potential_anomaly'
      ? 'potential_anomaly'
      : 'verified';
  const tags: ContextTag[] = [...new Set([...prev.tags, ...curr.tags])];

  const baseProvenance = {
    recordIds: [prev.raw.id, curr.raw.id],
    rawIndices: [prev.rawIndex, curr.rawIndex],
    fields: ['financial_year', 'unit', field],
    formula: '((current - previous) / previous) * 100',
    inputs: {
      previousInr: prevInr,
      currentInr: currInr,
      fromFy,
      toFy,
    },
    fyEndpoints: [fromFy, toFy] as readonly [string, string],
    eligibilityNote: `FY ${fromFy}: ${prevEligibilityNote} FY ${toFy}: ${currEligibilityNote}`,
  };

  if (prevInr <= 0) {
    return {
      value: null,
      label,
      evidenceLevel,
      tags,
      notMeaningfulReason:
        prevInr === 0
          ? `Prior FY ${fromFy} ${field === 'revenue' ? 'revenue' : 'reported profit'} is zero; percentage change is undefined.`
          : `Prior FY ${fromFy} ${field === 'revenue' ? 'revenue' : 'reported profit'} is negative (${prevInr} INR); percentage change is not meaningful.`,
      provenance: baseProvenance,
    };
  }

  return {
    value: ((currInr - prevInr) / prevInr) * 100,
    label,
    evidenceLevel,
    tags,
    provenance: baseProvenance,
  };
}

function buildContiguousFys(filings: readonly NormalizedFiling[]): string[] {
  const years = filings
    .filter(
      (f) =>
        (f.raw.form === 'Accounts' || f.raw.form === 'Annual return') && f.assignedFy !== null,
    )
    .map((f) => getFyStartYear(f.assignedFy ?? '0000-00'));

  if (years.length === 0) {
    return [];
  }

  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  const fys: string[] = [];
  for (let year = minYear; year <= maxYear; year += 1) {
    fys.push(formatFyFromStartYear(year));
  }
  return fys;
}

/**
 * Computes financial metrics, year-by-year summaries, headline KPIs, and expanded analysis
 * using safe-integer INR values internally and explicit eligibility + provenance tracking.
 */
export function calculateFinancialMetrics(
  reconciliation: ReconciliationResult,
  anomalies: AnomalyDetectionResult,
): CalculationResult {
  const filings = anomalies.filings;
  const rulesByRawIndex = buildRulesByRawIndex(anomalies.findings);
  const ambiguousFySet = new Set(reconciliation.ambiguousFys);
  const missingMap = new Map(anomalies.missingFySummaries.map((m) => [m.fy, m]));
  const revisionByFy = new Map(reconciliation.revisions.map((r) => [r.fy, r]));
  const hypothesisByFy = new Map(anomalies.unverifiedHypotheses.map((h) => [h.fy, h]));

  const contiguousFys = buildContiguousFys(filings);

  // Build FY summaries across contiguous FY span (never filling missing FYs with 0)
  const rawSummaries: Array<{
    fy: string;
    activeAccount: NormalizedFiling | null;
    duplicateAccounts: NormalizedFiling[];
    supersededAccounts: NormalizedFiling[];
    annualReturn: NormalizedFiling | null;
    filingsDatedInThisFy: readonly NormalizedFiling[];
    eligibility: CalculationEligibility;
  }> = [];

  for (const fy of contiguousFys) {
    const accountsForFy = filings.filter(
      (f) => f.raw.form === 'Accounts' && f.assignedFy === fy,
    );
    const activeAccount =
      !ambiguousFySet.has(fy)
        ? (accountsForFy.find((f) => f.lifecycleStatus === 'active') ?? null)
        : null;
    const duplicateAccounts = accountsForFy.filter((f) => f.lifecycleStatus === 'duplicate');
    const supersededAccounts = accountsForFy.filter((f) => f.lifecycleStatus === 'superseded');
    const annualReturn =
      filings.find(
        (f) => f.raw.form === 'Annual return' && f.lifecycleStatus === 'active' && f.assignedFy === fy,
      ) ?? null;
    const filingsDatedInThisFy = missingMap.get(fy)?.filingsDatedInThisFy ?? [];

    const eligibility = ambiguousFySet.has(fy)
      ? {
          status: 'excluded' as const,
          reason:
            'Excluded because multiple conflicting Accounts filings exist for this financial year without an authoritative revision.',
          triggeringRuleIds: ['AMBIGUOUS_DUPLICATE_FY'] as readonly FindingRuleId[],
        }
      : evaluateAccountEligibility(activeAccount, rulesByRawIndex);

    rawSummaries.push({
      fy,
      activeAccount,
      duplicateAccounts,
      supersededAccounts,
      annualReturn,
      filingsDatedInThisFy,
      eligibility,
    });
  }

  const summaryByFy = new Map(rawSummaries.map((s) => [s.fy, s]));

  const yearSummaries: FinancialYearSummary[] = rawSummaries.map((entry) => {
    const {
      fy,
      activeAccount,
      duplicateAccounts,
      supersededAccounts,
      annualReturn,
      filingsDatedInThisFy,
      eligibility,
    } = entry;
    const hasAccounts = activeAccount !== null || ambiguousFySet.has(fy);
    const revisionComparison = revisionByFy.get(fy);
    const unverifiedHypothesis = hypothesisByFy.get(fy);

    const evidenceLevel: EvidenceLevel = ambiguousFySet.has(fy)
      ? 'missing_conflicting'
      : !activeAccount
        ? 'missing_conflicting'
        : activeAccount.evidenceLevel;

    const subKind =
      ambiguousFySet.has(fy)
        ? ('conflicting' as const)
        : !activeAccount
          ? ('missing' as const)
          : activeAccount.subKind;

    const tags: ContextTag[] = activeAccount
      ? [...activeAccount.tags]
      : [];

    // Reported profit margin (unit-invariant; computed for any active Account with revenueInr !== 0)
    let reportedProfitMarginPct: MetricValue<number> | null = null;
    if (activeAccount?.accounts) {
      const { revenueInr, reportedProfitInr, reportedProfitMarginPct: marginVal } =
        activeAccount.accounts;
      reportedProfitMarginPct = {
        value: marginVal,
        label: `FY ${fy} Reported profit margin`,
        evidenceLevel: activeAccount.evidenceLevel,
        tags: [...activeAccount.tags],
        ...(activeAccount.evidenceLevel === 'potential_anomaly'
          ? {
              caveat:
                'Margin is mathematically unit-invariant, but the underlying filing carries a potential anomaly flag requiring verification.',
            }
          : {
              caveat:
                'Reported profit basis (PAT, PBT, EBITDA, etc.) is not specified in the source filing.',
            }),
        ...(marginVal === null
          ? { notMeaningfulReason: 'Revenue is zero; reported profit margin is undefined.' }
          : {}),
        provenance: {
          recordIds: [activeAccount.raw.id],
          rawIndices: [activeAccount.rawIndex],
          fields: ['revenue', 'profit', 'unit', 'financial_year'],
          formula: '(reportedProfitInr / revenueInr) * 100',
          inputs: {
            revenueInr,
            reportedProfitInr,
            rawUnit: activeAccount.accounts.rawUnit,
          },
          eligibilityNote: eligibility.reason,
        },
      };
    }

    // Consecutive YoY comparisons (strictly adjacent calendar FYs, both eligible)
    const prevFy = formatFyFromStartYear(getFyStartYear(fy) - 1);
    const prevEntry = summaryByFy.get(prevFy);
    let yoyRevenuePct: MetricValue<number> | null = null;
    let yoyReportedProfitPct: MetricValue<number> | null = null;

    if (
      prevEntry?.activeAccount?.accounts &&
      prevEntry.eligibility.status === 'eligible' &&
      activeAccount?.accounts &&
      eligibility.status === 'eligible'
    ) {
      yoyRevenuePct = computeYoyMetric(
        `Revenue YoY (FY ${prevFy} → FY ${fy})`,
        prevEntry.activeAccount,
        activeAccount,
        'revenue',
        prevEntry.eligibility.reason,
        eligibility.reason,
      );
      yoyReportedProfitPct = computeYoyMetric(
        `Reported profit YoY (FY ${prevFy} → FY ${fy})`,
        prevEntry.activeAccount,
        activeAccount,
        'profit',
        prevEntry.eligibility.reason,
        eligibility.reason,
      );
    }

    return {
      fy,
      hasAccounts,
      evidenceLevel,
      ...(subKind !== undefined ? { subKind } : {}),
      activeAccount,
      duplicateAccounts,
      supersededAccounts,
      annualReturn,
      filingsDatedInThisFy,
      eligibility,
      reportedProfitMarginPct,
      yoyRevenuePct,
      yoyReportedProfitPct,
      tags,
      ...(revisionComparison !== undefined ? { revisionComparison } : {}),
      ...(unverifiedHypothesis !== undefined ? { unverifiedHypothesis } : {}),
    };
  });

  // Eligible FY summaries in ascending chronological order
  const eligibleSummaries = yearSummaries.filter(
    (s): s is FinancialYearSummary & { activeAccount: NormalizedFiling } =>
      s.eligibility.status === 'eligible' && s.activeAccount?.accounts !== undefined,
  );

  // Headline KPIs
  const latestEligible = eligibleSummaries[eligibleSummaries.length - 1];
  const latestRevenueInr: MetricValue<number> =
    latestEligible?.activeAccount.accounts
      ? {
          value: latestEligible.activeAccount.accounts.revenueInr,
          label: `Latest Eligible Revenue (FY ${latestEligible.fy})`,
          evidenceLevel: latestEligible.activeAccount.evidenceLevel,
          tags: [...latestEligible.activeAccount.tags],
          provenance: {
            recordIds: [latestEligible.activeAccount.raw.id],
            rawIndices: [latestEligible.activeAccount.rawIndex],
            fields: ['revenue', 'unit', 'financial_year'],
            formula: 'convertToInr(revenue, unit)',
            inputs: {
              rawRevenue: latestEligible.activeAccount.accounts.rawRevenue,
              rawUnit: latestEligible.activeAccount.accounts.rawUnit,
              revenueInr: latestEligible.activeAccount.accounts.revenueInr,
            },
            eligibilityNote: latestEligible.eligibility.reason,
          },
        }
      : emptyMetric('Latest Eligible Revenue', 'No eligible Accounts filing available.');

  const latestReportedProfitInr: MetricValue<number> =
    latestEligible?.activeAccount.accounts
      ? {
          value: latestEligible.activeAccount.accounts.reportedProfitInr,
          label: `Latest Eligible Reported profit (FY ${latestEligible.fy})`,
          evidenceLevel: latestEligible.activeAccount.evidenceLevel,
          tags: [...latestEligible.activeAccount.tags],
          caveat:
            'Accounting basis of reported profit (PAT, PBT, EBITDA, etc.) is not stated in the source filing.',
          provenance: {
            recordIds: [latestEligible.activeAccount.raw.id],
            rawIndices: [latestEligible.activeAccount.rawIndex],
            fields: ['profit', 'unit', 'financial_year'],
            formula: 'convertToInr(profit, unit)',
            inputs: {
              rawReportedProfit: latestEligible.activeAccount.accounts.rawReportedProfit,
              rawUnit: latestEligible.activeAccount.accounts.rawUnit,
              reportedProfitInr: latestEligible.activeAccount.accounts.reportedProfitInr,
            },
            eligibilityNote: latestEligible.eligibility.reason,
          },
        }
      : emptyMetric('Latest Eligible Reported profit', 'No eligible Accounts filing available.');

  const latestReportedProfitMarginPct: MetricValue<number> =
    latestEligible?.reportedProfitMarginPct ??
    emptyMetric('Latest Eligible Reported profit margin', 'No eligible Accounts filing available.');

  // Last verified consecutive YoY revenue growth
  const consecutiveYoyCandidates = yearSummaries
    .map((s) => s.yoyRevenuePct)
    .filter((m): m is MetricValue<number> => m !== null && m.value !== null);
  const lastVerifiedConsecutiveYoyRevenuePct: MetricValue<number> =
    consecutiveYoyCandidates[consecutiveYoyCandidates.length - 1]
      ? {
          ...consecutiveYoyCandidates[consecutiveYoyCandidates.length - 1]!,
          caveat:
            'Most recent consecutive eligible FY comparison. Later consecutive YoY figures are unavailable where accounts are missing or flagged.',
        }
      : emptyMetric(
          'Last Verified Consecutive Revenue YoY',
          'No consecutive pair of eligible Accounts filings is available.',
          '((current - previous) / previous) * 100',
        );

  // Latest known shareholder snapshot
  const activeAnnualReturns = filings
    .filter(
      (f) => f.raw.form === 'Annual return' && f.lifecycleStatus === 'active' && f.assignedFy !== null,
    )
    .sort((a, b) => getFyStartYear(a.assignedFy ?? '0000-00') - getFyStartYear(b.assignedFy ?? '0000-00'));
  const latestAr = activeAnnualReturns[activeAnnualReturns.length - 1];
  const latestKnownShareholders: MetricValue<number> =
    latestAr && latestAr.raw.form === 'Annual return' && latestAr.assignedFy !== null
      ? {
          value: latestAr.raw.shareholders,
          label: `Latest Known Shareholders (as of FY ${latestAr.assignedFy})`,
          evidenceLevel: 'verified',
          tags: [...latestAr.tags],
          caveat: `Snapshot from FY ${latestAr.assignedFy} Annual return only; later Annual returns may be missing.`,
          provenance: {
            recordIds: [latestAr.raw.id],
            rawIndices: [latestAr.rawIndex],
            fields: ['shareholders', 'financial_year', 'filed'],
            formula: 'Direct value from latest available Annual return',
            inputs: {
              shareholders: latestAr.raw.shareholders,
              financialYear: latestAr.assignedFy,
            },
            eligibilityNote: 'Latest active Annual return record in the dataset.',
          },
        }
      : emptyMetric('Latest Known Shareholders', 'No Annual return filing is available.');

  // Expanded Analysis: Sum of N Selected Reported FYs
  const includedFys = eligibleSummaries.map((s) => s.fy);
  const excludedFys: ExcludedFySummary[] = yearSummaries
    .filter((s) => s.eligibility.status === 'excluded')
    .map((s) => ({
      fy: s.fy,
      reason: s.eligibility.reason,
      recordIds: s.activeAccount
        ? [s.activeAccount.raw.id]
        : s.duplicateAccounts.length > 0
          ? s.duplicateAccounts.map((d) => d.raw.id)
          : [],
    }));

  const selectedLabel = `Sum of ${includedFys.length} Selected Reported FYs`;
  const totalRevenueInr = eligibleSummaries.reduce(
    (sum, s) => sum + (s.activeAccount.accounts?.revenueInr ?? 0),
    0,
  );
  const totalProfitInr = eligibleSummaries.reduce(
    (sum, s) => sum + (s.activeAccount.accounts?.reportedProfitInr ?? 0),
    0,
  );
  const selectedIds = eligibleSummaries.map((s) => s.activeAccount.raw.id);
  const selectedIndices = eligibleSummaries.map((s) => s.activeAccount.rawIndex);
  const selectedInputs: Record<string, string | number> = {};
  for (const s of eligibleSummaries) {
    selectedInputs[`FY_${s.fy}_revInr`] = s.activeAccount.accounts?.revenueInr ?? 0;
  }
  const selectedProfitInputs: Record<string, string | number> = {};
  for (const s of eligibleSummaries) {
    selectedProfitInputs[`FY_${s.fy}_profitInr`] =
      s.activeAccount.accounts?.reportedProfitInr ?? 0;
  }

  const excludedSummaryNote =
    excludedFys.length > 0
      ? ` Excludes ${excludedFys.map((e) => `FY ${e.fy}`).join(', ')}.`
      : '';

  const selectedFysSummary: SelectedFysSummary = {
    label: selectedLabel,
    includedFys,
    excludedFys,
    revenueInr:
      eligibleSummaries.length > 0
        ? {
            value: totalRevenueInr,
            label: `${selectedLabel} — Revenue`,
            evidenceLevel: 'verified',
            tags: [],
            caveat: `Not lifetime revenue.${excludedSummaryNote}`,
            provenance: {
              recordIds: selectedIds,
              rawIndices: selectedIndices,
              fields: ['revenue', 'unit', 'financial_year'],
              formula: 'sum(eligible FY revenueInr)',
              inputs: selectedInputs,
              eligibilityNote: `Includes eligible FYs: ${includedFys.join(', ')}.${excludedSummaryNote}`,
            },
          }
        : emptyMetric(`${selectedLabel} — Revenue`, 'No eligible Accounts filings available.'),
    reportedProfitInr:
      eligibleSummaries.length > 0
        ? {
            value: totalProfitInr,
            label: `${selectedLabel} — Reported profit`,
            evidenceLevel: 'verified',
            tags: [],
            caveat: `Sum across selected eligible FYs only; accounting basis of reported profit is unstated.${excludedSummaryNote}`,
            provenance: {
              recordIds: selectedIds,
              rawIndices: selectedIndices,
              fields: ['profit', 'unit', 'financial_year'],
              formula: 'sum(eligible FY reportedProfitInr)',
              inputs: selectedProfitInputs,
              eligibilityNote: `Includes eligible FYs: ${includedFys.join(', ')}.${excludedSummaryNote}`,
            },
          }
        : emptyMetric(
            `${selectedLabel} — Reported profit`,
            'No eligible Accounts filings available.',
          ),
    aggregateMarginPct:
      eligibleSummaries.length > 0 && totalRevenueInr !== 0
        ? {
            value: (totalProfitInr / totalRevenueInr) * 100,
            label: `${selectedLabel} — Aggregate Reported profit margin`,
            evidenceLevel: 'verified',
            tags: [],
            caveat: `Weighted across the ${includedFys.length} selected FYs only.${excludedSummaryNote}`,
            provenance: {
              recordIds: selectedIds,
              rawIndices: selectedIndices,
              fields: ['revenue', 'profit', 'unit', 'financial_year'],
              formula: '(sum(reportedProfitInr) / sum(revenueInr)) * 100',
              inputs: { totalRevenueInr, totalProfitInr },
              eligibilityNote: `Computed from the ${includedFys.length} eligible FYs.`,
            },
          }
        : emptyMetric(
            `${selectedLabel} — Aggregate Reported profit margin`,
            'Insufficient eligible revenue to compute aggregate margin.',
          ),
  };

  // Two-year revenue bridge (most recent eligible pair separated by exactly 2 FY intervals)
  let twoYearBridgePair: {
    from: FinancialYearSummary & { activeAccount: NormalizedFiling };
    to: FinancialYearSummary & { activeAccount: NormalizedFiling };
  } | null = null;

  for (let i = eligibleSummaries.length - 1; i >= 1; i -= 1) {
    const curr = eligibleSummaries[i];
    const prev = eligibleSummaries[i - 1];
    if (!curr || !prev) {
      continue;
    }
    if (getFyStartYear(curr.fy) - getFyStartYear(prev.fy) === 2) {
      twoYearBridgePair = { from: prev, to: curr };
      break;
    }
  }

  let twoYearRevenueBridgePct: MetricValue<number>;
  let twoYearRevenueBridgeAnnualizedPct: MetricValue<number>;

  if (twoYearBridgePair?.from.activeAccount.accounts && twoYearBridgePair.to.activeAccount.accounts) {
    const startRev = twoYearBridgePair.from.activeAccount.accounts.revenueInr;
    const endRev = twoYearBridgePair.to.activeAccount.accounts.revenueInr;
    const fromFy = twoYearBridgePair.from.fy;
    const toFy = twoYearBridgePair.to.fy;
    const skippedFy = formatFyFromStartYear(getFyStartYear(fromFy) + 1);
    const bridgeCaveat = `Two-year endpoint comparison bypassing FY ${skippedFy}; not evidence of uninterrupted annual growth.`;

    const bridgeBaseProv = {
      recordIds: [twoYearBridgePair.from.activeAccount.raw.id, twoYearBridgePair.to.activeAccount.raw.id],
      rawIndices: [
        twoYearBridgePair.from.activeAccount.rawIndex,
        twoYearBridgePair.to.activeAccount.rawIndex,
      ],
      fields: ['revenue', 'unit', 'financial_year'],
      fyEndpoints: [fromFy, toFy] as readonly [string, string],
      eligibilityNote: `Endpoints FY ${fromFy} and FY ${toFy} are eligible; intermediate FY ${skippedFy} is excluded or missing.`,
    };

    if (startRev > 0) {
      twoYearRevenueBridgePct = {
        value: ((endRev - startRev) / startRev) * 100,
        label: `2-Year Revenue Bridge (FY ${fromFy} → FY ${toFy})`,
        evidenceLevel: 'verified',
        tags: [],
        caveat: bridgeCaveat,
        provenance: {
          ...bridgeBaseProv,
          formula: '((endRevenueInr - startRevenueInr) / startRevenueInr) * 100',
          inputs: { startRevenueInr: startRev, endRevenueInr: endRev, elapsedIntervals: 2 },
        },
      };
      twoYearRevenueBridgeAnnualizedPct = {
        value: ((endRev / startRev) ** (1 / 2) - 1) * 100,
        label: `2-Year Annualized Revenue Bridge (FY ${fromFy} → FY ${toFy})`,
        evidenceLevel: 'verified',
        tags: [],
        caveat: bridgeCaveat,
        provenance: {
          ...bridgeBaseProv,
          formula: '((endRevenueInr / startRevenueInr) ^ (1 / 2) - 1) * 100',
          inputs: { startRevenueInr: startRev, endRevenueInr: endRev, elapsedIntervals: 2 },
        },
      };
    } else {
      twoYearRevenueBridgePct = emptyMetric(
        `2-Year Revenue Bridge (FY ${fromFy} → FY ${toFy})`,
        'Start revenue must be positive.',
      );
      twoYearRevenueBridgeAnnualizedPct = emptyMetric(
        `2-Year Annualized Revenue Bridge (FY ${fromFy} → FY ${toFy})`,
        'Start revenue must be positive.',
      );
    }
  } else {
    twoYearRevenueBridgePct = emptyMetric(
      '2-Year Revenue Bridge',
      'No eligible two-year endpoint pair found.',
    );
    twoYearRevenueBridgeAnnualizedPct = emptyMetric(
      '2-Year Annualized Revenue Bridge',
      'No eligible two-year endpoint pair found.',
    );
  }

  // Reference-only endpoint CAGRs (skip earliest FY when tagged `first_reported_fy`)
  const cagrStartCandidate =
    eligibleSummaries.length >= 2 && eligibleSummaries[0]?.tags.includes('first_reported_fy')
      ? eligibleSummaries[1]
      : eligibleSummaries[0];
  const cagrEndCandidate = eligibleSummaries[eligibleSummaries.length - 1];

  let endpointRevenueCagrFullFyPct: MetricValue<number>;
  let endpointProfitCagrFullFyPct: MetricValue<number>;

  if (
    cagrStartCandidate?.activeAccount.accounts &&
    cagrEndCandidate?.activeAccount.accounts &&
    cagrEndCandidate.fy !== cagrStartCandidate.fy
  ) {
    const startFy = cagrStartCandidate.fy;
    const endFy = cagrEndCandidate.fy;
    const intervals = getFyStartYear(endFy) - getFyStartYear(startFy);
    const intermediateExcluded = excludedFys
      .filter(
        (e) =>
          getFyStartYear(e.fy) > getFyStartYear(startFy) &&
          getFyStartYear(e.fy) < getFyStartYear(endFy),
      )
      .map((e) => `FY ${e.fy}`);

    const cagrCaveat = `Reference-only endpoint CAGR (${intervals} elapsed FY intervals).${intermediateExcluded.length > 0 ? ` Spans missing/flagged years (${intermediateExcluded.join(', ')}).` : ''} Endpoint CAGR can conceal declines or losses in intermediate years.`;

    const startRev = cagrStartCandidate.activeAccount.accounts.revenueInr;
    const endRev = cagrEndCandidate.activeAccount.accounts.revenueInr;
    const startProf = cagrStartCandidate.activeAccount.accounts.reportedProfitInr;
    const endProf = cagrEndCandidate.activeAccount.accounts.reportedProfitInr;

    const cagrBaseProv = {
      recordIds: [
        cagrStartCandidate.activeAccount.raw.id,
        cagrEndCandidate.activeAccount.raw.id,
      ],
      rawIndices: [
        cagrStartCandidate.activeAccount.rawIndex,
        cagrEndCandidate.activeAccount.rawIndex,
      ],
      fyEndpoints: [startFy, endFy] as readonly [string, string],
      eligibilityNote: `Both endpoints (FY ${startFy}, FY ${endFy}) are eligible; placed in Expanded Analysis only.`,
    };

    endpointRevenueCagrFullFyPct =
      startRev > 0 && endRev > 0 && intervals > 0
        ? {
            value: ((endRev / startRev) ** (1 / intervals) - 1) * 100,
            label: `Reference-Only Revenue Endpoint CAGR (FY ${startFy} → FY ${endFy})`,
            evidenceLevel: 'verified',
            tags: [],
            caveat: cagrCaveat,
            provenance: {
              ...cagrBaseProv,
              fields: ['revenue', 'unit', 'financial_year'],
              formula: '((endRevenueInr / startRevenueInr) ^ (1 / n) - 1) * 100',
              inputs: { startRevenueInr: startRev, endRevenueInr: endRev, elapsedIntervals: intervals },
            },
          }
        : emptyMetric(
            `Reference-Only Revenue Endpoint CAGR (FY ${startFy} → FY ${endFy})`,
            'Both revenue endpoints must be positive to compute CAGR.',
          );

    endpointProfitCagrFullFyPct =
      startProf > 0 && endProf > 0 && intervals > 0
        ? {
            value: ((endProf / startProf) ** (1 / intervals) - 1) * 100,
            label: `Reference-Only Reported profit Endpoint CAGR (FY ${startFy} → FY ${endFy})`,
            evidenceLevel: 'verified',
            tags: [],
            caveat: cagrCaveat,
            provenance: {
              ...cagrBaseProv,
              fields: ['profit', 'unit', 'financial_year'],
              formula: '((endReportedProfitInr / startReportedProfitInr) ^ (1 / n) - 1) * 100',
              inputs: {
                startReportedProfitInr: startProf,
                endReportedProfitInr: endProf,
                elapsedIntervals: intervals,
              },
            },
          }
        : emptyMetric(
            `Reference-Only Reported profit Endpoint CAGR (FY ${startFy} → FY ${endFy})`,
            'Both reported profit endpoints must be positive to compute CAGR.',
          );
  } else {
    endpointRevenueCagrFullFyPct = emptyMetric(
      'Reference-Only Revenue Endpoint CAGR',
      'At least two distinct eligible FY endpoints are required.',
    );
    endpointProfitCagrFullFyPct = emptyMetric(
      'Reference-Only Reported profit Endpoint CAGR',
      'At least two distinct eligible FY endpoints are required.',
    );
  }

  return {
    yearSummaries,
    headlineMetrics: {
      latestRevenueInr,
      latestReportedProfitInr,
      latestReportedProfitMarginPct,
      lastVerifiedConsecutiveYoyRevenuePct,
      latestKnownShareholders,
    },
    expandedMetrics: {
      selectedFysSummary,
      twoYearRevenueBridgePct,
      twoYearRevenueBridgeAnnualizedPct,
      endpointRevenueCagrFullFyPct,
      endpointProfitCagrFullFyPct,
    },
  };
}
