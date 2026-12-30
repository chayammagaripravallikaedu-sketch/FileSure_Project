import { FilterX, RotateCcw, Search, SearchX } from 'lucide-react';

interface EmptyStateProps {
  variant: 'initial' | 'too-short' | 'no-results' | 'filter-empty';
  query: string;
  onSelectExample: (example: string) => void;
  onClearSearch: () => void;
  onResetFilters: () => void;
}

const POPULAR_SEARCHES = [
  'Reliance Industries',
  'Tata Motor',
  'ABC Technologies',
  'Apex Infotech',
  'L17110MH1973',
];

export function EmptyState({
  variant,
  query,
  onSelectExample,
  onClearSearch,
  onResetFilters,
}: EmptyStateProps) {
  if (variant === 'initial') {
    return (
      <div className="rounded-2xl border border-[#E5EAF1] bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
          <Search className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#172033]">
          Search India&apos;s company records
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
          Enter a company name, previous name or CIN to get started. You can also
          use the filters on the left to browse by state or status.
        </p>

        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Try popular searches
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            {POPULAR_SEARCHES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => onSelectExample(example)}
                className="rounded-full border border-[#E5EAF1] bg-[#F7F9FC] px-3.5 py-1.5 text-xs font-medium text-[#334155] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1E40AF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {example}
              </button>
            ))}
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
          No companies match the selected filters
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
          Your current combination of state and status filters may be too
          restrictive. Reset filters to broaden your results.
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
      <ul className="mx-auto mt-3 max-w-sm space-y-1 text-left text-sm text-[#64748B] list-disc list-inside">
        <li>Check your spelling.</li>
        <li>Try fewer words.</li>
        <li>Search using the CIN.</li>
        <li>Remove filters and try again.</li>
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
