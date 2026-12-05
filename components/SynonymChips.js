"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";

const CHIP_PALETTES = [
  "border-indigo-200/90 bg-indigo-50/75 text-indigo-800 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white dark:border-indigo-800/70 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-500 dark:hover:text-white",
  "border-violet-200/90 bg-violet-50/75 text-violet-800 hover:border-violet-400 hover:bg-violet-600 hover:text-white dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-200 dark:hover:border-violet-500 dark:hover:bg-violet-500 dark:hover:text-white",
  "border-teal-200/90 bg-teal-50/75 text-teal-800 hover:border-teal-400 hover:bg-teal-600 hover:text-white dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-200 dark:hover:border-teal-500 dark:hover:bg-teal-500 dark:hover:text-white",
  "border-sky-200/90 bg-sky-50/75 text-sky-800 hover:border-sky-400 hover:bg-sky-600 hover:text-white dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:border-sky-500 dark:hover:bg-sky-500 dark:hover:text-white",
];

export default function SynonymChips({ synonyms, onSelectSynonym }) {
  const list = Array.isArray(synonyms) ? synonyms.filter(Boolean) : [];

  return (
    <section
      id="synonyms-section"
      aria-labelledby="synonyms-heading"
      className="border-t border-[var(--border-color)] pt-6"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <h3
          id="synonyms-heading"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-violet-500" aria-hidden="true" />
          <span>Synonyms</span>
        </h3>
        {list.length > 0 && (
          <span className="text-xs text-[var(--text-muted)]">
            Tap any chip to explore
          </span>
        )}
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-subtle)]/50 px-4 py-3 text-sm italic text-[var(--text-muted)]">
          No synonyms available for this word.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {list.map((synonym, index) => {
            const palette = CHIP_PALETTES[index % CHIP_PALETTES.length];
            return (
              <button
                key={synonym}
                type="button"
                onClick={() => onSelectSynonym(synonym)}
                className={`group inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-sm font-semibold shadow-2xs transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${palette}`}
              >
                <span>{synonym}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
