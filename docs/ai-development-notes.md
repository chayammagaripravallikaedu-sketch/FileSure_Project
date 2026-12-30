# AI Development Notes

## How AI Was Used Effectively
- **Dataset Generation**: A seeded, deterministic Node.js script (`scripts/generate-dataset.mjs`) generated 600 realistic Indian company records with weighted distributions across states, statuses, and industries, plus curated near-duplicate and previous-name clusters for testing.
- **Iterative Search Tuning**: Automated Vitest tests immediately caught that Fuse.js Bitap penalized omitted corporate suffixes (`Limited`) and character transpositions (`Industires` vs `Industries`). Adding `ignoreFieldNorm: true` and a bounded Damerau-Levenshtein multi-word token fallback resolved this cleanly while keeping false positives at zero.
- **Assumptions**:
  - All 600 records use 21-character CIN formatting for uniform CIN substring testing.
  - Because FileSure is a single-page search utility with modal inspection, React Router was intentionally omitted to avoid unnecessary bundle weight.
