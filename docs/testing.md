# Testing Strategy & Results

## Automated Test Suite (Vitest + React Testing Library)
Run via `npm test`:

1. **`src/test/dataset.test.ts` (4 tests)**
   - Verifies exactly 600 records exist.
   - Verifies 600 unique `id` values and 600 unique 21-character `cin` values.
   - Verifies coverage across 13 states, all 5 statuses, 10 industries, and historical names.

2. **`src/test/search.test.ts` (14 tests)**
   - Exact company name, misspelled name (`Relianc Industires`), partial name (`Tata Motor`), previous name (`ABC Technologies`).
   - Exact CIN and partial CIN (`KA2014PTC`).
   - Unrelated nonsense query, empty query, 1-character query, 450-character query, extra spaces/punctuation.
   - Near-duplicate disambiguation (`Apex Infotech`) and deterministic ordering.
   - State, status, and combined filters.
   - PapaParse CSV export of all 600 records and proper escaping of commas and quotes.

3. **`src/test/app.test.tsx` (3 tests)**
   - Renders hero, initial empty state, and demonstration disclaimer.
   - Executes fuzzy search in UI and opens `CompanyDetails` modal.
   - Displays single-character query prompt.
