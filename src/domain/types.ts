export type EvidenceLevel = 'verified' | 'potential_anomaly' | 'missing_conflicting';

export type MissingConflictKind = 'missing' | 'conflicting';

export type LifecycleStatus = 'active' | 'duplicate' | 'superseded';

export type AnomalyStatus = 'none' | 'potential_anomaly' | 'conflicting';

export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';

export type DisplayUnit = 'crores' | 'lakhs';

export type DateFormatKind = 'iso' | 'dmy' | 'unrecognized';

export type FilingForm =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registered'
  | 'Loan repaid'
  | 'Director left'
  | 'Director joined';

interface BaseRawFiling {
  readonly id: string;
  readonly filed: string;
  readonly financial_year: string | null;
  readonly [extraKey: string]: unknown;
}

export interface RawIncorporationFiling extends BaseRawFiling {
  readonly form: 'Incorporation';
  readonly directors: readonly string[];
  readonly capital_inr: number;
}

export interface RawAccountsFiling extends BaseRawFiling {
  readonly form: 'Accounts';
  readonly unit: MonetaryUnit;
  readonly revenue: number;
  readonly profit: number;
  readonly note?: string;
}

export interface RawAnnualReturnFiling extends BaseRawFiling {
  readonly form: 'Annual return';
  readonly shareholders: number;
}

export interface RawShareAllotmentFiling extends BaseRawFiling {
  readonly form: 'Share allotment';
  readonly shares: number;
  readonly raised_inr: number;
}

export interface RawLoanFiling extends BaseRawFiling {
  readonly form: 'Loan registered' | 'Loan repaid';
  readonly lender: string;
  readonly amount_inr: number;
}

export interface RawDirectorChangeFiling extends BaseRawFiling {
  readonly form: 'Director left' | 'Director joined';
  readonly name: string;
}

export type RawFilingRecord =
  | RawIncorporationFiling
  | RawAccountsFiling
  | RawAnnualReturnFiling
  | RawShareAllotmentFiling
  | RawLoanFiling
  | RawDirectorChangeFiling;

export interface RawDataset {
  readonly note?: string;
  readonly company: string;
  readonly filings: readonly RawFilingRecord[];
  readonly [extraKey: string]: unknown;
}

export type ValidationWarningCode =
  | 'UNEXPECTED_FIELD'
  | 'INVALID_FILING_DATE'
  | 'UNRECOGNIZED_DATE_FORMAT';

export interface ValidationWarning {
  readonly code: ValidationWarningCode;
  readonly path: string;
  readonly field: string;
  readonly recordIndex?: number;
  readonly value?: unknown;
  readonly message: string;
}

export interface ValidationError {
  readonly scope: 'root' | 'filing';
  readonly path: string;
  readonly recordIndex?: number;
  readonly message: string;
}

export type ValidationStatus =
  | 'valid'
  | 'valid_with_warnings'
  | 'empty'
  | 'invalid_root'
  | 'invalid_filing';

export interface ValidatedSuccessResult {
  readonly ok: true;
  readonly status: 'valid' | 'valid_with_warnings' | 'empty';
  readonly data: RawDataset;
  readonly warnings: readonly ValidationWarning[];
}

export interface ValidatedFailureResult {
  readonly ok: false;
  readonly status: 'invalid_root' | 'invalid_filing';
  readonly errors: readonly ValidationError[];
  readonly warnings: readonly ValidationWarning[];
}

export type ValidationResult = ValidatedSuccessResult | ValidatedFailureResult;

export type MonetaryConversionErrorCode =
  | 'NON_FINITE_VALUE'
  | 'UNSUPPORTED_UNIT'
  | 'FRACTIONAL_RUPEE'
  | 'UNSAFE_INTEGER';

export interface ConvertedInrAmount {
  readonly originalValue: number;
  readonly originalUnit: MonetaryUnit;
  readonly valueInr: number;
}

export interface UnitConversionError {
  readonly code: MonetaryConversionErrorCode;
  readonly originalValue: number;
  readonly originalUnit: string;
  readonly message: string;
}

export type UnitConversionResult =
  | { readonly ok: true; readonly data: ConvertedInrAmount }
  | { readonly ok: false; readonly error: UnitConversionError };

export type ContextTag =
  | 'deduplicated'
  | 'revised'
  | 'superseded'
  | 'first_reported_fy'
  | 'inferred_fy'
  | 'filing_timing'
  | 'unexpected_fields'
  | 'fictional_dataset';

export interface ProvenanceRef {
  readonly recordIds: readonly string[];
  readonly rawIndices: readonly number[];
  readonly fields: readonly string[];
  readonly details?: Readonly<Record<string, string | number>>;
}

export interface NormalizedAccountsValues {
  readonly rawRevenue: number;
  readonly rawReportedProfit: number;
  readonly rawUnit: MonetaryUnit;
  readonly revenueInr: number;
  readonly reportedProfitInr: number;
  readonly reportedProfitMarginPct: number | null;
}

