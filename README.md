# FileSure — Company Intelligence

FileSure is a frontend-only company intelligence application that turns a fixed set of fictional Indian MCA-style filing records (`filings.json`) into a clear, verifiable financial and governance brief.

Its goal is to help a first-time visitor understand the company's reported performance, timeline, governance records, and data-quality issues within roughly one minute — without inventing facts, hiding gaps, or treating unusual values as confirmed errors.

> **Disclaimer:** The supplied dataset (`Tarangini Packaging Private Limited`) is fictional (`"This company and every figure are made up."`). FileSure does not provide investment advice, credit ratings, valuations, or legal conclusions.

---

## Key Capabilities

- **Company Overview & Executive Summary:** Displays source-verified attributes only, marks unavailable disclosures explicitly, and generates deterministic prose strictly from pipeline outputs.
- **Headline KPI Snapshot:** Displays latest eligible reported revenue, Reported profit, Reported profit margin (`Derived metric`), and latest financial year, defaulting to **`₹ Crores`** with a toggle to **`₹ Lakhs`**.
- **Interactive Financial Charts (lazy-loaded):**
  - Dual-axis **Revenue & Reported profit** chart (`ComposedChart` via Recharts) with independent Y-axes, zero baseline, gap for missing `FY 2020–21`, revised marker for `FY 2021–22`, and broken trend line + amber warning marker around flagged `FY 2023–24` (`S1239`).
  - Separate **Reported profit margin (%)** trend chart preserving missing gaps and breaking the line around `S1239`.
  - Informative tooltips displaying source IDs, official raw values/units, and evidence context.
- **Expanded Financial Analysis (collapsible):** Full trajectory table, valid consecutive YoY comparisons, `Reported profit margin` table (marking `S1239` `8.64%` as a qualified ratio only), **`Sum of 7 Selected Reported FYs`** (`₹27.033 Cr` revenue / `₹1.827 Cr` Reported profit / `6.76%` derived aggregate ratio), **`FY 2022–23 to FY 2024–25 Revenue Bridge`** (`+76.27%` / `+32.77%` ann.), **Reference-Only Endpoint CAGRs** (`+42.04%` rev / `+58.34%` Reported profit), and structured interpretation/limitations.
- **Chronological Financial-Year Timeline:** Strictly filing-date-ordered vertical timeline (`Filed:` labels everywhere), collapsing `S1081` duplicates into one entry (with both raw copies expandable), combining `S1166`/`S1171` as one revised `FY 2021–22` entry with exact deltas, displaying `FY 2020–21` as missing, and flagging `S1190`/`S1102` as a filing-date conflict.
- **Governance & Capital Disclosures:** Separate cards for initial capital (`S1001`) and share allotment (`S1077`), shareholder snapshots across `Annual return` filings (`FY 2016–17`, `2017–18`, `2022–23`), and individual attribution for `S1102` and `S1190` without asserting same-facility linkage or zero debt.
- **Missing Disclosures & Data Quality Explorer:** Grouped missing disclosures and filterable, expandable rule-based findings following a consistent 4-part structure (*What the filing says*, *Why it matters*, *How FileSure handles it*, *Source evidence*).
- **Raw Filing Ledger (collapsible):** Read-only inspection of all 19 original source records in source order (including duplicates, superseded filings, `null` financial years, raw date strings, original monetary units, and unexpected fields) with search, dynamic form/FY/status filters, reset, and separated `FileSure interpretation`.
- **Structured Error & Empty States:** Handles `valid`, `valid_with_warnings`, `empty`, `invalid_root`, `invalid_filing`, `normalization_error`, and `calculation_error` without exposing raw stack traces.

---

## Technology Stack

