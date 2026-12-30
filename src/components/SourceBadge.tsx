import type { DataSource } from '../types/company';

interface SourceBadgeProps {
  source?: DataSource;
}

export function SourceBadge({ source = 'assessment' }: SourceBadgeProps) {
  if (source === 'supplementary') {
    return (
      <span className="inline-flex items-center rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8] whitespace-nowrap">
        Supplementary Record
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B] whitespace-nowrap">
      Demo Record
    </span>
  );
}
