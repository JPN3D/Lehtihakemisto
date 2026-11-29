import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  GripVertical,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { extractDomain } from '../hooks/useNewspapers';
import type { NewspaperLink, ViewLayout } from '../types/newspaper';

interface NewspaperRowProps {
  item: NewspaperLink;
  layout: ViewLayout;
  compact?: boolean;
  onToggleFavorite: (id: string) => void;
  onVisit: (id: string) => void;
  onEdit: (item: NewspaperLink) => void;
  onDelete: (id: string) => void;
  isReordering: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

const MONOGRAM_TONES = [
  'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
  'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200',
  'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
];

function getInitials(name: string): string {
  const words = name.trim().split(/[\s-]+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase();
}

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % MONOGRAM_TONES.length;
  }
  return Math.abs(hash);
}

function formatRelativeVisit(timestamp: number | null): string | null {
  if (!timestamp) return null;
  const diffMin = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function NewspaperRow({
  item,
  layout,
  compact = false,
  onToggleFavorite,
  onVisit,
  onEdit,
  onDelete,
  isReordering,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: NewspaperRowProps) {
  const domain = extractDomain(item.url);
  const initials = getInitials(item.name);
  const toneClass = MONOGRAM_TONES[getToneIndex(item.name)];
  const relativeVisit = formatRelativeVisit(item.lastVisitedAt);

  const dragProps = isReordering
    ? {
        draggable: true,
        onDragStart,
        onDragOver,
        onDrop,
        onDragEnd,
      }
    : {};

  const metadataParts: string[] = [domain, item.category];
  if (item.visitCount > 0) {
    metadataParts.push(`${item.visitCount} ${item.visitCount === 1 ? 'open' : 'opens'}`);
  }
  if (relativeVisit) {
    metadataParts.push(relativeVisit);
  }

  if (compact) {
    if (layout === 'grid') {
      return (
        <article
          {...dragProps}
          className={`group flex min-h-[52px] items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2 transition-colors dark:bg-slate-900 ${
            isReordering ? 'cursor-grab active:cursor-grabbing select-none' : ''
          } ${
            isDragOver
              ? 'border-[#3949AB] ring-2 ring-[#3949AB]/25 dark:border-indigo-400'
              : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
          } ${isDragging ? 'opacity-50' : ''}`}
        >
          {isReordering ? (
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <GripVertical
                className="h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-[11px] font-bold tracking-tight ${toneClass}`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-slate-900 dark:text-slate-100">
                  {item.name}
                </span>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {metadataParts.join(' · ')}
                  {item.notes ? ` · ${item.notes}` : ''}
                </p>
              </div>
            </div>
          ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onVisit(item.id)}
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <div
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-[11px] font-bold tracking-tight ${toneClass}`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[15px] font-medium text-slate-900 group-hover:text-[#3949AB] dark:text-slate-100 dark:group-hover:text-indigo-300">
                    {item.name}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {metadataParts.join(' · ')}
                  {item.notes ? ` · ${item.notes}` : ''}
                </p>
              </div>
            </a>
          )}

          {isReordering ? (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onMoveUp}
                disabled={!canMoveUp}
                aria-label={`Move ${item.name} up`}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={!canMoveDown}
                aria-label={`Move ${item.name} down`}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-label={`Remove ${item.name} from favorites`}
              aria-pressed={item.isFavorite}
              className="-mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-amber-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
            </button>
          )}
        </article>
      );
    }

    return (
      <div
        {...dragProps}
        className={`group flex items-center justify-between gap-2 border-b border-slate-200/75 px-4 transition-colors sm:px-5 dark:border-slate-800/80 ${
          isReordering
            ? 'cursor-grab active:cursor-grabbing select-none'
            : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/50'
        } ${
          isDragOver
            ? 'bg-indigo-50/80 ring-2 ring-inset ring-[#3949AB]/40 dark:bg-indigo-950/40'
            : 'bg-white dark:bg-slate-900'
        } ${isDragging ? 'opacity-50' : ''}`}
      >
        {isReordering ? (
          <div className="flex min-h-[50px] min-w-0 flex-1 items-center gap-2.5 py-1.5">
            <GripVertical
              className="h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-[11px] font-bold tracking-tight ${toneClass}`}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium text-slate-900 dark:text-slate-100">
                {item.name}
              </span>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {metadataParts.join(' · ')}
                {item.notes ? ` · ${item.notes}` : ''}
              </p>
            </div>
          </div>
        ) : (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onVisit(item.id)}
            className="flex min-h-[50px] min-w-0 flex-1 items-center gap-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3949AB]"
          >
            <div
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-[11px] font-bold tracking-tight ${toneClass}`}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[15px] font-medium text-slate-900 group-hover:text-[#3949AB] dark:text-slate-100 dark:group-hover:text-indigo-300">
                  {item.name}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </div>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {metadataParts.join(' · ')}
                {item.notes ? ` · ${item.notes}` : ''}
              </p>
            </div>
          </a>
        )}

        {isReordering ? (
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              aria-label={`Move ${item.name} up`}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              aria-label={`Move ${item.name} down`}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={`Remove ${item.name} from favorites`}
            aria-pressed={item.isFavorite}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-amber-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  if (layout === 'grid') {
    return (
      <article
        {...dragProps}
        className={`group flex flex-col justify-between rounded-xl border bg-white p-4 transition-colors dark:bg-slate-900 ${
          isReordering ? 'cursor-grab active:cursor-grabbing select-none' : ''
        } ${
          isDragOver
            ? 'border-[#3949AB] ring-2 ring-[#3949AB]/25 dark:border-indigo-400'
            : 'border-slate-200/80 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
        } ${isDragging ? 'opacity-50' : ''}`}
      >
        <div className="flex items-start justify-between gap-3">
          {isReordering ? (
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-6 shrink-0 items-center justify-center text-slate-400"
              >
                <GripVertical className="h-4 w-4" />
              </div>
              <div
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold tracking-tight ${toneClass}`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                  {item.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {domain}
                </p>
              </div>
            </div>
          ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onVisit(item.id)}
              className="flex min-w-0 flex-1 items-start gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <div
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold tracking-tight ${toneClass}`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="flex items-center gap-1.5 text-[15px] font-semibold text-slate-900 group-hover:text-[#3949AB] dark:text-slate-100 dark:group-hover:text-indigo-300">
                  <span className="truncate">{item.name}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {domain}
                </p>
              </div>
            </a>
          )}

          {!isReordering && (
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-label={
                item.isFavorite
                  ? `Remove ${item.name} from favorites`
                  : `Add ${item.name} to favorites`
              }
              aria-pressed={item.isFavorite}
              className="-mr-1.5 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
            >
              <Star
                className={`h-4 w-4 ${
                  item.isFavorite
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {item.notes && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {item.notes}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{item.category}</span>
            {item.visitCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">
                  {item.visitCount} {item.visitCount === 1 ? 'open' : 'opens'}
                </span>
              </>
            )}
            {relativeVisit && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">
                  {relativeVisit}
                </span>
              </>
            )}
          </div>

          {isReordering ? (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onMoveUp}
                disabled={!canMoveUp}
                aria-label={`Move ${item.name} up`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer disabled:cursor-default"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={!canMoveDown}
                aria-label={`Move ${item.name} down`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer disabled:cursor-default"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(item)}
                aria-label={`Edit ${item.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Delete ${item.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  // Clean List row inspired directly by the reference screenshot
  return (
    <div
      {...dragProps}
      className={`group flex items-center justify-between gap-2 border-b border-slate-200/75 px-4 transition-colors sm:px-5 dark:border-slate-800/80 ${
        isReordering
          ? 'cursor-grab active:cursor-grabbing select-none'
          : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/50'
      } ${
        isDragOver
          ? 'bg-indigo-50/80 ring-2 ring-inset ring-[#3949AB]/40 dark:bg-indigo-950/40'
          : 'bg-white dark:bg-slate-900'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      {isReordering ? (
        <div className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3 py-2.5">
          <GripVertical
            className="h-4 w-4 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <div
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold tracking-tight ${toneClass}`}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-[16px] font-medium text-slate-900 dark:text-slate-100">
              {item.name}
            </span>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">{domain}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{item.category}</span>
              {item.visitCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    {item.visitCount} {item.visitCount === 1 ? 'open' : 'opens'}
                  </span>
                </>
              )}
            </div>
            {item.notes && (
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {item.notes}
              </p>
            )}
          </div>
        </div>
      ) : (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onVisit(item.id)}
          className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3.5 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3949AB]"
        >
          <div
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold tracking-tight ${toneClass}`}
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[16px] font-medium text-slate-900 group-hover:text-[#3949AB] dark:text-slate-100 dark:group-hover:text-indigo-300">
                {item.name}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">{domain}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{item.category}</span>
              {item.visitCount > 0 && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                  <span className="hidden font-mono tabular-nums whitespace-nowrap sm:inline">
                    {item.visitCount} {item.visitCount === 1 ? 'open' : 'opens'}
                  </span>
                </>
              )}
              {relativeVisit && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                  <span className="hidden font-mono tabular-nums whitespace-nowrap sm:inline">
                    {relativeVisit}
                  </span>
                </>
              )}
            </div>
            {item.notes && (
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {item.notes}
              </p>
            )}
          </div>
        </a>
      )}

      {isReordering ? (
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            aria-label={`Move ${item.name} up`}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            aria-label={`Move ${item.name} down`}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={
              item.isFavorite
                ? `Remove ${item.name} from favorites`
                : `Add ${item.name} to favorites`
            }
            aria-pressed={item.isFavorite}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <Star
              className={`h-4 w-4 ${
                item.isFavorite
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-slate-300 group-hover:text-slate-400 dark:text-slate-600 dark:group-hover:text-slate-400'
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.name}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Delete ${item.name}`}
            className="hidden h-11 w-11 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 focus-visible:opacity-100 sm:flex dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
