import { ArrowRightLeft, Building2, Calendar, Check, ChevronRight, Copy, History, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { Company, SearchResultItem } from '../types/company';
import { formatDate } from '../utils/formatters';
import { MATCH_LABELS } from '../utils/fuzzySearch';
import { HighlightText } from './HighlightText';
import { SourceBadge } from './SourceBadge';
import { StatusBadge } from './StatusBadge';

interface CompanyCardProps {
  item: SearchResultItem;
  query: string;
  onSelect: (company: Company) => void;
  isCompared?: boolean;
  onToggleCompare?: (company: Company) => void;
}

export function CompanyCard({
  item,
  query,
  onSelect,
  isCompared = false,
  onToggleCompare,
}: CompanyCardProps) {
  const { company, matchType, matchedPreviousName } = item;
  const [copied, setCopied] = useState(false);
  const matchLabel = MATCH_LABELS[matchType];

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(company.cin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(company)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(company);
        }
      }}
      className="w-full text-left rounded-xl border border-[#E5EAF1] bg-white p-4 shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-[#172033] leading-snug break-words">
            <HighlightText text={company.companyName} query={query} />
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs text-[#64748B] break-all">
              <HighlightText text={company.cin} query={query} />
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy CIN for ${company.companyName}`}
              className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[11px] font-medium text-[#64748B] hover:bg-[#F1F5F9]"
            >
              {copied ? (
                <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        <StatusBadge status={company.status} />
      </div>

      {(company.dataSource === 'supplementary' || matchLabel) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {company.dataSource === 'supplementary' && (
            <SourceBadge source="supplementary" />
          )}
          {matchLabel && (
            <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
              {matchLabel}
            </span>
          )}
        </div>
      )}

      {company.previousNames.length > 0 && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#64748B]">
          <History
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
            aria-hidden="true"
          />
          <span className="break-words">
            Formerly:{' '}
            <HighlightText
              text={matchedPreviousName ?? company.previousNames[0]}
              query={query}
              className="text-[#334155]"
            />
          </span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1F5F9] pt-3 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
          {company.state}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
          {formatDate(company.incorporationDate)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Building2 className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
          {company.companyType} · {company.industry}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs font-medium">
        {onToggleCompare ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(company);
            }}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors ${
              isCompared
                ? 'bg-[#2563EB] text-white'
                : 'text-[#64748B] hover:bg-[#F1F5F9]'
            }`}
          >
            <ArrowRightLeft className="h-3 w-3" aria-hidden="true" />
            <span>{isCompared ? 'Selected' : 'Compare'}</span>
          </button>
        ) : (
          <span />
        )}
        <span className="inline-flex items-center text-[#2563EB]">
          <span>View full record</span>
          <ChevronRight className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
