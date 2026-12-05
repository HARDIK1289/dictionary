"use client";

import { useEffect, useRef } from "react";
import { Loader2, Search, X } from "lucide-react";

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  isLoading,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();

    function handleGlobalKeyDown(event) {
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const tag = document.activeElement?.tagName?.toLowerCase();
        const isEditable =
          tag === "input" ||
          tag === "textarea" ||
          document.activeElement?.isContentEditable;
        if (!isEditable) {
          event.preventDefault();
          inputRef.current?.focus();
          inputRef.current?.select();
        }
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  function handleFormSubmit(event) {
    event.preventDefault();
    const trimmed = value.trim();
    if (trimmed) {
      onSubmit(trimmed);
    }
  }

  function handleClear() {
    onClear();
    inputRef.current?.focus();
  }

  function handleInputKeyDown(event) {
    if (event.key === "Escape" && value.length > 0) {
      event.preventDefault();
      handleClear();
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      role="search"
      aria-label="Dictionary search"
      className="w-full"
    >
      <div className="rounded-2xl bg-gradient-to-r from-indigo-500/35 via-fuchsia-500/30 to-teal-500/35 p-[1.5px] shadow-lg shadow-indigo-500/10 transition-all focus-within:from-indigo-500 focus-within:via-fuchsia-500 focus-within:to-teal-500 focus-within:shadow-indigo-500/20">
        <div className="relative flex items-center rounded-[14.5px] bg-[var(--bg-surface)]">
          <span
            className="pointer-events-none pl-4 text-indigo-500 dark:text-indigo-400 sm:pl-5"
            aria-hidden="true"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </span>

          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search any word — e.g. serendipity, run, quixotic..."
            aria-label="Search any English word"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent px-3 py-4 text-base font-medium text-[var(--text-primary)] placeholder:font-normal placeholder:text-[var(--text-muted)] focus:outline-none sm:px-3.5 sm:text-[17px]"
          />

          {value.length === 0 ? (
            <kbd
              aria-hidden="true"
              title="Press / to focus search"
              className="mr-2 hidden select-none items-center rounded-lg border border-indigo-200/80 bg-indigo-50/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 sm:inline-flex"
            >
              /
            </kbd>
          ) : (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              title="Clear search (Esc)"
              className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="submit"
            disabled={!value.trim()}
            className="mr-2 inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-5"
          >
            Look up
          </button>
        </div>
      </div>
    </form>
  );
}
