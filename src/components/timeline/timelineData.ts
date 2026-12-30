import { getFyEndIso } from '../../domain/normalize';
import type {
  AnomalyStatus,
  CompanyIntelligenceReport,
  ContextTag,
  EvidenceLevel,
  Finding,
  LifecycleStatus,
  MissingConflictKind,
  NormalizedFiling,
  RevisionComparison,
} from '../../domain/types';
import { formatFyLabel, formatReadableDate, normalizeDisplayText } from '../../utils/format';

export interface TimelineDuplicateCopy {
  readonly rawIndex: number;
  readonly id: string;
  readonly rawFiled: string;
  readonly filedIso: string | null;
  readonly lifecycleStatus: LifecycleStatus;
}

export interface TimelineRevisionDetail {
  readonly fyLabel: string;
  readonly activeId: string;
  readonly activeFiled: string;
  readonly activeRawRevenue: string;
  readonly activeRawProfit: string;
  readonly supersededId: string;
  readonly supersededFiled: string;
  readonly supersededRawRevenue: string;
  readonly supersededRawProfit: string;
  readonly revenueDeltaInr: number;
  readonly reportedProfitDeltaInr: number;
  readonly marginDeltaPp: number | null;
  readonly filingDateGapDays: number | null;
}

export interface TimelineDisplayItem {
  readonly id: string;
  readonly sortDateIso: string;
  readonly sortOrder: number;
  readonly formLabel: string;
  readonly title: string;
  readonly filingId: string | null;
  readonly filedDisplay: string | null;
  readonly fyDisplay: string | null;
  readonly fyIsInferred: boolean;
  readonly summary: string;
  readonly lifecycleStatus: LifecycleStatus | null;
  readonly anomalyStatus: AnomalyStatus | null;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly sourceIds: readonly string[];
  readonly relatedFindings: readonly Finding[];
  readonly duplicateCopies?: readonly TimelineDuplicateCopy[];
  readonly revisionDetail?: TimelineRevisionDetail;
  readonly isMissingGap: boolean;
  readonly isLoanConflict: boolean;
  readonly isScaleAnomaly: boolean;
  readonly isFilingLag: boolean;
  readonly isFirstReportedFy: boolean;
  readonly initialCapitalInr?: number;
  readonly accountsRawSummary?: string;
}

function findMatchingFindings(
  findings: readonly Finding[],
  rawIndices: readonly number[],
  missingFy?: string,
): readonly Finding[] {
  const indexSet = new Set(rawIndices);
  return findings.filter((f) => {
    if (missingFy !== undefined && f.ruleId === 'MISSING_FY_ACCOUNTS') {
      return f.affectedFys.includes(missingFy);
    }
    if (f.ruleId === 'MISSING_CRITICAL_DISCLOSURES') {
      return false;
    }
    if (f.ruleId === 'MISSING_ANNUAL_RETURNS') {
      return false;
    }
    if (f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK') {
      if (f.unverifiedHypothesis) {
        return indexSet.has(f.unverifiedHypothesis.rawIndex);
      }
      const ref = f.sourceRefs[0];
      return ref?.rawIndices[1] !== undefined && indexSet.has(ref.rawIndices[1]);
    }
    return f.sourceRefs.some((ref) => ref.rawIndices.some((idx) => indexSet.has(idx)));
  });
}

function buildRevisionDetail(
  revision: RevisionComparison,
  byRawIndex: ReadonlyMap<number, NormalizedFiling>,
): TimelineRevisionDetail | undefined {
  const active = byRawIndex.get(revision.activeRawIndex);
  const superseded = byRawIndex.get(revision.supersededRawIndex);
  if (!active?.accounts || !superseded?.accounts) {
    return undefined;
  }

  return {
    fyLabel: formatFyLabel(revision.fy) ?? `FY ${revision.fy}`,
    activeId: active.raw.id,
    activeFiled: formatReadableDate(active.filedIso ?? active.raw.filed),
    activeRawRevenue: `${active.accounts.rawRevenue} ${active.accounts.rawUnit}`,
    activeRawProfit: `${active.accounts.rawReportedProfit} ${active.accounts.rawUnit}`,
    supersededId: superseded.raw.id,
    supersededFiled: formatReadableDate(superseded.filedIso ?? superseded.raw.filed),
    supersededRawRevenue: `${superseded.accounts.rawRevenue} ${superseded.accounts.rawUnit}`,
    supersededRawProfit: `${superseded.accounts.rawReportedProfit} ${superseded.accounts.rawUnit}`,
    revenueDeltaInr: revision.revenueDeltaInr,
    reportedProfitDeltaInr: revision.reportedProfitDeltaInr,
    marginDeltaPp: revision.marginDeltaPp,
    filingDateGapDays: revision.filingDateGapDays,
  };
}

/**
 * Adapts `CompanyIntelligenceReport` timeline events, reconciliation records, and findings
 * into a strictly filing-date-ordered vertical timeline without recalculating financials.
 *
 * Safeguards:
 * - Duplicate records are collapsed into one timeline entry with all raw copies attached.
 * - Superseded + revised Accounts for the same FY are rendered as ONE revision-linked entry.
 * - Every filing date is labelled `Filed:` and never treated as a legal/operational event date.
 * - Missing FY markers are positioned at the end of their FY window (never as zero/inactive).
 */
