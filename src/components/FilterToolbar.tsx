import {
  ArrowUpDown,
  Check,
  LayoutGrid,
  List,
  Moon,
  Search,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import type { RefObject } from 'react';
import { NEWSPAPER_CATEGORIES } from '../data/starterNewspapers';
import type { NewspaperCategory, SortMode, ViewLayout } from '../types/newspaper';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  selectedCategory: NewspaperCategory | 'All';
  onCategoryChange: (category: NewspaperCategory | 'All') => void;
  sortMode: SortMode;
  onSortChange: (sort: SortMode) => void;
  viewLayout: ViewLayout;
  onViewLayoutChange: (layout: ViewLayout) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenManage: () => void;
  totalVisible: number;
  isReordering: boolean;
  onToggleReordering: () => void;
  onResetOrderAlpha: () => void;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  searchInputRef,
  selectedCategory,
  onCategoryChange,
  sortMode,
  onSortChange,
  viewLayout,
  onViewLayoutChange,
  darkMode,
  onToggleDarkMode,
  onOpenManage,
  totalVisible,
  isReordering,
  onToggleReordering,
  onResetOrderAlpha,
}: FilterToolbarProps) {
  const categories: (NewspaperCategory | 'All')[] = ['All', ...NEWSPAPER_CATEGORIES];

  return (
    <section
      aria-label="Search and filter controls"
      className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 sm:py-4">
        {/* Top row: Search + Utility controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search newspapers or domains..."
              aria-label="Search newspapers"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#3949AB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3949AB]/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-400 sm:inline-block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500"
              >
                /
              </kbd>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="sr-only">Sort publications</span>
              <select
                value={sortMode}
                onChange={(e) => onSortChange(e.target.value as SortMode)}
                aria-label="Sort publications"
                className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors focus:border-[#3949AB] focus:outline-none focus:ring-2 focus:ring-[#3949AB]/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 cursor-pointer"
              >
                <option value="alpha">A–Z</option>
                <option value="custom">Custom order</option>
                <option value="visits">Most opened</option>
                <option value="recent">Recently opened</option>
              </select>
            </label>

            <button
              type="button"
              onClick={onToggleReordering}
              aria-pressed={isReordering}
              aria-label={isReordering ? 'Finish reordering' : 'Change order'}
              className={`flex h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB] ${
                isReordering
                  ? 'border-[#3949AB] bg-[#3949AB] text-white dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {isReordering ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Done</span>
                </>
              ) : (
                <>
                  <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                  <span>Reorder</span>
                </>
              )}
            </button>

            <div
              role="group"
              aria-label="Layout view"
              className="hidden md:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70"
            >
              <button
                type="button"
                onClick={() => onViewLayoutChange('list')}
                aria-label="List view"
                aria-pressed={viewLayout === 'list'}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  viewLayout === 'list'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onViewLayoutChange('grid')}
                aria-label="Grid view"
                aria-pressed={viewLayout === 'grid'}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  viewLayout === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenManage}
              aria-label="Backup and manage links"
              className="flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Backup</span>
            </button>
          </div>
        </div>

        {/* Contextual reorder helper strip */}
        {isReordering && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2 text-xs text-indigo-950 dark:border-indigo-900/70 dark:bg-indigo-950/40 dark:text-indigo-200">
            <span>
              Drag publications or use the up/down arrows to set your custom order.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onResetOrderAlpha}
                className="font-medium text-[#3949AB] hover:underline dark:text-indigo-300 cursor-pointer whitespace-nowrap"
              >
                Reset A–Z
              </button>
              <button
                type="button"
                onClick={onToggleReordering}
                className="rounded-lg bg-[#3949AB] px-3 py-1.5 font-medium text-white hover:bg-[#283593] dark:bg-indigo-500 cursor-pointer whitespace-nowrap"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Bottom row: Category filter buttons + unboxed count */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter by category"
            className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0"
          >
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  aria-pressed={isSelected}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB] ${
                    isSelected
                      ? 'bg-[#3949AB] text-white dark:bg-indigo-500'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
            {totalVisible} {totalVisible === 1 ? 'publication' : 'publications'}
          </p>
        </div>
      </div>
    </section>
  );
}
