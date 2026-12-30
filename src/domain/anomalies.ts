import {
  deriveIndianFinancialYear,
  formatFyFromStartYear,
  getFyEndIso,
  getFyStartYear,
  utcDaysBetweenIso,
} from './normalize';
import { convertToInr } from './units';
import { SUPPORTED_MONETARY_UNITS } from './validate';
import type {
  AnomalyDetectionOptions,
  AnomalyDetectionResult,
  AnomalyStatus,
  ContextTag,
  EvidenceLevel,
  Finding,
  MissingConflictKind,
  MissingFySummary,
  MonetaryUnit,
  NormalizedFiling,
  ProvenanceRef,
  ReconciliationResult,
  UnverifiedHypothesis,
  ValidationWarning,
} from './types';

const DEFAULT_SCALE_OUTLIER_RATIO = 10;
const DEFAULT_FILING_LAG_MARGIN_DAYS = 45;

function addTag(tags: readonly ContextTag[], tag: ContextTag): readonly ContextTag[] {
  return tags.includes(tag) ? tags : [...tags, tag];
}

function escalateStatus(
  filing: NormalizedFiling,
  nextAnomaly: AnomalyStatus,
  nextEvidence: EvidenceLevel,
  subKind?: MissingConflictKind,
): NormalizedFiling {
  const anomalyRank: Record<AnomalyStatus, number> = {
    none: 0,
    potential_anomaly: 1,
    conflicting: 2,
  };
  const evidenceRank: Record<EvidenceLevel, number> = {
    verified: 0,
    potential_anomaly: 1,
    missing_conflicting: 2,
  };

  const finalAnomaly =
    anomalyRank[nextAnomaly] > anomalyRank[filing.anomalyStatus]
      ? nextAnomaly
      : filing.anomalyStatus;
  const finalEvidence =
    evidenceRank[nextEvidence] > evidenceRank[filing.evidenceLevel]
      ? nextEvidence
      : filing.evidenceLevel;
  const finalSubKind =
    finalEvidence === 'missing_conflicting' ? (subKind ?? filing.subKind) : filing.subKind;

  return {
    ...filing,
    anomalyStatus: finalAnomaly,
    evidenceLevel: finalEvidence,
    ...(finalSubKind !== undefined ? { subKind: finalSubKind } : {}),
  };
}

function makeRef(
  filings: readonly NormalizedFiling[],
  fields: readonly string[],
  details?: Readonly<Record<string, string | number>>,
): ProvenanceRef {
  return {
    recordIds: filings.map((f) => f.raw.id),
    rawIndices: filings.map((f) => f.rawIndex),
    fields,
    ...(details !== undefined ? { details } : {}),
  };
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid] ?? 0;
  }
  return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

function formatInrAsLakhs(valueInr: number): string {
  return `₹${(valueInr / 100_000).toFixed(2)} lakh`;
}

function buildContiguousFys(minStart: number, maxStart: number): string[] {
  const fys: string[] = [];
  for (let year = minStart; year <= maxStart; year += 1) {
    fys.push(formatFyFromStartYear(year));
  }
  return fys;
}

/**
 * Runs transparent, ID-agnostic anomaly, data-quality, gap, and conflict detection
 * across reconciled filings without modifying raw records or official monetary values.
 */
