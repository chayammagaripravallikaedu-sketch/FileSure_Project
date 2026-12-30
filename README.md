# FileSure — Smart Indian Company Search

A production-quality, responsive corporate registry search application built for **FileSure**. It enables users to search Indian company records using registered names, previous company names, brand aliases/abbreviations, partial queries, misspelled names, or Corporate Identification Numbers (CINs) — entirely client-side with zero backend dependencies.

> **Disclaimer:** The default **Assessment Directory** contains 600 fictional demonstration company records. Not official MCA data. An optional **All Companies** scope adds 20 supplementary public-source Indian corporate records (including **Filesure India Private Limited**) for evaluation convenience.

---

## Key Features

- **Isolated Dual Search Scopes**:
  - **Assessment Directory (Default — 600 records)**: Completely untouched original dataset (`src/data/companies.json`) with its own isolated Fuse.js index.
  - **All Companies (620 records)**: Includes 20 verified supplementary records (`src/data/supplementaryCompanies.json`) — such as FileSure, Accenture, Microsoft, Google, Amazon, Infosys, TCS, Wipro, Deloitte, Cognizant, Capgemini, IBM, HCLTech, Tech Mahindra, Flipkart, Swiggy, Zomato (Eternal Limited), Adobe, Oracle, and Salesforce.
  - Supplementary records are visually labeled **Supplementary Record** and display source URLs and verification dates; unverified financial fields display **"Not available"** instead of `₹0`.
- **Multi-Tier Smart Search Engine**:
  - Deterministic ranking: Exact CIN → Exact Registered Name → Exact Previous Name → Exact Brand Alias → Partial CIN → Name Prefix → Partial Name → Partial Previous Name / Alias → Bounded Fuzzy Match (Fuse.js + Damerau-Levenshtein fallback).
  - Handles typos (`Relaince`, `Acccture`, `Micorosoft`, `Filesur`, `Tatta Motors`), compound names (`File Sure` ↔ `FileSure`), abbreviations (`TCS`, `IBM`, `HCL`, `Pvt Ltd` → `Private Limited`, `Ltd` → `Limited`), and historical rebrands (`Bundl Technologies` → `Swiggy Limited`, `Zomato` → `Eternal Limited`).
  - Stop-word guardrails prevent generic queries like `Private Limited` from flooding results with hundreds of unrelated companies.
- **Real-Time Autocomplete & Keyboard Navigation**: Accessible ARIA combobox showing company name, CIN, state, match reason, and source badge while typing, with `ArrowUp`/`ArrowDown`/`Enter`/`Escape` support.
- **Intelligent "Did you mean...?" & Scope Suggestions**: Offers spelling suggestions when relevant, and detects when a zero-result query in **Assessment Directory** matches a supplementary company, providing a one-click switch to **All Companies**.
- **Match Explanations & Side-by-Side Comparison**: Every result shows why it matched (e.g., *Matched by CIN*, *Matched by brand name*, *Possible spelling match*), highlights matching tokens, includes a Copy CIN button with confirmation, and supports comparing any 2 companies side-by-side.
- **Dynamic Statistics & Responsive UI**: Live directory counts, State & Status multi-select filters, sorting, desktop table + mobile card views, `aria-live="polite"` result announcements, and UTF-8 BOM CSV export via PapaParse.

---

## Architecture

```text
src/
├── components/
│   ├── CompanyCard.tsx          # Mobile card view with copy CIN & compare
│   ├── CompanyCompareModal.tsx  # Side-by-side 2-company comparison modal
│   ├── CompanyDetails.tsx       # Full-record modal (null-safe capital, aliases, sources)
│   ├── CompanyTable.tsx         # Desktop table with match labels & copy CIN
│   ├── EmptyState.tsx           # Dynamic stats, quick searches, Did you mean, scope switch
│   ├── ExportButton.tsx         # PapaParse CSV export (all or filtered)
│   ├── FilterPanel.tsx          # Responsive sidebar / collapsible mobile filters
│   ├── Header.tsx               # Navigation + About / Help modals
│   ├── HighlightText.tsx        # Safe query-token highlighting
│   ├── InfoModal.tsx            # About FileSure & Help modal
│   ├── SearchBar.tsx            # ARIA combobox with real-time autocomplete
│   ├── SearchSummary.tsx        # aria-live counts, filter chips, sort & export
│   ├── SourceBadge.tsx          # Demo Record vs Supplementary Record badge
│   └── StatusBadge.tsx          # Accessible status pills
├── data/
│   ├── companies.json               # 600 original fictional assessment records (unchanged)
│   └── supplementaryCompanies.json  # 20 verified supplementary public-source records
├── hooks/
│   └── useCompanySearch.ts      # Dual memoized indexes, debounced query, scope, compare state
├── pages/
│   └── CompanySearchPage.tsx    # Main single-page layout
├── types/
│   └── company.ts               # Strongly typed Company, Scope, Filter & Match models
├── utils/
│   ├── csvExport.ts             # RFC 4180 CSV generation with Data Source column
│   ├── formatters.ts            # Null-safe INR & Indian date formatting
│   ├── fuzzySearch.ts           # Multi-tier search, Fuse.js, Damerau-Levenshtein & Did you mean
│   └── normalization.ts         # Abbreviation expansion, stop-words, compact & CIN normalization
└── test/
    ├── dataset.test.ts          # Validates 600 original records
    ├── search.test.ts           # Validates core search, filters, determinism & CSV
    ├── supplementary.test.tsx   # Validates supplementary integrity, aliases, UI & autocomplete
    └── app.test.tsx             # End-to-end UI tests
```

---

## Running Locally

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest test suite (31 tests)
npm run build    # Type-check and build production bundle
npm run lint     # Run oxlint
```

---

## Deployment (Vercel)

Configured via `vercel.json` (`Build Command: npm run build`, `Output Directory: dist`). No environment variables or backend services are required.

---

## Known Limitations & Future Scalability

- **Client-Side Index**: Indexes 600 / 620 records in memory in a few milliseconds. For datasets > 25,000–1M+ companies, migrate search indexing to a backend engine (e.g., Meilisearch, Typesense, or PostgreSQL `pg_trgm`).
- **Capital Data for Supplementary Records**: Unverified authorized/paid-up capital values for the 20 supplementary public-source companies are intentionally stored as `null` and rendered as `"Not available"`.
