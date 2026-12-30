import type { MetricProvenance } from '../../domain/types';
import { formatFyLabel } from '../../utils/format';

export interface ProvenanceBlockProps {
  readonly provenance: MetricProvenance;
}

export function ProvenanceBlock({ provenance }: ProvenanceBlockProps) {
  return (
    <div className="mt-2.5 rounded-md border border-line/80 bg-card/80 px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <span>
          <strong className="text-ink">Sources:</strong>{' '}
          {provenance.recordIds.length > 0 ? provenance.recordIds.join(', ') : 'None'}
        </span>
        {provenance.fyEndpoints ? (
          <span>
            <strong className="text-ink">Period:</strong>{' '}
            {formatFyLabel(provenance.fyEndpoints[0])} →{' '}
            {formatFyLabel(provenance.fyEndpoints[1])}
          </span>
        ) : null}
      </div>
      <p className="mt-0.5 break-words">
        <strong className="text-ink">Formula:</strong> <code>{provenance.formula}</code>
      </p>
      <p className="mt-0.5 break-words">
        <strong className="text-ink">Eligibility:</strong> {provenance.eligibilityNote}
      </p>
    </div>
  );
}
