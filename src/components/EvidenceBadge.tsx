import { AlertOctagon, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import type { EvidenceLevel, MissingConflictKind } from '../domain/types';

export interface EvidenceBadgeProps {
  readonly level: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly compact?: boolean;
}

const LEVEL_META = {
  verified: {
    label: 'Verified',
    classes: 'border-verified/25 bg-verified-bg text-verified',
    Icon: CheckCircle2,
  },
  potential_anomaly: {
    label: 'Potential anomaly',
    classes: 'border-anomaly/30 bg-anomaly-bg text-anomaly',
    Icon: AlertTriangle,
  },
  missing_conflicting: {
    label: 'Missing / conflicting',
    classes: 'border-slate-300 bg-slate-100 text-slate-700',
    Icon: HelpCircle,
  },
} as const;

export function EvidenceBadge({ level, subKind, compact = false }: EvidenceBadgeProps) {
  const base = LEVEL_META[level];
  const isConflict = level === 'missing_conflicting' && subKind === 'conflicting';
  const classes = isConflict
    ? 'border-conflict/25 bg-conflict-bg text-conflict'
    : base.classes;
  const Icon = isConflict ? AlertOctagon : base.Icon;
  const qualifier =
    level === 'missing_conflicting' && subKind
      ? subKind === 'conflicting'
        ? 'Conflict'
        : 'Missing'
      : null;

  return (
    <span
      className={`inline-flex max-w-full shrink-0 items-center gap-1 whitespace-nowrap rounded-full border font-medium leading-tight ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${classes}`}
      data-evidence-level={level}
      data-sub-kind={subKind ?? undefined}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
      <span>{base.label}</span>
      {qualifier ? <span className="opacity-80">· {qualifier}</span> : null}
    </span>
  );
}
