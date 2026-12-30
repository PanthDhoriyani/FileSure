import { AlertOctagon } from 'lucide-react';
import type { PipelineError, ValidationWarning } from '../domain/types';
import { EvidenceBadge } from './EvidenceBadge';

export interface ErrorStateProps {
  readonly status: 'invalid_root' | 'invalid_filing' | 'normalization_error' | 'calculation_error';
  readonly errors: readonly PipelineError[];
  readonly warnings: readonly ValidationWarning[];
}

const STATUS_HEADINGS: Readonly<Record<ErrorStateProps['status'], string>> = {
  invalid_root: 'Unable to read dataset structure',
  invalid_filing: 'Supplied filing records failed validation',
  normalization_error: 'Unable to normalize monetary filing values',
  calculation_error: 'Unable to complete financial calculations',
};

const STATUS_DESCRIPTIONS: Readonly<Record<ErrorStateProps['status'], string>> = {
  invalid_root:
    'The root structure of the supplied JSON does not match the expected format, so no report could be generated.',
  invalid_filing:
    'One or more filing records failed structural validation. The dashboard is paused rather than displaying incomplete or misleading figures.',
  normalization_error:
    'One or more monetary values could not be safely converted into integer INR without rounding or overflow.',
  calculation_error:
    'An unexpected issue prevented completing the report calculations. Review the structured details below.',
};

export function ErrorState({ status, errors, warnings }: ErrorStateProps) {
  return (
    <section
      role="alert"
      aria-labelledby="error-state-heading"
      className="mx-auto max-w-3xl rounded-xl border border-conflict/25 bg-card p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-conflict-bg text-conflict">
          <AlertOctagon className="h-5 w-5" aria-hidden="true" />
        </span>
        <EvidenceBadge level="missing_conflicting" subKind="conflicting" />
      </div>

      <h1
        id="error-state-heading"
        className="mt-4 text-xl font-semibold tracking-tight text-ink"
      >
        {STATUS_HEADINGS[status]}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {STATUS_DESCRIPTIONS[status]}
      </p>

      {errors.length > 0 ? (
        <div className="mt-5 overflow-hidden rounded-lg border border-line">
          <div className="border-b border-line bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Validation &amp; Processing Details ({errors.length})
          </div>
          <ul className="divide-y divide-line">
            {errors.map((err, idx) => (
              <li key={`${err.stage}-${err.path ?? idx}`} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium uppercase text-slate-700">
                    {err.stage}
                  </span>
                  {err.path ? (
                    <code className="break-all text-xs font-medium text-navy">{err.path}</code>
                  ) : null}
                  {err.recordId ? (
                    <span className="text-xs text-ink-muted">ID: {err.recordId}</span>
                  ) : null}
                </div>
                <p className="mt-1 break-words text-xs text-ink">{err.message}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {warnings.length > 0 ? (
        <p className="mt-4 text-xs text-ink-muted">
          Additionally, {warnings.length} validation warning(s) were recorded.
        </p>
      ) : null}
    </section>
  );
}
