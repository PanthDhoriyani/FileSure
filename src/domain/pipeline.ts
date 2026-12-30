import { detectAnomalies } from './anomalies';
import { calculateFinancialMetrics } from './calculations';
import { normalizeFilings } from './normalize';
import { reconcileFilings } from './reconcile';
import { validateDataset } from './validate';
import type {
  AnomalyDetectionOptions,
  CompanyIntelligenceReport,
  EquityDisclosures,
  LoanDisclosures,
  NormalizedFiling,
  PipelineError,
  PipelineResult,
  TimelineEvent,
} from './types';

function formatInrCompact(valueInr: number): string {
  if (Math.abs(valueInr) >= 10_000_000) {
    return `₹${(valueInr / 10_000_000).toFixed(2)} Cr`;
  }
  return `₹${(valueInr / 100_000).toFixed(2)} L`;
}

function buildEquityDisclosures(filings: readonly NormalizedFiling[]): EquityDisclosures {
  const incorp = filings.find(
    (f) => f.raw.form === 'Incorporation' && f.lifecycleStatus === 'active',
  );
  const initialCapitalFiling =
    incorp && incorp.raw.form === 'Incorporation'
      ? {
          capitalInr: incorp.raw.capital_inr,
          filedIso: incorp.filedIso,
          provenance: {
            recordIds: [incorp.raw.id],
            rawIndices: [incorp.rawIndex],
            fields: ['capital_inr', 'filed'],
            formula: 'Direct value from Incorporation filing',
            inputs: { capital_inr: incorp.raw.capital_inr },
            eligibilityNote: 'Kept separate from share allotments; never aggregated.',
          },
        }
      : null;

  const shareAllotments = filings
    .filter((f) => f.raw.form === 'Share allotment' && f.lifecycleStatus === 'active')
    .map((f) => {
      if (f.raw.form !== 'Share allotment') {
        throw new Error('Unexpected non-Share allotment record');
      }
      const impliedIssuePriceInr = f.raw.shares > 0 ? f.raw.raised_inr / f.raw.shares : null;
      return {
        shares: f.raw.shares,
        raisedInr: f.raw.raised_inr,
        impliedIssuePriceInr,
        filedIso: f.filedIso,
        provenance: {
          recordIds: [f.raw.id],
          rawIndices: [f.rawIndex],
          fields: ['shares', 'raised_inr', 'filed'],
          formula: 'impliedIssuePriceInr = raised_inr / shares',
          inputs: { shares: f.raw.shares, raised_inr: f.raw.raised_inr },
          eligibilityNote: 'Kept separate from initial capital disclosure; never aggregated.',
        },
      };
    });

  return {
    initialCapitalFiling,
    shareAllotments,
    caveat:
      'Initial capital and share allotment disclosures are kept separate. The dataset does not establish paid-up capital, share face value, securities premium, or whether shares were allotted to existing or external shareholders.',
  };
}

function buildLoanDisclosures(
  filings: readonly NormalizedFiling[],
  hasFilingDateConflict: boolean,
): LoanDisclosures {
  const loanFilings = filings.filter(
    (f) => f.raw.form === 'Loan registered' || f.raw.form === 'Loan repaid',
  );

  return {
    filings: loanFilings,
    hasFilingDateConflict,
    conflictSummary: hasFilingDateConflict
      ? 'A filing labelled "Loan repaid" carries an earlier filing date than a matching filing labelled "Loan registered". Filing dates do not establish actual loan event chronology.'
      : null,
    debtStatusCaveat:
      'Loan/charge identifiers and actual registration or repayment dates are not supplied. Outstanding debt balance cannot be established from these records and is never assumed to be zero.',
  };
}

