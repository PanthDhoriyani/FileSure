import type { CompanyIntelligenceReport } from '../../domain/types';
import { formatFyLabel, formatPercent } from '../../utils/format';

export interface FinancialInterpretationProps {
  readonly report: CompanyIntelligenceReport;
}

export function FinancialInterpretation({ report }: FinancialInterpretationProps) {
  const lossYears = report.yearSummaries
    .filter(
      (s) =>
        s.activeAccount?.accounts &&
        s.eligibility.status === 'eligible' &&
        s.activeAccount.accounts.reportedProfitInr < 0,
    )
    .map((s) => formatFyLabel(s.fy));

  const missingYears = report.yearSummaries
    .filter((s) => !s.hasAccounts)
    .map((s) => formatFyLabel(s.fy));

  const flaggedYears = report.yearSummaries
    .filter((s) => s.eligibility.triggeringRuleIds.includes('SCALE_OUTLIER_UNIT_CHECK'))
    .map((s) => formatFyLabel(s.fy));

  const lastYoy = report.headlineMetrics.lastVerifiedConsecutiveYoyRevenuePct;
  const latestFy =
    [...report.yearSummaries].reverse().find((s) => s.eligibility.status === 'eligible')?.fy ??
    null;

  return (
    <div className="space-y-3" data-testid="financial-interpretation">
      <div>
        <h3 className="text-sm font-semibold text-ink">7. Interpretation and limitations</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Separates direct filing facts from derived calculations and unsupported conclusions.
          FileSure does not issue investment recommendations, credit ratings, valuations, or
          financial-health scores.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface/60 p-4 text-xs leading-relaxed">
          <h4 className="font-semibold text-ink">What the filings establish</h4>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-ink-muted">
            {latestFy ? (
              <li>
                Latest eligible revenue and Reported profit belong to{' '}
                {formatFyLabel(latestFy)}.
              </li>
            ) : null}
            {lossYears.length > 0 ? (
              <li>Negative Reported profit was filed in {lossYears.join(', ')}.</li>
            ) : null}
            {missingYears.length > 0 ? (
              <li>No Accounts filing is present for {missingYears.join(', ')}.</li>
            ) : null}
            {flaggedYears.length > 0 ? (
              <li>
                {flaggedYears.join(', ')} official values remain visible in reported units but are
                flagged as a potential scale anomaly.
              </li>
            ) : null}
          </ul>
        </div>

        <div className="rounded-lg border border-line bg-surface/60 p-4 text-xs leading-relaxed">
          <h4 className="font-semibold text-ink">What is calculated from filing values</h4>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-ink-muted">
            {lastYoy.value !== null && lastYoy.provenance.fyEndpoints ? (
              <li>
                Latest verified consecutive revenue YoY is{' '}
                {formatPercent(lastYoy.value, { showPlus: true })} (
                {formatFyLabel(lastYoy.provenance.fyEndpoints[0])} revised to{' '}
                {formatFyLabel(lastYoy.provenance.fyEndpoints[1])}).
              </li>
            ) : null}
            <li>
              Reported profit margin, selected-FY aggregate, two-year revenue bridge, and
              reference-only endpoint CAGRs are derived from eligible filings only.
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-line bg-surface/60 p-4 text-xs leading-relaxed">
          <h4 className="font-semibold text-ink">What cannot reliably be concluded</h4>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-ink-muted">
            <li>Uninterrupted annual growth across missing or flagged years.</li>
            <li>Lifetime cumulative revenue, cash flows, solvency, or liquidity.</li>
            <li>Whether Reported profit represents PAT, PBT, EBITDA, or another basis.</li>
            <li>Actual commercial commencement date or true cause of reported losses.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
