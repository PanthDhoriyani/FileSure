import { render, screen, within } from '@testing-library/react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { CapitalDisclosure } from '../CapitalDisclosure';
import { GovernanceOverview } from '../GovernanceOverview';
import { LoanDisclosure } from '../LoanDisclosure';
import { ShareholderHistory } from '../ShareholderHistory';

function getReport(input: unknown = filingsJson) {
  const res = buildCompanyIntelligenceReport(input);
  if (!res.ok) {
    throw new Error('Expected valid report');
  }
  return res.report;
}

describe('Governance components', () => {
  it('renders GovernanceOverview with available evidence and explicit unavailable labels', () => {
    const report = getReport();
    render(<GovernanceOverview report={report} displayUnit="crores" />);

    expect(screen.getByText(/As of FY 2022–23 Annual return/i)).toBeInTheDocument();
    expect(screen.getByText(/not confirmed current count/i)).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable in supplied records').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Filing-date conflict (2 separate filings)')).toBeInTheDocument();
    expect(screen.getByText(/Same-facility relationship, event chronology/i)).toBeInTheDocument();
  });

  it('renders ShareholderHistory with snapshots, missing ARs, and no current-ownership claim', () => {
    const report = getReport();
    render(<ShareholderHistory report={report} />);

    expect(screen.getByText(/Latest known reported count: 5 as of FY 2022–23/i)).toBeInTheDocument();
    expect(screen.getByText(/not a confirmed current shareholder count/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing Annual returns \(6 FYs\)/i)).toBeInTheDocument();
    expect(screen.getByText(/prevent establishing a continuous shareholder history/i)).toBeInTheDocument();
    expect(screen.getByText(/do not link count changes to share allotment/i)).toBeInTheDocument();
    expect(screen.getByText('FY 2016–17')).toBeInTheDocument();
    expect(screen.getByText('FY 2017–18')).toBeInTheDocument();
    expect(screen.getByText('FY 2022–23')).toBeInTheDocument();
  });

  it('keeps S1001 and S1077 strictly separate with implied ₹300/share only when supported', () => {
    const report = getReport();
    render(<CapitalDisclosure report={report} displayUnit="crores" />);

    const initCard = screen.getByTestId('initial-capital-card');
    const allotCard = screen.getByTestId('share-allotment-card');

    expect(within(initCard).getByText('₹1,00,000')).toBeInTheDocument();
    expect(within(initCard).getByText('S1001')).toBeInTheDocument();
    expect(within(initCard).getByText(/Filed: 11 Jul 2016/)).toBeInTheDocument();
    expect(within(initCard).getByText(/does not confirm the exact legal incorporation date/i)).toBeInTheDocument();

    expect(within(allotCard).getByText('₹45,00,000')).toBeInTheDocument();
    expect(within(allotCard).getByText('S1077')).toBeInTheDocument();
    expect(within(allotCard).getByText('15,000 shares')).toBeInTheDocument();
    expect(within(allotCard).getByText('₹300 per share')).toBeInTheDocument();
    expect(within(allotCard).getByText(/does not establish an external capital raise/i)).toBeInTheDocument();

    // Never aggregates ₹46,00,000 as paid-up capital
    expect(screen.queryByText(/₹46,00,000/)).not.toBeInTheDocument();
  });

  it('omits implied issue price when shares === 0 on synthetic data', () => {
    const report = getReport({
      company: 'Zero Shares Co',
      filings: [
        {
          id: 'ZS1',
          form: 'Share allotment',
          filed: '2023-05-01',
          financial_year: null,
          shares: 0,
          raised_inr: 100_000,
        },
      ],
    });
    render(<CapitalDisclosure report={report} displayUnit="lakhs" />);

    expect(screen.queryByText(/Implied issue price/i)).not.toBeInTheDocument();
  });

  it('attributes lender and amount individually to S1102 and S1190 without implying same facility or zero debt', () => {
    const report = getReport();
    render(<LoanDisclosure report={report} displayUnit="crores" />);

    const s1102Card = screen.getByText('S1102').closest('article');
    const s1190Card = screen.getByText('S1190').closest('article');
    expect(s1102Card).not.toBeNull();
    expect(s1190Card).not.toBeNull();

    // Individual source attribution on each separate card
    expect(within(s1102Card!).getByText('₹1,20,00,000')).toBeInTheDocument();
    expect(within(s1102Card!).getByText(/Lender:\s*Sample Bank/)).toBeInTheDocument();
    expect(within(s1102Card!).getByText('Not provided in S1102')).toBeInTheDocument();

    expect(within(s1190Card!).getByText('₹1,20,00,000')).toBeInTheDocument();
    expect(within(s1190Card!).getByText(/Lender:\s*Sample Bank/)).toBeInTheDocument();
    expect(within(s1190Card!).getByText('Not provided in S1190')).toBeInTheDocument();

    expect(
      screen.getByText(/do not confirm that these records refer to the same loan facility/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/204-day filing-date discrepancy/i)).toBeInTheDocument();
    expect(screen.getByText(/What filing says:/i)).toBeInTheDocument();
    expect(screen.getByText(/Why it matters:/i)).toBeInTheDocument();
    expect(screen.getByText(/How handled:/i)).toBeInTheDocument();
    expect(screen.getByText(/never assumed to be zero/i)).toBeInTheDocument();
    expect(screen.getByText(/never infers that outstanding debt is zero/i)).toBeInTheDocument();
  });
});
