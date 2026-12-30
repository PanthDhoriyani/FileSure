import { fireEvent, render, screen, within } from '@testing-library/react';
import filingsJson from '../../../filings.json';
import App from '../../App';
import { buildCompanyIntelligenceReport } from '../../domain/pipeline';
import type { PipelineResult } from '../../domain/types';

describe('Core report UI on filings.json', () => {
  it('renders verified company info and explicit missing labels without inventing facts', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Tarangini Packaging Private Limited' }),
    ).toBeInTheDocument();
    expect(screen.getByText('11 Jul 2016')).toBeInTheDocument();
    expect(
      screen.getByText(/exact legal incorporation date and business commencement date are not stated/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Not provided in supplied records').length).toBeGreaterThanOrEqual(4);
  });

  it('displays headline KPIs in ₹ Crores by default and switches to ₹ Lakhs', () => {
    render(<App />);

    const kpiSection = screen.getByRole('region', { name: /latest eligible financial metrics/i });
    expect(within(kpiSection).getByText('₹11.246 Cr')).toBeInTheDocument();
    expect(within(kpiSection).getByText('₹1.023 Cr')).toBeInTheDocument();
    expect(within(kpiSection).getByText('9.10%')).toBeInTheDocument();
    const latestFyHeading = within(kpiSection).getByRole('heading', {
      name: /latest financial year/i,
    });
    const latestFyCard = latestFyHeading.closest('article');
    expect(latestFyCard).not.toBeNull();
    expect(within(latestFyCard!).getByText('FY 2024–25')).toBeInTheDocument();
    expect(within(kpiSection).getByText('Latest Reported profit')).toBeInTheDocument();

    // Clarifies derived metrics are calculated from filing-supported inputs
    expect(
      within(kpiSection).getByText('Calculated from reported revenue and Reported profit.'),
    ).toBeInTheDocument();
    expect(
      within(kpiSection).getByText(/Calculated from the two cited filing values \(S1171 and S1204\)/i),
    ).toBeInTheDocument();
    expect(within(kpiSection).getAllByText('Derived metric')).toHaveLength(2);

    // Clarifies consecutive YoY is NOT FY 2024–25 YoY
    expect(
      within(kpiSection).getByText(/Latest verified consecutive revenue YoY: \+54.52%/i),
    ).toBeInTheDocument();
    expect(within(kpiSection).getByText(/not FY 2024–25 YoY/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '₹ Lakhs' }));
    expect(within(kpiSection).getByText('₹1,124.60 L')).toBeInTheDocument();
    expect(within(kpiSection).getByText('₹102.30 L')).toBeInTheDocument();
  });

  it('keeps executive summary factual without introducing PAT, PBT, or EBITDA claims', () => {
    render(<App />);

    const summary = screen.getByRole('region', { name: /key facts from supplied filings/i });
    const text = summary.textContent ?? '';

    expect(text).toContain('Reported profit');
    expect(text).toContain('₹11.246 Cr');
    expect(text).toContain('₹1.023 Cr');
    expect(text).toContain('FY 2020–21');
    expect(text).toContain('FY 2023–24');
    expect(text).toContain('FY 2019–20');
    expect(text).toMatch(/basis of Reported profit is not stated/i);
    expect(text).not.toMatch(/\b(PAT|PBT|EBITDA)\b/);
    // Ensure no invented industry / headquarters claims
    expect(text).not.toMatch(/\b(Mumbai|Pune|Delhi|corrugated|carton)\b/i);
  });

  it('communicates missing FY, anomalies, and coverage counts without arbitrary scores', () => {
    render(<App />);

    const coverage = screen.getByRole('region', {
      name: /completeness and reliability of supplied records/i,
    });
    const text = coverage.textContent ?? '';

    expect(text).toContain('8 of 9 FYs');
    expect(text).toContain('18 unique filing IDs from 19 raw records');
    expect(text).toContain('FY 2020–21');
    expect(text).toContain('not treated as zero or inactivity');
    expect(text).toContain('not a composite score');
  });

  it('uses mobile-safe overflow protection and responsive grid classes', () => {
    const { container } = render(<App />);

    expect(container.firstChild).toHaveClass('overflow-x-hidden');
    expect(container.innerHTML).toContain('grid-cols-1');
    expect(container.innerHTML).toContain('sm:grid-cols-2');
    expect(container.innerHTML).toContain('lg:grid-cols-4');
  });

  it('displays missing metrics as "Unavailable" instead of ₹0', () => {
    const missingProfitRes = buildCompanyIntelligenceReport({
      company: 'Zero Rev Co',
      filings: [
        {
          id: 'M1',
          form: 'Accounts',
          filed: '2024-10-20',
          financial_year: '2023-24',
          unit: 'rupees',
          revenue: 0,
          profit: 0,
        },
      ],
    });
    expect(missingProfitRes.ok).toBe(true);

    render(<App pipelineResultOverride={missingProfitRes} />);

    // Margin is null when revenue is 0 -> must display Unavailable, not 0.00%
    const kpiSection = screen.getByRole('region', { name: /latest eligible financial metrics/i });
    expect(within(kpiSection).getByText('Unavailable')).toBeInTheDocument();
  });

  it('renders valid_with_warnings banner cleanly', () => {
    const warned = buildCompanyIntelligenceReport({
      ...filingsJson,
      extra_batch_tag: 'demo',
    });
    expect(warned.ok).toBe(true);
    if (!warned.ok) {
      return;
    }
    expect(warned.status).toBe('valid_with_warnings');

    render(<App pipelineResultOverride={warned} />);
    expect(screen.getByRole('status')).toHaveTextContent(/1 validation warning/i);
  });

  it('renders empty dataset state cleanly', () => {
    const empty = buildCompanyIntelligenceReport({
      company: 'Empty Sample Co',
      filings: [],
    });

    render(<App pipelineResultOverride={empty} />);
    expect(
      screen.getByRole('heading', { name: /No filing records available for Empty Sample Co/i }),
    ).toBeInTheDocument();
  });

  it('renders structured error states for invalid_root, invalid_filing, normalization_error, and calculation_error', () => {
    const invalidRoot = buildCompanyIntelligenceReport(null);
    const { rerender } = render(<App pipelineResultOverride={invalidRoot} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Unable to read dataset structure/i);

    const invalidFiling = buildCompanyIntelligenceReport({
      company: 'Bad Co',
      filings: [{ id: 'B1', form: 'Unknown', filed: '2024-01-01', financial_year: null }],
    });
    rerender(<App pipelineResultOverride={invalidFiling} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/failed validation/i);

    const normError = buildCompanyIntelligenceReport({
      company: 'Frac Co',
      filings: [
        {
          id: 'F1',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'rupees',
          revenue: 10.5,
          profit: 1,
        },
      ],
    });
    rerender(<App pipelineResultOverride={normError} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Unable to normalize monetary filing values/i);

    const calcError: PipelineResult = {
      ok: false,
      status: 'calculation_error',
      errors: [{ stage: 'calculation', message: 'Synthetic calculation failure.' }],
      warnings: [],
    };
    rerender(<App pipelineResultOverride={calcError} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Unable to complete financial calculations/i);
    expect(screen.getByRole('alert')).toHaveTextContent('Synthetic calculation failure.');
  });
});
