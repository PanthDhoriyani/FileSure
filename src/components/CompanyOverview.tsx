import type { CompanyIntelligenceReport } from '../domain/types';
import { formatFyLabel, formatReadableDate, getLatestMetricFy } from '../utils/format';
import { EvidenceBadge } from './EvidenceBadge';

export interface CompanyOverviewProps {
  readonly report: CompanyIntelligenceReport;
}

export function CompanyOverview({ report }: CompanyOverviewProps) {
  const incorpFiling = report.filings.find(
    (f) => f.raw.form === 'Incorporation' && f.lifecycleStatus === 'active',
  );
  const latestShareholders = report.headlineMetrics.latestKnownShareholders;
  const shareholdersFy = getLatestMetricFy(
    latestShareholders.provenance.recordIds,
    report.yearSummaries,
  );

  return (
    <section
      aria-labelledby="company-overview-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Company Overview
          </p>
          <h1
            id="company-overview-heading"
            className="mt-1.5 break-words text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            {report.company}
          </h1>
          {report.sourceNote ? (
            <p className="mt-2 text-xs text-ink-muted">Source note: {report.sourceNote}</p>
          ) : null}
        </div>
        <div className="shrink-0">
          <EvidenceBadge
            level={report.filingCountRaw > 0 ? 'verified' : 'missing_conflicting'}
            {...(report.filingCountRaw === 0 ? { subKind: 'missing' as const } : {})}
          />
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">Incorporation filing date</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
            {incorpFiling ? (
              <>
                <span>{formatReadableDate(incorpFiling.filedIso ?? incorpFiling.raw.filed)}</span>
                <EvidenceBadge level="verified" compact />
              </>
            ) : (
              <>
                <span className="text-ink-muted">Not provided in supplied records</span>
                <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
              </>
            )}
          </dd>
          {incorpFiling ? (
            <p className="mt-1 text-[11px] leading-snug text-ink-muted">
              Filing date from {incorpFiling.raw.id} only; exact legal incorporation date and
              business commencement date are not stated.
            </p>
          ) : null}
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">Latest known shareholders</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
            {latestShareholders.value !== null ? (
              <>
                <span className="tabular-nums">{latestShareholders.value}</span>
                {shareholdersFy ? (
                  <span className="text-xs font-normal text-ink-muted">
                    as of {formatFyLabel(shareholdersFy)}
                  </span>
                ) : null}
                <EvidenceBadge level="verified" compact />
              </>
            ) : (
              <>
                <span className="text-ink-muted">Not provided in supplied records</span>
                <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
              </>
            )}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">CIN &amp; registration number</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>Not provided in supplied records</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">Industry / NIC code</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>Not provided in supplied records</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">Headquarters / registered office</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>Not provided in supplied records</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">Business description</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>Not provided in supplied records</span>
            <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
          </dd>
        </div>
      </dl>
    </section>
  );
}
