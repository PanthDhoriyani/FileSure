import filingsJson from '../../../filings.json';
import { inspectFilingDateFormat, validateDataset } from '../validate';
import type { MonetaryUnit } from '../types';

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

describe('validateDataset', () => {
  it('validates the supplied filings.json with zero errors and zero warnings', () => {
    const result = validateDataset(filingsJson);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('valid');
    expect(result.warnings).toHaveLength(0);
    expect(result.data.company).toBe(filingsJson.company);
    expect(result.data.filings).toHaveLength(19);
  });

  it('does not mutate the original input dataset', () => {
    const cloned = structuredClone(filingsJson);
    const snapshotBefore = JSON.stringify(cloned);
    deepFreeze(cloned);

    const result = validateDataset(cloned);

    expect(result.ok).toBe(true);
    expect(JSON.stringify(cloned)).toBe(snapshotBefore);
  });

  it('handles an empty filings array as status "empty"', () => {
    const result = validateDataset({
      company: 'Example Private Limited',
      filings: [],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('empty');
    expect(result.data.filings).toHaveLength(0);
    expect(result.warnings).toHaveLength(0);
  });

  it('rejects invalid root structures', () => {
    expect(validateDataset(null)).toMatchObject({ ok: false, status: 'invalid_root' });
    expect(validateDataset('not-an-object')).toMatchObject({ ok: false, status: 'invalid_root' });
    expect(validateDataset({ filings: [] })).toMatchObject({ ok: false, status: 'invalid_root' });
    expect(validateDataset({ company: '', filings: [] })).toMatchObject({
      ok: false,
      status: 'invalid_root',
    });
    expect(validateDataset({ company: 'Example Co', filings: 'invalid' })).toMatchObject({
      ok: false,
      status: 'invalid_root',
    });
    expect(validateDataset({ company: 'Example Co', note: 42, filings: [] })).toMatchObject({
      ok: false,
      status: 'invalid_root',
    });
  });

  it('rejects invalid filing structures and reports record index and path', () => {
    const result = validateDataset({
      company: 'Synthetic Co',
      filings: [
        {
          id: 'X001',
          form: 'UnknownForm',
          filed: '2024-05-01',
          financial_year: '2023-24',
        },
        {
          id: 'X002',
          form: 'Accounts',
          filed: '2024-05-02',
          financial_year: '2023-25',
          unit: 'lakhs',
          revenue: '100',
          profit: 10,
        },
      ],
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }

    expect(result.status).toBe('invalid_filing');
    expect(result.errors.some((e) => e.recordIndex === 0 && e.scope === 'filing')).toBe(true);
    expect(result.errors.some((e) => e.recordIndex === 1 && e.scope === 'filing')).toBe(true);
  });

  it('rejects unsupported monetary units', () => {
    const result = validateDataset({
      company: 'Synthetic Co',
      filings: [
        {
          id: 'X010',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'millions' as MonetaryUnit,
          revenue: 5.5,
          profit: 1.2,
        },
      ],
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }

    expect(result.status).toBe('invalid_filing');
    expect(result.errors[0]?.recordIndex).toBe(0);
    expect(result.errors[0]?.path).toContain('unit');
  });

  it('preserves unexpected root and filing fields and emits structured warnings', () => {
    const result = validateDataset({
      company: 'Synthetic Co',
      source_batch: 'batch-2026',
      filings: [
        {
          id: 'X020',
          form: 'Annual return',
          filed: '2024-11-10',
          financial_year: '2023-24',
          shareholders: 4,
          extra_flag: true,
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('valid_with_warnings');
    expect(result.data.source_batch).toBe('batch-2026');
    expect(result.data.filings[0]?.extra_flag).toBe(true);

    expect(result.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'UNEXPECTED_FIELD',
          path: 'root.source_batch',
          field: 'source_batch',
          value: 'batch-2026',
        }),
        expect.objectContaining({
          code: 'UNEXPECTED_FIELD',
          recordIndex: 0,
          path: 'filings[0].extra_flag',
          field: 'extra_flag',
          value: true,
        }),
      ]),
    );
  });

  it('recognizes ISO and DD/MM/YYYY filing date formats and validates calendar dates', () => {
    expect(inspectFilingDateFormat('2019-10-29')).toEqual({
      format: 'iso',
      isValidCalendarDate: true,
    });
    expect(inspectFilingDateFormat('29/10/2019')).toEqual({
      format: 'dmy',
      isValidCalendarDate: true,
    });
    expect(inspectFilingDateFormat('2020-02-29')).toEqual({
      format: 'iso',
      isValidCalendarDate: true,
    });
    expect(inspectFilingDateFormat('2021-02-29')).toEqual({
      format: 'iso',
      isValidCalendarDate: false,
    });
    expect(inspectFilingDateFormat('31/11/2021')).toEqual({
      format: 'dmy',
      isValidCalendarDate: false,
    });
    expect(inspectFilingDateFormat('Oct 29, 2019')).toEqual({
      format: 'unrecognized',
      isValidCalendarDate: false,
    });
  });

  it('preserves impossible calendar dates and unrecognized formats while emitting warnings', () => {
    const result = validateDataset({
      company: 'Synthetic Co',
      filings: [
        {
          id: 'X030',
          form: 'Director joined',
          filed: '2020-02-30',
          financial_year: null,
          name: 'Sample Person',
        },
        {
          id: 'X031',
          form: 'Director left',
          filed: '2021/05/01',
          financial_year: null,
          name: 'Sample Person',
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.status).toBe('valid_with_warnings');
    expect(result.data.filings[0]?.filed).toBe('2020-02-30');
    expect(result.data.filings[1]?.filed).toBe('2021/05/01');

    expect(result.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'INVALID_FILING_DATE',
          recordIndex: 0,
          path: 'filings[0].filed',
          value: '2020-02-30',
        }),
        expect.objectContaining({
          code: 'UNRECOGNIZED_DATE_FORMAT',
          recordIndex: 1,
          path: 'filings[1].filed',
          value: '2021/05/01',
        }),
      ]),
    );
  });

  it('preserves null financial_year values verbatim', () => {
    const result = validateDataset({
      company: 'Synthetic Co',
      filings: [
        {
          id: 'X040',
          form: 'Share allotment',
          filed: '2022-03-10',
          financial_year: null,
          shares: 1000,
          raised_inr: 500000,
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.data.filings[0]?.financial_year).toBeNull();
  });
});
