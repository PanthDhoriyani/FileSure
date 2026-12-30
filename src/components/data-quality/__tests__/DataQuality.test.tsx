import { fireEvent, render, screen, within } from '@testing-library/react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { DataQualityExplorer } from '../DataQualityExplorer';
import { MissingDisclosures } from '../MissingDisclosures';

function getReport() {
  const res = buildCompanyIntelligenceReport(filingsJson);
  if (!res.ok) {
    throw new Error('Expected valid filings.json report');
  }
  return res.report;
}

describe('MissingDisclosures', () => {
  it('groups actual pipeline missing disclosures and supports expand/collapse', () => {
    const report = getReport();
    render(<MissingDisclosures report={report} />);

    expect(screen.getByText('Company identity and business')).toBeInTheDocument();
    expect(screen.getByText('Financial statements and accounting')).toBeInTheDocument();
    expect(screen.getByText('Capital and ownership')).toBeInTheDocument();
    expect(screen.getByText('Governance and debt')).toBeInTheDocument();
    expect(screen.getByText(/do not imply misconduct/i)).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /Company identity and business/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/CIN, registered office address/i)).toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/CIN, registered office address/i)).not.toBeInTheDocument();
  });
});

describe('DataQualityExplorer', () => {
  it('renders actual pipeline findings with 4-part explanations and filters by evidence level', () => {
    const report = getReport();
    render(<DataQualityExplorer report={report} />);

    // Renders key rule IDs directly from pipeline report
    expect(screen.getByText('SCALE_OUTLIER_UNIT_CHECK')).toBeInTheDocument();
    expect(screen.getByText('FILING_LAG_OUTLIER')).toBeInTheDocument();
    expect(screen.getByText('EXACT_DUPLICATE')).toBeInTheDocument();
    expect(screen.getByText('REVISION_SELECTION')).toBeInTheDocument();
    expect(screen.getByText('PAIRED_FILING_DATE_CONFLICT')).toBeInTheDocument();
    expect(screen.getByText('MISSING_FY_ACCOUNTS')).toBeInTheDocument();

    // S1239 retains official lakhs + explicitly labelled unverified hypothesis
    expect(screen.getByText(/Unverified hypothesis \(not an official result\)/i)).toBeInTheDocument();
    expect(screen.getByText(/official "lakhs" unit/i)).toBeInTheDocument();

    // Expand S1129 finding to verify 4-part explanation
    const lagCard = screen.getByText('FILING_LAG_OUTLIER').closest('article');
    expect(lagCard).not.toBeNull();
    fireEvent.click(within(lagCard!).getByRole('button', { name: /View full explanation/i }));
    expect(within(lagCard!).getByText(/What the filing says:/i)).toBeInTheDocument();
    expect(within(lagCard!).getByText(/Why it matters:/i)).toBeInTheDocument();
    expect(within(lagCard!).getByText(/How FileSure handles it:/i)).toBeInTheDocument();
    expect(within(lagCard!).getByText(/Source evidence details:/i)).toBeInTheDocument();
    expect(within(lagCard!).getByText(/reported figures are not altered/i)).toBeInTheDocument();

    // Expand S1081 duplicate & S1171 revision findings
    const dupCard = screen.getByText('EXACT_DUPLICATE').closest('article');
    fireEvent.click(within(dupCard!).getByRole('button', { name: /View full explanation/i }));
    expect(within(dupCard!).getByText(/Only one record stays active/i)).toBeInTheDocument();

    const revCard = screen.getByText('REVISION_SELECTION').closest('article');
    fireEvent.click(within(revCard!).getByRole('button', { name: /View full explanation/i }));
    expect(within(revCard!).getByText(/S1171 is selected as the active/i)).toBeInTheDocument();

    // Filter to Potential anomaly only
    fireEvent.click(screen.getByRole('button', { name: /Potential anomaly \(/i }));
    expect(screen.getByText('SCALE_OUTLIER_UNIT_CHECK')).toBeInTheDocument();
    expect(screen.queryByText('EXACT_DUPLICATE')).not.toBeInTheDocument();
  });

  it('uses mobile-safe wrapping and min-w-0 layout classes', () => {
    const report = getReport();
    const { container } = render(<DataQualityExplorer report={report} />);
    expect(container.innerHTML).toContain('min-w-0');
    expect(container.innerHTML).toContain('break-words');
    expect(container.innerHTML).toContain('flex-wrap');
  });
});
