import { Bookmark, Clock, Newspaper, Plus, SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlphabetRail } from './components/AlphabetRail';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { LinkFormModal } from './components/LinkFormModal';
import { ManageModal } from './components/ManageModal';
import { NewspaperRow } from './components/NewspaperRow';
import { Toast } from './components/Toast';
import { extractDomain, useNewspapers } from './hooks/useNewspapers';
import type {
  NewspaperCategory,
  NewspaperDraft,
  NewspaperLink,
  SortMode,
  TabView,
  ViewLayout,
} from './types/newspaper';

interface ToastState {
  message: string;
  undoItem?: NewspaperLink;
}

export default function App() {
  const {
    newspapers,
    darkMode,
    toggleDarkMode,
    sortMode,
    setSortMode,
    addNewspaper,
    updateNewspaper,
    removeNewspaper,
    restoreNewspaper,
    toggleFavorite,
    recordVisit,
    importNewspapers,
    resetToStarter,
    clearAll,
    reorderNewspapers,
    moveNewspaperStep,
    resetCustomOrderAlpha,
  } = useNewspapers();

  const [activeTab, setActiveTab] = useState<TabView>('favorites');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NewspaperCategory | 'All'>('All');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('list');
  const [isReordering, setIsReordering] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewspaperLink | null>(null);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, undoItem?: NewspaperLink) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undoItem });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Keyboard shortcuts: '/' focuses search, 'n' opens Add modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (isTyping || isFormOpen || isManageOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setEditingItem(null);
        setIsFormOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFormOpen, isManageOpen]);

  const counts = useMemo(() => {
    return {
      all: newspapers.length,
      favorites: newspapers.filter((n) => n.isFavorite).length,
      recent: newspapers.filter((n) => n.lastVisitedAt !== null).length,
    };
  }, [newspapers]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const base = newspapers.filter((item) => {
      if (activeTab === 'favorites' && !item.isFavorite) return false;
      if (activeTab === 'recent' && item.lastVisitedAt === null) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;

      if (query) {
        const domain = extractDomain(item.url).toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDomain = domain.includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        const matchesNotes = item.notes?.toLowerCase().includes(query) ?? false;
        if (!matchesName && !matchesDomain && !matchesCategory && !matchesNotes) {
          return false;
        }
      }
      return true;
    });

    const effectiveSort: SortMode =
      activeTab === 'recent' && sortMode === 'alpha' ? 'recent' : sortMode;

    if (effectiveSort === 'custom') {
      return base;
    }

    return [...base].sort((a, b) => {
      if (effectiveSort === 'visits') {
        if (b.visitCount !== a.visitCount) return b.visitCount - a.visitCount;
        return a.name.localeCompare(b.name, 'fi');
      }
      if (effectiveSort === 'recent') {
        const aTime = a.lastVisitedAt ?? 0;
        const bTime = b.lastVisitedAt ?? 0;
        if (bTime !== aTime) return bTime - aTime;
        return a.name.localeCompare(b.name, 'fi');
      }
      return a.name.localeCompare(b.name, 'fi');
    });
  }, [newspapers, activeTab, selectedCategory, searchQuery, sortMode]);

  const visibleIds = useMemo(
    () => filteredItems.map((item) => item.id),
    [filteredItems]
  );

  const handleSortChange = (nextSort: SortMode) => {
    setSortMode(nextSort);
    if (nextSort !== 'custom') {
      setIsReordering(false);
    }
  };

  const handleToggleReordering = () => {
    setIsReordering((prev) => {
      const next = !prev;
      if (next) {
        setSortMode('custom');
        if (activeTab === 'recent') {
          setActiveTab('all');
        }
      }
      return next;
    });
  };

  const handleResetOrderAlpha = () => {
    resetCustomOrderAlpha();
    showToast('Custom order reset to A–Z');
  };

  const availableLetters = useMemo(() => {
    if (sortMode !== 'alpha' || activeTab === 'recent') return [];
    const seen = new Set<string>();
    const letters: string[] = [];
    for (const item of filteredItems) {
      const first = item.name.trim().charAt(0).toUpperCase();
      if (first && !seen.has(first)) {
        seen.add(first);
        letters.push(first);
      }
    }
    return letters;
  }, [filteredItems, sortMode, activeTab]);

  // Track the first item ID for each starting letter to place scroll anchors cleanly
  const firstIdByLetter = useMemo(() => {
    const map = new Map<string, string>();
    if (sortMode !== 'alpha' || activeTab === 'recent') return map;
    for (const item of filteredItems) {
      const letter = item.name.trim().charAt(0).toUpperCase();
      if (letter && !map.has(letter)) {
        map.set(letter, item.id);
      }
    }
    return map;
  }, [filteredItems, sortMode, activeTab]);

  const itemToLetterAnchor = useMemo(() => {
    const map = new Map<string, string>();
    firstIdByLetter.forEach((id, letter) => {
      map.set(id, `letter-${letter}`);
    });
    return map;
  }, [firstIdByLetter]);

  const handleSelectLetter = (letter: string) => {
    const el = document.getElementById(`letter-${letter}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveLink = (draft: NewspaperDraft, existingId?: string) => {
    if (existingId) {
      updateNewspaper(existingId, draft);
      showToast(`Updated ${draft.name}`);
    } else {
      addNewspaper(draft);
      showToast(`Saved ${draft.name}`);
    }
  };

  const handleDeleteLink = (id: string) => {
    const removed = removeNewspaper(id);
    if (removed) {
      showToast(`Removed ${removed.name}`, removed);
    }
  };

  const handleUndo = () => {
    if (!toast?.undoItem) return;
    restoreNewspaper(toast.undoItem);
    setToast(null);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const openEditModal = (item: NewspaperLink) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddClick={openAddModal}
        counts={counts}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 pb-8 sm:px-6 sm:pt-5">
        {filteredItems.length > 0 ? (
          viewLayout === 'list' ? (
            <div className="overflow-hidden border-b border-slate-200/80 bg-white sm:rounded-2xl sm:border dark:border-slate-800 dark:bg-slate-900">
              <AlphabetRail
                letters={availableLetters}
                onSelectLetter={handleSelectLetter}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-slate-200/75 dark:lg:divide-slate-800">
                {filteredItems.map((item, idx) => {
                  const anchorId = itemToLetterAnchor.get(item.id);
                  return (
                    <div
                      key={item.id}
                      id={anchorId}
                      className={anchorId ? 'scroll-mt-24' : undefined}
                    >
                      <NewspaperRow
                        item={item}
                        layout="list"
                        compact={activeTab === 'favorites'}
                        onToggleFavorite={toggleFavorite}
                        onVisit={recordVisit}
                        onEdit={openEditModal}
                        onDelete={handleDeleteLink}
                        isReordering={isReordering}
                        canMoveUp={idx > 0}
                        canMoveDown={idx < filteredItems.length - 1}
                        onMoveUp={() => moveNewspaperStep(item.id, -1, visibleIds)}
                        onMoveDown={() => moveNewspaperStep(item.id, 1, visibleIds)}
                        isDragging={draggedId === item.id}
                        isDragOver={dragOverId === item.id && draggedId !== item.id}
                        onDragStart={() => setDraggedId(item.id)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverId !== item.id) setDragOverId(item.id);
                        }}
                        onDrop={() => {
                          if (draggedId && draggedId !== item.id) {
                            reorderNewspapers(draggedId, item.id);
                          }
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="px-4 pt-3 sm:px-0 sm:pt-0">
              {availableLetters.length > 1 && (
                <div className="mb-4 overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <AlphabetRail
                    letters={availableLetters}
                    onSelectLetter={handleSelectLetter}
                  />
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item, idx) => {
                  const anchorId = itemToLetterAnchor.get(item.id);
                  return (
                    <div
                      key={item.id}
                      id={anchorId}
                      className={anchorId ? 'scroll-mt-24' : undefined}
                    >
                      <NewspaperRow
                        item={item}
                        layout="grid"
                        compact={activeTab === 'favorites'}
                        onToggleFavorite={toggleFavorite}
                        onVisit={recordVisit}
                        onEdit={openEditModal}
                        onDelete={handleDeleteLink}
                        isReordering={isReordering}
                        canMoveUp={idx > 0}
                        canMoveDown={idx < filteredItems.length - 1}
                        onMoveUp={() => moveNewspaperStep(item.id, -1, visibleIds)}
                        onMoveDown={() => moveNewspaperStep(item.id, 1, visibleIds)}
                        isDragging={draggedId === item.id}
                        isDragOver={dragOverId === item.id && draggedId !== item.id}
                        onDragStart={() => setDraggedId(item.id)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverId !== item.id) setDragOverId(item.id);
                        }}
                        onDrop={() => {
                          if (draggedId && draggedId !== item.id) {
                            reorderNewspapers(draggedId, item.id);
                          }
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : (
          <EmptyState
            activeTab={activeTab}
            hasFilters={Boolean(searchQuery.trim() || selectedCategory !== 'All')}
            totalCount={newspapers.length}
            onClearFilters={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            onAddClick={openAddModal}
            onBrowseAll={() => setActiveTab('all')}
          />
        )}
      </main>

      <FilterToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortMode={sortMode}
        onSortChange={handleSortChange}
        viewLayout={viewLayout}
        onViewLayoutChange={setViewLayout}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenManage={() => setIsManageOpen(true)}
        totalVisible={filteredItems.length}
        isReordering={isReordering}
        onToggleReordering={handleToggleReordering}
        onResetOrderAlpha={handleResetOrderAlpha}
      />

      <LinkFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveLink}
        onDelete={handleDeleteLink}
      />

      <ManageModal
        isOpen={isManageOpen}
        onClose={() => setIsManageOpen(false)}
        newspapers={newspapers}
        onImport={importNewspapers}
        onResetStarter={resetToStarter}
        onClearAll={clearAll}
        onNotify={(msg) => showToast(msg)}
      />

      <Toast
        message={toast?.message ?? null}
        actionLabel={toast?.undoItem ? 'Undo' : undefined}
        onAction={toast?.undoItem ? handleUndo : undefined}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}

interface EmptyStateProps {
  activeTab: TabView;
  hasFilters: boolean;
  totalCount: number;
  onClearFilters: () => void;
  onAddClick: () => void;
  onBrowseAll: () => void;
}

function EmptyState({
  activeTab,
  hasFilters,
  totalCount,
  onClearFilters,
  onAddClick,
  onBrowseAll,
}: EmptyStateProps) {
  if (hasFilters) {
    return (
      <div className="mx-4 mt-8 flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center sm:mx-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          No matching publications
        </h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          No saved newspaper links match your current search or section filter.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            Reset filters
          </button>
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#3949AB] px-4 py-2 text-sm font-medium text-white hover:bg-[#283593] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add link</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'favorites') {
    return (
      <div className="mx-4 mt-8 flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center sm:mx-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-500 dark:bg-amber-950/40">
          <Bookmark className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          No favorites pinned yet
        </h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Tap the star icon on any newspaper to keep your daily reads one tap away.
        </p>
        {totalCount > 0 && (
          <button
            type="button"
            onClick={onBrowseAll}
            className="mt-5 min-h-[40px] rounded-xl bg-[#3949AB] px-4 py-2 text-sm font-medium text-white hover:bg-[#283593] cursor-pointer"
          >
            Browse all publications
          </button>
        )}
      </div>
    );
  }

  if (activeTab === 'recent') {
    return (
      <div className="mx-4 mt-8 flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center sm:mx-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#3949AB] dark:bg-indigo-950/50 dark:text-indigo-300">
          <Clock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          No recently opened links
        </h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Publications you open from your directory will appear here in chronological order.
        </p>
        <button
          type="button"
          onClick={onBrowseAll}
          className="mt-5 min-h-[40px] rounded-xl bg-[#3949AB] px-4 py-2 text-sm font-medium text-white hover:bg-[#283593] cursor-pointer"
        >
          Open directory
        </button>
      </div>
    );
  }

  return (
    <div className="mx-4 mt-8 flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center sm:mx-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#3949AB] dark:bg-indigo-950/50 dark:text-indigo-300">
        <Newspaper className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        Your newspaper directory is empty
      </h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Add your favorite newspapers and magazines for fast one-tap access.
      </p>
      <button
        type="button"
        onClick={onAddClick}
        className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#3949AB] px-4 py-2 text-sm font-medium text-white hover:bg-[#283593] cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Add first newspaper</span>
      </button>
    </div>
  );
}
