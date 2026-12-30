import { fireEvent, render, screen, within } from '@testing-library/react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { FinancialTimeline } from '../FinancialTimeline';
import { buildTimelineDisplayItems } from '../timelineData';

function getReport() {
  const res = buildCompanyIntelligenceReport(filingsJson);
  if (!res.ok) {
    throw new Error('Expected valid filings.json report');
  }
  return res.report;
}

describe('buildTimelineDisplayItems', () => {
  it('orders items chronologically by actual filing date with FY 2020–21 gap in position', () => {
    const report = getReport();
    const items = buildTimelineDisplayItems(report);

    // 19 raw - 1 dup (S1081) - 1 superseded merged into revised (S1166 -> S1171) + 1 gap (FY 2020-21) = 18 entries
    expect(items).toHaveLength(18);

    const sortDates = items.map((i) => i.sortDateIso);
    expect(sortDates).toEqual([...sortDates].sort());

    // First entry is S1001, last entry is S1266
    expect(items[0]?.filingId).toBe('S1001');
    expect(items[items.length - 1]?.filingId).toBe('S1266');

    // S1190 (2019-06-30) precedes S1102 (2020-01-20) strictly by filing date
    const s1190Idx = items.findIndex((i) => i.filingId === 'S1190');
    const s1102Idx = items.findIndex((i) => i.filingId === 'S1102');
    expect(s1190Idx).toBeGreaterThan(-1);
    expect(s1102Idx).toBeGreaterThan(s1190Idx);
  });

  it('deduplicates S1081 into one timeline entry while retaining both raw records', () => {
    const report = getReport();
    const items = buildTimelineDisplayItems(report);
    const s1081Items = items.filter((i) => i.filingId === 'S1081');

    expect(s1081Items).toHaveLength(1);
    expect(s1081Items[0]?.duplicateCopies).toHaveLength(2);
    expect(s1081Items[0]?.duplicateCopies?.map((c) => c.rawFiled)).toEqual([
      '29/10/2019',
      '2019-10-29',
    ]);
  });

  it('combines S1166 and S1171 into one revised FY 2021–22 entry with exact deltas', () => {
    const report = getReport();
    const items = buildTimelineDisplayItems(report);

    expect(items.filter((i) => i.filingId === 'S1166')).toHaveLength(0);
    const s1171 = items.find((i) => i.filingId === 'S1171');
    expect(s1171?.revisionDetail).toMatchObject({
      activeId: 'S1171',
      supersededId: 'S1166',
      revenueDeltaInr: 1_000_000,
      reportedProfitDeltaInr: -170_000,
      filingDateGapDays: 49,
    });
    expect(s1171?.revisionDetail?.marginDeltaPp).toBeCloseTo(-0.6, 1);
  });
});

describe('FinancialTimeline component', () => {
  it('labels filing dates with "Filed:" and enforces required wording safeguards', () => {
    const report = getReport();
    render(<FinancialTimeline report={report} />);

    // All non-gap entries use "Filed:"
    expect(screen.getAllByText(/^Filed: /).length).toBe(17);

    // S1001: Incorporation filing date only, ₹1,00,000 initial capital
    const s1001Card = screen.getByText('ID: S1001').closest('article');
    expect(s1001Card).not.toBeNull();
    expect(within(s1001Card!).getByText(/11 Jul 2016/)).toBeInTheDocument();
    expect(within(s1001Card!).getByText(/₹1,00,000/)).toBeInTheDocument();
    expect(
      within(s1001Card!).getByText(/does not confirm exact legal incorporation date/i),
    ).toBeInTheDocument();

    // S1014: First reported financial year (NOT partial)
    const s1014Card = screen.getByText('ID: S1014').closest('article');
    expect(s1014Card).not.toBeNull();
    expect(within(s1014Card!).getAllByText(/First reported financial year/i).length).toBeGreaterThan(0);
    expect(s1014Card!.textContent?.toLowerCase()).not.toContain('partial');

    // S1129: Filing delay does not invalidate figures
    const s1129Card = screen.getByText('ID: S1129').closest('article');
    expect(s1129Card).not.toBeNull();
    expect(within(s1129Card!).getByText(/Lifecycle: Active/)).toBeInTheDocument();
    expect(within(s1129Card!).getByText(/not invalidated by filing timing/i)).toBeInTheDocument();

    // S1166/S1171: Revision deltas visible without interaction
    const s1171Card = screen.getByText('ID: S1171').closest('article');
    expect(s1171Card).not.toBeNull();
    expect(within(s1171Card!).getByText('+₹10.00 lakh')).toBeInTheDocument();
    expect(within(s1171Card!).getByText('−₹1.70 lakh')).toBeInTheDocument();
    expect(within(s1171Card!).getByText('−0.60 pp')).toBeInTheDocument();

    // FY 2020–21 missing marker
    const gapCard = screen
      .getByRole('heading', { name: /No Accounts filing assigned to FY 2020–21/i })
      .closest('article');
    expect(gapCard).not.toBeNull();
    expect(within(gapCard!).getByText(/do not substitute for annual accounts/i)).toBeInTheDocument();
    expect(within(gapCard!).getByText(/do not prove zero revenue/i)).toBeInTheDocument();

    // S1239: Official lakhs values retained + potential anomaly
    const s1239Card = screen.getByText('ID: S1239').closest('article');
    expect(s1239Card).not.toBeNull();
    expect(within(s1239Card!).getByText(/8\.91 lakhs revenue/i)).toBeInTheDocument();
    expect(within(s1239Card!).getByText(/0\.77 lakhs Reported profit/i)).toBeInTheDocument();
    expect(within(s1239Card!).getByText('Potential anomaly')).toBeInTheDocument();

    // S1190/S1102 conflict does not assert zero debt or repayment-before-registration
    const s1190Card = screen.getByText('ID: S1190').closest('article');
    expect(s1190Card).not.toBeNull();
    expect(within(s1190Card!).getByText(/cannot be determined/i)).toBeInTheDocument();
    expect(s1190Card!.textContent?.toLowerCase()).not.toContain('zero debt');
  });

  it('supports lightweight expansion to inspect raw duplicate copies and finding details', () => {
    const report = getReport();
    render(<FinancialTimeline report={report} />);

    const s1081Card = screen.getByText('ID: S1081').closest('article');
    expect(s1081Card).not.toBeNull();
    fireEvent.click(within(s1081Card!).getByRole('button', { name: /View details/i }));

    expect(within(s1081Card!).getAllByText(/29\/10\/2019/).length).toBeGreaterThanOrEqual(1);
    expect(within(s1081Card!).getAllByText(/2019-10-29/).length).toBeGreaterThanOrEqual(1);
    expect(within(s1081Card!).getAllByText(/What filing says:/i).length).toBeGreaterThanOrEqual(1);

    const s1171Card = screen.getByText('ID: S1171').closest('article');
    fireEvent.click(within(s1171Card!).getByRole('button', { name: /View details/i }));
    expect(within(s1171Card!).getByText(/Original \(S1166\)/i)).toBeInTheDocument();
    expect(within(s1171Card!).getByText(/Revised \(S1171\)/i)).toBeInTheDocument();
  });

  it('uses mobile-safe min-w-0 and wrapping classes to prevent horizontal overflow', () => {
    const report = getReport();
    const { container } = render(<FinancialTimeline report={report} />);
    expect(container.innerHTML).toContain('min-w-0');
    expect(container.innerHTML).toContain('flex-wrap');
    expect(container.innerHTML).toContain('break-words');
  });
});
