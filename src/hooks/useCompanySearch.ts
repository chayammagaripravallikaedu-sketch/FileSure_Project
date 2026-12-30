import { useEffect, useMemo, useState } from 'react';
import companiesData from '../data/companies.json';
import supplementaryData from '../data/supplementaryCompanies.json';
import type {
  Company,
  CompanyStatus,
  SearchFilters,
  SearchResultItem,
  SearchScope,
  SortOption,
} from '../types/company';
import {
  createCompanySearchIndex,
  filterSearchResults,
  searchCompanies,
  sortSearchResults,
} from '../utils/fuzzySearch';

export const ASSESSMENT_COMPANIES: Company[] = (companiesData as Company[]).map(
  (c) => ({ ...c, dataSource: 'assessment' })
);

export const SUPPLEMENTARY_COMPANIES: Company[] = (
  supplementaryData as Company[]
).map((c) => ({ ...c, dataSource: 'supplementary' }));

export const ALL_COMPANIES: Company[] = [
  ...ASSESSMENT_COMPANIES,
  ...SUPPLEMENTARY_COMPANIES,
];

export const ALL_STATUSES: CompanyStatus[] = [
  'Active',
  'Inactive',
  'Under Process of Strike Off',
  'Strike Off',
  'Dormant',
];

export const PREFERRED_STATE_ORDER = [
  'Andhra Pradesh',
  'Telangana',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'Kerala',
  'Rajasthan',
  'West Bengal',
  'Uttar Pradesh',
  'Madhya Pradesh',
];

