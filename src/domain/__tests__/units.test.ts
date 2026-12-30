import { convertToInr, UNIT_MULTIPLIERS } from '../units';
import type { MonetaryUnit } from '../types';

describe('convertToInr', () => {
  it('exposes standard Indian unit multipliers', () => {
    expect(UNIT_MULTIPLIERS).toEqual({
      rupees: 1,
      lakhs: 100_000,
      crores: 10_000_000,
    });
  });

  it('converts positive rupees, lakhs, and crores into exact safe integer INR', () => {
    expect(convertToInr(1_840_000, 'rupees')).toEqual({
      ok: true,
      data: {
        originalValue: 1_840_000,
        originalUnit: 'rupees',
        valueInr: 1_840_000,
      },
    });

    expect(convertToInr(96.4, 'lakhs')).toEqual({
      ok: true,
      data: {
        originalValue: 96.4,
        originalUnit: 'lakhs',
        valueInr: 9_640_000,
      },
    });

    expect(convertToInr(6.38, 'crores')).toEqual({
      ok: true,
      data: {
        originalValue: 6.38,
        originalUnit: 'crores',
        valueInr: 63_800_000,
      },
    });

    expect(convertToInr(1.14, 'crores')).toEqual({
      ok: true,
      data: {
        originalValue: 1.14,
        originalUnit: 'crores',
        valueInr: 11_400_000,
      },
    });

    expect(convertToInr(1e-7, 'crores')).toEqual({
      ok: true,
      data: {
        originalValue: 1e-7,
        originalUnit: 'crores',
        valueInr: 1,
      },
    });
  });

  it('converts negative and zero values while preserving original inputs', () => {
    expect(convertToInr(-310_000, 'rupees')).toEqual({
      ok: true,
      data: {
        originalValue: -310_000,
        originalUnit: 'rupees',
        valueInr: -310_000,
      },
    });

    expect(convertToInr(-22.6, 'lakhs')).toEqual({
      ok: true,
      data: {
        originalValue: -22.6,
        originalUnit: 'lakhs',
        valueInr: -2_260_000,
      },
    });

    expect(convertToInr(-0.54, 'crores')).toEqual({
      ok: true,
      data: {
        originalValue: -0.54,
        originalUnit: 'crores',
        valueInr: -5_400_000,
      },
    });

    expect(convertToInr(0, 'crores')).toEqual({
      ok: true,
      data: {
        originalValue: 0,
        originalUnit: 'crores',
        valueInr: 0,
      },
    });
  });

  it('rejects fractional-rupee results without rounding or truncating', () => {
    const rupeeFraction = convertToInr(100.5, 'rupees');
    expect(rupeeFraction.ok).toBe(false);
    if (!rupeeFraction.ok) {
      expect(rupeeFraction.error.code).toBe('FRACTIONAL_RUPEE');
      expect(rupeeFraction.error.originalValue).toBe(100.5);
      expect(rupeeFraction.error.originalUnit).toBe('rupees');
    }

    const lakhFraction = convertToInr(0.000001, 'lakhs');
    expect(lakhFraction.ok).toBe(false);
    if (!lakhFraction.ok) {
      expect(lakhFraction.error.code).toBe('FRACTIONAL_RUPEE');
    }

    const croreFraction = convertToInr(1.23456789, 'crores');
    expect(croreFraction.ok).toBe(false);
    if (!croreFraction.ok) {
      expect(croreFraction.error.code).toBe('FRACTIONAL_RUPEE');
    }
  });

  it('rejects unsafe integers and overflow values', () => {
    const safeBoundary = convertToInr(Number.MAX_SAFE_INTEGER, 'rupees');
    expect(safeBoundary.ok).toBe(true);

    const unsafeRupees = convertToInr(Number.MAX_SAFE_INTEGER + 1, 'rupees');
    expect(unsafeRupees.ok).toBe(false);
    if (!unsafeRupees.ok) {
      expect(unsafeRupees.error.code).toBe('UNSAFE_INTEGER');
    }

    const overflowCrores = convertToInr(1_000_000_000, 'crores');
    expect(overflowCrores.ok).toBe(false);
    if (!overflowCrores.ok) {
      expect(overflowCrores.error.code).toBe('UNSAFE_INTEGER');
    }

    const hugeExponent = convertToInr(1e30, 'crores');
    expect(hugeExponent.ok).toBe(false);
    if (!hugeExponent.ok) {
      expect(hugeExponent.error.code).toBe('UNSAFE_INTEGER');
    }
  });

  it('rejects non-finite numbers and unsupported units', () => {
    expect(convertToInr(Number.NaN, 'lakhs')).toMatchObject({
      ok: false,
      error: { code: 'NON_FINITE_VALUE' },
    });
    expect(convertToInr(Number.POSITIVE_INFINITY, 'crores')).toMatchObject({
      ok: false,
      error: { code: 'NON_FINITE_VALUE' },
    });
    expect(convertToInr(Number.NEGATIVE_INFINITY, 'rupees')).toMatchObject({
      ok: false,
      error: { code: 'NON_FINITE_VALUE' },
    });
    expect(convertToInr(10, 'millions' as MonetaryUnit)).toMatchObject({
      ok: false,
      error: { code: 'UNSUPPORTED_UNIT', originalUnit: 'millions' },
    });
  });

  it('preserves original values cleanly for small decimals matching dataset patterns', () => {
    const result = convertToInr(8.91, 'lakhs');
    expect(result).toEqual({
      ok: true,
      data: {
        originalValue: 8.91,
        originalUnit: 'lakhs',
        valueInr: 891_000,
      },
    });
    if (result.ok) {
      expect(Number.isSafeInteger(result.data.valueInr)).toBe(true);
    }
  });
});
