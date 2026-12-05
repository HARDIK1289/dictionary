"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BookMarked, Sparkles } from "lucide-react";
import ErrorSuggestions from "@/components/ErrorSuggestions";
import RecentHistory from "@/components/RecentHistory";
import SearchBar from "@/components/SearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import WordDisplay, { WordDisplaySkeleton } from "@/components/WordDisplay";
import { lookupWord } from "@/lib/dictionaryApi";

const HISTORY_STORAGE_KEY = "dictionary-recent-searches";
const HISTORY_EVENT = "dictionary-history-change";
const MAX_HISTORY_ITEMS = 8;
const DEBOUNCE_MS = 450;
const EMPTY_HISTORY = [];

const FEATURED_WORDS = [
  "serendipity",
  "ephemeral",
  "eloquent",
  "lucid",
  "resilient",
  "melancholy",
  "ubiquitous",
];

const SURPRISE_WORDS = [
  "serendipity",
  "ephemeral",
  "luminescent",
  "resplendent",
  "ineffable",
  "halcyon",
  "vivacious",
  "quixotic",
  "eloquent",
  "ubiquitous",
  "ethereal",
  "zenith",
];

let cachedHistoryRaw = null;
let cachedHistoryList = EMPTY_HISTORY;

function getFeaturedWord() {
  const dayIndex = new Date().getDate() % FEATURED_WORDS.length;
  return FEATURED_WORDS[dayIndex] || "serendipity";
}

