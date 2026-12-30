import { lazy, Suspense, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { CompanyOverview } from './components/CompanyOverview';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { ReportCoverageSummary } from './components/ReportCoverageSummary';
import { buildFinancialChartSeries } from './components/charts/chartData';
import { DataQualityExplorer } from './components/data-quality/DataQualityExplorer';
import { MissingDisclosures } from './components/data-quality/MissingDisclosures';
import { RawFilingLedger } from './components/filing-ledger/RawFilingLedger';
import { ExpandedFinancialAnalysis } from './components/financial-analysis/ExpandedFinancialAnalysis';
import { CapitalDisclosure } from './components/governance/CapitalDisclosure';
import { GovernanceOverview } from './components/governance/GovernanceOverview';
import { LoanDisclosure } from './components/governance/LoanDisclosure';
import { ShareholderHistory } from './components/governance/ShareholderHistory';
import { FinancialTimeline } from './components/timeline/FinancialTimeline';
import { loadSuppliedFilings } from './data/loadFilings';
import { buildCompanyIntelligenceReport } from './domain/pipeline';
import type { DisplayUnit, PipelineResult } from './domain/types';

// Lazy-load Recharts-heavy chart sections so the core overview paints without waiting on charting code.
const LazyRevenueProfitChart = lazy(() =>
  import('./components/charts/RevenueProfitChart').then((mod) => ({
    default: mod.RevenueProfitChart,
  })),
);
const LazyProfitMarginChart = lazy(() =>
  import('./components/charts/ProfitMarginChart').then((mod) => ({
    default: mod.ProfitMarginChart,
  })),
);

function ChartLoadingPlaceholder({ heightClass, label }: { readonly heightClass: string; readonly label: string }) {
  return (
    <section
      aria-label={label}
      className={`rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7 ${heightClass}`}
    >
      <div className="flex h-full items-center justify-center text-xs text-ink-muted">
        Loading {label.toLowerCase()}…
      </div>
    </section>
  );
}

export interface AppProps {
  /** Optional override used for testing structured pipeline states without modifying filings.json. */
  readonly pipelineResultOverride?: PipelineResult;
}

export default function App({ pipelineResultOverride }: AppProps) {
  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>('crores');

  const result = useMemo<PipelineResult>(
    () => pipelineResultOverride ?? buildCompanyIntelligenceReport(loadSuppliedFilings()),
    [pipelineResultOverride],
  );

  const isSuccessWithReport = result.ok && result.status !== 'empty';
  const chartSeries = useMemo(
    () => (isSuccessWithReport ? buildFinancialChartSeries(result.report, displayUnit) : null),
    [isSuccessWithReport, result, displayUnit],
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-navy focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Header
        isFictionalDataset={result.ok ? result.report.isFictionalDataset : false}
        displayUnit={displayUnit}
        onDisplayUnitChange={setDisplayUnit}
        showUnitToggle={isSuccessWithReport}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-5xl space-y-6 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
      >
        {!result.ok ? (
          <ErrorState
            status={result.status}
            errors={result.errors}
            warnings={result.warnings}
          />
        ) : result.status === 'empty' ? (
          <EmptyState company={result.report.company} />
        ) : (
          <>
            {result.status === 'valid_with_warnings' &&
            result.report.validationWarnings.length > 0 ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-lg border border-anomaly/30 bg-anomaly-bg px-4 py-3 text-xs text-ink"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-anomaly"
                  aria-hidden="true"
                />
                <div className="min-w-0 leading-relaxed">
                  <span className="font-semibold text-anomaly">
                    Loaded with {result.report.validationWarnings.length} validation warning(s).
                  </span>{' '}
                  Source values and unexpected fields have been preserved for inspection.
                </div>
              </div>
            ) : null}

            <CompanyOverview report={result.report} />
            <ExecutiveSummary report={result.report} displayUnit={displayUnit} />
            <KpiGrid report={result.report} displayUnit={displayUnit} />
            {chartSeries ? (
              <>
                <Suspense
                  fallback={
                    <ChartLoadingPlaceholder
                      heightClass="h-[420px]"
                      label="Revenue and Reported profit chart"
                    />
                  }
                >
                  <LazyRevenueProfitChart series={chartSeries} displayUnit={displayUnit} />
                </Suspense>
                <Suspense
                  fallback={
                    <ChartLoadingPlaceholder
                      heightClass="h-[340px]"
                      label="Reported profit margin chart"
                    />
                  }
                >
                  <LazyProfitMarginChart series={chartSeries} displayUnit={displayUnit} />
                </Suspense>
              </>
            ) : null}
            <ExpandedFinancialAnalysis report={result.report} displayUnit={displayUnit} />
            <FinancialTimeline report={result.report} />
            <GovernanceOverview report={result.report} displayUnit={displayUnit} />
            <ShareholderHistory report={result.report} />
            <CapitalDisclosure report={result.report} displayUnit={displayUnit} />
            <LoanDisclosure report={result.report} displayUnit={displayUnit} />
            <ReportCoverageSummary report={result.report} />
            <MissingDisclosures report={result.report} />
            <DataQualityExplorer report={result.report} />
            <RawFilingLedger report={result.report} />
          </>
        )}
      </main>

      <footer className="border-t border-line bg-card/70">
        <div className="mx-auto max-w-5xl px-4 py-4 text-[11px] leading-relaxed text-ink-muted sm:px-6 lg:px-8">
          FileSure Company Intelligence — figures are derived strictly from the supplied filing
          records. Missing disclosures are labelled explicitly and never inferred or filled with
          zero.
        </div>
      </footer>
    </div>
  );
}
