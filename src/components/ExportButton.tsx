import { Check, ChevronDown, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Company } from '../types/company';
import { downloadCompaniesCsv } from '../utils/csvExport';

interface ExportButtonProps {
  allCompanies: Company[];
  filteredCompanies: Company[];
  hasFilteredSubset: boolean;
}

export function ExportButton({
  allCompanies,
  filteredCompanies,
  hasFilteredSubset,
}: ExportButtonProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const triggerExport = (companiesToExport: Company[], filename: string, label: string) => {
    downloadCompaniesCsv(companiesToExport, filename);
    setMenuOpen(false);
    setConfirmation(`Exported ${companiesToExport.length} ${label}`);
    window.setTimeout(() => setConfirmation(null), 3500);
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-2">
      {confirmation && (
        <span
          role="status"
          className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-1.5 text-xs font-medium text-[#15803D]"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {confirmation}
        </span>
      )}

      <div className="inline-flex rounded-lg shadow-2xs">
        <button
          type="button"
          onClick={() =>
            triggerExport(
              allCompanies,
              'filesure-company-directory.csv',
              'companies (full directory)'
            )
          }
          className={`inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-sm font-medium text-[#172033] border border-[#CBD5E1] hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            hasFilteredSubset ? 'rounded-l-lg border-r-0' : 'rounded-lg'
          }`}
        >
          <Download className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <span>Download CSV</span>
        </button>

        {hasFilteredSubset && (
          <button
            type="button"
            aria-label="Choose CSV export scope"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-r-lg border border-[#CBD5E1] bg-white px-2 text-[#64748B] hover:bg-[#F7F9FC] hover:text-[#172033] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {menuOpen && hasFilteredSubset && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1.5 w-64 rounded-xl border border-[#E5EAF1] bg-white p-1.5 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() =>
              triggerExport(
                allCompanies,
                'filesure-company-directory.csv',
                'companies (full directory)'
              )
            }
            className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#F7F9FC] transition-colors"
          >
            <span className="text-sm font-medium text-[#172033]">
              All {allCompanies.length} companies
            </span>
            <span className="text-xs text-[#64748B]">
              Default complete directory export
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() =>
              triggerExport(
                filteredCompanies,
                'filesure-filtered-companies.csv',
                'matching companies'
              )
            }
            className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-[#F7F9FC] transition-colors"
          >
            <span className="text-sm font-medium text-[#172033]">
              Current results ({filteredCompanies.length})
            </span>
            <span className="text-xs text-[#64748B]">
              Export only filtered search results
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
