import type { CompanyIntelligenceReport, DisplayUnit } from '../../domain/types';
import { formatInrAmount, formatReadableDate } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface CapitalDisclosureProps {
  readonly report: CompanyIntelligenceReport;
  readonly displayUnit: DisplayUnit;
}

export function CapitalDisclosure({ report, displayUnit }: CapitalDisclosureProps) {
  const { initialCapitalFiling, shareAllotments, caveat } = report.equityDisclosures;

  return (
    <section
      aria-labelledby="capital-disclosures-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
          Capital Disclosures
        </p>
        <h2
          id="capital-disclosures-heading"
          className="mt-1 text-lg font-semibold tracking-tight text-ink"
        >
          Initial capital and share allotment (kept separate)
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Presented as separate filing records. These amounts are never combined into a single
          paid-up capital or equity total.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card 1: S1001 Initial Capital */}
        <article
          className="flex min-w-0 flex-col justify-between rounded-lg border border-line bg-surface p-5"
          data-testid="initial-capital-card"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-navy">
                Initial Capital (Incorporation filing)
              </span>
              <EvidenceBadge
                level={initialCapitalFiling ? 'verified' : 'missing_conflicting'}
                {...(initialCapitalFiling ? {} : { subKind: 'missing' as const })}
                compact
              />
            </div>

            {initialCapitalFiling ? (
              <>
                <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
                  ₹{initialCapitalFiling.capitalInr.toLocaleString('en-IN')}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  ({formatInrAmount(initialCapitalFiling.capitalInr, displayUnit)}) · Capital
                  recorded in the incorporation filing
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-muted">Filing ID</dt>
                    <dd className="font-medium text-ink">
                      {initialCapitalFiling.provenance.recordIds.join(', ')}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-muted">Filing date</dt>
                    <dd className="font-medium text-ink">
                      Filed: {formatReadableDate(initialCapitalFiling.filedIso)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11px] leading-snug text-ink-muted">
                  Filing date only — does not confirm the exact legal incorporation date or
                  authorized vs. paid-up capital split.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">Not provided in supplied records.</p>
            )}
          </div>
        </article>

        {/* Card 2: S1077 Share Allotment */}
        {shareAllotments.length > 0 ? (
          shareAllotments.map((allotment) => {
            const id = allotment.provenance.recordIds.join(', ');
            return (
              <article
                key={id}
                className="flex min-w-0 flex-col justify-between rounded-lg border border-line bg-surface p-5"
                data-testid="share-allotment-card"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-navy">
                      Share Allotment
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <EvidenceBadge level="verified" compact />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
                    ₹{allotment.raisedInr.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    ({formatInrAmount(allotment.raisedInr, displayUnit)}) · Amount reported in
                    allotment filing
                  </p>

                  <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ink-muted">Filing ID</dt>
                      <dd className="font-medium text-ink">{id}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ink-muted">Filing date</dt>
                      <dd className="font-medium text-ink">
                        Filed: {formatReadableDate(allotment.filedIso)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ink-muted">Shares allotted</dt>
                      <dd className="font-medium tabular-nums text-ink">
                        {allotment.shares.toLocaleString('en-IN')} shares
                      </dd>
                    </div>
                    {allotment.impliedIssuePriceInr !== null ? (
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="flex flex-wrap items-center gap-1.5 text-ink-muted">
                          <span>Implied issue price</span>
                          <span className="rounded-full border border-line bg-card px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                            Derived metric
                          </span>
                        </dt>
                        <dd className="font-semibold tabular-nums text-ink">
                          ₹{allotment.impliedIssuePriceInr.toLocaleString('en-IN')} per share
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                  <p className="mt-3 text-[11px] leading-snug text-ink-muted">
                    Face value vs. securities premium is not established. Allottee type is unknown,
                    and this record alone does not establish an external capital raise.
                  </p>
                </div>
              </article>
            );
          })
        ) : (
          <article className="min-w-0 rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-navy">
                Share Allotment
              </span>
              <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
            </div>
            <p className="mt-3 text-sm text-ink-muted">No Share allotment filing on record.</p>
          </article>
        )}
      </div>

      <p className="mt-4 rounded-lg border border-line bg-surface/70 px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <strong className="text-ink">Important separation note:</strong> {caveat}
      </p>
    </section>
  );
}
