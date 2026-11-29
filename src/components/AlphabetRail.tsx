interface AlphabetRailProps {
  letters: string[];
  onSelectLetter: (letter: string) => void;
}

export function AlphabetRail({ letters, onSelectLetter }: AlphabetRailProps) {
  if (letters.length <= 1) return null;

  return (
    <nav
      aria-label="Jump to letter"
      className="flex flex-wrap items-center gap-1 border-b border-slate-200/75 bg-slate-50/70 px-4 py-2 sm:px-6 dark:border-slate-800 dark:bg-slate-900/60"
    >
      <span className="mr-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
        Index
      </span>
      {letters.map((letter) => (
        <button
          key={letter}
          type="button"
          onClick={() => onSelectLetter(letter)}
          className="flex h-7 min-w-[28px] items-center justify-center rounded-md px-1.5 font-mono text-xs font-medium text-slate-600 transition-colors hover:bg-indigo-50 hover:text-[#3949AB] dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3949AB]"
        >
          {letter}
        </button>
      ))}
    </nav>
  );
}
