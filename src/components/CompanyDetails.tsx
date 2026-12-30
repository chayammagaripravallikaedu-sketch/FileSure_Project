import {
  Building2,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  History,
  IndianRupee,
  Landmark,
  MapPin,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Company } from '../types/company';
import {
  formatCompactINR,
  formatCurrencyINR,
  formatDate,
} from '../utils/formatters';
import { SourceBadge } from './SourceBadge';
import { StatusBadge } from './StatusBadge';

interface CompanyDetailsProps {
  company: Company | null;
  onClose: () => void;
}

export function CompanyDetails({ company, onClose }: CompanyDetailsProps) {
  const [copiedCin, setCopiedCin] = useState(false);

  useEffect(() => {
    if (!company) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [company, onClose]);

  if (!company) return null;

  const handleCopyCin = async () => {
    try {
      await navigator.clipboard.writeText(company.cin);
      setCopiedCin(true);
      window.setTimeout(() => setCopiedCin(false), 2000);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243A]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-details-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5EAF1] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E5EAF1] bg-white px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={company.status} size="md" />
              <SourceBadge source={company.dataSource} />
              <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-xs font-medium text-[#475569]">
                ID #{company.id}
              </span>
            </div>
            <h2
              id="company-details-title"
              className="mt-2.5 text-xl font-bold text-[#14243A] leading-snug break-words"
            >
              {company.companyName}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm text-[#475569] break-all">
                {company.cin}
              </span>
              <button
                type="button"
                onClick={handleCopyCin}
                className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF1] bg-[#F7F9FC] px-2 py-0.5 text-xs font-medium text-[#475569] hover:bg-[#EEF2F8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {copiedCin ? (
                  <>
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                    <span className="text-[#15803D]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy CIN</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close company details"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 px-6 py-5">
          {/* Key Metadata Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                Company Classification
              </div>
              <div className="mt-1 text-sm font-semibold text-[#172033]">
                {company.companyType}
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                Industry: {company.industry}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Jurisdiction &amp; ROC
              </div>
              <div className="mt-1 text-sm font-semibold text-[#172033]">
                {company.state}
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                {company.roc}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Date of Incorporation
              </div>
              <div className="mt-1 text-sm font-semibold text-[#172033]">
                {formatDate(company.incorporationDate)}
              </div>
              <div className="text-xs font-mono text-[#64748B] mt-0.5">
                {company.incorporationDate}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                Registration Status
              </div>
              <div className="mt-1 text-sm font-semibold text-[#172033]">
                {company.status}
              </div>
              <div className="text-xs text-[#64748B] mt-0.5">
                Registrar of Companies record
              </div>
            </div>
          </div>

          {/* Capital Structure */}
          <div>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
              Capital Structure
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5EAF1] p-3.5">
                <div className="text-xs text-[#64748B]">Authorized Capital</div>
                <div className="mt-1 text-base font-bold text-[#14243A]">
                  {formatCurrencyINR(company.authorizedCapital)}
                </div>
                <div className="text-xs text-[#64748B]">
                  {formatCompactINR(company.authorizedCapital)}
                </div>
              </div>
              <div className="rounded-xl border border-[#E5EAF1] p-3.5">
                <div className="text-xs text-[#64748B]">Paid-Up Capital</div>
                <div className="mt-1 text-base font-bold text-[#14243A]">
                  {formatCurrencyINR(company.paidUpCapital)}
                </div>
                <div className="text-xs text-[#64748B]">
                  {formatCompactINR(company.paidUpCapital)}
                </div>
              </div>
            </div>
          </div>

          {/* Verified Brand Aliases (if present) */}
          {company.aliases && company.aliases.length > 0 && (
            <div>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Brand Names &amp; Aliases
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {company.aliases.map((alias) => (
                  <span
                    key={alias}
                    className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#1E40AF]"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Previous Names */}
          <div>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              Historical Names
            </h3>
            {company.previousNames.length > 0 ? (
              <ul className="space-y-1.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] p-3.5">
                {company.previousNames.map((prevName, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-[#334155]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8] shrink-0" aria-hidden="true" />
                    <span>{prevName}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#64748B]">
                No previous registered names on record.
              </p>
            )}
          </div>

          {/* Source Transparency */}
          {company.dataSource === 'supplementary' ? (
            <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-3 text-xs text-[#1E3A8A] space-y-1.5">
              <p className="font-semibold">
                Supplementary Record (Verified {company.verifiedDate ?? '2026-12-30'})
              </p>
              {company.sourceNote && <p>{company.sourceNote}</p>}
              {company.sourceUrls && company.sourceUrls.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                  {company.sourceUrls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline hover:text-[#1D4ED8]"
                    >
                      <span>{url.replace(/^https?:\/\/(www\.)?/, '')}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#3B82F6]">
                Added separately from the 600-record assessment dataset for evaluation convenience. Not an official MCA portal feed.
              </p>
            </div>
          ) : (
            <p className="rounded-lg bg-[#F7F9FC] border border-[#E5EAF1] px-3.5 py-2.5 text-xs text-[#64748B]">
              Demonstration dataset containing fictional company records. Not official MCA data.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
