import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CompanyIntelligenceReport, EvidenceLevel } from '../../domain/types';
import { normalizeDisplayText } from '../../utils/format';
import { EvidenceBadge } from '../EvidenceBadge';

export interface DataQualityExplorerProps {
  readonly report: CompanyIntelligenceReport;
}

type FilterValue = 'all' | EvidenceLevel;

export function DataQualityExplorer({ report }: DataQualityExplorerProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());

  const { findings } = report;
  const counts = {
    all: findings.length,
    verified: findings.filter((f) => f.evidenceLevel === 'verified').length,
    potential_anomaly: findings.filter((f) => f.evidenceLevel === 'potential_anomaly').length,
    missing_conflicting: findings.filter((f) => f.evidenceLevel === 'missing_conflicting').length,
  };

  const visibleFindings =
    filter === 'all' ? findings : findings.filter((f) => f.evidenceLevel === filter);

  const toggleFinding = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (findings.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="data-quality-explorer-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Data Quality Explorer
          </p>
          <h2
            id="data-quality-explorer-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Findings and evidence handling ({findings.length})
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Rendered directly from the pipeline&apos;s rule-based findings. Each entry distinguishes
            verified handling notes, potential anomalies requiring verification, and missing or
            conflicting information.
          </p>
        </div>
      </div>

      {/* Compact evidence-classification filter */}
      <div
        className="mt-4 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter findings by evidence level"
      >
        {(
          [
            { value: 'all', label: `All (${counts.all})` },
            { value: 'verified', label: `Verified (${counts.verified})` },
            {
              value: 'potential_anomaly',
              label: `Potential anomaly (${counts.potential_anomaly})`,
            },
            {
              value: 'missing_conflicting',
              label: `Missing / conflicting (${counts.missing_conflicting})`,
            },
          ] as const
        ).map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-navy bg-navy text-white'
                  : 'border-line bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <ul className="mt-5 space-y-3">
        {visibleFindings.map((finding) => {
          const isExpanded = expandedIds.has(finding.id);
          const allRecordIds = [
            ...new Set(finding.sourceRefs.flatMap((ref) => ref.recordIds)),
          ];

          return (
            <li key={finding.id} className="min-w-0">
              <article
                className={`rounded-lg border p-4 ${
                  finding.evidenceLevel === 'missing_conflicting' &&
                  finding.subKind === 'conflicting'
                    ? 'border-conflict/25 bg-conflict-bg/25'
                    : finding.evidenceLevel === 'potential_anomaly'
                      ? 'border-anomaly/30 bg-anomaly-bg/25'
                      : 'border-line bg-surface/40'
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                      <span>{finding.ruleId}</span>
                      {finding.requiresVerification ? (
                        <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-slate-700">
                          Requires verification
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 break-words text-sm font-semibold text-ink">
                      {normalizeDisplayText(finding.title)}
                    </h3>
                  </div>

                  <div className="shrink-0">
                    <EvidenceBadge
                      level={finding.evidenceLevel}
                      {...(finding.subKind ? { subKind: finding.subKind } : {})}
                      compact
                    />
                  </div>
                </div>

                {/* Essential summary always visible */}
                <p className="mt-2 break-words text-xs leading-relaxed text-ink-muted">
                  <strong className="text-ink">What the filing says:</strong>{' '}
                  {normalizeDisplayText(finding.whatFilingSays)}
                </p>

                {finding.unverifiedHypothesis ? (
                  <div className="mt-3 rounded-md border border-anomaly/30 bg-anomaly-bg px-3 py-2.5 text-xs leading-relaxed">
                    <p className="font-semibold text-anomaly">
                      Unverified hypothesis (not an official result)
                    </p>
                    <p className="mt-1 text-ink">
                      {finding.unverifiedHypothesis.disclaimer}
                    </p>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                  <span className="break-words text-[11px] text-ink-muted">
                    {allRecordIds.length > 0
                      ? `Source evidence: ${allRecordIds.join(', ')}`
                      : 'Source evidence: Dataset-level gap'}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleFinding(finding.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-navy hover:bg-surface"
                  >
                    <span>{isExpanded ? 'Hide explanation' : 'View full explanation'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isExpanded ? (
                  <div className="mt-3 space-y-2.5 rounded-md border border-line bg-card p-3.5 text-xs leading-relaxed">
                    <p className="text-ink-muted">
                      <strong className="text-ink">Why it matters:</strong>{' '}
                      {normalizeDisplayText(finding.whyItMatters)}
                    </p>
                    <p className="text-ink-muted">
                      <strong className="text-ink">How FileSure handles it:</strong>{' '}
                      {normalizeDisplayText(finding.howHandled)}
                    </p>
                    <div className="border-t border-line/70 pt-2 text-[11px] text-ink-muted">
                      <strong className="text-ink">Source evidence details:</strong>{' '}
                      {finding.sourceRefs.length > 0
                        ? finding.sourceRefs
                            .map(
                              (ref) =>
                                `${ref.recordIds.length > 0 ? ref.recordIds.join(', ') : 'dataset'} (fields: ${ref.fields.join(', ')})`,
                            )
                            .join('; ')
                        : 'No assigned filing record for the missing financial year.'}
                    </div>
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
