import { ArrowRightLeft, Building2, FilterX, RotateCcw, Search, SearchX, Sparkles } from 'lucide-react';
import type { SearchScope } from '../types/company';

interface DirectoryStats {
  total: number;
  activeCount: number;
  statesCount: number;
  withPreviousNames: number;
  assessmentTotal: number;
  supplementaryTotal: number;
}

interface EmptyStateProps {
  variant: 'initial' | 'too-short' | 'no-results' | 'filter-empty';
  query: string;
  scope: SearchScope;
  stats: DirectoryStats;
  didYouMean?: string | null;
  supplementarySuggestionCount?: number;
  unfilteredMatchCount?: number;
  onQuickSearch: (example: string, targetScope?: SearchScope) => void;
  onBrowseAll: () => void;
  onSwitchToAllScope: () => void;
  onClearSearch: () => void;
  onResetFilters: () => void;
}

const ASSESSMENT_EXAMPLES = [
  { label: 'Reliance Industries', type: 'Company Name' },
  { label: 'Tata Motor', type: 'Partial Name' },
  { label: 'ABC Technologies', type: 'Previous Name' },
  { label: 'Apex Infotech', type: 'Similar Names' },
  { label: 'L17110MH1973', type: 'Partial CIN' },
];

const FAMILIAR_SUPPLEMENTARY_EXAMPLES = [
  'FileSure',
  'Accenture',
  'Microsoft',
  'Infosys',
  'TCS',
  'Google',
  'Swiggy',
  'Zomato',
];

export function EmptyState({
  variant,
  query,
  scope,
  stats,
  didYouMean,
  supplementarySuggestionCount = 0,
  unfilteredMatchCount = 0,
  onQuickSearch,
  onBrowseAll,
  onSwitchToAllScope,
  onClearSearch,
  onResetFilters,
}: EmptyStateProps) {
  if (variant === 'initial') {
    return (
      <div className="space-y-4">
        {/* Dynamic Directory Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-3.5 shadow-2xs">
            <div className="text-xs font-medium text-[#64748B]">
              {scope === 'assessment' ? 'Assessment Records' : 'Total Companies'}
            </div>
            <div className="mt-1 text-xl font-bold text-[#14243A]">
              {stats.total}
            </div>
          </div>
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-3.5 shadow-2xs">
            <div className="text-xs font-medium text-[#64748B]">Active</div>
            <div className="mt-1 text-xl font-bold text-[#15803D]">
              {stats.activeCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-3.5 shadow-2xs">
            <div className="text-xs font-medium text-[#64748B]">States / UTs</div>
            <div className="mt-1 text-xl font-bold text-[#14243A]">
              {stats.statesCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#E5EAF1] bg-white p-3.5 shadow-2xs">
            <div className="text-xs font-medium text-[#64748B]">
              With Previous Names
            </div>
            <div className="mt-1 text-xl font-bold text-[#2563EB]">
              {stats.withPreviousNames}
            </div>
          </div>
        </div>

        {/* Main Empty Search Panel */}
        <div className="rounded-2xl border border-[#E5EAF1] bg-white px-6 py-10 text-center shadow-2xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Search className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#172033]">
            Search India&apos;s company records
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#64748B]">
            Enter a registered company name, previous name, abbreviation, or CIN
            to get started. Use the filters to browse by state or status.
          </p>

          {/* Assessment Examples */}
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Try Assessment Directory Examples ({stats.assessmentTotal} records)
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              {ASSESSMENT_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => onQuickSearch(ex.label, scope)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5EAF1] bg-[#F7F9FC] px-3.5 py-1.5 text-xs font-medium text-[#334155] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1E40AF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <span>{ex.label}</span>
                  <span className="text-[10px] text-[#94A3B8]">· {ex.type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Familiar Supplementary Companies Quick Search */}
          <div className="mt-6 border-t border-[#F1F5F9] pt-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Familiar Companies (switches to All Companies · +{stats.supplementaryTotal} verified records)
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              {FAMILIAR_SUPPLEMENTARY_EXAMPLES.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => onQuickSearch(name, 'all')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-medium text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <Building2 className="h-3 w-3" aria-hidden="true" />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={onBrowseAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#172033] hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <Building2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <span>Browse all {stats.total} companies</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'too-short') {
    return (
      <div className="rounded-2xl border border-[#E5EAF1] bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
          <Search className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#172033]">
          Enter at least 2 characters
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
          Single-character queries like &ldquo;{query.trim()}&rdquo; match too many
          records. Please type at least 2 characters of a company name, previous
          name, or CIN.
        </p>
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#172033] hover:bg-[#F7F9FC] transition-colors"
        >
          Clear Search
        </button>
      </div>
    );
  }

  if (variant === 'filter-empty') {
    return (
      <div className="rounded-2xl border border-[#E5EAF1] bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#D97706]">
          <FilterX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#172033]">
          {query.trim() && unfilteredMatchCount > 0
            ? `${unfilteredMatchCount} ${unfilteredMatchCount === 1 ? 'company' : 'companies'} excluded by filters`
            : 'No companies match the selected filters'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
          {query.trim() && unfilteredMatchCount > 0
            ? `Your search for "${query.trim()}" matches ${unfilteredMatchCount} ${unfilteredMatchCount === 1 ? 'company' : 'companies'} in this directory, but your active state or status filters hide them.`
            : 'Your current combination of state and status filters may be too restrictive. Reset filters to broaden your results.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Filters
          </button>
          {query.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#172033] hover:bg-[#F7F9FC] transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      </div>
    );
  }

  // 'no-results'
  return (
    <div className="rounded-2xl border border-[#E5EAF1] bg-white px-6 py-12 text-center shadow-2xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-[#172033] break-words">
        No companies found for &lsquo;{query.trim()}&rsquo;
      </h2>

      {supplementarySuggestionCount > 0 && (
        <div className="mx-auto mt-4 max-w-md rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-sm text-[#1E3A8A]">
          <p>
            <strong>{supplementarySuggestionCount}</strong> matching{' '}
            {supplementarySuggestionCount === 1 ? 'company is' : 'companies are'}{' '}
            available in the <strong>All Companies</strong> scope (verified
            supplementary records).
          </p>
          <button
            type="button"
            onClick={onSwitchToAllScope}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Search All Companies
          </button>
        </div>
      )}

      {didYouMean && (
        <p className="mt-3 text-sm text-[#475569]">
          Did you mean:{' '}
          <button
            type="button"
            onClick={() => onQuickSearch(didYouMean, scope)}
            className="font-semibold text-[#2563EB] underline hover:text-[#1D4ED8]"
          >
            {didYouMean}
          </button>
          ?
        </p>
      )}

      <p className="mx-auto mt-3 max-w-md text-xs text-[#64748B]">
        Not finding a company does not mean it does not legally exist — it may
        not be included in the current{' '}
        {scope === 'assessment' ? 'Assessment Directory' : 'directory'}.
      </p>

      <ul className="mx-auto mt-3 max-w-sm space-y-1 text-left text-sm text-[#64748B] list-disc list-inside">
        <li>Check the spelling of the company name.</li>
        <li>Try a shorter name or abbreviation.</li>
        <li>Search using the CIN or a previous company name.</li>
        <li>Clear restrictive filters and try again.</li>
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onClearSearch}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
        >
          Clear Search
        </button>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#172033] hover:bg-[#F7F9FC] transition-colors"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
