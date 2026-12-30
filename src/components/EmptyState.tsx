import { FileQuestion } from 'lucide-react';
import { EvidenceBadge } from './EvidenceBadge';

export interface EmptyStateProps {
  readonly company: string;
}

export function EmptyState({ company }: EmptyStateProps) {
  return (
    <section
      aria-labelledby="empty-state-heading"
      className="mx-auto max-w-2xl rounded-xl border border-line bg-card p-8 text-center shadow-xs"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink-muted">
        <FileQuestion className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="mt-4 flex justify-center">
        <EvidenceBadge level="missing_conflicting" subKind="missing" />
      </div>
      <h1
        id="empty-state-heading"
        className="mt-3 text-xl font-semibold tracking-tight text-ink"
      >
        No filing records available for {company}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        The supplied dataset has a valid structure, but its filings array is empty. No revenue,
        Reported profit, or governance metrics can be derived.
      </p>
    </section>
  );
}