export function useCompanySearch() {
  const [scope, setScope] = useState<SearchScope>('assessment');
  const [inputQuery, setInputQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    states: [],
    statuses: [],
  });
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [browseAll, setBrowseAll] = useState(false);
  const [compareList, setCompareList] = useState<Company[]>([]);

  // Debounce typing by 120ms for smooth responsiveness
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputQuery);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [inputQuery]);

  // Build separate indexes once so assessment search is completely isolated from supplementary records
  const assessmentIndex = useMemo(
    () => createCompanySearchIndex(ASSESSMENT_COMPANIES),
    []
  );
  const allIndex = useMemo(
    () => createCompanySearchIndex(ALL_COMPANIES),
    []
  );

  const activeCompanies =
    scope === 'assessment' ? ASSESSMENT_COMPANIES : ALL_COMPANIES;
  const activeIndex = scope === 'assessment' ? assessmentIndex : allIndex;

  // Dynamic directory statistics for the active scope
  const directoryStats = useMemo(() => {
    const activeCount = activeCompanies.filter(
      (c) => c.status === 'Active'
    ).length;
    const statesCount = new Set(activeCompanies.map((c) => c.state)).size;
    const withPreviousNames = activeCompanies.filter(
      (c) => c.previousNames.length > 0
    ).length;
    return {
      total: activeCompanies.length,
      activeCount,
      statesCount,
      withPreviousNames,
      assessmentTotal: ASSESSMENT_COMPANIES.length,
      supplementaryTotal: SUPPLEMENTARY_COMPANIES.length,
    };
  }, [activeCompanies]);

  // Derive available states dynamically from active scope, sorted with preferred order first
  const availableStates = useMemo(() => {
    const stateSet = new Set(activeCompanies.map((c) => c.state));
    return Array.from(stateSet).sort((a, b) => {
      const idxA = PREFERRED_STATE_ORDER.indexOf(a);
      const idxB = PREFERRED_STATE_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [activeCompanies]);

  const hasActiveFilters =
    filters.states.length > 0 || filters.statuses.length > 0;

  const searchOutcome = useMemo(
    () => searchCompanies(activeIndex, debouncedQuery),
    [activeIndex, debouncedQuery]
  );

  // Instant autocomplete suggestions based on current inputQuery
  const autocompleteOutcome = useMemo(
    () => searchCompanies(activeIndex, inputQuery),
    [activeIndex, inputQuery]
  );

  const suggestions = useMemo(
    () =>
      autocompleteOutcome.hasQuery && !autocompleteOutcome.isTooShort
        ? autocompleteOutcome.results.slice(0, 6)
        : [],
    [autocompleteOutcome]
  );

  // Check if a zero-result query in Assessment Directory matches a supplementary record
  const supplementarySuggestionCount = useMemo(() => {
    if (
      scope !== 'assessment' ||
      !searchOutcome.hasQuery ||
      searchOutcome.isTooShort ||
      searchOutcome.results.length > 0
    ) {
      return 0;
    }
    const allHits = searchCompanies(allIndex, debouncedQuery).results;
    return allHits.filter((r) => r.company.dataSource === 'supplementary').length;
  }, [scope, searchOutcome, allIndex, debouncedQuery]);

  // Base items: if user entered a query, use search results; if no query but filters or browseAll are active, show matching records
  const baseResults: SearchResultItem[] = useMemo(() => {
    if (searchOutcome.hasQuery) {
      return searchOutcome.results;
    }
    if (hasActiveFilters || browseAll) {
      return activeCompanies.map((company) => ({
        company,
        score: 0,
        matchType: 'none' as const,
      }));
    }
    return [];
  }, [searchOutcome, hasActiveFilters, browseAll, activeCompanies]);

  const unfilteredMatchCount = searchOutcome.hasQuery
    ? searchOutcome.results.length
    : activeCompanies.length;

  const filteredResults = useMemo(
    () => filterSearchResults(baseResults, filters),
    [baseResults, filters]
  );

  // Only show a spelling suggestion if it actually yields results under the active scope & filters
  const filteredDidYouMean = useMemo(() => {
    const candidate = searchOutcome.didYouMean;
    if (!candidate) return null;
    if (!hasActiveFilters) return candidate;
    const candidateResults = searchCompanies(activeIndex, candidate).results;
    return filterSearchResults(candidateResults, filters).length > 0
      ? candidate
      : null;
  }, [searchOutcome.didYouMean, hasActiveFilters, activeIndex, filters]);

  const sortedResults = useMemo(() => {
    const effectiveSort =
      !searchOutcome.hasQuery && sortBy === 'relevance' ? 'name-asc' : sortBy;
    return sortSearchResults(filteredResults, effectiveSort);
  }, [filteredResults, sortBy, searchOutcome.hasQuery]);

  const submitSearchNow = (explicitQuery?: string) => {
    if (explicitQuery !== undefined) {
      setInputQuery(explicitQuery);
      setDebouncedQuery(explicitQuery);
    } else {
      setDebouncedQuery(inputQuery);
    }
  };

  const applyQuickSearch = (query: string, targetScope?: SearchScope) => {
    if (targetScope) setScope(targetScope);
    setInputQuery(query);
    setDebouncedQuery(query);
  };

  const clearQuery = () => {
    setInputQuery('');
    setDebouncedQuery('');
  };

  const toggleStateFilter = (state: string) => {
    setFilters((prev) => ({
      ...prev,
      states: prev.states.includes(state)
        ? prev.states.filter((s) => s !== state)
        : [...prev.states, state],
    }));
  };

  const toggleStatusFilter = (status: CompanyStatus) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  const clearFilters = () => {
    setFilters({ states: [], statuses: [] });
  };

  const clearAll = () => {
    clearQuery();
    clearFilters();
    setBrowseAll(false);
    setSortBy('relevance');
  };

  const toggleCompare = (company: Company) => {
    setCompareList((prev) => {
      if (prev.some((c) => c.id === company.id)) {
        return prev.filter((c) => c.id !== company.id);
      }
      if (prev.length >= 2) {
        return [prev[1], company];
      }
      return [...prev, company];
    });
  };

  const clearCompare = () => setCompareList([]);

  return {
    scope,
    setScope,
    activeCompanies,
    assessmentCompanies: ASSESSMENT_COMPANIES,
    supplementaryCompanies: SUPPLEMENTARY_COMPANIES,
    allCompanies: ALL_COMPANIES,
    totalCount: activeCompanies.length,
    directoryStats,
    inputQuery,
    setInputQuery,
    debouncedQuery,
    submitSearchNow,
    applyQuickSearch,
    clearQuery,
    filters,
    toggleStateFilter,
    toggleStatusFilter,
    clearFilters,
    clearAll,
    hasActiveFilters,
    sortBy,
    setSortBy,
    availableStates,
    availableStatuses: ALL_STATUSES,
    results: sortedResults,
    unfilteredMatchCount,
    browseAll,
    setBrowseAll,
    suggestions,
    didYouMean: filteredDidYouMean,
    isLongQuery: searchOutcome.isLongQuery,
    supplementarySuggestionCount,
    isTooShort: searchOutcome.isTooShort,
    hasQuery: searchOutcome.hasQuery,
    compareList,
    toggleCompare,
    clearCompare,
  };
}
