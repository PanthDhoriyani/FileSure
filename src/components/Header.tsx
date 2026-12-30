import { FileText } from 'lucide-react';
import type { DisplayUnit } from '../domain/types';

export interface HeaderProps {
  readonly isFictionalDataset?: boolean;
  readonly displayUnit?: DisplayUnit;
  readonly onDisplayUnitChange?: (unit: DisplayUnit) => void;
  readonly showUnitToggle?: boolean;
}

export function Header({
  isFictionalDataset = false,
  displayUnit = 'crores',
  onDisplayUnitChange,
  showUnitToggle = false,
}: HeaderProps) {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-lg font-semibold tracking-tight text-navy">FileSure</span>
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
              Company Intelligence
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
              <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Based on supplied filing records</span>
            </span>
            {isFictionalDataset ? (
              <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                Sample / fictional dataset
              </span>
            ) : null}
          </div>
        </div>

        {showUnitToggle && onDisplayUnitChange ? (
          <div
            className="inline-flex w-fit items-center rounded-lg border border-line bg-surface p-0.5"
            role="group"
            aria-label="Monetary display unit"
          >
            <button
              type="button"
              onClick={() => onDisplayUnitChange('crores')}
              aria-pressed={displayUnit === 'crores'}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                displayUnit === 'crores'
                  ? 'bg-navy text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              ₹ Crores
            </button>
            <button
              type="button"
              onClick={() => onDisplayUnitChange('lakhs')}
              aria-pressed={displayUnit === 'lakhs'}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                displayUnit === 'lakhs'
                  ? 'bg-navy text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              ₹ Lakhs
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