function buildTimelineEvents(
  filings: readonly NormalizedFiling[],
  missingFySummaries: readonly { readonly fy: string; readonly filingsDatedInThisFy: readonly NormalizedFiling[] }[],
): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  for (const filing of filings) {
    if (filing.lifecycleStatus === 'duplicate') {
      continue;
    }

    const { raw } = filing;
    const dateDisplay = `Filed: ${filing.filedIso ?? raw.filed}`;
    const isConflictingLoan =
      (raw.form === 'Loan registered' || raw.form === 'Loan repaid') &&
      filing.anomalyStatus === 'conflicting';
    const groupKey = isConflictingLoan
      ? 'filing-date-conflict'
      : (filing.assignedFy ?? filing.inferredFy ?? 'undated');

    let category: TimelineEvent['category'];
    let title: string;
    let summary: string;

    switch (raw.form) {
      case 'Incorporation':
        category = 'formation';
        title = 'Incorporation filing submitted';
        summary = `${raw.id}: Lists directors (${raw.directors.join(', ')}) and capital_inr ${formatInrCompact(raw.capital_inr)}. Filing date does not confirm exact legal incorporation or business commencement date.`;
        break;
      case 'Accounts':
        category = 'accounts';
        title = filing.tags.includes('revised')
          ? `Accounts filing (Revised) — FY ${filing.assignedFy ?? 'unknown'}`
          : filing.lifecycleStatus === 'superseded'
            ? `Accounts filing (Superseded) — FY ${filing.assignedFy ?? 'unknown'}`
            : `Accounts filing — FY ${filing.assignedFy ?? 'unknown'}`;
        summary = filing.accounts
          ? `${raw.id}: Official reported ${raw.revenue} ${raw.unit} revenue and ${raw.profit} ${raw.unit} reported profit.`
          : `${raw.id}: Accounts record present (monetary conversion unavailable).`;
        break;
      case 'Annual return':
        category = 'annual_return';
        title = `Annual return — FY ${filing.assignedFy ?? 'unknown'}`;
        summary = `${raw.id}: Reports ${raw.shareholders} shareholders.`;
        break;
      case 'Share allotment':
        category = 'share_allotment';
        title = 'Share allotment filing';
        summary = `${raw.id}: ${raw.shares.toLocaleString('en-IN')} shares, raised_inr ${formatInrCompact(raw.raised_inr)}. Face value, premium, and allottee type unstated.`;
        break;
      case 'Loan registered':
        category = 'loan';
        title = 'Loan registered filing';
        summary = `${raw.id}: Lender "${raw.lender}", amount_inr ${formatInrCompact(raw.amount_inr)}. Filing date does not establish actual loan registration date.`;
        break;
      case 'Loan repaid':
        category = 'loan';
        title = 'Loan repaid filing';
        summary = `${raw.id}: Lender "${raw.lender}", amount_inr ${formatInrCompact(raw.amount_inr)}. Filing date does not establish actual repayment date or current debt balance.`;
        break;
      case 'Director left':
        category = 'director';
        title = `Director left filing — ${raw.name}`;
        summary = `${raw.id}: Filing date does not necessarily establish the effective resignation date.`;
        break;
      case 'Director joined':
        category = 'director';
        title = `Director joined filing — ${raw.name}`;
        summary = `${raw.id}: Filing date does not necessarily establish the effective appointment date.`;
        break;
    }

    events.push({
      id: `event-${filing.rawIndex}-${raw.id}`,
      groupKey,
      dateIso: filing.filedIso,
      dateDisplay,
      dateRole: 'filing_date',
      category,
      title,
      summary,
      evidenceLevel: filing.evidenceLevel,
      ...(filing.subKind !== undefined ? { subKind: filing.subKind } : {}),
      tags: [...filing.tags],
      sourceRefs: [
        {
          recordIds: [raw.id],
          rawIndices: [filing.rawIndex],
          fields: ['id', 'form', 'filed', 'financial_year'],
        },
      ],
    });
  }

  for (const missing of missingFySummaries) {
    const datedIds = missing.filingsDatedInThisFy.map((f) => f.raw.id);
    events.push({
      id: `gap-${missing.fy}`,
      groupKey: missing.fy,
      dateIso: null,
      dateDisplay: `FY ${missing.fy} — No Accounts filing`,
      dateRole: 'filing_date',
      category: 'gap',
      title: `No Accounts filing assigned to FY ${missing.fy}`,
      summary:
        datedIds.length > 0
          ? `Does not imply zero revenue or inactivity. Filings with filing dates inside FY ${missing.fy}: ${datedIds.join(', ')}.`
          : 'Does not imply zero revenue or inactivity.',
      evidenceLevel: 'missing_conflicting',
      subKind: 'missing',
      tags: [],
      sourceRefs:
        missing.filingsDatedInThisFy.length > 0
          ? [
              {
                recordIds: datedIds,
                rawIndices: missing.filingsDatedInThisFy.map((f) => f.rawIndex),
                fields: ['id', 'form', 'filed', 'financial_year'],
              },
            ]
          : [],
    });
  }

  // Deterministic ordering by groupKey, then dateIso, then raw index/id
  return events.sort((a, b) => {
    if (a.groupKey !== b.groupKey) {
      return a.groupKey.localeCompare(b.groupKey);
    }
    const dateA = a.dateIso ?? '9999-99-99';
    const dateB = b.dateIso ?? '9999-99-99';
    if (dateA !== dateB) {
      return dateA.localeCompare(dateB);
    }
    return a.id.localeCompare(b.id);
  });
}

