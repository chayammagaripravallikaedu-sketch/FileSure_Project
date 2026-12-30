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
  analyzeQueryLength,
  compactText,
  MIN_QUERY_LENGTH,
  normalizeCin,
  normalizeText,
  STOP_WORDS,
} from './normalization';

interface IndexedCompany {
  company: Company;
  normalizedName: string;
  compactName: string;
  normalizedPreviousNames: string[];
  normalizedAliases: string[];
  compactAliases: string[];
  normalizedCin: string;
}

export interface CompanySearchIndex {
  records: IndexedCompany[];
  fuse: Fuse<IndexedCompany>;
}

export interface SearchOutcome {
  results: SearchResultItem[];
  isTooShort: boolean;
  isLongQuery: boolean;
  hasQuery: boolean;
  didYouMean: string | null;
}

export const MATCH_LABELS: Record<MatchType, string> = {
  'exact-cin': 'Matched by CIN',
  'exact-name': 'Exact company name match',
  'exact-previous-name': 'Matched by previous name',
  'exact-alias': 'Matched by brand name',
  'partial-cin': 'Matched by CIN',
  'partial-name': 'Company name match',
  'partial-previous-name': 'Matched by previous name',
  'partial-alias': 'Matched by brand name',
  'fuzzy-name': 'Possible spelling match',
  'fuzzy-previous-name': 'Possible previous name match',
  'fuzzy-alias': 'Possible brand name match',
  none: '',
};

/**
 * Builds the pre-normalized search index and Fuse.js instance once per dataset.
 */
