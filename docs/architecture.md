# Architecture Overview

## Design Philosophy
FileSure is structured as a modular single-page React + TypeScript application with strict separation between **UI components**, **state orchestration** (`useCompanySearch`), and **pure business logic** (`utils/`).

## Data Flow
1. **Static Dataset (`src/data/companies.json`)**: Loaded once at module initialization and cast to `Company[]`.
2. **Memoized Search Index (`useCompanySearch.ts`)**: `createCompanySearchIndex(COMPANIES)` runs once via `useMemo`, pre-normalizing all 600 company names, previous names, and CINs and instantiating a single `Fuse` instance.
3. **Input Debouncing**: Typing updates `inputQuery` immediately for responsive input rendering, while `debouncedQuery` updates after 120ms (or immediately on `Enter` / form submit).
4. **Pure Search Pipeline**:
   - `searchCompanies(index, debouncedQuery)` -> ranked `SearchResultItem[]`
   - `filterSearchResults(results, filters)` -> state & status filtered list
   - `sortSearchResults(filtered, sortBy)` -> relevance, alphabetical, or incorporation date order
5. **Responsive Presentation**:
   - Desktop (`md+`) renders `CompanyTable` alongside a sticky `FilterPanel` sidebar.
   - Mobile (`< md`) renders `CompanyCard` items beneath a collapsible `FilterPanel`.
   - Selecting any record opens `CompanyDetails` modal with all 12 fields.
