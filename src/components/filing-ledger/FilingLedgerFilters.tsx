import { RotateCcw, Search } from 'lucide-react';
import {
  DEFAULT_LEDGER_FILTERS,
  type LedgerFilterState,
  type LedgerStatusFilter,
} from './ledgerData';

export interface FilingLedgerFiltersProps {
  readonly filters: LedgerFilterState;
  readonly availableForms: readonly string[];
  readonly availableFinancialYears: readonly string[];
  readonly totalCount: number;
  readonly matchingCount: number;
  readonly hasNullFy: boolean;
  readonly onChange: (next: LedgerFilterState) => void;
}

export function FilingLedgerFilters({
  filters,
  availableForms,
  availableFinancialYears,
  totalCount,
  matchingCount,
  hasNullFy,
  onChange,
}: FilingLedgerFiltersProps) {
  const isFiltered =
    filters.search.trim().length > 0 ||
    filters.form !== 'all' ||
    filters.financialYear !== 'all' ||
    filters.status !== 'all';

  return (
    <div className="space-y-3 rounded-lg border border-line bg-surface/60 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <label
            htmlFor="ledger-search"
            className="mb-1 block text-[11px] font-medium text-ink-muted"
          >
            Search original records
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="ledger-search"
              type="search"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="ID, form, date, name, lender…"
              className="w-full rounded-md border border-line bg-card py-1.5 pr-2.5 pl-8 text-xs text-ink placeholder:text-ink-muted/70 focus:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="ledger-form-filter"
            className="mb-1 block text-[11px] font-medium text-ink-muted"
          >
            Form
          </label>
          <select
            id="ledger-form-filter"
            value={filters.form}
            onChange={(e) => onChange({ ...filters, form: e.target.value })}
            className="w-full rounded-md border border-line bg-card px-2.5 py-1.5 text-xs text-ink focus:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
          >
            <option value="all">All forms</option>
            {availableForms.map((form) => (
              <option key={form} value={form}>
                {form}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="ledger-fy-filter"
            className="mb-1 block text-[11px] font-medium text-ink-muted"
          >
            Financial year (original)
          </label>
          <select
            id="ledger-fy-filter"
            value={filters.financialYear}
            onChange={(e) => onChange({ ...filters, financialYear: e.target.value })}
            className="w-full rounded-md border border-line bg-card px-2.5 py-1.5 text-xs text-ink focus:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
          >
            <option value="all">All financial years</option>
            {hasNullFy ? <option value="__null__">Null / not provided</option> : null}
            {availableFinancialYears.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="ledger-status-filter"
            className="mb-1 block text-[11px] font-medium text-ink-muted"
          >
            Record status
          </label>
          <select
            id="ledger-status-filter"
            value={filters.status}
            onChange={(e) =>
              onChange({ ...filters, status: e.target.value as LedgerStatusFilter })
            }
            className="w-full rounded-md border border-line bg-card px-2.5 py-1.5 text-xs text-ink focus:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
          >
            <option value="all">All records</option>
            <option value="active">Selected / active</option>
            <option value="duplicate">Duplicate</option>
            <option value="superseded">Superseded</option>
            <option value="potential_anomaly">Potential anomaly</option>
            <option value="missing_conflicting">Missing / conflicting</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span data-testid="ledger-match-count">
          Showing <strong className="text-ink">{matchingCount}</strong> of{' '}
          <strong className="text-ink">{totalCount}</strong> original records
        </span>

        {isFiltered ? (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_LEDGER_FILTERS)}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2.5 py-1 text-[11px] font-medium text-navy hover:bg-surface"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
