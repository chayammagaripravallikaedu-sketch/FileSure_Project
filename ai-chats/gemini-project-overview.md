# Conversation with Gemini

Company search

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the Send your work tab by Thursday, 31 December at 11:59 pm India time.

The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
Download the company list (CSV)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
can u through the and tell me what is this project about

This is a take-home hiring assignment from FileSure (a platform for Indian company and LLP records, like MCA data). They want you to build and deploy a smart company search web page over a CSV dataset of 600 fictional companies.

The Core Problem
People rarely type an official company name correctly—they might use an old name, make a typo, or search by a partial company number (CIN/LLPIN). You need to build a search interface that still finds the right company reliably.

What You Need to Build
Fuzzy & Multi-field Search: Find companies by current name, old name, or company number, handling spelling mistakes gracefully.

Disambiguation: Display enough details (e.g., state, status, CIN, incorporation year, or old name) so a user can easily tell two similarly named companies apart.

Filters: Allow filtering results by State and Status (e.g., Active, Strike Off).

Edge Cases & Empty States:

What shows up when the search bar is empty (initial state).

A clear "no results found" state with helpful suggestions on what to try next.

Graceful handling of very long or messy inputs.

Responsive, Production-Ready Design: It should look and work like a live feature on filesure.in—clean typography, good spacing, and fully usable on both mobile and desktop for Chartered Accountants (CAs), lawyers, and business owners.

Live Deployment: Host it online for free (Vercel, Netlify, GitHub Pages, etc.).

How You'll Be Graded (100 Points Total)
| Category | Points | What They're Looking For |
| --- | --- | --- |
| AI Steering | 35 | The biggest chunk! They expect you to use AI tools (Cursor, Claude, ChatGPT, etc.) and want to see how well you prompt, guide, verify, and refine AI output. |
| System Architecture | 20 | How cleanly the code, search logic, and data loading are structured. |
| Functionality | 20 | Accurate fuzzy matching, filtering, and handling of edge cases. |
| Presentation | 15 | How clearly you package and submit the project (and likely how you explain your process/AI workflow). |
| Design | 10 | Visual polish, clarity, and mobile/desktop responsiveness. |

Key Logistics
Estimated effort: ~3 hours.

Deadline: Thursday, December 31, 2026 at 11:59 PM IST (you have about 28 hours from right now).

Want me to help plan the architecture and tech stack for this?

Yes
I need to build a company search application using the provided 600 company records. Understand the requirements and suggest a suitable implementation approach.

For 600 records, a client-side static web app is the right fit: zero backend maintenance, instant sub-50ms search, and trivial deployment to Vercel, Netlify, or GitHub Pages.

1. Recommended Tech Stack
Framework: Vite + React + TypeScript (fast to scaffold, easy for AI tools to verify types, clean component boundaries).

Styling: Tailwind CSS (fast responsive layouts for mobile and desktop, easy to keep typography/spacing consistent).

CSV Parsing: PapaParse (handles quoted fields, commas inside company names, and header normalization cleanly in the browser).   
papaparse.com

Fuzzy Search: Fuse.js (client-side typo-tolerant search with weighted keys, token search, and match indices for highlighting).   
fusejs.io

2. System Architecture & Data Pipeline
Keep the data flow strictly separated so each layer is testable:

Ingestion & Normalization (src/data/loadCompanies.ts)

Load the bundled CSV (or allow a local CSV swap/upload fallback in dev/demo mode, while keeping the official 600-row dataset as the default).

Trim whitespace, normalize CIN/LLPIN/company numbers (uppercase, strip spaces/hyphens for matching while preserving display format), and split/normalize old_names if multiple exist.

Derive facets (states, statuses) dynamically from the loaded dataset rather than hardcoding them.

Search & Ranking Engine (src/search/companySearch.ts)

Exact/Normalized ID fast-path: If the query looks like a company number, boost exact or prefix matches on the registration number first.

Weighted fuzzy search: Weight current_name highest, old_names slightly lower (and display a "Matched previous name: …" badge on the card so users understand why it surfaced), and company_number / metadata appropriately.

Composable filtering: Apply state and status filters cleanly alongside the search query, plus URL query-param sync (?q=&state=&status=) so filtered views are shareable.

