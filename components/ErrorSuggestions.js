"use client";

import { AlertCircle, ArrowUpRight, BookX, RotateCcw } from "lucide-react";

export default function ErrorSuggestions({
  status,
  query,
  message,
  suggestions,
  onSelectSuggestion,
  onRetry,
}) {
  const isNotFound = status === "not_found";
  const suggestionList = Array.isArray(suggestions)
    ? suggestions.filter(Boolean)
    : [];

  return (
    <section
      role="status"
      aria-live="polite"
      className="editorial-card overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
    >
      <div
        className={`h-1.5 w-full ${
          isNotFound
            ? "bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500"
            : "bg-gradient-to-r from-rose-500 to-orange-500"
        }`}
        aria-hidden="true"
      />

      <div className="flex items-start gap-4 p-6 sm:p-8">
        <div
          className={`mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
            isNotFound
              ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300"
              : "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300"
          }`}
        >
          {isNotFound ? (
            <BookX className="h-6 w-6" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {isNotFound ? "Word not found" : "Lookup unavailable"}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isNotFound ? (
              <>
                We couldn&apos;t find an exact dictionary entry for{" "}
                <span className="rounded-lg bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  &ldquo;{query}&rdquo;
                </span>
                . Check the spelling or pick a suggestion below.
              </>
            ) : (
              message ||
              "We couldn't complete this lookup right now. Please try again."
            )}
          </p>

          {isNotFound && suggestionList.length > 0 && (
            <div className="mt-6 border-t border-[var(--border-color)] pt-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Did you mean&hellip;?
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestionList.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => onSelectSuggestion(word)}
                    className="group inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-semibold text-indigo-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-600 hover:text-white dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-500 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  >
                    <span>{word}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {isNotFound && suggestionList.length === 0 && (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              No close spelling suggestions were found. Try searching a root
              word or simpler spelling.
            </p>
          )}

          {!isNotFound && onRetry && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try again</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
