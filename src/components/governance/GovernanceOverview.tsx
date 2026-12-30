import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatFyLabel, formatInrAmount, getLatestMetricFy } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface GovernanceOverviewProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function GovernanceOverview({ report, displayUnit }: GovernanceOverviewProps) {
  const latestSh = report.headlineMetrics.latestKnownShareholders;
  const latestShFy = getLatestMetricFy(latestSh.provenance.recordIds, report.yearSummaries);
  const initialCap = report.equityDisclosures.initialCapitalFiling;
  const firstAllotment = report.equityDisclosures.shareAllotments[0] ?? null;
  const hasLoanConflict = report.loanDisclosures.hasFilingDateConflict;

  return (
    <section
      aria-labelledby="governance-overview-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Governance &amp; Capital
          </p>
          <h2
            id="governance-overview-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Governance overview from supplied filings
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Summarizes what the supplied records establish about ownership, capital disclosures,
            and loan filings — without inferring current status or unstated terms.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Latest known shareholders</span>
            <EvidenceBadge
              level={latestSh.value !== null ? 'verified' : 'missing_conflicting'}
              {...(latestSh.value === null ? { subKind: 'missing' as const } : {})}
              compact
            />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
            {latestSh.value !== null ? latestSh.value : 'Unavailable'}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {latestShFy
              ? `As of ${formatFyLabel(latestShFy)} Annual return (not confirmed current count). Source: ${latestSh.provenance.recordIds.join(', ')}.`
              : 'No Annual return filing available.'}
          </p>
        </article>

        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Initial capital record</span>
            <EvidenceBadge
              level={initialCap ? 'verified' : 'missing_conflicting'}
              {...(initialCap ? {} : { subKind: 'missing' as const })}
              compact
            />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
            {initialCap ? formatInrAmount(initialCap.capitalInr, displayUnit) : 'Unavailable'}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {initialCap
              ? `Recorded in Incorporation filing (Source: ${initialCap.provenance.recordIds.join(', ')}). Kept separate from allotments.`
              : 'Not provided in supplied records.'}
          </p>
        </article>

        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Share allotment disclosure</span>
            <EvidenceBadge
              level={firstAllotment ? 'verified' : 'missing_conflicting'}
              {...(firstAllotment ? {} : { subKind: 'missing' as const })}
              compact
            />
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
            {firstAllotment ? formatInrAmount(firstAllotment.raisedInr, displayUnit) : 'Unavailable'}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {firstAllotment
              ? `${firstAllotment.shares.toLocaleString('en-IN')} shares (Source: ${firstAllotment.provenance.recordIds.join(', ')}). Allottee type and face value/premium unstated.`
              : 'No Share allotment filing available.'}
          </p>
        </article>

        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Loan / charge filings</span>
            <EvidenceBadge
              level={
                hasLoanConflict
                  ? 'missing_conflicting'
                  : report.loanDisclosures.filings.length > 0
                    ? 'verified'
                    : 'missing_conflicting'
              }
              {...(hasLoanConflict
                ? { subKind: 'conflicting' as const }
                : report.loanDisclosures.filings.length === 0
                  ? { subKind: 'missing' as const }
                  : {})}
              compact
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-ink">
            {hasLoanConflict
              ? `Filing-date conflict (${report.loanDisclosures.filings.length} separate filings)`
              : report.loanDisclosures.filings.length > 0
                ? `${report.loanDisclosures.filings.length} separate filing(s) on record`
                : 'Unavailable'}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {report.loanDisclosures.filings.length > 0
              ? `Individual records: ${report.loanDisclosures.filings.map((f) => f.raw.id).join(', ')}. Same-facility relationship, event chronology, and outstanding debt balance cannot be established.`
              : 'No loan filings in supplied records.'}
          </p>
        </article>

        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Ownership percentages</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </div>
          <p className="mt-2 text-sm font-medium text-ink-muted">Unavailable in supplied records</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Shareholder names, stakes, and distribution are not supplied.
          </p>
        </article>

        <article className="min-w-0 rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">Current director roster</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </div>
          <p className="mt-2 text-sm font-medium text-ink-muted">Unavailable in supplied records</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Effective appointment/resignation dates and current active status are not confirmed.
          </p>
        </article>
      </div>
    </section>
  );
}
