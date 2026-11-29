import { Plus } from 'lucide-react';
import type { TabView } from '../types/newspaper';

interface HeaderProps {
  activeTab: TabView;
  onTabChange: (tab: TabView) => void;
  onAddClick: () => void;
  counts: {
    all: number;
    favorites: number;
    recent: number;
  };
}

const TABS: { id: TabView; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'recent', label: 'Recent' },
];

export function Header({ activeTab, onTabChange, onAddClick, counts }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#3949AB] text-white shadow-sm dark:bg-[#1E2756]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Desktop 3-zone top bar / Mobile top row */}
        <div className="flex h-12 items-center justify-between gap-8 md:h-14">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('favorites');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
          >
            Lehtihakemisto
          </a>

          {/* Zone 2: Desktop tabs (single-line nav links) */}
          <nav
            aria-label="Primary views"
            className="hidden md:flex h-full items-stretch gap-6"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const count = counts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center gap-2 px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive
                      ? 'text-white'
                      : 'text-indigo-100/80 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-xs tabular-nums opacity-75">
                    {count}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-white rounded-t-sm"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-sm font-medium text-[#283593] transition-colors hover:bg-indigo-50 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add link</span>
            </button>
          </div>
        </div>

        {/* Mobile full-width tab strip matching reference */}
        <nav
          aria-label="Mobile views"
          className="-mx-4 grid grid-cols-3 border-t border-white/10 md:hidden"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-11 items-center justify-center gap-1.5 text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${
                  isActive
                    ? 'text-white'
                    : 'text-indigo-100/75 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {counts[tab.id]}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-white"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
