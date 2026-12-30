import type { DisplayUnit } from '../domain/types';

const CRORE_DIVISOR = 10_000_000;
const LAKH_DIVISOR = 100_000;

const CRORES_FORMATTER = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

const LAKHS_FORMATTER = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an integer INR amount into consistent Indian financial notation.
 * - `crores`: 3 decimal places (e.g. ₹11.246 Cr, ₹1.023 Cr)
 * - `lakhs`: 2 decimal places (e.g. ₹1,124.60 L, ₹102.30 L)
 * Returns `null` when the input value is absent so callers never display missing values as ₹0.
 */
export function formatInrAmount(valueInr: number | null, unit: DisplayUnit): string | null {
  if (valueInr === null || !Number.isFinite(valueInr)) {
    return null;
  }

  const isNegative = valueInr < 0;
  const absValue = Math.abs(valueInr);
  const sign = isNegative ? '−' : '';

  if (unit === 'crores') {
    return `${sign}₹${CRORES_FORMATTER.format(absValue / CRORE_DIVISOR)} Cr`;
  }

  return `${sign}₹${LAKHS_FORMATTER.format(absValue / LAKH_DIVISOR)} L`;
}

/**
 * Formats a percentage to a consistent 2 decimal places.
 * Returns `null` when absent so callers never render missing metrics as 0.00%.
 */
export function formatPercent(
  value: number | null,
  options?: { readonly showPlus?: boolean },
): string | null {
  if (value === null || !Number.isFinite(value)) {
    return null;
  }

  const sign = value < 0 ? '−' : options?.showPlus && value > 0 ? '+' : '';
  return `${sign}${Math.abs(value).toFixed(2)}%`;
}

/**
 * Formats an Indian financial year string (`2024-25`) as `FY 2024–25`.
 */
export function formatFyLabel(fy: string | null): string | null {
  if (!fy) {
    return null;
  }
  return `FY ${fy.replace('-', '–')}`;
}

/**
 * Extracts a normalized FY code (e.g. `2024-25`) from a `MetricValue` provenance or label.
 */
export function getLatestMetricFy(
  recordIds: readonly string[],
  yearSummaries: readonly {
    readonly fy: string;
    readonly activeAccount: { readonly raw: { readonly id: string } } | null;
    readonly annualReturn?: { readonly raw: { readonly id: string } } | null;
  }[],
): string | null {
  const targetId = recordIds[0];
  if (!targetId) {
    return null;
  }
  for (let i = yearSummaries.length - 1; i >= 0; i -= 1) {
    const summary = yearSummaries[i];
    if (
      summary?.activeAccount?.raw.id === targetId ||
      summary?.annualReturn?.raw.id === targetId
    ) {
      return summary.fy;
    }
  }
  return null;
}

/**
 * Formats an ISO date (`YYYY-MM-DD`) into readable editorial form (`11 Jul 2016`),
 * returning the original string unchanged when not ISO.
 */
export function formatReadableDate(isoDate: string | null): string {
  if (!isoDate) {
    return 'Date unavailable';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = months[monthIdx];
  if (!monthLabel || !year) {
    return isoDate;
  }
  return `${day} ${monthLabel} ${year}`;
}

/**
 * Normalizes display-only typography inside pipeline narrative text:
 * - Replaces `₹-` with typographic minus `−₹` (e.g. `₹-1.70 lakh` → `−₹1.70 lakh`).
 * - Replaces ASCII hyphen in `FY YYYY-YY` with en-dash `FY YYYY–YY`.
 */
export function normalizeDisplayText(text: string): string {
  return text.replace(/₹-/g, '−₹').replace(/\bFY (\d{4})-(\d{2})\b/g, 'FY $1–$2');
}
