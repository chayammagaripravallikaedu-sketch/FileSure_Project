import { ArrowRightLeft, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Company } from '../types/company';
import { formatCurrencyINR, formatDate } from '../utils/formatters';
import { SourceBadge } from './SourceBadge';
import { StatusBadge } from './StatusBadge';

interface CompanyCompareModalProps {
  companies: Company[];
  onClose: () => void;
  onRemove: (company: Company) => void;
}

export function CompanyCompareModal({
  companies,
  onClose,
  onRemove,
}: CompanyCompareModalProps) {
  useEffect(() => {
    if (companies.length < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [companies.length, onClose]);

  if (companies.length < 2) return null;

  const [left, right] = companies;

  const rows: Array<{
    label: string;
    leftValue: React.ReactNode;
    rightValue: React.ReactNode;
  }> = [
    {
      label: 'CIN',
      leftValue: <span className="font-mono text-xs break-all">{left.cin}</span>,
      rightValue: <span className="font-mono text-xs break-all">{right.cin}</span>,
    },
    {
      label: 'Status',
      leftValue: <StatusBadge status={left.status} />,
      rightValue: <StatusBadge status={right.status} />,
    },
    {
      label: 'Data Source',
      leftValue: <SourceBadge source={left.dataSource} />,
      rightValue: <SourceBadge source={right.dataSource} />,
    },
    {
      label: 'State',
      leftValue: left.state,
      rightValue: right.state,
    },
    {
      label: 'ROC',
      leftValue: left.roc,
      rightValue: right.roc,
    },
    {
      label: 'Incorporated',
      leftValue: formatDate(left.incorporationDate),
      rightValue: formatDate(right.incorporationDate),
    },
    {
      label: 'Company Type',
      leftValue: left.companyType,
      rightValue: right.companyType,
    },
    {
      label: 'Industry',
      leftValue: left.industry,
      rightValue: right.industry,
    },
    {
      label: 'Authorized Capital',
      leftValue: formatCurrencyINR(left.authorizedCapital),
      rightValue: formatCurrencyINR(right.authorizedCapital),
    },
    {
      label: 'Paid-Up Capital',
      leftValue: formatCurrencyINR(left.paidUpCapital),
      rightValue: formatCurrencyINR(right.paidUpCapital),
    },
    {
      label: 'Previous Names',
      leftValue: left.previousNames.length ? left.previousNames.join('; ') : 'None on record',
      rightValue: right.previousNames.length ? right.previousNames.join('; ') : 'None on record',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243A]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5EAF1] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5EAF1] bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h2 id="compare-modal-title" className="text-base font-bold text-[#14243A]">
              Compare Companies
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto p-6">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5EAF1]">
                <th className="w-36 pb-3 pr-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Field
                </th>
                <th className="pb-3 pr-3 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-[#14243A]">{left.companyName}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(left)}
                      aria-label={`Remove ${left.companyName} from comparison`}
                      className="rounded p-0.5 text-[#94A3B8] hover:text-[#172033]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </th>
                <th className="pb-3 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-[#14243A]">{right.companyName}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(right)}
                      aria-label={`Remove ${right.companyName} from comparison`}
                      className="rounded p-0.5 text-[#94A3B8] hover:text-[#172033]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 pr-3 text-xs font-medium text-[#64748B] align-top">
                    {row.label}
                  </td>
                  <td className="py-2.5 pr-3 text-[#172033] align-top">
                    {row.leftValue}
                  </td>
                  <td className="py-2.5 text-[#172033] align-top">
                    {row.rightValue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
