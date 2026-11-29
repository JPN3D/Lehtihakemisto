import { Download, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isValidUrl, normalizeUrl } from '../hooks/useNewspapers';
import type { NewspaperCategory, NewspaperLink } from '../types/newspaper';

interface ManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  newspapers: NewspaperLink[];
  onImport: (items: NewspaperLink[], mode: 'merge' | 'replace') => number;
  onResetStarter: () => void;
  onClearAll: () => void;
  onNotify: (message: string) => void;
}

const VALID_CATEGORIES = new Set<NewspaperCategory>([
  'National',
  'Regional',
  'Business & Tech',
  'Culture',
  'International',
]);

export function ManageModal({
  isOpen,
  onClose,
  newspapers,
  onImport,
  onResetStarter,
  onClearAll,
  onNotify,
}: ManageModalProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmClear(false);
    setError(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = JSON.stringify(newspapers, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lehtihakemisto-links-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${newspapers.length} newspaper links`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setError('Invalid backup file: expected a JSON array of newspaper links.');
        return;
      }

      const validItems: NewspaperLink[] = parsed
        .filter(
          (entry): entry is Record<string, unknown> =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof entry.name === 'string' &&
            typeof entry.url === 'string' &&
            isValidUrl(entry.url)
        )
        .map((entry, idx) => ({
          id:
            typeof entry.id === 'string' && entry.id
              ? entry.id
              : `imported-${Date.now()}-${idx}`,
          name: String(entry.name).trim(),
          url: normalizeUrl(String(entry.url)),
          category: VALID_CATEGORIES.has(entry.category as NewspaperCategory)
            ? (entry.category as NewspaperCategory)
            : 'National',
          isFavorite: Boolean(entry.isFavorite),
          visitCount: typeof entry.visitCount === 'number' ? entry.visitCount : 0,
          lastVisitedAt:
            typeof entry.lastVisitedAt === 'number' ? entry.lastVisitedAt : null,
          createdAt:
            typeof entry.createdAt === 'number' ? entry.createdAt : Date.now(),
          notes: typeof entry.notes === 'string' ? entry.notes : undefined,
        }));

      if (validItems.length === 0) {
        setError('No valid newspaper entries found in that file.');
        return;
      }

      const count = onImport(validItems, importMode);
      onNotify(
        importMode === 'replace'
          ? `Replaced directory with ${count} links`
          : `Added ${count} new links`
      );
      onClose();
    } catch {
      setError('Could not read that file. Please choose a valid JSON backup.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[calc(100dvh-1rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-5 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl sm:p-6 dark:bg-slate-900 dark:border dark:border-slate-800">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700"
        />

        <div className="flex items-center justify-between gap-4">
          <h2
            id="manage-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Backup & Directory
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

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your links are saved locally in this browser. Export a backup anytime.
        </p>

        <div className="mt-5 space-y-4">
          {/* Export */}
          <button
            type="button"
            onClick={handleExport}
            disabled={newspapers.length === 0}
            className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700/80 cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Export links as JSON
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {newspapers.length} saved publications
              </p>
            </div>
            <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
          </button>

          {/* Import */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Import JSON backup
              </p>
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    importMode === 'merge'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Merge
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    importMode === 'replace'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Replace
                </button>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="sr-only"
              id="import-json-input"
            />
            <label
              htmlFor="import-json-input"
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#3949AB] hover:text-[#3949AB] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Choose backup file</span>
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </p>
          )}

          {/* Reset / Clear */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-2">
            <button
              type="button"
              onClick={() => {
                onResetStarter();
                onNotify('Restored starter newspaper directory');
                onClose();
              }}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Restore starter newspapers</span>
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={newspapers.length === 0}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear all links</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
                <span className="text-xs font-medium text-red-700 dark:text-red-300">
                  Remove all {newspapers.length} links?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      onNotify('Cleared all newspaper links');
                      onClose();
                    }}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
