import { ChevronRight, History } from 'lucide-react';
import type { Company, SearchResultItem } from '../types/company';
import { formatDate } from '../utils/formatters';
import { HighlightText } from './HighlightText';
import { StatusBadge } from './StatusBadge';

interface CompanyTableProps {
  results: SearchResultItem[];
  query: string;
  onSelectCompany: (company: Company) => void;
}

export function CompanyTable({
  results,
  query,
  onSelectCompany,
}: CompanyTableProps) {
  return (
    <div className="hidden md:block overflow-hidden rounded-xl border border-[#E5EAF1] bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5EAF1] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <th scope="col" className="px-4 py-3">
                Company &amp; CIN
              </th>
              <th scope="col" className="px-4 py-3">
                State
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Incorporated
              </th>
              <th scope="col" className="px-4 py-3">
                Type &amp; Industry
              </th>
              <th scope="col" className="w-10 px-3 py-3">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF1] text-sm">
            {results.map(({ company, matchedPreviousName }) => (
              <tr
                key={company.id}
                onClick={() => onSelectCompany(company)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCompany(company);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${company.companyName}`}
                className="group cursor-pointer transition-colors hover:bg-[#F7F9FC] focus:outline-none focus-visible:bg-[#EFF6FF]"
              >
                <td className="px-4 py-3.5 align-top">
                  <div className="font-semibold text-[#172033] group-hover:text-[#2563EB] transition-colors">
                    <HighlightText text={company.companyName} query={query} />
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#64748B]">
                    <HighlightText text={company.cin} query={query} />
                  </div>
                  {company.previousNames.length > 0 && (
                    <div className="mt-1.5 flex items-start gap-1 text-xs text-[#64748B]">
                      <History
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                      <span>
                        Formerly:{' '}
                        <HighlightText
                          text={
                            matchedPreviousName ?? company.previousNames[0]
                          }
                          query={query}
                          className="text-[#475569]"
                        />
                        {company.previousNames.length > 1 &&
                          ` (+${company.previousNames.length - 1} more)`}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3.5 align-top whitespace-nowrap text-[#334155]">
                  {company.state}
                </td>
                <td className="px-4 py-3.5 align-top">
                  <StatusBadge status={company.status} />
                </td>
                <td className="px-4 py-3.5 align-top whitespace-nowrap text-[#475569]">
                  {formatDate(company.incorporationDate)}
                </td>
                <td className="px-4 py-3.5 align-top">
                  <div className="text-[#172033] font-medium">
                    {company.companyType}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    {company.industry}
                  </div>
                </td>
                <td className="px-3 py-3.5 align-middle text-right">
                  <ChevronRight
                    className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors"
                    aria-hidden="true"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
