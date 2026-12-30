import { useEffect, useMemo, useState } from 'react';
import companiesData from '../data/companies.json';
import type {
  Company,
  CompanyStatus,
  SearchFilters,
  SearchResultItem,
  SortOption,
} from '../types/company';
import {
  createCompanySearchIndex,
  filterSearchResults,
  searchCompanies,
  sortSearchResults,
} from '../utils/fuzzySearch';

const COMPANIES = companiesData as Company[];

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
  const [inputQuery, setInputQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    states: [],
    statuses: [],
  });
  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  // Debounce typing by 120ms for smooth responsiveness
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputQuery);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [inputQuery]);

  // Build search index once
  const searchIndex = useMemo(() => createCompanySearchIndex(COMPANIES), []);

  // Derive available states sorted with preferred states first
  const availableStates = useMemo(() => {
    const stateSet = new Set(COMPANIES.map((c) => c.state));
    return Array.from(stateSet).sort((a, b) => {
      const idxA = PREFERRED_STATE_ORDER.indexOf(a);
      const idxB = PREFERRED_STATE_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, []);

  const hasActiveFilters =
    filters.states.length > 0 || filters.statuses.length > 0;

  const searchOutcome = useMemo(
    () => searchCompanies(searchIndex, debouncedQuery),
    [searchIndex, debouncedQuery]
  );

  // Base items: if user entered a query, use search results; if no query but filters are active, search across all 600 companies
  const baseResults: SearchResultItem[] = useMemo(() => {
    if (searchOutcome.hasQuery) {
      return searchOutcome.results;
    }
    if (hasActiveFilters) {
      return COMPANIES.map((company) => ({
        company,
        score: 0,
        matchType: 'none' as const,
      }));
    }
    return [];
  }, [searchOutcome, hasActiveFilters]);

  const filteredResults = useMemo(
    () => filterSearchResults(baseResults, filters),
    [baseResults, filters]
  );

  const sortedResults = useMemo(() => {
    const effectiveSort =
      !searchOutcome.hasQuery && sortBy === 'relevance' ? 'name-asc' : sortBy;
    return sortSearchResults(filteredResults, effectiveSort);
  }, [filteredResults, sortBy, searchOutcome.hasQuery]);

  const submitSearchNow = () => {
    setDebouncedQuery(inputQuery);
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
    setSortBy('relevance');
  };

  return {
    allCompanies: COMPANIES,
    totalCount: COMPANIES.length,
    inputQuery,
    setInputQuery,
    debouncedQuery,
    submitSearchNow,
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
    isTooShort: searchOutcome.isTooShort,
    hasQuery: searchOutcome.hasQuery,
  };
}