- **React 19** & **TypeScript** (`strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- **Vite 8** (dev server, production bundler, lazy-loaded chunks)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Recharts 3** (dual-axis and margin trend charts)
- **Zod 4** (runtime structural validation with `.passthrough()`)
- **Lucide React** (icons paired with textual status labels)
- **Vitest 5**, **React Testing Library**, **jsdom**, **`@testing-library/jest-dom`**

No backend, database, authentication, or file-upload service is used.

---

## Architecture & Data Flow

All business logic lives in pure, React-independent TypeScript modules under `src/domain/`:

```text
filings.json (immutable source of truth)
  → src/data/loadFilings.ts       (imported as `unknown`)
  → src/domain/validate.ts        (Zod .passthrough() validation & calendar-date checks)
  → src/domain/normalize.ts       (ISO dates, safe-integer INR via units.ts, separate inferredFy)
  → src/domain/reconcile.ts       (ID-agnostic duplicate detection & revision selection)
  → src/domain/anomalies.ts       (rule-based findings & missing/conflict detection)
  → src/domain/calculations.ts    (explicit eligibility rules, YoY, bridges, 7-FY sum, CAGR + provenance)
  → src/domain/pipeline.ts        (deterministic CompanyIntelligenceReport)
  → React UI components           (presentation & unit formatting only — zero math duplication)
```

### Folder Structure

```text
FileSure/
├── filings.json                       # Untouched original source dataset
├── src/
│   ├── App.tsx                        # Main page shell, lazy chart boundaries & state wiring
│   ├── index.css                      # Tailwind v4 tokens & focus-visible styles
│   ├── data/loadFilings.ts            # Safe `unknown` import of filings.json
│   ├── utils/                         # Indian notation formatters & deterministic summary helpers
│   ├── domain/                        # Pure TypeScript pipeline + unit/integration tests
│   └── components/                    # Core UI, charts/, timeline/, governance/, data-quality/,
│                                      # financial-analysis/, filing-ledger/ + RTL tests
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Evidence Classification Model

FileSure uses exactly **three** evidence levels throughout the domain layer and UI:

1. **Verified** — Facts directly supported by valid filing record(s).
2. **Potential anomaly** — Unusual information or timing that requires verification against source documents.
3. **Missing / conflicting** — Information that cannot be reliably established (missing filings/disclosures or active filing-date/data conflicts).

Lifecycle status (`active`, `duplicate`, `superseded`) is kept **separate** from anomaly status (`none`, `potential_anomaly`, `conflicting`) so a record can be both `active` and flagged (e.g., `S1239`, `S1129`). Derived ratios/changes carry a neutral **`Derived metric`** tag alongside their evidence badge and formula provenance.

---

## Validation, Normalization, Reconciliation & Anomaly Rules

- **Validation (`validate.ts`):** Separates build/parse-time JSON syntax errors from runtime structural validation. Uses Zod `.passthrough()` so unexpected fields are preserved and emitted as `UNEXPECTED_FIELD` warnings. Checks consecutive Indian `YYYY-YY` financial years and real calendar dates (including leap years) for `YYYY-MM-DD` and `DD/MM/YYYY` without overwriting invalid strings.
- **Normalization (`normalize.ts`, `units.ts`):** Converts `rupees` (`×1`), `lakhs` (`×10⁵`), and `crores` (`×10⁷`) using decimal-string exponent scaling validated with `BigInt` bounds and `Number.isSafeInteger` (rejecting non-finite values, fractional rupees, and overflow). Preserves raw strings, raw units, and `financial_year: null`, deriving `inferredFy` separately using the Indian April–March boundary.
- **Reconciliation (`reconcile.ts`):** Groups duplicates canonically after date and INR normalization (retaining both raw `S1081` records while counting one active). Selects explicitly marked latest revisions (`S1171` active over superseded `S1166`) and records exact deltas. Escalates ambiguous multi-account FYs as conflicts instead of guessing.
- **Anomaly Detection (`anomalies.ts`):** ID-agnostic rules including `MIXED_UNITS`, `FIRST_REPORTED_FY_SCOPE`, `INFERRED_FINANCIAL_YEAR`, `UNEXPECTED_FIELD_WARNING`, `SCALE_OUTLIER_UNIT_CHECK` (`S1239` official `lakhs` preserved; alternative `crores` stored strictly as an unverified hypothesis), `FILING_LAG_OUTLIER` (`S1129` date-based lag; figures remain eligible), `NON_ADJACENT_SHAREHOLDER_CHANGE`, `MISSING_FY_ACCOUNTS` (`FY 2020–21` separated from filings dated in that FY), `MISSING_ANNUAL_RETURNS`, `PAIRED_FILING_DATE_CONFLICT` (`S1190`/`S1102` filing dates only; no zero-debt conclusion), `AMBIGUOUS_DUPLICATE_FY`, and `MISSING_CRITICAL_DISCLOSURES`.

---

## Getting Started

### Prerequisites
- Node.js 20+ (verified on Node `v22.23.1`)
- npm 10+ (verified on npm `10.9.8`)

### Install & Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### working site

https://file-sure-khaki.vercel.app

### ai chats

https://filesureaijournal.vercel.app

### Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Starts the local development server |
| `npm run typecheck` | `tsc --noEmit` | Runs strict TypeScript type checking |
| `npm run test` | `vitest run` | Runs all domain, utility, and UI component tests once |
| `npm run test:watch` | `vitest` | Runs Vitest in interactive watch mode |
| `npm run build` | `tsc --noEmit && vite build` | Typechecks and builds the production bundle into `dist/` |
| `npm run preview` | `vite preview` | Serves the production build locally for inspection |

---

## Testing Strategy

The test suite (**18 test files, 97 tests**) covers:

- **Domain logic (`src/domain/__tests__/`):** Zod schema validation (valid, empty, invalid root/filing, unexpected fields preserved, impossible dates), safe-integer INR unit conversion (positive/negative/fractional/overflow/scientific notation), normalization & April–March boundaries, deduplication & revision selection (including ambiguous FYs and renamed synthetic IDs), ID-agnostic anomaly/conflict detection, calculation eligibility (`S1239` excluded, `S1129` eligible), YoY/bridge/7-FY-sum/endpoint-CAGR provenance, determinism, immutability, and large synthetic histories.
- **Utilities (`src/utils/__tests__/`):** Indian currency/percentage/date formatting and `getLatestMetricFy()` across both `activeAccount` and `annualReturn` records.
- **UI Components (`src/components/**/__tests__/`):** Evidence badges, headline KPIs & unit toggle, `Derived metric` disclosures, executive summary grounding, empty & all 4 error states, chart data adapters & tooltip content (verifying zero hypothetical-crores toggle and broken trend at `S1239`/`FY 2020–21`), chronological timeline, separate capital/loan disclosures, grouped missing disclosures, `DataQualityExplorer` filtering/expansion, `ExpandedFinancialAnalysis` (`Sum of 7 Selected Reported FYs`, `6.76%` derived aggregate ratio, `S1239` qualified margin, bridge, reference-only CAGRs), and `RawFilingLedger` (all 19 untouched records, search, filters, reset, and separated interpretation).

---

## Known Limitations & Interpretation Caveats

- **Static fictional dataset:** No live MCA integration, backend, database, or JSON upload feature.
- **JavaScript number parsing:** JSON numbers are parsed as IEEE 754 JS numbers before `units.ts` runs, so unlimited decimal precision is not claimed.
- **Build/parse-time syntax errors:** Invalid JSON syntax fails during Vite/bundler parsing before runtime and cannot be caught by Zod.
- **Missing external documents:** The dataset lacks CIN, registered office, business activity/NIC code, exact legal incorporation/commencement dates, accounting basis of `profit` (PAT/PBT/EBITDA), balance sheet, cash flows, auditor report, share face value/securities premium/allottee type, loan/charge IDs, current director roster, revision rationale, and cause of reported losses.
- **Unresolved filing anomalies:** `S1239`'s true unit (`lakhs` vs. unverified hypothesis), `S1102`/`S1190`'s actual event chronology and whether both concern the same facility, and missing `FY 2020–21` filings cannot be resolved without source PDFs or MCA master data.
- **Linear chart scale:** `S1239`'s official `₹0.089 Cr` bar is tiny relative to `₹11.246 Cr` on a linear axis; dashed amber styling and an isolated `!` marker highlight its position.
- **Heuristic anomaly thresholds:** Scale-outlier (`10×` opposing swing) and filing-lag (`median + 45 days`) thresholds are transparent review triggers, not proof of error.
- **Recharts bundle weight:** Charts are lazy-loaded into async chunks to keep the initial core report chunk lighter; final visual rendering in multiple browsers should be inspected manually via `npm run preview`.