function subscribeHistory(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(HISTORY_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(HISTORY_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getHistorySnapshot() {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryList;
    cachedHistoryRaw = raw;
    if (!raw) {
      cachedHistoryList = EMPTY_HISTORY;
      return cachedHistoryList;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedHistoryList = EMPTY_HISTORY;
      return cachedHistoryList;
    }
    cachedHistoryList = parsed
      .filter((item) => typeof item === "string" && item.trim())
      .slice(0, MAX_HISTORY_ITEMS);
    return cachedHistoryList;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerHistorySnapshot() {
  return EMPTY_HISTORY;
}

function writeStoredHistory(items) {
  try {
    const serialized = JSON.stringify(items);
    cachedHistoryRaw = serialized;
    cachedHistoryList = items;
    localStorage.setItem(HISTORY_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(HISTORY_EVENT));
  }
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFeatured, setIsFeatured] = useState(true);
  const [result, setResult] = useState(null);

  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );

  const abortControllerRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const skipNextDebounceRef = useRef(false);
  const lastRequestedQueryRef = useRef("");
  const surpriseIndexRef = useRef(0);

  const addToHistory = useCallback((word) => {
    const cleaned = typeof word === "string" ? word.trim() : "";
    if (!cleaned) return;

    const current = getHistorySnapshot();
    const next = [
      cleaned,
      ...current.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
    ].slice(0, MAX_HISTORY_ITEMS);
    writeStoredHistory(next);
  }, []);

  const performLookup = useCallback(
    async (rawWord, { featured = false, saveHistory = true } = {}) => {
      const cleaned = typeof rawWord === "string" ? rawWord.trim() : "";
      if (!cleaned) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      lastRequestedQueryRef.current = cleaned;

      setIsLoading(true);
      setIsFeatured(featured);

      try {
        const lookupResult = await lookupWord(cleaned, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setResult(lookupResult);

        if (lookupResult.status === "success" && saveHistory) {
          addToHistory(lookupResult.data.word);
        }
      } catch (error) {
        if (error?.name === "AbortError") return;
        setResult({
          status: "error",
          query: cleaned,
          message: "Unable to complete the lookup. Please try again.",
        });
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [addToHistory]
  );

  useEffect(() => {
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const featuredWord = getFeaturedWord();
    lastRequestedQueryRef.current = featuredWord;

    lookupWord(featuredWord, { signal: controller.signal })
      .then((lookupResult) => {
        if (controller.signal.aborted) return;
        setResult(lookupResult);
        setIsFeatured(true);
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setResult({
          status: "error",
          query: featuredWord,
          message: "Unable to load the featured word. Please try searching.",
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    if (trimmed.toLowerCase() === lastRequestedQueryRef.current.toLowerCase()) {
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      performLookup(trimmed, { featured: false, saveHistory: true });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, performLookup]);

  function handleQueryChange(nextValue) {
    setQuery(nextValue);
  }

  function handleSearchSubmit(submittedWord) {
    skipNextDebounceRef.current = true;
    setQuery(submittedWord);
    performLookup(submittedWord, { featured: false, saveHistory: true });
  }

  function handleSelectWord(selectedWord) {
    skipNextDebounceRef.current = true;
    setQuery(selectedWord);
    performLookup(selectedWord, { featured: false, saveHistory: true });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleClearInput() {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    skipNextDebounceRef.current = true;
    setQuery("");
  }

  function handleGoFeatured() {
    handleClearInput();
    performLookup(getFeaturedWord(), { featured: true, saveHistory: false });
  }

  function handleSurpriseMe() {
    const currentWord =
      result?.status === "success" ? result.data.word.toLowerCase() : "";
    let nextIndex = (surpriseIndexRef.current + 1) % SURPRISE_WORDS.length;
    if (SURPRISE_WORDS[nextIndex].toLowerCase() === currentWord) {
      nextIndex = (nextIndex + 1) % SURPRISE_WORDS.length;
    }
    surpriseIndexRef.current = nextIndex;
    handleSelectWord(SURPRISE_WORDS[nextIndex]);
  }

  function handleClearHistory() {
    cachedHistoryRaw = null;
    cachedHistoryList = EMPTY_HISTORY;
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(HISTORY_EVENT));
    }
  }

  function handleRetry() {
    const wordToRetry = query.trim() || result?.query || getFeaturedWord();
    performLookup(wordToRetry, {
      featured: isFeatured,
      saveHistory: !isFeatured,
    });
  }

  const activeWord =
    result?.status === "success" && !isFeatured ? result.data.word : "";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={handleGoFeatured}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-sm shadow-indigo-500/25">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-serif text-xl font-semibold tracking-tight text-[var(--text-primary)] leading-none">
                Lexicon
              </h1>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 leading-none">
                Open Dictionary
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoFeatured}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:px-3 ${
                isFeatured
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300"
                  : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:hover:border-amber-700 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span className="hidden sm:inline">Word of the Day</span>
              <span className="sm:hidden">Featured</span>
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-9">
        <div className="mb-5 text-center sm:mb-6">
          <p className="font-serif text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Explore words with{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-teal-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-fuchsia-400 dark:to-teal-400">
              clarity &amp; nuance
            </span>
          </p>
        </div>

        <div className="mb-6 sm:mb-7">
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            onSubmit={handleSearchSubmit}
            onClear={handleClearInput}
            isLoading={isLoading}
          />

          <RecentHistory
            items={history}
            activeWord={activeWord}
            onSelectWord={handleSelectWord}
            onClearHistory={handleClearHistory}
            onSurpriseMe={handleSurpriseMe}
          />
        </div>

        <div className="flex-1">
          {isLoading ? (
            <WordDisplaySkeleton />
          ) : result?.status === "success" ? (
            <WordDisplay
              key={result.data.word}
              entry={result.data}
              isFeatured={isFeatured}
              onSelectWord={handleSelectWord}
            />
          ) : result ? (
            <ErrorSuggestions
              status={result.status}
              query={result.query}
              message={result.message}
              suggestions={result.suggestions}
              onSelectSuggestion={handleSelectWord}
              onRetry={handleRetry}
            />
          ) : null}
        </div>
      </main>

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)]/70 py-5 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[var(--text-muted)] sm:px-6">
          <span>
            Definitions &amp; audio via{" "}
            <a
              href="https://dictionaryapi.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400 dark:decoration-indigo-700"
            >
              Free Dictionary API
            </a>
          </span>
          <span>
            Synonyms &amp; spelling via{" "}
            <a
              href="https://www.datamuse.com/api/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-teal-600 underline decoration-teal-300 underline-offset-2 hover:text-teal-500 dark:text-teal-400 dark:decoration-teal-700"
            >
              Datamuse API
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
