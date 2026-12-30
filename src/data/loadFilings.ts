import rawFilingsJson from '../../filings.json';

/**
 * Exposes the fixed supplied filings.json as `unknown` so the domain pipeline
 * validates it strictly at runtime before use.
 */
export function loadSuppliedFilings(): unknown {
  return rawFilingsJson as unknown;
}
