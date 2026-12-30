import { ChevronDown, ChevronUp, Filter, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { CompanyStatus, SearchFilters } from '../types/company';

interface FilterPanelProps {
  filters: SearchFilters;
  availableStates: string[];
  availableStatuses: CompanyStatus[];
  onToggleState: (state: string) => void;
  onToggleStatus: (status: CompanyStatus) => void;
  onResetFilters: () => void;
}

export function FilterPanel({
  filters,
  availableStates,
  availableStatuses,
  onToggleState,
  onToggleStatus,
  onResetFilters,
}: FilterPanelProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount = filters.states.length + filters.statuses.length;

  const filterContent = (
    <div className="space-y-6">
      {/* Status Filter */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Company Status
          </h3>
          {filters.statuses.length > 0 && (
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              {filters.statuses.length}
            </span>
          )}
        </div>
        <div className="space-y-1.5">
          {availableStatuses.map((status) => {
            const checked = filters.statuses.includes(status);
            return (
              <label
                key={status}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  checked
                    ? 'bg-[#EFF6FF] text-[#14243A] font-medium'
                    : 'text-[#334155] hover:bg-[#F7F9FC]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleStatus(status)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span className="leading-tight">{status}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#E5EAF1]" />

      {/* State Filter */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            State / UT
          </h3>
          {filters.states.length > 0 && (
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              {filters.states.length}
            </span>
          )}
        </div>
        <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
          {availableStates.map((state) => {
            const checked = filters.states.includes(state);
            return (
              <label
                key={state}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  checked
                    ? 'bg-[#EFF6FF] text-[#14243A] font-medium'
                    : 'text-[#334155] hover:bg-[#F7F9FC]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleState(state)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span className="leading-tight">{state}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <aside aria-label="Search filters" className="w-full lg:w-64 shrink-0">
      {/* Mobile collapsible header */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between rounded-xl border border-[#E5EAF1] bg-white px-4 py-3 text-sm font-semibold text-[#172033] shadow-2xs hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <span className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-xs font-semibold text-white">
                {activeCount}
              </span>
            )}
          </span>
          {mobileOpen ? (
            <ChevronUp className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
          )}
        </button>

        {mobileOpen && (
          <div className="mt-2 rounded-xl border border-[#E5EAF1] bg-white p-4 shadow-xs">
            {activeCount > 0 && (
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset filters
                </button>
              </div>
            )}
            {filterContent}
          </div>
        )}
      </div>

      {/* Desktop sticky sidebar */}
      <div className="hidden lg:block sticky top-22 rounded-xl border border-[#E5EAF1] bg-white p-5 shadow-2xs">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#172033]">Filters</h2>
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
        {filterContent}
      </div>
    </aside>
  );
}
