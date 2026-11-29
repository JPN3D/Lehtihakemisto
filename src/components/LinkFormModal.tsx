import { Star, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NEWSPAPER_CATEGORIES } from '../data/starterNewspapers';
import { isValidUrl } from '../hooks/useNewspapers';
import type {
  NewspaperCategory,
  NewspaperDraft,
  NewspaperLink,
} from '../types/newspaper';

interface LinkFormModalProps {
  isOpen: boolean;
  editingItem: NewspaperLink | null;
  onClose: () => void;
  onSave: (draft: NewspaperDraft, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

export function LinkFormModal({
  isOpen,
  editingItem,
  onClose,
  onSave,
  onDelete,
}: LinkFormModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<NewspaperCategory>('National');
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [viewportStyle, setViewportStyle] = useState<{
    top: number;
    height: number | null;
  }>({ top: 0, height: null });
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setUrl(editingItem.url);
      setCategory(editingItem.category);
      setIsFavorite(editingItem.isFavorite);
      setNotes(editingItem.notes ?? '');
    } else {
      setName('');
      setUrl('');
      setCategory('National');
      setIsFavorite(false);
      setNotes('');
    }
    setError(null);
    const isTouchDevice =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (!isTouchDevice) {
      const timer = setTimeout(() => nameInputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const vv = window.visualViewport;
    if (!vv) {
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    const updateViewport = () => {
      setViewportStyle({
        top: Math.max(0, vv.offsetTop),
        height: vv.height,
      });
    };
    updateViewport();
    vv.addEventListener('resize', updateViewport);
    vv.addEventListener('scroll', updateViewport);
    return () => {
      document.body.style.overflow = prevOverflow;
      vv.removeEventListener('resize', updateViewport);
      vv.removeEventListener('scroll', updateViewport);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();

    if (!trimmedName) {
      setError('Please enter the publication name.');
      return;
    }
    if (!trimmedUrl || !isValidUrl(trimmedUrl)) {
      setError('Please enter a valid website address (for example, hs.fi or https://www.ft.com).');
      return;
    }

    onSave(
      {
        name: trimmedName,
        url: trimmedUrl,
        category,
        isFavorite,
        notes: notes.trim() || undefined,
      },
      editingItem?.id
    );
    onClose();
  };

  const backdropStyle =
    viewportStyle.height !== null
      ? {
          top: `${viewportStyle.top}px`,
          bottom: 'auto' as const,
          height: `${viewportStyle.height}px`,
        }
      : undefined;

  const panelStyle =
    viewportStyle.height !== null
      ? {
          maxHeight: `${Math.max(240, viewportStyle.height - 16)}px`,
        }
      : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-modal-title"
      style={backdropStyle}
      className="fixed inset-x-0 top-0 bottom-0 z-50 flex items-start justify-center bg-slate-950/50 p-2 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={panelStyle}
        className="flex max-h-[calc(100dvh-1rem)] w-full max-w-lg flex-col rounded-2xl bg-white shadow-xl sm:max-h-[calc(100dvh-2rem)] dark:bg-slate-900 dark:border dark:border-slate-800"
      >
        <div className="shrink-0 border-b border-slate-100 px-4 py-3 sm:px-6 sm:pt-5 sm:pb-3 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="link-modal-title"
              className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100"
            >
              {editingItem ? 'Edit newspaper link' : 'Add newspaper link'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto overscroll-contain px-4 py-3 space-y-3 sm:px-6 sm:py-4 sm:space-y-4 sm:pb-6">
          <div>
            <label
              htmlFor="newspaper-name"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Publication name
            </label>
            <input
              ref={nameInputRef}
              id="newspaper-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Helsingin Sanomat"
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-950 placeholder:font-normal placeholder:text-slate-500 focus:border-[#3949AB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3949AB]/20 sm:mt-1.5 sm:h-11 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label
              htmlFor="newspaper-url"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Website URL
            </label>
            <input
              id="newspaper-url"
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. https://www.hs.fi"
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-950 placeholder:font-normal placeholder:text-slate-500 focus:border-[#3949AB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3949AB]/20 sm:mt-1.5 sm:h-11 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
              Section
            </span>
            <div className="mt-1 flex flex-wrap gap-1.5 sm:mt-1.5">
              {NEWSPAPER_CATEGORIES.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={selected}
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'border-[#3949AB] bg-[#3949AB] text-white dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="newspaper-notes"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Notes <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>
            </label>
            <input
              id="newspaper-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Morning briefing, weekend edition"
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-950 placeholder:font-normal placeholder:text-slate-500 focus:border-[#3949AB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3949AB]/20 sm:mt-1.5 sm:h-11 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
            />
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setIsFavorite((prev) => !prev)}
              aria-pressed={isFavorite}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 cursor-pointer"
            >
              <span>Pin to Favorites</span>
              <Star
                className={`h-4 w-4 ${
                  isFavorite
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            {editingItem && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingItem.id);
                  onClose();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#3949AB] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#283593] active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-400 cursor-pointer"
              >
                {editingItem ? 'Save changes' : 'Save link'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
