import { HelpCircle, Info, Search } from 'lucide-react';

interface HeaderProps {
  onNavigateSearch: () => void;
  onOpenAbout: () => void;
  onOpenHelp: () => void;
}

export function Header({
  onNavigateSearch,
  onOpenAbout,
  onOpenHelp,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5EAF1] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSearch();
          }}
          className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14243A] text-white shadow-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9 12L11 14L15.5 9.5"
                stroke="#60A5FA"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-[#14243A] leading-none">
              FileSure
            </span>
            <span className="text-[11px] font-medium text-[#64748B] tracking-wide mt-0.5">
              Corporate Registry
            </span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onNavigateSearch}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14243A] bg-[#F7F9FC] border border-[#E5EAF1] hover:bg-[#EEF2F8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Search className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span className="hidden sm:inline">Company Search</span>
            <span className="sm:hidden">Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] hover:text-[#172033] hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Info className="h-4 w-4 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">About FileSure</span>
            <span className="sm:hidden">About</span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] hover:text-[#172033] hover:bg-[#F7F9FC] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Help</span>
            <span className="sr-only sm:hidden">Help</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
