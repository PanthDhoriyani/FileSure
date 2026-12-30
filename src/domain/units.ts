import type { MonetaryUnit, UnitConversionResult } from './types';

export const UNIT_MULTIPLIERS: Readonly<Record<MonetaryUnit, number>> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
};

const UNIT_EXPONENTS: Readonly<Record<MonetaryUnit, number>> = {
  rupees: 0,
  lakhs: 5,
  crores: 7,
};

const MAX_SAFE_INR = BigInt(Number.MAX_SAFE_INTEGER);
const DECIMAL_NOTATION_PATTERN = /^(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/;

function isSupportedUnit(unit: string): unit is MonetaryUnit {
  return unit === 'rupees' || unit === 'lakhs' || unit === 'crores';
}

/**
 * Converts a monetary amount paired with a supported Indian unit into a safe integer INR value.
 *
 * Important limitation: JSON numbers are parsed into IEEE 754 JavaScript numbers before
 * reaching this function, so this helper does not provide unlimited decimal precision.
 * It scales the parsed decimal representation without rounding or truncating fractional rupees,
 * and verifies that the converted integer fits within Number.isSafeInteger bounds.
 */
export function convertToInr(value: number, unit: MonetaryUnit): UnitConversionResult {
  const unitLabel = String(unit);

  if (!isSupportedUnit(unitLabel)) {
    return {
      ok: false,
      error: {
        code: 'UNSUPPORTED_UNIT',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Unsupported monetary unit "${unitLabel}". Expected "rupees", "lakhs", or "crores".`,
      },
    };
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return {
      ok: false,
      error: {
        code: 'NON_FINITE_VALUE',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Monetary value must be a finite number; received "${String(value)}".`,
      },
    };
  }

  if (value === 0) {
    return {
      ok: true,
      data: {
        originalValue: value,
        originalUnit: unitLabel,
        valueInr: 0,
      },
    };
  }

  const isNegative = value < 0;
  const absText = String(Math.abs(value));
  const match = DECIMAL_NOTATION_PATTERN.exec(absText);

  if (!match) {
    return {
      ok: false,
      error: {
        code: 'NON_FINITE_VALUE',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Unable to parse decimal representation "${absText}" for monetary conversion.`,
      },
    };
  }

  const intPart = match[1] ?? '0';
  const fracPart = match[2] ?? '';
  const explicitExponent = match[3] !== undefined ? Number(match[3]) : 0;

  if (!Number.isSafeInteger(explicitExponent)) {
    return {
      ok: false,
      error: {
        code: 'UNSAFE_INTEGER',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Exponent in monetary value "${String(value)}" exceeds safe integer range.`,
      },
    };
  }

  const digits = `${intPart}${fracPart}`;
  const shift = UNIT_EXPONENTS[unitLabel] + explicitExponent - fracPart.length;

  let integerDigits: string;

  if (shift >= 0) {
    // Reject astronomically huge exponents before allocating a massive string.
    const trimmedLeading = digits.replace(/^0+/, '');
    if (trimmedLeading.length === 0) {
      return {
        ok: true,
        data: {
          originalValue: value,
          originalUnit: unitLabel,
          valueInr: 0,
        },
      };
    }

    if (trimmedLeading.length + shift > String(Number.MAX_SAFE_INTEGER).length) {
      return {
        ok: false,
        error: {
          code: 'UNSAFE_INTEGER',
          originalValue: value,
          originalUnit: unitLabel,
          message: `Converted INR value for ${String(value)} ${unitLabel} exceeds safe integer range.`,
        },
      };
    }

    integerDigits = `${trimmedLeading}${'0'.repeat(shift)}`;
  } else {
    const decimalDigitsRight = -shift;
    const trimmedLeading = digits.replace(/^0+/, '');

    if (trimmedLeading.length === 0) {
      return {
        ok: true,
        data: {
          originalValue: value,
          originalUnit: unitLabel,
          valueInr: 0,
        },
      };
    }

    if (decimalDigitsRight >= trimmedLeading.length) {
      return {
        ok: false,
        error: {
          code: 'FRACTIONAL_RUPEE',
          originalValue: value,
          originalUnit: unitLabel,
          message: `${String(value)} ${unitLabel} converts to a fractional rupee amount; rounding is not allowed.`,
        },
      };
    }

    const splitIndex = trimmedLeading.length - decimalDigitsRight;
    const wholePart = trimmedLeading.slice(0, splitIndex);
    const fractionalPart = trimmedLeading.slice(splitIndex);

    if (/[^0]/.test(fractionalPart)) {
      return {
        ok: false,
        error: {
          code: 'FRACTIONAL_RUPEE',
          originalValue: value,
          originalUnit: unitLabel,
          message: `${String(value)} ${unitLabel} converts to a fractional rupee amount; rounding is not allowed.`,
        },
      };
    }

    integerDigits = wholePart;
  }

  const magnitudeBigInt = BigInt(integerDigits);
  if (magnitudeBigInt > MAX_SAFE_INR) {
    return {
      ok: false,
      error: {
        code: 'UNSAFE_INTEGER',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Converted INR value for ${String(value)} ${unitLabel} exceeds Number.MAX_SAFE_INTEGER.`,
      },
    };
  }

  const magnitude = Number(magnitudeBigInt);
  const signedInr = isNegative ? -magnitude : magnitude;

  if (!Number.isSafeInteger(signedInr)) {
    return {
      ok: false,
      error: {
        code: 'UNSAFE_INTEGER',
        originalValue: value,
        originalUnit: unitLabel,
        message: `Converted INR value for ${String(value)} ${unitLabel} is not a safe integer.`,
      },
    };
  }

  return {
    ok: true,
    data: {
      originalValue: value,
      originalUnit: unitLabel,
      valueInr: signedInr,
    },
  };
}
