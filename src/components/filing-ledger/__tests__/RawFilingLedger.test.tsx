import { fireEvent, render, screen, within } from '@testing-library/react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import {
  buildLedgerEntries,
  DEFAULT_LEDGER_FILTERS,
  filterLedgerEntries,
  getLedgerSummaryCounts,
} from '../ledgerData';
import { RawFilingLedger } from '../RawFilingLedger';

function getReport(input: unknown = filingsJson) {
  const res = buildCompanyIntelligenceReport(input);
  if (!res.ok) {
    throw new Error('Expected valid report');
  }
  return res.report;
}

describe('ledgerData helpers', () => {
  it('preserves all 19 original records in source order and computes accurate separate counts', () => {
    const report = getReport();
    const entries = buildLedgerEntries(report);
    const counts = getLedgerSummaryCounts(report);

    expect(entries).toHaveLength(19);
    expect(entries.map((e) => e.filing.rawIndex)).toEqual(
      Array.from({ length: 19 }, (_, idx) => idx),
    );
    expect(counts).toEqual({
      totalOriginalRecords: 19,
      distinctFilingIds: 18,
      duplicateRecords: 1,
      supersededRecords: 1,
      potentialAnomalyRecords: 2, // S1129 timing + S1239 unit-scale
    });
  });

  it('filters cleanly without mutating the source dataset and supports multi-status matching', () => {
    const report = getReport();
    const before = JSON.stringify(report);
    const entries = buildLedgerEntries(report);

    // Search by lender
    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, search: 'sample bank' }).map(
        (e) => e.filing.raw.id,
      ),
    ).toEqual(['S1102', 'S1190']);

    // Search by director name
    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, search: 'Farah Khan' }).map(
        (e) => e.filing.raw.id,
      ),
    ).toEqual(['S1131']);

    // Filter by form
    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, form: 'Annual return' }).map(
        (e) => e.filing.raw.id,
      ),
    ).toEqual(['S1015', 'S1043', 'S1205']);

    // Filter by null financial year
    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, financialYear: '__null__' }),
    ).toHaveLength(6);

    // S1239 & S1129 match BOTH 'active' AND 'potential_anomaly'
    const activeIds = filterLedgerEntries(entries, {
      ...DEFAULT_LEDGER_FILTERS,
      status: 'active',
    }).map((e) => e.filing.raw.id);
    const anomalyIds = filterLedgerEntries(entries, {
      ...DEFAULT_LEDGER_FILTERS,
      status: 'potential_anomaly',
    }).map((e) => e.filing.raw.id);

    expect(activeIds).toContain('S1239');
    expect(activeIds).toContain('S1129');
    expect(anomalyIds).toContain('S1239');
    expect(anomalyIds).toContain('S1129');
    expect(anomalyIds).not.toContain('S1204'); // Neighbor must NOT be falsely flagged!

    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, status: 'duplicate' }).map(
        (e) => e.filing.raw.id,
      ),
    ).toEqual(['S1081']);
    expect(
      filterLedgerEntries(entries, { ...DEFAULT_LEDGER_FILTERS, status: 'superseded' }).map(
        (e) => e.filing.raw.id,
      ),
    ).toEqual(['S1166']);

    expect(JSON.stringify(report)).toBe(before);
  });
});

