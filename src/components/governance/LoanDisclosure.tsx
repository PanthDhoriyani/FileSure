import { AlertOctagon } from 'lucide-react';
import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatInrAmount, formatReadableDate } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface LoanDisclosureProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function LoanDisclosure({ report, displayUnit }: LoanDisclosureProps) {
  const { filings, hasFilingDateConflict, debtStatusCaveat } = report.loanDisclosures;
  const conflictFinding = report.findings.find(
    (f) => f.ruleId === 'PAIRED_FILING_DATE_CONFLICT' && f.id.includes('loan'),
  );
  const gapDays = conflictFinding?.sourceRefs[0]?.details?.filingDateGapDays;

  return (
    <section
      aria-labelledby="loan-disclosures-heading"
      className={`rounded-xl border bg-card p-5 shadow-xs sm:p-7 ${
        hasFilingDateConflict ? 'border-conflict/30' : 'border-line'
      }`}
    >
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Debt &amp; Charge Filings
          </p>
          <h2
            id="loan-disclosures-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Loan and charge disclosures
          </h2>
          {hasFilingDateConflict ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-conflict">
              <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Filing-date conflict across separate loan filings
                {typeof gapDays === 'number' ? ` (${gapDays}-day filing-date discrepancy)` : ''}.
              </span>
            </p>
          ) : null}
          {filings.length > 1 ? (
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Each filing is shown individually below. Matching lender names and amounts do not
              confirm that these records refer to the same loan facility, and filing dates do not
              establish actual registration or repayment chronology.
            </p>
          ) : null}
        </div>

        <EvidenceBadge
          level={
            hasFilingDateConflict
              ? 'missing_conflicting'
              : filings.length > 0
                ? 'verified'
                : 'missing_conflicting'
          }
          {...(hasFilingDateConflict
            ? { subKind: 'conflicting' as const }
            : filings.length === 0
              ? { subKind: 'missing' as const }
              : {})}
          compact
        />
      </div>

      {filings.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filings.map((filing) => {
            if (filing.raw.form !== 'Loan registered' && filing.raw.form !== 'Loan repaid') {
              return null;
            }
            return (
              <article
                key={`${filing.rawIndex}-${filing.raw.id}`}
                className={`min-w-0 rounded-lg border p-4 ${
                  filing.anomalyStatus === 'conflicting'
                    ? 'border-conflict/25 bg-conflict-bg/35'
                    : 'border-line bg-surface'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-navy">
                    {filing.raw.form}
                  </span>
                  <EvidenceBadge
                    level={filing.evidenceLevel}
                    {...(filing.subKind ? { subKind: filing.subKind } : {})}
                    compact
                  />
                </div>
                <p className="mt-2 text-lg font-semibold tabular-nums text-ink">
                  ₹{filing.raw.amount_inr.toLocaleString('en-IN')}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  ({formatInrAmount(filing.raw.amount_inr, displayUnit)}) · Lender:{' '}
                  {filing.raw.lender}
                </p>
                <dl className="mt-3 space-y-1 border-t border-line/70 pt-2.5 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-muted">Filing ID</dt>
                    <dd className="font-medium text-ink">{filing.raw.id}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-muted">Filing date</dt>
                    <dd className="font-medium text-ink">
                      Filed: {formatReadableDate(filing.filedIso ?? filing.raw.filed)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-muted">Loan / charge ID</dt>
                    <dd className="text-ink-muted">Not provided in {filing.raw.id}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-muted">No loan filings in supplied records.</p>
      )}

      {conflictFinding ? (
        <div className="mt-4 space-y-2 rounded-lg border border-conflict/25 bg-conflict-bg/30 p-4 text-xs leading-relaxed">
          <p className="font-semibold text-ink">{conflictFinding.title}</p>
          <p className="text-ink-muted">
            <strong className="text-ink">What filing says:</strong>{' '}
            {conflictFinding.whatFilingSays}
          </p>
          <p className="text-ink-muted">
            <strong className="text-ink">Why it matters:</strong> {conflictFinding.whyItMatters}
          </p>
          <p className="text-ink-muted">
            <strong className="text-ink">How handled:</strong> {conflictFinding.howHandled}
          </p>
        </div>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-ink-muted">{debtStatusCaveat}</p>
    </section>
  );
}
