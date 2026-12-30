import { Search, Sparkles, X } from 'lucide-react';
import type { FormEvent } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
}: SearchBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full max-w-3xl mx-auto">
      <div className="relative flex items-center">
        <label htmlFor="company-search-input" className="sr-only">
          Search by company name, previous name or CIN
        </label>
        <div className="pointer-events-none absolute left-4 flex items-center text-[#64748B]">
          <Search className="h-5 w-5" aria-hidden="true" />
        </div>
        <input
          id="company-search-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by company name, previous name or CIN..."
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
          className="h-13 sm:h-14 w-full rounded-xl border border-[#CBD5E1] bg-white pl-12 pr-24 sm:pr-32 text-base text-[#172033] placeholder:text-[#94A3B8] shadow-sm transition-all focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/12"
        />
        <div className="absolute right-2 flex items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear search query"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white shadow-xs hover:bg-[#1D4ED8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            Search
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs sm:text-sm text-[#64748B]">
        <Sparkles className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
        <span>Tip: You can search even if you don&apos;t know the exact spelling.</span>
      </div>
    </form>
  );
}
