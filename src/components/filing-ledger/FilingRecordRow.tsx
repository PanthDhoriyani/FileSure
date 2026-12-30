import { ChevronDown, ChevronUp } from 'lucide-react';
import { EvidenceBadge } from '../EvidenceBadge';
import { FilingRecordDetails } from './FilingRecordDetails';
import type { LedgerEntry } from './ledgerData';

export interface FilingRecordRowProps {
  readonly entry: LedgerEntry;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
  readonly variant: 'table' | 'card';
}

function StatusBadges({ entry }: { readonly entry: LedgerEntry }) {
  const { filing } = entry;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium ${
          filing.lifecycleStatus === 'active'
            ? 'border-navy/25 bg-navy/5 text-navy'
            : filing.lifecycleStatus === 'superseded'
              ? 'border-slate-300 bg-slate-100 text-slate-700'
              : 'border-slate-300 bg-slate-100 text-slate-700'
        }`}
      >
        {filing.lifecycleStatus === 'active'
          ? filing.tags.includes('revised')
            ? 'Selected (Revised)'
            : 'Selected / active'
          : filing.lifecycleStatus === 'duplicate'
            ? 'Duplicate'
            : 'Superseded'}
      </span>

      {filing.anomalyStatus === 'potential_anomaly' ? (
        <EvidenceBadge level="potential_anomaly" compact />
      ) : null}
      {filing.anomalyStatus === 'conflicting' ? (
        <EvidenceBadge level="missing_conflicting" subKind="conflicting" compact />
      ) : null}
    </div>
  );
}

export function FilingRecordRow({
  entry,
  isExpanded,
  onToggle,
  variant,
}: FilingRecordRowProps) {
  const { raw, rawIndex } = entry.filing;

  if (variant === 'card') {
    return (
      <article
        className="rounded-lg border border-line bg-card p-3.5 text-xs"
        data-testid={`ledger-card-${rawIndex}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono text-xs font-semibold text-navy">{raw.id}</span>
            <span className="ml-2 text-ink-muted">#{rawIndex}</span>
            <p className="mt-0.5 font-medium text-ink">{raw.form}</p>
          </div>
          <StatusBadges entry={entry} />
        </div>

        <dl className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
          <div>
            <dt className="text-ink-muted">Filed (original)</dt>
            <dd className="font-mono text-ink">{raw.filed}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">FY (original)</dt>
            <dd className="font-mono text-ink">
              {raw.financial_year === null ? 'null' : raw.financial_year}
            </dd>
          </div>
        </dl>

        {raw.form === 'Accounts' ? (
          <p className="mt-2 text-[11px] text-ink-muted">
            Original values: {raw.revenue} {raw.unit} rev · {raw.profit} {raw.unit} profit
          </p>
        ) : null}

        <div className="mt-3 border-t border-line/70 pt-2">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-navy hover:bg-surface"
          >
            <span>{isExpanded ? 'Hide record' : 'View original record'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {isExpanded ? (
          <div className="mt-3">
            <FilingRecordDetails entry={entry} />
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <>
      <tr className="bg-card hover:bg-surface/40" data-testid={`ledger-row-${rawIndex}`}>
        <td className="px-3 py-2.5 font-mono text-xs font-semibold whitespace-nowrap text-navy">
          {raw.id}
          <span className="ml-1.5 font-sans text-[10px] font-normal text-ink-muted">
            #{rawIndex}
          </span>
        </td>
        <td className="px-3 py-2.5 text-xs text-ink">{raw.form}</td>
        <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-ink">{raw.filed}</td>
        <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-ink">
          {raw.financial_year === null ? (
            <span className="text-ink-muted">null</span>
          ) : (
            raw.financial_year
          )}
        </td>
        <td className="px-3 py-2.5">
          <StatusBadges entry={entry} />
        </td>
        <td className="px-3 py-2.5 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-navy hover:bg-surface"
          >
            <span>{isExpanded ? 'Hide' : 'View original record'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </td>
      </tr>
      {isExpanded ? (
        <tr className="bg-surface/30">
          <td colSpan={6} className="px-3 py-3">
            <FilingRecordDetails entry={entry} />
          </td>
        </tr>
      ) : null}
    </>
  );
}
