# Search Engine Design

## Why Fuse.js?
Fuse.js provides lightweight, zero-backend fuzzy string matching with configurable field weights, score reporting, and match metadata. It works cleanly on 600 records in < 2ms per query.

## Normalization (`src/utils/normalization.ts`)
Before indexing and querying:
- `normalizeText`: lowercases, replaces `&` with `and`, converts punctuation to spaces, collapses whitespace, and caps length at 120 characters.
- `normalizeCin`: uppercases and strips non-alphanumeric characters.

## Multi-Tier Ranking (`src/utils/fuzzySearch.ts`)
Every query passes through a deterministic 7-tier ranking pipeline (lower score = higher priority):
1. **Exact CIN** (`0.00`)
2. **Exact Current Name** (`0.01`)
3. **Exact Previous Name** (`0.02`)
4. **Partial CIN Substring** (`0.04+`, requires >= 3 chars)
5. **Partial Current Name** (`0.06` prefix, `0.08` substring, `0.10` all-tokens)
6. **Partial Previous Name** (`0.12`)
7. **Fuzzy Match** (`0.20+`):
   - **Fuse.js** (`ignoreLocation: true`, `ignoreFieldNorm: true`, `threshold: 0.42`) with strict score caps (`0.22` for <=4 chars, `0.34` for single words, `0.42` for multi-word queries).
   - **Damerau-Levenshtein Token Fallback** for multi-word queries so omitted corporate suffixes (`Limited`, `Private Limited`) and adjacent character transpositions (e.g., `Relianc Industires` -> `Reliance Industries Limited`) match reliably without opening the floodgates to unrelated results.

## Controlling False Positives
- Single-character queries (`normQuery.length < 2`) return `isTooShort: true` and 0 results.
- Unrelated queries fail both Fuse score thresholds and token edit-distance caps, returning a clean empty state.
