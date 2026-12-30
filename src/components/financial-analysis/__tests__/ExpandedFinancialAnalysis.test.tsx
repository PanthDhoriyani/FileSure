import { fireEvent, render, screen, within } from '@testing-library/react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { ExpandedFinancialAnalysis } from '../ExpandedFinancialAnalysis';

function getReport() {
  const res = buildCompanyIntelligenceReport(filingsJson);
  if (!res.ok) {
    throw new Error('Expected valid filings.json report');
  }
  return res.report;
}

describe('ExpandedFinancialAnalysis', () => {
  it('starts collapsed while clearly communicating available analysis, then expands all 7 subsections', () => {
    const report = getReport();
    render(<ExpandedFinancialAnalysis report={report} displayUnit="crores" />);

    const toggle = screen.getByRole('button', { name: /Expanded Financial Analysis/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(/Sum of 7 Selected Reported FYs/i)).toBeInTheDocument();
    expect(screen.queryByTestId('trajectory-analysis')).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('trajectory-analysis')).toBeInTheDocument();
    expect(screen.getByTestId('yoy-analysis')).toBeInTheDocument();
    expect(screen.getByTestId('margin-analysis')).toBeInTheDocument();
    expect(screen.getByTestId('selected-fy-aggregate')).toBeInTheDocument();
    expect(screen.getByTestId('revenue-bridge')).toBeInTheDocument();
    expect(screen.getByTestId('endpoint-cagr')).toBeInTheDocument();
    expect(screen.getByTestId('financial-interpretation')).toBeInTheDocument();
  });

  it('displays trajectory, official S1239 lakhs value, missing FY 2020–21, negative profit, and display-unit toggle', () => {
    const report = getReport();
    const { rerender } = render(
      <ExpandedFinancialAnalysis report={report} displayUnit="crores" />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const traj = screen.getByTestId('trajectory-analysis');
    expect(within(traj).getByText('First reported FY')).toBeInTheDocument();
    expect(within(traj).getByText('Revised active version')).toBeInTheDocument();
    expect(within(traj).getByText(/supersedes S1166/i)).toBeInTheDocument();
    expect(within(traj).getByText('₹11.246 Cr')).toBeInTheDocument();
    expect(within(traj).getByText('−₹0.226 Cr')).toBeInTheDocument();
    expect(within(traj).getByText(/Official: 8\.91 lakhs/i)).toBeInTheDocument();
    expect(within(traj).getByText(/Not treated as zero/i)).toBeInTheDocument();
    expect(within(traj).queryByText(/hypothetical crores/i)).not.toBeInTheDocument();

    rerender(<ExpandedFinancialAnalysis report={report} displayUnit="lakhs" />);
    expect(within(traj).getByText('₹1,124.60 L')).toBeInTheDocument();
    expect(within(traj).getByText('−₹22.60 L')).toBeInTheDocument();
  });

  it('renders valid YoY comparisons and explicitly distinguishes +54.52% from FY 2024–25 YoY', () => {
    const report = getReport();
    render(<ExpandedFinancialAnalysis report={report} displayUnit="crores" />);
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const yoy = screen.getByTestId('yoy-analysis');
    expect(within(yoy).getByText('+54.52%')).toBeInTheDocument();
    expect(within(yoy).getByText(/FY 2021–22 \(revised\) → FY 2022–23/i)).toBeInTheDocument();
    expect(within(yoy).getByText(/this is not FY 2024–25 YoY/i)).toBeInTheDocument();
    expect(within(yoy).getAllByText(/never treated as zero/i).length).toBeGreaterThanOrEqual(2);
    expect(within(yoy).getAllByText('Not meaningful').length).toBeGreaterThanOrEqual(1);
  });

  it('renders Reported profit margin analysis without calling it net/operating/EBITDA margin', () => {
    const report = getReport();
    render(<ExpandedFinancialAnalysis report={report} displayUnit="crores" />);
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const margin = screen.getByTestId('margin-analysis');
    expect(within(margin).getByText('Reported profit ÷ Revenue × 100')).toBeInTheDocument();
    expect(within(margin).getByText('9.10%')).toBeInTheDocument();
    expect(within(margin).getByText('−11.40%')).toBeInTheDocument();
    expect(within(margin).getByText('Missing (gap)')).toBeInTheDocument();
    expect(within(margin).getByText('Not treated as 0%')).toBeInTheDocument();
    expect(within(margin).getByText(/not labelled net profit margin/i)).toBeInTheDocument();
    expect(within(margin).getByText('8.64%')).toBeInTheDocument();
    expect(within(margin).getByText('Qualified ratio only')).toBeInTheDocument();
    expect(
      within(margin).getByText(/official revenue and Reported profit scale remains unresolved/i),
    ).toBeInTheDocument();
  });

  it('renders Sum of 7 Selected Reported FYs with exact ₹27.033 Cr / ₹1.827 Cr and exclusions', () => {
    const report = getReport();
    render(<ExpandedFinancialAnalysis report={report} displayUnit="crores" />);
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const agg = screen.getByTestId('selected-fy-aggregate');
    expect(within(agg).getByRole('heading', { name: 'Sum of 7 Selected Reported FYs' })).toBeInTheDocument();
    expect(within(agg).getByText('₹27.033 Cr')).toBeInTheDocument();
    expect(within(agg).getByText('₹1.827 Cr')).toBeInTheDocument();
    expect(within(agg).getByText('6.76%')).toBeInTheDocument();
    expect(within(agg).getByText(/Derived aggregate ratio \(7 selected FYs\)/i)).toBeInTheDocument();
    expect(within(agg).getByText(/Not a reported company metric/i)).toBeInTheDocument();
    expect(
      within(agg).getByText('(sum(reportedProfitInr) / sum(revenueInr)) * 100'),
    ).toBeInTheDocument();
    expect(within(agg).getByText('S1014')).toBeInTheDocument();
    expect(within(agg).getByText('S1081')).toBeInTheDocument();
    expect(within(agg).getByText('S1171')).toBeInTheDocument();
    expect(within(agg).getByText('S1266')).toBeInTheDocument();
    expect(within(agg).getByText(/Excluded financial years \(2\)/i)).toBeInTheDocument();
    expect(within(agg).getByText(/FY 2020–21:/)).toBeInTheDocument();
    expect(within(agg).getByText(/FY 2023–24 \(S1239\):/)).toBeInTheDocument();
    expect(within(agg).getByText(/lifetime revenue or lifetime profit/i)).toBeInTheDocument();
    expect(within(agg).getByText(/S1171 instead of S1166/i)).toBeInTheDocument();
    expect(within(agg).getByText(/Duplicate records are counted once/i)).toBeInTheDocument();
  });

  it('renders two-year revenue bridge (+76.27%, +32.77%) and reference-only endpoint CAGRs (+42.04%, +58.34%)', () => {
    const report = getReport();
    render(<ExpandedFinancialAnalysis report={report} displayUnit="crores" />);
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const bridge = screen.getByTestId('revenue-bridge');
    expect(within(bridge).getByRole('heading', { name: 'FY 2022–23 to FY 2024–25 Revenue Bridge' })).toBeInTheDocument();
    expect(within(bridge).getByText('₹6.380 Cr')).toBeInTheDocument();
    expect(within(bridge).getByText('₹11.246 Cr')).toBeInTheDocument();
    expect(within(bridge).getByText('+76.27%')).toBeInTheDocument();
    expect(within(bridge).getByText('+32.77%')).toBeInTheDocument();
    expect(within(bridge).getByText(/consecutive-year YoY comparison/i)).toBeInTheDocument();

    const cagr = screen.getByTestId('endpoint-cagr');
    expect(within(cagr).getByRole('heading', { name: 'Endpoint CAGR — Reference Only' })).toBeInTheDocument();
    expect(within(cagr).getByText('+42.04%')).toBeInTheDocument();
    expect(within(cagr).getByText('+58.34%')).toBeInTheDocument();
    expect(within(cagr).getByText(/7 elapsed intervals/i)).toBeInTheDocument();
    expect(within(cagr).getByText(/Why endpoint CAGR can mislead/i)).toBeInTheDocument();
    expect(within(cagr).getByText(/FY 2019–20/)).toBeInTheDocument();
    expect(within(cagr).getByText(/FY 2023–24 \(S1239\)/)).toBeInTheDocument();
  });

  it('includes interpretation subsection and mobile-safe horizontal scroll tables', () => {
    const report = getReport();
    const { container } = render(
      <ExpandedFinancialAnalysis report={report} displayUnit="crores" />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Expanded Financial Analysis/i }));

    const interp = screen.getByTestId('financial-interpretation');
    expect(within(interp).getByText('What the filings establish')).toBeInTheDocument();
    expect(within(interp).getByText('What is calculated from filing values')).toBeInTheDocument();
    expect(within(interp).getByText('What cannot reliably be concluded')).toBeInTheDocument();
    expect(container.innerHTML).toContain('overflow-x-auto');
  });
});
