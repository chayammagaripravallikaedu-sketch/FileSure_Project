import { ArrowRightLeft, X } from 'lucide-react';
import { useState } from 'react';
import { CompanyCard } from '../components/CompanyCard';
import { CompanyCompareModal } from '../components/CompanyCompareModal';
import { CompanyDetails } from '../components/CompanyDetails';
import { CompanyTable } from '../components/CompanyTable';
import { EmptyState } from '../components/EmptyState';
import { FilterPanel } from '../components/FilterPanel';
import { Header } from '../components/Header';
import { InfoModal } from '../components/InfoModal';
import { SearchBar } from '../components/SearchBar';
import { SearchSummary } from '../components/SearchSummary';
import { useCompanySearch } from '../hooks/useCompanySearch';
import type { Company } from '../types/company';

export function CompanySearchPage() {
  const {
    scope,
    setScope,
    activeCompanies,
    totalCount,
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
    availableStatuses,
    results,
    unfilteredMatchCount,
    browseAll,
    setBrowseAll,
    suggestions,
    didYouMean,
    isLongQuery,
    supplementarySuggestionCount,
    isTooShort,
    hasQuery,
    compareList,
    toggleCompare,
    clearCompare,
  } = useCompanySearch();

  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'about' | 'help' | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(50);

  const filteredCompanies = results.map((r) => r.company);
  const visibleResults = results.slice(0, visibleLimit);
  const remainingCount = Math.max(0, results.length - visibleResults.length);

  let emptyVariant: 'initial' | 'too-short' | 'no-results' | 'filter-empty' | null =
    null;
  if (isTooShort) {
    emptyVariant = 'too-short';
  } else if (!hasQuery && !hasActiveFilters && !browseAll) {
    emptyVariant = 'initial';
  } else if (results.length === 0) {
    emptyVariant =
      hasActiveFilters && (!hasQuery || unfilteredMatchCount > 0)
        ? 'filter-empty'
        : 'no-results';
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#172033]">
      <Header
        onNavigateSearch={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAbout={() => setInfoModal('about')}
        onOpenHelp={() => setInfoModal('help')}
      />

      {/* Hero Section */}
      <section className="border-b border-[#E5EAF1] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-[#14243A] sm:text-4xl">
              Find the right company. Faster.
            </h1>
            <p className="mt-2.5 text-base text-[#64748B] sm:text-lg">
              Search India&apos;s company and LLP records using registered names,
              previous names, or company identification numbers.
            </p>
          </div>

          {/* Search Scope Selector */}
          <div className="mt-5 flex justify-center">
            <div
              role="group"
              aria-label="Search directory scope"
              className="inline-flex rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-1"
            >
              <button
                type="button"
                aria-pressed={scope === 'assessment'}
                onClick={() => setScope('assessment')}
                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  scope === 'assessment'
                    ? 'bg-white text-[#14243A] shadow-xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                Assessment Directory ({directoryStats.assessmentTotal})
              </button>
              <button
                type="button"
                aria-pressed={scope === 'all'}
                onClick={() => setScope('all')}
                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  scope === 'all'
                    ? 'bg-white text-[#1D4ED8] shadow-xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                All Companies ({directoryStats.assessmentTotal + directoryStats.supplementaryTotal})
              </button>
            </div>
          </div>

          <div className="mt-5">
            <SearchBar
              value={inputQuery}
              onChange={setInputQuery}
              onSubmit={submitSearchNow}
              onClear={clearQuery}
              suggestions={suggestions}
              onSelectSuggestion={(company) => {
                setSelectedCompany(company);
              }}
              isLongQuery={isLongQuery}
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <FilterPanel
            filters={filters}
            availableStates={availableStates}
            availableStatuses={availableStatuses}
            onToggleState={toggleStateFilter}
            onToggleStatus={toggleStatusFilter}
            onResetFilters={clearFilters}
          />

          <div className="min-w-0 flex-1">
            <SearchSummary
              matchingCount={results.length}
              totalCount={totalCount}
              hasQuery={hasQuery}
              scope={scope}
              filters={filters}
              sortBy={sortBy}
              didYouMean={didYouMean}
              onSelectDidYouMean={(s) => applyQuickSearch(s, scope)}
              onSortChange={setSortBy}
              onRemoveState={toggleStateFilter}
              onRemoveStatus={toggleStatusFilter}
              onClearAllFilters={clearAll}
              allCompanies={activeCompanies}
              filteredCompanies={filteredCompanies}
            />

            {emptyVariant ? (
              <EmptyState
                variant={emptyVariant}
                query={debouncedQuery || inputQuery}
                scope={scope}
                stats={directoryStats}
                didYouMean={didYouMean}
                supplementarySuggestionCount={supplementarySuggestionCount}
                unfilteredMatchCount={unfilteredMatchCount}
                onQuickSearch={applyQuickSearch}
                onBrowseAll={() => setBrowseAll(true)}
                onSwitchToAllScope={() => setScope('all')}
                onClearSearch={clearQuery}
                onResetFilters={clearFilters}
              />
            ) : (
              <>
                <CompanyTable
                  results={visibleResults}
                  query={debouncedQuery}
                  onSelectCompany={setSelectedCompany}
                  compareList={compareList}
                  onToggleCompare={toggleCompare}
                />

                <div className="space-y-3 md:hidden">
                  {visibleResults.map((item) => (
                    <CompanyCard
                      key={item.company.id}
                      item={item}
                      query={debouncedQuery}
                      onSelect={setSelectedCompany}
                      isCompared={compareList.some((c) => c.id === item.company.id)}
                      onToggleCompare={toggleCompare}
                    />
                  ))}
                </div>

                {remainingCount > 0 && (
                  <div className="mt-4 flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + 50)}
                      className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#172033] hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      Show {Math.min(50, remainingCount)} more ({visibleResults.length} of {results.length} displayed)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Lightweight Floating Compare Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[#CBD5E1] bg-[#14243A] px-4 py-2.5 text-sm text-white shadow-xl max-w-[95vw]">
          <ArrowRightLeft className="h-4 w-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
          <span className="truncate">
            {compareList.length === 1
              ? `1 selected: ${compareList[0].companyName}`
              : `${compareList.length} companies selected`}
          </span>
          {compareList.length === 2 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              Compare
            </button>
          )}
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear comparison selection"
            className="rounded p-1 text-[#94A3B8] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Footer with required disclaimer */}
      <footer className="border-t border-[#E5EAF1] bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#64748B] sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>
            Demonstration dataset containing fictional company records. Not
            official MCA data.
            {scope === 'all' &&
              ` Includes ${directoryStats.supplementaryTotal} supplementary public-source records.`}
          </p>
          <p className="font-medium text-[#475569]">
            FileSure Corporate Registry Search · {directoryStats.assessmentTotal}{' '}
            assessment + {directoryStats.supplementaryTotal} supplementary
          </p>
        </div>
      </footer>

      <CompanyDetails
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
      />

      <CompanyCompareModal
        companies={compareOpen ? compareList : []}
        onClose={() => setCompareOpen(false)}
        onRemove={toggleCompare}
      />

      <InfoModal mode={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}
