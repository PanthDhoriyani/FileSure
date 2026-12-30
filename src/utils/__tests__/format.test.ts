import {
  formatFyLabel,
  formatInrAmount,
  formatPercent,
  formatReadableDate,
  getLatestMetricFy,
  normalizeDisplayText,
} from '../format';

describe('format helpers', () => {
  it('formats INR amounts consistently in ₹ Crores and ₹ Lakhs', () => {
    expect(formatInrAmount(112_460_000, 'crores')).toBe('₹11.246 Cr');
    expect(formatInrAmount(10_230_000, 'crores')).toBe('₹1.023 Cr');
    expect(formatInrAmount(-2_260_000, 'crores')).toBe('−₹0.226 Cr');
    expect(formatInrAmount(112_460_000, 'lakhs')).toBe('₹1,124.60 L');
    expect(formatInrAmount(10_230_000, 'lakhs')).toBe('₹102.30 L');
    expect(formatInrAmount(891_000, 'lakhs')).toBe('₹8.91 L');
  });

  it('returns null for missing monetary and percentage values rather than ₹0', () => {
    expect(formatInrAmount(null, 'crores')).toBeNull();
    expect(formatInrAmount(Number.NaN, 'lakhs')).toBeNull();
    expect(formatPercent(null)).toBeNull();
    expect(formatFyLabel(null)).toBeNull();
  });

  it('formats percentages, FY labels, and ISO dates cleanly', () => {
    expect(formatPercent(9.096567)).toBe('9.10%');
    expect(formatPercent(54.5168, { showPlus: true })).toBe('+54.52%');
    expect(formatPercent(-11.396)).toBe('−11.40%');
    expect(formatFyLabel('2024-25')).toBe('FY 2024–25');
    expect(formatReadableDate('2016-07-11')).toBe('11 Jul 2016');
    expect(formatReadableDate('invalid')).toBe('invalid');
  });

  it('resolves FY for both activeAccount and annualReturn record IDs', () => {
    const summaries = [
      {
        fy: '2022-23',
        activeAccount: { raw: { id: 'A1' } },
        annualReturn: { raw: { id: 'AR1' } },
      },
    ];
    expect(getLatestMetricFy(['A1'], summaries)).toBe('2022-23');
    expect(getLatestMetricFy(['AR1'], summaries)).toBe('2022-23');
    expect(getLatestMetricFy(['MISSING'], summaries)).toBeNull();
  });

  it('normalizes negative currency prefix and FY en-dash formatting for display', () => {
    expect(normalizeDisplayText('reported profit ₹-1.70 lakh for FY 2021-22')).toBe(
      'reported profit −₹1.70 lakh for FY 2021–22',
    );
  });
});