function buildMissingDisclosuresList(filings: readonly NormalizedFiling[]): string[] {
  const list: string[] = [
    'Company identification details (CIN, registered office address, business activity / NIC code)',
    'Exact legal incorporation date and commercial commencement date (only filing dates are supplied)',
    'Accounting definition of "profit" (PAT, PBT, EBITDA, or another measure is not stated)',
    'Balance sheet, cash flow statement, and auditor report or qualifications',
  ];

  if (filings.some((f) => f.raw.form === 'Share allotment')) {
    list.push(
      'Share face value, securities premium split, paid-up capital status, and allottee type (existing vs. external)',
    );
  }
  if (filings.some((f) => f.raw.form === 'Loan registered' || f.raw.form === 'Loan repaid')) {
    list.push(
      'Loan/charge identifiers, actual event dates, and current outstanding debt balance',
    );
  }
  if (filings.some((f) => f.raw.form === 'Director left' || f.raw.form === 'Director joined')) {
    list.push('Effective appointment/resignation dates and a current verified director roster');
  }
  if (filings.some((f) => f.tags.includes('revised'))) {
    list.push('Reason or audit note explaining the revised Accounts figures');
  }

  return list;
}

/**
 * Deterministic, React-independent domain pipeline:
 * validation -> normalization -> reconciliation -> anomaly detection -> calculations -> CompanyIntelligenceReport.
 */
export function buildCompanyIntelligenceReport(
  input: unknown,
  options: AnomalyDetectionOptions = {},
): PipelineResult {
  const validation = validateDataset(input);

  if (!validation.ok) {
    const errors: PipelineError[] = validation.errors.map((err) => ({
      stage: 'validation',
      path: err.path,
      ...(err.recordIndex !== undefined ? { recordIndex: err.recordIndex } : {}),
      message: err.message,
    }));

    return {
      ok: false,
      status: validation.status,
      errors,
      warnings: validation.warnings,
    };
  }

  const dataset = validation.data;
  const isFictionalDataset =
    typeof dataset.note === 'string' && /made up|fictional|sample/i.test(dataset.note);

  const normalized = normalizeFilings(dataset);
  if (normalized.errors.length > 0) {
    return {
      ok: false,
      status: 'normalization_error',
      errors: normalized.errors.map((err) => ({
        stage: 'normalization',
        recordIndex: err.recordIndex,
        recordId: err.recordId,
        path: `filings[${err.recordIndex}].${err.field}`,
        message: err.message,
      })),
      warnings: validation.warnings,
    };
  }

  const reconciled = reconcileFilings(normalized.filings);
  const anomalies = detectAnomalies(reconciled, validation.warnings, options);

  let calculations;
  try {
    calculations = calculateFinancialMetrics(reconciled, anomalies);
  } catch (err) {
    return {
      ok: false,
      status: 'calculation_error',
      errors: [
        {
          stage: 'calculation',
          message: err instanceof Error ? err.message : 'Unexpected calculation error.',
        },
      ],
      warnings: validation.warnings,
    };
  }

  const uniqueFilingIdCount = new Set(anomalies.filings.map((f) => f.raw.id)).size;

  const report: CompanyIntelligenceReport = {
    company: dataset.company,
    sourceNote: dataset.note ?? null,
    isFictionalDataset,
    validationWarnings: validation.warnings,
    filingCountRaw: anomalies.filings.length,
    uniqueFilingIdCount,
    filings: anomalies.filings,
    yearSummaries: calculations.yearSummaries,
    timelineEvents: buildTimelineEvents(anomalies.filings, anomalies.missingFySummaries),
    duplicateGroups: reconciled.duplicateGroups,
    revisions: reconciled.revisions,
    equityDisclosures: buildEquityDisclosures(anomalies.filings),
    loanDisclosures: buildLoanDisclosures(anomalies.filings, anomalies.hasLoanFilingDateConflict),
    findings: anomalies.findings,
    unverifiedHypotheses: anomalies.unverifiedHypotheses,
    headlineMetrics: calculations.headlineMetrics,
    expandedMetrics: calculations.expandedMetrics,
    missingDisclosures: buildMissingDisclosuresList(anomalies.filings),
  };

  return {
    ok: true,
    status: validation.status,
    report,
  };
}
