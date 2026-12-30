import { convertToInr } from './units';
import { parseFilingDate } from './validate';
import type {
  ContextTag,
  NormalizationError,
  NormalizationResult,
  NormalizedAccountsValues,
  NormalizedFiling,
  RawDataset,
} from './types';

const MS_PER_DAY = 86_400_000;

/**
 * Derives an Indian April–March financial year label (e.g. "2020-21") from a valid ISO date.
 * This is strictly a filing-date derivation and must never overwrite `financial_year`.
 */
export function deriveIndianFinancialYear(isoDate: string): string {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const startYear = month >= 4 ? year : year - 1;
  const endSuffix = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endSuffix}`;
}

export function getFyStartYear(fy: string): number {
  return Number(fy.slice(0, 4));
}

export function formatFyFromStartYear(startYear: number): string {
  const endSuffix = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endSuffix}`;
}

export function getFyEndIso(fy: string): string {
  const endYear = getFyStartYear(fy) + 1;
  return `${endYear}-03-31`;
}

export function utcDaysBetweenIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const startMs = Date.UTC(sy ?? 0, (sm ?? 1) - 1, sd ?? 1);
  const endMs = Date.UTC(ey ?? 0, (em ?? 1) - 1, ed ?? 1);
  return Math.round((endMs - startMs) / MS_PER_DAY);
}

/**
 * Normalizes validated raw filing records without mutating original records.
 *
 * - Preserves `raw`, `rawIndex`, original `filed` string, and original `financial_year`.
 * - Leaves invalid or unrecognized dates as `filedIso: null` without inventing replacements.
 * - Derives `inferredFy` separately only when `financial_year` is `null` and `filedIso` is valid.
 * - Converts `Accounts` revenue and reported profit via `convertToInr`.
 * - Does not infer incorporation, business commencement, or effective event dates from filing dates.
 */
export function normalizeFilings(dataset: RawDataset): NormalizationResult {
  const filings: NormalizedFiling[] = [];
  const errors: NormalizationError[] = [];

  for (let rawIndex = 0; rawIndex < dataset.filings.length; rawIndex += 1) {
    const raw = dataset.filings[rawIndex];
    if (!raw) {
      continue;
    }

    const parsedDate = parseFilingDate(raw.filed);
    const filedIso = parsedDate.isoDate;
    const assignedFy = raw.financial_year;
    const tags: ContextTag[] = [];

    let inferredFy: string | null = null;
    if (assignedFy === null && filedIso !== null) {
      inferredFy = deriveIndianFinancialYear(filedIso);
      tags.push('inferred_fy');
    }

    let accounts: NormalizedAccountsValues | undefined;
    if (raw.form === 'Accounts') {
      const revResult = convertToInr(raw.revenue, raw.unit);
      const profitResult = convertToInr(raw.profit, raw.unit);

      if (!revResult.ok) {
        errors.push({
          recordIndex: rawIndex,
          recordId: raw.id,
          field: 'revenue',
          message: revResult.error.message,
        });
      }

      if (!profitResult.ok) {
        errors.push({
          recordIndex: rawIndex,
          recordId: raw.id,
          field: 'profit',
          message: profitResult.error.message,
        });
      }

      if (revResult.ok && profitResult.ok) {
        const revenueInr = revResult.data.valueInr;
        const reportedProfitInr = profitResult.data.valueInr;
        accounts = {
          rawRevenue: raw.revenue,
          rawReportedProfit: raw.profit,
          rawUnit: raw.unit,
          revenueInr,
          reportedProfitInr,
          reportedProfitMarginPct:
            revenueInr === 0 ? null : (reportedProfitInr / revenueInr) * 100,
        };
      }
    }

    const normalized: NormalizedFiling = {
      rawIndex,
      raw,
      filedIso,
      filedFormat: parsedDate.format,
      hasValidFilingDate: parsedDate.isValidCalendarDate,
      assignedFy,
      inferredFy,
      lifecycleStatus: 'active',
      anomalyStatus: 'none',
      evidenceLevel: 'verified',
      tags,
      ...(accounts !== undefined ? { accounts } : {}),
    };

    filings.push(normalized);
  }

  return { filings, errors };
}
