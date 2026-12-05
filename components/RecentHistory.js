"use client";

import { History, Shuffle, Sparkles, Trash2 } from "lucide-react";

const STARTER_WORDS = [
  { word: "ephemeral", color: "hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:hover:border-violet-700 dark:hover:bg-violet-950/60 dark:hover:text-violet-300" },
  { word: "quixotic", color: "hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:hover:border-amber-700 dark:hover:bg-amber-950/60 dark:hover:text-amber-300" },
  { word: "eloquent", color: "hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:hover:border-teal-700 dark:hover:bg-teal-950/60 dark:hover:text-teal-300" },
  { word: "run", color: "hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:hover:border-sky-700 dark:hover:bg-sky-950/60 dark:hover:text-sky-300" },
];

export default function RecentHistory({
  items,
  activeWord,
  onSelectWord,
  onClearHistory,
  onSurpriseMe,
}) {
  const hasHistory = Array.isArray(items) && items.length > 0;
  const normalizedActive = activeWord ? activeWord.trim().toLowerCase() : "";

  return (
    <section
      aria-label={hasHistory ? "Recent searches" : "Suggested words to explore"}
      className="mt-4 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {hasHistory ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              <History className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />
              <span>Recent:</span>
            </span>

            {items.map((word) => {
              const isCurrent = word.toLowerCase() === normalizedActive;
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => onSelectWord(word)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                    isCurrent
                      ? "border-indigo-300 bg-indigo-600 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-500"
                      : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" aria-hidden="true" />
              <span>Quick picks:</span>
            </span>

            {STARTER_WORDS.map(({ word, color }) => (
              <button
                key={word}
                type="button"
                onClick={() => onSelectWord(word)}
                className={`rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${color}`}
              >
                {word}
              </button>
            ))}
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {onSurpriseMe && (
          <button
            type="button"
            onClick={onSurpriseMe}
            className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1 text-xs font-semibold text-fuchsia-700 transition-all hover:border-fuchsia-300 hover:bg-fuchsia-100 dark:border-fuchsia-800/70 dark:bg-fuchsia-950/50 dark:text-fuchsia-300 dark:hover:bg-fuchsia-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            <span>Surprise me</span>
          </button>
        )}

        {hasHistory && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>
    </section>
  );
}
