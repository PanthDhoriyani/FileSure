import filingsJson from '../../../filings.json';
import { detectAnomalies } from '../anomalies';
import { normalizeFilings } from '../normalize';
import { reconcileFilings } from '../reconcile';
import { validateDataset } from '../validate';
import type { RawDataset } from '../types';

function runThroughAnomalies(raw: unknown) {
  const validated = validateDataset(raw);
  if (!validated.ok) {
    throw new Error(`Unexpected validation failure: ${JSON.stringify(validated.errors)}`);
  }
  const normalized = normalizeFilings(validated.data);
  const reconciled = reconcileFilings(normalized.filings);
  return detectAnomalies(reconciled, validated.warnings);
}

describe('detectAnomalies on filings.json', () => {
  it('flags S1239 as active + potential_anomaly while keeping official lakhs values intact', () => {
    const result = runThroughAnomalies(filingsJson);

    const s1239 = result.filings.find((f) => f.raw.id === 'S1239');
    expect(s1239?.lifecycleStatus).toBe('active');
    expect(s1239?.anomalyStatus).toBe('potential_anomaly');
    expect(s1239?.evidenceLevel).toBe('potential_anomaly');
    expect(s1239?.accounts?.rawUnit).toBe('lakhs');
    expect(s1239?.accounts?.revenueInr).toBe(891_000);
    expect(s1239?.accounts?.reportedProfitInr).toBe(77_000);

    const scaleFinding = result.findings.find((f) => f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK');
    expect(scaleFinding).toBeDefined();
    expect(scaleFinding?.evidenceLevel).toBe('potential_anomaly');
    expect(scaleFinding?.unverifiedHypothesis).toMatchObject({
      recordId: 'S1239',
      officialUnit: 'lakhs',
      assumedUnit: 'crores',
      revenueInr: 89_100_000,
      reportedProfitInr: 7_700_000,
    });
    expect(scaleFinding?.unverifiedHypothesis?.disclaimer.toLowerCase()).toContain('unverified');
  });

  it('detects S1102/S1190 as PAIRED_FILING_DATE_CONFLICT using filing dates only', () => {
    const result = runThroughAnomalies(filingsJson);

    expect(result.hasLoanFilingDateConflict).toBe(true);
    const conflict = result.findings.find((f) => f.ruleId === 'PAIRED_FILING_DATE_CONFLICT');
    expect(conflict).toBeDefined();
    expect(conflict?.evidenceLevel).toBe('missing_conflicting');
    expect(conflict?.subKind).toBe('conflicting');
    expect(conflict?.sourceRefs[0]?.recordIds).toEqual(['S1190', 'S1102']);
    expect(conflict?.sourceRefs[0]?.details?.filingDateGapDays).toBe(204);
    expect(conflict?.howHandled.toLowerCase()).toContain('never states the loan was repaid before registration');
    expect(conflict?.howHandled.toLowerCase()).toContain('never infers that outstanding debt is zero');

    const s1102 = result.filings.find((f) => f.raw.id === 'S1102');
    const s1190 = result.filings.find((f) => f.raw.id === 'S1190');
    expect(s1102?.anomalyStatus).toBe('conflicting');
    expect(s1190?.anomalyStatus).toBe('conflicting');
  });

  it('reports FY 2020-21 as missing accounts and separates filings dated during FY 2020-21', () => {
    const result = runThroughAnomalies(filingsJson);

    expect(result.missingFySummaries).toHaveLength(1);
    expect(result.missingFySummaries[0]?.fy).toBe('2020-21');
    const datedIds = result.missingFySummaries[0]?.filingsDatedInThisFy.map((f) => f.raw.id);
    expect(datedIds).toEqual(['S1129', 'S1130', 'S1131']);

    const missingFinding = result.findings.find((f) => f.ruleId === 'MISSING_FY_ACCOUNTS');
    expect(missingFinding?.evidenceLevel).toBe('missing_conflicting');
    expect(missingFinding?.subKind).toBe('missing');
    expect(missingFinding?.affectedFys).toEqual(['2020-21']);
  });

  it('uses "First reported financial year" terminology for FY 2016-17 without inferring partial year', () => {
    const result = runThroughAnomalies(filingsJson);

    expect(result.firstReportedFy).toBe('2016-17');
    const firstFinding = result.findings.find((f) => f.ruleId === 'FIRST_REPORTED_FY_SCOPE');
    expect(firstFinding?.evidenceLevel).toBe('verified');
    expect(firstFinding?.title).toContain('First reported financial year');
    expect(firstFinding?.whatFilingSays).not.toMatch(/264/);
    expect(firstFinding?.howHandled.toLowerCase()).not.toContain('confirmed partial');

    const s1014 = result.filings.find((f) => f.raw.id === 'S1014');
    expect(s1014?.tags).toContain('first_reported_fy');
  });

  it('detects S1129 filing lag using actual filing dates vs FY end (not ID order)', () => {
    const result = runThroughAnomalies(filingsJson);

    const lagFinding = result.findings.find((f) => f.ruleId === 'FILING_LAG_OUTLIER');
    expect(lagFinding).toBeDefined();
    expect(lagFinding?.evidenceLevel).toBe('potential_anomaly');
    expect(lagFinding?.sourceRefs[0]?.recordIds).toEqual(['S1129']);
    expect(lagFinding?.sourceRefs[0]?.details?.lagDays).toBe(287);
    expect(lagFinding?.sourceRefs[0]?.details?.medianLagDays).toBe(213);

    const s1129 = result.filings.find((f) => f.raw.id === 'S1129');
    expect(s1129?.lifecycleStatus).toBe('active');
    expect(s1129?.anomalyStatus).toBe('potential_anomaly');
    expect(s1129?.tags).toContain('filing_timing');
  });

  it('reports non-adjacent shareholder changes and missing annual returns without attributing cause', () => {
    const result = runThroughAnomalies(filingsJson);

    const missingAr = result.findings.find((f) => f.ruleId === 'MISSING_ANNUAL_RETURNS');
    expect(missingAr?.evidenceLevel).toBe('missing_conflicting');
    expect(missingAr?.subKind).toBe('missing');
    expect(missingAr?.affectedFys).toEqual([
      '2018-19',
      '2019-20',
      '2020-21',
      '2021-22',
      '2023-24',
      '2024-25',
    ]);

    const shChange = result.findings.find((f) => f.ruleId === 'NON_ADJACENT_SHAREHOLDER_CHANGE');
    expect(shChange?.evidenceLevel).toBe('potential_anomaly');
    expect(shChange?.whatFilingSays).toContain('2 shareholders');
    expect(shChange?.whatFilingSays).toContain('5 shareholders');
    expect(shChange?.howHandled.toLowerCase()).toContain('no link is assumed');
  });

  it('populates 4-part explanations and valid source references on every finding', () => {
    const result = runThroughAnomalies(filingsJson);

    const expectedRules = [
      'MIXED_UNITS',
      'FIRST_REPORTED_FY_SCOPE',
      'INFERRED_FINANCIAL_YEAR',
      'SCALE_OUTLIER_UNIT_CHECK',
      'FILING_LAG_OUTLIER',
      'NON_ADJACENT_SHAREHOLDER_CHANGE',
      'MISSING_FY_ACCOUNTS',
      'MISSING_ANNUAL_RETURNS',
      'PAIRED_FILING_DATE_CONFLICT',
      'MISSING_CRITICAL_DISCLOSURES',
      'EXACT_DUPLICATE',
      'REVISION_SELECTION',
      'DATE_FORMAT_NORMALIZE',
    ];

    for (const ruleId of expectedRules) {
      expect(result.findings.some((f) => f.ruleId === ruleId)).toBe(true);
    }

    for (const finding of result.findings) {
      expect(finding.whatFilingSays.length).toBeGreaterThan(0);
      expect(finding.whyItMatters.length).toBeGreaterThan(0);
      expect(finding.howHandled.length).toBeGreaterThan(0);
      expect(['verified', 'potential_anomaly', 'missing_conflicting']).toContain(
        finding.evidenceLevel,
      );
      expect(finding.sourceRefs.length).toBeGreaterThan(0);
    }
  });
});

describe('detectAnomalies rule generality (zero hardcoded IDs)', () => {
  it('detects anomalies, conflicts, lag, unexpected fields, and ambiguous FY on renamed synthetic data', () => {
    const synthetic: RawDataset = {
      company: 'Kaveri Plastics Limited',
      custom_meta: 'extra',
      filings: [
        { id: 'Q001', form: 'Accounts', filed: '2020-10-20', financial_year: '2019-20', unit: 'lakhs', revenue: 500, profit: 50 },
        { id: 'Q002', form: 'Accounts', filed: '2021-10-20', financial_year: '2020-21', unit: 'lakhs', revenue: 600, profit: 60 },
        { id: 'Q999', form: 'Accounts', filed: '2022-10-20', financial_year: '2021-22', unit: 'lakhs', revenue: 7.2, profit: 0.7 },
        { id: 'Q003', form: 'Accounts', filed: '2024-01-15', financial_year: '2022-23', unit: 'lakhs', revenue: 800, profit: 80 },
        { id: 'Q004', form: 'Accounts', filed: '2025-10-20', financial_year: '2024-25', unit: 'lakhs', revenue: 100, profit: 10 },
        { id: 'Q005', form: 'Accounts', filed: '2025-11-20', financial_year: '2024-25', unit: 'lakhs', revenue: 110, profit: 11 },
        { id: 'Q010', form: 'Loan registered', filed: '2022-05-01', financial_year: null, lender: 'Alpha Bank', amount_inr: 5_000_000 },
        { id: 'Q009', form: 'Loan repaid', filed: '2022-01-01', financial_year: null, lender: 'Alpha Bank', amount_inr: 5_000_000 },
      ],
    };

    const result = runThroughAnomalies(synthetic);

    expect(result.findings.some((f) => f.ruleId === 'UNEXPECTED_FIELD_WARNING')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'AMBIGUOUS_DUPLICATE_FY')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'MISSING_FY_ACCOUNTS' && f.affectedFys.includes('2023-24'))).toBe(true);

    const scale = result.findings.find((f) => f.ruleId === 'SCALE_OUTLIER_UNIT_CHECK');
    expect(scale?.unverifiedHypothesis?.recordId).toBe('Q999');
    expect(scale?.unverifiedHypothesis?.assumedUnit).toBe('crores');

    const lag = result.findings.find((f) => f.ruleId === 'FILING_LAG_OUTLIER');
    expect(lag?.sourceRefs[0]?.recordIds).toEqual(['Q003']);

    const loanConflict = result.findings.find((f) => f.ruleId === 'PAIRED_FILING_DATE_CONFLICT');
    expect(loanConflict?.sourceRefs[0]?.recordIds).toEqual(['Q009', 'Q010']);
    expect(loanConflict?.sourceRefs[0]?.details?.filingDateGapDays).toBe(120);
  });
});