export function buildTimelineDisplayItems(
  report: CompanyIntelligenceReport,
): readonly TimelineDisplayItem[] {
  const byRawIndex = new Map<number, NormalizedFiling>();
  for (const filing of report.filings) {
    byRawIndex.set(filing.rawIndex, filing);
  }

  const dupGroupByActiveIndex = new Map<number, readonly number[]>();
  for (const group of report.duplicateGroups) {
    dupGroupByActiveIndex.set(group.activeRawIndex, [
      group.activeRawIndex,
      ...group.duplicateRawIndices,
    ]);
  }

  const revisionByActiveIndex = new Map<number, RevisionComparison>();
  const supersededRawIndices = new Set<number>();
  for (const rev of report.revisions) {
    revisionByActiveIndex.set(rev.activeRawIndex, rev);
    supersededRawIndices.add(rev.supersededRawIndex);
  }

  const items: TimelineDisplayItem[] = [];

  for (const event of report.timelineEvents) {
    if (event.category === 'gap') {
      const fy = event.groupKey;
      const fyLabel = formatFyLabel(fy) ?? `FY ${fy}`;
      const datedIds = event.sourceRefs.flatMap((r) => r.recordIds);
      const relatedFindings = findMatchingFindings(report.findings, [], fy);

      items.push({
        id: event.id,
        sortDateIso: getFyEndIso(fy),
        sortOrder: 1,
        formLabel: 'Missing Accounts',
        title: `No Accounts filing assigned to ${fyLabel}`,
        filingId: null,
        filedDisplay: null,
        fyDisplay: `FY: ${fy.replace('-', '–')}`,
        fyIsInferred: false,
        summary:
          datedIds.length > 0
            ? `No annual Accounts filing is available for ${fyLabel}. Filings carrying filing dates inside ${fyLabel} (${datedIds.join(', ')}) do not substitute for annual accounts. Missing accounts do not prove zero revenue, inactivity, or business closure.`
            : `No annual Accounts filing is available for ${fyLabel}. Missing accounts do not prove zero revenue, inactivity, or business closure.`,
        lifecycleStatus: null,
        anomalyStatus: null,
        evidenceLevel: 'missing_conflicting',
        subKind: 'missing',
        tags: [],
        sourceIds: datedIds,
        relatedFindings,
        isMissingGap: true,
        isLoanConflict: false,
        isScaleAnomaly: false,
        isFilingLag: false,
        isFirstReportedFy: false,
      });
      continue;
    }

    const rawIndex = event.sourceRefs[0]?.rawIndices[0];
    const filing = rawIndex !== undefined ? byRawIndex.get(rawIndex) : undefined;
    if (!filing) {
      continue;
    }

    // Superseded Accounts are rendered inside their active revised filing's entry
    // so original and revised filings are never mistaken for two separate FYs.
    if (supersededRawIndices.has(filing.rawIndex)) {
      continue;
    }

    const { raw } = filing;
    const isFirstReportedFy = filing.tags.includes('first_reported_fy');
    const isScaleAnomaly =
      filing.raw.form === 'Accounts' &&
      report.findings.some(
        (f) =>
          f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK' &&
          f.unverifiedHypothesis?.rawIndex === filing.rawIndex,
      );
    const isFilingLag = filing.tags.includes('filing_timing');
    const isLoanConflict =
      (raw.form === 'Loan registered' || raw.form === 'Loan repaid') &&
      filing.anomalyStatus === 'conflicting';

    const dupRawIndices = dupGroupByActiveIndex.get(filing.rawIndex);
    const duplicateCopies: TimelineDuplicateCopy[] | undefined = dupRawIndices
      ? dupRawIndices
          .map((idx) => byRawIndex.get(idx))
          .filter((f): f is NormalizedFiling => f !== undefined)
          .map((f) => ({
            rawIndex: f.rawIndex,
            id: f.raw.id,
            rawFiled: f.raw.filed,
            filedIso: f.filedIso,
            lifecycleStatus: f.lifecycleStatus,
          }))
      : undefined;

    const revision = revisionByActiveIndex.get(filing.rawIndex);
    const revisionDetail = revision ? buildRevisionDetail(revision, byRawIndex) : undefined;

    const fyDisplay =
      filing.assignedFy !== null
        ? `FY: ${filing.assignedFy.replace('-', '–')}`
        : filing.inferredFy !== null
          ? `Inferred FY: ${filing.inferredFy.replace('-', '–')}`
          : null;

    const matchIndices = [
      filing.rawIndex,
      ...(dupRawIndices ?? []),
      ...(revision ? [revision.supersededRawIndex] : []),
    ];
    const relatedFindings = findMatchingFindings(report.findings, matchIndices);

    const accountsRawSummary = filing.accounts
      ? `Official reported: ${filing.accounts.rawRevenue} ${filing.accounts.rawUnit} revenue · ${filing.accounts.rawReportedProfit} ${filing.accounts.rawUnit} Reported profit`
      : undefined;

    let summary = event.summary;
    if (raw.form === 'Incorporation') {
      summary = `Incorporation filing date only — does not confirm exact legal incorporation date or commercial commencement. Lists directors (${raw.directors.join(', ')}) and initial capital_inr ₹${raw.capital_inr.toLocaleString('en-IN')}.`;
    } else if (raw.form === 'Accounts' && isFirstReportedFy && filing.accounts) {
      const profitWord =
        filing.accounts.reportedProfitInr < 0
          ? 'reported loss'
          : filing.accounts.reportedProfitInr > 0
            ? 'Reported profit'
            : 'zero Reported profit';
      summary = `First reported financial year in supplied records. Revenue: ${filing.accounts.rawRevenue} ${filing.accounts.rawUnit}; ${profitWord}: ${filing.accounts.rawReportedProfit} ${filing.accounts.rawUnit}. Exact accounting period start is not supplied.`;
    } else if (raw.form === 'Accounts' && revision && revisionDetail) {
      summary = `Revised FY ${revision.fy.replace('-', '–')} Accounts (${revision.activeId}) selected as active version, superseding ${revision.supersededId} (Filed: ${revisionDetail.supersededFiled}).`;
    } else if (raw.form === 'Accounts' && isScaleAnomaly && filing.accounts) {
      summary = `Official reported values retained: ${filing.accounts.rawRevenue} ${filing.accounts.rawUnit} revenue and ${filing.accounts.rawReportedProfit} ${filing.accounts.rawUnit} Reported profit. Potential unit-scale anomaly — requires verification against source filing.`;
    } else if (raw.form === 'Accounts' && isFilingLag && filing.accounts) {
      summary = `Filed later than the comparison cohort. Reported financial values (${filing.accounts.rawRevenue} ${filing.accounts.rawUnit} revenue, ${filing.accounts.rawReportedProfit} ${filing.accounts.rawUnit} Reported profit) remain eligible and are not invalidated by filing timing.`;
    } else if (raw.form === 'Accounts' && duplicateCopies && filing.accounts) {
      summary = `${duplicateCopies.length} duplicate raw records detected and counted once in financial analysis. Official reported: ${filing.accounts.rawRevenue} ${filing.accounts.rawUnit} revenue, ${filing.accounts.rawReportedProfit} ${filing.accounts.rawUnit} Reported profit.`;
    } else if (isLoanConflict) {
      const conflictFinding = relatedFindings.find(
        (f) => f.ruleId === 'PAIRED_FILING_DATE_CONFLICT',
      );
      summary =
        conflictFinding?.whyItMatters ??
        'Filing-date conflict detected. Filing dates do not establish actual loan event chronology, facility relationship, or outstanding debt.';
    }

    const title = normalizeDisplayText(
      raw.form === 'Accounts' && isFirstReportedFy
        ? `Accounts — First reported financial year (${formatFyLabel(filing.assignedFy)})`
        : raw.form === 'Accounts' && revision
          ? `Accounts (Revised) — ${formatFyLabel(revision.fy)}`
          : raw.form === 'Accounts' && duplicateCopies
            ? `Accounts (Deduplicated) — ${formatFyLabel(filing.assignedFy)}`
            : raw.form === 'Incorporation'
              ? 'Incorporation filing'
              : event.title,
    );

    const sourceIds = [
      ...new Set([
        raw.id,
        ...(duplicateCopies ? duplicateCopies.map((c) => c.id) : []),
        ...(revision ? [revision.supersededId] : []),
      ]),
    ];

    items.push({
      id: event.id,
      sortDateIso: filing.filedIso ?? '9999-99-99',
      sortOrder: 0,
      formLabel: raw.form,
      title,
      filingId: raw.id,
      filedDisplay: `Filed: ${formatReadableDate(filing.filedIso ?? raw.filed)}`,
      fyDisplay,
      fyIsInferred: filing.assignedFy === null && filing.inferredFy !== null,
      summary,
      lifecycleStatus: filing.lifecycleStatus,
      anomalyStatus: filing.anomalyStatus,
      evidenceLevel: filing.evidenceLevel,
      ...(filing.subKind !== undefined ? { subKind: filing.subKind } : {}),
      tags: [...filing.tags],
      sourceIds,
      relatedFindings,
      ...(duplicateCopies ? { duplicateCopies } : {}),
      ...(revisionDetail ? { revisionDetail } : {}),
      isMissingGap: false,
      isLoanConflict,
      isScaleAnomaly,
      isFilingLag,
      isFirstReportedFy,
      ...(raw.form === 'Incorporation' ? { initialCapitalInr: raw.capital_inr } : {}),
      ...(accountsRawSummary ? { accountsRawSummary } : {}),
    });
  }

  return items.sort((a, b) => {
    if (a.sortDateIso !== b.sortDateIso) {
      return a.sortDateIso.localeCompare(b.sortDateIso);
    }
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.id.localeCompare(b.id);
  });
}
