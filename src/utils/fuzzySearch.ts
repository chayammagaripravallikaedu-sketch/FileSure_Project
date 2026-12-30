import Fuse from 'fuse.js';
import type {
  Company,
  CompanyStatus,
  MatchType,
  SearchFilters,
  SearchResultItem,
  SortOption,
} from '../types/company';
import {
  MIN_QUERY_LENGTH,
  normalizeCin,
  normalizeText,
  sanitizeQueryLength,
} from './normalization';

interface IndexedCompany {
  company: Company;
  normalizedName: string;
  normalizedPreviousNames: string[];
  normalizedCin: string;
}

export interface CompanySearchIndex {
  records: IndexedCompany[];
  fuse: Fuse<IndexedCompany>;
}

export interface SearchOutcome {
  results: SearchResultItem[];
  isTooShort: boolean;
  hasQuery: boolean;
}

/**
 * Builds the pre-normalized search index and Fuse.js instance once per dataset.
 */
export function createCompanySearchIndex(companies: Company[]): CompanySearchIndex {
  const records: IndexedCompany[] = companies.map((company) => ({
    company,
    normalizedName: normalizeText(company.companyName),
    normalizedPreviousNames: company.previousNames.map(normalizeText),
    normalizedCin: normalizeCin(company.cin),
  }));

  const fuse = new Fuse(records, {
    includeScore: true,
    includeMatches: true,
    ignoreLocation: true,
    ignoreFieldNorm: true,
    threshold: 0.42,
    minMatchCharLength: 2,
    distance: 160,
    keys: [
      { name: 'normalizedName', weight: 0.55 },
      { name: 'normalizedPreviousNames', weight: 0.3 },
      { name: 'normalizedCin', weight: 0.15 },
    ],
  });

  return { records, fuse };
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

function tokensFuzzyMatchTarget(
  queryTokens: string[],
  targetText: string
): number | null {
  const targetWords = targetText.split(' ').filter((w) => w.length >= 2);
  if (targetWords.length === 0) return null;

  let totalRatio = 0;
  for (const qt of queryTokens) {
    const maxEdits = qt.length <= 4 ? 1 : 2;
    let bestWordScore = Infinity;

    for (const tw of targetWords) {
      if (tw.startsWith(qt) || tw.includes(qt)) {
        bestWordScore = 0;
        break;
      }
      if (Math.abs(tw.length - qt.length) > maxEdits) continue;
      const dist = damerauLevenshtein(qt, tw);
      if (dist <= maxEdits) {
        bestWordScore = Math.min(bestWordScore, dist / Math.max(qt.length, tw.length));
      }
    }

    if (bestWordScore === Infinity) return null;
    totalRatio += bestWordScore;
  }

  return totalRatio / queryTokens.length;
}

function findBestPreviousNameMatch(
  company: Company,
  normQuery: string,
  exactOnly: boolean
): string | undefined {
  for (const prev of company.previousNames) {
    const normPrev = normalizeText(prev);
    if (exactOnly ? normPrev === normQuery : normPrev.includes(normQuery)) {
      return prev;
    }
  }
  return company.previousNames[0];
}

/**
 * Searches companies using a deterministic multi-tier ranking strategy:
 * 1. Exact CIN
 * 2. Exact current company name
 * 3. Exact previous company name
 * 4. Partial CIN substring
 * 5. Partial current company name (prefix, substring, or all-tokens match)
 * 6. Partial previous company name
 * 7. Fuzzy name / previous-name match via Fuse.js
 */
export function searchCompanies(
  index: CompanySearchIndex,
  rawQuery: string
): SearchOutcome {
  const safeQuery = sanitizeQueryLength(rawQuery);
  const normQuery = normalizeText(safeQuery);
  const normCinQuery = normalizeCin(safeQuery);

  if (!normQuery && !normCinQuery) {
    return { results: [], isTooShort: false, hasQuery: false };
  }

  if (normQuery.length < MIN_QUERY_LENGTH && normCinQuery.length < MIN_QUERY_LENGTH) {
    return { results: [], isTooShort: true, hasQuery: true };
  }

  const bestById = new Map<number, SearchResultItem>();

  const registerMatch = (
    company: Company,
    score: number,
    matchType: MatchType,
    matchedPreviousName?: string
  ) => {
    const existing = bestById.get(company.id);
    if (!existing || score < existing.score) {
      bestById.set(company.id, {
        company,
        score,
        matchType,
        matchedPreviousName,
      });
    }
  };

  const queryTokens = normQuery.split(' ').filter((t) => t.length >= 2);

  // Tier 1-6: Deterministic exact and substring/token matching
  for (const rec of index.records) {
    const { company, normalizedName, normalizedPreviousNames, normalizedCin } = rec;

    if (normCinQuery.length >= MIN_QUERY_LENGTH && normalizedCin === normCinQuery) {
      registerMatch(company, 0.0, 'exact-cin');
      continue;
    }

    if (normQuery.length >= MIN_QUERY_LENGTH && normalizedName === normQuery) {
      registerMatch(company, 0.01, 'exact-name');
      continue;
    }

    if (
      normQuery.length >= MIN_QUERY_LENGTH &&
      normalizedPreviousNames.includes(normQuery)
    ) {
      registerMatch(
        company,
        0.02,
        'exact-previous-name',
        findBestPreviousNameMatch(company, normQuery, true)
      );
      continue;
    }

    if (normCinQuery.length >= 3 && normalizedCin.includes(normCinQuery)) {
      const idx = normalizedCin.indexOf(normCinQuery);
      registerMatch(company, 0.04 + idx * 0.001, 'partial-cin');
      continue;
    }

    if (normQuery.length >= MIN_QUERY_LENGTH && normalizedName.includes(normQuery)) {
      const startsWith = normalizedName.startsWith(normQuery);
      registerMatch(company, startsWith ? 0.06 : 0.08, 'partial-name');
      continue;
    }

    if (
      queryTokens.length > 1 &&
      queryTokens.every((token) => normalizedName.includes(token))
    ) {
      registerMatch(company, 0.1, 'partial-name');
      continue;
    }

    if (
      normQuery.length >= MIN_QUERY_LENGTH &&
      normalizedPreviousNames.some((p) => p.includes(normQuery))
    ) {
      registerMatch(
        company,
        0.12,
        'partial-previous-name',
        findBestPreviousNameMatch(company, normQuery, false)
      );
    }
  }

  // Tier 7: Fuse.js fuzzy matching + multi-word token-level fuzzy fallback
  if (normQuery.length >= 3) {
    const fuseResults = index.fuse.search(normQuery, { limit: 60 });
    const isMultiWord = queryTokens.length >= 2;
    const maxFuseScore =
      normQuery.length <= 4 ? 0.22 : isMultiWord ? 0.42 : 0.34;

    for (const res of fuseResults) {
      const rawScore = res.score ?? 1;
      if (rawScore > maxFuseScore) continue;

      const { company, normalizedPreviousNames } = res.item;
      if (bestById.has(company.id)) continue;

      const isPrevMatch =
        normalizedPreviousNames.length > 0 &&
        !res.matches?.some((m) => m.key === 'normalizedName');

      const mappedScore = 0.2 + rawScore * 0.6;
      registerMatch(
        company,
        mappedScore,
        isPrevMatch ? 'fuzzy-previous-name' : 'fuzzy-name',
        isPrevMatch ? company.previousNames[0] : undefined
      );
    }

    if (isMultiWord) {
      for (const rec of index.records) {
        if (bestById.has(rec.company.id)) continue;
        const nameRatio = tokensFuzzyMatchTarget(queryTokens, rec.normalizedName);
        if (nameRatio !== null) {
          registerMatch(rec.company, 0.22 + nameRatio * 0.4, 'fuzzy-name');
          continue;
        }
        for (let i = 0; i < rec.normalizedPreviousNames.length; i++) {
          const prevRatio = tokensFuzzyMatchTarget(
            queryTokens,
            rec.normalizedPreviousNames[i]
          );
          if (prevRatio !== null) {
            registerMatch(
              rec.company,
              0.26 + prevRatio * 0.4,
              'fuzzy-previous-name',
              rec.company.previousNames[i]
            );
            break;
          }
        }
      }
    }
  }

  const results = Array.from(bestById.values()).sort((a, b) => {
    if (Math.abs(a.score - b.score) > 1e-6) {
      return a.score - b.score;
    }
    const nameCmp = a.company.companyName.localeCompare(b.company.companyName);
    if (nameCmp !== 0) return nameCmp;
    return a.company.id - b.company.id;
  });

  return { results, isTooShort: false, hasQuery: true };
}

/**
 * Applies State and Status filters to a list of SearchResultItems.
 */
export function filterSearchResults(
  items: SearchResultItem[],
  filters: SearchFilters
): SearchResultItem[] {
  const hasStateFilter = filters.states.length > 0;
  const hasStatusFilter = filters.statuses.length > 0;

  if (!hasStateFilter && !hasStatusFilter) {
    return items;
  }

  const stateSet = new Set(filters.states);
  const statusSet = new Set<CompanyStatus>(filters.statuses);

  return items.filter(({ company }) => {
    if (hasStateFilter && !stateSet.has(company.state)) return false;
    if (hasStatusFilter && !statusSet.has(company.status)) return false;
    return true;
  });
}

/**
 * Sorts SearchResultItems according to the chosen SortOption.
 */
export function sortSearchResults(
  items: SearchResultItem[],
  sortBy: SortOption
): SearchResultItem[] {
  if (sortBy === 'relevance') {
    return items;
  }

  const copy = [...items];
  switch (sortBy) {
    case 'name-asc':
      return copy.sort((a, b) =>
        a.company.companyName.localeCompare(b.company.companyName)
      );
    case 'name-desc':
      return copy.sort((a, b) =>
        b.company.companyName.localeCompare(a.company.companyName)
      );
    case 'date-desc':
      return copy.sort((a, b) =>
        b.company.incorporationDate.localeCompare(a.company.incorporationDate)
      );
    case 'date-asc':
      return copy.sort((a, b) =>
        a.company.incorporationDate.localeCompare(b.company.incorporationDate)
      );
    default:
      return copy;
  }
}