export function detectAnomalies(
  reconciliation: ReconciliationResult,
  validationWarnings: readonly ValidationWarning[] = [],
  options: AnomalyDetectionOptions = {},
): AnomalyDetectionResult {
  const scaleRatioThreshold = options.scaleOutlierRatioThreshold ?? DEFAULT_SCALE_OUTLIER_RATIO;
  const lagMarginDays = options.filingLagMarginDays ?? DEFAULT_FILING_LAG_MARGIN_DAYS;

  const working: NormalizedFiling[] = reconciliation.filings.map((f) => ({
    ...f,
    tags: [...f.tags],
  }));
  const findings: Finding[] = [];
  const unverifiedHypotheses: UnverifiedHypothesis[] = [];
  const ambiguousFySet = new Set(reconciliation.ambiguousFys);

  const byRawIndex = new Map<number, number>();
  for (let i = 0; i < working.length; i += 1) {
    const filing = working[i];
    if (filing) {
      byRawIndex.set(filing.rawIndex, i);
    }
  }

  // Hygiene context findings from reconciliation & date normalization
  const dmyFilings = working.filter((f) => f.filedFormat === 'dmy');
  if (dmyFilings.length > 0) {
    findings.push({
      id: 'date-format-normalize',
      ruleId: 'DATE_FORMAT_NORMALIZE',
      evidenceLevel: 'verified',
      title: 'Non-ISO filing date format normalized',
      whatFilingSays: `${dmyFilings.length} filing record(s) use DD/MM/YYYY date formatting (${dmyFilings.map((f) => `${f.raw.id}: "${f.raw.filed}"`).join(', ')}).`,
      whyItMatters:
        'Comparing mixed date strings directly can break chronological sorting and hide duplicate records.',
      howHandled:
        'Valid filing dates are normalized to ISO YYYY-MM-DD for matching and ordering while keeping the original raw date strings intact.',
      sourceRefs: [makeRef(dmyFilings, ['filed'])],
      affectedFys: [...new Set(dmyFilings.map((f) => f.assignedFy).filter((fy): fy is string => fy !== null))],
      requiresVerification: false,
    });
  }

  for (const dupGroup of reconciliation.duplicateGroups) {
    const groupFilings = [dupGroup.activeRawIndex, ...dupGroup.duplicateRawIndices]
      .map((rawIdx) => {
        const idx = byRawIndex.get(rawIdx);
        return idx !== undefined ? working[idx] : undefined;
      })
      .filter((f): f is NormalizedFiling => f !== undefined);

    findings.push({
      id: `exact-duplicate-${dupGroup.activeRawIndex}`,
      ruleId: 'EXACT_DUPLICATE',
      evidenceLevel: 'verified',
      title: `Duplicate filing deduplicated (${dupGroup.recordIds[0] ?? 'record'})`,
      whatFilingSays: `${groupFilings.length} records share identical ID, form, normalized filing date, financial year, and content (${groupFilings.map((f) => `index ${f.rawIndex}: "${f.raw.filed}"`).join('; ')}).`,
      whyItMatters:
        'Counting duplicate entries more than once inflates financial totals and misrepresents filing volume.',
      howHandled:
        'All raw records remain retained in the ledger. Only one record stays active for downstream analysis; additional copies are marked duplicate.',
      sourceRefs: [makeRef(groupFilings, ['id', 'form', 'filed', 'financial_year'])],
      affectedFys: [...new Set(groupFilings.map((f) => f.assignedFy).filter((fy): fy is string => fy !== null))],
      requiresVerification: false,
    });
  }

  for (const revision of reconciliation.revisions) {
    const activeIdx = byRawIndex.get(revision.activeRawIndex);
    const supersededIdx = byRawIndex.get(revision.supersededRawIndex);
    const activeFiling = activeIdx !== undefined ? working[activeIdx] : undefined;
    const supersededFiling = supersededIdx !== undefined ? working[supersededIdx] : undefined;

    if (activeFiling && supersededFiling) {
      findings.push({
        id: `revision-selection-${revision.fy}-${revision.activeRawIndex}`,
        ruleId: 'REVISION_SELECTION',
        evidenceLevel: 'verified',
        title: `Revised Accounts selected for FY ${revision.fy}`,
        whatFilingSays: `FY ${revision.fy} has an earlier Accounts filing (${supersededFiling.raw.id}, filed ${supersededFiling.filedIso ?? supersededFiling.raw.filed}) and a later filing explicitly marked revised (${activeFiling.raw.id}, filed ${activeFiling.filedIso ?? activeFiling.raw.filed}; filing-date interval: ${revision.filingDateGapDays ?? 'unknown'} days).`,
        whyItMatters:
          'Adding both filings together would double-count FY accounts, while ignoring the revision would use superseded figures.',
        howHandled:
          `${activeFiling.raw.id} is selected as the active FY ${revision.fy} record and ${supersededFiling.raw.id} is retained as superseded. Deltas recorded: revenue ${revision.revenueDeltaInr >= 0 ? '+' : ''}${formatInrAsLakhs(revision.revenueDeltaInr)}, reported profit ${revision.reportedProfitDeltaInr >= 0 ? '+' : ''}${formatInrAsLakhs(revision.reportedProfitDeltaInr)}.`,
        sourceRefs: [revision.provenance],
        affectedFys: [revision.fy],
        requiresVerification: false,
      });
    }
  }

  // 1. Mixed monetary units
  const accountFilings = working.filter((f) => f.raw.form === 'Accounts' && f.accounts !== undefined);
  const distinctUnits = [...new Set(accountFilings.map((f) => f.accounts?.rawUnit).filter((u): u is MonetaryUnit => u !== undefined))];
  if (distinctUnits.length > 1) {
    findings.push({
      id: 'mixed-monetary-units',
      ruleId: 'MIXED_UNITS',
      evidenceLevel: 'verified',
      title: 'Mixed monetary units across Accounts filings',
      whatFilingSays: `Accounts filings report amounts in ${distinctUnits.length} different units: ${distinctUnits.join(', ')}.`,
      whyItMatters:
        'Combining or plotting unnormalized raw numbers produces meaningless comparisons and totals.',
      howHandled:
        'Amounts are converted into safe integer INR for consistent comparison while preserving every original value and unit.',
      sourceRefs: [makeRef(accountFilings, ['unit', 'revenue', 'profit'])],
      affectedFys: [...new Set(accountFilings.map((f) => f.assignedFy).filter((fy): fy is string => fy !== null))],
      requiresVerification: false,
    });
  }

  // 2. First reported financial year
  const activeAccountsByFy = working
    .filter(
      (f) =>
        f.raw.form === 'Accounts' &&
        f.lifecycleStatus === 'active' &&
        f.assignedFy !== null &&
        f.accounts !== undefined,
    )
    .sort((a, b) => getFyStartYear(a.assignedFy ?? '0000-00') - getFyStartYear(b.assignedFy ?? '0000-00'));

  const firstAccount = activeAccountsByFy[0];
  const firstReportedFy = firstAccount?.assignedFy ?? null;
  if (firstAccount && firstReportedFy !== null) {
    const idx = byRawIndex.get(firstAccount.rawIndex);
    if (idx !== undefined && working[idx]) {
      working[idx] = {
        ...working[idx],
        tags: addTag(working[idx].tags, 'first_reported_fy'),
      };
    }

    findings.push({
      id: `first-reported-fy-${firstReportedFy}`,
      ruleId: 'FIRST_REPORTED_FY_SCOPE',
      evidenceLevel: 'verified',
      title: `First reported financial year: FY ${firstReportedFy}`,
      whatFilingSays: `${firstAccount.raw.id} is the earliest Accounts filing in this dataset, assigned to FY ${firstReportedFy} (filed ${firstAccount.filedIso ?? firstAccount.raw.filed}).`,
      whyItMatters:
        'Treating the earliest available financial year as a confirmed partial year or business start date risks misleading year-over-year comparisons.',
      howHandled:
        'Labelled strictly as "First reported financial year". Exact reporting-period start, legal incorporation date, and commercial commencement are not inferred from filing dates.',
      sourceRefs: [makeRef([firstAccount], ['financial_year', 'filed'])],
      affectedFys: [firstReportedFy],
      requiresVerification: false,
    });
  }

  // 3. Inferred financial years (for null assignedFy)
  const inferredFilings = working.filter((f) => f.assignedFy === null && f.inferredFy !== null);
  if (inferredFilings.length > 0) {
    findings.push({
      id: 'inferred-financial-years',
      ruleId: 'INFERRED_FINANCIAL_YEAR',
      evidenceLevel: 'verified',
      title: 'Financial year derived separately for filings without assigned FY',
      whatFilingSays: `${inferredFilings.length} filing(s) have financial_year: null in the source JSON (${inferredFilings.map((f) => f.raw.id).join(', ')}).`,
      whyItMatters:
        'Event-based filings do not specify a reporting year, so grouping them requires noting the basis of placement.',
      howHandled:
        'Original financial_year: null is preserved verbatim. A separate inferredFy is derived from valid filing dates using the Indian April–March convention and tagged explicitly.',
      sourceRefs: [makeRef(inferredFilings, ['financial_year', 'filed'])],
      affectedFys: [...new Set(inferredFilings.map((f) => f.inferredFy).filter((fy): fy is string => fy !== null))],
      requiresVerification: false,
    });
  }

  // 4. Unexpected fields preserved from validation warnings
  const unexpectedWarnings = validationWarnings.filter((w) => w.code === 'UNEXPECTED_FIELD');
  for (let i = 0; i < unexpectedWarnings.length; i += 1) {
    const warning = unexpectedWarnings[i];
    if (!warning) {
      continue;
    }
    const matchingFiling =
      warning.recordIndex !== undefined
        ? working.find((f) => f.rawIndex === warning.recordIndex)
        : undefined;

    if (matchingFiling) {
      const idx = byRawIndex.get(matchingFiling.rawIndex);
      if (idx !== undefined && working[idx]) {
        working[idx] = escalateStatus(
          {
            ...working[idx],
            tags: addTag(working[idx].tags, 'unexpected_fields'),
          },
          'potential_anomaly',
          'potential_anomaly',
        );
      }
    }

    findings.push({
      id: `unexpected-field-${i}-${warning.field}`,
      ruleId: 'UNEXPECTED_FIELD_WARNING',
      evidenceLevel: 'potential_anomaly',
      title: `Unexpected field preserved: ${warning.field}`,
      whatFilingSays: `An unexpected property "${warning.field}" was found at ${warning.path}.`,
      whyItMatters:
        'Silently stripping unknown fields can hide schema changes or supplementary disclosures.',
      howHandled:
        'The property is preserved verbatim on the raw record and flagged for schema review.',
      sourceRefs: [
        matchingFiling
          ? makeRef([matchingFiling], [warning.field], { path: warning.path })
          : {
              recordIds: [],
              rawIndices: [],
              fields: [warning.field],
              details: { path: warning.path },
            },
      ],
      affectedFys:
        matchingFiling?.assignedFy !== undefined && matchingFiling.assignedFy !== null
          ? [matchingFiling.assignedFy]
          : [],
      requiresVerification: true,
    });
  }

  // 5. Ambiguous duplicate FY accounts
  for (const fy of reconciliation.ambiguousFys) {
    const competing = working.filter(
      (f) => f.raw.form === 'Accounts' && f.lifecycleStatus !== 'duplicate' && f.assignedFy === fy,
    );

    findings.push({
      id: `ambiguous-fy-accounts-${fy}`,
      ruleId: 'AMBIGUOUS_DUPLICATE_FY',
      evidenceLevel: 'missing_conflicting',
      subKind: 'conflicting',
      title: `Conflicting Accounts filings for FY ${fy}`,
      whatFilingSays: `${competing.length} distinct Accounts filings exist for FY ${fy} (${competing.map((f) => f.raw.id).join(', ')}) without unambiguous evidence identifying which is authoritative.`,
      whyItMatters:
        'Arbitrarily picking one filing could misstate the company’s financial position for that year.',
      howHandled:
        'No authoritative filing is selected automatically; all competing records remain visible and flagged as conflicting.',
      sourceRefs: [makeRef(competing, ['id', 'filed', 'financial_year', 'unit', 'revenue', 'profit', 'note'])],
      affectedFys: [fy],
      requiresVerification: true,
    });
  }

  // 6. Potential unit-scale anomaly (checks non-ambiguous active Accounts with immediate FY neighbors)
  const unambiguousAccountsByFy = new Map<string, NormalizedFiling>();
  for (const acct of activeAccountsByFy) {
    if (acct.assignedFy !== null && !ambiguousFySet.has(acct.assignedFy)) {
      unambiguousAccountsByFy.set(acct.assignedFy, acct);
    }
  }

  const orderedUnambiguousFys = [...unambiguousAccountsByFy.keys()].sort(
    (a, b) => getFyStartYear(a) - getFyStartYear(b),
  );

  for (const fy of orderedUnambiguousFys) {
    const currYear = getFyStartYear(fy);
    const prev = unambiguousAccountsByFy.get(formatFyFromStartYear(currYear - 1));
    const curr = unambiguousAccountsByFy.get(fy);
    const next = unambiguousAccountsByFy.get(formatFyFromStartYear(currYear + 1));

    if (!prev?.accounts || !curr?.accounts || !next?.accounts) {
      continue;
    }

    const prevRev = prev.accounts.revenueInr;
    const currRev = curr.accounts.revenueInr;
    const nextRev = next.accounts.revenueInr;

    if (prevRev <= 0 || currRev <= 0 || nextRev <= 0) {
      continue;
    }

    const dropAndRebound =
      prevRev / currRev >= scaleRatioThreshold && nextRev / currRev >= scaleRatioThreshold;
    const spikeAndDrop =
      currRev / prevRev >= scaleRatioThreshold && currRev / nextRev >= scaleRatioThreshold;

    if (!dropAndRebound && !spikeAndDrop) {
      continue;
    }

    // Check alternate Indian unit hypotheses strictly as unverified metadata
    let hypothesis: UnverifiedHypothesis | undefined;
    const lowNeighbor = Math.min(prevRev, nextRev);
    const highNeighbor = Math.max(prevRev, nextRev);

    for (const candidateUnit of SUPPORTED_MONETARY_UNITS) {
      if (candidateUnit === curr.accounts.rawUnit) {
        continue;
      }

      const altRev = convertToInr(curr.accounts.rawRevenue, candidateUnit);
      const altProfit = convertToInr(curr.accounts.rawReportedProfit, candidateUnit);
      if (!altRev.ok || !altProfit.ok) {
        continue;
      }

      const withinNeighbors =
        altRev.data.valueInr >= lowNeighbor * 0.5 && altRev.data.valueInr <= highNeighbor * 2;
      if (withinNeighbors) {
        hypothesis = {
          recordId: curr.raw.id,
          rawIndex: curr.rawIndex,
          fy,
          officialUnit: curr.accounts.rawUnit,
          assumedUnit: candidateUnit,
          revenueInr: altRev.data.valueInr,
          reportedProfitInr: altProfit.data.valueInr,
          disclaimer:
            `Unverified hypothesis only: if ${curr.raw.id} were in "${candidateUnit}" instead of its official "${curr.accounts.rawUnit}" unit, revenue would be ${formatInrAsLakhs(altRev.data.valueInr)}. The official reported value is unchanged and requires source-document verification.`,
        };
        break;
      }
    }

    const idx = byRawIndex.get(curr.rawIndex);
    if (idx !== undefined && working[idx]) {
      working[idx] = escalateStatus(working[idx], 'potential_anomaly', 'potential_anomaly');
    }

    if (hypothesis) {
      unverifiedHypotheses.push(hypothesis);
    }

    findings.push({
      id: `scale-outlier-${fy}-${curr.rawIndex}`,
      ruleId: 'SCALE_OUTLIER_UNIT_CHECK',
      evidenceLevel: 'potential_anomaly',
      title: `Potential unit-scale anomaly in FY ${fy} (${curr.raw.id})`,
      whatFilingSays: `${curr.raw.id} reports revenue of ${curr.accounts.rawRevenue} ${curr.accounts.rawUnit} (${formatInrAsLakhs(currRev)}) and reported profit of ${curr.accounts.rawReportedProfit} ${curr.accounts.rawUnit} (${formatInrAsLakhs(curr.accounts.reportedProfitInr)}), between FY ${prev.assignedFy} (${formatInrAsLakhs(prevRev)}) and FY ${next.assignedFy} (${formatInrAsLakhs(nextRev)}).`,
      whyItMatters:
        'An extreme single-year swing of this magnitude can indicate a unit-label discrepancy or an unusual business event and would severely distort automated growth trends if treated as routine.',
      howHandled:
        `The official reported unit ("${curr.accounts.rawUnit}") and values are preserved unchanged, and the filing stays active with anomaly status "potential_anomaly". ${hypothesis ? `An alternative "${hypothesis.assumedUnit}" reading is recorded separately as an unverified hypothesis only.` : 'Verify directly against the original source filing.'}`,
      sourceRefs: [makeRef([prev, curr, next], ['unit', 'revenue', 'profit', 'financial_year'])],
      affectedFys: [fy],
      requiresVerification: true,
      ...(hypothesis !== undefined ? { unverifiedHypothesis: hypothesis } : {}),
    });
  }

  // 7. Filing-lag outlier (uses actual filing dates vs. FY end only — never filing ID order)
  const lagCandidates = working
    .filter(
      (f) =>
        f.raw.form === 'Accounts' &&
        f.lifecycleStatus === 'active' &&
        !f.tags.includes('revised') &&
        f.assignedFy !== null &&
        f.filedIso !== null,
    )
    .map((f) => {
      const fy = f.assignedFy ?? '';
      const fyEndIso = getFyEndIso(fy);
      const lagDays = utcDaysBetweenIso(fyEndIso, f.filedIso ?? fyEndIso);
      return { filing: f, fy, fyEndIso, lagDays };
    });

  if (lagCandidates.length >= 3) {
    const medianLagDays = median(lagCandidates.map((c) => c.lagDays));
    for (const candidate of lagCandidates) {
      if (candidate.lagDays <= medianLagDays + lagMarginDays) {
        continue;
      }

      const idx = byRawIndex.get(candidate.filing.rawIndex);
      if (idx !== undefined && working[idx]) {
        working[idx] = escalateStatus(
          {
            ...working[idx],
            tags: addTag(working[idx].tags, 'filing_timing'),
          },
          'potential_anomaly',
          'potential_anomaly',
        );
      }

      findings.push({
        id: `filing-lag-${candidate.fy}-${candidate.filing.rawIndex}`,
        ruleId: 'FILING_LAG_OUTLIER',
        evidenceLevel: 'potential_anomaly',
        title: `Unusual filing timing for FY ${candidate.fy} (${candidate.filing.raw.id})`,
        whatFilingSays: `${candidate.filing.raw.id} (FY ${candidate.fy}) has filing date ${candidate.filing.filedIso}, which is ${candidate.lagDays} calendar days after ${candidate.fyEndIso} (company median: ${medianLagDays} days across non-revised active Accounts filings).`,
        whyItMatters:
          'A later-than-typical filing date may reflect an extended deadline or delayed submission and warrants verification, though timing alone does not indicate financial misstatement.',
        howHandled:
          'The filing stays active and its reported figures are not altered. Timing is flagged as a potential anomaly based strictly on actual filing dates (never filing ID order).',
        sourceRefs: [
          makeRef([candidate.filing], ['filed', 'financial_year'], {
            lagDays: candidate.lagDays,
            medianLagDays,
            fyEndIso: candidate.fyEndIso,
          }),
        ],
        affectedFys: [candidate.fy],
        requiresVerification: true,
      });
    }
  }

  // Contiguous FY span from assigned FYs on Accounts & Annual returns
  const fyStartYears = working
    .filter(
      (f) =>
        (f.raw.form === 'Accounts' || f.raw.form === 'Annual return') && f.assignedFy !== null,
    )
    .map((f) => getFyStartYear(f.assignedFy ?? '0000-00'));

  const contiguousFys =
    fyStartYears.length > 0
      ? buildContiguousFys(Math.min(...fyStartYears), Math.max(...fyStartYears))
      : [];

  // 8. Missing financial-year accounts (kept distinct from filings dated in that FY)
  const fyWithAccounts = new Set(
    working
      .filter((f) => f.raw.form === 'Accounts' && f.assignedFy !== null)
      .map((f) => f.assignedFy ?? ''),
  );
  const missingFySummaries: MissingFySummary[] = [];

  for (const fy of contiguousFys) {
    if (fyWithAccounts.has(fy)) {
      continue;
    }

    const filingsDatedInThisFy = working.filter(
      (f) =>
        f.lifecycleStatus !== 'duplicate' &&
        f.filedIso !== null &&
        deriveIndianFinancialYear(f.filedIso) === fy,
    );

    missingFySummaries.push({ fy, filingsDatedInThisFy });

    const datedNote =
      filingsDatedInThisFy.length > 0
        ? ` Separately, ${filingsDatedInThisFy.length} filing(s) carry filing dates within ${fy} (${filingsDatedInThisFy.map((f) => `${f.raw.id}: ${f.raw.form} for ${f.assignedFy ?? 'no assigned FY'}`).join('; ')}).`
        : '';

    findings.push({
      id: `missing-fy-accounts-${fy}`,
      ruleId: 'MISSING_FY_ACCOUNTS',
      evidenceLevel: 'missing_conflicting',
      subKind: 'missing',
      title: `No Accounts filing assigned to FY ${fy}`,
      whatFilingSays: `No record in the dataset has form "Accounts" and financial_year "${fy}".${datedNote}`,
      whyItMatters:
        'A missing financial year leaves a gap in historical records. It does not prove zero revenue, business inactivity, or non-compliance.',
      howHandled:
        'Represented explicitly as missing (never as zero). Filings submitted during that calendar window are tracked separately from FY-assigned accounts.',
      sourceRefs:
        filingsDatedInThisFy.length > 0
          ? [makeRef(filingsDatedInThisFy, ['id', 'form', 'filed', 'financial_year'])]
          : [],
      affectedFys: [fy],
      requiresVerification: true,
    });
  }

  // 9. Missing annual returns & non-adjacent shareholder-count change
  const annualReturns = working
    .filter(
      (f) =>
        f.raw.form === 'Annual return' &&
        f.lifecycleStatus === 'active' &&
        f.assignedFy !== null,
    )
    .sort((a, b) => getFyStartYear(a.assignedFy ?? '0000-00') - getFyStartYear(b.assignedFy ?? '0000-00'));

  const fyWithAnnualReturn = new Set(annualReturns.map((f) => f.assignedFy ?? ''));
  const missingArFys = contiguousFys.filter((fy) => !fyWithAnnualReturn.has(fy));

  if (missingArFys.length > 0) {
    const latestAr = annualReturns[annualReturns.length - 1];
    findings.push({
      id: 'missing-annual-returns',
      ruleId: 'MISSING_ANNUAL_RETURNS',
      evidenceLevel: 'missing_conflicting',
      subKind: 'missing',
      title: `Annual returns missing for ${missingArFys.length} of ${contiguousFys.length} financial years`,
      whatFilingSays: `Annual return filings are absent for: ${missingArFys.join(', ')}.${latestAr ? ` Latest available snapshot is FY ${latestAr.assignedFy} (${latestAr.raw.id}).` : ''}`,
      whyItMatters:
        'Without annual returns for those years, shareholder-count history between reported snapshots cannot be confirmed.',
      howHandled:
        'Shareholder counts are shown only for years with actual Annual return filings; missing years are never interpolated or assumed unchanged.',
      sourceRefs: annualReturns.length > 0 ? [makeRef(annualReturns, ['financial_year', 'shareholders'])] : [],
      affectedFys: missingArFys,
      requiresVerification: true,
    });
  }

  for (let i = 1; i < annualReturns.length; i += 1) {
    const prev = annualReturns[i - 1];
    const curr = annualReturns[i];
    if (
      !prev ||
      !curr ||
      prev.raw.form !== 'Annual return' ||
      curr.raw.form !== 'Annual return' ||
      prev.assignedFy === null ||
      curr.assignedFy === null
    ) {
      continue;
    }

    const prevYear = getFyStartYear(prev.assignedFy);
    const currYear = getFyStartYear(curr.assignedFy);
    const hasGap = currYear - prevYear > 1;

    if (!hasGap || prev.raw.shareholders === curr.raw.shareholders) {
      continue;
    }

    const intermediateFys = buildContiguousFys(prevYear + 1, currYear - 1);
    findings.push({
      id: `shareholder-change-${prev.assignedFy}-to-${curr.assignedFy}`,
      ruleId: 'NON_ADJACENT_SHAREHOLDER_CHANGE',
      evidenceLevel: 'potential_anomaly',
      title: `Shareholder count changed across missing Annual return years (${prev.raw.shareholders} → ${curr.raw.shareholders})`,
      whatFilingSays: `Annual return ${prev.raw.id} (FY ${prev.assignedFy}) reports ${prev.raw.shareholders} shareholders, and ${curr.raw.id} (FY ${curr.assignedFy}) reports ${curr.raw.shareholders} shareholders. Intermediate Annual returns (${intermediateFys.join(', ')}) are not present.`,
      whyItMatters:
        'The records show a change between snapshots but do not establish when ownership changed, who joined or exited, or which event caused it.',
      howHandled:
        'Only known snapshots are reported. No link is assumed between this change and any share allotment or unnamed investors.',
      sourceRefs: [makeRef([prev, curr], ['financial_year', 'shareholders', 'filed'])],
      affectedFys: [prev.assignedFy, ...intermediateFys, curr.assignedFy],
      requiresVerification: true,
    });
  }

  // 10. Paired filing-date conflicts (loans & director pairs)
  let hasLoanFilingDateConflict = false;
  const loanRegistrations = working.filter(
    (f) => f.raw.form === 'Loan registered' && f.lifecycleStatus === 'active' && f.filedIso !== null,
  );
  const loanRepayments = working.filter(
    (f) => f.raw.form === 'Loan repaid' && f.lifecycleStatus === 'active' && f.filedIso !== null,
  );

  for (const reg of loanRegistrations) {
    if (reg.raw.form !== 'Loan registered') {
      continue;
    }
    const regKey = `${reg.raw.lender.trim().toLowerCase()}|${reg.raw.amount_inr}`;

    for (const rep of loanRepayments) {
      if (rep.raw.form !== 'Loan repaid') {
        continue;
      }
      const repKey = `${rep.raw.lender.trim().toLowerCase()}|${rep.raw.amount_inr}`;

      if (regKey !== repKey || (rep.filedIso ?? '') >= (reg.filedIso ?? '')) {
        continue;
      }

      hasLoanFilingDateConflict = true;
      const gapDays = utcDaysBetweenIso(rep.filedIso ?? '', reg.filedIso ?? '');

      const regIdx = byRawIndex.get(reg.rawIndex);
      const repIdx = byRawIndex.get(rep.rawIndex);
      if (regIdx !== undefined && working[regIdx]) {
        working[regIdx] = escalateStatus(
          working[regIdx],
          'conflicting',
          'missing_conflicting',
          'conflicting',
        );
      }
      if (repIdx !== undefined && working[repIdx]) {
        working[repIdx] = escalateStatus(
          working[repIdx],
          'conflicting',
          'missing_conflicting',
          'conflicting',
        );
      }

      findings.push({
        id: `paired-loan-conflict-${reg.rawIndex}-${rep.rawIndex}`,
        ruleId: 'PAIRED_FILING_DATE_CONFLICT',
        evidenceLevel: 'missing_conflicting',
        subKind: 'conflicting',
        title: `Loan filing-date conflict (${reg.raw.lender})`,
        whatFilingSays: `The filing labelled "Loan repaid" (${rep.raw.id}, filing date ${rep.filedIso}) carries a filing date ${gapDays} days earlier than the filing labelled "Loan registered" (${reg.raw.id}, filing date ${reg.filedIso}). Both list lender "${reg.raw.lender}" and amount_inr ${reg.raw.amount_inr}.`,
        whyItMatters:
          'Because filing dates do not establish actual loan event dates and no loan/charge identifier is provided, the real chronology, whether both filings refer to the same facility, and current debt status cannot be determined from these records.',
        howHandled:
          'Both records remain flagged as conflicting with original filing dates intact. The app never states the loan was repaid before registration and never infers that outstanding debt is zero.',
        sourceRefs: [
          makeRef([rep, reg], ['form', 'filed', 'lender', 'amount_inr'], {
            filingDateGapDays: gapDays,
          }),
        ],
        affectedFys: [],
        requiresVerification: true,
      });
    }
  }

  // Defensive pairing for director filings (if same name leaves before joining by filing date)
  const directorJoins = working.filter(
    (f) => f.raw.form === 'Director joined' && f.lifecycleStatus === 'active' && f.filedIso !== null,
  );
  const directorLeaves = working.filter(
    (f) => f.raw.form === 'Director left' && f.lifecycleStatus === 'active' && f.filedIso !== null,
  );
  for (const join of directorJoins) {
    if (join.raw.form !== 'Director joined') {
      continue;
    }
    for (const leave of directorLeaves) {
      if (leave.raw.form !== 'Director left') {
        continue;
      }
      if (
        join.raw.name.trim().toLowerCase() !== leave.raw.name.trim().toLowerCase() ||
        (leave.filedIso ?? '') >= (join.filedIso ?? '')
      ) {
        continue;
      }

      const gapDays = utcDaysBetweenIso(leave.filedIso ?? '', join.filedIso ?? '');
      findings.push({
        id: `paired-director-conflict-${join.rawIndex}-${leave.rawIndex}`,
        ruleId: 'PAIRED_FILING_DATE_CONFLICT',
        evidenceLevel: 'missing_conflicting',
        subKind: 'conflicting',
        title: `Director filing-date conflict (${join.raw.name})`,
        whatFilingSays: `The filing labelled "Director left" (${leave.raw.id}, filing date ${leave.filedIso}) has a filing date ${gapDays} days earlier than "Director joined" (${join.raw.id}, filing date ${join.filedIso}) for "${join.raw.name}".`,
        whyItMatters:
          'Filing dates do not necessarily reflect effective appointment or resignation dates, so actual board tenure cannot be determined from these records alone.',
        howHandled:
          'Flagged as a filing-date conflict without altering dates or assuming appointment chronology.',
        sourceRefs: [
          makeRef([leave, join], ['form', 'filed', 'name'], { filingDateGapDays: gapDays }),
        ],
        affectedFys: [],
        requiresVerification: true,
      });
    }
  }

  // 11. Missing critical disclosures
  const missingItems: string[] = [
    'Company identification details (CIN, registered office address, business activity/NIC code)',
    'Exact legal incorporation date and commercial commencement date (only filing dates are supplied)',
    'Accounting definition of "profit" (PAT, PBT, EBITDA, or another measure is not stated)',
    'Balance sheet, cash flow statement, and auditor report/qualifications',
  ];

  const hasShareAllotment = working.some((f) => f.raw.form === 'Share allotment');
  if (hasShareAllotment) {
    missingItems.push(
      'Share face value, securities premium split, paid-up capital status, and whether shares were allotted to existing or external shareholders',
    );
  }

  const hasLoan = working.some(
    (f) => f.raw.form === 'Loan registered' || f.raw.form === 'Loan repaid',
  );
  if (hasLoan) {
    missingItems.push(
      'Loan/charge identifiers, actual registration/repayment dates, and current outstanding debt balance',
    );
  }

  const hasDirectorChange = working.some(
    (f) => f.raw.form === 'Director joined' || f.raw.form === 'Director left',
  );
  if (hasDirectorChange) {
    missingItems.push(
      'Effective appointment/resignation dates and a current verified director roster',
    );
  }

  if (reconciliation.revisions.length > 0) {
    missingItems.push('Explanation/reason for revised Accounts figures');
  }

  if (working.length > 0) {
    findings.push({
      id: 'missing-critical-disclosures',
      ruleId: 'MISSING_CRITICAL_DISCLOSURES',
      evidenceLevel: 'missing_conflicting',
      subKind: 'missing',
      title: 'Material disclosures not present in the dataset',
      whatFilingSays: `The supplied dataset does not include: ${missingItems.join('; ')}.`,
      whyItMatters:
        'Summary filings alone are insufficient for complete financial, tax, or legal due diligence.',
      howHandled:
        'Missing disclosures are surfaced explicitly so users do not assume unstated facts.',
      sourceRefs: [
        {
          recordIds: working.map((f) => f.raw.id),
          rawIndices: working.map((f) => f.rawIndex),
          fields: ['form'],
          details: { missingCategoryCount: missingItems.length },
        },
      ],
      affectedFys: [],
      requiresVerification: true,
    });
  }

  return {
    filings: working,
    findings,
    missingFySummaries,
    unverifiedHypotheses,
    firstReportedFy,
    hasLoanFilingDateConflict,
  };
}