export function createCompanySearchIndex(companies: Company[]): CompanySearchIndex {
  const records: IndexedCompany[] = companies.map((company) => {
    const aliases = company.aliases ?? [];
    return {
      company,
      normalizedName: normalizeText(company.companyName),
      compactName: compactText(company.companyName),
      normalizedPreviousNames: company.previousNames.map(normalizeText),
      normalizedAliases: aliases.map(normalizeText),
      compactAliases: aliases.map(compactText),
      normalizedCin: normalizeCin(company.cin),
    };
  });

  const fuse = new Fuse(records, {
    includeScore: true,
    includeMatches: true,
    ignoreLocation: true,
    ignoreFieldNorm: true,
    threshold: 0.4,
    minMatchCharLength: 2,
    distance: 160,
    keys: [
      { name: 'normalizedName', weight: 0.5 },
      { name: 'normalizedAliases', weight: 0.28 },
      { name: 'normalizedPreviousNames', weight: 0.14 },
      { name: 'normalizedCin', weight: 0.08 },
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
        bestWordScore = Math.min(
          bestWordScore,
          dist / Math.max(qt.length, tw.length)
        );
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

function findBestAliasMatch(
  company: Company,
  normQuery: string,
  compactQuery: string,
  exactOnly: boolean
): string | undefined {
  for (const alias of company.aliases ?? []) {
    const normAlias = normalizeText(alias);
    const compAlias = compactText(alias);
    if (
      exactOnly
        ? normAlias === normQuery || compAlias === compactQuery
        : normAlias.includes(normQuery) || compAlias.includes(compactQuery)
    ) {
      return alias;
    }
  }
  return company.aliases?.[0];
}

/**
 * Computes a single reliable "Did you mean...?" suggestion when no exact match exists.
 */
function findDidYouMean(
  index: CompanySearchIndex,
  normQuery: string,
  compactQuery: string
): string | null {
  if (normQuery.length < 4 || compactQuery.length < 4) return null;

  let bestLabel: string | null = null;
  let bestScore = Infinity;

  for (const rec of index.records) {
    const { company, normalizedName, normalizedAliases, compactAliases } = rec;

    // Check aliases first (short, memorable suggestions like "FileSure" or "Accenture")
    for (let i = 0; i < normalizedAliases.length; i++) {
      const a = normalizedAliases[i];
      const ca = compactAliases[i];
      if (ca.length < 4) continue;
      const dist = Math.min(
        damerauLevenshtein(normQuery, a),
        damerauLevenshtein(compactQuery, ca)
      );
      const ratio = dist / Math.max(compactQuery.length, ca.length);
      if (ratio > 0 && ratio <= 0.42 && ratio < bestScore) {
        bestScore = ratio;
        bestLabel = company.aliases?.[i] ?? company.companyName;
      }
    }

    // Check full normalized name prefix/first words
    const nameWords = normalizedName.split(' ').filter((w) => !STOP_WORDS.has(w));
    const coreName = nameWords.slice(0, 2).join(' ');
    if (coreName.length >= 4) {
      const dist = damerauLevenshtein(normQuery, coreName);
      const ratio = dist / Math.max(normQuery.length, coreName.length);
      if (ratio > 0 && ratio <= 0.38 && ratio < bestScore) {
        bestScore = ratio;
        bestLabel = company.companyName;
      }
    }
  }

  return bestLabel;
}

/**
 * Searches companies using a deterministic multi-tier ranking strategy:
 * 1. Exact CIN
 * 2. Exact current company name
 * 3. Exact previous name or verified brand alias
 * 4. Partial CIN substring
 * 5. Company name prefix match
 * 6. Partial current company name (substring or all-tokens match)
 * 7. Partial previous name or alias
 * 8. Fuzzy match via Fuse.js + Damerau-Levenshtein token fallback
 */
export function searchCompanies(
  index: CompanySearchIndex,
  rawQuery: string
): SearchOutcome {
  const { queryForMatch, isLongQuery } = analyzeQueryLength(rawQuery);
  const normQuery = normalizeText(queryForMatch);
  const compactQuery = compactText(queryForMatch);
  const normCinQuery = normalizeCin(queryForMatch);

  if (!normQuery && !normCinQuery) {
    return {
      results: [],
      isTooShort: false,
      isLongQuery,
      hasQuery: false,
      didYouMean: null,
    };
  }

  if (
    normQuery.length < MIN_QUERY_LENGTH &&
    normCinQuery.length < MIN_QUERY_LENGTH
  ) {
    return {
      results: [],
      isTooShort: true,
      isLongQuery,
      hasQuery: true,
      didYouMean: null,
    };
  }

  const bestById = new Map<number, SearchResultItem>();

  const registerMatch = (
    company: Company,
    score: number,
    matchType: MatchType,
    extras?: { matchedPreviousName?: string; matchedAlias?: string }
  ) => {
    const existing = bestById.get(company.id);
    if (!existing || score < existing.score) {
      bestById.set(company.id, {
        company,
        score,
        matchType,
        matchedPreviousName: extras?.matchedPreviousName,
        matchedAlias: extras?.matchedAlias,
      });
    }
  };

  const queryTokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const meaningfulTokens = queryTokens.filter((t) => !STOP_WORDS.has(t));
  const tokensForMatch =
    meaningfulTokens.length > 0 ? meaningfulTokens : queryTokens;

  // Tier 1-7: Deterministic exact and substring/token matching
  for (const rec of index.records) {
    const {
      company,
      normalizedName,
      compactName,
      normalizedPreviousNames,
      normalizedAliases,
      compactAliases,
      normalizedCin,
    } = rec;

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
      registerMatch(company, 0.02, 'exact-previous-name', {
        matchedPreviousName: findBestPreviousNameMatch(company, normQuery, true),
      });
      continue;
    }

    if (
      compactQuery.length >= MIN_QUERY_LENGTH &&
      (normalizedAliases.includes(normQuery) ||
        compactAliases.includes(compactQuery))
    ) {
      registerMatch(company, 0.025, 'exact-alias', {
        matchedAlias: findBestAliasMatch(company, normQuery, compactQuery, true),
      });
      continue;
    }

    if (normCinQuery.length >= 3 && normalizedCin.includes(normCinQuery)) {
      const idx = normalizedCin.indexOf(normCinQuery);
      registerMatch(company, 0.04 + idx * 0.001, 'partial-cin');
      continue;
    }

    if (
      meaningfulTokens.length > 0 &&
      normQuery.length >= MIN_QUERY_LENGTH &&
      (normalizedName.startsWith(normQuery) ||
        (compactQuery.length >= 4 && compactName.startsWith(compactQuery)))
    ) {
      registerMatch(company, 0.06, 'partial-name');
      continue;
    }

    if (
      meaningfulTokens.length > 0 &&
      normQuery.length >= MIN_QUERY_LENGTH &&
      normalizedName.includes(normQuery)
    ) {
      registerMatch(company, 0.08, 'partial-name');
      continue;
    }

    if (
      meaningfulTokens.length > 0 &&
      queryTokens.length > 1 &&
      queryTokens.every((token) => normalizedName.includes(token))
    ) {
      registerMatch(company, 0.1, 'partial-name');
      continue;
    }

    if (
      meaningfulTokens.length > 0 &&
      normQuery.length >= MIN_QUERY_LENGTH &&
      normalizedPreviousNames.some((p) => p.includes(normQuery))
    ) {
      registerMatch(company, 0.12, 'partial-previous-name', {
        matchedPreviousName: findBestPreviousNameMatch(company, normQuery, false),
      });
      continue;
    }

    if (
      compactQuery.length >= 3 &&
      (normalizedAliases.some((a) => a.includes(normQuery)) ||
        compactAliases.some((a) => a.includes(compactQuery)))
    ) {
      registerMatch(company, 0.13, 'partial-alias', {
        matchedAlias: findBestAliasMatch(company, normQuery, compactQuery, false),
      });
    }
  }

  // Tier 8: Fuse.js fuzzy matching + Damerau-Levenshtein fallback
  // Guardrail: avoid matching generic stop-words alone fuzzily
  const canFuzzyMatch = normQuery.length >= 3 && meaningfulTokens.length > 0;

  if (canFuzzyMatch) {
    const fuseResults = index.fuse.search(normQuery, { limit: 40 });
    const isMultiWord = queryTokens.length >= 2;
    const maxFuseScore =
      normQuery.length <= 4 ? 0.2 : isMultiWord ? 0.4 : 0.34;

    for (const res of fuseResults) {
      const rawScore = res.score ?? 1;
      if (rawScore > maxFuseScore) continue;

      const { company, normalizedPreviousNames, normalizedAliases } = res.item;
      if (bestById.has(company.id)) continue;

      const matchedKeys = new Set(res.matches?.map((m) => m.key) ?? []);
      let matchType: MatchType = 'fuzzy-name';
      let extras: { matchedPreviousName?: string; matchedAlias?: string } | undefined;

      if (normalizedAliases.length > 0 && matchedKeys.has('normalizedAliases')) {
        matchType = 'fuzzy-alias';
        extras = { matchedAlias: company.aliases?.[0] };
      } else if (
        normalizedPreviousNames.length > 0 &&
        !matchedKeys.has('normalizedName') &&
        matchedKeys.has('normalizedPreviousNames')
      ) {
        matchType = 'fuzzy-previous-name';
        extras = { matchedPreviousName: company.previousNames[0] };
      }

      const mappedScore = 0.2 + rawScore * 0.6;
      registerMatch(company, mappedScore, matchType, extras);
    }

    // Compact/single-token typo fallback for aliases & names (e.g., "Filesur", "Acccture", "Micorosoft", "Relaince")
    if (meaningfulTokens.length >= 1) {
      for (const rec of index.records) {
        if (bestById.has(rec.company.id)) continue;

        if (isMultiWord) {
          const nameRatio = tokensFuzzyMatchTarget(tokensForMatch, rec.normalizedName);
          if (nameRatio !== null) {
            registerMatch(rec.company, 0.22 + nameRatio * 0.4, 'fuzzy-name');
            continue;
          }
          for (let i = 0; i < rec.normalizedPreviousNames.length; i++) {
            const prevRatio = tokensFuzzyMatchTarget(
              tokensForMatch,
              rec.normalizedPreviousNames[i]
            );
            if (prevRatio !== null) {
              registerMatch(rec.company, 0.26 + prevRatio * 0.4, 'fuzzy-previous-name', {
                matchedPreviousName: rec.company.previousNames[i],
              });
              break;
            }
          }
        } else if (compactQuery.length >= 5) {
          // Single-word alias or company-name word typo check (e.g., "Relaince", "Filesur")
          const maxEdits = compactQuery.length >= 7 ? 2 : 1;
          let matchedAliasOrName = false;
          for (let i = 0; i < rec.compactAliases.length; i++) {
            const ca = rec.compactAliases[i];
            if (ca.length < 4 || Math.abs(ca.length - compactQuery.length) > maxEdits) {
              continue;
            }
            const dist = damerauLevenshtein(compactQuery, ca);
            if (dist <= maxEdits) {
              registerMatch(
                rec.company,
                0.24 + (dist / Math.max(ca.length, compactQuery.length)) * 0.4,
                'fuzzy-alias',
                { matchedAlias: rec.company.aliases?.[i] }
              );
              matchedAliasOrName = true;
              break;
            }
          }
          if (!matchedAliasOrName) {
            const nameWords = rec.normalizedName
              .split(' ')
              .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
            let bestDist = Infinity;
            let bestWordLen = 1;
            for (const nw of nameWords) {
              if (Math.abs(nw.length - compactQuery.length) > maxEdits) continue;
              const dist = damerauLevenshtein(compactQuery, nw);
              if (dist <= maxEdits && dist < bestDist) {
                bestDist = dist;
                bestWordLen = Math.max(nw.length, compactQuery.length);
              }
            }
            if (bestDist <= maxEdits) {
              registerMatch(
                rec.company,
                0.28 + (bestDist / bestWordLen) * 0.4,
                'fuzzy-name'
              );
            }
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

  const hasStrongMatch = results.length > 0 && results[0].score < 0.15;
  const didYouMean =
    !hasStrongMatch && results.length === 0
      ? findDidYouMean(index, normQuery, compactQuery)
      : !hasStrongMatch && results.length > 0 && results[0].matchType.startsWith('fuzzy')
      ? results[0].matchedAlias ?? results[0].company.companyName
      : null;

  return {
    results,
    isTooShort: false,
    isLongQuery,
    hasQuery: true,
    didYouMean,
  };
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
