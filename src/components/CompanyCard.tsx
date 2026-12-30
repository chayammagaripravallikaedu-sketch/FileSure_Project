import { Building2, Calendar, ChevronRight, History, MapPin } from 'lucide-react';
import type { Company, SearchResultItem } from '../types/company';
import { formatDate } from '../utils/formatters';
import { HighlightText } from './HighlightText';
import { StatusBadge } from './StatusBadge';

interface CompanyCardProps {
  item: SearchResultItem;
  query: string;
  onSelect: (company: Company) => void;
}

export function CompanyCard({ item, query, onSelect }: CompanyCardProps) {
  const { company, matchedPreviousName } = item;

  return (
    <button
      type="button"
      onClick={() => onSelect(company)}
      className="w-full text-left rounded-xl border border-[#E5EAF1] bg-white p-4 shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-[#172033] leading-snug">
            <HighlightText text={company.companyName} query={query} />
          </h3>
          <p className="mt-1 font-mono text-xs text-[#64748B] break-all">
            <HighlightText text={company.cin} query={query} />
          </p>
        </div>
        <StatusBadge status={company.status} />
      </div>

      {company.previousNames.length > 0 && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#64748B]">
          <History
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
            aria-hidden="true"
          />
          <span>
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

      <div className="mt-2.5 flex items-center justify-end text-xs font-medium text-[#2563EB]">
        <span>View full record</span>
        <ChevronRight className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
      </div>
    </button>
  );
}
