import { ArrowUpDown, X } from 'lucide-react';
import type {
  Company,
  CompanyStatus,
  SearchFilters,
  SearchScope,
  SortOption,
} from '../types/company';
import { ExportButton } from './ExportButton';

interface SearchSummaryProps {
  matchingCount: number;
  totalCount: number;
  hasQuery: boolean;
  scope: SearchScope;
  filters: SearchFilters;
  sortBy: SortOption;
  didYouMean?: string | null;
  onSelectDidYouMean?: (suggestion: string) => void;
  onSortChange: (sort: SortOption) => void;
  onRemoveState: (state: string) => void;
  onRemoveStatus: (status: CompanyStatus) => void;
  onClearAllFilters: () => void;
  allCompanies: Company[];
  filteredCompanies: Company[];
}

export function SearchSummary({
  matchingCount,
  totalCount,
  hasQuery,
  scope,
  filters,
  sortBy,
  didYouMean,
  onSelectDidYouMean,
  onSortChange,
  onRemoveState,
  onRemoveStatus,
  onClearAllFilters,
  allCompanies,
  filteredCompanies,
}: SearchSummaryProps) {
  const hasFilters = filters.states.length > 0 || filters.statuses.length > 0;
  const hasFilteredSubset =
    (hasQuery || hasFilters) && filteredCompanies.length > 0;

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex flex-wrap items-center gap-2 text-sm text-[#64748B]"
        >
          <span>
            Showing{' '}
            <strong className="font-semibold text-[#172033]">
              {matchingCount}
            </strong>{' '}
            of{' '}
            <strong className="font-semibold text-[#172033]">
              {totalCount}
            </strong>{' '}
            {scope === 'assessment' ? 'assessment companies' : 'companies'}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onClearAllFilters}
              className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
            >
              Clear all filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <ArrowUpDown
              className="h-3.5 w-3.5 text-[#64748B]"
              aria-hidden="true"
            />
            <label htmlFor="sort-select" className="sr-only">
              Sort results by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="name-asc">Name (A → Z)</option>
              <option value="name-desc">Name (Z → A)</option>
              <option value="date-desc">Incorporation (Newest)</option>
              <option value="date-asc">Incorporation (Oldest)</option>
            </select>
          </div>

          <ExportButton
            allCompanies={allCompanies}
            filteredCompanies={filteredCompanies}
            hasFilteredSubset={hasFilteredSubset}
          />
        </div>
      </div>

      {/* Inline Did You Mean for weak fuzzy matches */}
      {didYouMean && onSelectDidYouMean && matchingCount > 0 && (
        <p className="text-xs text-[#64748B]">
          Did you mean:{' '}
          <button
            type="button"
            onClick={() => onSelectDidYouMean(didYouMean)}
            className="font-semibold text-[#2563EB] underline hover:text-[#1D4ED8]"
          >
            {didYouMean}
          </button>
          ?
        </p>
      )}

      {/* Active filter chips */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.statuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onRemoveStatus(status)}
              className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#1E40AF] hover:bg-[#DBEAFE] transition-colors"
            >
              <span>Status: {status}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
          {filters.states.map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => onRemoveState(state)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5EAF1] bg-white px-2.5 py-0.5 text-xs font-medium text-[#334155] hover:bg-[#F7F9FC] transition-colors"
            >
              <span>State: {state}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