UI Layer (src/components/)

SearchHeader: Prominent search input, clear button, active filter count, and quick sample queries (e.g., typo, old name, CIN).

FilterBar: State & Status dropdowns/chips + Reset filters action.

CompanyCard / ResultsList: Disambiguation-first cards showing Current Name, Matched Old Name (when applicable), Company Number, State, Status badge, and any secondary identifiers (e.g., incorporation date/type if present in the CSV).

StateViews: Distinct empty, zero-match, loading, and error/oversized-input states.

3. Handling the Rubric's Highest-Weight Requirements
Fuzzy & Disambiguation (Functionality — 20 pts):

Highlight matched substrings in names and numbers so users immediately see why a company matched.

When two companies share similar names, surface distinguishing metadata side-by-side (state, status, registration number, old name) and allow sorting/grouping by relevance.

Edge Cases (Functionality & Design):

Empty query: Show a clean directory overview (total count, status breakdown, top states, or featured/recent sample rows) instead of a blank void.

Long/messy input: Clamp/truncate safely in the UI, cap or normalize query length for fuzzy matching, and show a clear notice if pasted text is truncated.

No matches: Show what filters are active, offer one-click "Clear filters" or "Relax spelling match", and suggest closest alternatives or sample searches.

AI Steering (35 pts — don't skip this!):

Keep a short, honest AI workflow log / prompt notes (e.g., in README.md or a subtle docs note if appropriate for submission) showing how you steered the AI, what hallucinations/edge cases you caught (e.g., CSV parsing bugs, over-aggressive fuzzy thresholds returning noise, mobile filter overflow), and how you verified results against the 600 rows.

4. Suggested 3-Hour Execution Plan
Minutes 0–30: Scaffold Vite + React + TS + Tailwind; inspect the CSV columns; write the parser, normalizer, and a quick unit/sanity check script on edge cases (typos, old names, CINs, long strings).

Minutes 30–105: Implement Fuse.js ranking + state/status filters + URL sync; build the filesure.in-inspired layout (high-trust neutral palette, crisp tabular numbers for company numbers, mobile-first filter controls).

Minutes 105–150: Polish disambiguation cards, match highlighting, empty/no-match/long-input states, and keyboard/accessibility ergonomics.

Minutes 150–180: Test on mobile viewport + real typo queries, deploy to Vercel/Netlify, verify the live URL, and write concise submission notes covering your AI steering and verification checks.

ased on the given project requirements, suggest the best approach to build this application. I want it to be simple, fast, accurate and easy to maintain. Since we only have 600 companies, do we really need a backend and database, or can we handle everything on the frontend? Explain the recommended technology stack, search algorithm and implementation plan before writing any code.

No, you do not need a backend or database for this project. Handling everything on the frontend is the right call—for 600 records, a static client-side app is simpler, faster, cheaper to host, and easier to maintain.

Why Frontend-Only Wins Here
Size & latency: 600 CSV rows are typically only a few dozen kilobytes. Once parsed into memory, searches run locally in milliseconds with zero network round-trips or cold starts.

Deployment & maintenance: Ships as static assets to Vercel, Netlify, or GitHub Pages—no server uptime, database migrations, or API rate limits to explain during review.

Trade-off to note: A backend/database only becomes necessary if you need private data, write/mutation workflows, authentication, or millions of records. For this take-home, document the frontend-only choice as an intentional architecture decision (and note how you would move indexing to a server/worker if the dataset grew to hundreds of thousands of MCA entities).

Recommended Technology Stack
React + TypeScript + Vite: Fast builds, strong types for CSV fields and search results, and clean component boundaries.

Tailwind CSS: Fast, consistent typography, spacing, and mobile/desktop layouts without custom CSS sprawl.   
Tailwind CSS

PapaParse (papaparse, v5.7.x): RFC 4180-compliant browser CSV parsing that safely handles quoted names, commas, and header cleanup.   
NPM

Fuse.js (fuse.js, v7.5.x): Zero-dependency client-side fuzzy search (~8.6 kB gzipped full build) with weighted keys, token/fuzzy matching, and match indices for highlighting.   
fusejs.io

Search Algorithm & Ranking Design
A single raw fuzzy call often ranks noise above exact identifiers. Layer a deterministic pipeline instead:

Normalization (at load time):

Trim strings, preserve raw values for display, and build normalized helper fields (lowercased names, collapsed whitespace, stripped punctuation/corporate suffixes for comparison, and a compact alphanumeric normalizedCompanyNumber for CIN/LLPIN lookups).

Parse old_names into an array so matches can report which prior name hit.

Identifier fast-path:

If the query matches the shape/prefix of a company number (e.g., alphanumeric with digits), prioritize exact and prefix matches on normalizedCompanyNumber first.

Weighted fuzzy search (Fuse.js):

Weight current_name highest, old_names slightly lower (flagging "Matched previous name" in the UI), and company_number / secondary metadata next.

Tune threshold conservatively so minor typos match without flooding results with unrelated companies; include match indices so the UI can highlight matched spans.

Composable filtering & tie-breaking:

Apply state and status filters cleanly alongside the query, sync state to URL query params (?q=&state=&status=), and break ties using exactness, active/disambiguation clarity, and alphabetical order.

Implementation Plan (Before Writing Code)
Data contract & inspection: Map the exact CSV headers to a CompanyRecord TypeScript type, derive state and status filter options dynamically, and handle missing/malformed rows safely.

Search & filter module: Isolate normalization, ID fast-path, Fuse index creation, and state/status filtering in pure functions so they are easy to test against tricky typos, old names, and duplicate-sounding entities.

Disambiguation-first UI: Build a search bar (with clear, sample queries, and safe truncation notice for very long inputs), state/status controls, and result cards showing current name, matched old name, company number, state, and status side by side.

States & responsiveness: Implement distinct empty-query, zero-match (with recovery suggestions), and error views; verify mobile/desktop ergonomics and URL shareability.

Verification & shipping: Audit results on a small regression set (typos, old names, CINs, long strings, empty input), deploy to a free static host, and keep a concise AI-steering/verification note for submission.

Want me to draft the TypeScript data model and search module next?

Yes
Before starting the development, analyze the provided CSV dataset. Check the available columns, missing values, duplicate records, previous company names and companies with similar names. Suggest how we should prepare the data for accurate searching without modifying the original 600 records.

I don’t have access to the CSV file in this conversation—the prompt only mentioned that a 600-company CSV can be downloaded from the task instructions, and no file, rows, or headers were attached or retrieved.

Even without inspecting the raw file directly, here is the non-destructive analysis and preparation blueprint you can run right after downloading it so the original 600 records stay untouched.

1. What to Audit First (Read-Only Checks)
Before writing any search UI, run a quick profiling pass (in a browser console snippet, Node script, or Python notebook) that logs summaries without mutating the source CSV:

Columns & schema drift: Verify exact header names, casing, and whether any row has extra/missing columns or embedded commas/newlines inside quoted fields.

Missing & malformed values: Count nulls, empty strings, "NA"/"-" placeholders, and inconsistent status casing (e.g., Active vs ACTIVE).

Duplicate records: Check exact duplicates on the company registration number (CIN/LLPIN/ID) and near-duplicates on (normalized_name, state). Keep a report of collisions rather than silently dropping rows.

Previous company names: Inspect delimiters (|, ;, ,, JSON arrays) and formatting quirks (e.g., formerly known as ..., parentheses, trailing Pvt Ltd).

Similar names (disambiguation targets): Group companies by stripped root names (removing Pvt Ltd, Limited, LLP, punctuation) to find lookalike entities that need extra metadata on cards.

2. Non-Destructive Data Preparation (Derived View Model)
Keep the raw CSV in public/ or src/data/companies.csv (or an unmodified import) as the source of truth, and construct derived search fields in memory at load time:

| Purpose | Raw Field (Untouched) | Derived Field (In-Memory Only) | Why It Helps |
| --- | --- | --- | --- |
| Display & audit | name, company_number, state, status | Preserved verbatim for UI & citations | Guarantees you never alter official-looking records |
| Typo-tolerant search | name | nameSearch (lowercased, punctuation-stripped, suffix-normalized) | "Infosys" matches "Infosys Ltd" or "Infosys Limited" |
| Historical lookup | previous_names / old_names | previousNameList[] + previousNamesSearch | Lets you surface a "Matched prior name" badge |
| Identifier lookup | company_number | numberCompact (uppercase, no spaces/hyphens/slashes) | Handles partial or reformatted CIN/LLPIN queries |
| Blocking / grouping | name + state | rootNameKey + collisionGroupSize | Flags similar companies for side-by-side disambiguation |

3. Guardrails for Edge Cases During Prep
Preserve IDs on near-duplicates: If two rows share a name or even a registration number in a synthetic dataset, keep both in the index and attach a duplicateFlag / matchReason rather than deduplicating destructively.

Normalize facets separately from display: Derive state and status filter options from trimmed, case-folded buckets while keeping the most common/canonical label for display.

Validate row count on load: Assert that the parsed array length matches expectations (and surface a non-blocking warning banner if rows are skipped due to malformed CSV quoting).

If you paste the header row and 5–10 sample rows (or share the profiling output from your script), I can tailor the exact column mapping and edge-case rules to your file.

Want a quick script to profile the CSV before building?

Yes
Implement the search functionality using company names, previous names and CINs. Use fuzzy matching to handle spelling mistakes, extra spaces and missing letters. Make sure exact matches appear above fuzzy matches and avoid showing unrelated companies. Explain how the search algorithm works and why you chose it.

To satisfy exact-first ranking, typo/extra-space/missing-letter tolerance, and zero noise, the cleanest implementation is a two-stage hybrid matcher:

Deterministic Exact & Prefix Tier (Stage 1): Scores exact matches, normalized-whitespace/punctuation matches, and prefix matches on CIN/LLPIN, current name, and previous names into a top priority band—with CIN exact matches and current_name exact matches ranked ahead of previous_names matches.

Bounded Fuzzy Tier (Stage 2): Uses Fuse.js (7.5.0) on normalized search fields with a strict score cutoff (threshold + post-filter) so spelling mistakes and missing letters still surface, while unrelated companies are dropped.   
NPM

Composable Facet Filtering: Applies state and status filters cleanly before/after ranking so both filtered and unfiltered states stay consistent.

Why This Algorithm Fits FileSure
Why Fuse.js + deterministic tiering instead of raw Fuse alone: Pure fuzzy search can let a short typo-matched token outrank an exact CIN or an exact current name, or leak noisy matches on 1–2 character queries. Pre-normalizing extra spaces/punctuation solves spacing bugs before fuzzy scoring even starts, and separating the exact/prefix tier guarantees exact matches always sit on top.

Why not heavy vector/BM25 engines: For 600 records, Fuse.js is zero-dependency (~8.6 kB gzipped full build), instant in the browser, and gives match indices for highlighting why a company matched.   
fusejs.io

Implementation (src/search/companySearch.ts)
```typescript
import Fuse from 'fuse.js';

export interface CompanyRecord {
  id: string;
  companyName: string;
  previousNames: string[];
  cin: string;
  state: string;
  status: string;
}

export interface SearchableCompany extends CompanyRecord {
  nameNorm: string;
  prevNamesNorm: string[];
  cinCompact: string;
}

export type MatchKind =
  | 'exact-cin'
  | 'exact-name'
  | 'exact-prev-name'
  | 'prefix-cin'
  | 'prefix-name'
  | 'fuzzy';

export interface SearchResult {
  company: SearchableCompany;
  score: number; // Lower is better (0 = exact)
  matchKind: MatchKind;
  matchedPreviousName?: string;
}

export interface SearchFilters {
  query: string;
  state?: string;
  status?: string;
}

const MAX_QUERY_LENGTH = 160;

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,()\-_/&]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function compactId(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function buildSearchIndex(records: CompanyRecord[]) {
  const indexed: SearchableCompany[] = records.map((r) => ({
    ...r,
    nameNorm: normalizeText(r.companyName),
    prevNamesNorm: r.previousNames.map(normalizeText).filter(Boolean),
    cinCompact: compactId(r.cin),
  }));

  const fuse = new Fuse(indexed, {
    includeScore: true,
    includeMatches: true,
    ignoreLocation: true, // Handles missing/extra letters anywhere in a multi-word name
    minMatchCharLength: 2,
    threshold: 0.28, // Strict enough to reject unrelated companies
    keys: [
      { name: 'companyName', weight: 0.5 },
      { name: 'previousNames', weight: 0.3 },
      { name: 'cinCompact', weight: 0.2 },
    ],
  });

  return { indexed, fuse };
}

function passesFacets(c: SearchableCompany, filters: SearchFilters): boolean {
  if (filters.state && filters.state !== 'ALL' && c.state !== filters.state) {
    return false;
  }
  if (filters.status && filters.status !== 'ALL' && c.status !== filters.status) {
    return false;
  }
  return true;
}

function classifyDeterministic(
  c: SearchableCompany,
  qNorm: string,
  qCompact: string
): { score: number; matchKind: MatchKind; matchedPreviousName?: string } | null {
  if (qCompact.length >= 4 && c.cinCompact === qCompact) {
    return { score: -3, matchKind: 'exact-cin' };
  }
  if (qNorm && c.nameNorm === qNorm) {
    return { score: -2.5, matchKind: 'exact-name' };
  }

  const prevExactIdx = qNorm ? c.prevNamesNorm.findIndex((p) => p === qNorm) : -1;
  if (prevExactIdx !== -1) {
    return {
      score: -2,
      matchKind: 'exact-prev-name',
      matchedPreviousName: c.previousNames[prevExactIdx],
    };
  }

  if (qCompact.length >= 4 && c.cinCompact.startsWith(qCompact)) {
    return { score: -1.5, matchKind: 'prefix-cin' };
  }
  if (qNorm.length >= 3 && c.nameNorm.startsWith(qNorm)) {
    return { score: -1, matchKind: 'prefix-name' };
  }

  return null;
}

export function searchCompanies(
  indexed: SearchableCompany[],
  fuse: Fuse<SearchableCompany>,
  filters: SearchFilters
): SearchResult[] {
  const safeQuery = filters.query.slice(0, MAX_QUERY_LENGTH);
  const qNorm = normalizeText(safeQuery);
  const qCompact = compactId(safeQuery);

  const facetFiltered = indexed.filter((c) => passesFacets(c, filters));

  if (!qNorm && !qCompact) {
    return facetFiltered.map((company, idx) => ({
      company,
      score: idx * 0.0001,
      matchKind: 'fuzzy',
    }));
  }

  const resultsById = new Map<string, SearchResult>();

  // Stage 1: Deterministic exact & prefix matches (always outrank fuzzy)
  for (const company of facetFiltered) {
    const det = classifyDeterministic(company, qNorm, qCompact);
    if (det) {
      resultsById.set(company.id, { company, ...det });
    }
  }

  // Stage 2: Bounded fuzzy matches for typos, missing letters, and extra spaces
  const allowedStates = new Set(facetFiltered.map((c) => c.id));
  const fuzzyHits = fuse.search(qNorm || qCompact);

  for (const hit of fuzzyHits) {
    const company = hit.item;
    if (!allowedStates.has(company.id)) continue;

    const rawScore = hit.score ?? 1;
    // Extra guard against short-query false positives
    const maxAllowedScore = qNorm.length <= 3 ? 0.15 : 0.32;
    if (rawScore > maxAllowedScore) continue;

    const existing = resultsById.get(company.id);
    if (!existing) {
      resultsById.set(company.id, {
        company,
        score: rawScore,
        matchKind: 'fuzzy',
      });
    }
  }

  return Array.from(resultsById.values()).sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    return a.company.companyName.localeCompare(b.company.companyName);
  });
}
```
Edge Cases Covered
Extra spaces & punctuation: normalizeText collapses repeated spaces and strips punctuation before both exact checks and Fuse queries.

CIN formatting differences: compactId strips spaces/hyphens/slashes so u74999mh2020ptc123456 matches formatted CINs immediately.

Noise prevention: threshold: 0.28 plus the short-query score cap (0.15 for <= 3 chars) stops unrelated companies from creeping into results.

Long inputs: MAX_QUERY_LENGTH prevents sluggish fuzzy scans on pasted paragraphs (surface a small "Query trimmed to 160 characters" hint in the UI).
