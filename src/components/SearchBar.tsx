import { Search, Sparkles, X } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { Company, SearchResultItem } from '../types/company';
import { MATCH_LABELS } from '../utils/fuzzySearch';
import { MAX_QUERY_LENGTH } from '../utils/normalization';
import { HighlightText } from './HighlightText';
import { SourceBadge } from './SourceBadge';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (explicitQuery?: string) => void;
  onClear: () => void;
  suggestions: SearchResultItem[];
  onSelectSuggestion: (company: Company) => void;
  isLongQuery?: boolean;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  suggestions,
  onSelectSuggestion,
  isLongQuery = false,
}: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const showDropdown = isOpen && value.trim().length >= 2 && suggestions.length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (showDropdown && activeIndex >= 0 && suggestions[activeIndex]) {
      const picked = suggestions[activeIndex].company;
      setIsOpen(false);
      setActiveIndex(-1);
      onSelectSuggestion(picked);
      return;
    }
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!showDropdown) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} role="search" className="relative">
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
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="search-suggestions-listbox"
            aria-activedescendant={
              showDropdown && activeIndex >= 0
                ? `suggestion-option-${activeIndex}`
                : undefined
            }
            value={value}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onChange(e.target.value);
              setIsOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search by company name, previous name or CIN"
            autoComplete="off"
            spellCheck={false}
            className="h-13 sm:h-14 w-full rounded-xl border border-[#CBD5E1] bg-white pl-12 pr-24 sm:pr-32 text-base text-[#172033] placeholder:text-[#94A3B8] shadow-sm transition-all focus:border-[#2563EB] focus:outline-none focus:ring-4 focus:ring-[#2563EB]/12"
          />
          <div className="absolute right-2 flex items-center gap-1.5">
            {value && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setIsOpen(false);
                  setActiveIndex(-1);
                }}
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

        {/* Autocomplete Dropdown */}
        {showDropdown && (
          <ul
            id="search-suggestions-listbox"
            role="listbox"
            aria-label="Company search suggestions"
            className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-[#E5EAF1] bg-white p-1.5 shadow-xl"
          >
            {suggestions.map((item, idx) => {
              const isActive = idx === activeIndex;
              const { company, matchType } = item;
              return (
                <li
                  key={company.id}
                  id={`suggestion-option-${idx}`}
                  role="option"
                  aria-selected={isActive}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      setIsOpen(false);
                      setActiveIndex(-1);
                      onSelectSuggestion(company);
                    }}
                    className={`flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      isActive ? 'bg-[#EFF6FF]' : 'hover:bg-[#F7F9FC]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#172033] break-words">
                        <HighlightText text={company.companyName} query={value} />
                      </span>
                      <SourceBadge source={company.dataSource} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#64748B]">
                      <span className="font-mono break-all">
                        <HighlightText text={company.cin} query={value} />
                      </span>
                      <span>{company.state}</span>
                      {matchType !== 'none' && (
                        <span className="text-[#2563EB] font-medium">
                          {MATCH_LABELS[matchType]}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </form>

      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>Tip: Search works with typos, abbreviations (Pvt Ltd, TCS), previous names, or CIN.</span>
        </span>
      </div>

      {isLongQuery && (
        <p
          role="status"
          className="mt-2 text-center text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3 py-1.5"
        >
          Your query exceeds {MAX_QUERY_LENGTH} characters. Matching is using the first {MAX_QUERY_LENGTH} characters for performance while preserving your full input above.
        </p>
      )}
    </div>
  );
}
