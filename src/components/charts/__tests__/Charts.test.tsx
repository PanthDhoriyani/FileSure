import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import filingsJson from '../../../../filings.json';
import { buildCompanyIntelligenceReport } from '../../../domain/pipeline';
import { buildFinancialChartSeries } from '../chartData';
import { FinancialChartTooltip } from '../ChartTooltip';
import { ProfitMarginChart } from '../ProfitMarginChart';
import { RevenueProfitChart } from '../RevenueProfitChart';

// Recharts ResponsiveContainer measures DOM dimensions; provide a fixed mobile-safe size in jsdom.
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div style={{ width: 360, height: 300 }}>{children}</div>
    ),
  };
});

function getReport() {
  const res = buildCompanyIntelligenceReport(filingsJson);
  if (!res.ok) {
    throw new Error('Expected valid filings.json report');
  }
  return res.report;
}

describe('Chart components', () => {
  it('renders RevenueProfitChart with dual-axis explanation, S1239 warning, missing FY note, and NO crores toggle', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'crores');

    render(<RevenueProfitChart series={series} displayUnit="crores" />);

    expect(
      screen.getByRole('heading', { name: /Reported revenue and Reported profit/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/independent scales/i)).toBeInTheDocument();
    expect(screen.getByText(/Unit: ₹ Crores/i)).toBeInTheDocument();
    expect(screen.getByText(/8\.91 lakhs/i)).toBeInTheDocument();
    expect(screen.getByText(/unit interpretation requires verification/i)).toBeInTheDocument();
    expect(screen.getByText(/never plotted as zero/i)).toBeInTheDocument();
    expect(screen.queryByText(/preview if crores/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('revenue-profit-chart')).toHaveClass('w-full', 'min-w-0');
  });

  it('renders ProfitMarginChart with required calculated-metric disclosure and Derived metric tag', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'crores');

    render(<ProfitMarginChart series={series} displayUnit="crores" />);

    expect(
      screen.getByRole('heading', { name: /Reported profit margin \(%\)/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Calculated from reported revenue and Reported profit. Accounting basis of reported profit is not specified in the supplied records.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Derived metric')).toBeInTheDocument();
    expect(screen.getByTestId('profit-margin-chart')).toHaveClass('w-full', 'min-w-0');
  });

  it('renders FinancialChartTooltip with provenance and exact messages for S1239 and FY 2020–21', () => {
    const report = getReport();
    const series = buildFinancialChartSeries(report, 'crores');

    const s1239 = series.points.find((p) => p.fy === '2023-24');
    const fy2021 = series.points.find((p) => p.fy === '2020-21');
    expect(s1239).toBeDefined();
    expect(fy2021).toBeDefined();

    const { rerender } = render(
      <FinancialChartTooltip
        active
        payload={[{ payload: s1239! }]}
        displayUnit="crores"
        focus="revenue_profit"
      />,
    );
    expect(screen.getByText('FY 2023–24')).toBeInTheDocument();
    expect(screen.getByText('Potential anomaly')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Potential anomaly — source reports lakhs; unit interpretation requires verification.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/Official filing \(S1239\): 8\.91 lakhs/i)).toBeInTheDocument();

    rerender(
      <FinancialChartTooltip
        active
        payload={[{ payload: fy2021! }]}
        displayUnit="crores"
        focus="revenue_profit"
      />,
    );
    expect(screen.getByText('FY 2020–21')).toBeInTheDocument();
    expect(screen.getByText('Missing accounts filing — not treated as zero.')).toBeInTheDocument();
    expect(screen.getByText(/S1129, S1130, S1131/)).toBeInTheDocument();
  });
});
