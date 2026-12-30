import { ArrowRightLeft, Check, ChevronRight, Copy, History, Tag } from 'lucide-react';
import { useState } from 'react';
import type { Company, SearchResultItem } from '../types/company';
import { formatDate } from '../utils/formatters';
import { MATCH_LABELS } from '../utils/fuzzySearch';
import { HighlightText } from './HighlightText';
import { SourceBadge } from './SourceBadge';
import { StatusBadge } from './StatusBadge';

interface CompanyTableProps {
  results: SearchResultItem[];
  query: string;
  onSelectCompany: (company: Company) => void;
  compareList: Company[];
  onToggleCompare: (company: Company) => void;
}

export function CompanyTable({
  results,
  query,
  onSelectCompany,
  compareList,
  onToggleCompare,
}: CompanyTableProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopyCin = async (e: React.MouseEvent, company: Company) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(company.cin);
      setCopiedId(company.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === company.id ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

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
              <th scope="col" className="w-20 px-3 py-3 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF1] text-sm">
            {results.map(({ company, matchType, matchedPreviousName, matchedAlias }) => {
              const isCompared = compareList.some((c) => c.id === company.id);
              const matchLabel = MATCH_LABELS[matchType];

              return (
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#172033] group-hover:text-[#2563EB] transition-colors">
                        <HighlightText text={company.companyName} query={query} />
                      </span>
                      {company.dataSource === 'supplementary' && (
                        <SourceBadge source="supplementary" />
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#64748B]">
                        <HighlightText text={company.cin} query={query} />
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleCopyCin(e, company)}
                        aria-label={`Copy CIN for ${company.companyName}`}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#64748B] hover:bg-[#E2E8F0]/70 hover:text-[#172033] transition-colors"
                      >
                        {copiedId === company.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                            <span className="text-[#15803D]">Copied</span>
                          </>
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                      {matchLabel && (
                        <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                          {matchLabel}
                        </span>
                      )}
                    </div>

                    {matchedAlias && matchType.includes('alias') && (
                      <div className="mt-1 flex items-center gap-1 text-xs text-[#64748B]">
                        <Tag className="h-3 w-3 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                        <span>
                          Brand / alias:{' '}
                          <HighlightText
                            text={matchedAlias}
                            query={query}
                            className="text-[#475569] font-medium"
                          />
                        </span>
                      </div>
                    )}

                    {company.previousNames.length > 0 && (
                      <div className="mt-1 flex items-start gap-1 text-xs text-[#64748B]">
                        <History
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                        <span>
                          Formerly:{' '}
                          <HighlightText
                            text={matchedPreviousName ?? company.previousNames[0]}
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
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCompare(company);
                        }}
                        aria-label={
                          isCompared
                            ? `Remove ${company.companyName} from comparison`
                            : `Compare ${company.companyName}`
                        }
                        title={isCompared ? 'Remove from comparison' : 'Select to compare'}
                        className={`rounded-lg p-1.5 transition-colors ${
                          isCompared
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#94A3B8] hover:bg-[#E2E8F0] hover:text-[#172033]'
                        }`}
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <ChevronRight
                        className="h-4 w-4 text-[#94A3B8] group-hover:text-[#2563EB] transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
