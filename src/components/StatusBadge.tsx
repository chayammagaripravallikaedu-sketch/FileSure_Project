import type { CompanyStatus } from '../types/company';

interface StatusBadgeProps {
  status: CompanyStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<CompanyStatus, { container: string; dot: string }> = {
  Active: {
    container: 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]',
    dot: 'bg-[#15803D]',
  },
  Inactive: {
    container: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    dot: 'bg-[#64748B]',
  },
  'Under Process of Strike Off': {
    container: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dot: 'bg-[#D97706]',
  },
  'Strike Off': {
    container: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
    dot: 'bg-[#EA580C]',
  },
  Dormant: {
    container: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
    dot: 'bg-[#94A3B8]',
  },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const styles = STATUS_STYLES[status];
  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${sizeClasses} ${styles.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}
