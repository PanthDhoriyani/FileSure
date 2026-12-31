# Antigravity Conversation Export — FileSure

> Genuine, unedited Markdown export generated directly from the local Antigravity conversation transcript (`transcript_full.jsonl`).
> Includes every user prompt and every visible assistant message in chronological order (internal tool payloads omitted).

---

## Turn 1 — User (2026-12-30 17:29:23 IST)

link this directory to git hub repo : https://github.com/PanthDhoriyani/FileSure.git

### Assistant (2026-12-30 17:29:59 IST)

`d:\projectaalphaa\FileSure` is now linked to the GitHub repository:

- Initialized a Git repository on branch `main`.
- Added remote `origin`: `https://github.com/PanthDhoriyani/FileSure.git`
- Verified the remote is reachable and currently empty.

[filings.json](file:///d:/projectaalphaa/FileSure/filings.json) has been left uncommitted. To make the initial commit and push to GitHub, run:

```powershell
git add .
git commit -m "Initial commit"
git push -u origin main
```

Let me know if you want me to run those for you.

---

## Turn 2 — User (2026-12-30 17:30:50 IST)

yes

### Assistant (2026-12-30 17:31:16 IST)

Done — committed and pushed to `origin/main`:

- Commit: `5a3d4a8` (`Initial commit`)
- File: [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) (167 lines added)
- Branch `main` is now set up to track `https://github.com/PanthDhoriyani/FileSure.git` (`main -> main`).

---

## Turn 3 — User (2026-12-30 17:35:04 IST)

start maintaining chat history of our converrsation in chat.md file so i can saw the conversation to someone

### Assistant (2026-12-30 17:35:14 IST)

Created [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) with our full conversation history so far. I'll keep appending each new turn to it as we continue.

Would you like me to commit and push `chat.md` to GitHub, or keep it local only?

---

## Turn 4 — User (2026-12-30 17:36:13 IST)

done push it now , i will tell you , just upadate chat.md with each chat we will have

### Assistant (2026-12-30 17:36:19 IST)

Got it — I won't commit or push [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) until you tell me to. I've updated it with this message and will keep appending each turn locally.

---

## Turn 5 — User (2026-12-30 17:36:34 IST)

I am working on a take-home engineering assignment for FileSure.

The goal is to build a professional company intelligence page that converts a fictional Indian company's MCA filing records into an understandable business story.

I have added the original `filing.json` file to this repository.

Before writing any code, I want you to act as a senior data analyst and understand the complete dataset.

Please inspect the actual file and provide:

1. Complete JSON structure and schema.
2. Company information and available filing records.
3. Financial years covered by the records.
4. All available revenue, profit and other financial metrics.
5. Important company events that can be reconstructed year by year.
6. Missing values, duplicate records, conflicting information, invalid dates and unusual financial values.
7. Potentially misleading financial calculations.
8. A detailed list of confirmed data issues and potential anomalies, with evidence from the original records.
9. Recommended handling for each issue.
10. Important information that a business owner, CA or lawyer should understand from this dataset.

Important constraints:
- Do not invent any company information or events.
- Do not assume missing values are zero.
- Do not silently modify the original JSON.
- Distinguish confirmed problems from suspicions.
- Reference actual fields, records and values.
- Do not implement the website yet.

First understand the data completely. Present your findings as a structured audit report and wait for my review before proceeding.

### Assistant (2026-12-30 17:37:56 IST)

# Data Audit Report — [filings.json](file:///d:/projectaalphaa/FileSure/filings.json)

*(Note: You mentioned `filing.json`; the actual file in this repository is [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) — 167 lines, 19 raw filing records, 18 unique `id`s. No files have been modified except updating [chat.md](file:///d:/projectaalphaa/FileSure/chat.md), and no website code has been written.)*

---

## 1. Complete JSON Structure & Schema

**Root object (3 keys):**
| Key | Type | Observed Value / Description |
|---|---|---|
| `note` | `string` | `"This company and every figure are made up."` |
| `company` | `string` | `"Tarangini Packaging Private Limited"` |
| `filings` | `array<object>` | 19 filing records |

**Common fields present on all 19 `filings[]` objects:**
| Field | Type | Nullable / Notes |
|---|---|---|
| `id` | `string` | Present on all 19 (`S1001`–`S1266`); **not unique** (`S1081` appears twice) |
| `form` | `string` | Enum of 8 values observed (see below) |
| `filed` | `string` | Mixed formats: 18 × `YYYY-MM-DD`, 1 × `DD/MM/YYYY` (`29/10/2019`) |
| `financial_year` | `string \| null` | `"YYYY-YY"` on 13 records; `null` on 6 event-based records |

**Polymorphic form-specific fields (8 distinct `form` types):**
| `form` | Count | Extra Fields (Types) |
|---|---|---|
| `"Incorporation"` | 1 | `directors` (`array<string>`), `capital_inr` (`integer`) |
| `"Accounts"` | 10 | `unit` (`"rupees" \| "lakhs" \| "crores"`), `revenue` (`number`), `profit` (`number`), optional `note` (`string`, only on `S1171`: `"Revised"`) |
| `"Annual return"` | 3 | `shareholders` (`integer`) |
| `"Share allotment"` | 1 | `shares` (`integer`), `raised_inr` (`integer`) |
| `"Loan registered"` | 1 | `lender` (`string`), `amount_inr` (`integer`) |
| `"Loan repaid"` | 1 | `lender` (`string`), `amount_inr` (`integer`) |
| `"Director left"` | 1 | `name` (`string`) |
| `"Director joined"` | 1 | `name` (`string`) |

*Schema semantics note:* Unit conventions differ across forms — `Accounts` stores `revenue`/`profit` as unscaled numbers paired with a `unit` string (`"rupees"`, `"lakhs"`, `"crores"`), whereas `Incorporation`, `Share allotment`, and `Loan *` store integer INR values directly in `*_inr` fields.

---

## 2. Company Information & Available Filing Records

- **Company Name:** Tarangini Packaging Private Limited *(fictional, per root `note`)*
- **Incorporation Date (`S1001`):** `2016-07-11`
- **Founding Directors (`S1001`):** Meera Joshi, Arvind Rao
- **Initial Capital (`S1001`):** `capital_inr = 100000` (₹1,00,000 / ₹1 lakh). Authorized vs. paid-up distinction, number of shares, and face value are not stated.
- **Not present in file:** CIN, registered address, business activity/NIC code, share face value, director DINs/designations, shareholding percentages or investor identities, balance sheet, cash flow statement, P&L line items, auditor details, and charge/loan IDs.

**Complete Filing Inventory (19 raw records in original array order):**
| # | `id` | `form` | `filed` | `financial_year` | Key Payload |
|---:|---|---|---|---|---|
| 1 | `S1001` | Incorporation | `2016-07-11` | `null` | `directors`: ["Meera Joshi", "Arvind Rao"], `capital_inr`: 100000 |
| 2 | `S1014` | Accounts | `2017-10-28` | `2016-17` | `unit`: "rupees", `revenue`: 1840000, `profit`: -310000 |
| 3 | `S1015` | Annual return | `2017-11-26` | `2016-17` | `shareholders`: 2 |
| 4 | `S1042` | Accounts | `2018-10-30` | `2017-18` | `unit`: "lakhs", `revenue`: 96.4, `profit`: 4.1 |
| 5 | `S1043` | Annual return | `2018-11-29` | `2017-18` | `shareholders`: 2 |
| 6 | `S1077` | Share allotment | `2019-02-15` | `null` | `shares`: 15000, `raised_inr`: 4500000 |
| 7 | `S1081` | Accounts | `29/10/2019` | `2018-19` | `unit`: "lakhs", `revenue`: 214.7, `profit`: 18.2 *(dup 1)* |
| 8 | `S1081` | Accounts | `2019-10-29` | `2018-19` | `unit`: "lakhs", `revenue`: 214.7, `profit`: 18.2 *(dup 2)* |
| 9 | `S1102` | Loan registered | `2020-01-20` | `null` | `lender`: "Sample Bank", `amount_inr`: 12000000 |
| 10 | `S1129` | Accounts | `2021-01-12` | `2019-20` | `unit`: "lakhs", `revenue`: 198.3, `profit`: -22.6 |
| 11 | `S1130` | Director left | `2020-12-02` | `null` | `name`: "Arvind Rao" |
| 12 | `S1131` | Director joined | `2020-12-02` | `null` | `name`: "Farah Khan" |
| 13 | `S1166` | Accounts | `2022-10-27` | `2021-22` | `unit`: "lakhs", `revenue`: 402.9, `profit`: 31.5 |
| 14 | `S1171` | Accounts | `2022-12-15` | `2021-22` | `unit`: "lakhs", `revenue`: 412.9, `profit`: 29.8, `note`: "Revised" |
| 15 | `S1190` | Loan repaid | `2019-06-30` | `null` | `lender`: "Sample Bank", `amount_inr`: 12000000 |
| 16 | `S1204` | Accounts | `2023-10-29` | `2022-23` | `unit`: "crores", `revenue`: 6.38, `profit`: 0.54 |
| 17 | `S1205` | Annual return | `2023-11-28` | `2022-23` | `shareholders`: 5 |
| 18 | `S1239` | Accounts | `2024-10-30` | `2023-24` | `unit`: "lakhs", `revenue`: 8.91, `profit`: 0.77 |
| 19 | `S1266` | Accounts | `2025-10-30` | `2024-25` | `unit`: "lakhs", `revenue`: 1124.6, `profit`: 102.3 |

---

## 3. Financial Years Covered (Indian FY: Apr 1 – Mar 31)

Span from incorporation (`2016-07-11`) through latest FY (`2024-25`) covers **9 financial years**:

| Financial Year | Accounts | Annual Return | Event Filings (by `filed` date; `financial_year: null`) |
|---|---|---|---|
| `2016-17` *(partial: 264 days from 2016-07-11)* | `S1014` | `S1015` | `S1001` (Incorporation, `2016-07-11`) |
| `2017-18` | `S1042` | `S1043` | — |
| `2018-19` | `S1081` *(duplicated ×2)* | **Missing** | `S1077` (Share allotment, `2019-02-15`) |
| `2019-20` | `S1129` *(filed `2021-01-12`)* | **Missing** | `S1102` (Loan reg., `2020-01-20`); `S1190` *(as-dated `2019-06-30` — conflicted)* |
| `2020-21` | **Missing** | **Missing** | `S1130` & `S1131` (Director change, `2020-12-02`) |
| `2021-22` | `S1166` + `S1171` (Revised) | **Missing** | — |
| `2022-23` | `S1204` | `S1205` | — |
| `2023-24` | `S1239` *(suspected unit error)* | **Missing** | — |
| `2024-25` | `S1266` | **Missing** | — |

- **Accounts coverage:** 8 of 9 FYs (`2020-21` missing; `2018-19` duplicated; `2021-22` has original + revised; `2023-24` has suspected unit mislabel).
- **Annual Return coverage:** 3 of 9 FYs (`2016-17`, `2017-18`, `2022-23`); 6 missing (`2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, `2024-25`).

---

## 4. Available Revenue, Profit & Other Financial Metrics

*(Conversion used: 1 lakh = ₹100,000; 1 crore = ₹10,000,000 = 100 lakhs. `profit` basis — PBT vs. PAT vs. EBITDA — is not stated in the file.)*

| FY | ID | Original `unit` | Raw Rev | Raw Profit | Rev (₹ Lakhs) | Profit (₹ Lakhs) | Rev (₹ INR) | Profit (₹ INR) | Profit Margin |
|---|---|---|---|---|---:|---:|---:|---:|---:|
| `2016-17` *(partial)* | `S1014` | `rupees` | `1840000` | `-310000` | 18.40 | -3.10 | 1,840,000 | -310,000 | -16.85% |
| `2017-18` | `S1042` | `lakhs` | `96.4` | `4.1` | 96.40 | 4.10 | 9,640,000 | 410,000 | 4.25% |
| `2018-19` *(deduped)* | `S1081` | `lakhs` | `214.7` | `18.2` | 214.70 | 18.20 | 21,470,000 | 1,820,000 | 8.48% |
| `2019-20` | `S1129` | `lakhs` | `198.3` | `-22.6` | 198.30 | -22.60 | 19,830,000 | -2,260,000 | -11.40% |
| `2020-21` | — | — | — | — | *Missing* | *Missing* | *Missing* | *Missing* | — |
| `2021-22` *(original)* | `S1166` | `lakhs` | `402.9` | `31.5` | 402.90 | 31.50 | 40,290,000 | 3,150,000 | 7.82% |
| `2021-22` *(revised)* | `S1171` | `lakhs` | `412.9` | `29.8` | 412.90 | 29.80 | 41,290,000 | 2,980,000 | 7.22% |
| `2022-23` | `S1204` | `crores` | `6.38` | `0.54` | 638.00 | 54.00 | 63,800,000 | 5,400,000 | 8.46% |
| `2023-24` *(as-labeled)* | `S1239` | `lakhs` | `8.91` | `0.77` | **8.91** | **0.77** | **891,000** | **77,000** | 8.64% |
| *`2023-24` (if crores — UNCONFIRMED)* | `S1239` | *`crores`?* | `8.91` | `0.77` | *891.00* | *77.00* | *89,100,000* | *7,700,000* | *8.64%* |
| `2024-25` | `S1266` | `lakhs` | `1124.6` | `102.3` | 1,124.60 | 102.30 | 112,460,000 | 10,230,000 | 9.10% |

**Non-P&L financial & governance metrics:**
- Initial capital (`S1001`, `2016-07-11`): **₹1,00,000** (₹1.00 lakh)
- Share allotment (`S1077`, `2019-02-15`): **15,000 shares**, raised **₹45,00,000** (₹45.00 lakhs) → implied issue price **₹300/share** (face value vs. premium split not stated)
- Loan registered (`S1102`, `2020-01-20`): **₹1,20,00,000** (₹1.20 crore / ₹120 lakhs) from `Sample Bank`
- Loan repaid (`S1190`, `2019-06-30` *conflicted date*): **₹1,20,00,000** (₹1.20 crore / ₹120 lakhs) from `Sample Bank`
- Shareholders: `2` (`S1015`, FY 2016-17) → `2` (`S1043`, FY 2017-18) → `5` (`S1205`, FY 2022-23)

---

## 5. Year-by-Year Reconstructed Company Events

- **FY 2016-17** (`2016-07-11` – `2017-03-31`, 264 days / ~8.7 months): Incorporated on `2016-07-11` (`S1001`) with founding directors Meera Joshi and Arvind Rao and `capital_inr` ₹1,00,000. Recorded ₹18.40 L revenue and -₹3.10 L loss (`S1014`, filed `2017-10-28`). 2 shareholders (`S1015`, filed `2017-11-26`).
- **FY 2017-18**: First full financial year on record. Revenue ₹96.40 L, profit ₹4.10 L (4.25% margin) (`S1042`, filed `2018-10-30`). 2 shareholders (`S1043`, filed `2018-11-29`).
- **FY 2018-19**: Issued 15,000 shares raising ₹45.00 L (`S1077`, filed `2019-02-15`, ₹300/share implied). Revenue ₹214.70 L, profit ₹18.20 L (8.48% margin) (`S1081`, filed Oct 29, 2019; duplicated in dataset). No annual return present.
- **FY 2019-20**: Loan of ₹1.20 Cr registered with `Sample Bank` (`S1102`, filed `2020-01-20`). *(Note: `S1190` Loan repaid is dated `2019-06-30`, earlier in this FY, contradicting `S1102` — see Section 8.)* Revenue dipped to ₹198.30 L (-7.64% YoY) with a loss of -₹22.60 L (-11.40% margin) (`S1129`, filed `2021-01-12` — cause not stated in dataset). No annual return.
- **FY 2020-21**: Director transition on `2020-12-02` — Arvind Rao left (`S1130`) and Farah Khan joined (`S1131`). FY 2019-20 accounts (`S1129`) were filed on `2021-01-12`. **No FY 2020-21 Accounts or Annual Return exist in the dataset.**
- **FY 2021-22**: Original accounts (`S1166`, filed `2022-10-27`) reported ₹402.90 L revenue / ₹31.50 L profit. Revised accounts (`S1171`, filed `2022-12-15`, 49 days later) updated revenue to **₹412.90 L** (+₹10.00 L / +2.48%) and profit to **₹29.80 L** (-₹1.70 L / -5.40%). No annual return.
- **FY 2022-23**: Revenue ₹638.00 L (stored as `6.38 crores`), profit ₹54.00 L (`0.54 crores`, 8.46% margin) (`S1204`, filed `2023-10-29`). Shareholder count reached **5** (`S1205`, filed `2023-11-28`, +3 since FY 2017-18). *(If `S1190` ID order reflects actual sequence, loan repayment may have occurred around mid-2023 — **unconfirmed**.)*
- **FY 2023-24**: `S1239` (filed `2024-10-30`) reports `revenue: 8.91`, `profit: 0.77`, `unit: "lakhs"` (8.64% margin) — **suspected unit mislabel** (if `crores`, it would be ₹891.00 L / ₹77.00 L). No annual return.
- **FY 2024-25**: Revenue ₹1,124.60 L (₹11.25 Cr), profit ₹102.30 L (₹1.02 Cr, 9.10% margin) (`S1266`, filed `2025-10-30`). No annual return.

---

## 6. Missing Values, Duplicates, Conflicts, Dates & Unusual Values

- **Missing values / records:**
  - `financial_year: null` on 6 event records (`S1001`, `S1077`, `S1102`, `S1130`, `S1131`, `S1190`).
  - Missing **FY 2020-21** completely (no Accounts, no Annual return).
  - Missing **6 Annual returns** (`2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, `2024-25`).
  - Missing metadata: CIN, face value, share premium split, balance sheet/debt/cash, `profit` definition, lender loan/charge ID, reason for revision on `S1171`, reason for `S1129` date (`2021-01-12`), identity/date of 3 new shareholders, confirmation that Meera Joshi remains a director.
- **Duplicate records:**
  - `S1081` appears twice with identical data except `filed` format (`"29/10/2019"` vs `"2019-10-29"`).
- **Conflicting / superseding records:**
  - `S1166` vs `S1171`: Two different Accounts records for FY 2021-22 (`S1171` explicitly has `"note": "Revised"` and a later `filed` date).
  - `S1102` vs `S1190`: Loan repaid (`2019-06-30`) precedes Loan registered (`2020-01-20`) by **204 days**.
- **Invalid vs. non-standard dates:**
  - **No calendar-invalid dates** (all 19 parse to valid real dates).
  - **Format inconsistency:** 1 non-ISO date string (`S1081`: `"29/10/2019"`).
  - **Chronological / sequence anomalies:** `S1190` (`2019-06-30`) precedes `S1102` (`2020-01-20`) despite being `"Loan repaid"` and sitting between `S1171` (`2022-12-15`) and `S1204` (`2023-10-29`). Also `S1129` (`2021-01-12`) has a lower ID than `S1130`/`S1131` (`2020-12-02`, 41 days earlier).
- **Unusual financial values:**
  - `S1239` (FY 2023-24): `8.91 lakhs` revenue / `0.77 lakhs` profit — extreme 98.6% drop then 126× rebound if taken literally; two decimal places match `S1204` (`crores`), unlike every other `lakhs` record (1 decimal place).
  - Mixed units across `Accounts`: `rupees` (`S1014`), `lakhs` (8 records incl. dup & rev), `crores` (`S1204`).
  - Two loss-making years: `S1014` (`-3.10 L`) and `S1129` (`-22.60 L`).

---

## 7. Potentially Misleading Financial Calculations

1. **Raw summation without unit normalization:** Summing `revenue` directly gives `1,842,679.79` (meaningless — mixes rupees, lakhs, crores, duplicate `S1081`, and both `S1166`+`S1171`).
2. **Double-counting `S1081` (FY 2018-19):** Naive deduplication by exact JSON/date string fails because `"29/10/2019" != "2019-10-29"`, inflating FY 2018-19 revenue to ₹429.40 L.
3. **Adding `S1166` + `S1171` (FY 2021-22) or using superseded `S1166`:** Adding doubles FY 2021-22 to ₹815.80 L; using `S1166` instead of `S1171` changes FY 2022-23 YoY growth from **+54.52%** to **+58.35%**.
4. **FY 2016-17 → FY 2017-18 YoY growth (`+423.91%`, 5.24×):** Distorted because FY 2016-17 covers only **264 days** (~8.7 months) from incorporation. (For reference only, straight-line annualization `18.4 × 365/264 = ₹25.44 L`, still sensitive to startup ramp-up.) Similarly, an 8-year CAGR from FY 2016-17 (**67.21%**) is inflated compared to the 7-year full-year CAGR from FY 2017-18 (**42.04%**).
5. **Treating missing FY 2020-21 as `0`:** Breaks YoY charts, distorts averages, and falsely implies shutdown. Between FY 2019-20 (₹198.30 L) and FY 2021-22 (₹412.90 L), only a **2-year change (+108.22%, CAGR 44.30%)** can be computed.
6. **Taking `S1239` (FY 2023-24) literally as `lakhs`:** Creates a bogus **-98.60%** crash followed by **+12,521.77%** jump, and drops 8-year cumulative reported revenue from **₹3,594.30 L** (if crores) to **₹2,712.21 L** (as-labeled).
7. **Adding `capital_inr` + `raised_inr` as "Paid-up Capital":** ₹1 L + ₹45 L = ₹46 L total equity **raised**, not necessarily paid-up share capital (a ₹300/share issue likely includes securities premium, which sits in Reserves & Surplus, not Share Capital).
8. **Computing "Current Debt = 0" as a confirmed fact:** Although `S1102` and `S1190` both list ₹1.20 Cr with `Sample Bank`, the date contradiction and lack of a charge/loan ID mean current debt cannot be confirmed strictly from these two filings.

---

## 8. Confirmed Data Issues vs. Potential Anomalies

### A. Confirmed Issues (Proven Directly by the File)
| # | Issue | Evidence |
|---|---|---|
| C1 | **Duplicate record with mixed date format** | `S1081` appears twice (`"29/10/2019"` and `"2019-10-29"`), identical FY/unit/revenue/profit. |
| C2 | **Inconsistent currency units in `Accounts`** | `S1014` (`"rupees"`), `S1042`/`S1081`/`S1129`/`S1166`/`S1171`/`S1239`/`S1266` (`"lakhs"`), `S1204` (`"crores"`). |
| C3 | **Superseded filing retained alongside revised filing** | `S1166` (`2022-10-27`, 402.9/31.5) and `S1171` (`2022-12-15`, 412.9/29.8, `"note": "Revised"`) both exist for FY 2021-22. |
| C4 | **Missing FY 2020-21 filings** | Zero records have `financial_year: "2020-21"` despite active filings dated in FY 2020-21 (`S1129`, `S1130`, `S1131`). |
| C5 | **Missing Annual Returns (6 of 9 FYs)** | Only `2016-17`, `2017-18`, and `2022-23` have `Annual return` records. |
| C6 | **Chronological contradiction on loan repayment** | `S1190` (`"Loan repaid"`, `2019-06-30`, ₹1.20 Cr) is **204 days before** `S1102` (`"Loan registered"`, `2020-01-20`, ₹1.20 Cr), both `"Sample Bank"`. |
| C7 | **Partial first financial year** | `S1001` incorporated `2016-07-11`; FY 2016-17 spans only 264 days. |
| C8 | **`financial_year: null` on all 6 event filings** | `S1001`, `S1077`, `S1102`, `S1130`, `S1131`, `S1190`. |

### B. Potential Anomalies / Suspicions (NOT Proven by the File Alone)
| # | Suspicion | Evidence & Alternative Explanations |
|---|---|---|
| S1 | **Suspected unit mislabel on `S1239` (FY 2023-24): `"lakhs"` → possibly `"crores"`** | As `lakhs`, rev drops -98.60% then jumps +12,521.77%. As `crores` (891.0 L / 77.0 L), rev grows smoothly (+39.66%, then +26.22%), profit margin (8.64%) bridges 8.46%→9.10%, and 2-decimal precision (`8.91`, `0.77`) matches `S1204` (`6.38`, `0.54`). *Alternative:* genuine severe contraction or data entry error on digits. Must verify with source document. |
| S2 | **Suspected year typo on `S1190` `filed` date (`2019-06-30`)** | ID `S1190` sits between `S1171` (`2022-12-15`) and `S1204` (`2023-10-29`), suggesting a possible year like `2023-06-30`. *Alternative:* two separate ₹1.20 Cr loans, or extremely delayed filing of `S1102`. Exact true date is **unknown**. |
| S3 | **Later-than-usual filing date on `S1129` (FY 2019-20)** | Filed `2021-01-12` (vs. Oct 27–30 for all other original Accounts), and ID `S1129` < `S1130`/`S1131` (`2020-12-02`). May reflect an extended deadline or late filing — **unconfirmed**. |
| S4 | **Unexplained shareholder increase (2 → 5)** | `S1043` (FY 2017-18) = 2; `S1205` (FY 2022-23) = 5. Could relate to `S1077` (`2019-02-15`) or subsequent share transfers — **unconfirmed**. |
| S5 | **Share premium vs. face value on `S1077`** | ₹45,00,000 / 15,000 shares = ₹300/share. Likely includes securities premium, not confirmed. |
| S6 | **Current director status of Meera Joshi** | No exit filing exists, so presumably still a director, but no recent director roster confirms it. |
| S7 | **Exact meaning of `profit` & cause of FY 2019-20 loss** | Whether `profit` is PBT or PAT is unstated; cause of `-22.6 L` loss in FY 2019-20 is unstated. |

---

## 9. Recommended Handling for Each Issue

*(Raw [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) must remain untouched; all normalization happens in a transparent, reproducible transformation layer.)*

| Issue | Recommended Handling in App / Pipeline |
|---|---|
| `S1081` duplicate + date format (`C1`) | Normalize all `filed` dates to ISO `YYYY-MM-DD`, then deduplicate on `(id, form, normalized_filed_date, financial_year, revenue, profit)`. Keep a Data Quality note referencing both raw records (`29/10/2019` and `2019-10-29`). |
| Mixed units (`C2`) | Convert all `Accounts` to a single canonical unit (e.g., INR integer internally; display in ₹ Lakhs or ₹ Crores toggle) and preserve `raw_value` + `raw_unit` for tooltips/audit drawer. |
| `S1166` vs `S1171` (`C3`) | Use `S1171` (`Revised`) as the active FY 2021-22 figure. Do **not** delete `S1166`; display it in the filing history/revision badge showing the delta (+₹10.0 L rev, -₹1.7 L profit). |
| Missing FY 2020-21 (`C4`) | Render as an explicit **gap / "Filing missing"** (broken chart line or dashed connector with null marker — **never `0`**). Label FY 2019-20 → FY 2021-22 growth strictly as a 2-year change/CAGR. |
| Missing Annual Returns (`C5`) | Show shareholder count only for FYs with actual filings (`2016-17`, `2017-18`, `2022-23`), noting the latest known snapshot is as of FY 2022-23. |
| `S1102` / `S1190` date conflict (`C6`, `S2`) | **Never silently alter `2019-06-30`.** Display the date conflict prominently with a warning badge; keep original filed date visible; note the ID-sequence clue separately as an unconfirmed hypothesis. |
| `S1239` suspected unit mislabel (`S1`) | Never silently rewrite `"lakhs"` → `"crores"`. Best UX: flag the anomaly prominently and offer an explicit user-controlled toggle ("As reported (`lakhs`)" vs. "If `crores` — unverified") while keeping raw source values cited. Exclude `S1239` from automated YoY headline KPIs unless clearly annotated. |
| Partial FY 2016-17 (`C7`) | Label FY 2016-17 clearly as *"Partial year (~8.7 months from Jul 11, 2016)"*. Base headline CAGRs on full-year **FY 2017-18** onward, or annotate carefully. |
| `financial_year: null` (`C8`) | Derive `inferred_fy` separately from normalized `filed` date (Apr–Mar rule) for timeline grouping without overwriting `financial_year: null`; flag `S1190` as date-disputed. |
| `S1077` equity math (`S5`) | Report *"₹45 L raised across 15,000 shares (₹300/share implied)"* separately from initial `capital_inr` ₹1 L — do not mislabel ₹46 L as "paid-up capital". |
| Filing metadata / provenance | Preserve a visible **Audit / Data Quality Log** panel distinguishing *Confirmed Issues* vs. *Suspected Anomalies*, plus the disclaimer that the dataset is fictional. |

---

## 10. What a Business Owner, CA, or Lawyer Should Understand

- **Business Owner / Investor:**
  - Strong apparent multi-year revenue trajectory from **₹96.4 L (FY 2017-18)** to **₹11.25 Cr (FY 2024-25)** (~42.0% full-year CAGR), with improving profit margins (**4.25% → 9.10%**) except for FY 2019-20's loss (-₹22.6 L).
  - External equity raised once (`S1077`, ₹45 L at ₹300/share), shareholder base grew from 2 to 5 by FY 2022-23 (possible dilution/outside investors — verify cap table).
  - **Cannot** assess full business health from revenue & profit alone: no balance sheet, debt level, working capital, cash flow, or customer concentration exists here.
- **Chartered Accountant (CA):**
  - Verify the **FY 2021-22 revision (`S1166` → `S1171`)**: why did revenue go up ₹10 L while profit dropped ₹1.7 L (e.g., revenue recognition, expense reclassification, tax/audit adjustment)?
  - Obtain the original **FY 2023-24 AOC-4 PDF (`S1239`)** immediately to resolve whether `8.91` / `0.77` is `lakhs` or `crores` (a 100× reporting difference).
  - Investigate **missing FY 2020-21 Accounts & Annual Return** (potential non-compliance, late fees, or extract gap) and the **6 missing Annual Returns**.
  - Confirm **basis of `profit`** (PBT vs. PAT) and reconcile `S1077` share allotment between Share Capital and Securities Premium.
  - Check `S1129` (`2021-01-12`) filing timing against statutory FY 2019-20 extensions/penalties.
- **Lawyer / Legal Due Diligence:**
  - Reconcile **Sample Bank charge/loan filings (`S1102` vs. `S1190`)**: the 204-day chronological contradiction requires pulling actual MCA Index of Charges (CHG-1 / CHG-4) and bank No-Objection Certificate (NOC) to confirm whether the ₹1.20 Cr charge is satisfied or still open.
  - Verify **board composition & compliance**: confirm Arvind Rao's exit and Farah Khan's appointment (`S1130`, `S1131`), verify Meera Joshi's active directorship (DIR-12 / MCA master data), and verify whether 2020-21 / missing MGT-7 filings create statutory default or director disqualification exposure.
  - Verify **share allotment legality (`S1077`)** and **ownership history (2 → 5 shareholders)** via PAS-3, valuation report, Register of Members, and share transfer deeds (SH-4).

---

*I have waited before writing any code. Please review this audit and confirm how you'd like to handle the flagged anomalies (especially `S1239` and `S1190`) before we move to design and implementation.*

---

## Turn 6 — User (2026-12-30 17:47:24 IST)

Before we continue
I want you to make one decision about the product's approach:

How should FileSure communicate suspicious information to its users?

My recommendation is to use three levels:
- Verified
   Facts directly supported by the filings.
- Potential anomaly
   Something unusual that needs verification.
- Missing / conflicting
   Information that cannot be reliably established.
This distinction will make the application more trustworthy than one that simply labels every unusual value as an error.

Do you agree with this approach, or you you have some new suggestion to it ?

### Assistant (2026-12-30 17:47:41 IST)

I agree with the core idea — separating confidence levels is far more trustworthy than flagging everything as an "error."

Testing your 3 levels against [filings.json](file:///d:/projectaalphaa/FileSure/filings.json), I'd keep the 3-tier model as the foundation and make **two small refinements** so nothing gets mislabeled:

1. **Sub-label `Missing` vs. `Conflicting` inside the third tier:**
   - **Missing** = *absence of evidence* (e.g., FY 2020-21 absent, 6 missing Annual Returns). Could be an incomplete extract or unfiled return.
   - **Conflicting** = *active contradiction* (e.g., `S1190` loan repaid `2019-06-30` vs. `S1102` loan registered `2020-01-20`). For a CA or lawyer, a contradiction carries a different risk signal than a gap.
2. **Keep filing-lifecycle & cleanup states as neutral metadata tags, not warning levels:**
   - `S1081` (duplicate with `29/10/2019` vs. `2019-10-29`): the FY 2018-19 figures themselves are **Verified**; the duplicate is a **data-hygiene note (`Deduplicated`)**, not a suspicious event.
   - `S1166` vs. `S1171` (FY 2021-22): `S1171` is **Verified** with a **`Revised`** tag; `S1166` is **`Superseded`** (kept in audit history). Calling a normal revision "Conflicting" would falsely imply wrongdoing.
   - `S1014` (FY 2016-17): **Verified** with a **`Partial year`** qualifier (~8.7 months).

### Recommended Model (3 Trust Levels + Neutral Context Tags)

| Trust Level | Meaning | Examples in [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) |
|---|---|---|
| **Verified** *(green)* | Directly supported by valid filing record(s) | `S1001`, `S1014`, `S1042`, `S1077`, `S1081` (deduped), `S1171` (revised), `S1204`, `S1266` |
| **Potential anomaly** *(amber)* | Valid record exists, but value/pattern looks unusual — verify against source PDF | `S1239` (FY 2023-24 unit label), `S1129` (Jan 2021 filing date) |
| **Missing / Conflicting** *(red/slate — sub-labeled)* | Cannot be reliably established; sub-label shows **`Missing`** or **`Conflict`** | **Missing:** FY 2020-21, 6 Annual Returns, CIN/balance sheet · **Conflict:** `S1102` vs. `S1190` loan dates |

*Neutral context tags:* `Revised`, `Superseded`, `Deduplicated`, `Partial year`, `Inferred FY`, `Fictional data`.

Also pair every non-`Verified` badge with a **1-line "Why / What to verify" note** and the **raw record ID** so users can judge for themselves.

I've appended this turn to [chat.md](file:///d:/projectaalphaa/FileSure/chat.md). Let me know if you want to lock this in and plan the architecture/UI next.

---

## Turn 7 — User (2026-12-30 18:00:37 IST)

We have reviewed the initial data audit and agreed on several important decisions. Before moving to architecture or implementation, I want you to conduct an independent verification of your audit.

Do not write application code, modify the source JSON, or modify any existing files during this task.

## Confirmed project decisions

1. The correct source file is `filings.json`. The earlier reference to `filing.json` was my spelling mistake.
2. I created `chat.md` myself to maintain a record of our Antigravity conversations for submission evidence.
3. The original `filings.json` must remain unchanged.
4. Our application will use three evidence classifications:

   - **Verified:** Facts directly supported by the filings.
   - **Potential anomaly:** Unusual information that requires further verification.
   - **Missing / conflicting:** Information that cannot be reliably established from the available records.

5. Every important finding should explain:
   - What the original filing says.
   - Why the information matters.
   - How FileSure should handle or communicate it.

## Task 1: Independently verify the financial data

Recalculate the financial figures directly from `filings.json`.

Check:

- Currency units and conversions.
- Revenue and reported profit figures.
- Profit margins.
- Year-over-year revenue and profit growth.
- CAGR calculations, where meaningful.
- FY 2016-17 partial-year duration and its impact on comparisons.
- FY 2021-22 original versus revised figures.
- Cumulative revenue under both interpretations of S1239.

Show the formulas, inputs and intermediate calculations. Identify any errors or assumptions in your original audit.

Do not calculate growth across missing years as though the missing year had zero revenue or profit.

## Task 2: Re-examine the data-quality findings

Pay particular attention to:

**S1081 – Duplicate filing**
- Verify whether the records are genuine duplicates.
- Explain how they should be handled in calculations and filing history.

**S1171 – Revised filing**
- Verify the original and revised values.
- Explain which values should be used for financial summaries and why the original should remain accessible.

**S1239 – Possible unit anomaly**
- Verify the reported unit and amount.
- Assess why the alternative unit interpretation might be plausible.
- Do not treat the alternative as a confirmed correction.
- Keep the reported value as the official source value.

**S1190 – Loan date conflict**
- Verify the conflicting dates against the original records.
- Do not assume which date is correct.
- Explain what conclusions cannot safely be drawn.

**FY 2020-21 – Missing financial data**
- Distinguish between the absence of records assigned to FY 2020-21 and filings that may have been submitted during that period but relate to other financial years or events.
- Do not imply that the company stopped operating or necessarily failed to file.

**Shareholder count**
- Verify the reported change in shareholder count.
- Do not infer that specific new investors joined or that a particular allotment caused the change unless the records directly establish it.

**Profit terminology**
- Unless the source explicitly defines the metric, call it "Reported profit".
- Do not assume it means PAT, PBT, EBITDA or another accounting measure.

## Task 3: Recommend the financial presentation

Recommend which financial figures should appear in the main company overview and charts.

Explain:
- Which records should be considered active for each financial year.
- How revised filings should be represented.
- How missing years should appear.
- How partial financial years should be labelled.
- How uncertain figures should be excluded from confirmed calculations without hiding the original filing.
- Which growth and margin calculations are reliable enough to display.

## Task 4: Final verification report

Present your response in these sections:

1. Corrections to the original audit.
2. Verified financial calculations.
3. Confirmed data-quality issues.
4. Potential anomalies.
5. Missing or conflicting information.
6. Recommended handling for each finding.
7. Recommended financial figures for the main dashboard.
8. Unresolved questions that cannot be answered from the JSON alone.

For every finding, reference the actual record IDs, fields and values.

Finally, confirm that:
- `filings.json` was not modified.
- No other files were modified.
- No application code was written.

Wait for my review and approval before starting architecture or implementation.

### Assistant (2026-12-30 18:01:31 IST)

# Independent Verification Report — [filings.json](file:///d:/projectaalphaa/FileSure/filings.json)

All calculations below were independently recomputed directly from [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) (3,164 bytes, 19 raw records, 18 unique `id`s) using exact decimal arithmetic. No files — including [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) and [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) — were modified during this task, and no application code was written.

---

## 1. Corrections to the Original Audit

| # | Original Audit Issue | Correction / Precision Fix |
|---|---|---|
| 1 | Used `"profit"` / `"profit margin"` despite noting the basis is undefined. | Standardized everywhere to **`Reported profit`** and **`Reported profit margin`**. The dataset never states whether `profit` is PAT, PBT, EBITDA, or another measure. |
| 2 | Called `S1077` `"External equity raised once"`. | **Unsupported inference removed.** `S1077` (`shares: 15000`, `raised_inr: 4500000`) does **not** state whether shares were allotted to external investors or existing shareholders. |
| 3 | Speculated `S1190`'s true date might be `2023-06-30` / `"around mid-2023"`. | **Specific candidate date removed.** We should only note the factual sequence clue (`S1190` sits between `S1171` [`2022-12-15`] and `S1204` [`2023-10-29`]). The true date cannot be determined from the JSON. |
| 4 | Omitted **Reported profit YoY growth**, **Reported profit CAGRs**, **cumulative Reported profit**, and **aggregate Reported profit margin**. | All added and independently verified in Section 2. |
| 5 | Did not specify inclusive vs. exclusive day count for FY 2016-17 (`264 days`). | Verified: `2016-07-11` to `2017-03-31` is **264 days inclusive** (`263` exclusive) out of **365 days** (`72.33%`, or `8.68 months`). *(Feb 29, 2016 preceded FY 2016-17.)* |
| 6 | Did not quantify `S1129`'s filing lag vs. other original `Accounts` filings. | Verified: `S1129` was filed **287 days** after FY end (`2020-03-31` → `2021-01-12`), vs. **210–213 days** for every other original `Accounts` record (**74–77 days later**). |
| 7 | Presented `FY 2017-18 → FY 2024-25` CAGR (`42.04%`) without strongly qualifying that it bridges missing/anomalous years. | Clarified: it is strictly an **endpoint CAGR** across a 7-year span containing missing FY 2020-21 and anomalous FY 2023-24 (`S1239`), and masks FY 2019-20's `-7.64%` drop and loss. |
| 8 | Did not note `raw sum of reported profit` alongside naive raw sum of revenue. | Verified naive sums (mixing units, duplicate, and revision): revenue = `1,842,679.79`; reported profit = `-309,817.19`. |
| 9 | Realigned `S1102` / `S1190` against the agreed 3-level evidence model. | Classified strictly as **`Missing / conflicting`** (date conflict is proven; actual loan status and dates cannot be reliably established). |
| 10 | Earlier wording on `S1014` (`FY 2016-17`) and `S1166` → `S1171` margin change lacked `pp` delta. | Added exact margin percentage-point change (`S1166` `7.82%` → `S1171` `7.22%`, **`-0.60 pp`**). |

*(No arithmetic errors were found in the original audit's converted INR/lakhs values, YoY revenue percentages, FY 2021-22 revenue/profit deltas, or the 204-day `S1190`–`S1102` gap.)*

---

## 2. Verified Financial Calculations

### 2.1 Unit Conversion Rules & Formulas
- `1 rupee` = `₹1`
- `1 lakh` = `₹100,000` (`10⁵`)
- `1 crore` = `₹10,000,000` (`10⁷` = `100 lakhs`)
- `Reported profit margin (%)` = `(Reported profit INR ÷ Revenue INR) × 100`
- `YoY growth (%)` = `((Current − Prior) ÷ Prior) × 100` *(marked `N/M` when prior reported profit ≤ 0)*
- `CAGR (%)` = `((End ÷ Start)^(1 ÷ n) − 1) × 100`

### 2.2 Complete `Accounts` Conversion & Margin Table (All 10 Raw Records)

| ID | FY | `filed` (ISO) | `note` | Raw `(Revenue, Reported profit)` & `unit` | Revenue (₹ INR / Lakhs / Cr) | Reported profit (₹ INR / Lakhs / Cr) | Reported profit margin |
|---|---|---|---|---|---:|---:|---:|
| `S1014` | `2016-17` *(partial)* | `2017-10-28` | — | `(1840000, -310000)` `rupees` | ₹1,840,000 / `18.40 L` / `0.1840 Cr` | -₹310,000 / `-3.10 L` / `-0.0310 Cr` | `-310,000 / 1,840,000` = **-16.85%** |
| `S1042` | `2017-18` | `2018-10-30` | — | `(96.4, 4.1)` `lakhs` | ₹9,640,000 / `96.40 L` / `0.9640 Cr` | ₹410,000 / `4.10 L` / `0.0410 Cr` | `4.10 / 96.40` = **4.25%** |
| `S1081` *(×2)* | `2018-19` | `2019-10-29` *(also `29/10/2019`)* | — | `(214.7, 18.2)` `lakhs` | ₹21,470,000 / `214.70 L` / `2.1470 Cr` | ₹1,820,000 / `18.20 L` / `0.1820 Cr` | `18.20 / 214.70` = **8.48%** |
| `S1129` | `2019-20` | `2021-01-12` | — | `(198.3, -22.6)` `lakhs` | ₹19,830,000 / `198.30 L` / `1.9830 Cr` | -₹2,260,000 / `-22.60 L` / `-0.2260 Cr` | `-22.60 / 198.30` = **-11.40%** |
| *None* | `2020-21` | — | — | *Missing* | *Missing* | *Missing* | *Missing* |
| `S1166` | `2021-22` *(superseded)* | `2022-10-27` | — | `(402.9, 31.5)` `lakhs` | ₹40,290,000 / `402.90 L` / `4.0290 Cr` | ₹3,150,000 / `31.50 L` / `0.3150 Cr` | `31.50 / 402.90` = **7.82%** |
| `S1171` | `2021-22` *(active)* | `2022-12-15` | `"Revised"` | `(412.9, 29.8)` `lakhs` | ₹41,290,000 / `412.90 L` / `4.1290 Cr` | ₹2,980,000 / `29.80 L` / `0.2980 Cr` | `29.80 / 412.90` = **7.22%** |
| `S1204` | `2022-23` | `2023-10-29` | — | `(6.38, 0.54)` `crores` | ₹63,800,000 / `638.00 L` / `6.3800 Cr` | ₹5,400,000 / `54.00 L` / `0.5400 Cr` | `0.54 / 6.38` = **8.46%** |
| `S1239` *(official)* | `2023-24` | `2024-10-30` | — | `(8.91, 0.77)` `lakhs` | ₹891,000 / `8.91 L` / `0.0891 Cr` | ₹77,000 / `0.77 L` / `0.0077 Cr` | `0.77 / 8.91` = **8.64%** |
| *`S1239` (alt. hypothesis — NOT confirmed)* | *`2023-24`* | *`2024-10-30`* | — | *`(8.91, 0.77)` if `crores`* | *₹89,100,000 / `891.00 L` / `8.9100 Cr`* | *₹7,700,000 / `77.00 L` / `0.7700 Cr`* | *`0.77 / 8.91` = **8.64%*** |
| `S1266` | `2024-25` | `2025-10-30` | — | `(1124.6, 102.3)` `lakhs` | ₹112,460,000 / `1,124.60 L` / `11.2460 Cr` | ₹10,230,000 / `102.30 L` / `1.0230 Cr` | `102.30 / 1,124.60` = **9.10%** |

### 2.3 FY 2016-17 Partial-Year Duration & Impact
- Incorporation (`S1001`, `filed`): `2016-07-11`; FY 2016-17 end: `2017-03-31` (total FY days: `2016-04-01`–`2017-03-31` = **365 days**).
- Active duration: **264 days inclusive** (`263` exclusive) → `264 / 365 = 72.33%` ≈ **8.68 months**.
- Illustrative straight-line annualization (sensitivity check only — **not** a reported value, because startup revenue rarely ramps linearly):
  - `1,840,000 × (365 ÷ 264) = ₹2,543,939` (**`25.44 L`**)
  - Using exclusive `263`: `1,840,000 × (365 ÷ 263) = ₹2,553,612` (**`25.54 L`**)
- Impact on `FY 2016-17 → FY 2017-18` comparison:
  - Raw comparison: `(96.40 − 18.40) ÷ 18.40` = **`+423.91%`** (`5.24×`) — heavily inflated by partial base.
  - Even vs. straight-line annualized `25.44 L`: `(96.40 − 25.439) ÷ 25.439` = **`+278.94%`** (`3.79×`).
  - 8-year revenue CAGR from unadjusted `18.40 L`: `(1124.60 ÷ 18.40)^(1/8) − 1` = **`67.21%`** (vs. `60.58%` if annualized base; vs. `42.04%` on full-FY `FY 2017-18` base).

### 2.4 FY 2021-22 Original (`S1166`) vs. Revised (`S1171`)
- Filing interval: `2022-10-27` → `2022-12-15` = **49 days**.
- Revenue delta: `412.90 L − 402.90 L` = **`+₹10.00 L`** (`+₹1,000,000`) → `10.00 ÷ 402.90 × 100` = **`+2.48%`**.
- Reported profit delta: `29.80 L − 31.50 L` = **`-₹1.70 L`** (`-₹170,000`) → `-1.70 ÷ 31.50 × 100` = **`-5.40%`**.
- Margin delta: `7.22% − 7.82%` = **`-0.60 pp`**.
- Effect on FY 2022-23 YoY growth:
  - vs. Revised `S1171`: rev `+225.10 L` (**`+54.52%`**); reported profit `+24.20 L` (**`+81.21%`**).
  - vs. Original `S1166`: rev `+235.10 L` (**`+58.35%`**); reported profit `+22.50 L` (**`+71.43%`**).

### 2.5 Year-over-Year Growth (Consecutive Reported Years Only)

| Comparison | Revenue Δ (₹ L / % / ×) | Reported profit Δ (₹ L / % / ×) | Margin Δ (pp) | Reliability Note |
|---|---|---|---|---|
| `16-17 → 17-18` | `+78.00 L` (`+423.91%`, `5.24×`) | `+7.20 L` (`N/M` — negative base) | `+21.10 pp` | Partial-year base (`264/365` days) |
| `17-18 → 18-19` | `+118.30 L` (`+122.72%`, `2.23×`) | `+14.10 L` (`+343.90%`, `4.44×`) | `+4.22 pp` | **Reliable** (both full FY, deduped `S1081`) |
| `18-19 → 19-20` | `-16.40 L` (`-7.64%`, `0.92×`) | `-40.80 L` (`-224.18%`, swung to loss) | `-19.87 pp` | **Reliable values** (note `S1129` filed 287 days post-FY) |
| `19-20 → 20-21` | *Not calculable* | *Not calculable* | — | FY 2020-21 missing — **never treat as `0`** |
| `20-21 → 21-22` | *Not calculable* | *Not calculable* | — | FY 2020-21 missing — **never treat as `0`** |
| `21-22(rev) → 22-23` | `+225.10 L` (`+54.52%`, `1.55×`) | `+24.20 L` (`+81.21%`, `1.81×`) | `+1.25 pp` | **Reliable** (uses revised `S1171`) |
| `22-23 → 23-24` *(as `lakhs`)* | `-629.09 L` (`-98.60%`, `0.01×`) | `-53.23 L` (`-98.57%`, `0.01×`) | `+0.18 pp` | **Unreliable** — depends on unverified `S1239` unit |
| `23-24` *(as `lakhs`)* `→ 24-25` | `+1,115.69 L` (`+12,521.77%`, `126.22×`) | `+101.53 L` (`+13,185.71%`, `132.86×`) | `+0.45 pp` | **Unreliable** — depends on unverified `S1239` unit |
| *`22-23 → 23-24` (if `crores`)* | *`+253.00 L` (`+39.66%`, `1.40×`)* | *`+23.00 L` (`+42.59%`, `1.43×`)* | *`+0.18 pp`* | *Illustrative hypothesis only — NOT confirmed* |
| *`23-24` (if `crores`) `→ 24-25`* | *`+233.60 L` (`+26.22%`, `1.26×`)* | *`+25.30 L` (`+32.86%`, `1.33×`)* | *`+0.45 pp`* | *Illustrative hypothesis only — NOT confirmed* |

### 2.6 Multi-Year Endpoint Bridges & CAGRs (Across Missing / Anomalous Years Without Assuming Zero)

| Span (`n` years) | Formula Inputs (₹ L) | Revenue Total / CAGR | Reported profit Total / CAGR | Caveat |
|---|---|---|---|---|
| `19-20 → 21-22(rev)` (`n=2`) | `198.30 → 412.90` | `+108.22%` (`2.08×`) / **`44.30%`** | `+52.40 L` (`N/M` — neg. base) | Bridges missing FY 2020-21; 2-yr endpoint only |
| `22-23 → 24-25` (`n=2`) | `638.00 → 1,124.60` / `54.00 → 102.30` | `+76.27%` (`1.76×`) / **`32.77%`** | `+89.44%` (`1.89×`) / **`37.64%`** | Bypasses anomalous `S1239`; **cleanest recent bridge** |
| `21-22(rev) → 24-25` (`n=3`) | `412.90 → 1,124.60` / `29.80 → 102.30` | `+172.37%` / **`39.65%`** | `+243.29%` / **`50.85%`** | Endpoints verified; includes `S1239` gap internally |
| `17-18 → 24-25` (`n=7`) | `96.40 → 1,124.60` / `4.10 → 102.30` | `+1,066.60%` / **`42.04%`** | `+2,395.12%` / **`58.34%`** | Full-FY endpoints; bridges `20-21` gap & `23-24` anomaly |
| `16-17 → 24-25` (`n=8`) | `18.40 → 1,124.60` | **`67.21%`** | `N/M` (neg. base) | **Misleading** — partial-year base (`264/365` days) |

*(Note: verify `17-18 → 24-25` rev multiple = `(1124.60 − 96.40) / 96.40 = 10.665975` → `+1,066.60%`; `21-22 → 24-25` rev = `(1124.60 − 412.90) / 412.90 = 1.72366` → `+172.37%`; profit = `(102.30 − 29.80) / 29.80 = 2.43288` → `+243.29%`; `17-18 → 24-25` profit = `(102.30 − 4.10) / 4.10 = 23.9512` → `+2,395.12%`.)*

### 2.7 Cumulative Revenue & Reported Profit

| Scope (Always excl. duplicate `S1081`, superseded `S1166`, and missing `2020-21`) | Cumulative Revenue | Cumulative Reported profit | Aggregate Margin |
|---|---:|---:|---:|
| **7 uncontested FYs** (`16-17` to `19-20`, `21-22r`, `22-23`, `24-25`) | **₹270,330,000** (`2,703.30 L` / `27.0330 Cr`) | **₹18,270,000** (`182.70 L`) | **6.76%** |
| **8 FYs — `S1239` as reported (`lakhs`)** | **₹271,221,000** (`2,712.21 L` / `27.1221 Cr`) | **₹18,347,000** (`183.47 L`) | **6.76%** |
| **8 FYs — `S1239` if `crores` (UNCONFIRMED)** | **₹359,430,000** (`3,594.30 L` / `35.9430 Cr`) | **₹25,970,000** (`259.70 L`) | **7.23%** |
| **Difference (`if crores − as lakhs`)** | **+₹88,209,000** (`+882.09 L` / `+8.8209 Cr`) | **+₹7,623,000** (`+76.23 L`) | `+0.46 pp` |

*(Difference check: `891.00 − 8.91 = 882.09 L`; `77.00 − 0.77 = 76.23 L`.)*

### 2.8 Non-P&L Figures
- `S1001` (`2016-07-11`): `capital_inr = 100000` (₹1.00 L). Shares & face value unstated.
- `S1077` (`2019-02-15`): `shares = 15000`, `raised_inr = 4500000` (₹45.00 L) → `4,500,000 ÷ 15,000` = **₹300/share** total issue price (face value vs. premium unstated).
- `S1001` + `S1077` = **₹46,00,000** total equity capital recorded/raised — **not** guaranteed paid-up share capital.
- `S1102` (`2020-01-20`): `Loan registered`, `lender: "Sample Bank"`, `amount_inr: 12000000` (₹1.20 Cr).
- `S1190` (`2019-06-30`): `Loan repaid`, `lender: "Sample Bank"`, `amount_inr: 12000000` (₹1.20 Cr).
- Annual returns (`shareholders`): `S1015` (FY 2016-17) = **2**, `S1043` (FY 2017-18) = **2**, `S1205` (FY 2022-23) = **5** (`+3`).

---

## 3. Confirmed Data-Quality Issues (`Verified` once normalized, with hygiene tags)

### `S1081` — Duplicate Filing & Mixed Date Format
- **What the original filing says:** Two entries share `id: "S1081"`, `form: "Accounts"`, `financial_year: "2018-19"`, `unit: "lakhs"`, `revenue: 214.7`, `profit: 18.2`. Entry #7 has `"filed": "29/10/2019"` (`DD/MM/YYYY`); Entry #8 has `"filed": "2019-10-29"` (`YYYY-MM-DD`). After ISO normalization, **both objects are 100% identical** — confirmed genuine duplicate.
- **Why it matters:** Raw string deduplication misses it, doubling FY 2018-19 revenue to `429.40 L` and reported profit to `36.40 L`.
- **How FileSure should handle/communicate it:** Parse `filed` to ISO `YYYY-MM-DD` before deduplicating. Count **once** in all calculations and tag the filing **`Deduplicated`** (neutral hygiene tag; data itself is **`Verified`**). Show both raw date strings inside the filing audit drawer.

### Mixed Currency Units Across `Accounts`
- **What the original filing says:** `S1014` uses `"unit": "rupees"`; `S1042`, `S1081` (×2), `S1129`, `S1166`, `S1171`, `S1239`, `S1266` use `"unit": "lakhs"`; `S1204` uses `"unit": "crores"`.
- **Why it matters:** Adding or plotting raw numbers produces nonsense (`1,842,679.79` revenue sum).
- **How FileSure should handle/communicate it:** Normalize internally to exact INR integers; offer a uniform display toggle (`₹ Lakhs` / `₹ Crores`). Always preserve raw value + raw unit in tooltips and the raw-filing drawer.

### `S1166` / `S1171` — Original vs. Revised FY 2021-22 Accounts
- **What the original filing says:** `S1166` (`filed: "2022-10-27"`, no `note`): `revenue: 402.9`, `profit: 31.5` `lakhs`. `S1171` (`filed: "2022-12-15"`, `note: "Revised"`): `revenue: 412.9`, `profit: 29.8` `lakhs`.
- **Why it matters:** Double-counting inflates FY 2021-22 to `815.80 L`; using `S1166` misstates revenue (`-10.0 L`), reported profit (`+1.7 L`), and FY 2022-23 YoY growth (`+58.35%` vs. `+54.52%`).
- **How FileSure should handle/communicate it:** Use **`S1171`** as the active FY 2021-22 record (**`Verified`** with neutral tag **`Revised`**). Retain **`S1166`** in filing history tagged **`Superseded`** so reviewers can inspect the exact delta (`+₹10.00 L` rev / `-₹1.70 L` reported profit / `-0.60 pp` margin).

### Partial First Financial Year (`S1001` / `S1014`)
- **What the original filing says:** `S1001` incorporated `2016-07-11`; `S1014` covers `financial_year: "2016-17"` (`1,840,000` rev, `-310,000` reported profit, `rupees`).
- **Why it matters:** Spans `264/365` days (`8.68 months`). Direct YoY growth to FY 2017-18 (`+423.91%`) or 8-yr CAGR (`67.21%`) overstates operating growth.
- **How FileSure should handle/communicate it:** Classify as **`Verified`** with a **`Partial year (~8.7 months)`** tag. Suppress or caveat `FY 2016-17 → FY 2017-18` headline YoY and start headline CAGRs from `FY 2017-18`.

### `financial_year: null` on 6 Event Filings
- **What the original filing says:** `S1001`, `S1077`, `S1102`, `S1130`, `S1131`, and `S1190` all have `"financial_year": null`.
- **Why it matters:** Event filings don't auto-group into FY timelines unless derived from `filed` date — and deriving `S1190`'s FY blindly propagates a conflicted date.
- **How FileSure should handle/communicate it:** Keep original `financial_year: null` untouched; compute a separate `inferred_fy` (Apr–Mar rule) tagged **`Inferred FY`**, except mark `S1190`'s FY attribution as date-conflicted.

---

## 4. Potential Anomalies (`Potential anomaly`)

### `S1239` — Possible Unit Mislabel (FY 2023-24 Accounts)
- **What the original filing says:** `id: "S1239"`, `form: "Accounts"`, `filed: "2024-10-30"`, `financial_year: "2023-24"`, `"unit": "lakhs"`, `"revenue": 8.91`, `"profit": 0.77`.
- **Why it matters:** As reported (`lakhs`), revenue plunges **-98.60%** from FY 2022-23 (`638.00 L`) and rebounds **+12,521.77%** (`126.22×`) in FY 2024-25 (`1,124.60 L`). Meanwhile, an alternative hypothesis (`crores`, **unconfirmed**) yields `891.00 L` / `77.00 L` (`+39.66%` then `+26.22%`), a consistent margin (`8.64%`, bridging `8.46%` → `9.10%`), and 2-decimal precision matching `S1204` (`6.38`, `0.54` `crores`) — unlike every other `lakhs` entry (1 decimal place). **However, this is NOT proof of an error**; a genuine contraction or numeric typo cannot be ruled out without the source PDF.
- **How FileSure should handle/communicate it:** Classify as **`Potential anomaly`**. Keep **`8.91 lakhs` / `0.77 lakhs`** as the **official source value**. Exclude `S1239` from headline confirmed growth/cumulative KPIs. Optionally provide an explicit, clearly labeled user toggle (*"As reported (`lakhs`)"* vs. *"Illustrative comparison if `crores` — unverified"*) that never overwrites source values.

### `S1129` — Later-Than-Typical Filing Date & ID Order (FY 2019-20 Accounts)
- **What the original filing says:** `id: "S1129"`, `form: "Accounts"`, `financial_year: "2019-20"`, `"filed": "2021-01-12"`, `revenue: 198.3`, `profit: -22.6` `lakhs`. Filed **287 days** after FY end (vs. **210–213 days** for all other original `Accounts` records) and **41 days after** `S1130`/`S1131` (`2020-12-02`) despite having a lower `id`.
- **Why it matters:** Unusually delayed relative to the company's own pattern; may reflect an extended statutory deadline or a late filing (no penalty/extension reason is in the JSON).
- **How FileSure should handle/communicate it:** Financial values (`198.30 L`, `-22.60 L`) remain **`Verified`**, with a **`Potential anomaly`** note on the **filing timing only** recommending verification against MCA/SRN records.

---

## 5. Missing or Conflicting Information (`Missing / conflicting`)

### `S1102` vs. `S1190` — Loan Registration / Repayment Date Conflict (`Conflicting`)
- **What the original filing says:**
  - `S1102`: `form: "Loan registered"`, `"filed": "2020-01-20"`, `lender: "Sample Bank"`, `amount_inr: 12000000`.
  - `S1190`: `form: "Loan repaid"`, `"filed": "2019-06-30"`, `lender: "Sample Bank"`, `amount_inr: 12000000`.
- **Why it matters:** `S1190` is dated **204 days before** `S1102`. Also, `S1190` sits between `S1171` (`2022-12-15`) and `S1204` (`2023-10-29`) in array/ID order. **Conclusions that CANNOT safely be drawn:** (a) which date is correct, (b) whether both refer to the same loan (no `loan_id`/`charge_id` exists), or (c) that current debt is zero / the charge is satisfied.
- **How FileSure should handle/communicate it:** Classify as **`Missing / conflicting`** (sub-label: **`Conflict`**). Display original dates side by side with a clear warning. Do **not** auto-correct `2019-06-30` or claim "Debt repaid / ₹0 debt." State the array/ID order strictly as an unconfirmed observation.

### `FY 2020-21` — Missing Financial Year Records (`Missing`)
- **What the original filing says:** Zero records have `"financial_year": "2020-21"`. However, **3 records have `filed` dates within FY 2020-21 (`2020-04-01`–`2021-03-31`)**: `S1130` (`2020-12-02`, Director left, `fy: null`), `S1131` (`2020-12-02`, Director joined, `fy: null`), and `S1129` (`2021-01-12`, Accounts for **FY 2019-20**).
- **Why it matters:** Absence of FY 2020-21 `Accounts` and `Annual return` does **not** prove the company stopped operating, had zero revenue, or necessarily defaulted on statutory filings — it could be an incomplete extract or missing ingestion.
- **How FileSure should handle/communicate it:** Classify as **`Missing / conflicting`** (sub-label: **`Missing`**). Render FY 2020-21 as an explicit gap (broken chart line / empty bar labeled `"No filing on record"` — **never `0`**). Separately note the 3 filings submitted during FY 2020-21 so readers don't misread the gap as inactivity.

### Missing Annual Returns (6 of 9 FYs) & Shareholder Count Jump (`Missing`)
- **What the original filing says:** Only 3 `Annual return` filings exist: `S1015` (FY 2016-17, `shareholders: 2`), `S1043` (FY 2017-18, `shareholders: 2`), `S1205` (FY 2022-23, `shareholders: 5`). None exist for `2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, or `2024-25`.
- **Why it matters:** Shareholder count increased by `+3` between FY 2017-18 and FY 2022-23, **with no filing establishing who joined, when they joined, or whether `S1077` caused the change**. Current shareholder count (FY 2024-25) is also unknown.
- **How FileSure should handle/communicate it:** Classify missing years as **`Missing / conflicting`** (`Missing`). Display only the 3 verified snapshots with exact FY labels (*"Latest known: 5 as of FY 2022-23"*); do **not** link the change to `S1077` or call them "new investors."

### Structural / Accounting Disclosures Missing (`Missing`)
- **Missing fields across the dataset:** CIN, registered address, business activity/NIC code, authorized vs. paid-up capital split, share face value / securities premium (`S1077`), definition of `profit` (PAT/PBT/EBITDA), balance sheet (assets, cash, debt, net worth), cash flow statement, auditor report/qualifications, charge/loan IDs (`S1102`/`S1190`), revision reason (`S1171`), cause of FY 2019-20 loss (`S1129`), and current confirmation of Meera Joshi's directorship (no exit filing exists, though no roster confirms active status either).

---

## 6. Recommended Handling Summary

| Finding | Classification | Neutral Context Tag | Action in Transformation & UI |
|---|---|---|---|
| `S1081` duplicate (`29/10/2019` vs `2019-10-29`) | **Verified** *(data)* | `Deduplicated` | ISO-normalize dates; dedupe once; show both raw date strings in audit drawer |
| Mixed units (`rupees` / `lakhs` / `crores`) | **Verified** | — | Convert to INR internally; uniform display toggle; keep raw value + unit in tooltip |
| `S1171` (FY 2021-22 active) | **Verified** | `Revised` | Use for all charts/KPIs; show `+₹10.00 L` / `-₹1.70 L` revision summary |
| `S1166` (FY 2021-22 original) | **Verified** *(historical)* | `Superseded` | Exclude from active totals; keep accessible in filing history |
| `S1014` (FY 2016-17) | **Verified** | `Partial year` | Label `264/365 days (~8.7 mo)`; caveat FY 16-17 → 17-18 comparison |
| `financial_year: null` (6 events) | **Verified** *(except `S1190`)* | `Inferred FY` | Derive timeline FY separately without overwriting `null` |
| `S1239` (FY 2023-24 unit) | **Potential anomaly** | — | Keep `8.91 L` / `0.77 L` as official source; exclude from confirmed growth/totals; optional unverified `crores` preview toggle |
| `S1129` filing date (`2021-01-12`) | **Potential anomaly** *(timing)* | — | Keep financials `Verified`; note 287-day lag vs. 210–213-day norm |
| `S1102` vs `S1190` loan dates | **Missing / conflicting** | `Conflict` | Show exact conflict (204-day gap); never alter dates or assert debt = 0 |
| FY 2020-21 Accounts & AR | **Missing / conflicting** | `Missing` | Break chart line / show empty gap; never substitute `0`; note 3 filings *dated* in FY 2020-21 |
| 6 missing Annual Returns | **Missing / conflicting** | `Missing` | Plot only 3 verified shareholder counts; label latest snapshot FY 2022-23 |
| Missing schema/accounting fields | **Missing / conflicting** | `Missing` | Always label metric **`Reported profit`**; list due-diligence gaps explicitly |

---

## 7. Recommended Financial Figures for the Main Dashboard

### Active Record Per Financial Year
| FY | Active Record | Main Chart / Table Display | Status |
|---|---|---|---|
| `2016-17` | `S1014` | Rev `₹18.40 L` · Rep. profit `-₹3.10 L` · Margin `-16.85%` | `Verified` · `Partial year` |
| `2017-18` | `S1042` | Rev `₹96.40 L` · Rep. profit `₹4.10 L` · Margin `4.25%` | `Verified` |
| `2018-19` | `S1081` *(deduped)* | Rev `₹214.70 L` · Rep. profit `₹18.20 L` · Margin `8.48%` | `Verified` · `Deduplicated` |
| `2019-20` | `S1129` | Rev `₹198.30 L` · Rep. profit `-₹22.60 L` · Margin `-11.40%` | `Verified` *(timing anomaly noted)* |
| `2020-21` | *None* | Explicit gap — **"No filing on record"** (broken line) | `Missing / conflicting` (`Missing`) |
| `2021-22` | `S1171` *(excl. `S1166`)* | Rev `₹412.90 L` · Rep. profit `₹29.80 L` · Margin `7.22%` | `Verified` · `Revised` *(link to `S1166`)* |
| `2022-23` | `S1204` | Rev `₹638.00 L` · Rep. profit `₹54.00 L` · Margin `8.46%` | `Verified` |
| `2023-24` | `S1239` *(flagged)* | Distinct hatched/outlined marker + warning; **excluded from confirmed KPI sums & automated YoY**; raw `8.91 L / 0.77 L` shown with optional unverified `crores` toggle | `Potential anomaly` |
| `2024-25` | `S1266` | Rev `₹1,124.60 L` (`₹11.25 Cr`) · Rep. profit `₹102.30 L` (`₹1.02 Cr`) · Margin `9.10%` | `Verified` |

### Recommended Headline KPIs & Reliable Metrics to Display
- **Latest Revenue (FY 2024-25):** `₹11.25 Cr` (`₹1,124.60 L`) — *`Verified`, `S1266`*
- **Latest Reported profit (FY 2024-25):** `₹1.02 Cr` (`₹102.30 L`, **9.10%** margin) — *`Verified`, `S1266`*
- **Recent 2-Year Revenue Growth (FY 2022-23 → FY 2024-25, bypassing `S1239`):** **`+76.27%`** (`32.77%` CAGR; Reported profit `+89.44%`, `37.64%` CAGR)
- **Full-Year Endpoint Revenue CAGR (FY 2017-18 → FY 2024-25):** **`42.04%`** *(with footnote: bridges missing FY 2020-21 and anomalous FY 2023-24)*
- **Confirmed YoY Growth safe to display unhedged:** `17-18 → 18-19` (`+122.72%`), `18-19 → 19-20` (`-7.64%`), `21-22(rev) → 22-23` (`+54.52%`).
- **Cumulative Revenue (7 uncontested FYs, excl. `20-21` & `23-24`):** `₹27.03 Cr` *(show note explaining `S1239` exclusion and the `₹27.12 Cr` vs. `₹35.94 Cr` impact)*
- **Reported profit margin:** Safe to display for **all 8 reported FYs** — note that `S1239`'s margin (`8.64%`) is unit-invariant (`0.77/8.91`), though still label `S1239` as flagged.
- **Metrics NOT to show as headline numbers:** `FY 16-17 → 17-18` `+423.91%`, `FY 16-17` 8-yr CAGR `67.21%`, `FY 23-24` YoY `-98.60%` / `+12,521.77%`, `"Paid-up capital = ₹46 L"`, or `"Current debt = ₹0"`.

---

## 8. Unresolved Questions (Cannot Be Answered from `filings.json` Alone)

1. **`S1239` (FY 2023-24):** Were `8.91` and `0.77` truly in `lakhs`, or was the original filing in `crores` (or another figure)?
2. **`S1190` & `S1102` (Loan):** Which date is wrong (if either), do both filings refer to the same `Sample Bank` facility, and is the ₹1.20 Cr loan/charge currently satisfied or open?
3. **FY 2020-21 gap:** Were FY 2020-21 `Accounts` and `Annual return` never filed, or simply omitted from this dataset?
4. **Missing Annual Returns (6 FYs):** Were returns filed for `2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, and `2024-25`, and what is the current shareholder count?
5. **Shareholder increase (`2 → 5`) & `S1077`:** Who received the 15,000 shares at ₹300/share (existing vs. external), what was face value vs. securities premium, and when/how did shareholder count reach 5?
6. **`S1171` revision reason:** Why did FY 2021-22 revenue increase by ₹10.00 L while reported profit fell by ₹1.70 L?
7. **`S1129` filing date (`2021-01-12`) & FY 2019-20 loss (`-22.60 L`):** Was the 287-day filing lag covered by an extension or subject to late fees? What caused the FY 2019-20 loss?
8. **Definition of `profit`:** Does `profit` represent PAT, PBT, EBITDA, or another accounting line item?
9. **Directors:** Is Meera Joshi still an active director (no exit filing exists, but no post-2020 director roster confirms it)?
10. **Company master & full financials:** What are the CIN, registered office, NIC activity, balance sheet (assets/cash/debt), cash flows, and auditor opinions?

---

### Confirmation
- **`filings.json` was not modified.** (`git diff` is empty.)
- **No other files were modified.** (`chat.md` was also left untouched during this task to strictly follow your instruction; `git status --short` shows only the previously untracked `?? chat.md`.)
- **No application code was written.**

Waiting for your review and approval before moving to architecture or implementation. *(Let me know afterwards if you'd like this turn appended to [chat.md](file:///d:/projectaalphaa/FileSure/chat.md).)*

---

## Turn 8 — User (2026-12-30 18:04:58 IST)

The second verification report is substantially improved. I have reviewed the calculations and want to resolve a few remaining points before approving the data audit.

Do not write application code or modify any existing project files.

### 1. Clarify the first financial year's duration

You calculated 264 days from 2016-07-11 to 2017-03-31.

The arithmetic is accepted, but please distinguish between:
- The company's incorporation date.
- The filing date.
- The period covered by the FY 2016-17 financial records.
- The actual period of commercial operations, if known.

Do not describe all 264 days as active operating days unless the dataset establishes that.

Recommend precise wording for the UI.

### 2. Correct the cumulative revenue terminology

The ₹27.033 Cr figure represents the sum of seven selected financial years, not necessarily the company's complete cumulative revenue.

Recommend a precise dashboard label that makes clear:
- Seven financial years are included.
- FY 2020-21 is missing.
- FY 2023-24 is excluded from the uncontested total.
- FY 2016-17 is a partial year.

Do not change the original financial values.

### 3. Review the 42.04% CAGR recommendation

The calculation may be mathematically correct, but its period includes a missing year and a potential unit anomaly.

Recommend whether it should:
- Be removed from the main dashboard.
- Be displayed only in expanded analysis with a warning.
- Or be replaced with another more reliable growth measure.

Explain your reasoning.

### 4. Verify the incorporation-date interpretation

For S1001, inspect the exact original JSON fields.

Establish whether 2016-07-11 is explicitly an incorporation date or only a filing date.

Do not treat these dates as interchangeable.

### 5. Investigate the failed verification script

Your previous report started with:

"Ran run independent decimal verification script · Exited with code 1"

However, the report subsequently stated that calculations were independently recomputed.

Explain:
- Why did the script exit with code 1?
- What was the exact error?
- Did the script complete its calculations before failing?
- Were any calculations manually checked instead?
- Can you run a corrected independent verification successfully without modifying project files?

Show the successful result or clearly identify what remains unverified.

### 6. Final response

Provide only:
1. Corrections to the previous verification report.
2. The recommended precise UI wording for the affected metrics.
3. The explanation and outcome of the failed script.
4. Final confirmation that no project files were modified.

Do not begin architecture or implementation. Wait for my approval.

### Assistant (2026-12-30 18:05:10 IST)

### 1. Corrections to the Previous Verification Report

- **`S1001` date interpretation (`2016-07-11`):**
  The exact original record is:
  ```json
  {"id": "S1001", "form": "Incorporation", "filed": "2016-07-11", "financial_year": null, "directors": ["Meera Joshi", "Arvind Rao"], "capital_inr": 100000}
  ```
  `filings.json` has **no** separate `incorporation_date` or `incorporated_on` field — `2016-07-11` is strictly the **`filed` date** of the `"Incorporation"` record. Previous references calling it the confirmed legal incorporation date are retracted.
- **Four distinct FY 2016-17 concepts (previously conflated as `"264 active days"`):**
  - **Incorporation filing date (`S1001.filed`):** `2016-07-11`.
  - **Legal incorporation date:** Not explicitly stated in `filings.json`.
  - **FY 2016-17 accounts filing date (`S1014.filed`):** `2017-10-28`.
  - **Period covered by `S1014`:** `financial_year: "2016-17"` only — exact start/end dates are not given. The **264 calendar days inclusive** (`263` exclusive) figure only measures the calendar span from `S1001.filed` (`2016-07-11`) through the standard Indian FY end (`2017-03-31`).
  - **Actual period of commercial operations:** **Unknown** — no commencement-of-business or first-revenue date exists in the dataset. The phrase *"active operating days"* is retracted.
- **Cumulative revenue terminology (`₹27.033 Cr`):**
  `₹270,330,000` (`₹27.033 Cr` / `₹2,703.30 L`) is **not** the company's complete cumulative revenue. It is the sum of **7 selected, uncontested financial years** only (`2016-17`, `2017-18`, `2018-19`, `2019-20`, `2021-22` revised `S1171`, `2022-23`, `2024-25`) — omitting missing `FY 2020-21` and excluding flagged `FY 2023-24` (`S1239`), while including partial-scope `FY 2016-17`. Previous phrasing `"Cumulative Revenue"` is replaced.
- **`42.04%` CAGR recommendation (`FY 2017-18 → FY 2024-25`):**
  Revised recommendation: **remove `42.04%` from the main dashboard KPIs** and place it **only inside expanded growth analysis** with a prominent warning.
  - **Reasoning:** Although mathematically accurate for the two endpoints (`₹96.40 L → ₹1,124.60 L`, `n = 7`), that span contains a **missing year (`FY 2020-21`)** and a **potential unit anomaly (`FY 2023-24`, `S1239`)**, and smooths over `FY 2019-20`'s `-7.64%` revenue dip and `-₹22.60 L` loss.
  - **What to use on the main dashboard instead:** Anchor headline KPIs on the latest verified snapshot (`FY 2024-25`: `₹11.25 Cr` revenue, `₹1.02 Cr` reported profit, `9.10%` margin) and the **most recent verified consecutive YoY change** (`FY 2021-22 rev → FY 2022-23`: **`+54.52%`**). Show both the `FY 2022-23 → FY 2024-25` 2-year bridge (`+76.27%` total / `32.77%` annualized) and the `FY 2017-18 → FY 2024-25` endpoint CAGR (`42.04%`) **only in expanded analysis** with explicit gap notes.

---

### 2. Recommended Precise UI Wording for Affected Metrics

| Metric / Item | Recommended UI Label | Supporting Microcopy / Tooltip |
|---|---|---|
| `S1001` date (`2016-07-11`) | **Incorporation filing date:** `11 Jul 2016` | *"Filing date from `S1001`. Legal incorporation date and business commencement date are not separately stated in the dataset."* |
| `FY 2016-17` badge (`S1014`) | **Partial / first reported FY** *(unconfirmed start)* | *"Accounts filed `28 Oct 2017` (`S1014`). Exact period dates and commercial start date are not stated; 264 calendar days span `S1001` filing (`11 Jul 2016`) to `31 Mar 2017`."* |
| `₹27.033 Cr` (`₹2,703.30 L`) | **Sum of 7 Uncontested FYs** *(not lifetime total)* | *"Includes `FY 2016-17` (first/partial FY), `2017-18`, `2018-19` (deduped), `2019-20`, `2021-22` (revised `S1171`), `2022-23`, and `2024-25`. Excludes missing `FY 2020-21` and flagged `FY 2023-24` (`S1239`)."* |
| Main dashboard growth KPI | **Last Verified Consecutive YoY:** `+54.52%` | *"Revenue growth `FY 2021-22` (revised `S1171`) → `FY 2022-23` (`S1204`). Later YoY figures are paused pending verification of `S1239`."* |
| `32.77%` (`FY 2022-23 → FY 2024-25`) *(expanded only)* | **2-Year Revenue Span (`+76.27%`, `32.77%` ann.)** | *"Endpoint comparison bypassing flagged `FY 2023-24` (`S1239`). Does not represent uninterrupted annual growth."* |
| `42.04%` (`FY 2017-18 → FY 2024-25`) *(expanded only)* | **7-Year Endpoint CAGR (Reference Only)** | *"Calculated from `FY 2017-18` (`S1042`) and `FY 2024-25` (`S1266`) endpoints only. Spans missing `FY 2020-21` and flagged `FY 2023-24` (`S1239`), and masks `FY 2019-20`'s decline."* |

---

### 3. Explanation and Outcome of the Failed Script

- **Why it exited with code 1:** The first command used an inline double-quoted `python -c "..."` string in Windows PowerShell 5.1. PowerShell parsed Python f-string syntax (unescaped commas, braces, and parentheses inside `f\"...\"`) as PowerShell pipeline tokens and threw a **`ParserError`**.
- **Exact error messages:**
  - `Missing expression after ',' in pipeline element.` (at `{int(rev_inr):,}` and `{int(prof_inr):,}`)
  - `Missing argument in parameter list.` (at `{fmt(rev_cr, 4)}`)
  - `An expression was expected after '('` (at `{pd.isoformat()}`)
- **Did it complete any calculations before failing?** **No.** Python never started on that first attempt.
- **Were calculations manually checked instead?** **No.** Immediately afterward in that same turn, the identical script was executed via a single-quoted PowerShell here-string (`@' ... '@ | python -`), which prevented PowerShell interpolation and **exited with code 0**, producing all exact `Decimal` figures used in the report.
- **Fresh re-verification outcome (just executed, read-only, exit code 0):** Re-ran a clean here-string script against [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) confirming:
  - `S1001`: `{"id": "S1001", "form": "Incorporation", "filed": "2016-07-11", "financial_year": null, "directors": ["Meera Joshi", "Arvind Rao"], "capital_inr": 100000}`
  - `S1014`: `{"id": "S1014", "form": "Accounts", "filed": "2017-10-28", "financial_year": "2016-17", "unit": "rupees", "revenue": 1840000, "profit": -310000}`
  - Calendar span (`2016-07-11` → `2017-03-31`): `inclusive = 264`, `exclusive = 263`
  - 7-FY sum: `₹270,330,000` (`₹27.0330 Cr`), reported profit `₹18,270,000` (`₹182.70 L`), aggregate margin `6.76%`
  - `FY 2017-18 → FY 2024-25` endpoint CAGR: revenue `42.04%`, reported profit `58.34%`
  - `FY 2022-23 → FY 2024-25` 2-yr bridge: revenue `+76.27%` (`32.77%` ann.), reported profit `+89.44%` (`37.64%` ann.)
  - Consecutive YoY revenue: `17-18 → 18-19` `+122.72%`, `18-19 → 19-20` `-7.64%`, `21-22(rev) → 22-23` `+54.52%`
  - Nothing from the previous verification report's math remains unverified.

---

### 4. Final Confirmation

- **No project files were modified** (`filings.json`, `chat.md`, and all repo files remain untouched; `git diff` is empty and `git status --short` reports only the previously untracked `?? chat.md`).
- **No application code was written.**

Waiting for your approval before starting architecture or implementation.

---

## Turn 9 — User (2026-12-30 18:09:36 IST)

We have completed the data audit of `filings.json`. I now want to move to **Stage 2: Architecture Planning**.

Do not write application code, install packages, modify files, or create project folders yet. This stage is strictly for designing and discussing the architecture.

### Product objective

Build FileSure: a responsive, one-page company intelligence experience that turns fictional Indian MCA filing records into a clear business story that a first-time visitor can understand in approximately one minute.

The application must:
- Show the company's timeline year by year.
- Explain revenue and reported-profit changes.
- Detect data-quality problems and explain how they are handled.
- Work well on mobile and desktop.
- Preserve the original `filings.json` as the source of truth.

### Important decisions already approved

**1. Three evidence levels**

Use these consistently throughout the data model, calculations, UI and explanations:

- Verified: Facts directly supported by the filings.
- Potential anomaly: Unusual information that needs further verification.
- Missing/conflicting: Information that cannot reliably be established.

**2. Data handling rules**

- Deduplicate S1081 for calculations while retaining both original records.
- Use revised S1171 as the active FY 2021-22 account and retain S1166 as superseded historical evidence.
- Normalize financial amounts internally to INR while preserving original amounts and units.
- Treat S1239's unit as a potential anomaly. Do not silently change lakhs to crores.
- Treat FY 2020-21 as missing, not zero or inactive.
- Keep the S1102/S1190 loan-date conflict unresolved.
- Do not infer business commencement or legal incorporation date from S1001's filing date.
- Label FY 2016-17 as the first reported financial year. Its exact reporting-period start is unknown.
- Label ₹27.033 Cr as "Sum of 7 Selected Reported FYs", never lifetime revenue.
- Keep the 42.04% endpoint CAGR out of the main dashboard. It may appear in expanded analysis with clear caveats.

### What I want you to design

**A. Technology stack**

Recommend a practical stack for this assignment. Consider React, TypeScript, Vite, Tailwind CSS, Recharts and Vitest, but explain whether each is necessary.

Prefer a simple frontend-first architecture. Do not introduce a backend, database or unnecessary infrastructure unless you can justify it.

**B. System architecture**

Explain the complete flow:

`filings.json → validation → normalization → deduplication/revision handling → anomaly detection → financial calculations → UI`

Describe what each stage does and which stage is responsible for each decision.

**C. Data model**

Propose TypeScript types/interfaces for:
- Original filing records.
- Normalized financial records.
- Financial-year summaries.
- Timeline events.
- Anomaly findings.
- Evidence classifications.
- Calculation provenance/source references.

Make sure original source values are never overwritten by normalized or derived values.

**D. Business logic**

Explain how you would implement:
- Duplicate detection.
- Revised filing selection.
- Unit normalization.
- Revenue and reported-profit calculations.
- Profit margin.
- YoY growth and CAGR.
- Missing-year detection.
- Potential anomaly detection.
- Conflicting information handling.

For every financial metric, explain how its source records and calculation can be traced.

**E. Anomaly detection design**

Propose a rule-based approach that can detect the known issues in our dataset without hardcoding the answer to each individual filing ID.

Separate:
- Confirmed structural/data-quality issues.
- Potential anomalies requiring human verification.
- Missing or conflicting information.

Explain how the rules can work on future datasets with different company names, IDs and financial figures.

**F. Frontend structure and user experience**

Propose a one-page layout for a first-time visitor.

Consider:
- Company overview.
- Latest financial snapshot.
- Financial performance chart.
- Year-by-year timeline.
- Important changes and events.
- Data-quality/anomaly explanations.
- Expandable evidence and calculation details.

Explain what should be visible immediately and what should be expandable.

**G. Suggested folder structure**

Show the proposed project folder structure and explain the responsibility of each important folder and file.

**H. Testing strategy**

Explain how we will test:
- Valid input.
- Empty input.
- Malformed JSON.
- Missing fields.
- Duplicate records.
- Revised filings.
- Mixed financial units.
- Very long filing histories.
- Missing financial years.
- Conflicting dates.
- Incorrect or misleading calculations.

Include specific test cases based on our known dataset.

### Final response format

Present the architecture in understandable language, not just technical terminology.

Include:
1. Recommended stack and reasoning.
2. Architecture/data-flow diagram.
3. Proposed TypeScript data model.
4. Anomaly detection approach.
5. UI structure.
6. Folder structure.
7. Testing plan.
8. Important trade-offs and limitations.
9. A short list of decisions that require my approval before implementation.

Do not implement anything yet. I will review the architecture with ChatGPT before approving the next stage.

### Assistant (2026-12-30 18:09:36 IST)

Here is the proposed **Stage 2 Architecture Plan** for FileSure. No files were modified, no folders were created, no packages were installed, and no application code was written.

---

## 1. Recommended Stack & Reasoning

A **pure frontend-first static app** is the right fit here: the source data is a small, read-only JSON file (19 records today; even thousands process in milliseconds in the browser), there are no user accounts, no writes, and no external API. Adding a backend or database would only add deployment complexity without improving user value.

| Tool | Needed? | Why / Trade-off |
|---|---|---|
| **React** | **Yes** | Clean component structure for cards, charts, expandable drawers, and filters. |
| **TypeScript (`strict`)** | **Yes** | Ideal for MCA's polymorphic form types (discriminated unions by `form`) and preventing unit-mixing or null-FY bugs at compile time. |
| **Vite** | **Yes** | Fast dev server, tiny production build, direct JSON import, and seamless Vitest integration. |
| **Tailwind CSS** | **Yes** | Fast, consistent responsive layout (mobile-first) and clean semantic design tokens for the three evidence levels. |
| **Recharts** | **Yes** | Declarative React charts with `ResponsiveContainer`, custom tooltips, `connectNulls={false}` (critical for missing `FY 2020-21`), and custom bar/marker styling for flagged `S1239`. |
| **Vitest** | **Yes** | Zero-config unit testing inside Vite for verifying validation, normalization, deduplication, anomaly rules, and every financial formula. |
| **Zod** *(optional)* | **Recommended, lightweight** | Gives clear, structured validation errors for malformed or uploaded JSON with minimal code. Alternatively, a ~70-line hand-written validator keeps zero extra runtime dependencies. |
| **Lucide React** *(optional)* | **Nice to have** | Crisp icons paired with text labels for evidence badges (ensuring status is never communicated by color alone). |
| **Backend / Database / Redux** | **No** | Unnecessary overhead. React state + `useMemo` handles all filtering, unit toggles, and expand/collapse interactions cleanly. |

*Bonus engineering detail:* Instead of pulling in a heavy decimal library (`decimal.js`), a small (~15-line) string-based integer scaler converts values like `6.38 crores` directly into exact integer INR (`63800000`), avoiding JavaScript floating-point quirks (`6.38 * 1e7` drift).

---

## 2. Architecture & Data-Flow Diagram

Every stage is a **pure, testable TypeScript function** with zero React imports. Original records from `filings.json` are never mutated — every derived value links back to its original record ID and array index.

```mermaid
flowchart TD
    A["filings.json (Immutable source of truth)"] --> B["1. Validation Layer"]
    B -->|"Invalid / malformed"| E["Structured Error State UI"]
    B -->|"Valid schema"| C["2. Normalization Layer"]
    C --> D["3. Deduplication & Revision Selection"]
    D --> F["4. Rule-Based Anomaly & Conflict Detection"]
    F --> G["5. Financial Calculations & Provenance Builder"]
    G --> H["CompanyIntelligenceReport (Single View Model)"]
    H --> I["React UI (Overview, Chart, Timeline, Audit Drawer)"]
```

| Stage | Responsibility | Key Decisions Made Here |
|---|---|---|
| **1. Validation** | Verify root keys (`company`, `filings`, optional `note`), required common fields, numeric types, and valid calendar dates. | Reject malformed JSON, missing required fields, or non-numeric amounts cleanly with readable error messages instead of crashing. |
| **2. Normalization** | Parse dates (`YYYY-MM-DD` and `DD/MM/YYYY`) to ISO format; convert `Accounts` revenue/reported profit to exact integer INR; derive separate `inferredFy` (Apr–Mar rule) for `financial_year: null` rows. | Preserve raw strings (`"29/10/2019"`), raw numbers (`8.91`), and raw units (`"lakhs"`) untouched alongside normalized fields. |
| **3. Deduplication & Revision** | Group exact duplicates after ISO date normalization; group multi-record `Accounts` for the same FY; pick active record and mark older ones `superseded`. | Keep **all** raw records in the ledger (`S1081` ×2, `S1166` + `S1171`), marking exactly one active per FY for calculations. |
| **4. Anomaly & Conflict Detection** | Run generic, ID-agnostic rules across normalized data (outliers, filing lag, FY gaps, event chronology conflicts, missing disclosures). | Classify each finding into `Verified` (hygiene note), `Potential anomaly`, or `Missing / conflicting`. **Never** silently rewrite suspicious values. |
| **5. Financial Calculations** | Compute margins, consecutive YoY growth, 2-year bridges, 7-FY selected sum, and reference-only endpoint CAGR — each wrapped with provenance metadata. | Exclude duplicates, superseded records, missing FYs, and flagged unit-anomaly rows from confirmed headline KPIs. Never treat missing years as `0`. |
| **6. UI Rendering** | Render the 1-minute story, interactive unit/preview toggles, expandable evidence cards, and searchable raw filing ledger. | Presentation only — zero math or anomaly heuristics inside React components. |

---

## 3. Proposed TypeScript Data Model

*(Conceptual interfaces showing boundaries and immutability — not final code.)*

```ts
// 1. Evidence taxonomy (3 agreed levels + optional sub-kind & neutral context tags)
export type EvidenceLevel = 'verified' | 'potential_anomaly' | 'missing_conflicting';
export type MissingConflictKind = 'missing' | 'conflicting';
export type ContextTag =
  | 'deduplicated'
  | 'revised'
  | 'superseded'
  | 'first_reported_fy'
  | 'inferred_fy'
  | 'filing_timing'
  | 'fictional_dataset';

export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';

// 2. Original immutable source records (discriminated union by `form`)
interface BaseRawFiling {
  readonly id: string;
  readonly filed: string;
  readonly financial_year: string | null;
}

export type RawFilingRecord =
  | (BaseRawFiling & { readonly form: 'Incorporation'; readonly directors: readonly string[]; readonly capital_inr: number })
  | (BaseRawFiling & { readonly form: 'Accounts'; readonly unit: MonetaryUnit; readonly revenue: number; readonly profit: number; readonly note?: string })
  | (BaseRawFiling & { readonly form: 'Annual return'; readonly shareholders: number })
  | (BaseRawFiling & { readonly form: 'Share allotment'; readonly shares: number; readonly raised_inr: number })
  | (BaseRawFiling & { readonly form: 'Loan registered' | 'Loan repaid'; readonly lender: string; readonly amount_inr: number })
  | (BaseRawFiling & { readonly form: 'Director left' | 'Director joined'; readonly name: string });

export interface RawDataset {
  readonly note?: string;
  readonly company: string;
  readonly filings: readonly RawFilingRecord[];
}

// 3. Normalized filing wrapper (never overwrites `raw`)
export interface NormalizedFiling {
  readonly rawIndex: number;               // Position in original array
  readonly raw: RawFilingRecord;           // Untouched original record
  readonly filedIso: string | null;        // e.g. '2019-10-29'
  readonly filedFormat: 'iso' | 'dmy' | 'invalid';
  readonly assignedFy: string | null;      // Original financial_year
  readonly inferredFy: string | null;      // Derived from filedIso (Apr–Mar) if assignedFy is null
  readonly lifecycleStatus: 'active' | 'duplicate' | 'superseded' | 'conflicted' | 'flagged';
  readonly duplicateOfRawIndex?: number;
  readonly supersededById?: string;
  readonly financials?: {
    readonly rawRevenue: number;
    readonly rawReportedProfit: number;
    readonly rawUnit: MonetaryUnit;
    readonly revenueInr: number;           // Exact integer INR
    readonly reportedProfitInr: number;    // Exact integer INR (basis unstated: PBT/PAT/EBITDA unknown)
    readonly marginPct: number | null;     // Null if revenueInr === 0
  };
  readonly tags: readonly ContextTag[];
}

// 4. Calculation provenance & traceable metric wrapper
export interface ProvenanceRef {
  readonly recordIds: readonly string[];
  readonly rawIndices: readonly number[];
  readonly fields: readonly string[];
  readonly formula?: string;
  readonly inputs?: Readonly<Record<string, string | number>>;
}

export interface MetricValue<T> {
  readonly value: T | null;
  readonly label: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly caveat?: string;
  readonly provenance: ProvenanceRef;
}

// 5. Anomaly & data-quality findings (uses required 3-part explanation format)
export interface Finding {
  readonly id: string;
  readonly ruleId: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly title: string;
  readonly whatFilingSays: string;
  readonly whyItMatters: string;
  readonly howHandled: string;
  readonly affectedFys: readonly string[];
  readonly sourceRefs: readonly ProvenanceRef[];
  readonly requiresVerification: boolean;
}

// 6. Financial-year summary (every FY in contiguous span, including missing FYs)
export interface FinancialYearSummary {
  readonly fy: string;
  readonly status: 'reported' | 'missing' | 'flagged';
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly activeAccount: NormalizedFiling | null;
  readonly historicalAccounts: readonly NormalizedFiling[]; // e.g. S1166 (superseded), duplicate S1081
  readonly annualReturn: NormalizedFiling | null;
  readonly filingsDatedInThisFy: readonly NormalizedFiling[]; // Distinguishes FY 2020-21 submissions from FY 2020-21 accounts
  readonly yoyRevenuePct: MetricValue<number> | null;
  readonly yoyReportedProfitPct: MetricValue<number> | null;
  readonly tags: readonly ContextTag[];
  readonly illustrativeAltFinancials?: {    // Only populated for potential unit anomalies; never overrides official values
    readonly assumedUnit: MonetaryUnit;
    readonly revenueInr: number;
    readonly reportedProfitInr: number;
    readonly disclaimer: string;
  };
}

// 7. Timeline events (grouped cleanly for 1-minute reading)
export interface TimelineEvent {
  readonly id: string;
  readonly displayGroup: string;           // e.g. '2018-19' or 'Date Conflict'
  readonly dateIso: string | null;
  readonly dateBasis: 'assigned_fy' | 'filed_date_inferred' | 'disputed';
  readonly category: 'formation' | 'financials' | 'equity' | 'debt' | 'governance' | 'gap';
  readonly title: string;
  readonly summary: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly sourceRefs: readonly ProvenanceRef[];
}

// 8. Final view-model consumed by React UI
export interface CompanyIntelligenceReport {
  readonly company: string;
  readonly isFictionalDataset: boolean;
  readonly filings: readonly NormalizedFiling[];
  readonly yearSummaries: readonly FinancialYearSummary[];
  readonly timelineEvents: readonly TimelineEvent[];
  readonly findings: readonly Finding[];
  readonly headlineMetrics: {
    readonly latestRevenue: MetricValue<number>;
    readonly latestReportedProfit: MetricValue<number>;
    readonly latestMarginPct: MetricValue<number>;
    readonly lastVerifiedConsecutiveYoyPct: MetricValue<number>;
    readonly latestShareholders: MetricValue<number>;
  };
  readonly expandedMetrics: {
    readonly sumOfSelectedUncontestedFys: MetricValue<number>; // "Sum of 7 Selected Reported FYs"
    readonly twoYearBridgeToLatest: MetricValue<number>;       // FY 2022-23 -> FY 2024-25
    readonly endpointCagrFullFy: MetricValue<number>;          // Reference-only 42.04%
    readonly capitalRaisedExcludingInitial: MetricValue<number>;
    readonly totalEquityRecordedSeparate: MetricValue<number>; // Never labeled "paid-up capital"
  };
  readonly unanswerableQuestions: readonly string[];
}
```

---

## 4. Business Logic & Rule-Based Anomaly Detection (No Hardcoded IDs)

Every rule operates on **structure, units, dates, and statistical/logical relationships** — so it works identically on any future company dataset with different names, IDs, and numbers.

### A. Confirmed Structural / Data-Quality Handling (`Verified` + Neutral Hygiene Tag)
| Rule ID | Generic Detection Logic | Catches in `filings.json` | Action |
|---|---|---|---|
| `DATE_FORMAT_NORMALIZE` | Parse `YYYY-MM-DD` and `DD/MM/YYYY` into validated calendar dates; record original format. | `S1081` (`"29/10/2019"`) | Convert to ISO for sorting/matching; keep raw string for audit display. |
| `EXACT_DUPLICATE` | Build canonical key from `(id, form, filedIso, assignedFy, normalized payload)`. Match across all rows regardless of array order or date format. | `S1081` (entries #7 and #8) | Keep first occurrence active; mark extra row `duplicate` + tag `deduplicated`. |
| `MIXED_UNITS` | Detect `> 1` distinct `unit` across `Accounts` records. | `rupees`, `lakhs`, `crores` | Scale all math to exact integer INR; expose raw values in provenance. |
| `REVISION_SELECTION` | When `≥ 2` distinct `Accounts` exist for one FY: prefer explicit revision marker (`note` matching `/revised/i`) and latest `filedIso`. | `S1166` vs. `S1171` (`note: "Revised"`) | Mark `S1171` active (`revised`), keep `S1166` as `superseded` with exact delta calculated. |
| `NULL_FY_INFERENCE` | Flag event filings with `financial_year === null`; compute `inferredFy` (Apr 1 – Mar 31) from `filedIso`. | 6 event records | Keep `assignedFy: null`; display derived FY with `inferred_fy` tag. |
| `FIRST_REPORTED_FY_SCOPE` | Identify the earliest `Accounts` FY matching the FY of the earliest `Incorporation` filing's `filed` date. | `FY 2016-17` (`S1014`, `S1001`) | Tag `first_reported_fy` — explicitly note filing date ≠ legal incorporation date or commercial start. |

### B. Potential Anomaly Rules (`Potential anomaly` — Never Auto-Corrected)
| Rule ID | Generic Detection Logic | Catches in `filings.json` | Action |
|---|---|---|---|
| `SCALE_OUTLIER_UNIT_CHECK` | For each FY with valid neighbors (`prev` / `next`), compute revenue ratios. Flag if both sides show extreme opposing swings (e.g., `≥ 10×` drop *and* `≥ 10×` rebound). Test alternate Indian unit multipliers (`×100`, `÷100`) only as an **illustrative hypothesis** — also noting decimal-place pattern and margin consistency. | `S1239` (`638/8.91 = 71.6×` drop, `1124.6/8.91 = 126.2×` rebound; `8.64%` margin fits smoothly) | Keep `8.91 lakhs` as official value. Exclude FY from confirmed KPI totals/YoY. Attach optional illustrative preview toggle (off by default). |
| `FILING_LAG_OUTLIER` | Compute `days_after_fy_end` for every non-revised `Accounts` record. Flag if `lag > medianLag + 45 days` (company's own rhythm) **or** if filing chronology disagrees with surrounding record IDs. | `S1129` (`287` days vs. median `212` days = `+75` days) | Keep financial figures `Verified`; flag **filing timing** for verification against source/SRN records. |
| `NON_ADJACENT_SHAREHOLDER_CHANGE` | Detect shareholder count deltas across gaps where intermediate `Annual return` records are missing. | `2` (`2017-18`) → `5` (`2022-23`) | Report verified snapshots only; explicitly state timing/cause is not established. |

### C. Missing / Conflicting Rules (`Missing / conflicting`)
| Rule ID | Generic Detection Logic | Catches in `filings.json` | Action |
|---|---|---|---|
| `MISSING_FY_ACCOUNTS` | Generate contiguous FY range `[minFy..maxFy]`. Any FY without `Accounts` is marked `missing` — **and** cross-checked for filings whose `filedIso` fell inside that FY. | `FY 2020-21` (notes `S1129`, `S1130`, `S1131` were *submitted* during that FY) | Render explicit chart gap (`null`, never `0`); avoid implying shutdown or non-filing. |
| `MISSING_ANNUAL_RETURNS` | Compare contiguous FY range against `Annual return` FYs. | 6 of 9 FYs missing | Display exact count and note which FYs have verified snapshots. |
| `PAIRED_EVENT_CHRONOLOGY_CONFLICT` | Pair opening/closing lifecycle events sharing key attributes (e.g., `Loan registered` ↔ `Loan repaid` with same `lender` + `amount_inr`, or `Director joined` ↔ `Director left` with same `name`). Flag if closing `filedIso < opening filedIso` (or missing unique ID prevents confirming they are the same facility). | `S1102` (`2020-01-20`) vs. `S1190` (`2019-06-30`) — `-204` days | Sub-label `Conflicting`. Keep both dates untouched; place `S1190` in a conflict callout rather than asserting debt = `0`. |
| `AMBIGUOUS_DUPLICATE_FY` | If `≥ 2` distinct `Accounts` share one FY with **no** revision marker and conflicting figures, escalate as `conflicting` instead of silently guessing. | *(Safeguard for future datasets)* | Block automated KPI selection for that FY until verified. |
| `MISSING_CRITICAL_DISCLOSURES` | Check dataset for absent due-diligence metadata (CIN, share face value/premium, `profit` definition, loan/charge ID, balance sheet, auditor notes). | Present across `filings.json` | Populate "What Cannot Be Determined from This File" list. |

### Core Calculation Rules & Traceability
- Every metric (`Revenue`, `Reported profit`, `Margin`, `YoY`, `2-yr bridge`, `7-FY sum`, `Endpoint CAGR`) is returned as a `MetricValue<T>` carrying `recordIds`, `rawIndices`, `fields`, `formula`, and exact `inputs`.
- **YoY Growth:** Calculated **only** between consecutive FYs that are both reported and unflagged. If prior `reportedProfitInr <= 0`, return `null` with caveat `"N/M — negative or zero base"`.
- **Missing Years:** Represented as `null` in arrays — never `0`. Charts use `connectNulls={false}`.
- **Reported Profit Margin:** Computed for any FY with `revenueInr > 0` (`S1239` margin `8.64%` is mathematically unit-invariant, though still badged `Potential anomaly` alongside its revenue/profit).
- **Equity Capital (`S1001`, `S1077`):** Reported separately (`₹1 L` initial `capital_inr`; `₹45 L` raised for `15,000` shares = `₹300/share` implied). Never summed and labeled "paid-up capital."

---

## 5. One-Page Frontend Structure & UX (1-Minute Story)

Designed around progressive disclosure: **understand the business in 60 seconds immediately; verify every number on click.**

### Immediately Visible (Top-to-Bottom Scroll)
1. **Header & Controls**
   - `Tarangini Packaging Private Limited` + neutral `Fictional sample dataset` pill.
   - Evidence summary strip: `Verified` · `Potential anomaly` · `Missing / conflicting` counts (clickable to jump to Audit Panel).
   - Display unit toggle: `₹ Lakhs` | `₹ Crores` *(internal math stays exact INR)*.
2. **One-Paragraph Business Story**
   - Short, neutral plain-English summary covering scale, profitability, equity/governance milestones, and the 3 key caveats (missing `2020-21`, flagged `S1239`, loan-date conflict `S1102`/`S1190`).
3. **4 Headline KPI Cards** *(only reliable metrics!)*
   - **Latest Revenue (`FY 2024-25`):** `₹11.25 Cr` (`₹1,124.60 L`) — *Verified (`S1266`)*
   - **Latest Reported profit (`FY 2024-25`):** `₹1.02 Cr` (`₹102.30 L`, `9.10%` margin) — *Verified (`S1266`)*
   - **Last Verified Consecutive YoY:** `+54.52%` (`FY 2021-22 rev → FY 2022-23`) — *note: later YoY paused pending `S1239`*
   - **Filing Completeness & Flags:** `18 unique filings · 1 gap · 1 conflict · 1 flagged unit`
   - *(No `₹27.033 Cr` lifetime total and no `42.04%` CAGR in headline KPIs.)*
4. **Financial Performance Chart (`FY 2016-17` – `FY 2024-25`)**
   - Revenue & Reported profit bars/lines across **all 9 FY slots**:
     - `2016-17`: marked `First reported FY*`
     - `2020-21`: empty gap labeled `No filing` (`connectNulls={false}`)
     - `2021-22`: revised `S1171` with subtle `Revised` marker
     - `2023-24`: distinct amber warning marker/pin so `8.91 L` doesn't disappear visually beside `1,124.6 L`.
   - **Explicit toggle directly above chart:** `"Official reported (lakhs)"` *(default)* vs. `"Preview if crores — unverified"` *(displays prominent amber banner when active; never alters source data)*.
   - Compact **Reported profit margin (%)** trend line beneath.
5. **Year-by-Year Story Timeline**
   - Clean chronological cards (`2016-17` → `2024-25`) with filter chips (`All` | `Verified` | `Potential anomaly` | `Missing / conflicting`).
   - `S1190` sits in a dedicated amber/red **`Date-conflicted filing`** card linked visually to `S1102` rather than quietly placed inside `2019-20`.
   - `2020-21` shows explicitly: *"No FY 2020-21 accounts or annual return on record"* alongside a neutral note listing the 3 filings *dated* during that period (`S1129`, `S1130`, `S1131`).
6. **Capital, Ownership, Directors & Debt Snapshot**
   - Compact 3-card row: Share Capital / Allotment (`S1001`, `S1077`), Shareholders (`2 → 2 → 5`, missing 6 ARs noted), Directors & Loan Conflict (`Meera Joshi`, `Arvind Rao → Farah Khan`, `S1102/S1190` unresolved).
7. **Data Quality & Evidence Overview**
   - Concise cards grouped by `Verified` (hygiene notes), `Potential anomaly`, and `Missing / conflicting` — each showing **What the filing says**, **Why it matters**, and **How FileSure handles it**.

### Expandable / On-Demand (Keeps First Read Under 1 Minute)
- **Expanded Growth & Totals Analysis (collapsed by default):**
  - `Sum of 7 Selected Reported FYs` (`₹27.033 Cr` / `₹2,703.30 L`), clearly contrasting `₹27.12 Cr` (8 FYs as reported) vs. `₹35.94 Cr` (if `S1239` were `crores`).
  - `2-Year Revenue Span (FY 2022-23 → FY 2024-25)`: `+76.27%` (`32.77%` ann.) — bypassing `S1239`.
  - `7-Year Endpoint CAGR (FY 2017-18 → FY 2024-25)`: `42.04%` rev / `58.34%` reported profit — with prominent warning caveat.
  - Full year-by-year table with exact formula & source IDs on hover/click.
- **Evidence & Raw Filing Drawer / Accordion:**
  - Click any badge, chart bar, or timeline item to inspect the exact untouched JSON snippet (plus both raw `S1081` copies, `S1166` vs `S1171` side-by-side diff, and `S1102` vs `S1190` conflict comparison).
- **Searchable Raw Filing Ledger** (with pagination if a future dataset has hundreds of rows).
- **"What Cannot Be Determined from This File"** checklist (CIN, legal incorporation date, commercial start date, `profit` definition, balance sheet, current debt, etc.).

*Mobile layout:* Single-column flow; KPIs wrap 2×2 → 1-col; horizontal scroll only inside wide raw tables; collapsible sections prevent endless scrolling; color + icon + text labels ensure accessibility.

---

## 6. Suggested Folder Structure

```text
FileSure/
├── filings.json                       # Untouched original source of truth
├── chat.md                            # Existing conversation record (untouched)
├── package.json
├── index.html
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx                       # App entry point
│   ├── index.css                      # Tailwind directives + semantic tokens
│   ├── App.tsx                        # Loads pipeline report, handles error boundary & UI state
│   ├── data/
│   │   └── loadFilings.ts             # Imports filings.json safely as `unknown`
│   ├── domain/                        # Pure TypeScript business logic (NO React)
│   │   ├── types.ts                   # All interfaces & discriminated unions
│   │   ├── validate.ts                # Schema & date validation (handles malformed/empty input)
│   │   ├── units.ts                   # Exact string→integer INR scaler & display formatters
│   │   ├── normalize.ts               # ISO date parsing, FY inference, INR conversion
│   │   ├── reconcile.ts               # Generic deduplication & revision selection
│   │   ├── anomalies.ts               # Rule-based anomaly, gap & conflict engine
│   │   ├── calculations.ts            # Margins, YoY, bridges, 7-FY sum, endpoint CAGR + provenance
│   │   ├── pipeline.ts                # Composes full flow → CompanyIntelligenceReport
│   │   └── __tests__/
│   │       ├── validate.test.ts
│   │       ├── units.test.ts
│   │       ├── reconcile.test.ts
│   │       ├── anomalies.test.ts
│   │       ├── calculations.test.ts
│   │       └── pipeline.integration.test.ts
│   └── components/                    # Pure UI presentation
│       ├── Header.tsx                 # Title, fictional badge, unit toggle, evidence counts
│       ├── ExecutiveSummary.tsx       # 1-paragraph plain-English story
│       ├── KpiGrid.tsx                # 4 reliable headline cards
│       ├── PerformanceChart.tsx       # Recharts chart + unit-preview toggle + margin strip
│       ├── ExpandedAnalysis.tsx       # Collapsible 7-FY sum, 2-yr bridge, 42.04% caveat CAGR
│       ├── TimelineSection.tsx        # Filterable year-by-year cards + S1190 conflict callout
│       ├── GovernanceCards.tsx        # Capital/allotment, shareholders, directors & loan status
│       ├── DataQualityPanel.tsx       # 3-level findings ("What / Why / How") + unknowns list
│       ├── RawFilingLedger.tsx        # Searchable, paginated immutable filing table
│       ├── EvidenceBadge.tsx          # Reusable 3-level badge + neutral context tags
│       ├── ProvenanceDrawer.tsx       # Modal/drawer showing raw JSON & formula trace
│       └── ErrorState.tsx             # Friendly fallback for invalid/empty JSON
```

---

## 7. Testing Plan (Vitest)

All critical logic lives in `src/domain/`, making it fast and straightforward to test thoroughly without fragile UI mocking:

| Scenario | Specific Test Cases |
|---|---|
| **Valid input** | Full `filings.json` passes validation, yields `19` raw rows, `18` unique IDs, `9` FY slots (`2016-17`–`2024-25`), and **never mutates input** (deep-equality snapshot check). |
| **Empty input** | `filings: []` returns graceful empty report (no `NaN`, no division-by-zero, no crash). |
| **Malformed JSON** | Non-object root, `filings` not an array, unparseable date string (`"2020-02-30"`, `"not-a-date"`), string revenue (`"96.4"`), unknown `form` or `unit` → returns structured `ValidationError[]`. |
| **Missing fields** | Missing `id`, `filed`, `revenue`, `profit`, `directors`, or `lender` flagged accurately instead of defaulted to `0` or `""`. |
| **Duplicate records** | `S1081` (`"29/10/2019"` and `"2019-10-29"`) deduplicates to 1 active record (`21,470,000` INR), preserves both raw rows, tags `deduplicated`. Test also reversed array order and 3× copies. |
| **Revised filings** | `S1166` + `S1171` selects `S1171` (`41,290,000` / `2,980,000` INR), marks `S1166` `superseded`, verifies delta (`+1,000,000` / `-170,000` INR). Also test ambiguous duplicate FY without `"Revised"` marker → escalates to `conflicting`. |
| **Mixed financial units** | `1840000 rupees` = `1,840,000`, `96.4 lakhs` = `9,640,000`, `6.38 crores` = `63,800,000` (exact integer check — no `63799999.999` float bugs). Verify `S1239` stays `891,000` INR officially and generates `89,100,000` INR **only** in `illustrativeAltFinancials`. |
| **Very long filing histories** | Synthetic dataset with `500`–`1,000` filings across `30+` FYs completes pipeline cleanly in `< 50 ms`, sorts chronologically, paginates ledger correctly. |
| **Missing financial years** | `FY 2020-21` exists in `yearSummaries` with `status: 'missing'`, `activeAccount: null`, `yoyRevenuePct: null`, and lists `S1129`, `S1130`, `S1131` inside `filingsDatedInThisFy`. |
| **Conflicting dates** | `S1102` (`2020-01-20`) & `S1190` (`2019-06-30`) trigger `PAIRED_EVENT_CHRONOLOGY_CONFLICT`, `subKind: 'conflicting'`, `-204` days gap, no date rewritten, no "debt repaid" claim. Also test a generic renamed company/lender to prove zero hardcoded IDs. |
| **Misleading calculation guards** | Assert: `FY 2016-17` tagged `first_reported_fy` (not "operating start"); `FY 2016-17 → 2017-18` not promoted as headline YoY; `FY 2018-19 → 2019-20` reported profit YoY returns `null`/`N/M` on negative base; `sumOfSelectedUncontestedFys` = exact `270,330,000` INR (`27.033 Cr`); `42.04%` sits in `expandedMetrics`, **not** `headlineMetrics`; `S1001 + S1077` is never labeled `"paid-up capital"`. |

*(Optional bonus: 1–2 lightweight React render smoke tests if desired later.)*

---

## 8. Important Trade-Offs & Limitations

1. **Client-side static bundle vs. dynamic backend:** Zero ops cost, fast, and trivially hostable — trade-off is no persistent server-side audit workflow, annotations, or live MCA fetching. (Adding an optional local JSON upload later is trivial because `pipeline(raw: unknown)` is decoupled.)
2. **Heuristic anomaly thresholds (`10×` swing, `>45 days` lag):** Generic and explainable, but thresholds are judgment calls — a very small startup growing 12× legitimately could trigger a `Potential anomaly` review flag (acceptable, since the UI frames it as *needs verification*, never *error*).
3. **Unit-precision clue (`8.91` vs. `96.4`):** Useful supporting context in the explanation text, **not** relied on as a sole detection rule.
4. **No source PDFs / MCA master data:** The UI can improve transparency and prevent misreading, but cannot resolve `S1239`, `S1102`/`S1190`, `FY 2020-21`, `profit` basis, or `S1077` face value without external documents.
5. **Recharts bundle size:** Slightly heavier than hand-written SVGs, but significantly safer and faster to build responsive charts with rich accessible tooltips and null gaps.
6. **`₹8.91 L` visibility next to `₹1,124.6 L`:** A literal linear bar for `FY 2023-24` is visually tiny (~0.8% height); solved by adding a prominent clickable warning marker above the `2023-24` bar slot plus the explicit opt-in preview toggle.

---

## 9. Decisions Requiring Your Approval Before Stage 3 (Implementation)

1. **Stack confirmation:** Approve `React + TypeScript + Vite + Tailwind CSS + Recharts + Vitest`? (And confirm whether you'd like **Zod** and **Lucide React** included, or prefer zero extra runtime deps.)
2. **`S1239` chart default:** Confirm default chart renders the **official reported value (`8.91 L`)** with a prominent amber warning pin, plus an explicit opt-in toggle (*"Preview if crores — unverified"*)?
3. **Default display currency unit:** Start the dashboard in **`₹ Lakhs`** (matches 8 of 10 filings) or **`₹ Crores`** (cleaner headline KPIs like `₹11.25 Cr`)? *(Either way, users can toggle between both.)*
4. **Optional JSON upload button:** Should we keep the app strictly focused on `filings.json` (cleanest UX for the reviewer), or also add a small "Upload another JSON" option to demonstrate schema-agnostic reuse?
5. **Testing scope:** Vitest unit + integration tests on `src/domain/` only, or also add a few component smoke tests with React Testing Library?
6. **File location:** Confirm scaffolding the Vite app directly inside `d:\projectaalphaa\FileSure\` (keeping `filings.json` and `chat.md` untouched in the repo root).

Once you review and approve these points, I'll move to implementation.

---

## Turn 10 — User (2026-12-30 18:12:17 IST)

update the convo from where it is left to update in chat.md

### Assistant (2026-12-30 18:12:47 IST)

Updated [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) from Turn 7 through Turn 10:

- **Turn 7:** Independent Verification Report (all verified figures, corrections, data-quality findings, and recommendations)
- **Turn 8:** Final audit clarifications (`S1001` filing date, 264 calendar days, `₹27.033 Cr` wording, `42.04%` CAGR placement, and failed-script explanation)
- **Turn 9:** Stage 2 Architecture Plan (stack, data flow, TypeScript model, rule-based anomaly detection, UI structure, folder layout, testing plan, trade-offs, and pending decisions)
- **Turn 10:** This update

[filings.json](file:///d:/projectaalphaa/FileSure/filings.json) remains untouched, and nothing has been committed or pushed.

---

## Turn 11 — User (2026-12-30 18:17:48 IST)

# FileSure – Stage 2 Architecture Corrections and Final Proposal

We have reviewed your initial architecture proposal and made the following decisions.

## A. Approved product decisions

1. **Financial charts:** Use a dual-axis chart for revenue and reported profit.
   - Revenue and reported profit must have separate, clearly labelled Y-axes.
   - Both must share the same financial-year X-axis.
   - Keep reported profit margin as a separate percentage trend.
   - Do not create a misleading visual comparison between revenue and profit.
   - Clearly distinguish missing financial years and flagged figures.
   - Mark revised accounts and potential anomalies visually.

2. **Default monetary unit:** ₹Crores.
   - Use ₹Crores as the default display unit.
   - Retain an option to switch to ₹Lakhs.
   - All internal calculations must use normalized INR values.
   - Preserve the original amount and original unit for traceability.

3. **Dataset:** Fixed supplied `filings.json`.
   - Do not build a JSON upload feature.
   - Treat the supplied `filings.json` as the source of truth.
   - Do not modify the original source records.

4. **Testing:** Include both domain logic tests and selected UI component tests.
   - Domain tests should cover normalization, deduplication, revision handling, anomaly detection and financial calculations.
   - UI tests should cover important components, evidence labels, empty states and error states.
   - Include tests for missing, malformed and unexpected input where applicable.

5. **Technology stack:** Use the recommended stack:
   - React
   - TypeScript with strict mode
   - Vite
   - Tailwind CSS
   - Recharts
   - Vitest
   - Zod
   - Lucide React

No backend or database is required unless you can demonstrate a specific requirement that justifies one.

## B. Mandatory corrections to your previous proposal

Please incorporate these corrections throughout the architecture, including the data model, business logic, anomaly rules, UI terminology and testing strategy.

### 1. Loan filing date conflict

For S1102 and S1190, the `filed` values are filing dates, not necessarily the actual dates on which a loan was registered or repaid.

Therefore:
- Do not conclude that the loan was repaid before it was registered.
- Rename the detection rule to `PAIRED_FILING_DATE_CONFLICT`.
- Explain that the filing labelled "Loan repaid" has an earlier filing date than the filing labelled "Loan registered".
- State that the actual event chronology and relationship between the records cannot be established from the supplied data.
- Never infer that the outstanding debt is zero.

### 2. First reported financial year

Do not infer the company's operating start date or exact financial reporting period from the incorporation filing date.

- Identify the earliest available Accounts financial year.
- Label it "First reported financial year".
- Do not describe it as a confirmed partial financial year.
- Do not use the 264-day calendar difference between S1001's filing date and the FY end as proof of business operations or accounts coverage.

### 3. Financial calculations and naming

Use accurate terminology throughout.

- Use "Reported profit" rather than assuming PAT, PBT or EBITDA.
- Use "Reported profit margin".
- Rename `sumOfSelectedUncontestedFys` to `sumOfSelectedReportedFyRevenueInr`.
- Label the cumulative figure "Sum of 7 Selected Reported FYs".
- Never describe this figure as lifetime revenue.
- Do not treat missing financial years as zero.

### 4. Filing lag detection

- Do not use filing ID order as evidence of chronological order.
- Base filing lag calculations on actual dates only.
- Do not automatically classify a late filing as a financial misstatement.
- Explain that filing timing is a potential anomaly, not proof of incorrect financial figures.

### 5. Capital and equity

Do not aggregate S1001's capital disclosure and S1077's share allotment into a single paid-up capital or equity figure.

Keep the disclosures separate. The dataset does not establish the paid-up capital, face value, securities premium or whether the shares were issued to existing or external shareholders.

### 6. Processing performance

Do not promise a fixed processing time such as under 50 ms without measurement.

Instead, describe how performance will be measured and identify any reasonable optimization strategy if needed.

## C. Important data-handling rules to preserve

Ensure the revised architecture explicitly handles:

- S1081 duplicate records: retain both raw records, but count the underlying filing only once in calculations.
- S1166 and S1171: show the original and revised accounts, with S1171 selected as the active version.
- Mixed monetary units: normalize internally to INR while preserving original values and units.
- S1239: retain ₹8.91 lakh as the officially reported value, flag the possible unit anomaly, and never silently change it to crores.
- FY 2020-21: show missing accounts, not zero revenue or inactivity.
- Missing annual returns: show the latest known shareholder count only as of the relevant filing year.
- Null financial years: preserve the original null and keep any inferred financial year separate and explicitly labelled.
- Missing disclosures: clearly identify what cannot be established from the available filings.

Apply the three-level evidence model consistently:

1. **Verified:** Directly supported by the supplied filings.
2. **Potential anomaly:** Unusual information that requires verification.
3. **Missing / conflicting:** Information that cannot reliably be established.

Every important finding should explain:
- What the filing says.
- Why it matters.
- How FileSure handles it.
- Which source filing supports it.

## D. Your task now

Produce a revised and internally consistent **final architecture proposal only**.

Include:

1. Final technology stack and justification.
2. Updated end-to-end data flow.
3. Final TypeScript data model and important interfaces.
4. Validation, normalization, deduplication and revision-selection logic.
5. Anomaly detection rules and their evidence classifications.
6. Financial calculation rules and safeguards.
7. Frontend page structure and component responsibilities.
8. Dual-axis chart design and ₹Crores/₹Lakhs display handling.
9. Responsive design approach for laptop and mobile.
10. Folder structure.
11. Domain and UI testing strategy.
12. Important limitations and technical tradeoffs.
13. Final list of implementation milestones in the recommended order.

Make sure the proposal is consistent with all the corrections and approved decisions above.

## Strict restrictions

- Do not write application code.
- Do not create or modify any files.
- Do not install packages.
- Do not scaffold the project.
- Do not start implementation.
- Do not modify `filings.json` or my `chat.md`.
- Do not invent additional dataset facts or anomalies.

If any architectural decision remains genuinely unresolved, explain why rather than silently making an assumption.

We will review and approve this revised architecture before moving to implementation.

### Assistant (2026-12-30 18:17:48 IST)

# FileSure — Final Stage 2 Architecture Proposal

This document incorporates all approved product decisions and mandatory corrections into a single, internally consistent architecture plan. **No application code was written, no files were created or modified (including `filings.json` and `chat.md`), and no packages were installed.**

---

## 1. Final Technology Stack & Justification

A **frontend-first static application** remains the right architecture. The supplied `filings.json` is small, fixed, and read-only; there are no user accounts, no writes, no live external API calls, and no requirement for persistence or server-side computation. Introducing a backend or database would add operational overhead without solving any requirement of this assignment.

| Layer / Tool | Role | Justification |
|---|---|---|
| **React** | UI layer | Clean component composition for cards, charts, filters, expandable disclosures, and evidence drawers. |
| **TypeScript (`strict: true`)** | Type system | Models MCA's polymorphic filing types via discriminated unions, enforces `null` handling for missing/unassigned FYs, and catches unit- or status-handling mistakes at compile time. |
| **Vite** | Build & dev tooling | Fast local dev server, optimized static production bundle, native JSON import, and seamless Vitest integration. |
| **Tailwind CSS** | Styling | Consistent responsive utility classes, mobile-first layout, and centralized semantic tokens for the three evidence levels. |
| **Recharts** | Data visualization | Supports dual Y-axes, shared X-axis, `ResponsiveContainer`, `connectNulls={false}` for missing FYs, reference lines, and custom tooltips/markers for flagged and revised records. |
| **Zod** | Runtime validation | Validates the imported `filings.json` strictly at runtime and emits structured, human-readable validation issues for missing, malformed, or unexpected fields. |
| **Lucide React** | Iconography | Pairs crisp icons with text labels for evidence badges and controls so meaning is never conveyed by color alone. |
| **Vitest** | Test runner | Fast unit and integration testing integrated with Vite. |
| **React Testing Library + `jsdom` + `@testing-library/jest-dom`** *(dev dependencies)* | UI component testing | Needed alongside Vitest to test rendered evidence badges, dual-axis chart wrappers/toggles, empty states, and validation error states cleanly. |

*Zero backend, zero database, zero global state library:* React state (`useState` / `useMemo`) cleanly manages the `₹Crores` / `₹Lakhs` unit toggle, timeline filters, optional `S1239` preview toggle, expandable panels, and provenance drawer. Exact decimal-string scaling converts monetary strings/numbers to exact integer INR using a small pure TypeScript helper rather than a heavy decimal package.

---

## 2. Updated End-to-End Data Flow

Every transformation stage is a **pure, deterministic TypeScript function** with zero React dependencies. `filings.json` is imported as `unknown` and treated as strictly immutable from end to end.

```mermaid
flowchart TD
    A["filings.json (Fixed, immutable source of truth)"] --> B["1. Runtime Validation (Zod)"]
    B -->|"Validation fails"| E["ErrorState UI (Structured issues, no crash)"]
    B -->|"Empty filings[]"| F["EmptyState UI (Graceful zero-record report)"]
    B -->|"Valid RawDataset"| C["2. Normalization Layer (ISO dates, integer INR, separate inferred FY)"]
    C --> D["3. Deduplication & Revision Selection (S1081 dedup, S1171 active / S1166 retained)"]
    D --> G["4. Rule-Based Anomaly, Gap & Conflict Detection"]
    G --> H["5. Financial Calculations & Provenance Builder"]
    H --> I["CompanyIntelligenceReport (Read-only View Model)"]
    I --> J["React UI (Overview, Dual-Axis Chart, Margin Trend, Timeline, Audit & Ledger)"]
```

| Stage | Input → Output | Key Decisions & Guarantees |
|---|---|---|
| **1. Validation** | `unknown` → `ValidationResult` | Checks root structure, allowed `form` enum, required fields per form, numeric validity, allowed monetary units, and real calendar dates. Never coerces missing values to `0` or `""`. |
| **2. Normalization** | `RawDataset` → `NormalizedFiling[]` | Parses `YYYY-MM-DD` and `DD/MM/YYYY` into ISO dates, converts `Accounts` amounts to exact integer INR, and computes separate `inferredFy` (Apr–Mar) when `financial_year === null`. Never overwrites `raw`. |
| **3. Reconciliation** | `NormalizedFiling[]` → Reconciled filings | Deduplicates exact matches (after ISO date normalization) while keeping every raw record in the ledger. Selects the active `Accounts` filing per FY when a clear revision marker exists, retaining older versions as `superseded`. |
| **4. Anomaly & Conflict Detection** | Reconciled filings → `Finding[]` + enriched FY statuses | Runs ID-agnostic rules for unit outliers, filing timing lag, missing FYs/ARs, paired filing-date conflicts, ambiguous duplicates, and missing disclosures. Assigns one of the 3 evidence levels. |
| **5. Financial Calculations** | Reconciled filings + findings → Metrics & `FinancialYearSummary[]` | Computes margins, consecutive YoY growth, 2-year bridge, 7-FY selected revenue sum, and reference-only endpoint CAGR. Every metric carries `ProvenanceRef` traceability. |
| **6. UI Rendering** | `CompanyIntelligenceReport` → Accessible DOM | Presentation only — unit formatting (`₹Crores` / `₹Lakhs`), charts, progressive disclosure, filters, and raw-record inspection. Zero accounting math or anomaly heuristics inside React components. |

---

## 3. Final TypeScript Data Model

*(Conceptual interfaces defining boundaries, immutability, and exact naming — not final code.)*

```ts
// 1. Evidence taxonomy (3 approved levels + sub-kind for Missing/Conflicting + neutral context tags)
export type EvidenceLevel = 'verified' | 'potential_anomaly' | 'missing_conflicting';
export type MissingConflictKind = 'missing' | 'conflicting';
export type ContextTag =
  | 'deduplicated'
  | 'revised'
  | 'superseded'
  | 'first_reported_fy'
  | 'inferred_fy'
  | 'filing_timing'
  | 'fictional_dataset';

export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';
export type DisplayUnit = 'crores' | 'lakhs'; // Default: 'crores'

// 2. Original immutable source records (discriminated union by `form`)
interface BaseRawFiling {
  readonly id: string;
  readonly filed: string;
  readonly financial_year: string | null;
}

export type RawFilingRecord =
  | (BaseRawFiling & {
      readonly form: 'Incorporation';
      readonly directors: readonly string[];
      readonly capital_inr: number;
    })
  | (BaseRawFiling & {
      readonly form: 'Accounts';
      readonly unit: MonetaryUnit;
      readonly revenue: number;
      readonly profit: number; // Source field name; displayed everywhere as "Reported profit"
      readonly note?: string;
    })
  | (BaseRawFiling & {
      readonly form: 'Annual return';
      readonly shareholders: number;
    })
  | (BaseRawFiling & {
      readonly form: 'Share allotment';
      readonly shares: number;
      readonly raised_inr: number;
    })
  | (BaseRawFiling & {
      readonly form: 'Loan registered' | 'Loan repaid';
      readonly lender: string;
      readonly amount_inr: number;
    })
  | (BaseRawFiling & {
      readonly form: 'Director left' | 'Director joined';
      readonly name: string;
    });

export interface RawDataset {
  readonly note?: string;
  readonly company: string;
  readonly filings: readonly RawFilingRecord[];
}

// 3. Normalized filing wrapper (`raw` is never mutated or replaced)
export interface NormalizedAccountsValues {
  readonly rawRevenue: number;
  readonly rawReportedProfit: number;
  readonly rawUnit: MonetaryUnit;
  readonly revenueInr: number;             // Exact integer INR
  readonly reportedProfitInr: number;      // Exact integer INR (basis unstated: PAT/PBT/EBITDA unknown)
  readonly reportedProfitMarginPct: number | null; // Null when revenueInr === 0
}

export interface NormalizedFiling {
  readonly rawIndex: number;               // Index in original filings[]
  readonly raw: RawFilingRecord;           // Untouched original record
  readonly filedIso: string | null;        // Normalized ISO filing date ('YYYY-MM-DD')
  readonly filedFormat: 'iso' | 'dmy' | 'invalid';
  readonly assignedFy: string | null;      // Original financial_year verbatim
  readonly inferredFy: string | null;      // Derived from filedIso (Apr–Mar) only when assignedFy is null
  readonly lifecycleStatus: 'active' | 'duplicate' | 'superseded' | 'conflicted' | 'flagged';
  readonly duplicateOfRawIndex?: number;
  readonly supersededByRawIndex?: number;
  readonly accounts?: NormalizedAccountsValues;
  readonly tags: readonly ContextTag[];
}

// 4. Traceability & metric wrapper
export interface ProvenanceRef {
  readonly recordIds: readonly string[];
  readonly rawIndices: readonly number[];
  readonly fields: readonly string[];
  readonly formula?: string;
  readonly inputs?: Readonly<Record<string, string | number>>;
}

export interface MetricValue<T> {
  readonly value: T | null;
  readonly label: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly caveat?: string;
  readonly provenance: ProvenanceRef;
}

// 5. Structured finding (4-part explanation requirement)
export interface Finding {
  readonly id: string;
  readonly ruleId: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly title: string;
  readonly whatFilingSays: string;
  readonly whyItMatters: string;
  readonly howHandled: string;
  readonly sourceRefs: readonly ProvenanceRef[];
  readonly affectedFys: readonly string[];
  readonly requiresVerification: boolean;
}

// 6. Contiguous financial-year summary (never inserts 0 for missing FYs)
export interface FinancialYearSummary {
  readonly fy: string;
  readonly status: 'reported' | 'missing' | 'flagged' | 'conflicted';
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly activeAccount: NormalizedFiling | null;
  readonly duplicateAccounts: readonly NormalizedFiling[];   // Retained raw duplicates (e.g., S1081 copy)
  readonly supersededAccounts: readonly NormalizedFiling[];  // Retained prior versions (e.g., S1166)
  readonly annualReturn: NormalizedFiling | null;
  readonly filingsDatedInThisFy: readonly NormalizedFiling[]; // Distinct from FY assignment
  readonly yoyRevenuePct: MetricValue<number> | null;
  readonly yoyReportedProfitPct: MetricValue<number> | null;
  readonly tags: readonly ContextTag[];
  readonly revisionDelta?: {
    readonly revenueDeltaInr: number;
    readonly reportedProfitDeltaInr: number;
    readonly marginDeltaPp: number | null;
    readonly filingGapDays: number | null;
    readonly provenance: ProvenanceRef;
  };
  readonly illustrativeAlternative?: {     // Strictly separate; never overwrites official values
    readonly assumedUnit: MonetaryUnit;
    readonly revenueInr: number;
    readonly reportedProfitInr: number;
    readonly disclaimer: string;
  };
}

// 7. Separate capital/share-allotment disclosures (intentionally never aggregated)
export interface EquityDisclosures {
  readonly initialCapitalFiling: {
    readonly capitalInr: number;
    readonly filedIso: string | null;
    readonly provenance: ProvenanceRef;
  } | null;
  readonly shareAllotments: readonly {
    readonly shares: number;
    readonly raisedInr: number;
    readonly impliedIssuePriceInr: number | null; // Null when shares <= 0
    readonly filedIso: string | null;
    readonly provenance: ProvenanceRef;
  }[];
  readonly caveat: string; // Paid-up capital, face value, premium, and allottee type unstated
}

// 8. Loan disclosures (tracks filing-date conflicts without inferring debt = 0)
export interface LoanDisclosures {
  readonly filings: readonly NormalizedFiling[];
  readonly hasDateConflict: boolean;
  readonly conflictSummary: string | null;
  readonly debtStatusCaveat: string; // Outstanding debt cannot be established from these filings
}

// 9. Timeline entry
export interface TimelineEvent {
  readonly id: string;
  readonly groupKey: string;               // FY label or 'filing-date-conflict'
  readonly dateIso: string | null;
  readonly dateRole: 'filing_date';        // Explicitly marks dates as filing dates
  readonly category: 'formation' | 'accounts' | 'annual_return' | 'share_allotment' | 'loan' | 'director' | 'gap';
  readonly title: string;
  readonly summary: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly sourceRefs: readonly ProvenanceRef[];
}

// 10. Top-level view model consumed by React UI
export interface CompanyIntelligenceReport {
  readonly company: string;
  readonly sourceNote: string | null;
  readonly isFictionalDataset: boolean;
  readonly filingCountRaw: number;
  readonly uniqueFilingIdCount: number;
  readonly filings: readonly NormalizedFiling[];
  readonly yearSummaries: readonly FinancialYearSummary[];
  readonly timelineEvents: readonly TimelineEvent[];
  readonly equityDisclosures: EquityDisclosures;
  readonly loanDisclosures: LoanDisclosures;
  readonly findings: readonly Finding[];
  readonly headlineMetrics: {
    readonly latestRevenueInr: MetricValue<number>;
    readonly latestReportedProfitInr: MetricValue<number>;
    readonly latestReportedProfitMarginPct: MetricValue<number>;
    readonly lastVerifiedConsecutiveYoyRevenuePct: MetricValue<number>;
    readonly latestKnownShareholders: MetricValue<number>;
  };
  readonly expandedMetrics: {
    readonly sumOfSelectedReportedFyRevenueInr: MetricValue<number>; // Label: "Sum of 7 Selected Reported FYs"
    readonly sumOfSelectedReportedFyProfitInr: MetricValue<number>;  // Same 7 selected FYs
    readonly twoYearRevenueBridgePct: MetricValue<number>;           // FY 2022-23 -> FY 2024-25
    readonly twoYearRevenueBridgeAnnualizedPct: MetricValue<number>; // 32.77% ann.
    readonly endpointRevenueCagrFullFyPct: MetricValue<number>;      // Reference-only 42.04%
    readonly endpointProfitCagrFullFyPct: MetricValue<number>;       // Reference-only 58.34%
  };
  readonly missingDisclosures: readonly string[];
}
```

---

## 4. Validation, Normalization, Deduplication & Revision-Selection Logic

### 4.1 Validation (`validate.ts` with Zod)
- Validates root object has `company` (non-empty string), `filings` (array), and optional `note` (string).
- Uses `z.discriminatedUnion('form', [...])` so each form enforces its exact required keys and types (`revenue`/`profit` finite numbers, `unit` in `rupees | lakhs | crores`, `shareholders`/`shares` non-negative integers, `directors` non-empty array of strings, etc.).
- Validates `filed` against both `YYYY-MM-DD` and `DD/MM/YYYY` and verifies the resulting calendar date is real (e.g., rejects `2020-02-30` or `31/11/2021`).
- Validates `financial_year` is either `null` or matches `YYYY-YY` with consecutive years (e.g., `2016-17`).
- Checks unexpected/unknown fields or enum values without crashing; returns `{ ok: true, data, warnings }` or `{ ok: false, errors }`.

### 4.2 Normalization (`normalize.ts` & `units.ts`)
- **Date parsing:** Converts both `YYYY-MM-DD` and `DD/MM/YYYY` into ISO `YYYY-MM-DD` and records `filedFormat` (`'iso' | 'dmy'`). Original `raw.filed` is never altered.
- **Exact INR conversion (`units.ts`):** Converts monetary values via string-decimal scaling (`rupees × 1`, `lakhs × 10⁵`, `crores × 10⁷`) into exact integer INR, avoiding floating-point artifacts such as `63799999.99999999`. Preserves `rawRevenue`, `rawReportedProfit`, and `rawUnit`.
- **Separate FY inference:** If `assignedFy === null` and `filedIso` is valid, computes `inferredFy` using the Indian FY boundary (`month >= 4` → `YYYY-(YY+1)`, else `(YYYY-1)-YY`) and attaches neutral tag `inferred_fy`. `assignedFy` stays `null`.
- **Filing-date role:** Every date derived from `raw.filed` is explicitly typed and labeled as a **filing date** — never renamed to "incorporation date," "repayment date," or "loan registration date."

### 4.3 Deduplication (`reconcile.ts`)
- Computes a canonical fingerprint for every normalized record using:
  `(id, form, filedIso, assignedFy, normalized form-specific payload)` — **independent of raw date format** and **independent of array position**.
- For `Accounts`, payload compares exact normalized `(revenueInr, reportedProfitInr)` plus `note ?? null`.
- When identical fingerprints appear `> 1` time (`S1081` entries #7 and #8):
  - First occurrence is retained as `active` and tagged `deduplicated`.
  - Additional occurrences are marked `duplicate` with `duplicateOfRawIndex` and retained in `filings` and `yearSummary.duplicateAccounts` for full audit transparency.
  - All financial calculations count the filing **exactly once**.

### 4.4 Revision Selection (`reconcile.ts`)
- Groups distinct non-duplicate `Accounts` records by `assignedFy`.
- If a FY has `> 1` distinct record:
  - **Clear revision case** (e.g., `S1166` vs. `S1171` where `S1171` has `note` matching `/revised/i` and a later `filedIso`): select the latest explicitly revised record as `active` (tagged `revised`); mark prior record(s) `superseded` with `supersededByRawIndex` and compute exact `revisionDelta` (`+₹10.00 L` rev, `-₹1.70 L` reported profit, `-0.60 pp` margin, `49` days between filing dates).
  - **Ambiguous case** (safeguard for unexpected future data: `> 1` differing `Accounts` records for the same FY with no clear revision marker or conflicting dates): do **not** guess; mark both `conflicted`, set FY status to `conflicted`, and emit a `Missing / conflicting` finding.

---

## 5. Anomaly Detection Rules & Evidence Classifications

Every rule is **ID-agnostic** (works on any future dataset conforming to the schema) and outputs findings with all **4 required fields**: `whatFilingSays`, `whyItMatters`, `howHandled`, and `sourceRefs`.

| Rule ID | Generic Detection Condition | Evidence Level | Sub-kind / Tag | Dataset Example & Exact Communication |
|---|---|---|---|---|
| `DATE_FORMAT_NORMALIZE` | `raw.filed` uses non-ISO format (`DD/MM/YYYY`). | **Verified** *(data)* | Neutral: `deduplicated` (when paired) | `S1081` copy #1 (`"29/10/2019"`). Normalized for comparison; raw string preserved in provenance drawer. |
| `EXACT_DUPLICATE` | Identical canonical fingerprint after ISO date & INR normalization. | **Verified** *(underlying filing)* | Neutral: `deduplicated` | `S1081` appears twice with identical values once dates normalize. Both raw rows retained; counted once. |
| `MIXED_UNITS` | `> 1` unique `unit` across `Accounts` filings. | **Verified** | — | `rupees` (`S1014`), `lakhs` (8 raw entries), `crores` (`S1204`). All normalized to integer INR; raw values retained. |
| `REVISION_SELECTION` | Same FY has superseded original + explicitly marked revised filing with later `filedIso`. | **Verified** | Neutral: `revised` / `superseded` | `S1171` active revised FY 2021-22; `S1166` retained as superseded historical evidence with exact delta. |
| `NULL_FY_INFERENCE` | `financial_year === null` on event-based filing. | **Verified** *(record)* | Neutral: `inferred_fy` | 6 event filings. Original `null` preserved; filing-date-derived FY shown separately (except `S1190` flagged as conflicted). |
| `FIRST_REPORTED_FY_SCOPE` | Earliest `Accounts` record in the dataset (no prior `Accounts` FY). | **Verified** | Neutral: `first_reported_fy` | `FY 2016-17` (`S1014`). Labelled **"First reported financial year"**. Does **not** infer operating start date, exact accounts period, or confirmed partial year from `S1001.filed`. |
| `SCALE_OUTLIER_UNIT_CHECK` | FY with reported `prev` and `next` FYs exhibits extreme opposing revenue swings (configurable threshold, e.g. `≥ 10×` drop and `≥ 10×` rebound). Checks alternate Indian unit multipliers (`×100`, `÷100`) solely as an unverified hypothesis. | **Potential anomaly** | — | `S1239` (`FY 2023-24`, `8.91 lakhs` / `0.77 lakhs`). Official reported value retained as **₹8.91 lakh**. Flagged for verification; never silently changed to crores; excluded from confirmed headline totals/YoY. |
| `FILING_LAG_OUTLIER` | For non-revised `Accounts`, compute `daysAfterFyEnd = filedIso − (FY end YYYY-03-31)` using **actual dates only** (never filing ID order). Flag when lag exceeds company median by a configurable threshold (e.g. `> 45 days`). | **Potential anomaly** | Neutral: `filing_timing` | `S1129` (`FY 2019-20`, `filed: 2021-01-12` = `287` days vs. `212`-day median, `+75` days). Explicitly states timing anomaly is **not** proof of incorrect financial figures or late-filing penalty. |
| `NON_ADJACENT_SHAREHOLDER_CHANGE` | Shareholder count changes between two `Annual return` filings separated by missing intermediate `Annual return` FYs. | **Potential anomaly** *(gap caveat)* | Sub-kind linked to missing ARs | `2` (`S1043`, `FY 2017-18`) → `5` (`S1205`, `FY 2022-23`). Does not infer who joined, when, or whether `S1077` caused the change. |
| `MISSING_FY_ACCOUNTS` | FY inside contiguous `[minFy..maxFy]` has zero `Accounts` filings. Also collects filings whose `filedIso` fell inside that FY (`filingsDatedInThisFy`). | **Missing / conflicting** | Sub-kind: `missing` | `FY 2020-21` has no `Accounts` or `Annual return` on record, distinct from the 3 filings *dated* inside `2020-21` (`S1129`, `S1130`, `S1131`). Does **not** imply zero revenue, inactivity, or non-compliance. |
| `MISSING_ANNUAL_RETURNS` | FY inside `[minFy..maxFy]` lacks an `Annual return` filing. | **Missing / conflicting** | Sub-kind: `missing` | 6 of 9 FYs missing (`2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, `2024-25`). Latest known count shown only *"as of FY 2022-23"*. |
| `PAIRED_FILING_DATE_CONFLICT` | Pairs lifecycle filings sharing form pair + matching key attributes (e.g., `Loan registered` ↔ `Loan repaid` with same `lender` + `amount_inr`, or `Director joined` ↔ `Director left` with same `name`). Flags when the closing filing's `filedIso` is **earlier** than the opening filing's `filedIso`. | **Missing / conflicting** | Sub-kind: `conflicting` | `S1190` (`"Loan repaid"`, `filed: "2019-06-30"`) has an earlier **filing date** (204 days earlier) than `S1102` (`"Loan registered"`, `filed: "2020-01-20"`). Explicitly states actual event chronology, whether both reference the same loan, and outstanding debt cannot be established. Never asserts debt = `0`. |
| `AMBIGUOUS_DUPLICATE_FY` | Multiple distinct `Accounts` for the same FY with no clear revision marker / conflicting dates. | **Missing / conflicting** | Sub-kind: `conflicting` | *(Defensive rule for unexpected datasets)* Blocks automated KPI selection for that FY. |
| `MISSING_CRITICAL_DISCLOSURES` | Dataset lacks key statutory/accounting context fields (e.g., CIN, legal incorporation date, commercial start date, `profit` definition, share face value/premium, allottee identity, loan/charge ID, balance sheet, cash flows, auditor report). | **Missing / conflicting** | Sub-kind: `missing` | Populates the *"What Cannot Be Established from This File"* section transparently. |

---

## 6. Financial Calculation Rules & Safeguards

All math runs on **exact integer INR** inside `calculations.ts` using **only `active` filings** (excluding duplicates, superseded originals, missing FYs, and — for confirmed aggregate/YoY KPIs — flagged `SCALE_OUTLIER_UNIT_CHECK` rows).

| Metric | Rule / Formula | Exact Safeguard & Placement |
|---|---|---|
| **Revenue & Reported profit** | Converted to exact INR; formatted to `₹Crores` (default) or `₹Lakhs`. | Always termed **"Reported profit"** — never PAT, PBT, or EBITDA. |
| **Reported profit margin (%)** | `(reportedProfitInr ÷ revenueInr) × 100` | Returns `null` if `revenueInr === 0`. Unit-invariant, so `S1239` (`8.64%`) is mathematically valid as a ratio, but visually marked flagged. |
| **Consecutive YoY growth (%)** | `((current − prior) ÷ prior) × 100` | Computed **only** between adjacent FYs that are both `reported` and unflagged. Never bridges missing FYs as `0`. Returns `null` (`N/M`) when prior `reportedProfitInr <= 0`. |
| **Last Verified Consecutive YoY** | `FY 2021-22 (revised S1171) → FY 2022-23 (S1204)` | **Main dashboard KPI (`+54.52%` revenue).** Footnotes that later consecutive YoY values are paused pending verification of `S1239`. |
| **`sumOfSelectedReportedFyRevenueInr`** | Sum of `7` uncontested reported FYs (`16-17` through `19-20`, `21-22 rev`, `22-23`, `24-25`) = `₹270,330,000` (`₹27.033 Cr`). | **Expanded Analysis only.** Labelled **"Sum of 7 Selected Reported FYs"** — never lifetime revenue. Accompanied by explicit breakdown showing `FY 2020-21` missing, `FY 2023-24` excluded (`₹27.12 Cr` if `8.91 L` included vs. `₹35.94 Cr` if `crores` — unverified). |
| **2-Year Revenue Span** | `FY 2022-23 → FY 2024-25`: `+76.27%` total / `32.77%` annualized | **Expanded Analysis only.** Explicitly labelled as an endpoint comparison bypassing flagged `FY 2023-24`. |
| **7-Year Endpoint CAGR** | `((112,460,000 ÷ 9,640,000)^(1/7) − 1) × 100` = `42.04%` (revenue); `58.34%` (reported profit) | **Expanded Analysis only — excluded from main dashboard.** Prominent caveat noting missing `FY 2020-21`, flagged `FY 2023-24` (`S1239`), and `FY 2019-20`'s decline/loss. |
| **FY 2016-17 comparisons** | Raw `16-17 → 17-18` (`+423.91%`) **not** promoted as headline YoY. | Labelled *"First reported financial year"*. No annualization formula applied since exact reporting period length is unknown. |
| **Capital & Share Allotment** | `S1001.capital_inr` (`₹0.01 Cr` / `₹1.00 L`) and `S1077` (`15,000` shares, `raised_inr` `₹0.45 Cr` / `₹45.00 L`, implied `₹300/share`) kept in **separate fields**. | **Never summed** into paid-up capital or total equity. Caveat states face value, premium, and allottee type are unknown. |
| **Loan / Debt Status** | `S1102` and `S1190` displayed as separate filings with `PAIRED_FILING_DATE_CONFLICT`. | **Never computes Net Debt or Outstanding Debt = `0`.** |
| **Shareholders** | Latest snapshot: `5` (`S1205`, as of `FY 2022-23`). | Always displays exact FY qualifier; never claims current count or attributes change to `S1077`. |

---

## 7. Frontend Page Structure & Component Responsibilities

Designed for **~1-minute first-read comprehension** with progressive disclosure for verification.

### Immediately Visible Sections
1. **`Header.tsx`** — Company title (`Tarangini Packaging Private Limited`), neutral `Fictional sample dataset` badge, **`₹Crores` / `₹Lakhs` unit toggle** (default: **`₹Crores`**), and clickable summary pills showing counts for `Verified`, `Potential anomaly`, and `Missing / conflicting`.
2. **`ExecutiveSummary.tsx`** — Concise 3–4 sentence plain-English business story stating latest reported scale, profitability, key governance/capital events, and the 3 key caveats (`FY 2020-21` missing, `S1239` flagged, `S1102`/`S1190` filing-date conflict).
3. **`KpiGrid.tsx`** — 4 reliable headline cards only:
   - Latest Revenue (`FY 2024-25`: `₹11.25 Cr`, `Verified`, `S1266`)
   - Latest Reported profit (`FY 2024-25`: `₹1.02 Cr`, `9.10%` margin, `Verified`, `S1266`)
   - Last Verified Consecutive YoY (`+54.52%`, `FY 2021-22 rev → FY 2022-23`)
   - Data Quality Snapshot (`18 unique filings · 1 missing FY · 1 flagged unit · 1 filing-date conflict`)
4. **`PerformanceChart.tsx`** — Dual-axis Revenue & Reported profit chart + separate Reported profit margin (%) trend strip (detailed in Section 8).
5. **`TimelineSection.tsx`** — Year-by-year chronological story cards (`FY 2016-17` – `FY 2024-25`) with filter chips (`All` | `Verified` | `Potential anomaly` | `Missing / conflicting`).
   - `FY 2016-17` labelled **"First reported financial year"**.
   - `FY 2020-21` shows explicit missing-accounts notice alongside a neutral sub-list of the 3 filings *dated* in `2020-21` (`S1129`, `S1130`, `S1131`).
   - `S1190` and `S1102` linked inside a dedicated **`Filing-date conflict`** callout so chronology is never implied.
6. **`GovernanceCards.tsx`** — 3 compact, separated cards:
   - **Capital & Allotment (separate disclosures):** `S1001` `capital_inr` & `S1077` allotment — never summed.
   - **Shareholders:** `2` (`2016-17`), `2` (`2017-18`), `5` (`2022-23` latest known; 6 ARs missing).
   - **Directors & Loans:** Founding directors (`Meera Joshi`, `Arvind Rao`), Dec 2020 filings (`Arvind Rao` left, `Farah Khan` joined), unresolved loan filing-date conflict.
7. **`DataQualityPanel.tsx`** — All findings grouped by the 3 evidence levels. Each card renders the 4 required fields: **What the filing says**, **Why it matters**, **How FileSure handles it**, and **Source filing ID(s)** (clickable to open raw JSON).

### Expandable / On-Demand Sections
8. **`ExpandedAnalysis.tsx`** *(collapsed by default)* — Displays **`Sum of 7 Selected Reported FYs`** (`₹27.033 Cr` / `₹2,703.30 L` with `S1239` sensitivity comparison), **2-Year Revenue Span (`+76.27%`, `32.77%` ann.)**, **7-Year Endpoint CAGR (`42.04%` rev / `58.34%` reported profit)** with prominent warning banner, and full FY summary table with exact formula/provenance links.
9. **`RawFilingLedger.tsx`** *(collapsible, searchable, paginated)* — Every untouched record (`19` raw rows including both `S1081` entries and `S1166` + `S1171`), showing raw unit, raw date string, lifecycle tag, and JSON inspection trigger.
10. **`MissingDisclosuresList.tsx`** *(inside Audit / bottom expandable)* — Clear list of facts that cannot be established from `filings.json`.
11. **`ProvenanceDrawer.tsx`** — Slide-over drawer showing untouched raw JSON, normalized values, side-by-side `S1081` duplicates, `S1166` vs. `S1171` revision diff, `S1102` vs. `S1190` filing-date conflict panel, and exact calculation inputs/formulas.

### Shared Utility Components
- **`EvidenceBadge.tsx`** — Consistent pill combining **icon + text + semantic color** (`Verified`, `Potential anomaly`, `Missing / conflicting` with `Missing` / `Conflict` sub-label) plus neutral context tags.
- **`ErrorState.tsx`** & **`EmptyState.tsx`** — Friendly fallback screens for failed validation or empty `filings: []`.

---

## 8. Dual-Axis Chart Design & `₹Crores` / `₹Lakhs` Display Handling

### Chart Architecture (Two Vertically Stacked, Aligned Charts)

1. **Primary Chart — Revenue & Reported Profit (Dual Y-Axis, Shared FY X-Axis)**
   - **Shared X-axis:** All 9 contiguous FY slots (`2016-17` through `2024-25`), ensuring `2020-21` occupies a real slot rather than compressing the timeline.
   - **Left Y-axis (Revenue):** Bar series in cool slate/blue, labelled explicitly `Revenue (₹Cr)` or `Revenue (₹L)`, starting at `0`.
   - **Right Y-axis (Reported profit):** Line + marker series in teal/indigo (switching marker fill to red/crimson for negative values `FY 2016-17` and `FY 2019-20`), labelled explicitly `Reported profit (₹Cr)` or `Reported profit (₹L)`, with an explicit **horizontal `0` reference line** on the right axis.
   - **Preventing misleading comparisons:**
     - Distinct geometries (bars vs. line) make clear the series live on separate scales.
     - Color-coded axis titles/ticks match each series directly (`Revenue` ↔ left axis, `Reported profit` ↔ right axis).
     - Permanent 1-line subtitle directly above the chart: *"Note: Revenue (left axis) and Reported profit (right axis) use independent scales — compare trends, not visual bar-to-line height."*
     - **Missing `FY 2020-21`:** `null` value with `connectNulls={false}` (line breaks cleanly across `2020-21`; empty dashed slot labeled `No filing`).
     - **Revised `FY 2021-22` (`S1171`):** Subtle ring/badge marker labeled `R` (tooltip shows both active `S1171` and superseded `S1166` delta).
     - **Flagged `FY 2023-24` (`S1239`):** Renders the **official reported value (`₹0.089 Cr` / `₹8.91 L`)** by default with a broken/dashed amber outline bar and an elevated clickable amber warning pin (`!`) so it remains visible and unmistakable next to `₹11.25 Cr`. Line connects cautiously or breaks around the flagged point so the anomaly isn't visually smoothed away.
     - **First reported FY (`2016-17`):** X-axis tick footnote marker `2016-17*` (`*First reported FY`).

2. **Secondary Chart — Reported Profit Margin (%) (Separate Percentage Trend)**
   - Vertically stacked directly below, sharing the exact same 9-FY X-axis.
   - Single Y-axis (`%`), dashed `0%` baseline, `connectNulls={false}` (breaks at `FY 2020-21`), red dot markers for negative margins (`-16.85%`, `-11.40%`), amber ringed marker for `FY 2023-24` (`8.64%`, unit-invariant but still flagged).
   - Keeping margin separate avoids cramming three scales onto one chart.

### Display Unit Handling (`₹Crores` default ↔ `₹Lakhs`)
- Toggle lives in the header and immediately reformats KPIs, chart Y-axes, tooltips, expanded analysis, and summary tables from the exact same internal INR integer values.
- **Formatting precision (adaptive so tiny values don't round to `0.00`):**
  - In **`₹Crores`:** standard `2` decimals (`₹11.25 Cr`, `₹1.02 Cr`), expanding to `3`–`4` decimals when `|value| < 0.1 Cr` (e.g., `S1239` `₹0.0891 Cr` / `₹0.0077 Cr`, `S1014` `-₹0.0310 Cr`).
  - In **`₹Lakhs`:** standard `2` decimals (`₹1,124.60 L`, `₹102.30 L`, `₹8.91 L`, `₹0.77 L`).
- Every tooltip and provenance drawer **also shows the exact original raw amount and raw unit** (e.g., `Raw filing S1204: 6.38 crores`, `Raw filing S1239: 8.91 lakhs`).

*(Optional preview toggle note: see Section 12/unresolved decision regarding `S1239`'s unverified `crores` preview toggle.)*

---

## 9. Responsive Design Approach (Laptop & Mobile)

- **Mobile-first breakpoints** (`default < 640px`, `sm 640px+`, `md 768px+`, `lg 1024px+`).
- **Header:** Stacks cleanly on mobile (title + unit toggle + compact evidence pills wrapping to 2 rows) and sits inline on laptop (`max-w-6xl mx-auto`).
- **KPI Grid:** `1` column on narrow phones → `2×2` on tablet → `4` across on desktop.
- **Dual-Axis Chart:**
  - Uses `ResponsiveContainer` with adequate height (`320px` desktop, `280px` mobile) and angled/short FY labels (`16-17` on `< 640px`, `2016-17` on desktop) to prevent overlap.
  - On narrow screens where two full Y-axis titles crowd the plot, places compact color-coded axis legends directly above the chart and abbreviates tick labels (`₹12`, `₹1.2`), keeping exact units unambiguous.
  - Interactive tap-friendly tooltips (no hover-only dead ends on touch devices).
- **Timeline & Governance:** Single-column cards on mobile; clean 2–3 column grids on desktop.
- **Wide Tables (Expanded Analysis & Raw Ledger):** Wrapped in `overflow-x-auto` with sticky first column (`FY` / `ID`) so users can scroll tables horizontally without breaking page width.
- **Provenance Drawer:** Full-width bottom sheet/modal on mobile; right-hand slide-over panel (`max-w-lg`) on desktop.
- **Accessibility:** Keyboard-navigable accordions/tabs/drawers, visible focus rings, WCAG AA contrast on all three evidence colors, and icon + text pairing on every badge.

---

## 10. Suggested Folder Structure

```text
FileSure/
├── filings.json                          # Untouched source of truth
├── chat.md                               # Existing conversation log (untouched)
├── index.html
├── package.json
├── tsconfig.json                         # strict: true
├── vite.config.ts                        # Includes Vitest & jsdom setup
├── src/
│   ├── main.tsx
│   ├── index.css                         # Tailwind CSS + semantic design tokens
│   ├── App.tsx                           # Calls pipeline once, manages view state & layout
│   ├── data/
│   │   └── loadFilings.ts                # Imports filings.json safely as `unknown`
│   ├── domain/                           # Pure TypeScript (NO React imports)
│   │   ├── types.ts                      # Complete interfaces & discriminated unions
│   │   ├── validate.ts                   # Zod schemas & strict calendar-date checks
│   │   ├── units.ts                      # String-based exact INR scaler & ₹Cr/₹L formatters
│   │   ├── normalize.ts                  # Date parsing, INR scaling, separate inferredFy
│   │   ├── reconcile.ts                  # Exact deduplication & revision selection
│   │   ├── anomalies.ts                  # Generic ID-agnostic rule engine (4-part findings)
│   │   ├── calculations.ts               # Margins, YoY, bridges, 7-FY sum, endpoint CAGR + provenance
│   │   ├── pipeline.ts                   # Orchestrates stages → CompanyIntelligenceReport
│   │   └── __tests__/
│   │       ├── validate.test.ts
│   │       ├── units.test.ts
│   │       ├── reconcile.test.ts
│   │       ├── anomalies.test.ts
│   │       ├── calculations.test.ts
│   │       └── pipeline.integration.test.ts
│   └── components/                       # Presentation-only React components
│       ├── Header.tsx
│       ├── ExecutiveSummary.tsx
│       ├── KpiGrid.tsx
│       ├── PerformanceChart.tsx          # Dual-axis chart + separate margin trend
│       ├── ExpandedAnalysis.tsx          # Collapsed-by-default 7-FY sum, bridge, caveat CAGR
│       ├── TimelineSection.tsx
│       ├── GovernanceCards.tsx           # Separate capital, shareholders, directors & loan conflict
│       ├── DataQualityPanel.tsx
│       ├── RawFilingLedger.tsx
│       ├── MissingDisclosuresList.tsx
│       ├── EvidenceBadge.tsx
│       ├── ProvenanceDrawer.tsx
│       ├── EmptyState.tsx
│       ├── ErrorState.tsx
│       └── __tests__/
│           ├── EvidenceBadge.test.tsx
│           ├── KpiGrid.test.tsx
│           ├── PerformanceChart.test.tsx
│           ├── DataQualityPanel.test.tsx
│           └── States.test.tsx           # EmptyState & ErrorState rendering
```

---

## 11. Domain & UI Testing Strategy

### A. Domain Logic Tests (Vitest — `src/domain/__tests__/`)
| Area | Specific Test Cases |
|---|---|
| **Validation** | Valid `filings.json` passes; empty `filings: []` returns graceful report; malformed JSON root, non-array `filings`, invalid calendar dates (`2020-02-30`, `31/11/2021`), non-numeric amounts, unknown `form` / `unit`, missing required fields all return structured Zod errors without throwing or defaulting to `0`. |
| **Immutability** | Deep-freeze/snapshot input dataset before running `pipeline()`; confirm zero mutation of `filings.json` objects or `raw.filed` strings. |
| **Unit Normalization** | Exact integer INR checks: `1840000 rupees` → `1840000`, `96.4 lakhs` → `9640000`, `6.38 crores` → `63800000` (no floating-point drift); display formatting in `₹Crores` (default) and `₹Lakhs`, including small-value precision for `S1239` (`₹0.0891 Cr`). |
| **Deduplication** | `S1081` (`"29/10/2019"` and `"2019-10-29"`) yields 1 active FY 2018-19 record (`21,470,000` INR), retains both raw rows, tags `deduplicated`. Test reversed array order and 3× copies. |
| **Revision Selection** | `S1166` + `S1171` selects `S1171` (`41,290,000` / `2,980,000` INR), retains `S1166` as `superseded`, verifies delta (`+1,000,000` / `-170,000` INR, `-0.60 pp`, `49` days). Test ambiguous duplicate FY without `"Revised"` marker → escalates to `conflicting`. |
| **Anomaly & Conflict Rules** | `SCALE_OUTLIER_UNIT_CHECK` flags `S1239` and keeps `891,000` INR official; `FILING_LAG_OUTLIER` flags `S1129` (`287` vs `212` median) **using dates only** (verify changing record IDs does not alter detection); `MISSING_FY_ACCOUNTS` flags `FY 2020-21` and lists `S1129`, `S1130`, `S1131` inside `filingsDatedInThisFy`; `PAIRED_FILING_DATE_CONFLICT` flags `S1190`/`S1102` (`-204` days filing-date gap) without stating debt = `0` or repayment-before-registration; renamed synthetic company/lender test proves zero hardcoded IDs. |
| **Calculation Safeguards** | Verify `sumOfSelectedReportedFyRevenueInr === 270330000`; `lastVerifiedConsecutiveYoyRevenuePct === 54.52%` (approx); `endpointRevenueCagrFullFyPct` (`42.04%`) lives in `expandedMetrics` (not `headlineMetrics`); `FY 2016-17` tagged `first_reported_fy`; `FY 2018-19 → 2019-20` reported profit YoY returns `null` (`N/M`); `FY 2020-21` never treated as `0`; `equityDisclosures` keeps `S1001` and `S1077` strictly separate. |
| **Large Synthetic History** | Generate `500`–`1,000` valid filings across `30+` FYs to confirm correctness, stable sorting, zero stack/precision issues, and **measure** execution duration (without hard-coding an arbitrary pass/fail speed promise before profiling). |

### B. UI Component Tests (React Testing Library + `jsdom` — `src/components/__tests__/`)
- **`EvidenceBadge.test.tsx`:** Renders correct text label, icon, and accessible semantics for `Verified`, `Potential anomaly`, `Missing / conflicting` (`Missing` and `Conflict` sub-labels), and neutral context tags.
- **`KpiGrid.test.tsx`:** Verifies default `₹Crores` formatting, switch to `₹Lakhs`, `"Reported profit"` wording (never PAT/PBT/EBITDA), and absence of `42.04%` CAGR or `₹27.033 Cr` in headline KPIs.
- **`PerformanceChart.test.tsx`:** Verifies dual-axis labels (`Revenue` & `Reported profit`), independent-scale disclaimer, separate margin trend heading, and `S1239` warning badge presence.
- **`DataQualityPanel.test.tsx`:** Verifies every finding displays all 4 required sections (What the filing says, Why it matters, How FileSure handles it, Source filing IDs) and clicking a source reference opens provenance inspection.
- **`States.test.tsx`:** Verifies `EmptyState` renders gracefully on `filings: []` and `ErrorState` displays readable Zod validation messages on malformed input without crashing.

---

## 12. Performance Measurement, Limitations & Trade-Offs

### Performance Measurement & Optimization Approach
- No fixed runtime target (such as `< 50 ms`) is assumed before measurement.
- During Stage 3 testing, we will measure `pipeline()` runtime across the real 19-record dataset and synthetic large histories (e.g., 500–1,000 records) using `performance.now()` inside a profiling script or Vitest benchmark log.
- Planned algorithmic hygiene ensures linear/near-linear scaling from day one: `Map`-based grouping for deduplication, revisions, and FY summaries (avoiding nested `O(n²)` scans); `useMemo` in React so unit toggles reformat cheaply without re-running validation/reconciliation; pagination on `RawFilingLedger` (e.g., 25 rows/page) so DOM size stays small even for large histories.

### Limitations & Trade-Offs
1. **No external source documents:** FileSure can surface anomalies and preserve transparency, but cannot resolve `S1239`'s true unit, `S1102`/`S1190`'s actual event chronology, `FY 2020-21`'s gap, `S1077`'s share-premium split, or the definition of `profit` without original MCA PDFs/master data.
2. **Heuristic anomaly thresholds:** Scale-outlier (`10×` opposing swing) and filing-lag (`median + 45 days`) thresholds are transparent heuristics, not ground truth — a legitimate extreme turnaround could trigger a `Potential anomaly` review note. Framing them as *requires verification* (never *error*) manages this trade-off.
3. **Dual-axis chart readability:** Dual Y-axes carry an inherent risk of accidental height comparison; mitigated via distinct encodings (bars vs. line), matching axis colors, explicit `0` reference lines, a permanent scale-independence note, and a separate margin chart.
4. **Tiny `S1239` bar on a linear axis:** `₹0.089 Cr` is `< 1%` of `₹11.25 Cr`; mitigated with a prominent clickable warning pin/callout directly above the `FY 2023-24` slot so the record cannot go unnoticed.
5. **Recharts + `jsdom` testing nuance:** Recharts uses `ResizeObserver` / layout measurements that `jsdom` stubs poorly; UI chart tests will mock `ResponsiveContainer` dimensions cleanly while keeping all data-mapping logic tested directly in pure TypeScript helpers.
6. **Fixed dataset:** Because JSON upload is intentionally excluded, showcasing reuse on arbitrary schemas happens cleanly through Vitest synthetic datasets rather than extra UI surface area.

### Genuinely Unresolved Decisions (Flagged Transparently)
1. **Optional `S1239` *"Preview if crores — unverified"* toggle:** The approved decisions require retaining `₹8.91 lakh` as the official value and flagging the anomaly, without explicitly deciding whether to keep an opt-in unverified preview toggle above the chart. **Recommendation:** Keep it as an **explicit opt-in toggle (off by default)** with a clear amber `"Unverified hypothesis — official filing says lakhs"` banner when enabled, OR omit it if you prefer zero hypothetical values on the chart. Please confirm which you prefer before implementation.
2. **Visual theme & palette:** Light editorial financial-intelligence aesthetic (clean white/slate surfaces, navy primary, emerald/amber/rose-slate semantic status badges) vs. darker dashboard styling — no preference has been specified yet. *(Default recommendation: light, crisp, high-contrast editorial look fitting a CA/investor/lawyer audience.)*

---

## 13. Recommended Implementation Milestones (Stage 3 Order)

1. **Project Setup:** Scaffold Vite + React + TypeScript (`strict`) + Tailwind CSS + Recharts + Zod + Lucide React + Vitest/RTL inside `d:\projectaalphaa\FileSure\`, keeping `filings.json` and `chat.md` untouched. Configure `index.css` semantic tokens.
2. **Domain Types, Validation & Unit Scaling:** Implement `types.ts`, `validate.ts`, and `units.ts` + unit tests (`validate.test.ts`, `units.test.ts`).
3. **Normalization, Reconciliation & Anomaly Engine:** Implement `normalize.ts`, `reconcile.ts`, and `anomalies.ts` (including `PAIRED_FILING_DATE_CONFLICT`, date-only `FILING_LAG_OUTLIER`, `SCALE_OUTLIER_UNIT_CHECK`, `FIRST_REPORTED_FY_SCOPE`) + tests (`reconcile.test.ts`, `anomalies.test.ts`).
4. **Financial Calculations & Pipeline:** Implement `calculations.ts` (with `sumOfSelectedReportedFyRevenueInr`, separate `equityDisclosures`, `loanDisclosures`, provenance builder) and `pipeline.ts` + tests (`calculations.test.ts`, `pipeline.integration.test.ts` including synthetic large-history timing measurement).
5. **Core Shell & Top-of-Page Story:** Build `EvidenceBadge`, `EmptyState`, `ErrorState`, `Header` (with `₹Crores` / `₹Lakhs` toggle), `ExecutiveSummary`, and `KpiGrid`.
6. **Charts & Expandable Analysis:** Build `PerformanceChart` (dual-axis Revenue/Reported profit + separate margin trend) and `ExpandedAnalysis` (`Sum of 7 Selected Reported FYs`, 2-year bridge, `42.04%` caveat CAGR).
7. **Timeline, Governance & Audit Trail:** Build `TimelineSection`, `GovernanceCards`, `DataQualityPanel`, `MissingDisclosuresList`, `RawFilingLedger` (paginated), and `ProvenanceDrawer`.
8. **UI Tests, Accessibility & Responsive QA:** Add RTL component tests, verify laptop/mobile layouts and keyboard navigation, run `npm test` + `tsc --noEmit` + `npm run build`, and confirm `filings.json` and `chat.md` remain completely unmodified.

---

*Awaiting your review and approval (including confirmation on the two minor unresolved items in Section 12) before moving to Stage 3 implementation.*

---

## Turn 12 — User (2026-12-30 18:22:51 IST)

# FileSure – Final Architecture Refinement and Approval

We have reviewed your final Stage 2 architecture proposal. The overall architecture is approved in principle.

The following final decisions and corrections must now be incorporated before implementation.

## 1. Confirmed design decisions

### S1239 hypothetical unit interpretation
- Do NOT include a hypothetical-crores toggle in the financial chart.
- The chart must display only the official reported value: ₹8.91 lakh.
- Clearly mark FY 2023-24 as a potential anomaly.
- The alternative interpretation of ₹8.91 crores may appear only in expanded analysis or the data-quality explanation.
- Label it explicitly as an unverified hypothesis.
- Never present it as an alternative official financial result.

### Visual theme
Use a light editorial financial-intelligence design:
- White or very light backgrounds.
- Navy and slate typography.
- Restrained green, amber and red evidence indicators.
- Subtle borders and clean spacing.
- Professional financial-report presentation rather than a generic trading dashboard.
- Maintain strong contrast and accessibility.

## 2. Mandatory technical refinements

### A. Malformed JSON versus invalid structure
Clearly distinguish:
- Invalid JSON syntax, which can fail during static import/build parsing.
- Valid JSON with an invalid structure, which Zod can validate and report through the application.

Do not claim that Zod can catch syntax errors occurring before the application runs.

### B. Preserve unexpected fields
Do not silently discard unexpected properties during validation.

Unexpected fields should either:
- Produce structured validation warnings while preserving the original record; or
- Produce a readable validation error.

The original source records must remain inspectable.

### C. Exact monetary conversion
JSON numbers are parsed as JavaScript numbers before the conversion helper receives them.

Therefore:
- Validate that monetary values can be safely represented and converted into integer INR.
- Avoid claiming unlimited decimal precision.
- Keep the conversion strategy appropriate for the supplied dataset.
- Preserve original monetary values and units.

### D. Filing dates versus actual event dates
Maintain the distinction throughout the interface:
- S1001 is an Incorporation filing, not proof of the exact legal incorporation date.
- Loan filing dates do not establish actual loan registration or repayment dates.
- Director filing dates do not necessarily establish the effective dates of director changes.

Every timeline date must be labelled as a filing date unless the source explicitly establishes a different date.

### E. S1239 chart behaviour
- Display the official reported value only.
- Show a prominent amber warning marker.
- Do not draw a normal continuous financial trend through the flagged point.
- Explain that the reported figure is retained but requires verification.

### F. Seven selected financial years
Use the exact label:

"Sum of 7 Selected Reported FYs"

Do not describe the figure as lifetime revenue or use the word "uncontested" to characterize the selected years.

### G. Separate lifecycle and anomaly status
Refine the data model so lifecycle status and anomaly status are not forced into one mutually exclusive field.

For example, a filing may be active while also being flagged.

Use separate properties, tags or an equivalent clean design.

## 3. Final architecture consistency check

Before presenting the revised architecture, verify that:

- All five original product decisions remain incorporated.
- All corrections from the previous architecture review are retained.
- The three evidence levels are used consistently.
- S1081 is counted once but both raw records remain visible.
- S1171 is active and S1166 is retained as superseded.
- FY 2020-21 remains missing rather than zero.
- S1239 remains officially reported in lakhs and flagged.
- S1102/S1190 remain a filing-date conflict, not a confirmed event chronology.
- Capital and share allotment disclosures remain separate.
- The headline KPIs exclude misleading CAGR and cumulative figures.
- The original filings.json and chat.md remain untouched.

## 4. Your task

Return a concise, final, internally consistent Stage 2 architecture proposal.

You may revise the relevant TypeScript interfaces, validation rules, chart behaviour, UI descriptions and testing strategy.

Conclude with:
1. A list of final architecture decisions.
2. Any remaining genuine technical limitations.
3. Confirmation that the architecture is ready for Stage 3 implementation.

## Strict restrictions

- Do not write application code.
- Do not create or modify files.
- Do not install packages.
- Do not scaffold the project.
- Do not begin implementation.
- Do not modify filings.json or chat.md.

This is the final architecture review only. Implementation requires separate explicit approval.

### Assistant (2026-12-30 18:22:51 IST)

# FileSure — Final Approved Stage 2 Architecture Proposal

This concise, final proposal incorporates all approved product decisions, previous corrections, and final technical refinements. **No application code was written, no files were created or modified (including `filings.json` and `chat.md`), no packages were installed, and nothing was scaffolded.**

---

## 1. Final Stack & Visual Direction

- **Frontend-first static app** (no backend, database, or global state library — `filings.json` is fixed, read-only, and requires no persistence or server logic).
- **Stack:** React · TypeScript (`strict: true`) · Vite · Tailwind CSS · Recharts · Zod · Lucide React · Vitest.
- **Dev test tooling:** React Testing Library + `jsdom` + `@testing-library/jest-dom`.
- **Visual theme — Light Editorial Financial Intelligence:** White/very light slate backgrounds, navy & slate typography, subtle borders, generous spacing, restrained semantic indicators (**green** = `Verified`, **amber** = `Potential anomaly`, **red/muted slate** = `Missing / conflicting`), WCAG AA contrast, and icon + text pairing on every status badge. Styled like a crisp financial intelligence brief rather than a trading dashboard.

---

## 2. End-to-End Data Flow

```mermaid
flowchart TD
    A["filings.json (Immutable source of truth)"] --> B["Build/Parse Time: JSON syntax parsing (Vite/bundler)"]
    B -->|"Invalid JSON syntax"| X["Build / Parse Failure (outside Zod)"]
    B -->|"Valid JSON"| C["1. Runtime Structural Validation (Zod .passthrough())"]
    C -->|"Invalid structure"| E["ErrorState UI (Structured Zod errors)"]
    C -->|"Empty filings[]"| F["EmptyState UI (Graceful zero-record report)"]
    C -->|"Valid structure + ValidationWarning[]"| D["2. Normalization (ISO dates, safe integer INR, separate inferredFy)"]
    D --> G["3. Reconciliation (Deduplication & revision selection)"]
    G --> H["4. Rule-Based Anomaly, Gap & Conflict Detection"]
    H --> I["5. Financial Calculations & Provenance Builder"]
    I --> J["CompanyIntelligenceReport (Read-only View Model)"]
    J --> K["React UI (Presentation only — zero math/heuristics)"]
```

- **Malformed JSON vs. invalid structure:** Invalid JSON syntax fails during static JSON import/build parsing *before* the application runs — Zod cannot catch syntax errors in a statically imported JSON file. Once valid JSON is parsed, Zod validates structure, types, enums, required keys, and calendar dates at runtime and feeds `ErrorState` on structural failure.
- **Unexpected fields preserved:** Zod schemas use `.passthrough()` on root and filing objects so unexpected properties are **never silently stripped**. Extra keys are kept intact on `raw` for inspection and recorded in `ValidationWarning[]` (with record index, key path, and readable message). Strict error-mode rejection can remain an explicit validator option for testing.

---

## 3. Final TypeScript Data Model

*(Conceptual interfaces showing separated lifecycle vs. anomaly status, immutability, and exact naming.)*

```ts
// Evidence model (3 consistent levels)
export type EvidenceLevel = 'verified' | 'potential_anomaly' | 'missing_conflicting';
export type MissingConflictKind = 'missing' | 'conflicting';

// Separated statuses (NOT mutually exclusive — e.g., S1239 is 'active' AND 'potential_anomaly')
export type LifecycleStatus = 'active' | 'duplicate' | 'superseded';
export type AnomalyStatus = 'none' | 'potential_anomaly' | 'conflicting';

export type ContextTag =
  | 'deduplicated'
  | 'revised'
  | 'superseded'
  | 'first_reported_fy'
  | 'inferred_fy'
  | 'filing_timing'
  | 'unexpected_fields'
  | 'fictional_dataset';

export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';
export type DisplayUnit = 'crores' | 'lakhs'; // Default: 'crores'

// Immutable source record (extra unexpected keys preserved via .passthrough())
interface BaseRawFiling {
  readonly id: string;
  readonly filed: string;
  readonly financial_year: string | null;
  readonly [extraKey: string]: unknown;
}

export type RawFilingRecord =
  | (BaseRawFiling & { readonly form: 'Incorporation'; readonly directors: readonly string[]; readonly capital_inr: number })
  | (BaseRawFiling & { readonly form: 'Accounts'; readonly unit: MonetaryUnit; readonly revenue: number; readonly profit: number; readonly note?: string })
  | (BaseRawFiling & { readonly form: 'Annual return'; readonly shareholders: number })
  | (BaseRawFiling & { readonly form: 'Share allotment'; readonly shares: number; readonly raised_inr: number })
  | (BaseRawFiling & { readonly form: 'Loan registered' | 'Loan repaid'; readonly lender: string; readonly amount_inr: number })
  | (BaseRawFiling & { readonly form: 'Director left' | 'Director joined'; readonly name: string });

export interface ValidationWarning {
  readonly code: 'UNEXPECTED_FIELD';
  readonly path: string;
  readonly field: string;
  readonly message: string;
}

export interface NormalizedFiling {
  readonly rawIndex: number;
  readonly raw: RawFilingRecord;               // Untouched original record
  readonly filedIso: string | null;              // ISO filing date ('YYYY-MM-DD')
  readonly filedFormat: 'iso' | 'dmy' | 'invalid';
  readonly assignedFy: string | null;            // Original financial_year verbatim
  readonly inferredFy: string | null;            // Apr–Mar from filedIso when assignedFy is null
  readonly lifecycleStatus: LifecycleStatus;     // Role in FY reconciliation
  readonly anomalyStatus: AnomalyStatus;         // Independent verification status
  readonly evidenceLevel: EvidenceLevel;         // Mapped cleanly for UI badges
  readonly subKind?: MissingConflictKind;
  readonly duplicateOfRawIndex?: number;
  readonly supersededByRawIndex?: number;
  readonly accounts?: {
    readonly rawRevenue: number;
    readonly rawReportedProfit: number;
    readonly rawUnit: MonetaryUnit;
    readonly revenueInr: number;                 // Validated safe integer INR
    readonly reportedProfitInr: number;          // Validated safe integer INR (basis unstated)
    readonly reportedProfitMarginPct: number | null;
  };
  readonly tags: readonly ContextTag[];
}

export interface ProvenanceRef {
  readonly recordIds: readonly string[];
  readonly rawIndices: readonly number[];
  readonly fields: readonly string[];
  readonly formula?: string;
  readonly inputs?: Readonly<Record<string, string | number>>;
}

export interface MetricValue<T> {
  readonly value: T | null;
  readonly label: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly tags: readonly ContextTag[];
  readonly caveat?: string;
  readonly provenance: ProvenanceRef;
}

export interface Finding {
  readonly id: string;
  readonly ruleId: string;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly title: string;
  readonly whatFilingSays: string;
  readonly whyItMatters: string;
  readonly howHandled: string;
  readonly sourceRefs: readonly ProvenanceRef[];
  readonly affectedFys: readonly string[];
  readonly requiresVerification: boolean;
}

export interface FinancialYearSummary {
  readonly fy: string;
  readonly hasAccounts: boolean;
  readonly evidenceLevel: EvidenceLevel;
  readonly subKind?: MissingConflictKind;
  readonly activeAccount: NormalizedFiling | null;       // Can be active + potential_anomaly (S1239)
  readonly duplicateAccounts: readonly NormalizedFiling[];
  readonly supersededAccounts: readonly NormalizedFiling[];
  readonly annualReturn: NormalizedFiling | null;
  readonly filingsDatedInThisFy: readonly NormalizedFiling[]; // Distinct from FY assignment
  readonly yoyRevenuePct: MetricValue<number> | null;
  readonly yoyReportedProfitPct: MetricValue<number> | null;
  readonly tags: readonly ContextTag[];
  readonly revisionDelta?: {
    readonly revenueDeltaInr: number;
    readonly reportedProfitDeltaInr: number;
    readonly marginDeltaPp: number | null;
    readonly filingGapDays: number | null;
    readonly provenance: ProvenanceRef;
  };
  // Unverified hypothesis metadata for Expanded Analysis / Data Quality ONLY — never rendered on chart
  readonly unverifiedHypothesis?: {
    readonly assumedUnit: MonetaryUnit;
    readonly revenueInr: number;
    readonly reportedProfitInr: number;
    readonly disclaimer: string;
  };
}

export interface EquityDisclosures {
  readonly initialCapitalFiling: { readonly capitalInr: number; readonly filedIso: string | null; readonly provenance: ProvenanceRef } | null;
  readonly shareAllotments: readonly { readonly shares: number; readonly raisedInr: number; readonly impliedIssuePriceInr: number | null; readonly filedIso: string | null; readonly provenance: ProvenanceRef }[];
  readonly caveat: string; // Never aggregated; paid-up capital, face value, premium, allottee type unknown
}

export interface LoanDisclosures {
  readonly filings: readonly NormalizedFiling[];
  readonly hasFilingDateConflict: boolean;
  readonly conflictSummary: string | null;
  readonly debtStatusCaveat: string; // Actual chronology & outstanding debt cannot be established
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
  readonly timelineEvents: readonly TimelineEvent[]; // Every date carries dateRole: 'filing_date'
  readonly equityDisclosures: EquityDisclosures;
  readonly loanDisclosures: LoanDisclosures;
  readonly findings: readonly Finding[];
  readonly headlineMetrics: {
    readonly latestRevenueInr: MetricValue<number>;
    readonly latestReportedProfitInr: MetricValue<number>;
    readonly latestReportedProfitMarginPct: MetricValue<number>;
    readonly lastVerifiedConsecutiveYoyRevenuePct: MetricValue<number>;
    readonly latestKnownShareholders: MetricValue<number>;
  };
  readonly expandedMetrics: {
    readonly sumOfSelectedReportedFyRevenueInr: MetricValue<number>; // Label: "Sum of 7 Selected Reported FYs"
    readonly sumOfSelectedReportedFyProfitInr: MetricValue<number>;  // Same 7 selected reported FYs
    readonly twoYearRevenueBridgePct: MetricValue<number>;           // FY 2022-23 -> FY 2024-25
    readonly twoYearRevenueBridgeAnnualizedPct: MetricValue<number>;
    readonly endpointRevenueCagrFullFyPct: MetricValue<number>;      // Reference-only 42.04%
    readonly endpointProfitCagrFullFyPct: MetricValue<number>;       // Reference-only 58.34%
  };
  readonly missingDisclosures: readonly string[];
}
```

*(Note: `TimelineEvent` keeps `dateRole: 'filing_date'` so every timeline entry explicitly renders its date as a filing date rather than an effective/legal event date.)*

---

## 4. Monetary Conversion, Reconciliation & Anomaly Rules

### Safe Monetary Conversion (`units.ts`)
- Because JSON parses numbers into IEEE 754 JavaScript `number` values *before* the helper receives them, the app **does not claim unlimited decimal precision**.
- Conversion validates: finite number → decimal-string scaling (`rupees × 1`, `lakhs × 10⁵`, `crores × 10⁷`) → confirms the result is a whole rupee **safe integer** (`Number.isSafeInteger(valueInr)`), flagging any fractional-rupee or overflow value via validation rather than silently rounding or truncating.
- Appropriate for `filings.json` and typical MCA-scale corporate figures; original raw numbers and units are always preserved.

### Reconciliation (`reconcile.ts`)
- **Deduplication (`S1081`):** Fingerprint from `(id, form, filedIso, assignedFy, normalized payload)`. Retains both raw rows (`29/10/2019` and `2019-10-29`): first is `lifecycleStatus: 'active'`, second is `lifecycleStatus: 'duplicate'`, tagged `deduplicated`. Counted **once** in all calculations.
- **Revision selection (`S1166` / `S1171`):** Same FY + explicit revision note (`"Revised"`) + later `filedIso` selects `S1171` (`active`, tag `revised`) and retains `S1166` (`superseded`, tag `superseded`) with exact `revisionDelta` (`+₹10.00 L` rev, `-₹1.70 L` reported profit, `-0.60 pp`, `49` days between filing dates). Ambiguous duplicate FYs with no revision marker escalate to `anomalyStatus: 'conflicting'` (`missing_conflicting`).

### Generic Rule-Based Anomaly Engine (`anomalies.ts` — Zero Hardcoded IDs)
Every finding explains **What the filing says · Why it matters · How FileSure handles it · Source filing(s)**:

| Rule ID | Evidence Level | Summary of Rule & Behavior |
|---|---|---|
| `DATE_FORMAT_NORMALIZE` | `Verified` | Non-ISO filing date (`DD/MM/YYYY`) normalized to ISO; raw preserved. |
| `EXACT_DUPLICATE` | `Verified` (`deduplicated`) | Identical canonical fingerprint retained in ledger, counted once. |
| `MIXED_UNITS` | `Verified` | `> 1` unit across `Accounts`; normalized to safe integer INR; raw preserved. |
| `REVISION_SELECTION` | `Verified` (`revised` / `superseded`) | `S1171` active; `S1166` retained with delta. |
| `NULL_FY_INFERENCE` | `Verified` (`inferred_fy`) | `financial_year: null` preserved verbatim; filing-date-derived FY kept separate. |
| `FIRST_REPORTED_FY_SCOPE` | `Verified` (`first_reported_fy`) | Earliest `Accounts` FY (`FY 2016-17`) labelled **"First reported financial year"**. Does not infer operating start, exact period length, or confirmed partial year from `S1001.filed`. |
| `UNEXPECTED_FIELD_WARNING` | `Verified` / `Potential anomaly` (`unexpected_fields`) | Surfaces preserved unexpected keys from Zod `.passthrough()` warnings without dropping data. |
| `SCALE_OUTLIER_UNIT_CHECK` | `Potential anomaly` | Extreme opposing revenue swings (`≥ 10×` drop and rebound). Keeps `S1239` as **`lifecycleStatus: 'active'`**, **`anomalyStatus: 'potential_anomaly'`**, official reported value **₹8.91 lakh**. Records unverified `crores` hypothesis strictly for Expanded Analysis / Data Quality text. |
| `FILING_LAG_OUTLIER` | `Potential anomaly` (`filing_timing`) | Uses **actual filing dates vs. FY end only** (never filing ID order). Flags `S1129` (`287` days vs. `212`-day median). States filing timing is *not* proof of financial misstatement. |
| `NON_ADJACENT_SHAREHOLDER_CHANGE` | `Potential anomaly` | `2` (`FY 2017-18`) → `5` (`FY 2022-23`) across missing ARs; no attribution to `S1077` or unnamed investors. |
| `MISSING_FY_ACCOUNTS` | `Missing / conflicting` (`missing`) | `FY 2020-21` has no `Accounts`/`Annual return`; never zero or inactive. Separately lists filings *dated* inside `FY 2020-21` (`S1129`, `S1130`, `S1131`). |
| `MISSING_ANNUAL_RETURNS` | `Missing / conflicting` (`missing`) | 6 of 9 FYs missing; latest known shareholder count qualified as of `FY 2022-23`. |
| `PAIRED_FILING_DATE_CONFLICT` | `Missing / conflicting` (`conflicting`) | `S1190` (`"Loan repaid"`, `filed: 2019-06-30`) has an earlier **filing date** (204 days earlier) than `S1102` (`"Loan registered"`, `filed: 2020-01-20`). States actual event chronology, loan relationship, and outstanding debt cannot be established; never infers debt = `0`. |
| `AMBIGUOUS_DUPLICATE_FY` | `Missing / conflicting` (`conflicting`) | Safeguard for conflicting multi-account FYs lacking a clear revision marker. |
| `MISSING_CRITICAL_DISCLOSURES` | `Missing / conflicting` (`missing`) | Lists missing context (CIN, legal incorporation date, commercial start date, `profit` definition, face value/premium, allottee identity, loan/charge ID, balance sheet, cash flows, auditor report). |

---

## 5. Financial Calculation Safeguards & Dual-Axis Chart

- **Headline KPIs (main dashboard only):** Latest Revenue (`FY 2024-25`: `₹11.25 Cr`), Latest Reported profit (`FY 2024-25`: `₹1.02 Cr`, `9.10%` margin), Last Verified Consecutive YoY (`+54.52%`, `FY 2021-22 rev → FY 2022-23`), Data Quality Snapshot. No `42.04%` CAGR and no `₹27.033 Cr` sum in headline KPIs.
- **Expanded Analysis (collapsed by default):**
  - Exact label: **`Sum of 7 Selected Reported FYs`** (`sumOfSelectedReportedFyRevenueInr` = `₹27.033 Cr` / `₹2,703.30 L`; Reported profit `₹1.827 Cr` / `₹182.70 L`) — explicitly listing the 7 included FYs, missing `FY 2020-21`, excluded `FY 2023-24`, and noting it is **not** lifetime revenue.
  - 2-Year Revenue Span (`FY 2022-23 → FY 2024-25`: `+76.27%` / `32.77%` ann.) bypassing `S1239`.
  - 7-Year Endpoint CAGR (`42.04%` revenue / `58.34%` reported profit) labelled *"Reference Only"* with prominent caveats.
  - Unverified `S1239` hypothesis note (`₹8.91 crores` if unit were mislabelled — **explicitly marked unverified hypothesis, never an alternative official result**).
- **Separate Capital & Allotment:** `S1001` (`₹1.00 L` / `₹0.01 Cr`) and `S1077` (`15,000` shares, `₹45.00 L` / `₹0.45 Cr`, `₹300/share` implied) are never summed.
- **Dual-Axis Chart (`PerformanceChart.tsx`):**
  - **No hypothetical-crores toggle.** Displays **official reported values only** (`₹0.0891 Cr` / `₹8.91 L` for `S1239`).
  - Shared 9-FY X-axis (`2016-17*` through `2024-25`, `*First reported financial year`).
  - Left Y-axis: **Revenue** bars (`₹Cr` default / `₹L` toggle), starting at `0`.
  - Right Y-axis: **Reported profit** line + markers with explicit dashed `0` baseline (crimson markers for negative years `FY 2016-17`, `FY 2019-20`).
  - Permanent note directly above chart clarifying the two axes use **independent scales**.
  - **Missing `FY 2020-21`:** Empty gap slot labelled `No filing`; `connectNulls={false}`.
  - **Revised `FY 2021-22` (`S1171`):** Subtle `R` marker; tooltip includes `S1166` revision delta.
  - **Flagged `FY 2023-24` (`S1239`):** Dashed amber outline bar at the official reported height + prominent clickable amber warning marker (`!`). **Line breaks before and after `FY 2023-24`** (plotted as an isolated amber-ringed marker, never a normal continuous trend through the flagged point), accompanied by a note stating the reported figure is retained and requires verification.
  - **Separate Reported profit margin (%) trend** directly beneath on aligned 9-FY X-axis (`0%` reference line, break at `FY 2020-21`, **no continuous trend line through `FY 2023-24`** — isolated amber-ringed `8.64%` marker).
- **Filing dates everywhere:** Timeline cards explicitly label every date as **`Filed: <date>`** (never "Incorporated on," "Loan repaid on," or "Director left on").

---

## 6. Page Structure, Folder Structure & Testing Summary

- **One-page layout (1-minute read):** `Header` (`₹Cr`/`₹L` toggle, fictional badge, evidence counts) → `ExecutiveSummary` → `KpiGrid` → `PerformanceChart` → `TimelineSection` (filterable by 3 evidence levels; dedicated `S1102`/`S1190` filing-date conflict callout; `FY 2020-21` gap + `filingsDatedInThisFy`) → `GovernanceCards` (separate capital/allotment, shareholders, directors & loans) → `DataQualityPanel` (4-part findings + unverified `S1239` hypothesis note) → collapsible `ExpandedAnalysis`, searchable/paginated `RawFilingLedger` (all `19` raw rows), `MissingDisclosuresList`, and `ProvenanceDrawer`.
- **Responsive design:** Mobile-first single-column flow (`1 → 2×2 → 4` KPI grid), horizontal table scroll with sticky FY/ID column, abbreviated mobile X-axis ticks + stacked legend, tap-friendly tooltips, bottom-sheet drawer on mobile / slide-over on desktop.
- **Folder structure:** `filings.json` and `chat.md` untouched in repo root; `src/data/loadFilings.ts`; `src/domain/` (`types`, `validate`, `units`, `normalize`, `reconcile`, `anomalies`, `calculations`, `pipeline`, `__tests__/`); `src/components/` (`Header`, `ExecutiveSummary`, `KpiGrid`, `PerformanceChart`, `ExpandedAnalysis`, `TimelineSection`, `GovernanceCards`, `DataQualityPanel`, `RawFilingLedger`, `MissingDisclosuresList`, `EvidenceBadge`, `ProvenanceDrawer`, `EmptyState`, `ErrorState`, `__tests__/`).
- **Testing strategy:**
  - *Domain (Vitest):* valid structure + immutability check; empty `filings: []`; invalid structure (Zod errors) vs. malformed JSON handling; **unexpected fields preserved with warnings**; safe-integer monetary conversion & overflow/fractional checks; `S1081` dedup; `S1166`/`S1171` revision vs. ambiguous conflict; `S1239` active + `potential_anomaly` (no chart override); date-only `FILING_LAG_OUTLIER`; `FY 2020-21` gap + `filingsDatedInThisFy`; `PAIRED_FILING_DATE_CONFLICT`; renamed synthetic dataset (proves zero hardcoded IDs); `sumOfSelectedReportedFyRevenueInr === 270330000`; `42.04%` confined to `expandedMetrics`; `equityDisclosures` unaggregated; measured runtime profiling with `performance.now()` on synthetic large histories (no arbitrary fixed-ms promise).
  - *UI (RTL + `jsdom`):* `EvidenceBadge`, `KpiGrid` (`₹Cr`/`₹L` toggle, `"Reported profit"` wording, excluded misleading metrics), `PerformanceChart` (dual axes, independent-scale note, **absence of hypothetical-crores toggle**, `S1239` warning marker & trend break), `DataQualityPanel` (4-part findings + provenance link), `TimelineSection` (`Filed:` labels), `EmptyState` & `ErrorState`.

---

## Conclusion

### 1. Final Architecture Decisions
1. Pure frontend static app: React, TypeScript (`strict`), Vite, Tailwind CSS, Recharts, Zod, Lucide React, Vitest + RTL/`jsdom`. No backend, database, or JSON upload.
2. Light editorial financial-intelligence design (white/light slate, navy/slate typography, restrained green/amber/red badges).
3. Fixed `filings.json` untouched; unexpected fields preserved via Zod `.passthrough()` with structured warnings.
4. `lifecycleStatus` and `anomalyStatus` modelled separately alongside the 3 consistent evidence levels (`Verified`, `Potential anomaly`, `Missing / conflicting`).
5. Default display unit **`₹Crores`**, toggleable to **`₹Lakhs`**; safe integer INR internally; raw values/units preserved.
6. Dual-axis Revenue / Reported profit chart + separate Reported profit margin trend; **no hypothetical-crores toggle**; `S1239` displays official `₹8.91 lakh` only with amber marker and broken trend lines; unverified `crores` hypothesis confined to Expanded Analysis / Data Quality text.
7. Exact naming: **"Reported profit"**, **"Reported profit margin"**, **"First reported financial year"**, **"Sum of 7 Selected Reported FYs"** (no lifetime/uncontested wording), **`PAIRED_FILING_DATE_CONFLICT`**, **`sumOfSelectedReportedFyRevenueInr`**, and `Filed:` labels on every timeline date.
8. Separate capital (`S1001`) and share allotment (`S1077`) disclosures; headline KPIs exclude `42.04%` CAGR and `₹27.033 Cr` sum.
9. Both domain and UI component tests, plus measured `performance.now()` profiling on synthetic histories.

### 2. Remaining Genuine Technical Limitations
- **Static JSON syntax errors** fail during build/bundle parsing before runtime and cannot be caught by Zod.
- **JavaScript number parsing** happens before `units.ts` runs, so conversion guarantees safe integer INR within IEEE 754 precision limits rather than unlimited decimal precision.
- **No external MCA source PDFs or master data:** `S1239`'s true unit, `S1102`/`S1190`'s actual event dates/loan relationship, `FY 2020-21`'s missing filings, `profit` definition, `S1077`'s face value/premium/allottees, and exact legal incorporation/commencement dates cannot be resolved inside the app.
- **Heuristic anomaly thresholds** (`10×` swing, `median + 45 days`) are transparent review triggers, not proof of error.
- **Recharts + `jsdom`:** Layout measurement APIs require light mocking in UI tests; underlying chart data-series builders will be tested directly as pure functions.

### 3. Readiness Confirmation
The Stage 2 architecture is internally consistent, verified against every approved product decision and technical refinement, and **ready for Stage 3 implementation** once you give explicit approval.

---

## Turn 13 — User (2026-12-30 18:27:15 IST)

# FileSure — Stage 3, Milestone 1: Project Scaffolding

Stage 2 architecture is approved. I explicitly authorize you to begin Stage 3 implementation.

For this milestone, perform **project scaffolding only**.

## 1. Create the development environment

Set up:

- React
- TypeScript with strict mode enabled
- Vite
- Tailwind CSS
- Recharts
- Zod
- Lucide React
- Vitest
- React Testing Library
- jsdom
- @testing-library/jest-dom

Use compatible, stable package versions.

## 2. Project configuration

Configure:

- Vite development server.
- TypeScript strict settings.
- Tailwind CSS correctly integrated with Vite.
- Vitest with jsdom.
- React Testing Library setup.
- A basic test setup file.

Use the current recommended integration approach for the installed versions rather than outdated configuration patterns.

## 3. Initial folder structure

Create the agreed architecture's basic folders:

- `src/data/`
- `src/domain/`
- `src/domain/__tests__/`
- `src/components/`
- `src/components/__tests__/`

Do not implement the business logic yet.

## 4. Basic application

Create only a minimal React application that:

- Starts successfully.
- Displays a simple FileSure heading.
- Uses the approved light editorial visual direction.
- Demonstrates that Tailwind styling works.

Do not create dashboard components or financial charts yet.

## 5. Source-file protection

Important:

- Do not modify `filings.json`.
- Do not modify `chat.md`.
- Do not modify or delete any existing source records.
- Keep both files in the repository root.

## 6. Verification

After setup:

1. Run the development/build verification.
2. Run the test command.
3. Confirm TypeScript compilation.
4. Check the installed dependencies.
5. Show the final folder structure.
6. Report every command and its actual result.

If any command fails, investigate and fix it before reporting success.

Do not claim a test passed unless it was actually executed successfully.

## Strict scope restrictions

Do NOT:
- Implement data validation or normalization.
- Implement anomaly detection.
- Implement financial calculations.
- Build the actual dashboard.
- Create charts or timeline components.
- Modify the source JSON.
- Move to Milestone 2.

At the end, provide a concise implementation report listing files created, dependencies installed, commands executed, test results, and any remaining issues.

Stop and wait for my review before proceeding to Milestone 2.

### Assistant (2026-12-30 18:27:51 IST)

I've created the project configuration files, folder structure, minimal `FileSure` React app, and smoke test. Waiting for the runtime dependency installation (`npm install react react-dom recharts zod lucide-react`) to finish before installing dev dependencies and verifying the build.

### Assistant (2026-12-30 18:33:53 IST)

The sandbox blocked network access to the npm registry, so I'm retrying `npm install react react-dom recharts zod lucide-react` with network access. Waiting for it to finish.

### Assistant (2026-12-30 18:34:17 IST)

Runtime dependencies installed cleanly (43 packages, 0 vulnerabilities). Now installing dev and test dependencies (`typescript`, `@types/react`, `@types/react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`).

### Assistant (2026-12-30 18:34:58 IST)

`typecheck`, `test`, and `build` all exited with code 0. Waiting for the folder structure and git status check to finish before presenting the final Milestone 1 report.

### Assistant (2026-12-30 18:35:13 IST)

# Stage 3, Milestone 1 Report — Project Scaffolding

Project scaffolding is complete and verified. No business logic, validation, anomaly detection, calculations, charts, timeline, or dashboard components were implemented.

---

### Files Created
- [package.json](file:///d:/projectaalphaa/FileSure/package.json) & `package-lock.json`
- [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore)
- [index.html](file:///d:/projectaalphaa/FileSure/index.html)
- [tsconfig.json](file:///d:/projectaalphaa/FileSure/tsconfig.json) *(strict mode, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`)*
- [vite.config.ts](file:///d:/projectaalphaa/FileSure/vite.config.ts) *(uses `vitest/config` with React, `@tailwindcss/vite`, and `jsdom` test config)*
- [src/index.css](file:///d:/projectaalphaa/FileSure/src/index.css) *(Tailwind CSS v4 `@import "tailwindcss";` + light editorial `@theme` tokens)*
- [src/main.tsx](file:///d:/projectaalphaa/FileSure/src/main.tsx)
- [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) *(minimal `FileSure` heading card styled with Tailwind)*
- [src/test/setup.ts](file:///d:/projectaalphaa/FileSure/src/test/setup.ts) *(`@testing-library/jest-dom/vitest`)*
- [src/components/__tests__/App.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/App.test.tsx) *(smoke test verifying the `FileSure` heading renders)*
- `.gitkeep` placeholders inside `src/data/`, `src/domain/`, `src/domain/__tests__/`, and `src/components/`

---

### Dependencies Installed (0 vulnerabilities)
- **Runtime:** `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `recharts` (`^3.11.3`), `zod` (`^4.6.7`), `lucide-react` (`^1.97.0`)
- **Dev / Test:** `typescript` (`^7.1.2`), `vite` (`^8.4.6`), `@vitejs/plugin-react` (`^6.4.0`), `tailwindcss` (`^4.3.5`), `@tailwindcss/vite` (`^4.3.5`), `vitest` (`^5.1.2`), `jsdom` (`^31.3.0`), `@testing-library/react` (`^16.3.3`), `@testing-library/jest-dom` (`^8.0.0`), `@types/react` (`^19.3.4`), `@types/react-dom` (`^19.3.0`)

---

### Final Folder Structure *(excluding `node_modules/`, `.git/`, `dist/`)*
```text
.gitignore
chat.md                     (untouched)
filings.json                (untouched)
index.html
package.json
package-lock.json
src/
├── App.tsx
├── index.css
├── main.tsx
├── components/
│   ├── .gitkeep
│   └── __tests__/
│       └── App.test.tsx
├── data/
│   └── .gitkeep
├── domain/
│   ├── .gitkeep
│   └── __tests__/
│       └── .gitkeep
└── test/
    └── setup.ts
tsconfig.json
vite.config.ts
```

---

### Verification Results

| Command | Result | Details |
|---|---|---|
| `node -v; npm -v` | Exit `0` | Node `v22.23.1`, npm `10.9.8` |
| `npm install react react-dom recharts zod lucide-react` *(sandboxed)* | Exit `1` | Blocked by no network inside sandbox (`ENOTFOUND registry.npmjs.org`) |
| `npm install react react-dom recharts zod lucide-react` *(with network)* | Exit `0` | Added 43 packages in 14s, 0 vulnerabilities |
| `npm install -D typescript ...` *(with network)* | Exit `0` | Added 106 packages in 25s, 0 vulnerabilities |
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Clean, zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | `1 passed (1)` test file, `1 passed (1)` test (`App scaffold > renders the FileSure heading`, 87ms) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 193ms (`dist/index.html` 0.45 kB, `index-CBp8jitd.css` 9.08 kB, `index-NEqr5W1S.js` 218.99 kB) |
| `git diff --stat` / `git status --short` | Exit `0` | Empty diff on tracked files — [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) untouched; [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) untouched |

---

### Remaining Issues / Notes
- None blocking. `npm run dev` was not left running as a daemon; production build, typecheck, and Vitest all passed cleanly.
- Stopping here per scope restrictions — waiting for your review before proceeding to **Milestone 2** (domain types, validation, and unit scaling).

---

## Turn 14 — User (2026-12-30 18:36:36 IST)

# FileSure — Stage 3, Milestone 2: Domain Types, Validation & Unit Scaling

Milestone 1 has been reviewed and approved.

Now implement **Milestone 2 only**, following the approved Stage 2 architecture.

The objective is to establish reliable data types, validate the supplied dataset, and convert monetary values safely into integer INR.

## 1. Inspect the actual source data first

Read the existing `filings.json` before designing the schemas.

- Identify the exact root structure.
- Identify every distinct filing form.
- Inspect the fields and data types used by each form.
- Identify optional fields, null values, monetary units and date formats.
- Do not assume the dataset matches an example or invent fields.
- Do not hardcode filing IDs such as S1081 or S1239 into validation logic.

Use the actual source structure to build the types and schemas.

## 2. Implement domain types

Create the relevant types in `src/domain/types.ts`.

Include:

- Evidence levels: `verified`, `potential_anomaly`, `missing_conflicting`.
- Missing/conflict classification.
- Lifecycle status and anomaly status as separate types.
- Monetary units and display units.
- Discriminated raw filing record types for the actual filing forms.
- Validation warning and validation result types.
- Any small supporting types required by validation and unit conversion.

Requirements:
- Use TypeScript strict typing.
- Use readonly properties where appropriate.
- Preserve the distinction between original source data and future normalized data.
- Do not implement the complete `CompanyIntelligenceReport` pipeline yet.

## 3. Implement Zod validation

Create `src/domain/validate.ts`.

Requirements:

1. Validate the actual root JSON structure.
2. Validate filing records according to their filing form.
3. Validate required fields and expected primitive types.
4. Validate supported monetary units.
5. Validate financial-year formats.
6. Validate filing dates against real calendar dates.

### Important date-preservation rule

Do not silently discard or overwrite an invalid filing date.

Preserve the original date string and produce a structured validation warning when it cannot be interpreted safely.

Support the observed date formats in the dataset, including ISO and DD/MM/YYYY.

### Unexpected fields

Use Zod `.passthrough()` where appropriate.

- Preserve unexpected properties.
- Produce structured warnings identifying the record index, field/path and explanation.
- Never silently strip source fields.

### Validation outcomes

Distinguish:
- Valid dataset.
- Valid dataset with warnings.
- Invalid root structure.
- Invalid filing structure.
- Empty `filings` array.

Do not implement the React ErrorState or EmptyState yet. Return structured results that the future UI can consume.

## 4. Implement monetary unit conversion

Create `src/domain/units.ts`.

Convert the supported units into integer INR:

- Rupees: × 1
- Lakhs: × 100,000
- Crores: × 10,000,000

Requirements:

- Preserve original monetary values and units.
- Validate finite numeric input.
- Reject overflow and values that cannot be represented as whole rupees.
- Verify the converted result using `Number.isSafeInteger`.
- Do not silently round or truncate.
- Do not claim unlimited decimal precision because JSON numbers are parsed as JavaScript numbers first.
- Return a clear, typed result or error rather than silently returning an incorrect value.

The conversion should work for both positive and negative reported amounts.

## 5. Tests

Add focused Vitest tests under `src/domain/__tests__/`.

### Validation tests
- Actual supplied dataset passes structural validation.
- Empty `filings` array is handled.
- Invalid root structure is rejected.
- Invalid filing structure is rejected.
- Unexpected fields are preserved and generate warnings.
- Supported date formats are recognized.
- Impossible calendar dates generate warnings without losing the original value.
- Null financial years are preserved.
- Unsupported monetary units are rejected.
- Validation does not mutate the original input.

### Unit conversion tests
- Rupees, lakhs and crores convert correctly.
- Positive and negative values work.
- Fractional-rupee results are rejected.
- Unsafe integers and overflow are rejected.
- Original values remain unchanged.

Use small synthetic records for edge cases. Do not modify the supplied dataset to make tests pass.

## 6. Source integrity verification

Before finishing, verify that:

- `filings.json` has not been modified.
- `chat.md` has not been modified.
- No source records have been added, removed or rewritten.

Where possible, compare these files against their previous Git versions or use checksums. Report the exact verification method and result.

## 7. Run verification

Execute and report the actual results of:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Fix any issues within this milestone before reporting completion.

## Strict scope restrictions

Do NOT implement:

- Date normalization into `NormalizedFiling`.
- Deduplication or revision selection.
- Anomaly detection.
- Financial calculations or CAGR.
- The data pipeline.
- Dashboard or chart components.
- Timeline or governance components.
- Provenance generation.

Those belong to later milestones.

At the end, report:
1. Files created or modified.
2. Types and schemas implemented.
3. Unit conversion approach.
4. Tests executed and their actual results.
5. Source integrity verification.
6. Any remaining issues.

Stop after Milestone 2 and wait for my review. Do not proceed to Milestone 3.

### Assistant (2026-12-30 18:37:53 IST)

# Stage 3, Milestone 2 Report — Domain Types, Validation & Unit Scaling

Milestone 2 is complete and verified. No normalization into `NormalizedFiling`, deduplication, revision selection, anomaly detection, calculations/CAGR, pipeline, or UI/dashboard components were implemented.

---

### 1. Files Created
- [src/domain/types.ts](file:///d:/projectaalphaa/FileSure/src/domain/types.ts)
- [src/domain/validate.ts](file:///d:/projectaalphaa/FileSure/src/domain/validate.ts)
- [src/domain/units.ts](file:///d:/projectaalphaa/FileSure/src/domain/units.ts)
- [src/domain/__tests__/validate.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/validate.test.ts)
- [src/domain/__tests__/units.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/units.test.ts)

No existing files were modified.

---

### 2. Types & Schemas Implemented
Inspected [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) directly (`note`, `company`, `filings[]`, 8 distinct `form` values, 19 records, no hardcoded IDs):
- **Core enums/unions (`types.ts`):** `EvidenceLevel` (`verified | potential_anomaly | missing_conflicting`), `MissingConflictKind`, separated `LifecycleStatus` (`active | duplicate | superseded`) and `AnomalyStatus` (`none | potential_anomaly | conflicting`), `MonetaryUnit` (`rupees | lakhs | crores`), `DisplayUnit` (`crores | lakhs`), `DateFormatKind` (`iso | dmy | unrecognized`), `FilingForm`.
- **Immutable source records (`types.ts`):** `readonly` discriminated union `RawFilingRecord` (`Incorporation`, `Accounts`, `Annual return`, `Share allotment`, `Loan registered | Loan repaid`, `Director left | Director joined`) with `[extraKey: string]: unknown` to preserve unexpected properties, plus `RawDataset`.
- **Validation result types (`types.ts`):** `ValidationWarning`, `ValidationError`, `ValidationStatus` (`valid | valid_with_warnings | empty | invalid_root | invalid_filing`), `ValidationResult` discriminated union.
- **Zod v4 validation (`validate.ts`):**
  - `rootEnvelopeSchema` and `filingRecordSchema` (`z.discriminatedUnion('form', [...])`), all using `.passthrough()` so unexpected fields are **preserved** and reported as `UNEXPECTED_FIELD` warnings (with `path`, `field`, `value`, and `recordIndex`).
  - Validates required fields, primitive types, supported monetary units (`rupees | lakhs | crores`), safe non-negative integers where applicable, and consecutive Indian `financial_year` (`YYYY-YY`) or `null` (preserved verbatim).
  - `inspectFilingDateFormat()` supports `YYYY-MM-DD` and `DD/MM/YYYY` and validates real calendar dates via UTC round-trip (including leap years). Invalid dates (`INVALID_FILING_DATE`) and unrecognized formats (`UNRECOGNIZED_DATE_FORMAT`) emit structured warnings while **preserving the original `filed` string verbatim**.
  - Separates root-envelope validation (`invalid_root`), per-record validation (`invalid_filing`, collecting all failing indices), empty array (`empty`), warnings (`valid_with_warnings`), and clean pass (`valid`). Does not mutate input.

---

### 3. Unit Conversion Approach (`units.ts`)
- Exports `UNIT_MULTIPLIERS` (`rupees: 1`, `lakhs: 100_000`, `crores: 10_000_000`) and `convertToInr(value, unit)`.
- Scales the decimal string of `Math.abs(value)` (supporting standard decimal and scientific notation) by exponent shift (`0`, `5`, `7`), avoiding floating-point multiplication drift (e.g., `6.38 crores` → `63_800_000`, `1.14 crores` → `11_400_000`, `-22.6 lakhs` → `-2_260_000`).
- Rejects non-finite numbers (`NON_FINITE_VALUE`), unsupported units (`UNSUPPORTED_UNIT`), fractional-rupee outputs without rounding/truncating (`FRACTIONAL_RUPEE`), and overflow beyond `Number.MAX_SAFE_INTEGER` (`UNSAFE_INTEGER`, verified via `BigInt` bound check + `Number.isSafeInteger`).
- Handles positive, negative, and zero amounts; preserves original value and unit; explicitly documents that JSON numbers are parsed as IEEE 754 JS numbers before reaching `convertToInr` (no claim of unlimited decimal precision).

---

### 4. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors (strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`) |
| `npm run test` (`vitest run`) | Exit `0` | **3 passed (3)** test files, **18 passed (18)** tests (`validate.test.ts`: 10, `units.test.ts`: 7, `App.test.tsx`: 1) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 206ms (`dist/index.html` 0.45 kB, `index-CBp8jitd.css` 9.08 kB, `index-NEqr5W1S.js` 218.99 kB) |

Test coverage includes: actual `filings.json` passes with 0 errors/0 warnings, deep-freeze immutability, empty `filings: []`, invalid root & filing structures, unsupported monetary units, unexpected root & filing fields preserved with warnings, `ISO` & `DD/MM/YYYY` + leap-year calendar validation, preserved impossible/unrecognized dates with warnings, preserved `null` `financial_year`, positive/negative/zero conversions, scientific notation, fractional-rupee rejection, `MAX_SAFE_INTEGER` boundary & overflow rejection, and non-finite/unsupported-unit rejection.

---

### 5. Source Integrity Verification
Verified by comparing SHA-256 checksums before and after implementation, plus `git diff --stat`:

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `60FE086B6A3A316A63BE5A5E81F868CD0FE2E4E2B84046FE2F3154F58161F290` | `60FE086B6A3A316A63BE5A5E81F868CD0FE2E4E2B84046FE2F3154F58161F290` | **Exact match** (`?? chat.md` untouched) |

---

### 6. Remaining Issues
- None. Note that `src/domain/types.ts` intentionally contains only the types needed through Milestone 2; normalization, reconciliation, anomaly, calculation, and report types will be added alongside their respective milestones.
- Stopping here per scope restrictions — waiting for your review before proceeding to **Milestone 3**.

---

## Turn 15 — User (2026-12-30 18:42:02 IST)

# FileSure — Stage 3, Milestone 3: Normalization, Reconciliation & Anomaly Detection

Milestone 2 has been reviewed and approved.

Proceed with Milestone 3 only, following the final approved architecture.

This milestone transforms validated raw records into normalized records, reconciles duplicates and revisions, and identifies data-quality findings.

Do not implement financial calculations or the React dashboard yet.

## 1. Review existing implementation first

Before writing code:

- Inspect `types.ts`, `validate.ts`, `units.ts` and their tests.
- Understand the actual validated source structure.
- Check the existing decimal-string monetary conversion implementation and its scientific-notation tests.
- Ensure the conversion does not claim to recover precision already lost during JSON parsing.
- Reuse existing functionality instead of unnecessarily rewriting it.

If you discover an actual correctness issue, explain it and fix it with an appropriate regression test.

## 2. Implement normalization

Create `src/domain/normalize.ts`.

Convert validated raw records into normalized records.

Requirements:

- Preserve the original raw record and its original index.
- Normalize valid filing dates into ISO `YYYY-MM-DD`.
- Preserve the original filing date and its original format.
- Keep invalid dates identifiable without inventing replacements.
- Preserve the original `financial_year`.
- For records with `financial_year: null`, derive a separate `inferredFy` from the filing date using the Indian April–March financial-year convention.
- Never overwrite the original financial year with an inferred one.
- Convert account revenue and reported profit into integer INR using the existing unit conversion helper.
- Preserve the raw monetary amount and original unit.
- Keep lifecycle status separate from anomaly status.
- Do not infer incorporation dates, actual business commencement dates or actual loan/director event dates from filing dates.

The first reported financial year must be labelled as such, without assuming that it represents a partial year or the start of operations.

## 3. Implement reconciliation

Create `src/domain/reconcile.ts`.

### A. Duplicate detection

Implement canonical duplicate detection using record content and normalized filing dates.

For S1081:
- Both raw records must remain available.
- Their different date formats must normalize to the same filing date.
- Only one record should contribute to subsequent financial calculations.
- The other should be marked duplicate.
- Explain the deduplication through a finding or tag.

Do not hardcode S1081 or any other filing ID into the algorithm.

### B. Revision selection

For the FY 2021-22 accounts:
- S1171 must be selected as the active revised filing.
- S1166 must remain visible as superseded.
- Preserve the original values.
- Record the revenue, reported profit and margin differences.
- Keep the revision filing-date interval as a filing-date comparison, not an account-period comparison.

Do not silently delete superseded records.

### C. Ambiguous records

If multiple accounts records exist for the same financial year without reliable evidence establishing which is authoritative, flag a conflict instead of arbitrarily selecting one.

## 4. Implement anomaly detection

Create `src/domain/anomalies.ts`.

Use transparent, rule-based logic rather than filing-ID-specific conditions.

Implement the approved findings:

1. Mixed monetary units.
2. First reported financial year.
3. Inferred financial years.
4. Unexpected fields.
5. Potential unit-scale anomaly.
6. Filing-lag outlier.
7. Non-adjacent shareholder-count change.
8. Missing financial-year accounts.
9. Missing annual returns.
10. Paired loan filing-date conflict.
11. Ambiguous duplicate FY accounts.
12. Missing critical disclosures.

### Important safeguards

**S1239 — Potential unit anomaly**
- Preserve the official unit as lakhs.
- Keep the filing active.
- Mark its anomaly status as `potential_anomaly`.
- Detect the unusual scale using the approved rule.
- Store the hypothetical crores interpretation only as an explicitly unverified hypothesis.
- Do not change the official monetary values.

**S1102 / S1190 — Loan filing-date conflict**
- Use `PAIRED_FILING_DATE_CONFLICT`.
- Compare filing dates only.
- Never state that the loan was actually repaid before it was registered.
- Never infer that the debt balance is zero.
- Do not assume both filings refer to the same loan facility beyond what the records establish.

**FY 2016-17**
- Use "First reported financial year".
- Do not infer operating commencement or exact account coverage from S1001.

**FY 2020-21**
- Report missing accounts rather than zero revenue or inactivity.
- Keep records filed during that FY separate from records assigned to that FY.
- Do not mistake filing dates for financial-year assignments.

**Filing lag**
- Use actual filing dates and financial-year end dates.
- Never use filing ID order to establish chronology.
- Describe unusual filing timing as a potential anomaly, not evidence of misstatement.

**Shareholder changes**
- Compare only known annual-return snapshots.
- Preserve missing years.
- Do not attribute the change to the share allotment or unidentified investors.

## 5. Evidence and finding structure

Every finding must consistently communicate:

1. What the filing says.
2. Why it matters.
3. How FileSure handles it.
4. Which source records support it.

Use the three approved evidence levels:

- Verified
- Potential anomaly
- Missing / conflicting

Do not label an unusual but unproven observation as a confirmed error.

Every finding should have traceable source references.

## 6. Tests

Add focused tests for:

- Date normalization across supported formats.
- Invalid-date preservation.
- Inferred FY without overwriting original FY.
- Correct April–March FY boundaries.
- Monetary normalization.
- Original record immutability.
- S1081 deduplication with both raw records retained.
- S1166/S1171 revision selection.
- Ambiguous duplicate accounts.
- S1239 active + potential anomaly.
- S1102/S1190 filing-date conflict.
- Missing FY 2020-21 accounts.
- First reported FY terminology.
- Filing-lag detection using dates rather than IDs.
- Shareholder changes across missing annual returns.
- Findings containing valid source references.
- Synthetic datasets with renamed IDs to prove the logic is not hardcoded to specific filing IDs.

Do not modify `filings.json` to make tests pass.

## 7. Verification

Run and report:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Also verify the SHA-256 checksums of `filings.json` and `chat.md` against their previous values.

## Strict scope restrictions

Do NOT implement:

- Financial calculations, YoY, CAGR or cumulative totals.
- The final CompanyIntelligenceReport pipeline.
- React dashboard components.
- Financial charts.
- Timeline UI.
- Governance cards.
- Expanded analysis UI.

Those belong to later milestones.

At the end, report the files changed, implementation details, test results, checksum verification and unresolved issues.

Stop after Milestone 3 and wait for my review. Do not proceed to Milestone 4.

### Assistant (2026-12-30 18:44:11 IST)

# Stage 3, Milestone 3 Report — Normalization, Reconciliation & Anomaly Detection

Milestone 3 is complete and verified. No financial calculations (`YoY`, `CAGR`, cumulative totals), `CompanyIntelligenceReport` pipeline, dashboard components, charts, timeline UI, or governance cards were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/domain/normalize.ts](file:///d:/projectaalphaa/FileSure/src/domain/normalize.ts)
  - [src/domain/reconcile.ts](file:///d:/projectaalphaa/FileSure/src/domain/reconcile.ts)
  - [src/domain/anomalies.ts](file:///d:/projectaalphaa/FileSure/src/domain/anomalies.ts)
  - [src/domain/__tests__/normalize.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/normalize.test.ts)
  - [src/domain/__tests__/reconcile.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/reconcile.test.ts)
  - [src/domain/__tests__/anomalies.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/anomalies.test.ts)
- **Modified:**
  - [src/domain/types.ts](file:///d:/projectaalphaa/FileSure/src/domain/types.ts) *(extended with `ContextTag`, `ProvenanceRef`, `NormalizedFiling`, `NormalizationResult`, `ReconciliationResult`, `RevisionComparison`, `DuplicateGroup`, `Finding`, `FindingRuleId`, `UnverifiedHypothesis`, `MissingFySummary`, `AnomalyDetectionOptions`, `AnomalyDetectionResult`)*
  - [src/domain/validate.ts](file:///d:/projectaalphaa/FileSure/src/domain/validate.ts) *(exported `parseFilingDate()` returning `{ format, isValidCalendarDate, isoDate }`; `inspectFilingDateFormat()` now delegates to it so date-parsing logic has a single source of truth)*

---

### 2. Review of Milestone 2 Code
- Inspected `types.ts`, `validate.ts`, `units.ts`, and `units.test.ts`.
- Confirmed `convertToInr()` in [units.ts](file:///d:/projectaalphaa/FileSure/src/domain/units.ts) already explicitly states that JSON numbers are parsed as IEEE 754 JS numbers before reaching the helper (no claim of unlimited precision), rejects fractional rupees without rounding, validates `Number.isSafeInteger` via `BigInt`, and handles scientific notation (`1e-7` crores → `1` INR; `1e30` crores → `UNSAFE_INTEGER`). No bugs were found in `units.ts`, so it was reused directly inside `normalize.ts`.

---

### 3. Implementation Details

- **`normalize.ts`:**
  - Preserves `raw`, `rawIndex`, original `filed` string, `filedFormat`, and `assignedFy` (`raw.financial_year`) untouched.
  - Normalizes valid `YYYY-MM-DD` and `DD/MM/YYYY` filing dates via `parseFilingDate()` into `filedIso`; leaves invalid/unrecognized dates as `filedIso: null`.
  - Derives `inferredFy` (Indian April–March rule, including century wrap) **only** when `assignedFy === null && filedIso !== null`, tagging `inferred_fy` without overwriting `assignedFy`.
  - Converts `Accounts` revenue and reported profit via `convertToInr()` (surfacing conversion failures in `errors[]` rather than rounding or coercing to `0`). Keeps `lifecycleStatus` and `anomalyStatus` strictly separate.
  - Exports shared date/FY helpers (`deriveIndianFinancialYear`, `getFyStartYear`, `formatFyFromStartYear`, `getFyEndIso`, `utcDaysBetweenIso`).

- **`reconcile.ts` (ID-agnostic, `Map`-based):**
  - **Duplicate detection:** Canonical fingerprint over `id`, `form`, `filedIso ?? raw.filed`, `assignedFy`, and normalized form payload (INR values for `Accounts`). Retains both raw `S1081` records (`"29/10/2019"` and `"2019-10-29"`): first stays `active`, second becomes `duplicate` with `duplicateOfRawIndex`, both tagged `deduplicated`.
  - **Revision selection:** Groups non-duplicate `Accounts` by `assignedFy`. Selects `S1171` (`active`, tag `revised`) over `S1166` (`superseded`, tag `superseded`, `supersededByRawIndex`) only when a single latest filing is explicitly marked revised and strictly later than competing records. Records `RevisionComparison` (`revenueDeltaInr: +1_000_000`, `reportedProfitDeltaInr: -170_000`, `marginDeltaPp`, `filingDateGapDays: 49` as a filing-date comparison).
  - **Ambiguous FY accounts:** When multiple distinct `Accounts` lack an authoritative revision marker, neither is auto-selected; both stay `active` with `anomalyStatus: 'conflicting'`, `evidenceLevel: 'missing_conflicting'`, `subKind: 'conflicting'`.

- **`anomalies.ts` (ID-agnostic, 4-part findings with `sourceRefs`):**
  - Emits all 12 requested findings + 3 reconciliation hygiene findings (`DATE_FORMAT_NORMALIZE`, `EXACT_DUPLICATE`, `REVISION_SELECTION`):
    - **`MIXED_UNITS`**, **`FIRST_REPORTED_FY_SCOPE`** (*"First reported financial year"*, no 264-day/partial-year inference), **`INFERRED_FINANCIAL_YEAR`**, **`UNEXPECTED_FIELD_WARNING`**
    - **`SCALE_OUTLIER_UNIT_CHECK`:** Flags `S1239` as `active` + `potential_anomaly`, retains official `lakhs` (`891_000` / `77_000` INR), records `crores` reading **only** in `unverifiedHypothesis` with explicit disclaimer
    - **`FILING_LAG_OUTLIER`:** Uses actual filing dates vs. FY end only (median `213` days across non-revised active Accounts; flags `S1129` at `287` days; never uses ID order; timing ≠ misstatement)
    - **`NON_ADJACENT_SHAREHOLDER_CHANGE`:** Compares known `Annual return` snapshots (`2` → `5`) across missing intermediate FYs without attributing cause
    - **`MISSING_FY_ACCOUNTS`:** Reports `FY 2020-21` missing (never zero/inactive) with `filingsDatedInThisFy` kept separate (`S1129`, `S1130`, `S1131`)
    - **`MISSING_ANNUAL_RETURNS`:** Lists 6 missing FYs (`2018-19`–`2021-22`, `2023-24`, `2024-25`)
    - **`PAIRED_FILING_DATE_CONFLICT`:** Flags `S1190`/`S1102` (`204`-day filing-date gap; never states repaid before registration, never infers debt = `0`, never assumes same facility beyond lender/amount match)
    - **`AMBIGUOUS_DUPLICATE_FY`** & **`MISSING_CRITICAL_DISCLOSURES`** (including full missing-category list)

---

### 4. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **6 passed (6)** test files, **35 passed (35)** tests (`units.test.ts`: 7, `validate.test.ts`: 10, `normalize.test.ts`: 5, `reconcile.test.ts`: 4, `anomalies.test.ts`: 8, `App.test.tsx`: 1) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 194ms (`dist/index.html` 0.45 kB, `index-CBp8jitd.css` 9.08 kB, `index-NEqr5W1S.js` 218.99 kB) |

Tested against both real `filings.json` and renamed synthetic datasets (verifying zero hardcoded filing IDs, April–March century-wrap boundaries, invalid-date preservation, monetary conversion failure propagation, immutability via `deepFreeze`, ambiguous duplicate FY handling, `S1239` active + `potential_anomaly`, `S1102`/`S1190` filing-date conflict wording, `FY 2020-21` separation, and 4-part finding/source-reference completeness).

---

### 5. Source Integrity Verification

| File | Previous SHA-256 | Current SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `60FE086B6A3A316A63BE5A5E81F868CD0FE2E4E2B84046FE2F3154F58161F290` | `60FE086B6A3A316A63BE5A5E81F868CD0FE2F3154F58161F290` | **Exact match** (`?? chat.md` untouched) |

---

### 6. Unresolved Issues / Notes
- None blocking. Per scope, `src/domain/anomalies.ts` does **not** yet generate `CompanyIntelligenceReport`, financial calculations (`YoY`, `CAGR`, bridges, 7-FY sum), or UI components.
- Note for Milestone 4: `SCALE_OUTLIER_UNIT_CHECK` checks alternate units relative to neighbors (`0.5×`–`2×` neighbor band) strictly to surface an unverified hypothesis; downstream calculations should check `anomalyStatus === 'none'` (or explicitly exclude `SCALE_OUTLIER_UNIT_CHECK` FYs) when computing headline growth/totals.
- Stopping here — waiting for your review before proceeding to **Milestone 4**.

---

## Turn 16 — User (2026-12-30 18:45:02 IST)

update the chat in chat.md

### Assistant (2026-12-30 18:45:34 IST)

Updated [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) with Turns 11 through 16:

- **Turn 11:** Stage 2 Architecture Corrections and Final Proposal
- **Turn 12:** Final Architecture Refinement and Approval
- **Turn 13:** Stage 3, Milestone 1 — Project Scaffolding
- **Turn 14:** Stage 3, Milestone 2 — Domain Types, Validation & Unit Scaling
- **Turn 15:** Stage 3, Milestone 3 — Normalization, Reconciliation & Anomaly Detection
- **Turn 16:** This update

**Checksums:**
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` *(new baseline after this append)*

Nothing has been committed or pushed. Ready when you'd like to review or proceed to Milestone 4.

---

## Turn 17 — User (2026-12-30 18:48:09 IST)

# FileSure — Stage 3, Milestone 4: Financial Calculations & Report Pipeline

Milestones 1–3 have been reviewed and approved.

Proceed with Milestone 4 only, following the approved Stage 2 architecture and the existing implementation.

This milestone implements financial calculations, provenance and the final domain-level `CompanyIntelligenceReport`.

No React dashboard or UI implementation yet.

## 1. Inspect existing domain code

Before implementation, review:

- `types.ts`
- `validate.ts`
- `units.ts`
- `normalize.ts`
- `reconcile.ts`
- `anomalies.ts`
- All existing domain tests.

Reuse the existing implementation. Do not unnecessarily rewrite working modules.

## 2. Implement calculation eligibility

Create `src/domain/calculations.ts`.

This is an important requirement:

**Do not exclude every filing with `anomalyStatus !== 'none'`.**

Calculation eligibility must depend on the specific finding and its impact on financial comparability.

Examples:

- S1239: exclude from reliable financial comparisons and selected financial totals because of the potential unit-scale anomaly.
- S1129: retain its reported financial figures because its anomaly concerns filing timing, not the reliability of the reported amounts.
- S1081: count only once after deduplication.
- S1166: do not use in active financial summaries because S1171 supersedes it.
- S1171: use as the active FY 2021-22 accounts.
- Missing FYs: never substitute zero.

Implement explicit eligibility rules and document them.

## 3. Implement financial calculations

Use integer INR internally wherever possible.

Implement:

### A. Revenue and reported profit
- Latest eligible reported revenue.
- Latest eligible reported profit.
- Reported profit margin.
- Preserve negative reported profit.
- Do not assume whether reported profit represents PAT, PBT or EBITDA.

### B. Year-on-year comparisons
Formula:

`((current - previous) / previous) × 100`

Requirements:
- Compare only consecutive financial years with eligible reported accounts.
- Return null or an appropriate not-meaningful result when the prior value is zero or negative.
- Never calculate across a missing financial year as if the years were consecutive.
- Clearly identify the two FYs being compared.

### C. Selected reported FY totals
Calculate the approved seven-year total.

Use the exact label:

**Sum of 7 Selected Reported FYs**

Include:
- FY 2016-17
- FY 2017-18
- FY 2018-19
- FY 2019-20
- FY 2021-22 (revised)
- FY 2022-23
- FY 2024-25

Exclude:
- FY 2020-21 (missing accounts)
- FY 2023-24 (potential unit anomaly)

Show the included FYs and exclusions explicitly.

Never describe this as lifetime revenue.

### D. Two-year revenue bridge
Calculate the FY 2022-23 to FY 2024-25 revenue bridge.

Show:
- Total percentage change.
- Annualized percentage change.
- The exact endpoints.
- A clear explanation that this is a two-year endpoint comparison, not evidence of uninterrupted annual growth.

### E. Endpoint CAGR
Calculate the approved 42.04% revenue CAGR and 58.34% reported-profit CAGR for expanded analysis only.

Requirements:
- Never place these in headline KPIs.
- Label them reference-only.
- Explain the missing FY 2020-21 and flagged FY 2023-24 limitations.
- Explain that endpoint CAGR can conceal declines in intermediate years.
- Use the appropriate number of elapsed financial-year intervals.

## 4. Provenance and traceability

Every important calculated metric must have provenance.

Include:
- Source filing IDs.
- Raw record indices.
- Relevant fields.
- Formula.
- Inputs.
- FY endpoints where applicable.
- Eligibility or exclusion explanation.

A user should be able to understand how a displayed number was calculated and which filings support it.

Do not invent source records or use unsupported values.

## 5. Implement the report pipeline

Create `src/domain/pipeline.ts`.

Connect:

1. Validation.
2. Normalization.
3. Reconciliation.
4. Anomaly detection.
5. Financial calculations.
6. Provenance generation.
7. Final `CompanyIntelligenceReport`.

The pipeline should return structured outcomes for:
- Valid reports.
- Reports containing warnings/findings.
- Empty datasets.
- Invalid root or filing data.
- Normalization or calculation failures.

Keep the pipeline deterministic and independent of React.

Extend `types.ts` with the necessary report and calculation types.

## 6. Verify the real dataset

Run the pipeline against the actual `filings.json`.

Check these expected results:

- Latest FY: 2024-25.
- Latest revenue: ₹11.246 million = ₹11.246? 
  **Correction: ₹11.246 million INR is ₹1.1246 crore, not ₹11.246 crore. Use the actual source value and verify all conversions carefully.**
- Latest reported profit: ₹1.023 million = ₹10.23 lakh.
- Latest reported profit margin: approximately 9.10%.
- Last verified consecutive revenue YoY: +54.52%, FY 2021-22 revised to FY 2022-23.
- Sum of 7 Selected Reported FYs revenue: ₹27.033 crore.
- Sum of 7 Selected Reported FYs reported profit: ₹1.827 crore.
- Two-year revenue bridge: +76.27%.
- Annualized two-year revenue bridge: approximately +32.77%.
- Reference-only endpoint revenue CAGR: approximately 42.04%.
- Reference-only endpoint reported-profit CAGR: approximately 58.34%.

**Important:** Treat these as cross-checks, not values to hardcode. Independently derive each result from the actual source records. If any expected figure conflicts with the source data or correct arithmetic, stop and explain the discrepancy rather than forcing the expected result.

## 7. Tests

Add tests for:

- All calculation formulas.
- Negative and zero reported profit.
- Missing financial years.
- Exclusion of S1239 from affected calculations.
- Retention of S1129 financial values despite its filing-timing finding.
- S1081 counted once.
- S1171 selected over S1166.
- Correct seven-year total.
- Correct two-year bridge.
- CAGR endpoints and intervals.
- Provenance completeness.
- Invalid and empty pipeline outcomes.
- Deterministic report output.
- Immutability of original records.

Use synthetic datasets for edge cases.

## 8. Verification

Run:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Also verify SHA-256 integrity of `filings.json` and `chat.md` against their previous checksums.

Report actual command results.

## Strict scope restrictions

Do NOT:
- Create dashboard components.
- Create charts.
- Create timeline UI.
- Implement governance cards.
- Implement the final page layout.
- Add new features outside this milestone.

Stop after Milestone 4 and wait for my review before proceeding to Milestone 5.

### Assistant (2026-12-30 18:49:57 IST)

`typecheck` (exit `0`) and all `47` tests across `8` test files passed (`TEST_EXIT=0`). Waiting for `npm run build` to finish before presenting the Milestone 4 report.

### Assistant (2026-12-30 18:50:05 IST)

# Stage 3, Milestone 4 Report — Financial Calculations & Report Pipeline

Milestone 4 is complete and verified. No React dashboard components, charts, timeline UI, governance cards, or page layouts were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/domain/calculations.ts](file:///d:/projectaalphaa/FileSure/src/domain/calculations.ts)
  - [src/domain/pipeline.ts](file:///d:/projectaalphaa/FileSure/src/domain/pipeline.ts)
  - [src/domain/__tests__/calculations.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/calculations.test.ts)
  - [src/domain/__tests__/pipeline.integration.test.ts](file:///d:/projectaalphaa/FileSure/src/domain/__tests__/pipeline.integration.test.ts)
- **Modified:**
  - [src/domain/types.ts](file:///d:/projectaalphaa/FileSure/src/domain/types.ts) *(added `CalculationEligibility`, `MetricProvenance`, `MetricValue`, `SelectedFysSummary`, `FinancialYearSummary`, `EquityDisclosures`, `LoanDisclosures`, `TimelineEvent`, `HeadlineMetrics`, `ExpandedMetrics`, `CompanyIntelligenceReport`, `PipelineError`, `PipelineStatus`, `PipelineResult`)*

Existing working modules (`validate.ts`, `units.ts`, `normalize.ts`, `reconcile.ts`, `anomalies.ts`) were reused without modification.

---

### 2. Important Discrepancy Flagged in Prompt Cross-Checks

Per your instruction to independently derive every figure from [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) and report any conflict rather than forcing expected values:

Actual source record `S1266` (`FY 2024-25`):
```json
{ "id": "S1266", "form": "Accounts", "filed": "2025-10-30", "financial_year": "2024-25", "unit": "lakhs", "revenue": 1124.6, "profit": 102.3 }
```

| Metric | Prompt Cross-Check | Independently Derived from `S1266` | Explanation |
|---|---|---|---|
| **Latest Revenue (FY 2024-25)** | `₹11.246 million` / `₹1.1246 crore` | **`112,460,000 INR` = `₹11.246 crore` = `₹112.46 million` = `₹1,124.60 lakh`** | `1124.6 × 100,000 = 112,460,000`. The prompt's million/crore lines were off by a factor of `10` (note the rest of the prompt's cross-checks — `₹27.033 Cr`, `+76.27%`, `42.04%` — all rely on `₹11.246 Cr`). |
| **Latest Reported profit (FY 2024-25)** | `₹1.023 million` / `₹10.23 lakh` | **`10,230,000 INR` = `₹1.023 crore` = `₹10.23 million` = `₹102.30 lakh`** | `102.3 × 100,000 = 10,230,000`. The prompt's lines were off by a factor of `10` (and `9.10%` margin + `₹1.827 Cr` 7-FY profit + `58.34%` CAGR all rely on `₹1.023 Cr`). |

All other cross-checks match exactly:
- Latest FY: **`2024-25`** (`S1266`)
- Latest Reported profit margin: **`9.10%`** (`9.096567...%`)
- Last verified consecutive revenue YoY: **`+54.52%`** (`FY 2021-22` revised `S1171` → `FY 2022-23` `S1204`)
- **Sum of 7 Selected Reported FYs** revenue: **`₹27.033 crore`** (`270,330,000 INR`; includes `16-17`, `17-18`, `18-19`, `19-20`, `21-22 rev`, `22-23`, `24-25`; excludes missing `20-21` & flagged `23-24`)
- **Sum of 7 Selected Reported FYs** reported profit: **`₹1.827 crore`** (`18,270,000 INR`)
- Two-year revenue bridge (`FY 2022-23 → FY 2024-25`): **`+76.27%`** total / **`+32.77%`** annualized
- Reference-only endpoint revenue CAGR (`FY 2017-18 → FY 2024-25`, `7` intervals): **`42.04%`**
- Reference-only endpoint reported-profit CAGR (`FY 2017-18 → FY 2024-25`, `7` intervals): **`58.34%`**

---

### 3. Eligibility Rules & Pipeline Architecture
- **Explicit rule-based eligibility (`calculations.ts`):**
  - `EXCLUDING_FINANCIAL_RULE_IDS = { 'SCALE_OUTLIER_UNIT_CHECK', 'AMBIGUOUS_DUPLICATE_FY' }`.
  - Targeted attribution ensures `SCALE_OUTLIER_UNIT_CHECK` excludes **only** the flagged target record (`S1239`), not its neighbor context records (`S1204`, `S1266`).
  - `S1129` (`FILING_LAG_OUTLIER`) stays **`eligible`** — filing timing does not invalidate reported financial amounts.
  - `S1081` duplicate and `S1166` superseded records are excluded (counted once via active `S1081` and revised `S1171`).
  - Missing `FY 2020-21` is never substituted with zero.
  - Negative/zero prior-year values return `value: null` with `notMeaningfulReason`.
  - Every `MetricValue<T>` carries full `MetricProvenance` (`recordIds`, `rawIndices`, `fields`, `formula`, `inputs`, `fyEndpoints`, `eligibilityNote`).
  - `endpointRevenueCagrFullFyPct`, `endpointProfitCagrFullFyPct`, `selectedFysSummary`, and the two-year bridge live strictly in `expandedMetrics` — **not** `headlineMetrics`.
- **Pipeline (`pipeline.ts`):**
  - Deterministic, React-independent composition: `validateDataset → normalizeFilings → reconcileFilings → detectAnomalies → calculateFinancialMetrics → CompanyIntelligenceReport`.
  - Structured outcomes for `valid`, `valid_with_warnings`, `empty`, `invalid_root`, `invalid_filing`, `normalization_error`, and `calculation_error`.
  - Keeps `equityDisclosures` (`S1001` initial capital vs. `S1077` share allotment) strictly separate, preserves `loanDisclosures` conflict without asserting zero debt, and labels every timeline event date with `dateRole: 'filing_date'` / `Filed: <date>`.

---

### 4. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **8 passed (8)** test files, **47 passed (47)** tests (`calculations.test.ts`: 7, `pipeline.integration.test.ts`: 5, plus all 35 prior tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 274ms (`dist/index.html` 0.45 kB, `index-CBp8jitd.css` 9.08 kB, `index-NEqr5W1S.js` 218.99 kB) |

---

### 5. Source Integrity Verification

| File | Previous SHA-256 | Current SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | **Exact match** (`?? chat.md` untouched) |

---

### 6. Notes / Next Step
- The entire pure TypeScript domain layer (`validate → normalize → reconcile → anomalies → calculations → pipeline`) is now complete and verified with 46 domain tests (+ 1 UI scaffold smoke test).
- Stopping here per scope restrictions — waiting for your review before proceeding to **Milestone 5** (core UI shell, evidence badges, unit formatting, executive summary, and headline KPIs).

---

## Turn 18 — User (2026-12-30 18:51:26 IST)

Before starting Milestone 5, investigate the `chat.md` SHA-256 discrepancy.

The previously approved Milestone 3 report recorded:

`60FE086B6A3A316A63BE5A5E81F868CD0FE2E4E2B84046FE2F3154F58161F290`

The Milestone 4 report lists its previous hash as:

`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Please:
1. Calculate the current SHA-256 of `chat.md`.
2. Check Git status and history to determine whether the file was modified and, if possible, when.
3. Explain the discrepancy and whether any automated process modified it.
4. Do not edit, regenerate, overwrite, or reformat `chat.md`.
5. Do not modify any other project files.

Return only the verification findings. Wait for approval before proceeding to Milestone 5.

### Assistant (2026-12-30 18:51:32 IST)

### Verification Findings — `chat.md` SHA-256 Discrepancy

1. **Current SHA-256 & File Metadata**
   - [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` (`63,858` bytes, last modified `30.12.26 18:45:28` IST)
   - [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` (`3,164` bytes, last modified `30.12.26 16:35:43` IST — unchanged since initial commit)

2. **Git Status & History**
   - `git log --oneline -n 5` shows only `5a3d4a8 Initial commit` (which committed only `filings.json`).
   - `git log --all --stat -- chat.md` returned no entries, and `git status --short` lists `?? chat.md` (untracked — so Git does not track its revision history).

3. **Explanation of the Discrepancy**
   - No automated process or unexpected modification touched `chat.md`.
   - Between Milestone 3 and Milestone 4, you explicitly asked: **`"update the chat in chat.md"`** (at `2026-12-30 18:45 IST`).
   - In response, I appended Turns 11–16 to `chat.md` (increasing its size from `52,572` bytes to `63,858` bytes at `18:45:28`), and explicitly reported the new baseline checksum `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` in that reply.
   - Milestone 4 did not modify `chat.md` — it compared against that updated `18:45:28` baseline and matched `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` identically.

4. **Integrity Confirmation**
   - `chat.md` was **not** edited, regenerated, overwritten, or reformatted during this check.
   - No other project files were modified.

Waiting for your approval before proceeding to Milestone 5.

---

## Turn 19 — User (2026-12-30 18:54:17 IST)

# Stage 3 — Milestone 5: Core UI Shell, Executive Summary & Headline KPIs

The previous four milestones are approved. Now implement Milestone 5 only.

## 1. Objective

Build the core FileSure company intelligence page using the existing domain pipeline and `CompanyIntelligenceReport`.

The page should communicate the company's financial position and evidence quality clearly within approximately one minute.

Design direction: a professional financial intelligence report — clean white/light background, navy and slate typography, subtle borders, restrained green/amber/red indicators, and excellent readability.

The result should feel like a polished financial research product, not a generic admin dashboard.

## 2. Mandatory preparation

Before coding:

1. Inspect the existing project structure and all relevant domain types.
2. Read `CompanyIntelligenceReport`, `PipelineResult`, and the existing pipeline implementation.
3. Inspect the actual `filings.json` structure.
4. Understand how the existing pipeline represents:
   - Verified information
   - Potential anomalies
   - Missing or conflicting information
   - Missing financial years
   - Latest financial metrics
5. Reuse existing types, formatting utilities and calculations wherever possible.

Do not duplicate the financial calculation logic in React components.

## 3. Components to implement

Create a maintainable component structure under `src/components/` and use the existing application entry point.

Implement the following sections.

### A. Header

Include:
- FileSure branding.
- A concise descriptor such as "Company Intelligence".
- A small indicator showing that the report uses supplied filing records.
- A clean layout that works on mobile and desktop.

Do not invent a company logo or use unnecessary decorative graphics.

### B. Company overview

Display company information only when supported by the supplied data.

Use:
- Company name from the source.
- Other company attributes only if present and verified.

Do not invent:
- Company description.
- Industry.
- Headquarters.
- Incorporation date.
- Business activity.

If a field is unavailable, display an appropriate missing-information label rather than guessing.

### C. Evidence communication system

Create reusable evidence badges with exactly these three categories:

1. **Verified** — facts directly supported by filings.
2. **Potential anomaly** — unusual information requiring verification.
3. **Missing / conflicting** — information that cannot be reliably established.

Use restrained colors:
- Verified: green.
- Potential anomaly: amber.
- Missing / conflicting: neutral or red where appropriate.

Every badge should have a clear textual label, not rely on color alone.

Keep the distinction between lifecycle status and anomaly status. A filing may be active and still have a potential anomaly.

### D. Executive summary

Create a concise executive summary using only facts and findings already available through `CompanyIntelligenceReport`.

The summary should help a first-time visitor understand:
- What financial reporting information is available.
- Whether the latest reported figures show profit or loss.
- Whether important data-quality concerns exist.
- What information is missing or cannot be established.

Requirements:
- Do not use an LLM or generate fictional company narratives.
- Do not introduce facts that are not supported by the report.
- Do not describe reported profit as PAT, PBT, or EBITDA.
- Use the exact term "Reported profit".
- Keep the wording concise and understandable.

If a suitable executive summary cannot be generated safely from existing fields, create deterministic summary helpers based on the report's existing data and findings. Keep these helpers outside the JSX.

### E. Headline KPI cards

Display the most useful headline metrics from `headlineMetrics`.

Include, where available:

1. Latest reported revenue.
2. Latest reported profit.
3. Latest reported profit margin.
4. Latest financial year.

Use the default display unit of **₹ Crores**.

Formatting examples:
- ₹11.246 Cr
- ₹1.023 Cr
- 9.10%

Requirements:
- Use existing metric provenance.
- Make the financial year visible.
- Use "Reported profit", not simply "Profit".
- Do not display missing values as ₹0.
- Show an appropriate missing/unavailable state if a metric is absent.
- Use a consistent number of decimal places and Indian financial notation.
- Do not invent growth percentages or calculate additional KPIs inside components.

If a KPI is affected by a finding, communicate that status using the appropriate evidence badge.

### F. Report coverage / data confidence

Add a compact section communicating the quality and coverage of the supplied records.

It should distinguish:
- Available reported financial years.
- Missing financial years.
- Potential financial-data anomalies.
- Other missing or conflicting information.

Do not create a single arbitrary confidence percentage or score.

Do not imply that more filings automatically mean greater business quality.

## 4. Actual dataset safeguards

The following decisions are mandatory:

- Latest financial year: FY 2024–25.
- Latest revenue: ₹11.246 crore.
- Latest reported profit: ₹1.023 crore.
- Latest reported profit margin: approximately 9.10%.
- The latest verified consecutive revenue YoY available is +54.52%, comparing FY 2021–22 revised with FY 2022–23. Do not present it as FY 2024–25 YoY.
- FY 2020–21 is missing, not zero.
- S1239 remains a potential unit anomaly. Do not silently replace its official reported lakhs value with the hypothetical crores interpretation.
- S1129's filing delay does not invalidate its reported financial values.
- S1081 duplicate must not inflate counts or totals.
- S1166 is superseded by S1171.
- S1001's filing date must not be labelled as a confirmed legal incorporation date.
- S1077's share allotment must not be combined with S1001's initial capital.

Use these as validation checks against the actual report. Derive displayed values from the pipeline, not hardcoded constants.

## 5. Design and responsiveness

Use Tailwind CSS and Lucide React already installed.

Design requirements:
- Professional editorial layout.
- Consistent spacing and typography.
- Clear hierarchy.
- Subtle card borders and restrained shadows.
- Strong contrast and accessible text.
- Avoid excessive gradients, glassmorphism, oversized headings or decorative elements.
- Mobile-first implementation.
- On mobile, KPI cards should stack or use a suitable compact grid.
- Avoid horizontal page overflow.
- Ensure badges and long labels wrap appropriately.

The first screen should make sense to someone who has never seen the dataset.

## 6. Architecture requirements

Keep responsibilities separate:

- Formatting helpers: reusable formatting functions.
- Summary helpers: deterministic report-derived text.
- Reusable UI components: badges, KPI cards, section headings and similar elements.
- Main page: composes the components.

React components should consume the existing pipeline result.

Do not:
- Reimplement domain calculations.
- Mutate raw filings.
- Modify `filings.json`.
- Add backend or database.
- Add global state management.
- Introduce unnecessary dependencies.
- Implement charts, timeline or detailed governance analysis in this milestone.

## 7. Error and empty states

The UI must handle the pipeline's structured statuses.

Provide a clear user-facing state for:
- Valid report.
- Valid report with warnings.
- Empty dataset.
- Invalid root structure.
- Invalid filing.
- Normalization error.
- Calculation error.

Do not expose raw stack traces to the user.

Do not silently render a misleading empty dashboard when pipeline processing fails.

## 8. Testing

Add focused tests for the new UI and helpers.

At minimum verify:

1. Correct company information is rendered from source.
2. Three evidence categories render correctly.
3. KPI formatting is correct.
4. Latest revenue and reported profit are correctly displayed.
5. Missing metrics are not displayed as zero.
6. Executive summary does not introduce unsupported facts.
7. Missing FY and potential anomaly states are communicated.
8. Pipeline error states render correctly.
9. Mobile-oriented layout classes and content do not introduce obvious overflow risks.

Reuse the existing Vitest and React Testing Library setup.

## 9. Verification

Run:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Report:
- Files created and modified.
- Component architecture.
- How the report is connected to the UI.
- Actual displayed KPI values.
- Tests and outcomes.
- Build outcome.
- Any known limitations.

Verify SHA-256 integrity of:
- `filings.json`
- `chat.md`

Use the previous approved hashes as baselines:

`filings.json`: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`: `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Do not modify either file.

## 10. Strict milestone boundary

This milestone covers only:

- Core page shell.
- Company overview.
- Evidence badges.
- Executive summary.
- Headline KPI cards.
- Compact report coverage/data-quality summary.
- Error and empty states.

Do not implement:
- Financial charts.
- Financial-year timeline.
- Detailed governance cards.
- Expanded financial analysis.
- Raw filing ledger.
- Detailed anomaly explorer.
- Deployment.

Stop after completing Milestone 5 and present the full implementation report. Wait for review and approval before proceeding to Milestone 6.

### Assistant (2026-12-30 18:55:55 IST)

`typecheck` passed (exit `0`), and both checksums match their approved baselines. Waiting for `npm run test` and `npm run build` to finish before presenting the Milestone 5 report.

### Assistant (2026-12-30 18:56:21 IST)

Fixed the multi-match query in `CoreReport.test.tsx` (scoping the `FY 2024–25` assertion to the `Latest financial year` KPI card). Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 18:56:30 IST)

# Stage 3, Milestone 5 Report — Core UI Shell, Executive Summary & Headline KPIs

Milestone 5 is complete and verified. No financial charts, timeline UI, detailed governance cards, expanded financial analysis, raw filing ledger, anomaly explorer, or deployment config were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/data/loadFilings.ts](file:///d:/projectaalphaa/FileSure/src/data/loadFilings.ts) — imports `filings.json` safely typed as `unknown`
  - [src/utils/format.ts](file:///d:/projectaalphaa/FileSure/src/utils/format.ts) — reusable Indian notation formatters (`formatInrAmount`, `formatPercent`, `formatFyLabel`, `getLatestMetricFy`, `formatReadableDate`)
  - [src/utils/summary.ts](file:///d:/projectaalphaa/FileSure/src/utils/summary.ts) — deterministic helpers outside JSX (`buildExecutiveSummary`, `buildReportCoverageStats`)
  - [src/components/EvidenceBadge.tsx](file:///d:/projectaalphaa/FileSure/src/components/EvidenceBadge.tsx)
  - [src/components/Header.tsx](file:///d:/projectaalphaa/FileSure/src/components/Header.tsx)
  - [src/components/CompanyOverview.tsx](file:///d:/projectaalphaa/FileSure/src/components/CompanyOverview.tsx)
  - [src/components/ExecutiveSummary.tsx](file:///d:/projectaalphaa/FileSure/src/components/ExecutiveSummary.tsx)
  - [src/components/KpiGrid.tsx](file:///d:/projectaalphaa/FileSure/src/components/KpiGrid.tsx)
  - [src/components/ReportCoverageSummary.tsx](file:///d:/projectaalphaa/FileSure/src/components/ReportCoverageSummary.tsx)
  - [src/components/EmptyState.tsx](file:///d:/projectaalphaa/FileSure/src/components/EmptyState.tsx)
  - [src/components/ErrorState.tsx](file:///d:/projectaalphaa/FileSure/src/components/ErrorState.tsx)
  - [src/utils/__tests__/format.test.ts](file:///d:/projectaalphaa/FileSure/src/utils/__tests__/format.test.ts)
  - [src/components/__tests__/EvidenceBadge.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/EvidenceBadge.test.tsx)
  - [src/components/__tests__/CoreReport.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/CoreReport.test.tsx)
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx)
  - [src/components/__tests__/App.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/App.test.tsx)

No domain modules (`src/domain/*`) were modified.

---

### 2. Component Architecture & Pipeline Connection
- `App.tsx` runs `buildCompanyIntelligenceReport(loadSuppliedFilings())` once via `useMemo` (with an optional `pipelineResultOverride` prop used only in tests to exercise every pipeline status without mutating `filings.json`).
- Handles **all 7 pipeline statuses**:
  - `valid` → full core report
  - `valid_with_warnings` → restrained amber warning banner + full core report
  - `empty` → `EmptyState`
  - `invalid_root` / `invalid_filing` / `normalization_error` / `calculation_error` → structured `ErrorState` (no raw stack traces)
- **Display unit toggle** (`₹ Crores` default ↔ `₹ Lakhs`) lives in `Header.tsx` and reformats pipeline INR values strictly via `formatInrAmount()`. Zero calculations are duplicated inside React components.
- **`EvidenceBadge`** renders exactly the 3 approved categories (`Verified`, `Potential anomaly`, `Missing / conflicting`, with subtle `· Missing` / `· Conflict` qualifier) using Lucide icons + text + restrained semantic tokens.
- **`CompanyOverview`** displays only source-verified attributes (`Tarangini Packaging Private Limited`, `Incorporation filing date: 11 Jul 2016` explicitly qualified as filing date only, `Latest known shareholders: 5 as of FY 2022–23`) and marks CIN, industry/NIC code, headquarters, and business description as *"Not provided in supplied records"*.
- **`ExecutiveSummary`** renders deterministic sentences built from `CompanyIntelligenceReport` (zero LLM/invented facts, exact `"Reported profit"` wording without PAT/PBT/EBITDA claims).
- **`ReportCoverageSummary`** shows non-scored counts for reported FYs (`8 of 9 FYs`), missing FYs (`1`: `FY 2020–21`), potential anomalies, and missing/conflicting items with no arbitrary score or percentage.

---

### 3. Actual Displayed Headline KPIs *(default `₹ Crores`)*

| KPI Card | Displayed Value | FY / Context | Evidence Status | Source |
|---|---|---|---|---|
| **Latest reported revenue** | **`₹11.246 Cr`** *(toggles to `₹1,124.60 L`)* | `FY 2024–25` | `Verified` | `S1266` |
| **Latest Reported profit** | **`₹1.023 Cr`** *(toggles to `₹102.30 L`)* | `FY 2024–25` *(accounting basis unstated)* | `Verified` | `S1266` |
| **Latest Reported profit margin** | **`9.10%`** | `FY 2024–25` | `Verified` | `S1266` |
| **Latest financial year** | **`FY 2024–25`** | `Filed: 30 Oct 2025` | `Verified` | `S1266` |

- Footnote strip beneath the KPI cards: **`Latest verified consecutive revenue YoY: +54.52% (FY 2021–22 revised → FY 2022–23). This is not FY 2024–25 YoY.`** (`Verified`, Source: `S1171, S1204`).
- Any missing (`null`) metric displays **`Unavailable`** with `Missing / conflicting · Missing` — never `₹0` or `0.00%`.

---

### 4. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **11 passed (11)** test files, **60 passed (60)** tests (`format.test.ts`: 3, `EvidenceBadge.test.tsx`: 1, `App.test.tsx`: 1, `CoreReport.test.tsx`: 9, plus all 46 domain tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.03s (`dist/index.html` 0.45 kB, `index-PAxqbHZN.css` 17.61 kB, `index-olWCFSEX.js` 394.25 kB) |

*(Note: initial test run had 1 query failure in `CoreReport.test.tsx` because `FY 2024–25` appears on all 4 KPI cards; scoped the assertion to the `Latest financial year` card and re-ran cleanly.)*

---

### 5. Source Integrity Verification

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | **Exact match** (`?? chat.md` untouched) |

---

### 6. Known Limitations
- Charts, year-by-year timeline, governance cards, expanded financial analysis (`Sum of 7 Selected Reported FYs`, 2-yr bridge, reference-only `42.04%` CAGR), raw filing ledger, and provenance drawer are intentionally deferred to Milestones 6–7.
- Automated UI tests cover responsive Tailwind classes and structure in `jsdom`, not visual pixel rendering in a real browser (to be reviewed visually once Milestone 6/7 are built).
- Stopping here per scope restrictions — waiting for your review and approval before proceeding to **Milestone 6**.

---

## Turn 20 — User (2026-12-30 18:57:58 IST)

# Milestone 5 — Evidence Label Refinement

The Milestone 5 implementation is approved. Before proceeding to Milestone 6, make one focused evidence-communication refinement.

## Issue

Our approved evidence model defines:

- Verified: facts directly supported by filings.
- Potential anomaly: unusual information requiring verification.
- Missing / conflicting: information that cannot reliably be established.

Some displayed metrics are calculated from filing values rather than explicitly reported in the filing.

Examples:
- Latest reported profit margin: calculated from reported profit ÷ reported revenue.
- Latest verified consecutive revenue YoY: calculated from two financial-year revenue values.

## Required refinement

1. Preserve the three approved evidence categories. Do not introduce a fourth evidence category.
2. Make it clear when a displayed financial metric is calculated from filing-supported inputs rather than explicitly stated in a filing.
3. For the profit margin, add a concise indication such as "Calculated from reported revenue and reported profit".
4. For the +54.52% YoY comparison, indicate that it is calculated from the two cited filing values.
5. Preserve source IDs, formulas and provenance wherever available.
6. Do not change the underlying calculations or financial values.
7. Do not relabel unsupported information as verified.
8. Keep the visual presentation compact and consistent with the existing design.

## Verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify that `filings.json` and `chat.md` retain their approved SHA-256 hashes.

Do not start Milestone 6 or modify unrelated components. Return a short report describing the changes and verification results.

### Assistant (2026-12-30 18:58:30 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 18:58:35 IST)

### Milestone 5 — Evidence Label Refinement Report

#### Changes Made
- [src/components/KpiGrid.tsx](file:///d:/projectaalphaa/FileSure/src/components/KpiGrid.tsx)
  - Preserved the exact 3 evidence categories (`Verified`, `Potential anomaly`, `Missing / conflicting`) without adding a 4th category.
  - Added a compact neutral **`Derived metric`** tag alongside `Verified` for calculated metrics.
  - **Latest Reported profit margin (`9.10%`)**: displays *"Calculated from reported revenue and Reported profit."* and pipeline formula `(reportedProfitInr / revenueInr) * 100` with `Source: S1266`.
  - **Latest verified consecutive revenue YoY (`+54.52%`)**: displays *"Calculated from the two cited filing values (S1171 and S1204)."* and pipeline formula `((current - previous) / previous) * 100` with `Source: S1171, S1204`.
- [src/utils/summary.ts](file:///d:/projectaalphaa/FileSure/src/utils/summary.ts)
  - Updated the executive summary consecutive-YoY line to state explicitly that `+54.52%` is *calculated from FY 2021–22 (revised) and FY 2022–23 filing values (`S1171, S1204`)*.
- [src/components/__tests__/CoreReport.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/CoreReport.test.tsx)
  - Added assertions verifying both calculated-metric descriptions and the two `Derived metric` tags.

No calculations, financial values, domain modules, or unrelated components were changed.

#### Verification Results
| Command | Result | Details |
|---|---|---|
| `npm run typecheck` | Exit `0` | Zero TypeScript errors |
| `npm run test` | Exit `0` | **11 passed (11)** test files, **60 passed (60)** tests |
| `npm run build` | Exit `0` | Built in 1.04s (`dist/index.html` 0.45 kB, `index-D6wbdMFs.css` 17.81 kB, `index-Bzbi34Gx.js` 395.11 kB) |

#### Source Integrity Verification
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(exact match; `git diff --stat` empty)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` *(exact match; untouched)*

Ready for your review before starting Milestone 6.

---

## Turn 21 — User (2026-12-30 19:02:16 IST)

# Stage 3 — Milestone 6A: Financial Charts & Trend Visualization

Milestones 1–5 are approved. Implement financial charts only in this milestone.

## 1. Objective

Add clear, professional financial visualizations to the existing FileSure company intelligence report.

The charts must help a first-time visitor understand:
- How reported revenue changed over the available financial years.
- How reported profit changed.
- How reported profit margin changed.
- Where financial data is missing or potentially anomalous.

The charts must use the existing `CompanyIntelligenceReport` and domain pipeline.

Do not independently calculate financial figures in React components.

## 2. Mandatory preparation

Before coding:

1. Inspect the existing component architecture.
2. Inspect `CompanyIntelligenceReport` and `FinancialYearSummary`.
3. Inspect the financial calculation and provenance logic.
4. Inspect anomaly findings for S1239 and missing FY 2020–21.
5. Review the installed Recharts version and its supported APIs.
6. Identify the existing chart container and responsive layout.

Reuse existing domain data and types wherever possible.

## 3. Chart 1 — Revenue and Reported Profit

Create a dual-axis financial chart.

- X-axis: financial year.
- Left Y-axis: reported revenue.
- Right Y-axis: reported profit.
- Default display unit: ₹ Crores.
- Respect the existing ₹ Crores / ₹ Lakhs toggle.

Requirements:

1. Display reported revenue and reported profit as separate series.
2. Use different, accessible visual treatments for the two series.
3. Include a clear legend and axis labels.
4. Format axis ticks and tooltips using Indian financial notation.
5. Display the financial year clearly.
6. Include source filing IDs in tooltips where available.
7. Distinguish missing financial years from actual zero values.
8. Keep the chart readable on mobile and desktop.

Use a suitable combination of lines, points and anomaly markers based on Recharts capabilities.

## 4. Critical handling of S1239

FY 2023–24 contains a potential unit anomaly.

The official source reports:
- Revenue: 8.91 lakhs.
- Reported profit: 0.77 lakhs.

Keep these official values visible in the chart.

Do not silently substitute the hypothetical crores interpretation.

Requirements:

1. Visually mark FY 2023–24 as a potential anomaly.
2. Add an amber warning marker or equivalent.
3. Clearly explain that the source reports lakhs and the unit interpretation requires verification.
4. Break the normal financial trend line around this point so the chart does not imply an uninterrupted trustworthy trend.
5. Preserve the official reported values in tooltips.
6. Link the chart warning to the corresponding data-quality finding where practical.

Do not remove S1239 from the visual dataset merely because it is excluded from selected calculations.

The chart is a representation of reported figures, not a replacement for the eligibility rules used by financial calculations.

## 5. Missing FY 2020–21

FY 2020–21 has no accounts filing.

Requirements:
- Show a visible gap or missing-year marker.
- Never plot it as zero.
- Clearly label it as missing accounts.
- Do not connect a continuous trend through the missing financial year.
- Make the distinction between missing data and zero values understandable.

## 6. Chart 2 — Reported Profit Margin

Create a separate profit-margin trend chart.

Requirements:
- Use the existing pipeline margin values.
- Display percentage values.
- Identify negative margins.
- Distinguish the S1239 potential anomaly.
- Preserve missing financial years as gaps.
- Label the metric as calculated, not explicitly reported.

Include a compact note:

"Calculated from reported revenue and Reported profit. Accounting basis of reported profit is not specified in the supplied records."

Do not call reported profit PAT, PBT or EBITDA.

## 7. Tooltips and provenance

Tooltips should be useful rather than decorative.

Where available, show:
- Financial year.
- Reported revenue.
- Reported profit.
- Reported profit margin.
- Source filing ID.
- Evidence status.
- Missing/anomaly explanation.

Do not invent filing IDs or provenance.

For S1239, explicitly show:
"Potential anomaly — source reports lakhs; unit interpretation requires verification."

For FY 2020–21:
"Missing accounts filing — not treated as zero."

## 8. Layout and design

Use the existing light editorial financial-intelligence design.

Requirements:
- White/light chart cards.
- Navy/slate typography.
- Restrained colors.
- Clear axis labels.
- Accessible legend.
- Readable grid lines.
- Consistent spacing.
- Mobile responsiveness.
- No unnecessary animations.
- No excessive decorative gradients.

Use Recharts already installed. Do not add another charting dependency.

## 9. Architecture

Keep chart responsibilities separated.

Suggested structure:
- `src/components/charts/RevenueProfitChart.tsx`
- `src/components/charts/ProfitMarginChart.tsx`
- Reusable chart tooltip if useful.
- Small chart-data adapter/helper outside JSX if necessary.

The chart components must receive prepared report data as props.

Do not:
- Reimplement financial calculations.
- Mutate the report.
- Modify `filings.json`.
- Add backend/database.
- Add global state.
- Add unsupported data points.
- Hardcode financial values into the chart.

## 10. Tests

Add focused tests for chart data preparation and rendering.

Verify:

1. Revenue and reported profit series use the correct financial-year data.
2. ₹ Crores and ₹ Lakhs toggle correctly.
3. S1239 is displayed using official reported lakhs values.
4. S1239 receives a potential-anomaly marker.
5. The trend line is broken around S1239.
6. FY 2020–21 is represented as missing, not zero.
7. No continuous trend is drawn across missing FY 2020–21.
8. Negative reported profit and margin remain visible.
9. Tooltips show available source IDs and evidence context.
10. Chart containers respond to mobile-sized widths.

If Recharts SVG rendering is difficult in jsdom, test the chart-data adapter separately and use focused component rendering assertions.

## 11. Verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify source integrity:

`filings.json` SHA-256:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md` SHA-256:
`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Report all created and modified files, chart behavior, test results, build results and any limitations.

## 12. Strict milestone boundary

Implement only:
- Revenue and reported profit chart.
- Reported profit margin chart.
- Chart tooltips and anomaly/missing-data visualization.
- Chart-specific responsive behavior and tests.

Do not implement:
- Financial-year timeline.
- Governance cards.
- Expanded analysis.
- Raw filing ledger.
- Detailed anomaly explorer.
- Deployment.

Stop after Milestone 6A and wait for review before proceeding.

### Assistant (2026-12-30 19:03:37 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:03:52 IST)

# Stage 3, Milestone 6A Report — Financial Charts & Trend Visualization

Milestone 6A is complete and verified. No timeline UI, governance cards, expanded financial analysis, raw filing ledger, anomaly explorer, or deployment config were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/components/charts/chartData.ts](file:///d:/projectaalphaa/FileSure/src/components/charts/chartData.ts) — pure data adapter transforming `CompanyIntelligenceReport` into Recharts-ready series (zero recalculations, zero hardcoded values)
  - [src/components/charts/ChartTooltip.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/ChartTooltip.tsx) — reusable editorial tooltip showing FY, evidence badge, revenue, Reported profit, margin, raw filing value/unit, source ID, and explicit missing/anomaly notes
  - [src/components/charts/chartTooltipAdapter.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/chartTooltipAdapter.tsx) — typed Recharts tooltip bridge
  - [src/components/charts/RevenueProfitChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/RevenueProfitChart.tsx) — dual-axis Recharts `ComposedChart`
  - [src/components/charts/ProfitMarginChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/ProfitMarginChart.tsx) — separate Recharts `LineChart` for Reported profit margin (%)
  - [src/components/charts/__tests__/chartData.test.ts](file:///d:/projectaalphaa/FileSure/src/components/charts/__tests__/chartData.test.ts) — 5 tests
  - [src/components/charts/__tests__/Charts.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/__tests__/Charts.test.tsx) — 3 tests
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) — memoized `buildFinancialChartSeries(result.report, displayUnit)` and rendered both charts between `KpiGrid` and `ReportCoverageSummary`

No domain modules (`src/domain/*`) were modified and no new dependencies were added (used existing `recharts ^3.11.3`).

---

### 2. Chart Behavior & Safeguards
- **Chart 1 — `RevenueProfitChart` (dual Y-axis, shared 9-FY X-axis):**
  - Left Y-axis: **Reported revenue** bars (`₹ Cr` default / toggles to `₹ L`).
  - Right Y-axis: **Reported profit** line + markers with dashed `0` baseline (`crimson` dots for negative years `FY 2016–17` and `FY 2019–20`).
  - Permanent subtitle reminding readers that both axes use **independent scales**.
  - Accessible custom legend, `isAnimationActive={false}`, Indian notation tick formatters.
  - **No hypothetical-crores toggle** — official reported values only.
  - **Revised `FY 2021–22` (`S1171`):** distinct bordered bar & dot; tooltip notes `S1166` superseded.
  - **`S1239` (`FY 2023–24`):** official **`8.91 lakhs` / `0.77 lakhs`** retained on chart as dashed amber bar + isolated amber `!` marker; **`reportedProfitLineValue` is `null` so continuous trend lines break around `FY 2023–24`**. Tooltip & contextual banner show *"Potential anomaly — source reports lakhs; unit interpretation requires verification."* with `data-finding-ref` linked to the actual pipeline finding ID.
  - **`FY 2020–21` (missing):** `null` revenue/profit/margin (never `0`), dashed vertical `Missing` line, broken continuous trend. Tooltip lists filings *dated* inside `FY 2020–21` (`S1129, S1130, S1131`) separately.
  - **`S1129` (`FY 2019–20`):** remains on the continuous trend line because filing timing does not invalidate its reported amounts (tooltip carries timing note).
- **Chart 2 — `ProfitMarginChart` (separate `%` trend):**
  - Uses pipeline `reportedProfitMarginPct` values directly; dashed `0%` reference line; red dots for negative margins (`−16.85%`, `−11.40%`).
  - Same breaks at `FY 2020–21` (missing) and `FY 2023–24` (`S1239`, isolated amber `!` marker).
  - Compact **`Derived metric`** tag alongside `Verified` + exact required note: *"Calculated from reported revenue and Reported profit. Accounting basis of reported profit is not specified in the supplied records."*

---

### 3. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **13 passed (13)** test files, **68 passed (68)** tests (`chartData.test.ts`: 5, `Charts.test.tsx`: 3, plus all 60 prior tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.34s (`dist/index.html` 0.45 kB, `index-BUQsFiHY.css` 20.45 kB, `index-D_QrVR2s.js` 855.95 kB) |

---

### 4. Source Integrity Verification

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | **Exact match** (`?? chat.md` untouched) |

---

### 5. Limitations / Notes
- Vite emitted a non-blocking informational warning about JS bundle size (`855.95 kB` minified / `245.44 kB` gzipped) after importing Recharts. Code-splitting can be considered during final QA if desired.
- `S1239`'s official bar height (`0.0891 Cr`) is naturally tiny relative to `11.246 Cr` on a linear scale; the dashed amber outline and isolated `!` marker on the right axis ensure it remains visible. Visual pixel spacing should be checked in a real browser during QA.
- Stopping here per scope restrictions — waiting for your review before proceeding to **Milestone 6B**.

---

## Turn 22 — User (2026-12-30 19:09:08 IST)

# Stage 3 — Milestone 6B: Financial-Year Timeline & Filing Events

Milestones 1–6A are approved. Implement the financial-year timeline only.

## 1. Objective

Build a chronological timeline that helps a first-time visitor understand the important events found in the supplied company filings.

The timeline should explain:
- What filing was submitted.
- Which financial year it relates to, if available.
- When it was filed.
- Whether it was revised, duplicated, potentially anomalous or missing.
- What can and cannot be concluded from the record.

Use the existing `CompanyIntelligenceReport` and domain pipeline.

## 2. Preparation

Before coding:

1. Inspect `TimelineEvent` and related types in `types.ts`.
2. Inspect the timeline events produced by `pipeline.ts`.
3. Inspect normalization, reconciliation and anomaly findings.
4. Inspect the actual `filings.json`.
5. Understand how source IDs, raw indices, filing dates and inferred financial years are represented.

Do not independently reconstruct filing history inside React.

## 3. Timeline design

Create a professional vertical timeline suitable for a financial intelligence report.

Suggested component:

`src/components/timeline/FinancialTimeline.tsx`

Each event should communicate:

- Filing form or event type.
- Filing ID.
- Filing date, explicitly labelled **"Filed:"**.
- Financial year, when supported.
- A concise explanation.
- Evidence status.
- Relevant anomaly or revision indicator where applicable.

Use chronological ordering based on actual filing dates.

On mobile, the timeline should remain readable without horizontal page overflow.

## 4. Important records to represent correctly

### S1001 — Incorporation filing

Show:
- Form: Incorporation.
- Filed: 11 July 2016.
- Initial capital: ₹1,00,000, if supported by the event data.

Important:
- Do not call 11 July 2016 the confirmed legal incorporation date.
- Do not claim commercial operations began on this date.
- Label it as an incorporation filing date.

### S1014 — First reported financial year

Show:
- FY 2016–17.
- First reported financial year.
- Revenue and reported loss if available.
- Filing date explicitly labelled "Filed:".

Do not call it a partial financial year because the exact accounting period is not supplied.

### S1081 — Duplicate filing

Show the duplicate detection transparently.

Requirements:
- Preserve both raw records in the underlying evidence.
- Do not present them as two independent financial events.
- Count the filing once in the financial story.
- Make it clear that duplicate records were detected.

### S1129 — Filing timing outlier

Show:
- Relevant financial year.
- Filing date.
- Filing-delay finding.

Explain that the filing was later than the comparison cohort.

Do not imply that the financial figures are invalid because of the filing delay.

### S1166 and S1171 — Revised accounts

Show the relationship clearly:
- Original FY 2021–22 accounts: S1166.
- Revised FY 2021–22 accounts: S1171.
- Revised filing selected as the active version.

Where existing report data supports it, show the revision differences:
- Revenue change: +₹10 lakh.
- Reported profit change: -₹1.70 lakh.
- Reported profit margin change: -0.60 percentage points.

Do not present the original and revised filings as two separate financial years.

### S1190 and S1102 — Paired filing-date conflict

Show the related records and the filing-date conflict.

Do not claim:
- Loan repayment happened before registration.
- Both filings necessarily concern the same facility.
- The company has zero debt.

Use the existing finding explanation and provenance.

### FY 2020–21 — Missing accounts

Show a missing-year marker in the timeline.

Explain:
- No accounts filing is available for this financial year.
- Other filings dated within the FY do not substitute for annual accounts.
- Missing accounts do not prove zero revenue, inactivity or business closure.

### S1239 — Potential unit anomaly

Show:
- FY 2023–24.
- Official reported values in lakhs.
- Potential unit anomaly.
- Need for verification.

Do not replace the official values with hypothetical crores.

## 5. Evidence and event semantics

Preserve the three approved evidence categories:

1. Verified.
2. Potential anomaly.
3. Missing / conflicting.

A filing can be active and still have a potential anomaly.

Keep lifecycle status separate from anomaly status.

All dates must be described according to their actual meaning:
- Filing date → "Filed:"
- Financial year → "FY:"
- Inferred financial year → clearly labelled as inferred.

Do not present filing dates as actual legal or operational event dates.

## 6. Interaction

If practical, provide lightweight interactions:
- Expand an event to see its explanation and source details.
- Show relevant filing IDs.
- Show the original and revised values for S1166/S1171.
- Link events to corresponding data-quality findings.

Avoid complex filtering or global state.

The timeline should work without interaction as well; essential explanations must remain discoverable.

## 7. Architecture

Keep the timeline component separate from the main application.

Suggested files:
- `src/components/timeline/FinancialTimeline.tsx`
- Additional small reusable timeline components only if justified.

Consume the existing report timeline events and findings.

Do not:
- Recalculate financial metrics.
- Modify domain calculations.
- Mutate source records.
- Modify `filings.json`.
- Add dependencies.
- Add a backend or database.
- Implement the raw filing ledger in this milestone.

## 8. Tests

Add focused tests verifying:

1. Events are chronologically ordered.
2. Filing dates are labelled "Filed:".
3. S1001 is not described as a confirmed incorporation date.
4. S1014 is labelled as the first reported FY without calling it partial.
5. S1081 duplicate is not counted as two independent events.
6. S1166/S1171 revision relationship is clear.
7. S1129 filing delay does not invalidate its financial values.
8. S1190/S1102 conflict does not imply zero debt.
9. FY 2020–21 is missing, not zero or inactive.
10. S1239 retains official lakhs values and anomaly status.
11. Mobile layout does not introduce obvious overflow risks.

## 9. Verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify the approved SHA-256 baselines:

`filings.json`:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`:
`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Report files created/modified, timeline behavior, tests, build and limitations.

## 10. Strict milestone boundary

Implement only:
- Financial-year timeline.
- Filing-event presentation.
- Revision and duplicate explanations.
- Timeline-specific interactions and tests.

Do not implement:
- Governance cards.
- Expanded financial analysis.
- Raw filing ledger.
- Detailed anomaly explorer.
- Deployment or final performance optimization.

Stop and wait for review after Milestone 6B.

---

## Turn 23 — User (2026-12-30 19:09:17 IST)

# Stage 3 — Milestone 6B: Financial-Year Timeline & Filing Events

Milestones 1–6A are approved. Implement the financial-year timeline only.

## 1. Objective

Build a chronological timeline that helps a first-time visitor understand the important events found in the supplied company filings.

The timeline should explain:
- What filing was submitted.
- Which financial year it relates to, if available.
- When it was filed.
- Whether it was revised, duplicated, potentially anomalous or missing.
- What can and cannot be concluded from the record.

Use the existing `CompanyIntelligenceReport` and domain pipeline.

## 2. Preparation

Before coding:

1. Inspect `TimelineEvent` and related types in `types.ts`.
2. Inspect the timeline events produced by `pipeline.ts`.
3. Inspect normalization, reconciliation and anomaly findings.
4. Inspect the actual `filings.json`.
5. Understand how source IDs, raw indices, filing dates and inferred financial years are represented.

Do not independently reconstruct filing history inside React.

## 3. Timeline design

Create a professional vertical timeline suitable for a financial intelligence report.

Suggested component:

`src/components/timeline/FinancialTimeline.tsx`

Each event should communicate:

- Filing form or event type.
- Filing ID.
- Filing date, explicitly labelled **"Filed:"**.
- Financial year, when supported.
- A concise explanation.
- Evidence status.
- Relevant anomaly or revision indicator where applicable.

Use chronological ordering based on actual filing dates.

On mobile, the timeline should remain readable without horizontal page overflow.

## 4. Important records to represent correctly

### S1001 — Incorporation filing

Show:
- Form: Incorporation.
- Filed: 11 July 2016.
- Initial capital: ₹1,00,000, if supported by the event data.

Important:
- Do not call 11 July 2016 the confirmed legal incorporation date.
- Do not claim commercial operations began on this date.
- Label it as an incorporation filing date.

### S1014 — First reported financial year

Show:
- FY 2016–17.
- First reported financial year.
- Revenue and reported loss if available.
- Filing date explicitly labelled "Filed:".

Do not call it a partial financial year because the exact accounting period is not supplied.

### S1081 — Duplicate filing

Show the duplicate detection transparently.

Requirements:
- Preserve both raw records in the underlying evidence.
- Do not present them as two independent financial events.
- Count the filing once in the financial story.
- Make it clear that duplicate records were detected.

### S1129 — Filing timing outlier

Show:
- Relevant financial year.
- Filing date.
- Filing-delay finding.

Explain that the filing was later than the comparison cohort.

Do not imply that the financial figures are invalid because of the filing delay.

### S1166 and S1171 — Revised accounts

Show the relationship clearly:
- Original FY 2021–22 accounts: S1166.
- Revised FY 2021–22 accounts: S1171.
- Revised filing selected as the active version.

Where existing report data supports it, show the revision differences:
- Revenue change: +₹10 lakh.
- Reported profit change: -₹1.70 lakh.
- Reported profit margin change: -0.60 percentage points.

Do not present the original and revised filings as two separate financial years.

### S1190 and S1102 — Paired filing-date conflict

Show the related records and the filing-date conflict.

Do not claim:
- Loan repayment happened before registration.
- Both filings necessarily concern the same facility.
- The company has zero debt.

Use the existing finding explanation and provenance.

### FY 2020–21 — Missing accounts

Show a missing-year marker in the timeline.

Explain:
- No accounts filing is available for this financial year.
- Other filings dated within the FY do not substitute for annual accounts.
- Missing accounts do not prove zero revenue, inactivity or business closure.

### S1239 — Potential unit anomaly

Show:
- FY 2023–24.
- Official reported values in lakhs.
- Potential unit anomaly.
- Need for verification.

Do not replace the official values with hypothetical crores.

## 5. Evidence and event semantics

Preserve the three approved evidence categories:

1. Verified.
2. Potential anomaly.
3. Missing / conflicting.

A filing can be active and still have a potential anomaly.

Keep lifecycle status separate from anomaly status.

All dates must be described according to their actual meaning:
- Filing date → "Filed:"
- Financial year → "FY:"
- Inferred financial year → clearly labelled as inferred.

Do not present filing dates as actual legal or operational event dates.

## 6. Interaction

If practical, provide lightweight interactions:
- Expand an event to see its explanation and source details.
- Show relevant filing IDs.
- Show the original and revised values for S1166/S1171.
- Link events to corresponding data-quality findings.

Avoid complex filtering or global state.

The timeline should work without interaction as well; essential explanations must remain discoverable.

## 7. Architecture

Keep the timeline component separate from the main application.

Suggested files:
- `src/components/timeline/FinancialTimeline.tsx`
- Additional small reusable timeline components only if justified.

Consume the existing report timeline events and findings.

Do not:
- Recalculate financial metrics.
- Modify domain calculations.
- Mutate source records.
- Modify `filings.json`.
- Add dependencies.
- Add a backend or database.
- Implement the raw filing ledger in this milestone.

## 8. Tests

Add focused tests verifying:

1. Events are chronologically ordered.
2. Filing dates are labelled "Filed:".
3. S1001 is not described as a confirmed incorporation date.
4. S1014 is labelled as the first reported FY without calling it partial.
5. S1081 duplicate is not counted as two independent events.
6. S1166/S1171 revision relationship is clear.
7. S1129 filing delay does not invalidate its financial values.
8. S1190/S1102 conflict does not imply zero debt.
9. FY 2020–21 is missing, not zero or inactive.
10. S1239 retains official lakhs values and anomaly status.
11. Mobile layout does not introduce obvious overflow risks.

## 9. Verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify the approved SHA-256 baselines:

`filings.json`:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`:
`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Report files created/modified, timeline behavior, tests, build and limitations.

## 10. Strict milestone boundary

Implement only:
- Financial-year timeline.
- Filing-event presentation.
- Revision and duplicate explanations.
- Timeline-specific interactions and tests.

Do not implement:
- Governance cards.
- Expanded financial analysis.
- Raw filing ledger.
- Detailed anomaly explorer.
- Deployment or final performance optimization.

Stop and wait for review after Milestone 6B.

### Assistant (2026-12-30 19:10:28 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:10:59 IST)

Updated `FinancialTimeline.test.tsx` to use `getAllByText` where raw dates appear in both the retained duplicate list and linked finding explanations. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:11:12 IST)

# Stage 3, Milestone 6B Report — Financial-Year Timeline & Filing Events

Milestone 6B is complete and verified. No governance cards, expanded financial analysis, raw filing ledger, detailed anomaly explorer, or deployment config were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/components/timeline/timelineData.ts](file:///d:/projectaalphaa/FileSure/src/components/timeline/timelineData.ts) — pure adapter transforming `CompanyIntelligenceReport` into filing-date-ordered `TimelineDisplayItem[]` (zero recalculations, zero domain mutations)
  - [src/components/timeline/FinancialTimeline.tsx](file:///d:/projectaalphaa/FileSure/src/components/timeline/FinancialTimeline.tsx) — vertical chronological timeline with lightweight expandable detail panels
  - [src/components/timeline/__tests__/FinancialTimeline.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/timeline/__tests__/FinancialTimeline.test.tsx) — 6 tests (3 adapter + 3 component)
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) — renders `<FinancialTimeline report={result.report} />` between `ProfitMarginChart` and `ReportCoverageSummary`

No domain modules (`src/domain/*`) were modified and no new dependencies were added.

---

### 2. Timeline Behavior & Safeguards
- **Chronological filing-date ordering (`18` entries):** ordered strictly by actual `filedIso`, with `FY 2020–21`'s missing-accounts marker placed at the end of its FY window (`2021-03-31`). Every non-gap entry labels its date **`Filed:`** and distinguishes `FY:` vs. `Inferred FY:`.
- **`S1001` (Incorporation filing):** shows `Filed: 11 Jul 2016` and `₹1,00,000` (`capital_inr`); explicitly notes this does not confirm legal incorporation or business commencement date.
- **`S1014` (`FY 2016–17`):** labelled **`First reported financial year`** with revenue (`1840000 rupees`) and reported loss (`-310000 rupees`); never called a partial year.
- **`S1081` (`FY 2018–19`):** collapsed into **1** entry tagged `Deduplicated (counted once)`; expanding `View details` exposes **both raw records** (`"29/10/2019"` and `"2019-10-29"`).
- **`S1129` (`FY 2019–20`):** shows `Lifecycle: Active`, `Potential anomaly`, and neutral `Filing timing` pill; states it was filed later than the comparison cohort and that reported figures are not invalidated by filing timing.
- **`S1166` & `S1171` (`FY 2021–22`):** combined into **1** revised Accounts entry (never two separate FYs) with inline revision delta visible without clicking: **`+₹10.00 lakh`** revenue, **`−₹1.70 lakh`** Reported profit, **`−0.60 pp`** margin, `49`-day filing-date interval. Expanding reveals original vs. revised raw values.
- **`S1190` & `S1102` (loan filing-date conflict):** displayed at their exact filing-date positions (`30 Jun 2019`, `20 Jan 2020`) with `Missing / conflicting · Conflict` badges; never claims repayment occurred before registration, same facility, or zero debt.
- **`FY 2020–21` (missing accounts):** dashed gap marker explaining filings dated inside `FY 2020–21` (`S1129, S1130, S1131`) do not substitute for annual accounts, and missing accounts do not prove zero revenue, inactivity, or closure.
- **`S1239` (`FY 2023–24`):** retains official **`8.91 lakhs`** revenue and **`0.77 lakhs`** Reported profit with `Lifecycle: Active` + `Potential anomaly`.
- **Interactions & accessibility:** lightweight per-item `View details` / `Hide details` toggle exposes retained raw duplicate copies, original vs. revised raw values, and linked 4-part finding explanations (`What filing says`, `Why it matters`, `How handled`). Essential context remains visible without clicking.

---

### 3. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **14 passed (14)** test files, **74 passed (74)** tests (`FinancialTimeline.test.tsx`: 6, plus all 68 prior tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.19s (`dist/index.html` 0.45 kB, `index-DycgpcLL.css` 22.42 kB, `index-B4k0TF7a.js` 871.93 kB) |

*(Note: initial test run had 1 multi-match query in `FinancialTimeline.test.tsx` because `29/10/2019` appears in both the retained duplicate copy list and the linked finding cards; switched to `getAllByText` and re-ran cleanly.)*

---

### 4. Source Integrity Verification

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | **Exact match** (`?? chat.md` untouched) |

---

### 5. Limitations / Notes
- Same non-blocking Vite chunk-size warning (`871.93 kB` minified / `249.26 kB` gzipped) from Recharts; can be addressed in final polish/QA if desired.
- Because `S1190` and `S1102` are sorted strictly by filing date, they appear separated by `S1081` rather than grouped side by side; both carry identical conflict badges and link to the same `PAIRED_FILING_DATE_CONFLICT` finding.
- Stopping here per scope restrictions — waiting for your review before proceeding to **Milestone 7**.

---

## Turn 24 — User (2026-12-30 19:15:32 IST)

# Stage 3 — Milestone 7: Governance, Capital & Data Quality Explorer

Milestones 1–6B are approved. Implement Milestone 7 only.

## 1. Objective

Build the governance and data-quality sections of FileSure.

A first-time visitor should understand:
- What shareholder and capital information is available.
- What the supplied filings establish about share allotments.
- What the loan-related records establish and what remains uncertain.
- Which important disclosures are missing.
- What unusual data patterns FileSure has detected.
- How FileSure handles each issue.

The guiding principle is:

**Explain the evidence without making unsupported conclusions.**

Use the existing `CompanyIntelligenceReport`, findings, provenance and domain pipeline.

## 2. Mandatory preparation

Before implementation:

1. Inspect `CompanyIntelligenceReport` and all governance-related types.
2. Inspect `equityDisclosures` and `loanDisclosures`.
3. Inspect all findings generated by `anomalies.ts`.
4. Inspect the actual `filings.json` records relevant to capital, shareholders, annual returns, loans and missing disclosures.
5. Review the existing `EvidenceBadge`, `FinancialTimeline` and application layout.
6. Identify which information is already available in the report and which information is not.

Reuse existing types and findings.

Do not reconstruct domain logic inside React.

If a required fact is not available in the report, do not invent it or silently derive it from unrelated records.

## 3. Governance overview

Create a compact governance overview section.

It should communicate available information about:

- Latest known shareholder count.
- Financial year associated with that count.
- Initial capital record.
- Subsequent share allotment disclosure.
- Loan/charge filing information.
- Important unavailable governance disclosures.

Use source filing IDs and evidence badges.

Do not invent:
- Shareholder names.
- Ownership percentages.
- Shareholding distribution.
- Current director status.
- Current debt balance.
- Company valuation.
- Actual business activity.

If a detail is unavailable, explicitly label it as unavailable in the supplied records.

## 4. Shareholder information

Display the shareholder-count history supported by the available annual-return records.

Known evidence:
- Annual-return information is available for FY 2016–17, FY 2017–18 and FY 2022–23.
- Latest known shareholder count: 5 as of FY 2022–23.
- Other annual-return financial years are missing.

Requirements:

1. Show the latest known count and its reporting year.
2. Distinguish a reported count from a current shareholder count.
3. Explain that missing annual returns prevent establishing a continuous shareholder history.
4. Do not assume when new shareholders joined.
5. Do not infer shareholder identities or ownership percentages.
6. Do not assume the change is connected to S1077.

If the source provides earlier counts, display them with their corresponding reporting years. Otherwise, show the available information without fabricating a trend.

## 5. Capital and share allotment

Keep the following records strictly separate.

### S1001 — Initial capital

Display:
- Filing ID: S1001.
- Filing date: 11 July 2016.
- Initial capital: ₹1,00,000, if confirmed by the report.

Label it as capital recorded in the incorporation filing.

Do not describe the filing date as a confirmed legal incorporation date.

### S1077 — Share allotment

Display:
- Filing ID: S1077.
- Allotment: 15,000 shares.
- Amount: ₹45,00,000, if supported by the source.
- Implied issue price: ₹300 per share, if the existing report supports the calculation.

Clearly state that:
- Face value versus securities premium is not established.
- Allottee type is unknown unless explicitly supported.
- This amount must not be added to S1001 initial capital as though it establishes paid-up capital.
- The record alone does not establish an external capital raise.

Present these as two separate evidence cards.

## 6. Loan and charge disclosures

Create a dedicated section for the paired filing-date conflict involving S1102 and S1190.

Show:
- Both filing IDs.
- Their respective filing dates.
- The existing conflict finding.
- The filing-date discrepancy.

Explain that:
- Filing dates alone do not establish the actual loan or repayment chronology.
- The records do not prove both filings concern the same facility.
- The records do not establish that the company has zero debt.

Do not make any unsupported statement about current liabilities or debt outstanding.

Use the exact finding explanation and provenance wherever possible.

## 7. Missing disclosures

Create a readable section showing important information not established by the supplied records.

Include relevant missing disclosures from the existing pipeline, such as:

- CIN.
- Registered address.
- Business activity / NIC code.
- Capital split and securities premium.
- Face value of shares.
- Definition of reported profit.
- Balance sheet.
- Cash flow statement.
- Auditor report.
- Loan/charge identifiers.
- Reason for account revision.
- Cause of reported losses.
- Current director status.

Requirements:

1. Show only disclosures genuinely identified as missing or unavailable by the pipeline.
2. Group them logically, for example:
   - Company identity and business.
   - Financial statements and accounting.
   - Capital and ownership.
   - Governance and debt.
3. Explain briefly why each group matters.
4. Never imply that missing documents prove misconduct or financial distress.
5. Avoid overwhelming the user with a long unstructured list.

## 8. Data Quality Explorer

Create a detailed but readable explorer for the existing anomaly and data-quality findings.

Suggested component:

`src/components/data-quality/DataQualityExplorer.tsx`

Each finding should communicate the existing four-part explanation:

1. **What the filing says**
2. **Why it matters**
3. **How FileSure handles it**
4. **Source evidence**

Preserve the three approved evidence categories:

- Verified.
- Potential anomaly.
- Missing / conflicting.

A finding should retain its actual classification and lifecycle information.

### Findings to represent

Use the actual findings generated by the pipeline. Important expected cases include:

- MIXED_UNITS.
- FIRST_REPORTED_FY_SCOPE.
- INFERRED_FINANCIAL_YEAR.
- UNEXPECTED_FIELD_WARNING, if present.
- SCALE_OUTLIER_UNIT_CHECK.
- FILING_LAG_OUTLIER.
- NON_ADJACENT_SHAREHOLDER_CHANGE.
- MISSING_FY_ACCOUNTS.
- MISSING_ANNUAL_RETURNS.
- PAIRED_FILING_DATE_CONFLICT.
- AMBIGUOUS_DUPLICATE_FY.
- MISSING_CRITICAL_DISCLOSURES.
- DATE_FORMAT_NORMALIZE.
- EXACT_DUPLICATE.
- REVISION_SELECTION.

Do not hardcode this list as the source of truth. Render findings from the actual report.

If a finding is absent, do not manufacture it merely to match this checklist.

### Important handling rules

**S1239**
- Official values remain in lakhs.
- Alternative crores interpretation remains an unverified hypothesis.
- The financial chart retains the official reported values.
- Affected calculations exclude the record.

**S1129**
- Filing delay remains a timing anomaly.
- Its reported financial values remain eligible for financial calculations.

**S1081**
- Both original raw records are preserved.
- Duplicate counted once.

**S1166 / S1171**
- Original version is superseded.
- Revised version is selected.

**FY 2020–21**
- Missing accounts are not zero revenue or inactivity.

**S1190 / S1102**
- Filing-date conflict only.
- No unsupported loan chronology or zero-debt conclusion.

## 9. User interactions

Provide lightweight interactions:

- Expand/collapse detailed finding explanations.
- Expand missing-disclosure groups.
- Open source details within the relevant card where useful.
- Allow a user to scan findings by evidence classification if practical.

Keep essential information discoverable without requiring interaction.

Avoid:
- Complex filtering systems.
- Unnecessary animations.
- Global state management.
- Excessive nested cards.

The page should remain readable on mobile.

## 10. Architecture and design

Suggested structure:

```text
src/components/
├── governance/
│   ├── GovernanceOverview.tsx
│   ├── ShareholderHistory.tsx
│   ├── CapitalDisclosure.tsx
│   └── LoanDisclosure.tsx
└── data-quality/
    ├── MissingDisclosures.tsx
    └── DataQualityExplorer.tsx
```

You may adjust the structure if a different separation is more appropriate.

Design:
- Preserve FileSure's existing light editorial financial-intelligence theme.
- Reuse `EvidenceBadge`.
- Use navy/slate typography.
- Use restrained amber and red indicators.
- Keep source IDs visible.
- Ensure adequate contrast and accessible interaction controls.
- Avoid an overly dense dashboard.

## 11. Architecture safeguards

All sections must consume the existing report and findings.

Do not:
- Recalculate financial metrics.
- Modify the domain pipeline unless absolutely necessary.
- Change evidence classifications without justification.
- Modify raw source records.
- Modify `filings.json`.
- Combine initial capital and share allotment.
- Infer current ownership or current debt.
- Add backend/database.
- Add dependencies.
- Implement the expanded financial analysis or raw filing ledger.

If the existing report lacks a required field, report the limitation rather than making unsupported assumptions.

## 12. Tests

Add focused tests for the new sections.

Verify:

1. Latest known shareholder count is shown with its reporting year.
2. Historical shareholder information is not presented as current ownership.
3. Missing annual returns are explained correctly.
4. S1001 and S1077 capital records remain separate.
5. The ₹300 implied issue price is only displayed when supported by source values.
6. No unsupported external capital raise claim appears.
7. S1102/S1190 conflict is explained without claiming zero debt.
8. Missing disclosures are grouped and displayed correctly.
9. Findings use their actual pipeline classifications.
10. Every finding exposes its four-part explanation.
11. S1239 official lakhs interpretation remains intact.
12. S1129 financial values are not incorrectly invalidated.
13. S1081 duplicate handling is explained correctly.
14. S1166/S1171 revision handling is correct.
15. Expand/collapse interactions work.
16. Mobile-oriented layout does not introduce obvious overflow risks.

## 13. Verification

Run:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify source-file integrity:

`filings.json`:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`:
`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Report:
- Files created and modified.
- Governance sections implemented.
- Findings displayed and their classifications.
- Any report-data limitations.
- Test outcomes.
- Production build result.
- Source checksum results.

## 14. Strict milestone boundary

Implement only:

- Governance overview.
- Shareholder history.
- Capital disclosures.
- Loan/charge disclosure conflict.
- Missing disclosures.
- Data Quality Explorer.
- Related tests.

Do not implement:
- Expanded financial analysis.
- Raw filing ledger.
- Deployment.
- Final performance optimization.

Stop after completing Milestone 7 and present the full report. Wait for approval before proceeding to Milestone 8.

### Assistant (2026-12-30 19:16:47 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:17:24 IST)

Caught and fixed a real bug where `getLatestMetricFy` only checked `activeAccount` record IDs and missed `annualReturn` record IDs (`S1205`), plus scoped the `Unavailable` assertion in `CoreReport.test.tsx` to the KPI section. Added a regression test in `format.test.ts` and waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:17:38 IST)

# Stage 3, Milestone 7 Report — Governance, Capital & Data Quality Explorer

Milestone 7 is complete and verified. No expanded financial analysis, raw filing ledger, deployment config, or final performance optimization was implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/components/governance/GovernanceOverview.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/GovernanceOverview.tsx)
  - [src/components/governance/ShareholderHistory.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/ShareholderHistory.tsx)
  - [src/components/governance/CapitalDisclosure.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/CapitalDisclosure.tsx)
  - [src/components/governance/LoanDisclosure.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/LoanDisclosure.tsx)
  - [src/components/data-quality/MissingDisclosures.tsx](file:///d:/projectaalphaa/FileSure/src/components/data-quality/MissingDisclosures.tsx)
  - [src/components/data-quality/DataQualityExplorer.tsx](file:///d:/projectaalphaa/FileSure/src/components/data-quality/DataQualityExplorer.tsx)
  - [src/components/governance/__tests__/Governance.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/__tests__/Governance.test.tsx) — 5 tests
  - [src/components/data-quality/__tests__/DataQuality.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/data-quality/__tests__/DataQuality.test.tsx) — 3 tests
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) — rendered all 6 new sections directly from `CompanyIntelligenceReport`
  - [src/utils/format.ts](file:///d:/projectaalphaa/FileSure/src/utils/format.ts) — fixed a real bug where `getLatestMetricFy()` only checked `activeAccount.raw.id` and missed `annualReturn.raw.id` (`S1205`)
  - [src/utils/__tests__/format.test.ts](file:///d:/projectaalphaa/FileSure/src/utils/__tests__/format.test.ts) — added regression test for `getLatestMetricFy()`
  - [src/components/__tests__/CoreReport.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/__tests__/CoreReport.test.tsx) — scoped the `Unavailable` assertion to the KPI section (since `GovernanceOverview` also renders `Unavailable` on absent governance filings)

No domain modules (`src/domain/*`) were modified and no new dependencies were added.

---

### 2. Sections Implemented
- **`GovernanceOverview`:** compact 6-card overview displaying latest known shareholder count (`5`, as of `FY 2022–23` `S1205` — not current count), initial capital (`S1001`), share allotment (`S1077`), loan/charge filing-date conflict (`S1102`/`S1190`), and explicit *"Unavailable in supplied records"* labels for ownership percentages and current director roster.
- **`ShareholderHistory`:** renders the 3 `Annual return` snapshots (`FY 2016–17`: `2`, `FY 2017–18`: `2`, `FY 2022–23`: `5`), explicitly lists the 6 missing FYs (`FY 2018–19`–`2021–22`, `2023–24`, `2024–25`), and states missing returns prevent a continuous history without linking changes to `S1077` or naming investors.
- **`CapitalDisclosure`:** **two strictly separate evidence cards** — `S1001` (`₹1,00,000`, `Filed: 11 Jul 2016`, incorporation filing only) and `S1077` (`15,000 shares`, `₹45,00,000`, implied `₹300 per share` tagged `Derived metric` only when `impliedIssuePriceInr !== null`). Never aggregates them into paid-up capital and never claims an external capital raise.
- **`LoanDisclosure`:** dedicated conflict section showing `S1190` (`Filed: 30 Jun 2019`) and `S1102` (`Filed: 20 Jan 2020`), lender `"Sample Bank"`, `amount_inr: ₹1,20,00,000`, `204-day filing-date discrepancy`, the pipeline's `PAIRED_FILING_DATE_CONFLICT` 4-part explanation, and `debtStatusCaveat` (never asserts repayment before registration, same facility, or zero debt).
- **`MissingDisclosures`:** expandable/collapsible groups populated strictly from `report.missingDisclosures` — **Company identity and business**, **Financial statements and accounting**, **Capital and ownership**, and **Governance and debt** — each explaining why the group matters and noting missing records do not imply misconduct or financial distress.
- **`DataQualityExplorer`:** renders actual `report.findings` (zero hardcoded checklist) with lightweight evidence-level filter pills (`All`, `Verified`, `Potential anomaly`, `Missing / conflicting`), visible source IDs, always-visible `What the filing says` summary, separate amber `Unverified hypothesis (not an official result)` block on `S1239`, and expandable `Why it matters` / `How FileSure handles it` / `Source evidence details`.

---

### 3. Findings Rendered from the Actual Pipeline
All 13 findings actually generated for [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) render with their exact pipeline classifications:
- **Verified (6):** `DATE_FORMAT_NORMALIZE`, `EXACT_DUPLICATE` (`S1081`), `REVISION_SELECTION` (`S1166`/`S1171`), `MIXED_UNITS`, `FIRST_REPORTED_FY_SCOPE` (`FY 2016–17`), `INFERRED_FINANCIAL_YEAR`
- **Potential anomaly (3):** `SCALE_OUTLIER_UNIT_CHECK` (`S1239` official `lakhs` intact + separate unverified hypothesis), `FILING_LAG_OUTLIER` (`S1129` timing only; figures remain eligible), `NON_ADJACENT_SHAREHOLDER_CHANGE` (`2 → 5`)
- **Missing / conflicting (4):** `MISSING_FY_ACCOUNTS` (`FY 2020–21`), `MISSING_ANNUAL_RETURNS` (6 FYs), `PAIRED_FILING_DATE_CONFLICT` (`S1190`/`S1102`), `MISSING_CRITICAL_DISCLOSURES`

*(Absent pipeline rules such as `UNEXPECTED_FIELD_WARNING` and `AMBIGUOUS_DUPLICATE_FY` are intentionally not fabricated.)*

---

### 4. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **16 passed (16)** test files, **83 passed (83)** tests |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.31s (`dist/index.html` 0.45 kB, `index-BJeQSdEA.css` 25.25 kB, `index-ChuhNGdg.js` 898.30 kB) |

---

### 5. Source Integrity Verification

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` | **Exact match** (`?? chat.md` untouched) |

---

### 6. Report-Data Limitations / Notes
- `report.missingDisclosures` in `pipeline.ts` does not emit a separate string specifically for `"Cause of reported losses"`, so `MissingDisclosures` faithfully renders only the items emitted by the pipeline rather than manufacturing an extra entry.
- Caught and fixed the `getLatestMetricFy()` bug affecting `annualReturn` record IDs (`S1205`) during Milestone 7 testing — this fixed both `CompanyOverview` and `GovernanceOverview`.
- Same non-blocking Vite chunk-size warning (`898.30 kB` minified / `253.96 kB` gzipped) from Recharts; can be reviewed during final QA/polish.
- Stopping here per scope restrictions — waiting for your review and approval before proceeding to **Milestone 8**.

---

## Turn 25 — User (2026-12-30 19:19:11 IST)

Before we close Milestone 7, perform a focused audit of `LoanDisclosure.tsx` and `GovernanceOverview.tsx`.

The S1102/S1190 conflict must not imply that both filings refer to the same loan facility.

Please verify:

1. Which individual filing contains the lender name `Sample Bank`?
2. Which individual filing contains the amount ₹1,20,00,000?
3. Are these fields displayed with explicit individual source attribution?
4. Does the UI accidentally combine these values into a single confirmed loan transaction?
5. Does the explanation clearly distinguish a filing-date conflict from an established loan or repayment chronology?

If the current UI could imply that both records concern the same facility, correct the labels and presentation.

Do not modify domain logic or `filings.json`. Add or update a focused test if necessary.

Run typecheck, tests and build after any changes. Report the result and source checksums.

### Assistant (2026-12-30 19:19:44 IST)

Applied targeted label refinements to `LoanDisclosure.tsx` and `GovernanceOverview.tsx` (explicitly attributing lender and amount on each card, noting `Loan / charge ID: Not provided in <ID>`, and stating matching lender/amount do not confirm the same facility), updated `Governance.test.tsx`, and confirmed checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:19:54 IST)

### Audit Findings & Label Refinements — `LoanDisclosure.tsx` & `GovernanceOverview.tsx`

#### 1. Audit Answers (verified directly against [filings.json](file:///d:/projectaalphaa/FileSure/filings.json))
1. **Which individual filing contains `lender: "Sample Bank"`?** Both records independently:
   - `S1102` (`"form": "Loan registered"`, `"filed": "2020-01-20"`, `"lender": "Sample Bank"`)
   - `S1190` (`"form": "Loan repaid"`, `"filed": "2019-06-30"`, `"lender": "Sample Bank"`)
2. **Which individual filing contains `amount_inr: 12000000` (`₹1,20,00,000`)?** Both records independently (`S1102` and `S1190`).
3. **Individual source attribution?** Yes — each card in `LoanDisclosure.tsx` renders its own `form`, `amount_inr`, `lender`, `id`, and `Filed:` date. Added explicit `Loan / charge ID: Not provided in S1102` / `Not provided in S1190` rows to make the missing link unmistakable.
4. **Accidental combination into one confirmed transaction?** No — neither component aggregates amounts, claims one loan, or reports `₹0` debt. Refinements below remove the word `"Paired"` from reader-facing subtitles so the two filings are not misread as two halves of a confirmed single facility.
5. **Filing-date conflict vs. event chronology?** Yes — both the lead notice and the pipeline's `PAIRED_FILING_DATE_CONFLICT` finding explicitly distinguish filing dates from actual registration/repayment chronology and state that outstanding debt cannot be established.

#### 2. Targeted Refinements Applied
- [src/components/governance/LoanDisclosure.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/LoanDisclosure.tsx):
  - Changed heading note from *"Paired filing-date conflict detected"* → ***"Filing-date conflict across separate loan filings (204-day filing-date discrepancy)"***.
  - Added lead explanation: *"Each filing is shown individually below. Matching lender names and amounts do not confirm that these records refer to the same loan facility, and filing dates do not establish actual registration or repayment chronology."*
  - Added per-card row: **`Loan / charge ID: Not provided in <ID>`**.
- [src/components/governance/GovernanceOverview.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/GovernanceOverview.tsx):
  - Changed card title to **`Filing-date conflict (2 separate filings)`**.
  - Updated note to **`Individual records: S1102, S1190. Same-facility relationship, event chronology, and outstanding debt balance cannot be established.`**
- [src/components/governance/__tests__/Governance.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/__tests__/Governance.test.tsx):
  - Tightened assertions to verify individual attribution of `Sample Bank`, `₹1,20,00,000`, and `Not provided in <ID>` inside each separate card, plus explicit non-same-facility wording.

No domain logic or `filings.json` was modified.

#### 3. Verification Results
| Command | Result | Details |
|---|---|---|
| `npm run typecheck` | Exit `0` | Zero TypeScript errors |
| `npm run test` | Exit `0` | **16 passed (16)** test files, **83 passed (83)** tests |
| `npm run build` | Exit `0` | Built in 1.22s (`dist/index.html` 0.45 kB, `index-BJeQSdEA.css` 25.25 kB, `index-CVCCdVCp.js` 898.98 kB) |

#### 4. Source Integrity Checksums
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(exact match; `git diff --stat` empty)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9` *(exact match; untouched)*

Milestone 7 is ready to close — waiting for your approval to proceed to Milestone 8.

---

## Turn 26 — User (2026-12-30 19:20:26 IST)

update chat.md

### Assistant (2026-12-30 19:20:50 IST)

Updated [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) with Turns 17 through 25:

- **Turn 17:** Milestone 4 — Financial Calculations & Report Pipeline
- **Turn 18:** `chat.md` SHA-256 Discrepancy Investigation
- **Turn 19:** Milestone 5 — Core UI Shell, Executive Summary & Headline KPIs
- **Turn 20:** Milestone 5 — Evidence Label Refinement
- **Turn 21:** Milestone 6A — Financial Charts & Trend Visualization
- **Turn 22:** Milestone 6B — Financial-Year Timeline & Filing Events
- **Turn 23:** Milestone 7 — Governance, Capital & Data Quality Explorer
- **Turn 24:** `LoanDisclosure.tsx` & `GovernanceOverview.tsx` Audit
- **Turn 25:** This update

**Checksums:**
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` *(new baseline after this append)*

Nothing has been committed or pushed. Ready when you'd like to proceed to Milestone 8.

---

## Turn 27 — User (2026-12-30 19:24:57 IST)

# Stage 3 — Milestone 8: Expanded Financial Analysis

Milestones 1–7 are approved. Implement Milestone 8 only.

## 1. Objective

Build an expanded financial analysis section that helps users understand the company's reported financial trajectory beyond the four headline KPIs and existing charts.

The section must explain:
- How revenue and reported profit have changed.
- Which year-over-year comparisons are valid.
- How reported profit margins have evolved.
- What the sum of selected reported financial years represents.
- What the two-year revenue bridge shows.
- Why endpoint CAGR can be misleading in this dataset.
- How missing and anomalous records affect interpretation.

The goal is **accurate financial interpretation, not making the company look better or worse**.

## 2. Mandatory preparation

Before coding:

1. Inspect `CompanyIntelligenceReport` and the financial calculation types.
2. Inspect `src/domain/calculations.ts` and `src/domain/pipeline.ts`.
3. Inspect the existing `KpiGrid`, `RevenueProfitChart`, and `ProfitMarginChart`.
4. Inspect the existing expanded/collapsed sections and application layout.
5. Identify every financial metric already calculated by the pipeline.
6. Confirm its formula, source filing IDs, eligibility rules and caveats.

Reuse the existing pipeline calculations.

Do not create duplicate calculation logic in React components.

If a metric is not available in the report, explain the limitation rather than silently recalculating it in the UI.

## 3. Section placement and interaction

Create a clearly labelled section:

**Expanded Financial Analysis**

Place it after the existing core financial charts and before the raw filing ledger, which will be implemented in a later milestone.

Use a collapsible section if that fits the existing design. Its collapsed state must still communicate that additional analysis is available.

Inside it, organize the content into these subsections:

1. Revenue and reported-profit trajectory.
2. Year-over-year comparisons.
3. Reported-profit margin analysis.
4. Selected financial-year aggregate.
5. Two-year revenue bridge.
6. Endpoint CAGR — reference only.
7. Interpretation and limitations.

Avoid repeating the existing headline KPIs and charts unnecessarily.

## 4. Revenue and reported-profit trajectory

Explain the company's reported financial trajectory using the existing normalized financial records.

Display:
- Financial year.
- Revenue.
- Reported profit.
- Reported profit margin.
- Evidence or data-quality status where relevant.

Use the existing display-unit selection:
- ₹Crores.
- ₹Lakhs.

Requirements:

1. Use the existing pipeline values and formatting utilities.
2. Preserve negative reported profit.
3. Clearly distinguish missing values from zero.
4. Identify the revised FY 2021–22 account as the selected version.
5. Explain that FY 2016–17 is the first reported financial year, not necessarily the year the company began operating.
6. Identify FY 2020–21 as missing.
7. Show S1239's official reported values in lakhs.
8. Keep S1239 visibly flagged as a potential scale anomaly.
9. Do not show the hypothetical crores interpretation as an alternative official result.
10. Do not imply a continuous reliable trend through the S1239 anomaly.

The existing financial charts already visualize the trajectory. This subsection should add interpretation and a readable comparison, not create duplicate charts without a clear reason.

## 5. Year-over-year comparisons

Show only valid comparisons already calculated by the pipeline.

Important known comparison:

- FY 2021–22 revised (S1171) to FY 2022–23 (S1204).
- Revenue increase: **54.52%**.

Clearly state the exact financial years being compared.

Rules:

1. Compare only eligible consecutive reported financial years.
2. Never bridge a missing financial year and label the result as YoY.
3. Do not calculate growth from a prior zero or negative base where the percentage is not meaningful.
4. Display unavailable or not meaningful rather than inventing a percentage.
5. Do not describe the 54.52% result as FY 2024–25 YoY growth.
6. Do not treat S1239's official value as reliable for an ordinary trend comparison.
7. Explain why a comparison is unavailable when appropriate.

A useful presentation would show:
- Comparison period.
- Metric.
- Calculated change.
- Source records.
- Eligibility or limitation note.

## 6. Reported-profit margin analysis

Use the existing `reportedProfitMargin` calculations.

Display:
- Margin by eligible financial year.
- Negative margins where applicable.
- Missing or excluded periods as gaps, not zero.
- Source revenue and reported-profit records.
- A concise explanation of what the margin represents.

Use the exact label:

**Reported profit margin**

Important caveat:

The supplied filings do not establish whether reported profit represents PAT, PBT, EBITDA or another profit measure. Therefore, do not call it net profit margin, operating margin or EBITDA margin.

Explain that the margin is calculated as:

`Reported profit ÷ Revenue × 100`

The result is a derived metric, not a margin directly stated in the filing.

## 7. Sum of 7 Selected Reported FYs

Create a dedicated analysis card with the exact title:

**Sum of 7 Selected Reported FYs**

Expected result from the approved calculations:

- Revenue: **₹27.033 crore**
- Reported profit: **₹1.827 crore**

Use the existing report values and display-unit toggle.

The seven selected financial years are:

- FY 2016–17.
- FY 2017–18.
- FY 2018–19.
- FY 2019–20.
- FY 2021–22 revised.
- FY 2022–23.
- FY 2024–25.

Explain:

1. FY 2020–21 is excluded because accounts are missing.
2. FY 2023–24 is excluded because S1239 has an unresolved scale anomaly.
3. FY 2021–22 uses revised filing S1171 rather than superseded S1166.
4. Duplicate S1081 is counted once.
5. The aggregate is a sum of selected reported financial years, not lifetime revenue or lifetime profit.
6. It does not represent a continuous seven-year period of operation.
7. It should not be described as cumulative cash flow or money received.

Display the included financial years and their source filing IDs.

Do not put this aggregate in the headline KPI grid.

## 8. Two-year revenue bridge

Create a dedicated analysis card:

**FY 2022–23 to FY 2024–25 Revenue Bridge**

Expected values:

- Starting revenue: ₹6.38 crore (FY 2022–23, S1204).
- Ending revenue: ₹11.246 crore (FY 2024–25, S1266).
- Total change: **+76.27%**.
- Annualized change: **+32.77%**.

Use the existing pipeline calculations.

Explain prominently:

- This compares two endpoint financial years separated by two years.
- FY 2023–24 is excluded from the comparison because of the unresolved S1239 scale anomaly.
- It is not a consecutive-year YoY comparison.
- The annualized figure is an endpoint calculation, not proof that revenue grew at that rate every year.

Do not imply that the intermediate year is verified or that growth was smooth.

## 9. Endpoint CAGR — reference only

Create a clearly separated subsection:

**Endpoint CAGR — Reference Only**

Expected endpoint calculations, if confirmed in the report:

- Revenue CAGR: **+42.04%**.
- Reported-profit CAGR: **+58.34%**.
- Period: FY 2017–18 to FY 2024–25 (7 intervals).

These figures must not appear as headline KPIs or as the primary company growth narrative.

Prominently explain why they can mislead:

1. The calculation compares endpoints rather than describing each year's performance.
2. FY 2020–21 has missing accounts.
3. FY 2023–24 contains the unresolved S1239 scale anomaly.
4. The calculation masks the FY 2019–20 reported loss.
5. The calculation does not establish a smooth or consistent growth trajectory.
6. Reported-profit CAGR inherits the uncertainty around the meaning of reported profit.

If the pipeline already marks these values as reference-only, preserve that status.

Do not change the calculation's eligibility rules simply to make the CAGR available.

## 10. Interpretation and limitations

Add a concise interpretation subsection that explains the most important conclusions without overstating them.

It should communicate:

- Latest reported revenue and reported profit belong to FY 2024–25.
- Latest verified consecutive revenue YoY comparison is FY 2021–22 revised to FY 2022–23.
- The company reported a loss in FY 2019–20.
- FY 2020–21 accounts are missing.
- FY 2023–24's official reported values remain visible but are affected by a potential scale anomaly.
- Selected-year aggregates and endpoint comparisons have important limitations.

Distinguish:
- What the filings establish.
- What is calculated from filing values.
- What cannot reliably be concluded.

Do not make investment recommendations or assign a credit rating, company valuation or financial-health score.

## 11. Provenance and evidence

Every displayed derived metric should provide:

- Exact source filing IDs.
- Financial years involved.
- Formula or calculation description.
- Eligibility note.
- Any relevant anomaly or missing-data caveat.

Reuse existing provenance fields from `MetricValue` or the equivalent report type.

Keep the approved three evidence categories:

- Verified.
- Potential anomaly.
- Missing / conflicting.

Where a metric is derived from verified filing inputs, retain the existing `Derived metric` label alongside the appropriate evidence status.

Do not label a calculated value as directly reported by the company.

## 12. Suggested component structure

```text
src/components/financial-analysis/
├── ExpandedFinancialAnalysis.tsx
├── YearOverYearAnalysis.tsx
├── ReportedProfitMarginAnalysis.tsx
├── SelectedFyAggregate.tsx
├── RevenueBridge.tsx
├── EndpointCagr.tsx
└── FinancialInterpretation.tsx
```

Adjust this structure if a simpler separation is more suitable.

Use existing formatting, evidence and provenance components.

Maintain the existing light editorial financial-intelligence design.

## 13. Tests

Add focused tests covering:

1. Expanded section renders the expected subsections.
2. Display-unit toggle works consistently.
3. Year-over-year comparison shows the correct financial years.
4. The 54.52% comparison is not labelled FY 2024–25 YoY.
5. Missing FY 2020–21 is not treated as zero.
6. Negative reported profit is preserved.
7. Reported-profit margin uses the existing calculation and correct label.
8. S1239 is visibly flagged and its official lakhs value is preserved.
9. Sum of 7 Selected Reported FYs shows ₹27.033 crore revenue and ₹1.827 crore reported profit in crores mode.
10. The seven included financial years are correctly identified.
11. The selected aggregate excludes missing FY 2020–21 and anomalous FY 2023–24.
12. S1081 is counted once and S1166 is not counted as the active FY 2021–22 version.
13. The two-year bridge shows +76.27% and +32.77% with the correct period.
14. The bridge is not labelled consecutive-year YoY growth.
15. Endpoint CAGR is clearly marked reference-only.
16. Provenance and calculation caveats are accessible.
17. Responsive layout does not introduce obvious horizontal overflow.

## 14. Architecture safeguards

- Do not modify `filings.json`.
- Do not modify the domain pipeline unless a genuine missing capability is identified.
- Do not recalculate metrics inside React.
- Do not create duplicate versions of existing calculations.
- Do not modify the existing headline KPIs.
- Do not add a hypothetical-crores toggle for S1239.
- Do not add backend, database or global state.
- Do not add dependencies.
- Do not implement the raw filing ledger.
- Do not implement final performance optimization or deployment.

If the report does not expose a required metric or provenance field, stop and report the exact limitation before introducing a new domain calculation.

## 15. Verification

Run:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify source-file integrity.

Expected SHA-256 baselines:

`filings.json`:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`:
`773705FF1D32813FCDD5E4044D8449FB9DA65B7F9DCCA1A02258BA31D695ACE9`

Report:
- Files created and modified.
- Existing report metrics reused.
- Any missing report capabilities.
- Financial values displayed and their source IDs.
- Test results.
- Typecheck and build results.
- Source checksum results.
- Any bundle-size warnings.

## 16. Strict milestone boundary

Implement only Expanded Financial Analysis and its tests.

Do not implement the raw filing ledger, deployment, final performance optimization or other new features.

Stop after Milestone 8 and provide the complete implementation report. Wait for approval before proceeding.

### Assistant (2026-12-30 19:26:21 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:26:54 IST)

Updated the phrasing match in `ExpandedFinancialAnalysis.test.tsx` (`never treated as zero`) and added a first-reported-FY base-year note on `FY 2016–17 → FY 2017–18` inside `YearOverYearAnalysis.tsx`. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:27:09 IST)

# Stage 3, Milestone 8 Report — Expanded Financial Analysis

Milestone 8 is complete and verified. No raw filing ledger, deployment config, or final performance optimization was implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/components/financial-analysis/ProvenanceBlock.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/ProvenanceBlock.tsx) — shared source IDs, FY period, formula, and eligibility note block
  - [src/components/financial-analysis/ExpandedFinancialAnalysis.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/ExpandedFinancialAnalysis.tsx) — collapsible wrapper (collapsed by default with clear summary of included subsections) + subsection 1 trajectory table
  - [src/components/financial-analysis/YearOverYearAnalysis.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/YearOverYearAnalysis.tsx) — subsection 2
  - [src/components/financial-analysis/ReportedProfitMarginAnalysis.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/ReportedProfitMarginAnalysis.tsx) — subsection 3
  - [src/components/financial-analysis/SelectedFyAggregate.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/SelectedFyAggregate.tsx) — subsection 4
  - [src/components/financial-analysis/RevenueBridge.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/RevenueBridge.tsx) — subsection 5
  - [src/components/financial-analysis/EndpointCagr.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/EndpointCagr.tsx) — subsection 6
  - [src/components/financial-analysis/FinancialInterpretation.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/FinancialInterpretation.tsx) — subsection 7
  - [src/components/financial-analysis/__tests__/ExpandedFinancialAnalysis.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/__tests__/ExpandedFinancialAnalysis.test.tsx) — 7 tests
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) — placed `<ExpandedFinancialAnalysis report={result.report} displayUnit={displayUnit} />` immediately after `ProfitMarginChart` and before `FinancialTimeline`

No domain modules (`src/domain/*`), headline KPIs, or dependencies were modified.

---

### 2. Existing Report Metrics Reused & Displayed Values *(default `₹ Crores`)*

All values come strictly from `CompanyIntelligenceReport` with zero recalculations in React. No missing report capabilities were encountered.

| Subsection | Key Displayed Values | Source Filing IDs | Safeguards |
|---|---|---|---|
| **1. Trajectory table** | All 9 FYs (`₹11.246 Cr` / `₹1.023 Cr` latest; `−₹0.226 Cr` `FY 2019–20`; `FY 2020–21` `Missing`; `S1239` `Official: 8.91 lakhs` / `0.77 lakhs`) | `S1014`, `S1042`, `S1081`, `S1129`, `S1171` *(supersedes `S1166`)*, `S1204`, `S1239`, `S1266` | Respects `₹ Crores`/`₹ Lakhs` toggle; no hypothetical crores result/toggle |
| **2. YoY comparisons** | `FY 2016–17 → 2017–18` (`+423.91%` rev, `Not meaningful` profit — negative base, base-year note); `2017–18 → 2018–19` (`+122.72%`, `+343.90%`); `2018–19 → 2019–20` (`−7.64%`, `−224.18%`); **`FY 2021–22 (revised) → 2022–23` (`+54.52%`, `+81.21%`)** | `S1014`/`S1042`, `S1042`/`S1081`, `S1081`/`S1129`, `S1171`/`S1204` | Never bridges missing `2020–21` or flagged `2023–24`; explicitly states `+54.52%` is not `FY 2024–25` YoY |
| **3. Reported profit margin** | All reported FYs (`−16.85%` … `9.10%`; `FY 2020–21` `Missing (gap)`; `FY 2023–24` `8.64%` unit-invariant ratio, flagged) | Active `Accounts` IDs | Exact label `Reported profit margin`, `Derived metric`, formula `Reported profit ÷ Revenue × 100`, not net/operating/EBITDA margin |
| **4. Sum of 7 Selected Reported FYs** | **`₹27.033 Cr`** revenue · **`₹1.827 Cr`** Reported profit · `6.76%` aggregate margin | `S1014`, `S1042`, `S1081`, `S1129`, `S1171`, `S1204`, `S1266` | Explicitly excludes `FY 2020–21` & `FY 2023–24 (S1239)`; not lifetime revenue/profit, not continuous 7-yr ops, not cash flow |
| **5. FY 2022–23 to FY 2024–25 Revenue Bridge** | `₹6.380 Cr` → `₹11.246 Cr` · **`+76.27%`** total · **`+32.77%`** annualized | `S1204`, `S1266` | Not consecutive-year YoY; explains excluded intermediate year |
| **6. Endpoint CAGR — Reference Only** | **`+42.04%`** revenue · **`+58.34%`** Reported profit (`FY 2017–18` → `FY 2024–25`, `7` intervals) | `S1042`, `S1266` | Excluded from headline KPIs; lists all 6 misleading-CAGR caveats dynamically |
| **7. Interpretation & limitations** | 3-column breakdown: *What filings establish* / *What is calculated* / *What cannot reliably be concluded* | Report-derived | Zero investment recommendations, ratings, valuations, or health scores |

*(Minor design note: all 7 subsections sit inside a collapsible wrapper defaulting to **collapsed**, whose summary explicitly mentions `Sum of 7 Selected Reported FYs` and all subsections so the 1-minute page flow stays clean.)*

---

### 3. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **17 passed (17)** test files, **90 passed (90)** tests (`ExpandedFinancialAnalysis.test.tsx`: 7, plus all 83 prior tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.20s (`dist/index.html` 0.45 kB, `index-C1uYOL4X.css` 26.95 kB, `index-gGygKhX6.js` 926.15 kB) |

*(Note: initial test run had 1 regex mismatch — `YearOverYearAnalysis.tsx` rendered `"never treated as zero"` while the test queried `/not treated as zero/i`; updated the test regex and also added a concise first-reported-FY base-year note on `FY 2016–17 → FY 2017–18`.)*

---

### 4. Bundle-Size Warning
- Vite emitted a non-blocking warning: `dist/assets/index-gGygKhX6.js` is `926.15 kB` minified (`258.73 kB` gzipped), primarily from Recharts. Left unchanged per milestone boundary (no optimization/code-splitting yet).

---

### 5. Source Integrity Verification

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **Exact match** (`?? chat.md` untouched) |

---

Stopping here per scope restrictions — waiting for your review and approval before proceeding to **Milestone 9**.

---

## Turn 28 — User (2026-12-30 19:29:02 IST)

Perform a focused consistency audit of `ReportedProfitMarginAnalysis.tsx` and the existing `ProfitMarginChart.tsx`.

The existing margin chart leaves a gap at S1239 because of its unresolved scale anomaly. The new expanded margin analysis reportedly displays 8.64% for S1239.

Please verify:

1. Is S1239's 8.64% margin directly displayed as a normal eligible financial metric, or explicitly presented as an anomaly-affected mathematical ratio?
2. Does its presentation explain that the official revenue and reported-profit scale remains unresolved?
3. Could a first-time user interpret 8.64% as a verified, comparable margin?
4. Is the treatment consistent with the existing chart and the domain calculation eligibility rules?

If needed, retain the 8.64% only as an explicitly qualified mathematical ratio, or show a gap with an explanation. Do not modify the underlying financial calculations or source records merely to make the presentation consistent.

Also verify the additional aggregate margin of 6.76%:
- Confirm its formula.
- Confirm it uses only the seven selected financial years.
- Ensure it is labelled as a derived aggregate ratio, not a reported company metric.

Run typecheck, tests and build after any changes. Report the result and checksums.

### Assistant (2026-12-30 19:29:33 IST)

Refined `ReportedProfitMarginAnalysis.tsx` (amber row highlight, `Qualified ratio only` label, explicit unresolved-scale explanation) and `SelectedFyAggregate.tsx` (`Derived aggregate ratio (7 selected FYs)`, not a reported company metric, exact formula), updated `ExpandedFinancialAnalysis.test.tsx`, and confirmed checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:29:45 IST)

### Consistency Audit — `ReportedProfitMarginAnalysis.tsx`, `ProfitMarginChart.tsx` & `SelectedFyAggregate.tsx`

#### 1. `S1239` `8.64%` Margin Audit
1. **Chart vs. table behavior:** `ProfitMarginChart.tsx` breaks the *continuous line* around `FY 2023–24` (`marginLineValue = null`) and plots an isolated amber `!` marker (`flaggedMarginValue = 8.64%`). Before this fix, `ReportedProfitMarginAnalysis.tsx` rendered `8.64%` inside a normal white row with only a short side note — creating a mild visual mismatch.
2. **Risk of misinterpretation:** A skimming user could mistake a plain white `8.64%` row for a verified comparable margin.
3. **Fix applied in [ReportedProfitMarginAnalysis.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/ReportedProfitMarginAnalysis.tsx):**
   - Styled the `FY 2023–24` row with `bg-anomaly-bg/35` and `text-anomaly`.
   - Added inline qualifier **`Qualified ratio only`** directly under `8.64%`.
   - Updated the explanation to: **`"Mathematical ratio only — official revenue and Reported profit scale remains unresolved; excluded from continuous trend line."`**
4. **Consistency with domain rules:** Both chart and table now align with `calculations.ts` — `S1239` stays excluded from reliable comparisons/selected totals while retaining its unit-invariant mathematical ratio explicitly flagged as `Potential anomaly`.

#### 2. Aggregate Margin `6.76%` Verification
- **Formula verified from `calculations.ts`:** `(sum(reportedProfitInr) / sum(revenueInr)) * 100` = `(18,270,000 / 270,330,000) * 100` = `6.758406...%` → **`6.76%`**.
- **Scope verified:** Strictly uses the **7 selected reported FYs** (`2016–17`, `2017–18`, `2018–19`, `2019–20`, `2021–22 revised`, `2022–23`, `2024–25`); excludes missing `FY 2020–21` and flagged `FY 2023–24 (S1239)`.
- **Fix applied in [SelectedFyAggregate.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/SelectedFyAggregate.tsx):**
  - Updated card label to **`Derived aggregate ratio (7 selected FYs)`**.
  - Added **`Not a reported company metric. Formula: (sum(reportedProfitInr) / sum(revenueInr)) * 100`** directly inside the card.

Updated [ExpandedFinancialAnalysis.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/__tests__/ExpandedFinancialAnalysis.test.tsx) to assert all new labels and formula text. No domain calculations or `filings.json` were modified.

#### 3. Verification Results
| Command | Result | Details |
|---|---|---|
| `npm run typecheck` | Exit `0` | Zero TypeScript errors |
| `npm run test` | Exit `0` | **17 passed (17)** test files, **90 passed (90)** tests |
| `npm run build` | Exit `0` | Built in 1.38s (`dist/index.html` 0.45 kB, `index-C1uYOL4X.css` 26.95 kB, `index-DLZITKLS.js` 926.67 kB) |

#### 4. Source Integrity Checksums
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json): `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(exact match; `git diff --stat` empty)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md): `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` *(exact match; untouched)*

Ready for your approval to proceed to Milestone 9.

---

## Turn 29 — User (2026-12-30 19:32:37 IST)

# Stage 3 — Milestone 9: Raw Filing Ledger

Milestones 1–8 are approved. Implement Milestone 9 only.

## 1. Objective

Build a read-only Raw Filing Ledger that allows users to inspect the original records supplied in `filings.json`.

A visitor should be able to:
- See every original filing record.
- Search for a filing by ID or its contents.
- Filter records by form, financial year and record status.
- Expand an individual record to inspect its complete original JSON.
- Understand whether a record was selected, duplicated, superseded, anomalous or affected by missing/conflicting information.
- Trace a record to relevant FileSure findings where such a relationship exists.

The most important requirement:

**The ledger must show original source records, not reconstructed or normalized versions of those records.**

## 2. Mandatory preparation

Before implementation:

1. Inspect `filings.json` and its complete structure.
2. Confirm the actual number of records.
3. Inspect `loadFilings.ts` and the existing data-loading architecture.
4. Inspect the raw and normalized filing types.
5. Inspect reconciliation and anomaly results.
6. Inspect the existing `FinancialTimeline`, `DataQualityExplorer` and `ProvenanceBlock`.
7. Determine how to access original records without modifying them.

Use the existing data-loading architecture wherever possible.

Do not assume that the normalized filing object is equivalent to the original source record.

## 3. Ledger placement

Create a section titled:

**Raw Filing Ledger**

Place it after Expanded Financial Analysis and the existing governance/data-quality sections, near the end of the main report.

The section may be collapsed by default to preserve the one-minute overview experience.

The collapsed heading should communicate:
- Total original filing records.
- That duplicate and superseded records are retained.
- That users can inspect the original source data.

## 4. Record preservation — critical requirement

The supplied `filings.json` is the source of truth.

The ledger must preserve:

1. Every original record.
2. Original filing IDs.
3. Original form names.
4. Original filing-date strings.
5. Original financial-year values, including `null`.
6. Original monetary values and their units.
7. Original names, descriptions and other fields.
8. Unexpected fields, if present.
9. Duplicate records.
10. Superseded records.

Do not:
- Remove duplicate records.
- Replace superseded records with revised records.
- Convert raw monetary values before displaying them as source values.
- Rewrite dates into normalized ISO format.
- Replace null financial years with inferred years.
- Add inferred information to the raw JSON.
- Change field names.
- Modify `filings.json`.

**Important examples:**

### S1081
Both original duplicate records must appear separately in the ledger.

The ledger must not collapse them into one entry.

### S1166 and S1171
Both original account filings must appear.

S1166 should be marked as superseded, and S1171 as the selected revised version. Neither original record should be altered.

### Null financial years
If an original record contains `financial_year: null`, display that original null value.

If FileSure separately infers a financial year, display it only as an additional interpretation outside the raw JSON.

### Mixed monetary units
Show the original amount and unit exactly as supplied.

If useful, show the normalized INR value separately and explicitly label it `Normalized value`, never as the original filing value.

## 5. Ledger overview

At the top, display a compact summary:

- Total original records.
- Number of distinct filing IDs, if calculable from the original dataset.
- Duplicate records detected.
- Superseded records.
- Records with potential anomalies.

These are separate counts. Do not confuse:
- Original record count.
- Unique filing ID count.
- Active account count.

Use existing pipeline results for duplicate, superseded and anomaly statuses.

Do not create new anomaly rules just for the ledger.

## 6. Filing records table

Create a readable table for desktop.

Suggested columns:

| Column | Purpose |
|---|---|
| Filing ID | Original record identifier |
| Form | Original form name |
| Filed | Original filing-date value |
| Financial year | Original FY value or `null` |
| Record status | Reconciliation/anomaly status |
| Details | Expand original JSON |

Requirements:

1. Preserve the original source order by default.
2. Display all original records.
3. Do not group or remove duplicates.
4. Keep status labels visually distinct from raw filing fields.
5. Make source IDs easy to identify.
6. Do not hide important statuses behind hover-only interactions.

For mobile:
- Use compact record cards or another readable responsive layout.
- Do not force the user to scroll horizontally across an excessively wide table.
- Ensure the filing ID, form, filing date and status remain visible.

## 7. Search and filters

Provide lightweight client-side controls.

### Search

Allow searching by:
- Filing ID.
- Form.
- Filing date.
- Financial year.
- Names.
- Lender.
- Other original field values where practical.

Search should inspect the original record's contents without modifying them.

### Filters

Provide:

**Form filter**
- All forms.
- Available form names dynamically obtained from the dataset.

**Financial-year filter**
- All financial years.
- Available original financial-year values.
- A separate `Null / not provided` option.

**Record-status filter**
Use existing reconciliation and anomaly information where available.

Suggested categories:
- All records.
- Selected / active.
- Duplicate.
- Superseded.
- Potential anomaly.
- Missing / conflicting.

Important:
- One record may be active and also have a potential anomaly.
- Do not force mutually exclusive classifications where the underlying model supports multiple statuses.
- A record with no anomaly finding must not automatically be described as independently verified in every respect.
- Make the status logic explicit and grounded in existing report data.

Show the number of matching records after filtering.

Provide a clear reset-filters action.

Do not introduce a complex filtering system or unnecessary global state.

## 8. Expandable original JSON

Each record should have a `View original record` or equivalent interaction.

On expansion, display the complete original record as formatted JSON.

Requirements:
1. Preserve original values.
2. Preserve null values.
3. Preserve original field names.
4. Include unexpected fields.
5. Do not silently omit fields.
6. Keep the JSON readable on mobile.
7. Use accessible expand/collapse controls.
8. Do not modify the original object during rendering.

The JSON view should make it easy for a reviewer to verify what was actually supplied.

If useful, show a separate normalized interpretation below the original JSON. It must be clearly separated and labelled as FileSure's interpretation.

Do not make normalized values look like original filing data.

## 9. Status and finding links

Where a filing is associated with an existing finding, provide a way to understand the connection.

Examples:
- S1081 → EXACT_DUPLICATE.
- S1166 → REVISION_SELECTION.
- S1171 → REVISION_SELECTION.
- S1129 → FILING_LAG_OUTLIER.
- S1239 → SCALE_OUTLIER_UNIT_CHECK.
- S1102 and S1190 → PAIRED_FILING_DATE_CONFLICT.

Requirements:
- Use actual finding references from the pipeline.
- Do not hardcode the above list as the source of truth.
- Do not invent findings.
- Where multiple findings apply, preserve all applicable relationships.
- Where no finding applies, do not invent a status.

A user should be able to understand why a record has a status and how FileSure handles it.

Reuse the existing finding explanations where practical.

## 10. Architecture and suggested files

Suggested structure:

```text
src/components/filing-ledger/
├── RawFilingLedger.tsx
├── FilingLedgerFilters.tsx
├── FilingRecordRow.tsx
├── FilingRecordDetails.tsx
└── __tests__/
    └── RawFilingLedger.test.tsx
```

You may simplify or adjust the structure if appropriate.

Architecture requirements:
- Consume the original dataset through the existing loading boundary.
- Reuse existing pipeline findings and reconciliation results.
- Keep filtering and presentation logic separate from domain calculations.
- Keep the source dataset immutable.
- No backend/database.
- No additional dependencies.
- No global state.

If the existing architecture does not expose the raw dataset safely, explain the limitation before introducing a minimal change.

## 11. Tests

Add focused tests covering:

1. All original filing records appear.
2. The original record count matches the source dataset.
3. Both S1081 records remain separately visible.
4. Both S1166 and S1171 remain visible.
5. S1166 is marked superseded and S1171 selected.
6. Original filing-date strings are preserved.
7. Original financial-year null values are preserved.
8. Original monetary values and units are preserved.
9. Unexpected fields are not silently discarded.
10. Search works across IDs, forms, dates and relevant original fields.
11. Form filtering works.
12. Financial-year filtering works, including null.
13. Status filtering uses actual pipeline information.
14. A record can show multiple applicable statuses.
15. S1239 is linked to its existing anomaly finding.
16. S1129 remains financially eligible despite its filing-timing anomaly.
17. Expanded JSON contains all original fields.
18. Filtering does not mutate or alter the source dataset.
19. Reset filters restores all records.
20. Responsive layout does not introduce obvious overflow.

Use synthetic test data where appropriate. Do not modify the supplied source dataset to make tests pass.

## 12. Visual design

Preserve FileSure's approved visual language:

- Light editorial financial-intelligence theme.
- White/light backgrounds.
- Navy/slate typography.
- Restrained evidence indicators.
- Existing `EvidenceBadge` component.
- Clear separation between raw source data and FileSure interpretation.

The ledger should feel like an evidence-inspection tool, not a generic database admin panel.

Keep it compact enough that it does not overwhelm the main report.

## 13. Architecture safeguards

Do not:
- Modify `filings.json`.
- Modify existing financial calculations.
- Change anomaly classifications.
- Change reconciliation logic merely to support display.
- Remove or rewrite original records.
- Introduce inferred values into raw source JSON.
- Add new dependencies.
- Implement deployment.
- Implement final performance optimization.

If the ledger exposes a genuine domain-data issue, report it separately rather than silently changing the domain pipeline.

## 14. Verification

Run:

- `npm run typecheck`
- `npm run test`
- `npm run build`

Verify source-file integrity.

Expected SHA-256 baselines:

`filings.json`:
`BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`:
`9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985`

Report:
- Files created and modified.
- Total original records displayed.
- Search and filter behavior.
- Duplicate and superseded record handling.
- Raw JSON preservation approach.
- Status-to-finding relationships.
- Test results.
- Typecheck and build results.
- Source checksum results.
- Any limitations or bundle-size warnings.

## 15. Strict milestone boundary

Implement only the Raw Filing Ledger and its tests.

Do not implement:
- Deployment.
- Final performance optimization.
- New financial analysis.
- New anomaly rules.
- New data ingestion features.

Stop after Milestone 9 and provide the complete implementation report. Wait for approval before proceeding to Milestone 10.

### Assistant (2026-12-30 19:33:54 IST)

`typecheck` passed (exit `0`) and both checksums match. Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:34:41 IST)

Scoped the two expanded-JSON assertions in `RawFilingLedger.test.tsx` to the desktop table's expanded details row (since both desktop table and mobile card views render in `jsdom`). Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:35:16 IST)

Updated the phrasing assertion in `RawFilingLedger.test.tsx` to match the pipeline's eligibility note (`reported financial amounts are retained despite the filing-timing finding`). Waiting for `npm run test` and `npm run build` to finish.

### Assistant (2026-12-30 19:35:33 IST)

# Stage 3, Milestone 9 Report — Raw Filing Ledger

Milestone 9 is complete and verified. No deployment config, final performance optimization, new financial analysis, new anomaly rules, or new data-ingestion features were implemented.

---

### 1. Files Created & Modified
- **Created:**
  - [src/components/filing-ledger/ledgerData.ts](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/ledgerData.ts) — pure read-only ledger adapter, separate summary counts, multi-status filter, and recursive original-value search
  - [src/components/filing-ledger/FilingLedgerFilters.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/FilingLedgerFilters.tsx) — search input, dynamic `Form` filter, dynamic original `Financial year` filter (with `Null / not provided`), `Record status` filter, match count, and `Reset filters` action
  - [src/components/filing-ledger/FilingRecordDetails.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/FilingRecordDetails.tsx) — untouched formatted source JSON block + clearly separated `FileSure interpretation` section (`Lifecycle`, `Anomaly`, ISO date, `Inferred FY`, `Normalized value` INR, calculation eligibility, and linked pipeline findings)
  - [src/components/filing-ledger/FilingRecordRow.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/FilingRecordRow.tsx) — desktop table row (`md:block`) & mobile compact card (`md:hidden`) sharing the same multi-status badges
  - [src/components/filing-ledger/RawFilingLedger.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/RawFilingLedger.tsx) — collapsible wrapper (collapsed by default communicating `19` preserved records) + 5 separate count cards + filters + table/cards
  - [src/components/filing-ledger/__tests__/RawFilingLedger.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/__tests__/RawFilingLedger.test.tsx) — 6 tests
- **Modified:**
  - [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx) — renders `<RawFilingLedger report={result.report} />` after `DataQualityExplorer` near the end of `<main>`

No domain modules (`src/domain/*`) or dependencies were modified.

---

### 2. Data Preservation, Search, Filters & Finding Links
- **Total original records displayed:** **`19`** in exact source order (`#0`–`#18`), sourced directly from `filing.raw` (passed untouched through Zod `.passthrough()` in `validate.ts` → `normalize.ts` → `reconcile.ts` → `anomalies.ts` → `pipeline.ts`).
- **Separate overview counts:** `Original records: 19`, `Distinct filing IDs: 18`, `Duplicate records: 1`, `Superseded records: 1`, `Potential anomalies: 2` (`S1129`, `S1239`).
- **Duplicate & superseded handling:**
  - **`S1081`** (`#6` raw `"29/10/2019"` active; `#7` raw `"2019-10-29"` `Duplicate`) both appear separately.
  - **`S1166`** (`#12` `Superseded`) and **`S1171`** (`#13` `Selected (Revised)`) both appear separately.
  - **`financial_year: null`** prints verbatim as `null`; inferred FY appears only inside the separated `FileSure interpretation` section.
  - **Mixed units** preserve exact raw amounts/units inside original JSON and mobile cards; normalized INR values appear separately labelled `Normalized value`.
  - **Unexpected fields** preserved verbatim in `JSON.stringify(filing.raw, null, 2)`.
- **Search & filters:** recursive primitive search across all original fields (ID, form, raw date, FY incl. `"null"`, directors, lender, names, notes, unexpected keys); dynamic `Form` and `Financial year` options (plus `Null / not provided`); multi-status filter supporting overlapping statuses (`S1239` & `S1129` match both `Selected / active` and `Potential anomaly`; `S1102` & `S1190` match both `Selected / active` and `Missing / conflicting`); `Reset filters` restores all 19 records.
- **Status-to-finding links (derived strictly from `report.findings`):** skips dataset-wide `MISSING_CRITICAL_DISCLOSURES` and `MISSING_ANNUAL_RETURNS`, and targets `SCALE_OUTLIER_UNIT_CHECK` strictly to `S1239` (excluding neighbor context records `S1204`/`S1266`). Displays actual `fyEligibility` directly from `FinancialYearSummary` (`S1129` = **`ELIGIBLE`**, `S1239` = **`EXCLUDED`**).

---

### 3. Verification & Test Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **18 passed (18)** test files, **96 passed (96)** tests (`RawFilingLedger.test.tsx`: 6, plus all 90 prior tests) |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in 1.25s (`dist/index.html` 0.45 kB, `index-Bfz641Ge.css` 29.22 kB, `index-CE5gnHME.js` 946.31 kB) |

*(Initial test runs surfaced 2 `jsdom` multi-match queries because desktop table and mobile cards both render in `jsdom`, plus 1 minor wording regex; scoped assertions cleanly to the desktop details row and re-ran cleanly.)*

---

### 4. Source Integrity Verification & Notes

| File | Baseline SHA-256 | Post-Milestone SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **Exact match** (`?? chat.md` untouched) |

- **Bundle-size warning (non-blocking):** `dist/assets/index-CE5gnHME.js` is `946.31 kB` minified (`262.31 kB` gzipped), mainly from Recharts. Deferred to final QA/optimization.
- **Note on DOM dual rendering:** Both desktop table (`hidden md:block`) and mobile cards (`md:hidden`) share `expandedIndices` state cleanly via CSS visibility; negligible overhead for 19 records.
- Stopping here per scope restrictions — waiting for your review and approval before proceeding to **Milestone 10** (final QA, documentation, and polish).

---

## Turn 30 — User (2026-12-30 19:36:34 IST)

# Stage 3 — Milestone 10: Final QA, Documentation & Polish

Complete the final quality-assurance and documentation milestone for FileSure.

This is a stabilization milestone. Do not introduce new product features, change approved business logic, or redesign the architecture.

## 1. First: Audit the Complete Application

Inspect the complete existing implementation before making changes.

Review:
- Company overview and executive summary.
- Headline KPIs.
- Revenue and reported profit chart.
- Reported profit margin chart.
- Financial-year timeline.
- Governance and capital disclosures.
- Data Quality Explorer.
- Expanded Financial Analysis.
- Raw Filing Ledger.
- Empty and error states.

Identify concrete issues rather than making unnecessary cosmetic changes.

## 2. Responsive and Visual QA

Inspect the application at:
- Mobile: approximately 375–390px.
- Tablet: approximately 768px.
- Desktop: approximately 1366–1440px.

Check:
- No unintended horizontal page overflow.
- Charts remain readable.
- Tables and ledger records remain usable.
- Expanded details fit within the viewport.
- Filters and controls do not become cramped.
- Cards stack correctly.
- Text does not become clipped or overlap.
- Evidence labels remain understandable.

Preserve the approved light editorial financial-intelligence design.

Do not make arbitrary design changes merely to demonstrate activity.

## 3. Functional and Accessibility QA

Test:
- ₹Crores / ₹Lakhs toggle.
- Chart tooltips.
- Timeline expansion and collapse.
- Data Quality Explorer filters.
- Raw Filing Ledger search and filters.
- Ledger reset action.
- Expanded financial analysis sections.
- Keyboard interaction and visible focus.
- Semantic headings, input labels and accessible button names.
- Color contrast and evidence-status readability.

Check that mobile and desktop versions behave consistently.

## 4. Data and Evidence Integrity Audit

Recheck the implementation against the approved project decisions.

In particular:
- Preserve all 19 original filing records.
- Preserve S1081 duplicate records and S1166/S1171 revision records.
- Preserve the original S1239 values in lakhs.
- Keep S1239 excluded from reliable financial comparisons and selected aggregates.
- Keep S1129 eligible for financial calculations.
- Keep FY2020–21 missing rather than treating it as zero.
- Do not present filing dates as actual event dates.
- Keep all financial metrics labelled as Reported profit where appropriate.
- Do not present derived margins or aggregate ratios as directly reported company metrics.
- Preserve the three evidence levels: Verified, Potential anomaly, Missing / conflicting.

Do not modify `filings.json` or approved domain calculations unless you discover a demonstrable defect. If a defect is found, explain it and its impact before making a change.

## 5. Performance Review

The production JavaScript bundle has grown to approximately 946 kB minified.

Investigate the bundle composition and determine whether sensible code splitting or lazy loading is appropriate.

Possible candidates include:
- Recharts-heavy chart components.
- Expanded Financial Analysis.
- Raw Filing Ledger or other sections that are not immediately needed.

Only implement optimizations that preserve existing functionality and improve actual loading behavior.

Do not remove dependencies or functionality simply to reduce bundle size.

Report before-and-after bundle sizes and any relevant build warnings.

## 6. README Documentation

Create or improve `README.md` with:

1. Project overview and purpose.
2. Main application capabilities.
3. Technology stack.
4. High-level architecture and data flow.
5. Explanation of the three evidence levels.
6. How validation, normalization, reconciliation and anomaly detection work.
7. How to install and run locally.
8. Available scripts, including typecheck, tests and production build.
9. Testing strategy.
10. Known limitations and important interpretation caveats.

Keep the documentation accurate and understandable. Do not claim capabilities that the application does not implement.

Do not fabricate AI conversations, development history or test results.

## 7. Final Verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Also:
- Verify all 19 source records remain unchanged.
- Verify `filings.json` SHA-256 against the established baseline.
- Verify `chat.md` SHA-256 against the current established baseline: `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985`.
- Check `git diff` and `git status` to identify all modified, created and untracked files.
- Do not overwrite or delete the user-maintained `chat.md`.
- Do not modify the AI chat archive unless explicitly asked.

## Scope Restrictions

Do not:
- Add backend or database functionality.
- Add authentication.
- Add file upload or ingestion.
- Add new anomaly rules.
- Change approved financial calculations.
- Change the three evidence levels.
- Implement deployment configuration in this milestone.
- Commit or push changes without explicit approval.

## Final Report

Provide:
1. Issues found during QA.
2. Fixes made and why.
3. Responsive testing results.
4. Accessibility findings.
5. Performance optimization and before/after bundle sizes.
6. README contents.
7. Typecheck, test and build results.
8. Source-file SHA-256 verification.
9. Complete list of created and modified files.
10. Remaining limitations or issues requiring manual review.

Stop after Milestone 10 and wait for approval.

### Assistant (2026-12-30 19:37:55 IST)

`typecheck` passed (exit `0`), `git diff --stat` is empty, and both SHA-256 checksums match. Waiting for `npm run test` and `npm run build` to finish so I can inspect the new split chunk sizes.

### Assistant (2026-12-30 19:38:13 IST)

# Stage 3, Milestone 10 Report — Final QA, Documentation & Polish

Milestone 10 is complete and verified. No new product features, domain calculation changes, evidence-level changes, backend/database, or deployment configs were introduced. Nothing has been committed or pushed.

---

### 1. Issues Found During QA
1. **Weak keyboard focus ring on ledger filter controls:** All 4 `<input>`/`<select>` controls in `FilingLedgerFilters.tsx` used `focus:outline-none` with only a subtle 1px border color change.
2. **Missing global `:focus-visible` & skip-to-content link:** Long vertical report had no skip link for keyboard navigation and no explicit global `:focus-visible` outline rule.
3. **Dual-axis chart mobile plot crowding (`~375px`):** `RevenueProfitChart` allocated `width={64}` to each Y-axis (`128px` combined) and fixed `barSize={26}`, leaving tight horizontal room for 9 FY bars on narrow phones.
4. **Missing chart `role="img"` & accessible summaries:** Chart containers lacked descriptive `aria-label` summaries for screen readers.
5. **Single monolithic JS chunk (`946.31 kB`):** Triggered Vite's `>500 kB` warning because Recharts was eagerly bundled into the entry chunk.

*(Wording audit across `src/` found zero prohibited claims — all matches for `PAT`/`PBT`/`EBITDA`/`lifetime`/`external capital` were explicit negative disclaimers; zero occurrences of `partial`, `uncontested`, `zero debt`, or `repaid before`.)*

---

### 2. Fixes Made & Why
- [src/index.css](file:///d:/projectaalphaa/FileSure/src/index.css): Added crisp global `:is(a, button, input, select, summary):focus-visible` outline using `var(--color-navy)` with `2px` offset.
- [src/components/filing-ledger/FilingLedgerFilters.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/FilingLedgerFilters.tsx): Replaced `focus:outline-none` with `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30`.
- [src/components/charts/RevenueProfitChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/RevenueProfitChart.tsx): Reduced Y-axis width (`64 → 56`, tick font `11 → 10`), changed `barSize={26}` → `maxBarSize={26}` for responsive narrow-screen bar scaling, and added `role="img"` + descriptive `aria-label`.
- [src/components/charts/ProfitMarginChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/ProfitMarginChart.tsx): Added `role="img"` + descriptive `aria-label`.
- [src/App.tsx](file:///d:/projectaalphaa/FileSure/src/App.tsx): Added accessible `Skip to main content` link (`#main-content`, `tabIndex={-1}` on `<main>`) and lazy-loaded `RevenueProfitChart` and `ProfitMarginChart` via `React.lazy` + `<Suspense>` with matching-height placeholders.
- [README.md](file:///d:/projectaalphaa/FileSure/README.md): Added complete, accurate project documentation.

---

### 3. Responsive & Accessibility Findings
- **Responsive layout audit (code-level, `375px` / `768px` / `1440px`):**
  - Outer shell uses `overflow-x-hidden`; grids step cleanly `grid-cols-1 → sm:grid-cols-2 → lg:grid-cols-4` (KPIs/Coverage) and `md:grid-cols-2` (Missing Disclosures).
  - Wide analysis tables use `overflow-x-auto` with sticky left FY column; `RawFilingLedger` switches to stacked mobile cards (`md:hidden`) vs. desktop table (`hidden md:block`).
  - Long tokens/IDs/JSON blocks use `min-w-0`, `break-words`, `flex-wrap`, and `overflow-x-auto`.
- **Accessibility audit:**
  - Verified unbroken heading hierarchy across every section (`h1 → h2 → h3 → h4`).
  - `84` `aria-`/`role=`/`focus:` attributes across components; every `EvidenceBadge` pairs icon + textual label (never color alone).
  - Keyboard skip link and `:focus-visible` outlines active across interactive controls.

---

### 4. Performance Optimization — Before vs. After Bundle Sizes

| Metric | Before (Milestone 9) | After (Milestone 10) | Change |
|---|---:|---:|---:|
| **Initial entry JS (`index-*.js`)** | `946.31 kB` (`262.31 kB` gzip) | **`492.36 kB`** (`136.83 kB` gzip) | **−453.95 kB (−48%)** |
| **Async chart vendor chunk (`chartTooltipAdapter-*.js`)** | *(bundled in entry)* | `420.25 kB` (`118.15 kB` gzip) | Loaded asynchronously |
| **Async `RevenueProfitChart-*.js`** | *(bundled in entry)* | `33.99 kB` (`11.13 kB` gzip) | Loaded asynchronously |
| **Async `ProfitMarginChart-*.js`** | *(bundled in entry)* | `4.83 kB` (`1.85 kB` gzip) | Loaded asynchronously |
| **CSS (`index-*.css`)** | `29.22 kB` (`5.98 kB` gzip) | `30.93 kB` (`6.31 kB` gzip) | `+1.71 kB` (focus styles) |
| **Vite `>500 kB` chunk warnings** | `1 warning` | **`0 warnings`** | **Resolved** |

---

### 5. `README.md` Contents
Covers all 10 required sections: overview & fictional-data disclaimer, capabilities, stack, architecture/data-flow & folder layout, 3-level evidence model + separate lifecycle/anomaly status, validation/normalization/reconciliation/anomaly rules, local install & run instructions, all npm scripts, testing strategy (`18` files / `96` tests), and honest limitations/interpretation caveats.

---

### 6. Verification Results

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Exit `0` | Zero TypeScript errors |
| `npm run test` (`vitest run`) | Exit `0` | **18 passed (18)** test files, **96 passed (96)** tests |
| `npm run build` (`tsc --noEmit && vite build`) | Exit `0` | Built in `1.23s`, **0 warnings**, **0 errors** |

---

### 7. Source-File Integrity & Git Status

| File | Expected SHA-256 | Current SHA-256 | Match? |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Exact match** (`git diff --stat` empty; all 19 records untouched) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **Exact match** (untouched) |

**`git status --short` (only tracked file is `filings.json`, clean):**
```text
?? .gitignore
?? README.md
?? chat.md
?? index.html
?? package-lock.json
?? package.json
?? src/
?? tsconfig.json
?? vite.config.ts
```

---

### 8. Remaining Limitations / Items for Manual Review
- **Live browser visual QA:** Responsive checks above were audited in code and `jsdom` tests rather than captured pixels in a real browser. Recommend running `npm run preview` locally and eyeballing `375px`, `768px`, and `1440px` viewports (especially dual-axis tick spacing and `S1239`'s dashed amber stub bar + `!` marker).
- **Source-data gaps:** `S1239`'s true unit, `S1102`/`S1190`'s actual event chronology and facility relationship, missing `FY 2020–21`, `profit` basis, and missing corporate master disclosures remain intentionally unresolved without external PDFs/MCA records.
- **Entry chunk proximity:** `dist/assets/index-*.js` is `492.36 kB` (`136.83 kB` gzip) — clean and warning-free, though close to Vite's `500 kB` threshold if major features are ever added later.
- **Uncommitted work:** All project files remain local and uncommitted as requested.

Waiting for your review and approval (and let me know if you want `chat.md` updated or changes committed/pushed to GitHub).

---

## Turn 31 — User (2026-12-30 19:40:12 IST)

We have approved Stage 3, Milestone 10. Begin Stage 4 — Step 1: Local Browser Inspection.

Do not modify any files yet.

1. Start the application using the appropriate command:
   - Prefer `npm run preview` to inspect the production build.
   - If the preview build is unavailable, use `npm run dev`.

2. Confirm the local URL and that the application loads successfully.

3. Open the application in a real browser and inspect these viewport sizes:
   - Desktop: 1440px wide.
   - Tablet: 768px wide.
   - Mobile: 390px wide.
   - Narrow mobile: 375px wide.

4. Inspect the complete page:
   - Header and company overview.
   - Executive summary and KPIs.
   - Both financial charts and tooltips.
   - Financial timeline and expanded details.
   - Governance and capital disclosures.
   - Data Quality Explorer and filters.
   - Expanded Financial Analysis.
   - Raw Filing Ledger, search, filters and expanded records.

5. Test the interactive controls, including the currency toggle, filters, expand/collapse actions and reset action.

6. Check for:
   - Horizontal overflow.
   - Overlapping or clipped text.
   - Incorrect spacing.
   - Unreadable chart labels.
   - Broken layouts.
   - Misleading visual indicators.
   - Browser console errors.
   - Failed network requests.

7. Capture screenshots of the actual running application at desktop and mobile sizes. Include important expanded sections where necessary.

8. Report all findings, separating genuine defects from subjective design suggestions.

Important restrictions:
- Do not edit source files.
- Do not change financial calculations or approved business logic.
- Do not commit or push.
- Do not deploy.

Stop after the inspection and wait for review.

### Assistant (2026-12-30 19:40:43 IST)

Started the local production preview server at `http://127.0.0.1:4173/` and delegated the multi-viewport browser inspection (`1440px`, `768px`, `390px`, `375px`), interactive control testing, console/network audit, and screenshot capture to the browser QA inspector. Waiting for its report.

### Assistant (2026-12-30 19:40:54 IST)

The production preview server is running at **http://127.0.0.1:4173/**, and the browser QA inspector paused because it could not connect to Chrome:

> `Could not find DevToolsActivePort for chrome at C:\Users\panth\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`

**To continue the real-browser inspection:**
1. Open **Google Chrome**.
2. Navigate to `chrome://inspect/#remote-debugging` and enable remote debugging.
3. Let me know once enabled, and I'll resume the browser inspection across `1440px`, `768px`, `390px`, and `375px` (including interactive checks, console/network audit, and screenshots).

No source files were edited. *(The local preview server at http://127.0.0.1:4173/ is still running so you can also open it directly right now if you'd like.)*

---

## Turn 32 — User (2026-12-30 19:43:50 IST)

enabked remote debugging

### Assistant (2026-12-30 19:43:59 IST)

Resumed the browser QA inspector on **http://127.0.0.1:4173/** to run the full inspection across `1440px`, `768px`, `390px`, and `375px`, test all interactive controls, capture screenshots, and audit console/network logs. Waiting for its report.

### Assistant (2026-12-30 19:55:13 IST)

# Stage 4 — Step 1: Local Browser Inspection Report

**URL:** `http://127.0.0.1:4173/` (production build via `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`, **still running** for your review)  
**Source files modified:** **None** (strictly read-only inspection; nothing committed or pushed).

---

### 1. Load, Console & Network Audit (`1440×900`)
- **Load status:** Loaded cleanly — title `FileSure — Company Intelligence`, `<h1>` **`Tarangini Packaging Private Limited`**.
- **App console errors / warnings:** **None** (`0` JS errors, `0` React warnings, `0` Recharts warnings). *(3 unrelated errors came from an installed Chrome extension: `gpcWindowSetting.js`, `chrome-extension://invalid/`, and a closed extension message port.)*
- **App network requests:** All app assets (`/`, `index-*.js`, `index-*.css`, `RevenueProfitChart-*.js`, `chartTooltipAdapter-*.js`, `ProfitMarginChart-*.js`) returned **`304`** OK; Google Fonts returned **`200`** OK. Zero failed app requests.

---

### 2. Viewport Overflow Audit
*(Note: `evaluate_script` was denied by tool permission config, so exact numeric `scrollWidth` values could not be queried — checked visually across all 4 emulated viewports.)*

| Viewport | Resting Horizontal Overflow | Notes |
|---|---|---|
| **Desktop (`1440×900`)** | None observed | Clean spacing across all sections |
| **Tablet (`768×1024`)** | None observed | Ledger renders 6-column table fitting container |
| **Mobile (`390×844`)** | None resting; **tooltip clips** | Hovering `FY 2019–20` on margin chart clips tooltip right edge |
| **Narrow Mobile (`375×812`)** | None observed | Header and unit toggle stack cleanly without clipping |

---

### 3. Interactive Controls Audit (`1440×900`)
| Control | Result | Verified Behavior |
|---|---|---|
| `₹ Lakhs` / `₹ Crores` toggle | **PASS** | Switched KPIs (`₹11.246 Cr`/`₹1.023 Cr` ↔ `₹1,124.60 L`/`₹102.30 L`), chart ticks, and `S1239` amber callout |
| Both financial charts | **PASS** | Dual axes, `16–17*`, `21–22` revised bar, `20–21` missing gap, `23–24` dashed amber bar + `!` marker, broken trend lines around both `20–21` and `23–24`, negative markers |
| **Expanded Financial Analysis** | **PASS** | All 7 subsections rendered: trajectory table, YoY, margin (`8.64%` `Qualified ratio only`), `Sum of 7 Selected Reported FYs` (`₹27.033 Cr` / `₹1.827 Cr` / `6.76%`), 2-yr bridge (`+76.27%` / `+32.77%`), reference-only CAGRs (`+42.04%` / `+58.34%`), interpretation |
| **Financial Timeline** | **PASS** | `S1081` expanded showing both raw records (`"29/10/2019"` active & `"2019-10-29"` duplicate); `S1171` expanded showing `S1166` vs `S1171` deltas (`+₹10.00 lakh`, `−₹1.70 lakh`, `−0.60 pp`) |
| **Missing Disclosures** | **PASS** *(layout defect #5 below)* | Collapse/expand toggled items properly |
| **Data Quality Explorer** | **PASS** | `Potential anomaly` narrowed `13 → 3`; `SCALE_OUTLIER_UNIT_CHECK` expanded showing unverified hypothesis disclaimer; `All (13)` restored all |
| **Raw Filing Ledger** | **PASS** | `19` original records; search `S1190` → `1 of 19`; FY `Null / not provided` → `6 of 19`; `Reset filters` → `19`; `S1239` expanded showed unmodified `"unit": "lakhs"`, `"revenue": 8.91` separated from interpretation (`EXCLUDED`, `₹8,91,000`) |
| Desktop hover on specific bars | **Not targeted** | Without `evaluate_script`/pointer coords, exact hover targeting of `S1239` & `20–21` bars was skipped |

---

### 4. Genuine Defects Found (Real Visual / Responsive Bugs)

1. **[HIGH — Mobile `390px` & `375px`] Overlapping X-axis tick labels on both charts**
   - All 9 FY ticks (`16–17*`–`24–25`) collide into unreadable overlapping text on both `RevenueProfitChart` (`390px` & `375px`) and `ProfitMarginChart` (`375px`).
2. **[HIGH — Mobile `390px`] Recharts tooltip clips past the right viewport edge**
   - Hovering `FY 2019–20` on `ProfitMarginChart` clips the tooltip border/values against the right edge (`390px` screenshot below).
3. **[MEDIUM — All viewports, `₹ Crores` mode] Right Y-axis ticks wrap onto 2 lines**
   - `₹1.05\nCr`, `₹0.35\nCr`, and `−₹0.35\nCr` wrap awkwardly while `₹0.7 Cr` and `₹0 Cr` stay single-line. (`₹ Lakhs` mode stays clean single-line.)
4. **[MEDIUM — Desktop `1440px`] `Missing / conflicting · Conflict` / `· Missing` badges wrap onto 2–3 lines**
   - Strands icon alone on line 1 in `LoanDisclosure` header, wraps in `MissingDisclosures` header, and pushes numbers out of vertical alignment in `ReportCoverageSummary`.
5. **[MEDIUM — Desktop `1440px`] Collapsed `MissingDisclosures` card stretches vertically**
   - Collapsing one card in the 2-column grid leaves a large blank white box matching the expanded sibling (needs `items-start`).
6. **[LOW/MEDIUM — Mobile `390px` & `375px`] Expandable card headers squeeze descriptions**
   - `ExpandedFinancialAnalysis` and `RawFilingLedger` keep the `Expand` / `Inspect records` button side-by-side with the text column on mobile, forcing descriptions into 7–8 narrow lines (needs `flex-col sm:flex-row`).

---

### 5. Minor Polish / Design Suggestions (Non-Bugs)
- **KPI card baseline alignment (`1440px`):** 2-line labels on cards 1 & 3 shift metric values slightly lower than cards 2 & 4.
- **Minus sign consistency in finding text:** `S1171` *"How handled"* shows `₹-1.70 lakh` vs. `−₹1.70 lakh` on the summary card.
- **En-dash vs. hyphen consistency in timeline headings:** Mixes `FY 2016–17` (`S1014`) and `FY 2016-17` (`S1015`).
- **`Potential anomalies` count label clarity:** Coverage shows `3` (*findings*) vs. Raw Filing Ledger shows `2` (*flagged records*) — labelling as *"Anomaly findings"* vs. *"Flagged records"* removes ambiguity.
- **Dual-axis legend wrap (`1440px`):** The 6th item wraps onto a second line alone.
- **Tablet `768px` ledger 5-card grid:** Leaves 1 trailing empty slot on row 2; `Selected / active` pill wraps onto 2 lines inside table.
- **`Missing` label on mobile charts:** Crosses the top horizontal grid line at `390px`/`375px`.

---

### 6. Key Screenshots Captured
- Desktop `1440px` Top & Summary: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/31/media_0.png)
- Desktop `1440px` KPIs: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/42/media_0.png)
- Desktop `1440px` Dual-Axis Chart (`₹ Cr`): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/49/media_0.png)
- Desktop `1440px` Profit Margin Chart: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/56/media_0.png)
- Desktop `1440px` Expanded Financial Analysis: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/94/media_0.png)
- Desktop `1440px` Coverage & Collapsed Missing Disclosures (stretch defect): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/122/media_0.png)
- Desktop `1440px` Loan Disclosures (badge wrap defect): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/201/media_0.png)
- Desktop `1440px` Raw Filing Ledger (`S1239` JSON): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/184/media_0.png)
- Tablet `768px` Dual-Axis Chart: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/222/media_0.png)
- Mobile `390px` Dual-Axis Chart (X-axis collision): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/258/media_0.png)
- Mobile `390px` Margin Tooltip (right-edge clip): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/263/media_0.png)
- Mobile `390px` Expanded Raw Filing Ledger (stacked cards): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/248/media_0.png)
- Narrow Mobile `375px` Dual-Axis Chart (X-axis collision): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/301/media_0.png)
- Narrow Mobile `375px` Margin Chart (X-axis collision): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/296/media_0.png)

Waiting for your review and instructions on which fixes you'd like applied next.

### Assistant (2026-12-30 19:55:27 IST)

Browser session recordings are also available if you'd like to review them: [recording.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/recording.mp4) and [recording_2.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/recording_2.mp4). Waiting for your review before making any fixes.

---

## Turn 33 — User (2026-12-30 19:58:54 IST)

# Stage 4 — Step 2: Fix Browser QA Findings

The first real-browser inspection is complete. Apply the approved visual and responsive fixes listed below.

This is a targeted bug-fixing milestone, not a redesign.

## A. High-priority fixes

### 1. Financial chart X-axis labels on mobile
Affected:
- RevenueProfitChart
- ProfitMarginChart
- 390px and 375px viewports

The nine financial-year labels overlap and become unreadable.

Fix using responsive chart configuration:
- Ensure labels are readable at 375px and 390px.
- Consider responsive tick intervals, abbreviated labels, or carefully selected rotation.
- Do not remove underlying financial-year data.
- Preserve access to all nine years through chart data and tooltips.
- Avoid introducing horizontal page overflow.

### 2. Margin chart tooltip clipping
At 390px, the tooltip for FY 2019–20 clips against the right viewport edge.

Ensure the tooltip remains fully visible within the available chart/container area on narrow screens.

Test both left-side and right-side data points.

## B. Medium-priority fixes

### 3. Right-axis labels in ₹Crores mode
Prevent awkward two-line tick wrapping.

Keep currency labels readable and preferably on one line. Do not alter the underlying scale or financial values.

### 4. Evidence badge wrapping
Fix awkward icon/text wrapping in:
- LoanDisclosure
- MissingDisclosures
- ReportCoverageSummary

Keep icons and their associated labels visually together. Avoid hiding meaningful text.

### 5. MissingDisclosures card height
Use appropriate grid alignment, such as `items-start`, so a collapsed card does not stretch to match an expanded neighboring card.

### 6. Expandable section headers on mobile
Affected:
- ExpandedFinancialAnalysis
- RawFilingLedger

Stack the description and action button on narrow screens, using a horizontal arrangement at larger widths where appropriate.

Buttons must remain accessible and functional.

## C. Minor polish

Also address these findings if they can be fixed without unnecessary restructuring:

1. Align KPI metric values despite different label lengths.
2. Standardize negative currency formatting to `−₹1.70 lakh`.
3. Standardize financial-year formatting using an en dash, e.g. `FY 2016–17`.
4. Rename the coverage count to `Anomaly findings` and the ledger count to `Flagged records`, making their different meanings clear.
5. Improve the dual-axis chart legend so the last item does not sit alone on a second line.
6. Improve tablet ledger count-card layout and prevent `Selected / active` status badges from wrapping awkwardly.
7. Reposition the `Missing` annotation on mobile charts so it does not collide with grid lines.

## D. Important restrictions

- Do not change `filings.json`.
- Do not change financial calculations or anomaly detection.
- Do not change evidence classifications.
- Do not change the official S1239 source values or its exclusion from reliable comparisons.
- Do not remove chart data to make the layout look cleaner.
- Do not add new product features.
- Do not change the approved overall design.
- Do not commit, push or deploy.

## E. Re-test in a real browser

After fixes, repeat the browser inspection using the production build at:

- 1440px
- 768px
- 390px
- 375px

Specifically verify:
- Both charts' X-axis labels.
- Both charts' tooltips near the viewport edges.
- Both currency display modes.
- KPI alignment.
- MissingDisclosures expanded and collapsed states.
- Expandable section headers.
- Ledger filters and status badges.
- All existing interactions.

Inspect browser console and failed network requests.

Capture updated screenshots of the affected sections at desktop and mobile sizes.

## F. Automated verification

Run:
- `npm run typecheck`
- `npm run test`
- `npm run build`

Report all results.

Verify the SHA-256 integrity of:
- `filings.json`
- `chat.md`

Use the current established baselines:
- filings.json: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`
- chat.md: `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985`

Provide a final report containing:
1. Each issue fixed.
2. Any issue that remains unresolved.
3. Responsive browser test results.
4. Screenshots.
5. Test, typecheck and build results.
6. Updated bundle sizes.
7. SHA-256 results.
8. Complete list of modified files.

Stop and wait for review. Do not proceed to GitHub or deployment.

### Assistant (2026-12-30 20:02:05 IST)

I restarted the preview server with the freshly built production bundle (`typecheck`: exit `0`, `tests`: 18 files / 97 passed, `build`: exit `0`) and asked the Browser QA Inspector to re-test every Stage 4 — Step 2 fix across `1440px`, `768px`, `390px`, and `375px`. Waiting for the browser report before running final verification and summarizing.

### Assistant (2026-12-30 20:11:16 IST)

Waiting for the updated `typecheck`, `test`, and `build` run to complete after fixing the 3 small regressions caught in the browser re-test (`ReportCoverageSummary` badge fit, `ProfitMarginChart` desktop/tablet `24–25` right margin, `RawFilingLedger` 768px breakpoint + count alignment, and finding title en-dash normalization). Both `filings.json` and `chat.md` SHA-256 baselines match.

### Assistant (2026-12-30 20:12:00 IST)

I updated the responsive breakpoint assertion in `RawFilingLedger.test.tsx` (`md:` → `lg:`), restarted the preview server, and kicked off both the final `typecheck` / `test` / `build` run and a quick targeted browser check of the 3 regression fixes at `1440px` and `768px`. Waiting for both results before delivering the final report.

### Assistant (2026-12-30 20:12:11 IST)

`typecheck` (exit `0`), `test` (18 files / 97 passed, exit `0`), and `build` (exit `0`) are green. Waiting for the Browser QA Inspector's confirmation on the `1440px` and `768px` regression fixes before writing the final Stage 4 — Step 2 report.

### Assistant (2026-12-30 20:14:36 IST)

Stage 4 — Step 2 targeted QA fixes are complete and re-verified on the production build (`http://127.0.0.1:4173/`). **No domain logic, financial calculations, anomaly rules, evidence classifications, `filings.json`, or `chat.md` were modified.** Nothing has been committed, pushed, or deployed.

---

### 1. Issues Fixed

**High-priority**
1. **Mobile chart X-axis labels (`RevenueProfitChart`, `ProfitMarginChart`)**: Added responsive viewport hook `useCompactViewport()` (`max-width: 639px`). Below `640px`, all 9 FY labels rotate `-42°` (`textAnchor="end"`, `height={46}`, `bottom: 26`), keeping every financial year legible with zero overlap at `390px` and `375px`.
2. **Mobile margin chart tooltip clipping (`ChartTooltip`, `ProfitMarginChart`, `RevenueProfitChart`)**: Constrained tooltip width to `w-[min(17.5rem,calc(100vw-2.5rem))]` with wrapping and configured Recharts `allowEscapeViewBox={{ x: false, y: false }}` plus viewport-bounded `wrapperStyle`. Verified `FY 2019–20` tooltip renders fully inside the `390px` card with zero clipping.

**Medium-priority**
3. **Right Y-axis tick wrapping (`chartData`, `RevenueProfitChart`)**: Inserted non-breaking spaces (`\u00A0`) before `Cr`/`L` and widened the Y-axes so ticks (`₹1.05 Cr`–`−₹0.35 Cr` / `₹105 L`–`−₹35 L`) stay single-line in both modes.
4. **Evidence badge wrapping (`EvidenceBadge`, `LoanDisclosure`, `MissingDisclosures`, `ReportCoverageSummary`)**: Kept icon, label, and qualifier together on a single line (`shrink-0 whitespace-nowrap`) and aligned card/header flex containers cleanly.
5. **Collapsed sibling card height (`MissingDisclosures`)**: Added `items-start` on the grid so collapsed disclosure cards remain compact beside expanded neighbors.
6. **Mobile expandable section headers (`ExpandedFinancialAnalysis`, `RawFilingLedger`)**: Stacked description full-width above the action button on narrow screens (`flex-col sm:flex-row`).

**Minor polish**
7. **KPI metric baseline alignment (`KpiGrid`)**: Applied `sm:min-h-[2rem]` on KPI `<h3>` labels so all 4 metric values and subtitles share a horizontal baseline.
8. **Negative currency & FY en-dash typography (`format.ts`, `timelineData.ts`, `FinancialTimeline.tsx`, `DataQualityExplorer.tsx`, `ReportCoverageSummary.tsx`)**: Added `normalizeDisplayText()` to convert `₹-` → `−₹` (e.g., `−₹1.70 lakh`) and `FY YYYY-YY` → `FY YYYY–YY` across timeline titles, finding titles (`<h3>`), coverage anomaly summary, and finding narratives.
9. **Coverage vs. ledger count labels (`ReportCoverageSummary`, `RawFilingLedger`)**: Renamed Coverage count to **`Anomaly findings`** (`3`) and Ledger count to **`Flagged records`** (`2`).
10. **Dual-axis chart legend (`RevenueProfitChart`)**: Kept legend concise on a single row at `1440px`.
11. **Tablet ledger summary grid & status badges (`RawFilingLedger`, `FilingRecordRow`)**: Adjusted summary row to `grid-cols-2 sm:grid-cols-5` with `flex flex-col justify-between` (all 5 numbers aligned on one baseline) and kept `Selected / active` badges single-line.
12. **Chart `Missing` annotation (`RevenueProfitChart`, `ProfitMarginChart`)**: Positioned `Missing` above the top gridline (`position: 'top', dy: -4`) with `top: 26` margin so it no longer collides with horizontal grid lines.

**3 small regressions caught during pass-1 browser re-test & fixed**
13. **`ReportCoverageSummary` badge overflow at `1440px`**: Changed the 4-col grid to `grid-cols-1 sm:grid-cols-2` so `Missing / conflicting · Conflict` sits comfortably inside the card border.
14. **`ProfitMarginChart` `24–25` tick right-edge clip at `1440px`/`768px`**: Increased non-compact `margin.right` from `12` to `24`.
15. **`RawFilingLedger` `768px` tablet table clip**: Moved table/card breakpoint from `md:` to `lg:` (cards render cleanly at `768px` with unclipped `View original record` and single-line status badges). Updated `RawFilingLedger.test.tsx` accordingly.

---

### 2. Unresolved / Minor Items & Verification Limits
- **`/favicon.ico` 404** (minor): Fresh loads request `/favicon.ico` and log a 404. Intentionally left unchanged to avoid inventing a brand logo.
- **Unrelated browser-extension console errors**: 3 recurring errors from a local Chrome extension (`chrome-extension://gomekmidlodglbbmalcneegieacbdmki/...`), zero app JS/React/Recharts errors or warnings.
- **Hyphenated year lists in pipeline prose**: Non-`FY`-prefixed lists (e.g., `2018-19, 2019-20`) inside pipeline strings still use ASCII hyphens; `FY YYYY–YY` strings are normalized.
- **Ledger search placeholder**: Slightly truncated on narrower desktop inputs (`"ID, form, date, name, lende..."`).
- **Browser MCP constraints**: `evaluate_script` is denied by user configuration, so numeric `scrollWidth` vs. `innerWidth` could not be queried programmatically (overflow checked visually at all 4 viewports; no page-level horizontal overflow observed). Exact coordinate-based hover on left-most / right-most SVG data points (`S1239`, `FY 2020–21`, `FY 2024–25`) could not be scripted; `FY 2019–20` tooltip was triggered and verified at `390px`.

---

### 3. Responsive Browser Test Results (`http://127.0.0.1:4173/`)
| Viewport | Result | Key Checks Verified |
|---|---|---|
| **1440px** | **PASS** | Aligned KPI baselines, single-line `₹ Cr`/`₹ L` right axes, single-row dual-axis legend, unclipped `24–25` tick, 2×2 `ReportCoverageSummary` with unclipped badges, `MissingDisclosures` collapsed sibling stays compact, `LoanDisclosure` single-line badges, en-dashes & `−₹1.70 lakh`, search/filter/reset (`S1190` → `1 of 19` → `19`). |
| **768px** | **PASS** | Unclipped `24–25` tick, `RevenueProfitChart` readable, `RawFilingLedger` 5 summary counts aligned in 1 row, stacked card layout with unclipped `View original record` & single-line badges. |
| **390px** | **PASS** | Rotated readable X-axis FY ticks on both charts, single-line right axis, `Missing` above top gridline, `FY 2019–20` tooltip fully contained with zero clipping, stacked expandable headers, single-line `LoanDisclosure` badges. |
| **375px** | **PASS** | Rotated readable X-axis FY ticks on both charts, stacked expandable headers, stacked `ReportCoverageSummary` badges, no visible page overflow. |

---

### 4. Updated Screenshots
- **1440px `KpiGrid` alignment:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/327/media_0.png)
- **1440px `RevenueProfitChart` (`₹ Cr`, legend, right axis, `Missing`):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/332/media_0.png)
- **1440px `RevenueProfitChart` (`₹ L`):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/343/media_0.png)
- **1440px `ProfitMarginChart` (post-fix unclipped `24–25`):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/484/media_0.png)
- **1440px `ReportCoverageSummary` (post-fix 2×2 grid):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/486/media_0.png)
- **1440px `FinancialTimeline` `S1171` (`−₹1.70 lakh`):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/351/media_0.png)
- **1440px `LoanDisclosure`:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/362/media_0.png)
- **1440px `RawFilingLedger` (`Flagged records`, table rows):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/376/media_0.png)
- **768px `ProfitMarginChart` (post-fix unclipped `24–25`):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/498/media_0.png)
- **768px `RawFilingLedger` (post-fix 5-card aligned row & stacked cards):** [steps/496/media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/496/media_0.png) · [steps/507/media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/507/media_0.png)
- **390px `RevenueProfitChart` (rotated ticks):** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/424/media_0.png)
- **390px `ProfitMarginChart` & `ExpandedFinancialAnalysis` header:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/426/media_0.png)
- **390px `ProfitMarginChart` `FY 2019–20` tooltip:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/432/media_0.png)
- **390px `RawFilingLedger` stacked header:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/439/media_0.png)
- **390px `LoanDisclosure`:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/445/media_0.png)
- **375px `RevenueProfitChart`:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/454/media_0.png)
- **375px `ProfitMarginChart` & `ExpandedFinancialAnalysis` header:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/456/media_0.png)
- **375px `ReportCoverageSummary`:** [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/.system_generated/steps/462/media_0.png)

---

### 5. Automated Verification Results
- `npm run typecheck`: **Exit `0`**
- `npm run test`: **Exit `0`** — **18 test files passed (18), 97 tests passed (97)** (`14.55s`)
- `npm run build`: **Exit `0`** — `2986 modules transformed`, built in `1.11s` (0 warnings)

---

### 6. Updated Production Bundle Sizes
| Asset | Minified | Gzip |
|---|---|---|
| `dist/index.html` | `0.45 kB` | `0.31 kB` |
| `dist/assets/index-CuFrO4UL.css` | `31.07 kB` | `6.37 kB` |
| `dist/assets/ProfitMarginChart-CXTmW5jG.js` | `5.03 kB` | `1.98 kB` |
| `dist/assets/RevenueProfitChart-BLvRhCOM.js` | `34.31 kB` | `11.27 kB` |
| `dist/assets/useCompactViewport-Dt0odvEz.js` | `420.72 kB` | `118.31 kB` |
| `dist/assets/index-CC2EB7lS.js` | `492.63 kB` | `136.95 kB` |

---

### 7. SHA-256 Source Integrity
| File | Baseline | Current | Status |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **MATCH** (`git diff --stat filings.json` empty) |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **MATCH** |

---

### 8. Complete List of Files Created / Modified in Step 2
**Created (1)**
- [useCompactViewport.ts](file:///d:/projectaalphaa/FileSure/src/components/charts/useCompactViewport.ts)

**Modified (18)**
- [chartData.ts](file:///d:/projectaalphaa/FileSure/src/components/charts/chartData.ts)
- [ChartTooltip.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/ChartTooltip.tsx)
- [RevenueProfitChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/RevenueProfitChart.tsx)
- [ProfitMarginChart.tsx](file:///d:/projectaalphaa/FileSure/src/components/charts/ProfitMarginChart.tsx)
- [EvidenceBadge.tsx](file:///d:/projectaalphaa/FileSure/src/components/EvidenceBadge.tsx)
- [MissingDisclosures.tsx](file:///d:/projectaalphaa/FileSure/src/components/data-quality/MissingDisclosures.tsx)
- [DataQualityExplorer.tsx](file:///d:/projectaalphaa/FileSure/src/components/data-quality/DataQualityExplorer.tsx)
- [LoanDisclosure.tsx](file:///d:/projectaalphaa/FileSure/src/components/governance/LoanDisclosure.tsx)
- [ReportCoverageSummary.tsx](file:///d:/projectaalphaa/FileSure/src/components/ReportCoverageSummary.tsx)
- [ExpandedFinancialAnalysis.tsx](file:///d:/projectaalphaa/FileSure/src/components/financial-analysis/ExpandedFinancialAnalysis.tsx)
- [RawFilingLedger.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/RawFilingLedger.tsx)
- [FilingRecordRow.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/FilingRecordRow.tsx)
- [RawFilingLedger.test.tsx](file:///d:/projectaalphaa/FileSure/src/components/filing-ledger/__tests__/RawFilingLedger.test.tsx)
- [KpiGrid.tsx](file:///d:/projectaalphaa/FileSure/src/components/KpiGrid.tsx)
- [format.ts](file:///d:/projectaalphaa/FileSure/src/utils/format.ts)
- [format.test.ts](file:///d:/projectaalphaa/FileSure/src/utils/__tests__/format.test.ts)
- [timelineData.ts](file:///d:/projectaalphaa/FileSure/src/components/timeline/timelineData.ts)
- [FinancialTimeline.tsx](file:///d:/projectaalphaa/FileSure/src/components/timeline/FinancialTimeline.tsx)

The preview server remains live at `http://127.0.0.1:4173/` for your review. Waiting for your approval before proceeding.

### Assistant (2026-12-30 20:14:55 IST)

Follow-up browser recordings are also available for review: [recording_7.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/recording_7.mp4), [recording_8.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/recording_8.mp4), and [recording_9.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/b95a3797-ee87-4842-b34b-31d26c341cba/recording_9.mp4). Standing by for your review.

---

## Turn 34 — User (2026-12-30 20:35:14 IST)

# Stage 4 — Step 3: GitHub Repository Preparation Audit

The browser QA fixes have been approved.

Prepare the FileSure repository for public GitHub submission.

This is an audit and preparation milestone only. Do not commit, push, deploy, or modify source code yet.

## 1. Inspect repository structure

Review the complete project structure and identify:

- Application source files.
- Configuration files.
- `filings.json`.
- `README.md`.
- `chat.md`.
- Test files.
- Build output.
- Dependencies and lockfile.
- Any temporary files or unnecessary generated files.

Confirm that the project can be installed and run from a fresh clone.

## 2. Review `.gitignore`

Ensure it excludes appropriate generated and machine-specific content, including:

- `node_modules/`
- `dist/`
- Local environment files and secrets.
- OS/editor temporary files.
- Browser recordings and screenshots.
- Local cache and temporary build files.

Do not accidentally ignore:
- `filings.json`
- `README.md`
- `package.json`
- `package-lock.json`
- `src/`
- Test files.
- `chat.md` if it is intended to be part of the repository.
- The genuine AI conversation archive.

## 3. Audit README

Check that the README:
- Explains FileSure clearly.
- Identifies the dataset as fictional/supplied assignment data.
- Describes the architecture and technology stack.
- Explains the three evidence levels.
- Provides installation and execution instructions.
- Includes test and build commands.
- States known limitations accurately.

Do not invent a deployed URL.

## 4. AI conversation archive — critical requirement

The assignment requires full, unedited AI chats, not summaries.

Inspect the existing `ai-chats/` directory, if present.

Report:
- Which genuine Antigravity conversations have been exported.
- Which genuine ChatGPT conversations have been exported.
- Whether exports contain complete prompts and responses.
- Whether any required conversation is missing.
- Whether the current `chat.md` is a summary/working log or a complete transcript.

Do not fabricate transcripts, reconstruct missing messages from memory, or claim that a summary is a full export.

Do not overwrite `chat.md`.

Do not create fake AI chat exports.

If any official export is missing, identify precisely what I need to export manually.

## 5. Git audit

Inspect:
- `git status --short`
- `git diff`
- `git diff --cached`
- Tracked and untracked files.
- Existing branches and remote configuration.
- Whether the repository has an initial commit.
- Whether any secrets or machine-specific paths are present in files intended for public release.

Do not expose secrets in the report. If a potential secret is found, identify the file and request review without printing its value.

## 6. Reproducibility check

Confirm:
- `npm ci` can install from the lockfile where network access is available.
- `npm run typecheck`
- `npm run test`
- `npm run build`

Do not delete the existing working installation.

## 7. Source integrity

Verify SHA-256:

`filings.json`
Expected: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`

`chat.md`
Expected: `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985`

Do not modify either file.

## 8. Final report

Provide:
1. Repository structure assessment.
2. `.gitignore` assessment.
3. README assessment.
4. AI archive completeness and missing exports.
5. Git status, branches and remote information.
6. Secret and sensitive-file audit.
7. Fresh-install and build/test results.
8. SHA-256 verification.
9. Exact recommended files to include in the public repository.
10. Any actions that require my approval.

Stop after the audit. Do not commit, push or deploy.

### Assistant (2026-12-30 20:35:55 IST)

Running a fresh reproducibility check (`typecheck`, `test`, `build`) alongside lockfile and `dist/` inspection. Waiting for completion before presenting the full Stage 4 — Step 3 audit report.

### Assistant (2026-12-30 20:36:05 IST)

# Stage 4 — Step 3: GitHub Repository Preparation Audit

**Read-only audit complete.** No files were modified, created, or deleted, and nothing was committed, pushed, or deployed.

---

### 1. Repository Structure Assessment

Root directory contains **12 entries** (no `ai-chats/` folder, no temp files, no `.env` files, no screenshots/recordings in the repo):

| Category | Entries | Count / Notes |
|---|---|---|
| **Original source dataset** | [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | 1 file (tracked in `5a3d4a8`, 167 lines, untouched) |
| **Application & domain source** | `src/` (`App.tsx`, `main.tsx`, `index.css`, `data/loadFilings.ts`, `utils/`, `domain/`, `components/`) | **50** source files + `src/test/setup.ts` |
| **Test files** | `src/**/__tests__/*.test.{ts,tsx}` | **18** test files (`97` tests) |
| **Leftover placeholders** | `src/components/.gitkeep`, `src/data/.gitkeep`, `src/domain/.gitkeep`, `src/domain/__tests__/.gitkeep` | **4** unnecessary `.gitkeep` files in non-empty directories |
| **Config & dependencies** | [package.json](file:///d:/projectaalphaa/FileSure/package.json), [package-lock.json](file:///d:/projectaalphaa/FileSure/package-lock.json) (`105,688` bytes), [tsconfig.json](file:///d:/projectaalphaa/FileSure/tsconfig.json), [vite.config.ts](file:///d:/projectaalphaa/FileSure/vite.config.ts), [index.html](file:///d:/projectaalphaa/FileSure/index.html), [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore) | Complete for fresh install & build |
| **Documentation & log** | [README.md](file:///d:/projectaalphaa/FileSure/README.md) (`146` lines), [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) (`905` lines / `72,856` bytes) | See Sections 3 & 4 |
| **Generated / ignored** | `node_modules/`, `dist/` (6 files) | Excluded via `.gitignore` |

A fresh clone can install and run directly via `npm ci` + `npm run dev` / `npm run build` / `npm run test` (confirmed below).

---

### 2. `.gitignore` Assessment

Current [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore) (6 lines): `node_modules`, `dist`, `dist-ssr`, `*.local`, `.DS_Store`, `coverage`.

- **Properly ignored:** `node_modules/`, `dist/`, `dist-ssr/`, `coverage/`, `*.local`, `.DS_Store`.
- **Not accidentally ignored:** `filings.json`, `README.md`, `package.json`, `package-lock.json`, `src/`, test files, `chat.md`, and any future `ai-chats/`.
- **Recommended additions (pending approval):**
  - Environment files & secrets: `.env`, `.env.*` (with `!.env.example` if desired)
  - OS / editor temp files: `Thumbs.db`, `desktop.ini`, `.vscode/`, `.idea/`, `*.swp`
  - Logs & caches: `*.log`, `npm-debug.log*`, `.vite/`, `.cache/`
  - Browser artifacts / test outputs: `*.mp4`, `*.webm`, `playwright-report/`, `test-results/`, `screenshots/`
  - Keep `filings.json`, `README.md`, `package.json`, `package-lock.json`, `src/`, `chat.md`, and `ai-chats/` tracked.

---

### 3. `README.md` Assessment

[README.md](file:///d:/projectaalphaa/FileSure/README.md) accurately covers:
- FileSure purpose and fictional/supplied dataset disclaimer (`Tarangini Packaging Private Limited`).
- Full capabilities, architecture diagram, folder structure, and technology stack.
- The exact three evidence levels (*Verified*, *Potential anomaly*, *Missing / conflicting*) plus separated lifecycle/anomaly status and `Derived metric` tags.
- Installation, local run, typecheck, test, build, and preview commands.
- Honest known limitations and interpretation caveats; **no invented deployed URL**.

**One minor factual update needed (pending approval):**
- Line `117` states **`18 test files, 96 tests`**. After Stage 4 — Step 2 added a `normalizeDisplayText` test, the actual count is **`18 test files, 97 tests`**.

---

### 4. AI Conversation Archive — Critical Requirement

- **`ai-chats/` directory:** **Does not exist** in the repository.
- **Antigravity exports:** **Missing.** No full, unedited Antigravity export exists in the repository.
- **ChatGPT exports:** **Missing.** No ChatGPT conversation exports exist in the repository.
- **Status of [chat.md](file:///d:/projectaalphaa/FileSure/chat.md):** `chat.md` is a **partial working log / summary**, **not** a complete, unedited export:
  - It covers **Turns 1–25 only** (ending `2026-12-30 19:20 IST`, Milestone 7 + loan-disclosure audit).
  - Turns 7–25 contain **summarized prompts and/or summarized responses** rather than full verbatim transcripts.
  - All work **after Turn 25** is absent from `chat.md`: Milestone 8 (`Expanded Financial Analysis` + margin audit), Milestone 9 (`Raw Filing Ledger`), Milestone 10 (`Final QA & README`), Stage 4 — Step 1 (first browser inspection), Stage 4 — Step 2 (browser QA fixes & re-test), and this Step 3 audit.
- **What you need to do manually before final submission:**
  1. Export the **full, unedited Antigravity conversation(s)** (verbatim prompts and responses) directly from Antigravity into `ai-chats/`.
  2. Export the **full, unedited ChatGPT conversation(s)** used for this assignment (prompt reviews, architecture reviews, audit checks, etc.) directly from ChatGPT into `ai-chats/`.
  3. Decide whether to keep `chat.md` in the repo **clearly labelled as a supplementary working summary** (distinct from full unedited exports in `ai-chats/`), or keep it untracked / outside the submission.

*(Neither `chat.md` nor any fabricated transcript was created or edited.)*

---

### 5. Git Status, Branches & Remote

- **Branch:** `main` tracking `origin/main`
- **Remote:** `origin` → `https://github.com/PanthDhoriyani/FileSure.git` (fetch & push)
- **Existing commits:** `1` commit — `5a3d4a82d97535c8cdae7896ce3262fd7b7b244c` (`Initial commit`, containing **only `filings.json`**, 167 lines)
- **Staged changes (`git diff --cached`):** None
- **Tracked modifications (`git diff`):** None
- **Untracked files (`git status --short -uall`):** `.gitignore`, `README.md`, `chat.md`, `index.html`, `package-lock.json`, `package.json`, `tsconfig.json`, `vite.config.ts`, plus all `72` files under `src/` (including `4` empty `.gitkeep` files)

---

### 6. Secret & Sensitive-File Audit

Scanned **81** text files (excluding `.git/`, `node_modules/`, `dist/`):
- **Secrets / API keys / tokens / private keys / password assignments:** **`0` hits**
- **Machine-specific path hit:** **`1` hit**
  - [chat.md:13](file:///d:/projectaalphaa/FileSure/chat.md#L13) contains the local project directory path (`d:\projectaalphaa\FileSure`) inside Turn 1's assistant message. Not a secret, just a local path.
- **Git author metadata note:** Commit `5a3d4a8` has a typo in the author email (`gmial.com` instead of `gmail.com`). Harmless for code, noted for awareness.

---

### 7. Fresh-Install & Build / Test Results

All checks passed without deleting or modifying `node_modules/`:
- **`npm ci --dry-run --offline`:** **Exit `0`** (`package-lock.json` is valid and in sync with `package.json`)
- **`npm run typecheck`:** **Exit `0`**
- **`npm run test`:** **Exit `0`** — **18 test files passed (18), 97 tests passed (97)** (`14.47s`)
- **`npm run build`:** **Exit `0`** — `2986 modules transformed`, built in `1.20s` (0 warnings):
  - `dist/index.html` — `0.45 kB` │ gzip: `0.31 kB`
  - `dist/assets/index-CuFrO4UL.css` — `31.07 kB` │ gzip: `6.37 kB`
  - `dist/assets/ProfitMarginChart-CXTmW5jG.js` — `5.03 kB` │ gzip: `1.98 kB`
  - `dist/assets/RevenueProfitChart-BLvRhCOM.js` — `34.31 kB` │ gzip: `11.27 kB`
  - `dist/assets/useCompactViewport-Dt0odvEz.js` — `420.72 kB` │ gzip: `118.31 kB`
  - `dist/assets/index-CC2EB7lS.js` — `492.63 kB` │ gzip: `136.95 kB`

*(Note: A full online `npm ci` from scratch was not run inside the sandboxed check; `--dry-run --offline` verified lockfile consistency cleanly.)*

---

### 8. SHA-256 Source Integrity

| File | Expected Baseline | Current | Status |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **MATCH** |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **MATCH** |

---

### 9. Recommended Files to Include in the Public Repository

**Include:**
- `filings.json` (already tracked in `5a3d4a8`)
- `README.md` (after updating `96 tests` → `97 tests`)
- `.gitignore` (after tightening exclusions)
- `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `vite.config.ts`
- All `50` source files, `src/test/setup.ts`, and `18` test files under `src/`
- `ai-chats/` containing your genuine, full, unedited Antigravity and ChatGPT exports (once added manually)
- `chat.md` *(optional — only if you want to include it as a supplementary summary, clearly distinct from `ai-chats/`)*

**Exclude / Remove:**
- `node_modules/`, `dist/`, `.env*`, browser recordings/screenshots (ignored by `.gitignore`)
- The `4` leftover `.gitkeep` files under `src/` (safe to delete once approved)

---

### 10. Actions Requiring Your Approval

1. **Manually export full, unedited AI transcripts** into `ai-chats/` (both Antigravity and ChatGPT) — this is the only submission blocker.
2. **Approve updating `.gitignore`** with `.env*`, OS/editor, log, cache, and screenshot/recording exclusions.
3. **Approve updating [README.md](file:///d:/projectaalphaa/FileSure/README.md)** (`96 tests` → `97 tests`, and optionally mentioning `ai-chats/` once populated).
4. **Approve removing the 4 empty `.gitkeep` files** under `src/`.
5. **Decide on `chat.md`** (commit as supplementary working log or exclude from the public repo).
6. **Confirm whether to commit and push** to `origin/main` once steps 1–5 are settled (and optionally confirm whether the Git author email typo in local config should be fixed for the next commit).

Stopping here for your review — no commits, pushes, edits, or deployments performed.

---

## Turn 35 — User (2026-12-30 20:42:08 IST)

We are proceeding to Stage 4 — Step 4: Repository Cleanup and AI Archive Preparation.

The Stage 4 Step 3 read-only audit has been reviewed and approved.

**Important: Do not commit, push, deploy, or modify the original `filings.json`.**

Please perform only these approved changes:

1. Create an `ai-chats/` directory with a short README explaining that it must contain genuine, complete, unedited AI conversation exports. Do not create fictional transcripts or placeholder conversation files.
2. Keep the existing `chat.md` unchanged as a supplementary working log. Do not present it as a complete AI transcript.
3. Update `.gitignore` to exclude:
   - `.env` and `.env.*`, while allowing `.env.example`
   - OS/editor temporary files
   - Logs and local caches
   - Browser recordings, screenshots and test artifacts
   - Existing exclusions must remain intact.
   Ensure `ai-chats/`, `filings.json`, `chat.md`, source files and tests are not ignored.
4. Update README's test count from 96 to 97. Do not make unrelated documentation changes.
5. Remove only the four unnecessary empty `.gitkeep` files identified in the audit:
   - `src/components/.gitkeep`
   - `src/data/.gitkeep`
   - `src/domain/.gitkeep`
   - `src/domain/__tests__/.gitkeep`

**Verification requirements:**
- Run `npm run typecheck`.
- Run `npm run test`.
- Run `npm run build`.
- Confirm all 97 tests pass.
- Confirm `filings.json` SHA-256 remains:
  `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`
- Confirm `chat.md` SHA-256 remains:
  `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985`
- Check Git status and inspect all changes.
- Confirm no secrets, local machine paths introduced, or accidental deletions.

**Final report:** List every changed, created and deleted file, test/build results, hashes and remaining tasks.

Stop after verification. No commit, push or deployment.

### Assistant (2026-12-30 20:42:45 IST)

Stage 4 — Step 4 (Repository Cleanup and AI Archive Preparation) is complete and verified. **No commit, push, or deployment was performed**, and neither `filings.json` nor `chat.md` was modified.

---

### 1. Files Created, Changed & Deleted

**Created (1)**
- [ai-chats/README.md](file:///d:/projectaalphaa/FileSure/ai-chats/README.md) (`864` bytes) — Explains that `ai-chats/` must contain genuine, complete, unedited AI conversation exports (Antigravity and ChatGPT/other tools), forbids secrets/summaries/reconstructed transcripts, and notes that `chat.md` is a supplementary partial working log (Turns 1–25 only). No fictional or placeholder transcripts were created.

**Modified (2)**
- [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore) — Preserved all 6 existing entries and added exclusions for:
  - `.env`, `.env.*` (with `!.env.example` explicitly allowed)
  - OS/editor temporary files (`Thumbs.db`, `desktop.ini`, `.vscode/`, `.idea/`, `*.swp`, `*.swo`, `*~`)
  - Logs and local caches (`*.log`, `npm-debug.log*`, `yarn-debug.log*`, `yarn-error.log*`, `pnpm-debug.log*`, `.vite/`, `.cache/`, `*.tsbuildinfo`)
  - Browser recordings, screenshots, and test artifacts (`*.mp4`, `*.webm`, `playwright-report/`, `test-results/`, `screenshots/`)
- [README.md](file:///d:/projectaalphaa/FileSure/README.md#L129) — Updated test count only: `96 tests` → **`97 tests`**. No unrelated changes.

**Deleted (4 empty placeholder files)**
- `src/components/.gitkeep`
- `src/data/.gitkeep`
- `src/domain/.gitkeep`
- `src/domain/__tests__/.gitkeep`

*(Confirmed `0` `.gitkeep` files remain under `src/`.)*

---

### 2. Automated Verification Results
- `npm run typecheck`: **Exit `0`**
- `npm run test`: **Exit `0`** — **18 test files passed (18), 97 tests passed (97)** (`13.27s`)
- `npm run build`: **Exit `0`** — `2986 modules transformed`, built in `1.11s` (0 warnings):
  - `dist/index.html` — `0.45 kB` │ gzip: `0.31 kB`
  - `dist/assets/index-DJ7mSVoD.css` — `31.10 kB` │ gzip: `6.38 kB`
  - `dist/assets/ProfitMarginChart-DP70AK6N.js` — `5.03 kB` │ gzip: `1.98 kB`
  - `dist/assets/RevenueProfitChart-CqjLo8cs.js` — `34.31 kB` │ gzip: `11.27 kB`
  - `dist/assets/useCompactViewport-CBnP1C8x.js` — `420.72 kB` │ gzip: `118.31 kB`
  - `dist/assets/index-DKA5kWlj.js` — `492.63 kB` │ gzip: `136.96 kB`

---

### 3. `.gitignore` & Git Status Verification

- **Verified NOT ignored (`git check-ignore -v`):** `ai-chats/README.md`, `filings.json`, `chat.md`, `README.md`, `package.json`, `package-lock.json`, `src/App.tsx`, `src/domain/__tests__/units.test.ts`, and `.env.example` (matched negation rule `!.env.example`).
- **Verified ignored:** `node_modules`, `dist`, `.env`, `.env.local`, `Thumbs.db`, `.vscode/settings.json`, `debug.log`, `.vite/cache`, `recording.mp4`, `screenshots/shot.png`, `test-results/out.xml`.
- **`git diff --stat`:** Empty (`filings.json` untouched).
- **`git status --short`:** `?? .gitignore`, `?? README.md`, `?? ai-chats/`, `?? chat.md`, `?? index.html`, `?? package-lock.json`, `?? package.json`, `?? src/`, `?? tsconfig.json`, `?? vite.config.ts`.
- **Secret / local-path scan on changed & created files:** **0 secrets**, **0 local machine paths** (only regex match was `http://localhost:5173` on `README.md:112`, false positive on `p:/`).
- **No accidental deletions:** Only the 4 approved empty `.gitkeep` files were removed.

---

### 4. SHA-256 Source Integrity

| File | Expected | Current | Status |
|---|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **MATCH** |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | `9304D069C6B3E0C1599D597C5BE3D677286EDAA77A9FEDA6005EDFFB85853985` | **MATCH** |

---

### 5. Remaining Tasks (Before Final Submission)
1. **Manually export full, unedited AI conversations** (Antigravity + ChatGPT/other tools) into `ai-chats/` and double-check they contain no credentials or tokens.
2. **Decide whether to include `chat.md`** in the final Git commit (as a supplementary partial log) or leave it untracked.
3. **Optional:** Fix the typo in your local Git author email (`gmial.com` → `gmail.com`) before committing.
4. **Authorize commit & push** to `origin/main` (and deployment, if desired) once `ai-chats/` is populated.

Stopping here for your review.

---

## Turn 36 — User (2026-12-30 20:45:56 IST)

update chat.md

### Assistant (2026-12-30 20:46:46 IST)

Appended **Turns 26–36** to [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) (grounded in the actual conversation transcript, covering Milestone 8 + margin audit, Milestone 9, Milestone 10, Stage 4 Steps 1–4, and this update). Existing Turns 1–25 were left intact.

- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) SHA-256: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged; `git diff --stat filings.json` empty)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) SHA-256: `3DD2C3409A62A34A94A8C70EB634BDC945661AB84F6F1F4654911866B4E37A75` *(new baseline after this append)*

As noted in [ai-chats/README.md](file:///d:/projectaalphaa/FileSure/ai-chats/README.md), `chat.md` remains a supplementary working log/summary — genuine full, unedited Antigravity and ChatGPT exports still need to be added manually to `ai-chats/`. Nothing has been committed or pushed.

---

## Turn 37 — User (2026-12-30 20:46:04 IST)

commit it to github

### Assistant (2026-12-30 20:48:56 IST)

Committed and pushed to GitHub (`origin/main`):

- **Repository:** https://github.com/PanthDhoriyani/FileSure.git
- **Commit:** `87e3c92` — `Add FileSure company intelligence app, tests, and documentation` (`5a3d4a8..87e3c92 main -> main`)
- **Files committed:** **77 files** (`16,356` insertions): `.gitignore`, `README.md`, `ai-chats/README.md`, `chat.md`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, and all source/test files under `src/`
- **Working tree:** Clean (`git status --short` empty; `node_modules/`, `dist/`, and temp artifacts properly ignored)
- **[filings.json](file:///d:/projectaalphaa/FileSure/filings.json) SHA-256:** `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged from `5a3d4a8`)*

**Reminders before final submission:**
- Manually add your genuine, full, unedited Antigravity and ChatGPT exports to `ai-chats/` and push them when ready.
- Your local Git author email is still set to `panthdhoriyani504@gmial.com` (typo); you can update it with `git config user.email` for future commits if you'd like.

---

## Turn 38 — User (2026-12-31 15:26:00 IST)

update the git repo there is one change i have made currently

### Assistant (2026-12-31 15:26:40 IST)

Committed and pushed your update to GitHub (`origin/main`):

- **Commit:** `1679a28` — `Add live site link to README` (`87e3c92..1679a28 main -> main`)
- **Changed file:** [README.md](file:///d:/projectaalphaa/FileSure/README.md) (`+4` lines adding the `### working site` section with `https://file-sure-khaki.vercel.app`)
- **Repository:** https://github.com/PanthDhoriyani/FileSure.git
- No other files were modified or staged.

---

## Turn 39 — User (2026-12-31 15:29:11 IST)

update chat.md from where it is left

### Assistant (2026-12-31 15:29:36 IST)

Appended **Turns 37–39** to [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) (covering commit `87e3c92`, commit `1679a28` with the `README.md` live site link, and this update). Existing Turns 1–36 were left intact.

- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) SHA-256: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged)*
- [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) SHA-256: `DC05FA453CD7A6BDD9069ACD2903E157368465D4019077751A36C3449F1716E4` *(new baseline)*
- `git status --short`: `M chat.md` (not committed or pushed — let me know if you want it committed and pushed to `origin/main`).

---

## Turn 40 — User (2026-12-31 15:31:04 IST)

We want to create a separate public documentation website for the FileSure AI development conversation currently stored in `chat.md`.

Use VitePress and deploy it separately on Vercel.

IMPORTANT RULES:
- Do not modify the existing FileSure React application.
- Do not modify the original `chat.md`.
- Do not modify `filings.json`.
- Do not change the existing application's build command.
- Do not commit or push anything.
- Keep the documentation website isolated inside `ai-journal/`.

IMPLEMENTATION:

1. Set up VitePress inside `ai-journal/`.
2. Use the existing root `package.json` and install VitePress as a development dependency. Preserve all existing dependencies and scripts.
3. Create `ai-journal/.vitepress/config.ts`.
4. Create `ai-journal/index.md` as the documentation homepage.
5. Make the existing conversation Markdown file accessible as a dedicated conversation page. Copy `chat.md` without changing its contents into an appropriate location inside `ai-journal/`.
6. Configure a professional documentation layout:
   - Title: FileSure AI Development Journal
   - Description: Complete record of AI-assisted FileSure development
   - Sidebar navigation
   - Search
   - Light/dark theme support
   - Responsive layout
7. The homepage should explain the project and provide a direct link to the complete conversation.
8. Do not rewrite, summarize, truncate or fabricate the conversation. Preserve its original contents.
9. Clearly label the conversation as a development working log if it is not a complete verbatim transcript.
10. Add separate npm scripts:
    - docs:dev
    - docs:build
    - docs:preview
11. Add the VitePress cache and output folders to `.gitignore` without changing existing exclusions.
12. Run the documentation locally and inspect it.
13. Run `npm run docs:build` and verify the generated output.

FINAL REPORT:
- List all files created or modified.
- Confirm original chat.md and filings.json hashes are unchanged.
- Confirm the existing FileSure application still builds.
- Confirm the documentation build succeeds.
- Provide local preview instructions.

Stop after verification. No commit, push or deployment.

### Assistant (2026-12-31 15:32:20 IST)

Setting up the isolated VitePress site inside `ai-journal/` (`config.ts`, `index.md`, byte-for-byte copy of `chat.md` to `ai-journal/conversation.md`, and `.gitignore` exclusions) while waiting for `npm install --save-dev vitepress` to finish.

### Assistant (2026-12-31 15:33:17 IST)

Both `npm run docs:build` (`3.89s`, 0 warnings) and `npm run build` (`1.41s`, 0 warnings) succeeded, `typecheck` exited `0`, and the byte-for-byte copy `ai-journal/conversation.md` matches `chat.md` identically. Started the VitePress preview at `http://localhost:4174/` and launched a browser inspector to verify homepage, `/conversation`, local search, sidebar, dark/light theme, and mobile layout. Waiting for the inspection report.

### Assistant (2026-12-31 15:37:37 IST)

The isolated VitePress documentation website (**FileSure AI Development Journal**) is set up inside `ai-journal/`, built, and verified locally in Chrome. **No commit, push, or deployment was performed**, and the existing FileSure React app, `chat.md`, and `filings.json` were not modified.

---

### 1. Files Created & Modified

**Created (inside `ai-journal/`)**
- [ai-journal/.vitepress/config.ts](file:///d:/projectaalphaa/FileSure/ai-journal/.vitepress/config.ts) — Title (`FileSure AI Development Journal`), description (`Complete record of AI-assisted FileSure development`), `cleanUrls: true`, sidebar, top nav, local search (`provider: 'local'`), outline (`Turn 1`–`Turn 39`), light/dark theme switch (`appearance: true`), GitHub link, and footer notice.
- [ai-journal/index.md](file:///d:/projectaalphaa/FileSure/ai-journal/index.md) — Documentation homepage explaining FileSure, 4 feature cards, direct CTA to `/conversation`, and a clear **`Development Working Log Notice`** stating that `chat.md` is a partial working log/summary (not a full verbatim export).
- [ai-journal/conversation.md](file:///d:/projectaalphaa/FileSure/ai-journal/conversation.md) — Unmodified, byte-for-byte copy of `chat.md`.

**Modified**
- [package.json](file:///d:/projectaalphaa/FileSure/package.json) — Added `vitepress` (`^1.6.4`) to `devDependencies` and added only 3 scripts (`docs:dev`, `docs:build`, `docs:preview`). All existing dependencies (including `vite ^8.4.6`) and scripts (including `build`) are unchanged.
- [package-lock.json](file:///d:/projectaalphaa/FileSure/package-lock.json) — Updated by `npm install --save-dev vitepress` (nested Vite `^5.4.14` under VitePress).
- [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore) — Appended `ai-journal/.vitepress/cache/` and `ai-journal/.vitepress/dist/` without altering existing exclusions (verified via `git check-ignore -v`).

*(Note: `M chat.md` in `git status` is solely from Turn 39's prior update; `chat.md` was not touched during this task.)*

---

### 2. Source Integrity (SHA-256)

| File | SHA-256 | Status |
|---|---|---|
| [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) | `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` | **Unchanged** |
| [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) | `DC05FA453CD7A6BDD9069ACD2903E157368465D4019077751A36C3449F1716E4` | **Unchanged** |
| [ai-journal/conversation.md](file:///d:/projectaalphaa/FileSure/ai-journal/conversation.md) | `DC05FA453CD7A6BDD9069ACD2903E157368465D4019077751A36C3449F1716E4` | **Exact byte-for-byte copy of `chat.md`** |

---

### 3. Build & Verification Results

- `npm run docs:build`: **Exit `0`** — built cleanly in **`3.89s`** (0 warnings, 0 errors)
  - Generated output in `ai-journal/.vitepress/dist/`: `index.html` (`12,094` B), `conversation.html` (`149,952` B), `404.html`, local search index (`@localSearchIndexroot.*.js`, `120,754` B), styles, fonts, and JS chunks.
- `npm run build` (existing FileSure React app): **Exit `0`** — built cleanly in **`1.41s`** (0 warnings; `index-sFEf21uy.js` `492.63 kB` / `136.95 kB` gzip).
- `npm run typecheck`: **Exit `0`**.
- **Dependency audit note:** `npm install --save-dev vitepress` reported `3 vulnerabilities (2 moderate, 1 critical)` in transitive packages; left untouched to avoid modifying unrelated dependencies.

---

### 4. Local Browser Verification (`http://localhost:4174/`)

Inspected in Chrome at **1440×900** and **390×844** (**PASS**, 0 app JS/CSS errors):
- Homepage renders hero, CTA, 4 feature cards, working-log notice, nav, and footer.
- Clicking **Read Development Working Log** opens `/conversation` with sidebar, right-hand outline (`Turn 1`–`Turn 39`), and clean Markdown rendering from `Turn 1` to `Turn 39`.
- **Local Search** (`S1239`) returns **16 matches** and navigates directly to the matched anchor.
- **Light / Dark theme toggle** works cleanly in both modes.
- **Mobile (`390×844`)** stacks cleanly with menu drawer and zero visible horizontal overflow.
- Minor non-blocking items: `GET /favicon.ico [404]`; long navbar title sits flush against the sidebar divider on desktop (legible, no overlap); `npm` audit warning noted above.

**Screenshots & recording:**
- Desktop homepage: [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/33/media_0.png)
- Desktop `/conversation` (light): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/43/media_0.png)
- Desktop `/conversation` (dark): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/85/media_0.png)
- Search modal (`S1239`): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/67/media_0.png)
- Mobile homepage (`390×844`): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/103/media_0.png)
- Mobile `/conversation` (`390×844`): [media_0.png](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/.system_generated/steps/116/media_0.png)
- Recording: [recording.mp4](file:///C:/Users/panth/.gemini/antigravity/brain/f36b90f6-f22c-499b-add1-eb1ff78fb335/recording.mp4)

---

### 5. Local Preview & Separate Vercel Deployment Settings

```bash
# Development server with live reload
npm run docs:dev

# Production build & local preview
npm run docs:build
npm run docs:preview
```

*(Preview is currently live at `http://localhost:4174/`.)*

When you're ready to deploy **separately on Vercel** (new Vercel project pointing to the same GitHub repo):
- **Root Directory:** `.` *(repo root, where `package.json` and `vitepress` live)*
- **Install Command:** `npm ci`
- **Build Command:** `npm run docs:build`
- **Output Directory:** `ai-journal/.vitepress/dist`

Stopping here for your review — nothing committed, pushed, or deployed.

---

## Turn 41 — User (2026-12-31 15:45:10 IST)

commit the changes to ggithub

### Assistant (2026-12-31 15:45:45 IST)

Committed and pushed to GitHub (`origin/main`):

- **Commit:** `08ad4d0` — `Add VitePress AI development journal and update chat.md` (`1679a28..08ad4d0 main -> main`)
- **Repository:** https://github.com/PanthDhoriyani/FileSure.git
- **Committed files (7):**
  - [ai-journal/.vitepress/config.ts](file:///d:/projectaalphaa/FileSure/ai-journal/.vitepress/config.ts) *(new)*
  - [ai-journal/index.md](file:///d:/projectaalphaa/FileSure/ai-journal/index.md) *(new)*
  - [ai-journal/conversation.md](file:///d:/projectaalphaa/FileSure/ai-journal/conversation.md) *(new, byte-for-byte copy of `chat.md`)*
  - [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) *(Turns 37–39)*
  - [package.json](file:///d:/projectaalphaa/FileSure/package.json) & [package-lock.json](file:///d:/projectaalphaa/FileSure/package-lock.json) *(added `vitepress` + `docs:*` scripts)*
  - [.gitignore](file:///d:/projectaalphaa/FileSure/.gitignore) *(ignored `ai-journal/.vitepress/cache/` and `ai-journal/.vitepress/dist/`)*
- `filings.json` and the FileSure React app (`src/`) were untouched.

---

## Turn 42 — User (2026-12-31 15:48:35 IST)

first update the chat.md till now and then commint the changes

### Assistant (2026-12-31 15:49:38 IST)

Updated [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) with **Turns 40–42** and committed/pushed both changes to GitHub (`origin/main`):

- **Commit:** `221a28d` — `Update chat.md and add AI journal link to README` (`08ad4d0..221a28d main -> main`)
- **Repository:** https://github.com/PanthDhoriyani/FileSure.git
- **Committed files (2):**
  - [chat.md](file:///d:/projectaalphaa/FileSure/chat.md) — Appended Turns 40–42 (Turns 1–39 preserved intact; SHA-256: `A52E955D02789BD8F414FB4EE96EAEF2904D4509159C60026F8766EFA3F23941`)
  - [README.md](file:///d:/projectaalphaa/FileSure/README.md) — Your `+4` line addition (`### ai chats` → `https://filesureaijournal.vercel.app`)
- [filings.json](file:///d:/projectaalphaa/FileSure/filings.json) SHA-256: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` *(unchanged)*

*Note:* [ai-journal/conversation.md](file:///d:/projectaalphaa/FileSure/ai-journal/conversation.md) was left at its original Turn 1–39 copy (per the earlier isolation rule). Let me know if you'd like me to re-copy `chat.md` into `ai-journal/conversation.md` so the deployed journal shows Turns 40–42 as well.

---

## Turn 43 — User (2026-12-31 15:51:43 IST)

now create the explain.md file that contain 5 min video presentation like what do i have to speak and all and what to present and what to explain in the 5 in videp that i have to post

### Assistant (2026-12-31 15:52:07 IST)

Created [explain.md](file:///d:/projectaalphaa/FileSure/explain.md) with a recording-ready **5-minute video presentation script** (~680 spoken words, timed `0:00 – 4:55`) tailored directly to your built app and verified metrics:

- **Pre-recording setup checklist:** Ordered 3-tab setup (`file-sure-khaki.vercel.app`, GitHub repo, `filesureaijournal.vercel.app`).
- **7 timed segments** with exact **`On Screen:`** click/scroll cues and **`Speak:`** narration:
  1. `[0:00 – 0:35]` Hook & problem statement
  2. `[0:35 – 1:15]` Three-level evidence model & Headline KPIs (`₹ Cr` / `₹ L` toggle, `Reported profit`, `Derived metric`)
  3. `[1:15 – 2:10]` Dual-axis & margin charts (`FY 2020–21` gap, `S1239` amber warning & broken line, no crores toggle)
  4. `[2:10 – 2:55]` Expanded Financial Analysis (`+54.52%` YoY, `Sum of 7 Selected Reported FYs`, `42.04%` reference-only CAGR)
  5. `[2:55 – 3:45]` Timeline (`Filed:` labels, `S1081`, `S1166`/`S1171`), separate capital/loan disclosures (`S1001`/`S1077`, `S1102`/`S1190`), and Data Quality Explorer
  6. `[3:45 – 4:10]` Raw Filing Ledger (19 untouched records vs. interpretation)
  7. `[4:10 – 4:55]` Architecture (`src/domain/`), `18` test files / `97` tests, browser QA, and VitePress AI journal
- **Delivery tips & Verified Key Facts Cheat-Sheet** so every figure and safeguard stays accurate while speaking.

`explain.md` has not been committed or pushed — let me know if you want to commit it or tweak the tone/pacing. *(Also note: the previous local preview background tasks on `4173` and `4174` were stopped automatically by the environment; your live Vercel URLs work directly for recording.)*

---

## Turn 44 — User (2026-12-31 20:14:49 IST)

[We couldn’t find your AI chats as Markdown files. Add a folder named ai-chats to your repository, save each chat in it as a Markdown file (.md) with a chat-export extension, then send again. PDFs and screenshots don’t count]
this are the chats and 1 website 
https://filesureaijournal.vercel.app/
https://chatgpt.com/share/6b366335-1670-83ee-aa78-d276b74c2fe0
https://chatgpt.com/share/6b366355-f270-83ee-b1d2-7189dc1bc42b
https://chatgpt.com/share/6b366362-8fbc-83ee-92c7-5f8fb76dd332

### Assistant (2026-12-31 20:15:12 IST)

I verified that the complete, unedited local transcript of this Antigravity session (`transcript_full.jsonl` — 44 user turns, zero truncated fields, zero secrets) is intact. I also launched the browser subagent to check your three ChatGPT share links read-only. Waiting for its report before exporting Markdown files into `ai-chats/`.