export interface NormalizedFiling {
  readonly rawIndex: number;
  readonly raw: RawFilingRecord;
  readonly filedIso: string | null;
  readonly filedFormat: DateFormatKind;
  readonly hasValidFilingDate: boolean;
  readonly assignedFy: string | null;
  readonly inferredFy: string | null;
  readonly lifecycleStatus: LifecycleStatus;
  readonly anomalyStatus: AnomalyStatus;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly duplicateOfRawIndex?: number;
  readonly supersededByRawIndex?: number;
  readonly accounts?: NormalizedAccountsValues;
  readonly tags: readonly ContextTag[];
}

export interface NormalizationError {
  readonly recordIndex: number;
  readonly recordId: string;
  readonly field: 'revenue' | 'profit';
  readonly message: string;
}

export interface NormalizationResult {
  readonly filings: readonly NormalizedFiling[];
  readonly errors: readonly NormalizationError[];
}

export interface DuplicateGroup {
  readonly fingerprint: string;
  readonly activeRawIndex: number;
  readonly duplicateRawIndices: readonly number[];
  readonly recordIds: readonly string[];
}

export interface RevisionComparison {
  readonly fy: string;
  readonly activeRawIndex: number;
  readonly activeId: string;
  readonly supersededRawIndex: number;
  readonly supersededId: string;
  readonly revenueDeltaInr: number;
  readonly reportedProfitDeltaInr: number;
  readonly marginDeltaPp: number | null;
  readonly filingDateGapDays: number | null;
  readonly provenance: ProvenanceRef;
}

export interface ReconciliationResult {
  readonly filings: readonly NormalizedFiling[];
  readonly duplicateGroups: readonly DuplicateGroup[];
  readonly revisions: readonly RevisionComparison[];
  readonly ambiguousFys: readonly string[];
}

export type FindingRuleId =
  | 'DATE_FORMAT_NORMALIZE'
  | 'EXACT_DUPLICATE'
  | 'MIXED_UNITS'
  | 'REVISION_SELECTION'
  | 'FIRST_REPORTED_FY_SCOPE'
  | 'INFERRED_FINANCIAL_YEAR'
  | 'UNEXPECTED_FIELD_WARNING'
  | 'SCALE_OUTLIER_UNIT_CHECK'
  | 'FILING_LAG_OUTLIER'
  | 'NON_ADJACENT_SHAREHOLDER_CHANGE'
  | 'MISSING_FY_ACCOUNTS'
  | 'MISSING_ANNUAL_RETURNS'
  | 'PAIRED_FILING_DATE_CONFLICT'
  | 'AMBIGUOUS_DUPLICATE_FY'
  | 'MISSING_CRITICAL_DISCLOSURES';

export interface UnverifiedHypothesis {
  readonly recordId: string;
  readonly rawIndex: number;
  readonly fy: string;
  readonly officialUnit: MonetaryUnit;
  readonly assumedUnit: MonetaryUnit;
  readonly revenueInr: number;
  readonly reportedProfitInr: number;
  readonly disclaimer: string;
}

export interface Finding {
  readonly id: string;
  readonly ruleId: FindingRuleId;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly title: string;
  readonly whatFilingSays: string;
  readonly whyItMatters: string;
  readonly howHandled: string;
  readonly sourceRefs: readonly ProvenanceRef[];
  readonly affectedFys: readonly string[];
  readonly requiresVerification: boolean;
  readonly unverifiedHypothesis?: UnverifiedHypothesis;
}

export interface MissingFySummary {
  readonly fy: string;
  readonly filingsDatedInThisFy: readonly NormalizedFiling[];
}

export interface AnomalyDetectionOptions {
  readonly scaleOutlierRatioThreshold?: number;
  readonly filingLagMarginDays?: number;
}

export interface AnomalyDetectionResult {
  readonly filings: readonly NormalizedFiling[];
  readonly findings: readonly Finding[];
  readonly missingFySummaries: readonly MissingFySummary[];
  readonly unverifiedHypotheses: readonly UnverifiedHypothesis[];
  readonly firstReportedFy: string | null;
  readonly hasLoanFilingDateConflict: boolean;
}

export type CalculationEligibilityStatus = 'eligible' | 'excluded';

export interface CalculationEligibility {
  readonly status: CalculationEligibilityStatus;
  readonly reason: string;
  readonly triggeringRuleIds: readonly FindingRuleId[];
}

export interface MetricProvenance {
  readonly recordIds: readonly string[];
  readonly rawIndices: readonly number[];
  readonly fields: readonly string[];
  readonly formula: string;
  readonly inputs: Readonly<Record<string, string | number>>;
  readonly fyEndpoints?: readonly [string, string];
  readonly eligibilityNote: string;
}

export interface MetricValue<T> {
  readonly value: T | null;
  readonly label: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly caveat?: string;
  readonly notMeaningfulReason?: string;
  readonly provenance: MetricProvenance;
}

export interface ExcludedFySummary {
  readonly fy: string;
  readonly reason: string;
  readonly recordIds: readonly string[];
}

