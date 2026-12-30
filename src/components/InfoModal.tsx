import { X } from 'lucide-react';
import { useEffect } from 'react';

interface InfoModalProps {
  mode: 'about' | 'help' | null;
  onClose: () => void;
}

export function InfoModal({ mode, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!mode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onClose]);

  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243A]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E5EAF1] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-4">
          <h2
            id="info-modal-title"
            className="text-lg font-bold text-[#14243A]"
          >
            {mode === 'about'
              ? 'About FileSure Company Search'
              : 'Search Tips & Help'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {mode === 'about' ? (
          <div className="mt-4 space-y-3 text-sm text-[#475569] leading-relaxed">
            <p>
              <strong className="text-[#172033]">FileSure</strong> is a modern
              Indian corporate registry search experience designed for legal,
              compliance, and finance teams to locate company records quickly
              and accurately.
            </p>
            <p>
              This application indexes 600 fictional demonstration company
              records with support for fuzzy name matching, historical company
              name lookups, CIN substring search, state and status filtering,
              and CSV export.
            </p>
            <p className="rounded-lg border border-[#E5EAF1] bg-[#F7F9FC] p-3 text-xs text-[#64748B]">
              Disclaimer: Demonstration dataset containing fictional company
              records. Not official MCA data.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-sm text-[#475569] leading-relaxed">
            <p className="font-medium text-[#172033]">
              How to get the best search results:
            </p>
            <ul className="space-y-2 list-disc list-inside">
              <li>
                <strong>Fuzzy Spelling:</strong> Minor typos like{' '}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-xs">
                  Relianc Industires
                </code>{' '}
                are automatically matched.
              </li>
              <li>
                <strong>Previous Names:</strong> Search by a company&apos;s
                former name (e.g.,{' '}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-xs">
                  ABC Technologies
                </code>
                ) to find its current entity.
              </li>
              <li>
                <strong>Partial CIN:</strong> Enter any part of a 21-character
                CIN (e.g.,{' '}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-xs">
                  KA2014PTC
                </code>
                ) to filter matching entities.
              </li>
              <li>
                <strong>CSV Export:</strong> Click{' '}
                <strong>Download CSV</strong> to export all 600 companies or
                use the dropdown arrow to export only your filtered results.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
