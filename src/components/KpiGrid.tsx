import type {
  CompanyIntelligenceReport,
  DisplayUnit,
  EvidenceLevel,
  MissingConflictKind,
} from '../domain/types';
import {
  formatFyLabel,
  formatInrAmount,
  formatPercent,
  formatReadableDate,
  getLatestMetricFy,
} from '../utils/format';
import { EvidenceBadge } from './EvidenceBadge';

export interface KpiGridProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

interface KpiCardProps {
  readonly label: string;
  readonly value: string | null;
  readonly subtext: string;
  readonly footnote?: string;
  readonly calculatedNote?: string;
  readonly level: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly sourceIds: readonly string[];
}

function KpiCard({
  label,
  value,
  subtext,
  footnote,
  calculatedNote,
  level,
  subKind,
  sourceIds,
}: KpiCardProps) {
  const isAvailable = value !== null;

  return (
    <article className="flex min-w-0 flex-col justify-between rounded-xl border border-line bg-card p-5 shadow-xs">
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-ink-muted sm:min-h-[2rem]">
            {label}
          </h3>
        </div>
        <p
          className={`mt-2.5 break-words text-2xl font-semibold tracking-tight tabular-nums ${
            isAvailable ? 'text-ink' : 'text-ink-muted'
          }`}
        >
          {isAvailable ? value : 'Unavailable'}
        </p>
        <p className="mt-1.5 text-xs text-ink-muted">{subtext}</p>
      </div>

      <div className="mt-4 space-y-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <EvidenceBadge
              level={isAvailable ? level : 'missing_conflicting'}
              {...(isAvailable ? (subKind ? { subKind } : {}) : { subKind: 'missing' as const })}
              compact
            />
            {isAvailable && calculatedNote ? (
              <span className="inline-flex items-center rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                Derived metric
              </span>
            ) : null}
          </div>
          {sourceIds.length > 0 ? (
            <span className="text-[11px] font-medium text-ink-muted">
              Source: {sourceIds.join(', ')}
            </span>
          ) : null}
        </div>
        {isAvailable && calculatedNote ? (
          <p className="text-[11px] leading-snug text-ink">{calculatedNote}</p>
        ) : null}
        {footnote ? (
          <p className="text-[11px] leading-snug text-ink-muted">{footnote}</p>
        ) : null}
      </div>
    </article>
  );
}

export function KpiGrid({ report, displayUnit }: KpiGridProps) {
  const {
    latestRevenueInr,
    latestReportedProfitInr,
    latestReportedProfitMarginPct,
    lastVerifiedConsecutiveYoyRevenuePct,
  } = report.headlineMetrics;

  const latestFyRaw = getLatestMetricFy(
    latestRevenueInr.provenance.recordIds,
    report.yearSummaries,
  );
  const latestFyLabel = formatFyLabel(latestFyRaw);
  const latestSummary = latestFyRaw
    ? report.yearSummaries.find((s) => s.fy === latestFyRaw)
    : undefined;
  const latestFiledDate = latestSummary?.activeAccount
    ? formatReadableDate(
        latestSummary.activeAccount.filedIso ?? latestSummary.activeAccount.raw.filed,
      )
    : null;

  const revFormatted = formatInrAmount(latestRevenueInr.value, displayUnit);
  const profitFormatted = formatInrAmount(latestReportedProfitInr.value, displayUnit);
  const marginFormatted = formatPercent(latestReportedProfitMarginPct.value);

  const lastYoyFormatted = formatPercent(lastVerifiedConsecutiveYoyRevenuePct.value, {
    showPlus: true,
  });
  const lastYoyEndpoints = lastVerifiedConsecutiveYoyRevenuePct.provenance.fyEndpoints;

  return (
    <section aria-labelledby="headline-kpis-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Headline Snapshot
          </p>
          <h2
            id="headline-kpis-heading"
            className="mt-0.5 text-lg font-semibold tracking-tight text-ink"
          >
            Latest eligible financial metrics
          </h2>
        </div>
        <span className="text-xs text-ink-muted">
          Display unit: {displayUnit === 'crores' ? '₹ Crores' : '₹ Lakhs'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Latest reported revenue"
          value={revFormatted}
          subtext={latestFyLabel ?? 'Financial year unavailable'}
          level={latestRevenueInr.evidenceLevel}
          {...(latestRevenueInr.subKind ? { subKind: latestRevenueInr.subKind } : {})}
          sourceIds={latestRevenueInr.provenance.recordIds}
        />

        <KpiCard
          label="Latest Reported profit"
          value={profitFormatted}
          subtext={latestFyLabel ?? 'Financial year unavailable'}
          footnote="Accounting basis (PAT, PBT, EBITDA, etc.) is not stated in the filing."
          level={latestReportedProfitInr.evidenceLevel}
          {...(latestReportedProfitInr.subKind ? { subKind: latestReportedProfitInr.subKind } : {})}
          sourceIds={latestReportedProfitInr.provenance.recordIds}
        />

        <KpiCard
          label="Latest Reported profit margin"
          value={marginFormatted}
          subtext={latestFyLabel ?? 'Financial year unavailable'}
          calculatedNote="Calculated from reported revenue and Reported profit."
          footnote={`Formula: ${latestReportedProfitMarginPct.provenance.formula}`}
          level={latestReportedProfitMarginPct.evidenceLevel}
          {...(latestReportedProfitMarginPct.subKind
            ? { subKind: latestReportedProfitMarginPct.subKind }
            : {})}
          sourceIds={latestReportedProfitMarginPct.provenance.recordIds}
        />

        <KpiCard
          label="Latest financial year"
          value={latestFyLabel}
          subtext={
            latestFiledDate
              ? `Filed: ${latestFiledDate}`
              : 'No eligible Accounts filing on record'
          }
          level={latestFyLabel ? latestRevenueInr.evidenceLevel : 'missing_conflicting'}
          {...(latestFyLabel ? {} : { subKind: 'missing' as const })}
          sourceIds={latestSummary?.activeAccount ? [latestSummary.activeAccount.raw.id] : []}
        />
      </div>

      {lastYoyFormatted !== null && lastYoyEndpoints ? (
        <div className="mt-4 flex flex-col gap-2 rounded-lg border border-line bg-card px-4 py-3 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1 leading-relaxed">
            <p>
              <span className="font-semibold text-ink">
                Latest verified consecutive revenue YoY: {lastYoyFormatted}
              </span>{' '}
              <span>
                ({formatFyLabel(lastYoyEndpoints[0])}
                {report.revisions.some((r) => r.fy === lastYoyEndpoints[0]) ? ' revised' : ''} →{' '}
                {formatFyLabel(lastYoyEndpoints[1])}).
                {latestFyRaw !== null && lastYoyEndpoints[1] !== latestFyRaw
                  ? ` This is not ${formatFyLabel(latestFyRaw)} YoY.`
                  : ''}
              </span>
            </p>
            <p className="text-[11px] text-ink-muted">
              Calculated from the two cited filing values (
              {lastVerifiedConsecutiveYoyRevenuePct.provenance.recordIds.join(' and ')}). Formula:{' '}
              {lastVerifiedConsecutiveYoyRevenuePct.provenance.formula}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <EvidenceBadge level={lastVerifiedConsecutiveYoyRevenuePct.evidenceLevel} compact />
            <span className="inline-flex items-center rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
              Derived metric
            </span>
            <span className="text-[11px]">
              Source: {lastVerifiedConsecutiveYoyRevenuePct.provenance.recordIds.join(', ')}
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