export interface SelectedFysSummary {
  readonly label: string;
  readonly includedFys: readonly string[];
  readonly excludedFys: readonly ExcludedFySummary[];
  readonly revenueInr: MetricValue<number>;
  readonly reportedProfitInr: MetricValue<number>;
  readonly aggregateMarginPct: MetricValue<number>;
}

export interface FinancialYearSummary {
  readonly fy: string;
  readonly hasAccounts: boolean;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly activeAccount: NormalizedFiling | null;
  readonly duplicateAccounts: readonly NormalizedFiling[];
  readonly supersededAccounts: readonly NormalizedFiling[];
  readonly annualReturn: NormalizedFiling | null;
  readonly filingsDatedInThisFy: readonly NormalizedFiling[];
  readonly eligibility: CalculationEligibility;
  readonly reportedProfitMarginPct: MetricValue<number> | null;
  readonly yoyRevenuePct: MetricValue<number> | null;
  readonly yoyReportedProfitPct: MetricValue<number> | null;
  readonly tags: readonly ContextTag[];
  readonly revisionComparison?: RevisionComparison;
  readonly unverifiedHypothesis?: UnverifiedHypothesis;
}

export interface EquityDisclosures {
  readonly initialCapitalFiling: {
    readonly capitalInr: number;
    readonly filedIso: string | null;
    readonly provenance: MetricProvenance;
  } | null;
  readonly shareAllotments: readonly {
    readonly shares: number;
    readonly raisedInr: number;
    readonly impliedIssuePriceInr: number | null;
    readonly filedIso: string | null;
    readonly provenance: MetricProvenance;
  }[];
  readonly caveat: string;
}

export interface LoanDisclosures {
  readonly filings: readonly NormalizedFiling[];
  readonly hasFilingDateConflict: boolean;
  readonly conflictSummary: string | null;
  readonly debtStatusCaveat: string;
}

export interface TimelineEvent {
  readonly id: string;
  readonly groupKey: string;
  readonly dateIso: string | null;
  readonly dateDisplay: string;
  readonly dateRole: 'filing_date';
  readonly category:
    | 'formation'
    | 'accounts'
    | 'annual_return'
    | 'share_allotment'
    | 'loan'
    | 'director'
    | 'gap';
  readonly title: string;
  readonly summary: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly sourceRefs: readonly ProvenanceRef[];
}

export interface HeadlineMetrics {
  readonly latestRevenueInr: MetricValue<number>;
  readonly latestReportedProfitInr: MetricValue<number>;
  readonly latestReportedProfitMarginPct: MetricValue<number>;
  readonly lastVerifiedConsecutiveYoyRevenuePct: MetricValue<number>;
  readonly latestKnownShareholders: MetricValue<number>;
}

export interface ExpandedMetrics {
  readonly selectedFysSummary: SelectedFysSummary;
  readonly twoYearRevenueBridgePct: MetricValue<number>;
  readonly twoYearRevenueBridgeAnnualizedPct: MetricValue<number>;
  readonly endpointRevenueCagrFullFyPct: MetricValue<number>;
  readonly endpointProfitCagrFullFyPct: MetricValue<number>;
}

export interface CompanyIntelligenceReport {
  readonly company: string;
  readonly sourceNote: string | null;
  readonly isFictionalDataset: boolean;
  readonly validationWarnings: readonly ValidationWarning[];
  readonly filingCountRaw: number;
  readonly uniqueFilingIdCount: number;
  readonly filings: readonly NormalizedFiling[];
  readonly yearSummaries: readonly FinancialYearSummary[];
  readonly timelineEvents: readonly TimelineEvent[];
  readonly duplicateGroups: readonly DuplicateGroup[];
  readonly revisions: readonly RevisionComparison[];
  readonly equityDisclosures: EquityDisclosures;
  readonly loanDisclosures: LoanDisclosures;
  readonly findings: readonly Finding[];
  readonly unverifiedHypotheses: readonly UnverifiedHypothesis[];
  readonly headlineMetrics: HeadlineMetrics;
  readonly expandedMetrics: ExpandedMetrics;
  readonly missingDisclosures: readonly string[];
}

export interface PipelineError {
  readonly stage: 'validation' | 'normalization' | 'calculation';
  readonly path?: string;
  readonly recordIndex?: number;
  readonly recordId?: string;
  readonly message: string;
}

export type PipelineStatus =
  | 'valid'
  | 'valid_with_warnings'
  | 'empty'
  | 'invalid_root'
  | 'invalid_filing'
  | 'normalization_error'
  | 'calculation_error';

export type PipelineResult =
  | {
      readonly ok: true;
      readonly status: 'valid' | 'valid_with_warnings' | 'empty';
      readonly report: CompanyIntelligenceReport;
    }
  | {
      readonly ok: false;
      readonly status: 'invalid_root' | 'invalid_filing' | 'normalization_error' | 'calculation_error';
      readonly errors: readonly PipelineError[];
      readonly warnings: readonly ValidationWarning[];
    };
