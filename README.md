# FileSure — Smart Indian Company Search

A production-quality, responsive corporate registry search application built for **FileSure**. It enables users to search across 600 fictional Indian company records using registered names, previous company names, partial queries, misspelled names, or Corporate Identification Numbers (CINs) — entirely client-side with zero backend dependencies.

> **Disclaimer:** Demonstration dataset containing fictional company records. Not official MCA data.

---

## Key Features

- **Multi-Tier Smart Search Engine**: Combines deterministic exact/substring/token matching with **Fuse.js** fuzzy search and Damerau-Levenshtein token-level fallback to handle typos (e.g., `Relianc Industires` → `Reliance Industries Limited`), partial names (`Tata Motor` → `Tata Motors Limited`), historical names (`ABC Technologies`), and partial CINs (`KA2014PTC`).
- **Input Normalization**: Case-insensitive matching, whitespace collapsing, `&` → `and` normalization, punctuation stripping, 1-character query guardrails, and safe truncation of overly long queries.
- **State & Status Filtering**: Independent and combined multi-select filtering across 13 Indian states/UTs and 5 MCA-style statuses (`Active`, `Inactive`, `Under Process of Strike Off`, `Strike Off`, `Dormant`), with instant updates and active filter chips.
- **Responsive Desktop & Mobile Views**: Clean, scannable data table on desktop/tablet (`md+`) and touch-friendly cards + collapsible filter drawer on mobile.
- **Company Details Modal**: Full-record view showing all 12 fields including ROC, incorporation date, authorized/paid-up capital in INR, copy-to-clipboard CIN, and historical names.
- **CSV Export (PapaParse)**: One-click export of all 600 companies by default, plus an optional dropdown to export only the currently filtered search results, with UTF-8 BOM and RFC 4180 CSV escaping for Excel and Google Sheets.
- **Thoughtful Empty & Error States**: Initial guidance with clickable examples, single-character query prompt, zero-results troubleshooting suggestions, and restrictive-filter reset.

---

## Technology Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Fuse.js** (fuzzy search)
- **Lucide React** (icons)
- **PapaParse** (CSV generation & escaping)
- **Vitest** + **React Testing Library** (automated tests)

---

## Architecture

```text
src/
├── components/
│   ├── CompanyCard.tsx       # Mobile/tablet result card
│   ├── CompanyDetails.tsx    # Full-record modal with copy CIN
│   ├── CompanyTable.tsx      # Desktop data table
│   ├── EmptyState.tsx        # Initial, short-query, no-result, filter-empty states
│   ├── ExportButton.tsx      # CSV download (all 600 or filtered subset)
│   ├── FilterPanel.tsx       # Responsive sidebar / collapsible mobile filters
│   ├── Header.tsx            # Brand navigation + About / Help modals
│   ├── HighlightText.tsx     # Safe query-token highlighting
│   ├── InfoModal.tsx         # About FileSure & Help modal
│   ├── SearchBar.tsx         # Hero search input with clear & Enter submit
│   ├── SearchSummary.tsx     # Result counts, active chips, sort & export
│   └── StatusBadge.tsx       # Accessible status pills
├── data/
│   └── companies.json        # 600 deterministic fictional Indian companies
├── hooks/
│   └── useCompanySearch.ts   # Debounced query, memoized index, filter & sort state
├── pages/
│   └── CompanySearchPage.tsx # Main single-page application layout
├── types/
│   └── company.ts            # Strongly typed Company, Filter, and Result models
├── utils/
│   ├── csvExport.ts          # PapaParse CSV serialization & browser download
│   ├── formatters.ts         # INR currency & Indian date formatting
│   ├── fuzzySearch.ts        # Multi-tier search index, Fuse.js & ranking
│   └── normalization.ts      # Text & CIN normalization helpers
└── test/
    ├── dataset.test.ts       # Validates 600 records, unique IDs & CINs
    ├── search.test.ts        # Validates fuzzy, previous-name, CIN, filter & CSV logic
    └── app.test.tsx          # End-to-end UI interaction tests
```

For deeper technical details, see:
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/search-design.md`](docs/search-design.md)
- [`docs/testing.md`](docs/testing.md)
- [`docs/ai-development-notes.md`](docs/ai-development-notes.md)

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm 10+

### Installation & Local Development

```bash
npm install
npm run dev
```

### Testing

```bash
npm test
```

### Production Build & Lint

```bash
npm run build
npm run lint
npm run preview
```

---

## Deployment (Vercel)

This project is pre-configured for zero-config static deployment on Vercel (`vercel.json`):

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the detected Vite settings (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy** — no environment variables or backend services are required.

---

## Engineering Decisions & Limitations

- **Client-Side Index**: Indexing 600 records in memory takes < 5ms and runs searches in < 2ms, eliminating backend latency and hosting costs. For datasets > 25,000 records, search should move to a server/edge index (e.g., Meilisearch or Postgres `pg_trgm`).
- **False-Positive Control**: Single-character queries are blocked with a helpful prompt, and fuzzy scores are strictly capped so unrelated queries return clean zero-result states.
- **No Unnecessary Router**: Since FileSure is a focused single-page search experience with modal details, React Router was omitted to keep the bundle lean.
