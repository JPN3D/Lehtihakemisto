import { useCallback, useEffect, useState } from 'react';
import { STARTER_NEWSPAPERS } from '../data/starterNewspapers';
import type { NewspaperDraft, NewspaperLink, SortMode } from '../types/newspaper';

const STORAGE_KEY = 'pressindex.newspapers.v1';
const THEME_KEY = 'pressindex.theme.v1';
const SORT_KEY = 'pressindex.sort.v1';

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(normalizeUrl(url));
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0] || url;
  }
}

export function isValidUrl(raw: string): boolean {
  try {
    const normalized = normalizeUrl(raw);
    const parsed = new URL(normalized);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

function loadInitialNewspapers(): NewspaperLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_NEWSPAPERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return STARTER_NEWSPAPERS;
  } catch {
    return STARTER_NEWSPAPERS;
  }
}

function loadInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function loadInitialSortMode(): SortMode {
  try {
    const saved = localStorage.getItem(SORT_KEY);
    if (
      saved === 'alpha' ||
      saved === 'custom' ||
      saved === 'visits' ||
      saved === 'recent'
    ) {
      return saved;
    }
    return 'alpha';
  } catch {
    return 'alpha';
  }
}

export function useNewspapers() {
  const [newspapers, setNewspapers] = useState<NewspaperLink[]>(loadInitialNewspapers);
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDarkMode);
  const [sortMode, setSortMode] = useState<SortMode>(loadInitialSortMode);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newspapers));
    } catch {
      // Ignore storage quota errors
    }
  }, [newspapers]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(SORT_KEY, sortMode);
    } catch {
      // Ignore storage errors
    }
  }, [sortMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const addNewspaper = useCallback((draft: NewspaperDraft): NewspaperLink => {
    const item: NewspaperLink = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: draft.name.trim(),
      url: normalizeUrl(draft.url),
      category: draft.category,
      isFavorite: draft.isFavorite,
      visitCount: 0,
      lastVisitedAt: null,
      createdAt: Date.now(),
      notes: draft.notes?.trim() || undefined,
    };
    setNewspapers((prev) => [item, ...prev]);
    return item;
  }, []);

  const updateNewspaper = useCallback((id: string, draft: NewspaperDraft) => {
    setNewspapers((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              name: draft.name.trim(),
              url: normalizeUrl(draft.url),
              category: draft.category,
              isFavorite: draft.isFavorite,
              notes: draft.notes?.trim() || undefined,
            }
          : item
      )
    );
  }, []);

  const removeNewspaper = useCallback((id: string): NewspaperLink | null => {
    let removed: NewspaperLink | null = null;
    setNewspapers((prev) => {
      const found = prev.find((item) => item.id === id) ?? null;
      removed = found;
      return prev.filter((item) => item.id !== id);
    });
    return removed;
  }, []);

  const restoreNewspaper = useCallback((item: NewspaperLink) => {
    setNewspapers((prev) => {
      if (prev.some((existing) => existing.id === item.id)) {
        return prev;
      }
      return [item, ...prev];
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setNewspapers((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  }, []);

  const recordVisit = useCallback((id: string) => {
    setNewspapers((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              visitCount: item.visitCount + 1,
              lastVisitedAt: Date.now(),
            }
          : item
      )
    );
  }, []);

  const importNewspapers = useCallback((incoming: NewspaperLink[], mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      setNewspapers(incoming);
      return incoming.length;
    }
    let addedCount = 0;
    setNewspapers((prev) => {
      const existingUrls = new Set(prev.map((p) => p.url.toLowerCase()));
      const additions = incoming.filter((item) => !existingUrls.has(item.url.toLowerCase()));
      addedCount = additions.length;
      return [...additions, ...prev];
    });
    return addedCount;
  }, []);

  const resetToStarter = useCallback(() => {
    setNewspapers(STARTER_NEWSPAPERS);
  }, []);

  const clearAll = useCallback(() => {
    setNewspapers([]);
  }, []);

  const reorderNewspapers = useCallback((sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setNewspapers((prev) => {
      const fromIndex = prev.findIndex((item) => item.id === sourceId);
      const toIndex = prev.findIndex((item) => item.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const moveNewspaperStep = useCallback(
    (id: string, direction: -1 | 1, visibleIds: string[]) => {
      const visibleIndex = visibleIds.indexOf(id);
      if (visibleIndex === -1) return;
      const neighborIndex = visibleIndex + direction;
      if (neighborIndex < 0 || neighborIndex >= visibleIds.length) return;
      const targetId = visibleIds[neighborIndex];
      reorderNewspapers(id, targetId);
    },
    [reorderNewspapers]
  );

  const resetCustomOrderAlpha = useCallback(() => {
    setNewspapers((prev) =>
      [...prev].sort((a, b) => a.name.localeCompare(b.name, 'fi'))
    );
  }, []);

  return {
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
  };
}
