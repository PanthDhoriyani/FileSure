import { z } from 'zod';
import type {
  DateFormatKind,
  FilingForm,
  RawDataset,
  RawFilingRecord,
  ValidationError,
  ValidationResult,
  ValidationWarning,
} from './types';

export const SUPPORTED_MONETARY_UNITS = ['rupees', 'lakhs', 'crores'] as const;

const ROOT_KNOWN_KEYS = new Set(['note', 'company', 'filings']);

const FORM_KNOWN_KEYS: Readonly<Record<FilingForm, ReadonlySet<string>>> = {
  Incorporation: new Set(['id', 'form', 'filed', 'financial_year', 'directors', 'capital_inr']),
  Accounts: new Set([
    'id',
    'form',
    'filed',
    'financial_year',
    'unit',
    'revenue',
    'profit',
    'note',
  ]),
  'Annual return': new Set(['id', 'form', 'filed', 'financial_year', 'shareholders']),
  'Share allotment': new Set(['id', 'form', 'filed', 'financial_year', 'shares', 'raised_inr']),
  'Loan registered': new Set(['id', 'form', 'filed', 'financial_year', 'lender', 'amount_inr']),
  'Loan repaid': new Set(['id', 'form', 'filed', 'financial_year', 'lender', 'amount_inr']),
  'Director left': new Set(['id', 'form', 'filed', 'financial_year', 'name']),
  'Director joined': new Set(['id', 'form', 'filed', 'financial_year', 'name']),
};

const FY_PATTERN = /^(\d{4})-(\d{2})$/;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DMY_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

function isValidFinancialYearString(value: string): boolean {
  const match = FY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const startYear = Number(match[1]);
  const endSuffix = Number(match[2]);
  const expectedSuffix = (startYear + 1) % 100;

  return endSuffix === expectedSuffix;
}

function isRealCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

export interface FilingDateInspection {
  readonly format: DateFormatKind;
  readonly isValidCalendarDate: boolean;
}

export interface ParsedFilingDate extends FilingDateInspection {
  readonly isoDate: string | null;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Parses a filing date string against the observed formats (`YYYY-MM-DD` and `DD/MM/YYYY`),
 * verifies real calendar validity, and returns an ISO string without mutating the source value.
 */
export function parseFilingDate(rawDate: string): ParsedFilingDate {
  const isoMatch = ISO_DATE_PATTERN.exec(rawDate);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    const isValidCalendarDate = isRealCalendarDate(year, month, day);
    return {
      format: 'iso',
      isValidCalendarDate,
      isoDate: isValidCalendarDate ? `${year}-${padTwo(month)}-${padTwo(day)}` : null,
    };
  }

  const dmyMatch = DMY_DATE_PATTERN.exec(rawDate);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    const isValidCalendarDate = isRealCalendarDate(year, month, day);
    return {
      format: 'dmy',
      isValidCalendarDate,
      isoDate: isValidCalendarDate ? `${year}-${padTwo(month)}-${padTwo(day)}` : null,
    };
  }

  return {
    format: 'unrecognized',
    isValidCalendarDate: false,
    isoDate: null,
  };
}

/**
 * Inspects a filing date string against the observed formats (`YYYY-MM-DD` and `DD/MM/YYYY`)
 * and verifies calendar validity without modifying the original value.
 */
export function inspectFilingDateFormat(rawDate: string): FilingDateInspection {
  const parsed = parseFilingDate(rawDate);
  return {
    format: parsed.format,
    isValidCalendarDate: parsed.isValidCalendarDate,
  };
}

const nonEmptyString = z.string().min(1);

const finiteNumber = z.number().finite();

const safeNonNegativeInteger = z
  .number()
  .finite()
  .int()
  .nonnegative()
  .refine((val) => Number.isSafeInteger(val), {
    message: 'Value must be a safe integer',
  });

const financialYearSchema = z
  .string()
  .refine(isValidFinancialYearString, {
    message: 'financial_year must match consecutive YYYY-YY format (e.g. "2016-17")',
  })
  .nullable();

const baseFilingFields = {
  id: nonEmptyString,
  filed: nonEmptyString,
  financial_year: financialYearSchema,
};

const incorporationFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Incorporation'),
    directors: z.array(nonEmptyString).min(1),
    capital_inr: safeNonNegativeInteger,
  })
  .passthrough();

const accountsFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Accounts'),
    unit: z.enum(SUPPORTED_MONETARY_UNITS),
    revenue: finiteNumber,
    profit: finiteNumber,
    note: nonEmptyString.optional(),
  })
  .passthrough();

const annualReturnFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Annual return'),
    shareholders: safeNonNegativeInteger,
  })
  .passthrough();

const shareAllotmentFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Share allotment'),
    shares: safeNonNegativeInteger,
    raised_inr: safeNonNegativeInteger,
  })
  .passthrough();

const loanRegisteredFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Loan registered'),
    lender: nonEmptyString,
    amount_inr: safeNonNegativeInteger,
  })
  .passthrough();

const loanRepaidFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Loan repaid'),
    lender: nonEmptyString,
    amount_inr: safeNonNegativeInteger,
  })
  .passthrough();

const directorLeftFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Director left'),
    name: nonEmptyString,
  })
  .passthrough();

const directorJoinedFilingSchema = z
  .object({
    ...baseFilingFields,
    form: z.literal('Director joined'),
    name: nonEmptyString,
  })
  .passthrough();

export const filingRecordSchema = z.discriminatedUnion('form', [
  incorporationFilingSchema,
  accountsFilingSchema,
  annualReturnFilingSchema,
  shareAllotmentFilingSchema,
  loanRegisteredFilingSchema,
  loanRepaidFilingSchema,
  directorLeftFilingSchema,
  directorJoinedFilingSchema,
]);

export const rootEnvelopeSchema = z
  .object({
    note: z.string().optional(),
    company: nonEmptyString,
    filings: z.array(z.unknown()),
  })
  .passthrough();

function formatIssuePath(prefix: string, path: readonly PropertyKey[]): string {
  if (path.length === 0) {
    return prefix;
  }

  return path.reduce<string>((acc, segment) => {
    if (typeof segment === 'number') {
      return `${acc}[${segment}]`;
    }
    return `${acc}.${String(segment)}`;
  }, prefix);
}

function collectUnexpectedKeys(
  record: Readonly<Record<string, unknown>>,
  knownKeys: ReadonlySet<string>,
  pathPrefix: string,
  warnings: ValidationWarning[],
  recordIndex?: number,
): void {
  for (const key of Object.keys(record)) {
    if (knownKeys.has(key)) {
      continue;
    }

    const warning: ValidationWarning = {
      code: 'UNEXPECTED_FIELD',
      path: `${pathPrefix}.${key}`,
      field: key,
      value: record[key],
      message: `Unexpected field "${key}" preserved from source record at ${pathPrefix}.`,
      ...(recordIndex !== undefined ? { recordIndex } : {}),
    };
    warnings.push(warning);
  }
}

/**
 * Validates parsed JSON against the actual filings.json structure without mutating input
 * or silently stripping unexpected fields.
 *
 * Note: Invalid JSON syntax fails during JSON parsing before this function runs;
 * this validator handles structurally invalid or unexpected data inside valid JSON.
 */
export function validateDataset(input: unknown): ValidationResult {
  const warnings: ValidationWarning[] = [];
  const errors: ValidationError[] = [];

  const rootParsed = rootEnvelopeSchema.safeParse(input);
  if (!rootParsed.success) {
    for (const issue of rootParsed.error.issues) {
      errors.push({
        scope: 'root',
        path: formatIssuePath('root', issue.path),
        message: issue.message,
      });
    }

    return {
      ok: false,
      status: 'invalid_root',
      errors,
      warnings,
    };
  }

  const rootData = rootParsed.data;
  collectUnexpectedKeys(rootData, ROOT_KNOWN_KEYS, 'root', warnings);

  if (rootData.filings.length === 0) {
    const emptyDataset: RawDataset = {
      ...rootData,
      filings: [],
    } as RawDataset;

    return {
      ok: true,
      status: 'empty',
      data: emptyDataset,
      warnings,
    };
  }

  const validFilings: RawFilingRecord[] = [];

  for (let index = 0; index < rootData.filings.length; index += 1) {
    const rawEntry = rootData.filings[index];
    const parsedEntry = filingRecordSchema.safeParse(rawEntry);

    if (!parsedEntry.success) {
      for (const issue of parsedEntry.error.issues) {
        errors.push({
          scope: 'filing',
          recordIndex: index,
          path: formatIssuePath(`filings[${index}]`, issue.path),
          message: issue.message,
        });
      }
      continue;
    }

    const record = parsedEntry.data as RawFilingRecord;
    validFilings.push(record);

    collectUnexpectedKeys(
      record,
      FORM_KNOWN_KEYS[record.form],
      `filings[${index}]`,
      warnings,
      index,
    );

    const dateCheck = inspectFilingDateFormat(record.filed);
    if (dateCheck.format === 'unrecognized') {
      warnings.push({
        code: 'UNRECOGNIZED_DATE_FORMAT',
        recordIndex: index,
        path: `filings[${index}].filed`,
        field: 'filed',
        value: record.filed,
        message: `Filing date "${record.filed}" does not match supported formats (YYYY-MM-DD or DD/MM/YYYY); original value preserved.`,
      });
    } else if (!dateCheck.isValidCalendarDate) {
      warnings.push({
        code: 'INVALID_FILING_DATE',
        recordIndex: index,
        path: `filings[${index}].filed`,
        field: 'filed',
        value: record.filed,
        message: `Filing date "${record.filed}" is not a real calendar date; original value preserved.`,
      });
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      status: 'invalid_filing',
      errors,
      warnings,
    };
  }

  const dataset: RawDataset = {
    ...rootData,
    filings: validFilings,
  } as RawDataset;

  return {
    ok: true,
    status: warnings.length > 0 ? 'valid_with_warnings' : 'valid',
    data: dataset,
    warnings,
  };
}