describe('RawFilingLedger component', () => {
  it('starts collapsed communicating 19 original records, then displays every record including both S1081 and S1166/S1171', () => {
    const report = getReport();
    render(<RawFilingLedger report={report} />);

    const toggle = screen.getByRole('button', { name: /Raw Filing Ledger/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(/19 original filing records preserved/i)).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('ledger-match-count')).toHaveTextContent(
      'Showing 19 of 19 original records',
    );

    // Both S1081 rows appear separately with original date strings intact
    const row6 = screen.getByTestId('ledger-row-6');
    const row7 = screen.getByTestId('ledger-row-7');
    expect(within(row6).getByText('S1081')).toBeInTheDocument();
    expect(within(row6).getByText('29/10/2019')).toBeInTheDocument();
    expect(within(row7).getByText('S1081')).toBeInTheDocument();
    expect(within(row7).getByText('2019-10-29')).toBeInTheDocument();
    expect(within(row7).getByText('Duplicate')).toBeInTheDocument();

    // Both S1166 (superseded) and S1171 (selected revised) remain visible
    const row12 = screen.getByTestId('ledger-row-12');
    const row13 = screen.getByTestId('ledger-row-13');
    expect(within(row12).getByText('S1166')).toBeInTheDocument();
    expect(within(row12).getByText('Superseded')).toBeInTheDocument();
    expect(within(row13).getByText('S1171')).toBeInTheDocument();
    expect(within(row13).getByText('Selected (Revised)')).toBeInTheDocument();

    // Null financial_year preserved verbatim
    const row0 = screen.getByTestId('ledger-row-0');
    expect(within(row0).getByText('null')).toBeInTheDocument();
  });

  it('expands original unmodified JSON separately from FileSure interpretation and preserves unexpected fields', () => {
    const report = getReport({
      company: 'Extra Field Co',
      filings: [
        {
          id: 'E01',
          form: 'Accounts',
          filed: '29/10/2024',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 8.91,
          profit: 0.77,
          custom_note: 'keep-this-extra-field',
        },
      ],
    });
    render(<RawFilingLedger report={report} />);
    fireEvent.click(screen.getByRole('button', { name: /Raw Filing Ledger/i }));

    const row0 = screen.getByTestId('ledger-row-0');
    fireEvent.click(within(row0).getByRole('button', { name: /View original record/i }));
    const detailsRow = row0.nextElementSibling as HTMLElement;

    const jsonText = within(detailsRow).getByText(/"custom_note": "keep-this-extra-field"/).textContent ?? '';
    expect(jsonText).toContain('"filed": "29/10/2024"');
    expect(jsonText).toContain('"unit": "lakhs"');
    expect(jsonText).toContain('"revenue": 8.91');
    expect(within(detailsRow).getByText('Unmodified source JSON')).toBeInTheDocument();
    expect(within(detailsRow).getByText(/FileSure interpretation \(separate from original filing\)/i)).toBeInTheDocument();
    expect(within(detailsRow).getByText('Normalized value (revenue INR)')).toBeInTheDocument();
    expect(within(detailsRow).getByText('₹8,91,000')).toBeInTheDocument();
  });

  it('shows linked findings for S1239 and financial eligibility for S1129', () => {
    const report = getReport();
    render(<RawFilingLedger report={report} />);
    fireEvent.click(screen.getByRole('button', { name: /Raw Filing Ledger/i }));

    // Expand S1239 (index 17)
    const s1239Row = screen.getByTestId('ledger-row-17');
    expect(within(s1239Row).getByText('Selected / active')).toBeInTheDocument();
    expect(within(s1239Row).getByText('Potential anomaly')).toBeInTheDocument();
    fireEvent.click(within(s1239Row).getByRole('button', { name: /View original record/i }));
    const s1239Details = s1239Row.nextElementSibling as HTMLElement;
    expect(within(s1239Details).getByText('SCALE_OUTLIER_UNIT_CHECK')).toBeInTheDocument();
    expect(within(s1239Details).getByText(/"unit": "lakhs"/)).toBeInTheDocument();

    // Expand S1129 (index 9)
    const s1129Row = screen.getByTestId('ledger-row-9');
    fireEvent.click(within(s1129Row).getByRole('button', { name: /View original record/i }));
    const s1129Details = s1129Row.nextElementSibling as HTMLElement;
    expect(within(s1129Details).getByText('FILING_LAG_OUTLIER')).toBeInTheDocument();
    expect(
      within(s1129Details).getByText(
        /reported financial amounts are retained despite the filing-timing finding/i,
      ),
    ).toBeInTheDocument();
  });

  it('supports search, filters, reset, and mobile card layout', () => {
    const report = getReport();
    const { container } = render(<RawFilingLedger report={report} />);
    fireEvent.click(screen.getByRole('button', { name: /Raw Filing Ledger/i }));

    // Filter by FY null
    fireEvent.change(screen.getByLabelText(/Financial year/i), {
      target: { value: '__null__' },
    });
    expect(screen.getByTestId('ledger-match-count')).toHaveTextContent(
      'Showing 6 of 19 original records',
    );

    // Search narrows further
    fireEvent.change(screen.getByLabelText(/Search original records/i), {
      target: { value: 'S1190' },
    });
    expect(screen.getByTestId('ledger-match-count')).toHaveTextContent(
      'Showing 1 of 19 original records',
    );

    // Reset restores all 19 records
    fireEvent.click(screen.getByRole('button', { name: /Reset filters/i }));
    expect(screen.getByTestId('ledger-match-count')).toHaveTextContent(
      'Showing 19 of 19 original records',
    );

    // Mobile/tablet cards & desktop table both present cleanly via Tailwind responsive visibility
    expect(container.innerHTML).toContain('lg:hidden');
    expect(container.innerHTML).toContain('lg:block');
  });
});
