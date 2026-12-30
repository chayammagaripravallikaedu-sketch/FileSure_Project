import { useState } from 'react';
import { CompanyCard } from '../components/CompanyCard';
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
    allCompanies,
    totalCount,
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
    availableStatuses,
    results,
    isTooShort,
    hasQuery,
  } = useCompanySearch();

  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [infoModal, setInfoModal] = useState<'about' | 'help' | null>(null);

  const filteredCompanies = results.map((r) => r.company);

  let emptyVariant: 'initial' | 'too-short' | 'no-results' | 'filter-empty' | null =
    null;
  if (isTooShort) {
    emptyVariant = 'too-short';
  } else if (!hasQuery && !hasActiveFilters) {
    emptyVariant = 'initial';
  } else if (results.length === 0) {
    emptyVariant = hasActiveFilters && !hasQuery ? 'filter-empty' : 'no-results';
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
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-[#14243A] sm:text-4xl">
              Find the right company. Faster.
            </h1>
            <p className="mt-3 text-base text-[#64748B] sm:text-lg">
              Search India&apos;s company and LLP records using registered names,
              previous names, or company identification numbers.
            </p>
          </div>

          <div className="mt-7">
            <SearchBar
              value={inputQuery}
              onChange={setInputQuery}
              onSubmit={submitSearchNow}
              onClear={clearQuery}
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
              filters={filters}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onRemoveState={toggleStateFilter}
              onRemoveStatus={toggleStatusFilter}
              onClearAllFilters={clearAll}
              allCompanies={allCompanies}
              filteredCompanies={filteredCompanies}
            />

            {emptyVariant ? (
              <EmptyState
                variant={emptyVariant}
                query={debouncedQuery || inputQuery}
                onSelectExample={(example) => setInputQuery(example)}
                onClearSearch={clearQuery}
                onResetFilters={clearFilters}
              />
            ) : (
              <>
                <CompanyTable
                  results={results}
                  query={debouncedQuery}
                  onSelectCompany={setSelectedCompany}
                />

                <div className="space-y-3 md:hidden">
                  {results.map((item) => (
                    <CompanyCard
                      key={item.company.id}
                      item={item}
                      query={debouncedQuery}
                      onSelect={setSelectedCompany}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer with required disclaimer */}
      <footer className="border-t border-[#E5EAF1] bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[#64748B] sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>
            Demonstration dataset containing fictional company records. Not
            official MCA data.
          </p>
          <p className="font-medium text-[#475569]">
            FileSure Corporate Registry Search · {totalCount} records indexed
          </p>
        </div>
      </footer>

      <CompanyDetails
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
      />

      <InfoModal mode={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}
