import { EvidenceBadge } from '../EvidenceBadge';
import type { LedgerEntry } from './ledgerData';

export interface FilingRecordDetailsProps {
  readonly entry: LedgerEntry;
}

export function FilingRecordDetails({ entry }: FilingRecordDetailsProps) {
  const { filing, relatedFindings, fyEligibility } = entry;
  const formattedJson = JSON.stringify(filing.raw, null, 2);

  return (
    <div className="space-y-4 rounded-lg border border-line bg-surface/60 p-4 text-xs">
      {/* Original Source JSON (untouched) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-ink">
            Original source record (raw index {filing.rawIndex})
          </p>
          <span className="rounded-full border border-line bg-card px-2 py-0.5 text-[10px] font-medium text-ink-muted">
            Unmodified source JSON
          </span>
        </div>
        <pre className="mt-2 max-w-full overflow-x-auto rounded-md border border-line bg-card p-3 font-mono text-[11px] leading-relaxed text-ink">
          <code>{formattedJson}</code>
        </pre>
      </div>

      {/* Clearly Separated FileSure Interpretation */}
      <div className="space-y-3 border-t border-line pt-3">
        <p className="font-semibold text-navy">
          FileSure interpretation (separate from original filing)
        </p>

        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 rounded-md border border-line bg-card p-3 text-[11px] sm:grid-cols-2">
          <div>
            <dt className="text-ink-muted">Lifecycle status</dt>
            <dd className="font-medium capitalize text-ink">
              {filing.lifecycleStatus === 'active'
                ? 'Active / selected'
                : filing.lifecycleStatus}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Anomaly status</dt>
            <dd className="font-medium text-ink">
              {filing.anomalyStatus === 'none'
                ? 'None flagged'
                : filing.anomalyStatus === 'potential_anomaly'
                  ? 'Potential anomaly'
                  : 'Conflicting'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Normalized filing date (ISO)</dt>
            <dd className="font-medium text-ink">
              {filing.filedIso ?? 'Unable to normalize (original preserved)'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Inferred FY (when original is null)</dt>
            <dd className="font-medium text-ink">
              {filing.assignedFy === null
                ? (filing.inferredFy ?? 'Unavailable')
                : 'Not applicable (original FY supplied)'}
            </dd>
          </div>
          {filing.accounts ? (
            <>
              <div>
                <dt className="text-ink-muted">Normalized value (revenue INR)</dt>
                <dd className="font-medium tabular-nums text-ink">
                  ₹{filing.accounts.revenueInr.toLocaleString('en-IN')}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Normalized value (Reported profit INR)</dt>
                <dd className="font-medium tabular-nums text-ink">
                  ₹{filing.accounts.reportedProfitInr.toLocaleString('en-IN')}
                </dd>
              </div>
            </>
          ) : null}
          {fyEligibility ? (
            <div className="sm:col-span-2">
              <dt className="text-ink-muted">Financial calculation eligibility</dt>
              <dd className="font-medium text-ink">
                <span className="uppercase">{fyEligibility.status}</span> — {fyEligibility.reason}
              </dd>
            </div>
          ) : null}
        </dl>

        {relatedFindings.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-ink">
              Linked pipeline findings ({relatedFindings.length})
            </p>
            {relatedFindings.map((finding) => (
              <div
                key={finding.id}
                className="rounded-md border border-line bg-card p-3 text-[11px] leading-relaxed"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-medium uppercase tracking-wide text-ink-muted">
                      {finding.ruleId}
                    </span>
                    <span className="font-semibold text-ink">{finding.title}</span>
                  </div>
                  <EvidenceBadge
                    level={finding.evidenceLevel}
                    {...(finding.subKind ? { subKind: finding.subKind } : {})}
                    compact
                  />
                </div>
                <p className="mt-1.5 text-ink-muted">
                  <strong className="text-ink">What filing says:</strong> {finding.whatFilingSays}
                </p>
                <p className="mt-1 text-ink-muted">
                  <strong className="text-ink">Why it matters:</strong> {finding.whyItMatters}
                </p>
                <p className="mt-1 text-ink-muted">
                  <strong className="text-ink">How handled:</strong> {finding.howHandled}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-ink-muted">
            No specific record-level anomaly or reconciliation finding is linked to this row. This
            does not imply independent external verification.
          </p>
        )}
      </div>
    </div>
  );
}
