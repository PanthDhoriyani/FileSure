import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CompanyIntelligenceReport } from '../../domain/types';
import { FilingLedgerFilters } from './FilingLedgerFilters';
import { FilingRecordRow } from './FilingRecordRow';
import {
  buildLedgerEntries,
  DEFAULT_LEDGER_FILTERS,
  filterLedgerEntries,
  getAvailableForms,
  getAvailableRawFinancialYears,
  getLedgerSummaryCounts,
  type LedgerFilterState,
} from './ledgerData';

export interface RawFilingLedgerProps {
  readonly report: CompanyIntelligenceReport;
}

export function RawFilingLedger({ report }: RawFilingLedgerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<LedgerFilterState>(DEFAULT_LEDGER_FILTERS);
  const [expandedIndices, setExpandedIndices] = useState<ReadonlySet<number>>(() => new Set());

  const entries = useMemo(() => buildLedgerEntries(report), [report]);
  const counts = useMemo(() => getLedgerSummaryCounts(report), [report]);
  const availableForms = useMemo(() => getAvailableForms(entries), [entries]);
  const availableFinancialYears = useMemo(
    () => getAvailableRawFinancialYears(entries),
    [entries],
  );
  const hasNullFy = useMemo(
    () => entries.some((e) => e.filing.raw.financial_year === null),
    [entries],
  );
  const filteredEntries = useMemo(
    () => filterLedgerEntries(entries, filters),
    [entries, filters],
  );

  const toggleIndex = (rawIndex: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(rawIndex)) {
        next.delete(rawIndex);
      } else {
        next.add(rawIndex);
      }
      return next;
    });
  };

  return (
    <section
      aria-labelledby="raw-filing-ledger-heading"
      className="rounded-xl border border-line bg-card shadow-xs"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="raw-filing-ledger-content"
        className="flex w-full flex-col items-start gap-3 p-5 text-left sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:p-7"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Source Evidence
          </p>
          <h2
            id="raw-filing-ledger-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            Raw Filing Ledger
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {counts.totalOriginalRecords} original filing records preserved in source order —
            including duplicate and superseded records. Expand to inspect the complete original
            JSON for any record.
          </p>
        </div>

        <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-navy">
          <span>{isOpen ? 'Collapse' : 'Inspect records'}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen ? (
        <div
          id="raw-filing-ledger-content"
          className="space-y-5 border-t border-line p-5 sm:p-7"
        >
          {/* Compact separate counts */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-3">
              <span className="block text-[11px] text-ink-muted">Original records</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {counts.totalOriginalRecords}
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-3">
              <span className="block text-[11px] text-ink-muted">Distinct filing IDs</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {counts.distinctFilingIds}
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-3">
              <span className="block text-[11px] text-ink-muted">Duplicate records</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {counts.duplicateRecords}
              </span>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-3">
              <span className="block text-[11px] text-ink-muted">Superseded records</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {counts.supersededRecords}
              </span>
            </div>
            <div className="col-span-2 flex flex-col justify-between rounded-lg border border-line bg-surface p-3 sm:col-span-1">
              <span className="block text-[11px] text-ink-muted">Flagged records</span>
              <span className="mt-1 block text-lg font-semibold tabular-nums text-ink">
                {counts.potentialAnomalyRecords}
              </span>
            </div>
          </div>

          <FilingLedgerFilters
            filters={filters}
            availableForms={availableForms}
            availableFinancialYears={availableFinancialYears}
            totalCount={counts.totalOriginalRecords}
            matchingCount={filteredEntries.length}
            hasNullFy={hasNullFy}
            onChange={setFilters}
          />

          {filteredEntries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-surface p-6 text-center text-xs text-ink-muted">
              No original filing records match the current search and filter criteria.
            </div>
          ) : (
            <>
              {/* Desktop readable table */}
              <div className="hidden overflow-x-auto rounded-lg border border-line lg:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      <th className="px-3 py-2 font-semibold">Filing ID</th>
                      <th className="px-3 py-2 font-semibold">Form</th>
                      <th className="px-3 py-2 font-semibold">Filed (original)</th>
                      <th className="px-3 py-2 font-semibold">Financial year</th>
                      <th className="px-3 py-2 font-semibold">Record status</th>
                      <th className="px-3 py-2 text-right font-semibold">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredEntries.map((entry) => (
                      <FilingRecordRow
                        key={`table-${entry.filing.rawIndex}`}
                        entry={entry}
                        isExpanded={expandedIndices.has(entry.filing.rawIndex)}
                        onToggle={() => toggleIndex(entry.filing.rawIndex)}
                        variant="table"
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile & tablet compact card list */}
              <div className="space-y-3 lg:hidden">
                {filteredEntries.map((entry) => (
                  <FilingRecordRow
                    key={`card-${entry.filing.rawIndex}`}
                    entry={entry}
                    isExpanded={expandedIndices.has(entry.filing.rawIndex)}
                    onToggle={() => toggleIndex(entry.filing.rawIndex)}
                    variant="card"
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}
