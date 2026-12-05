"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Sparkles,
  Volume2,
} from "lucide-react";
import SynonymChips from "./SynonymChips";

const INITIAL_SENSES_LIMIT = 5;

const POS_STYLES = {
  noun: {
    badge:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300",
    activePill:
      "border-sky-600 bg-sky-600 text-white shadow-sm shadow-sky-500/20 dark:border-sky-500 dark:bg-sky-500",
    idlePill:
      "border-sky-200/80 bg-sky-50/70 text-sky-700 hover:bg-sky-100 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-950/70",
    number:
      "bg-sky-100/80 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300",
    quote: "border-sky-300 dark:border-sky-700",
  },
  verb: {
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300",
    activePill:
      "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-500",
    idlePill:
      "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70",
    number:
      "bg-emerald-100/80 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300",
    quote: "border-emerald-300 dark:border-emerald-700",
  },
  adjective: {
    badge:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300",
    activePill:
      "border-violet-600 bg-violet-600 text-white shadow-sm shadow-violet-500/20 dark:border-violet-500 dark:bg-violet-500",
    idlePill:
      "border-violet-200/80 bg-violet-50/70 text-violet-700 hover:bg-violet-100 dark:border-violet-800/60 dark:bg-violet-950/40 dark:text-violet-300 dark:hover:bg-violet-950/70",
    number:
      "bg-violet-100/80 text-violet-700 dark:bg-violet-950/80 dark:text-violet-300",
    quote: "border-violet-300 dark:border-violet-700",
  },
  adverb: {
    badge:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300",
    activePill:
      "border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/20",
    idlePill:
      "border-amber-200/80 bg-amber-50/70 text-amber-800 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70",
    number:
      "bg-amber-100/80 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300",
    quote: "border-amber-300 dark:border-amber-700",
  },
};

const DEFAULT_POS_STYLE = {
  badge:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300",
  activePill:
    "border-rose-600 bg-rose-600 text-white shadow-sm shadow-rose-500/20 dark:border-rose-500 dark:bg-rose-500",
  idlePill:
    "border-rose-200/80 bg-rose-50/70 text-rose-700 hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70",
  number:
    "bg-rose-100/80 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300",
  quote: "border-rose-300 dark:border-rose-700",
};

function getPosStyle(partOfSpeech) {
  return POS_STYLES[partOfSpeech?.toLowerCase()] || DEFAULT_POS_STYLE;
}

export function WordDisplaySkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading word definition"
      className="editorial-card overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)]"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-teal-500 opacity-75" />
      <div className="animate-pulse space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-6">
          <div className="space-y-3">
            <div className="h-5 w-32 rounded-full bg-[var(--bg-subtle)]" />
            <div className="h-11 w-44 rounded-xl bg-[var(--bg-subtle)] sm:h-12 sm:w-64" />
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-28 rounded-full bg-[var(--bg-subtle)]" />
              <div className="h-8 w-24 rounded-full bg-[var(--bg-subtle)]" />
            </div>
          </div>
          <div className="h-9 w-24 rounded-xl bg-[var(--bg-subtle)]" />
        </div>

        <div className="flex gap-2">
          <div className="h-8 w-20 rounded-full bg-[var(--bg-subtle)]" />
          <div className="h-8 w-24 rounded-full bg-[var(--bg-subtle)]" />
          <div className="h-8 w-24 rounded-full bg-[var(--bg-subtle)]" />
        </div>

        <div className="space-y-4">
          <div className="h-6 w-24 rounded-full bg-[var(--bg-subtle)]" />
          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-[var(--bg-subtle)]" />
            <div className="h-4 w-11/12 rounded bg-[var(--bg-subtle)]" />
            <div className="h-12 w-full rounded-xl bg-[var(--bg-subtle)]" />
          </div>
        </div>

        <div className="space-y-3 border-t border-[var(--border-color)] pt-6">
          <div className="h-4 w-24 rounded bg-[var(--bg-subtle)]" />
          <div className="flex flex-wrap gap-2">
            <div className="h-8 w-20 rounded-full bg-[var(--bg-subtle)]" />
            <div className="h-8 w-24 rounded-full bg-[var(--bg-subtle)]" />
            <div className="h-8 w-16 rounded-full bg-[var(--bg-subtle)]" />
            <div className="h-8 w-20 rounded-full bg-[var(--bg-subtle)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WordDisplay({ entry, isFeatured, onSelectWord }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedPos, setSelectedPos] = useState("all");
  const [expandedPos, setExpandedPos] = useState({});
  const audioRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!entry) return null;

  async function handlePlayAudio() {
    if (!entry.audioUrl) return;

    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      const audio = new Audio(entry.audioUrl);
      audioRef.current = audio;

      audio.addEventListener("ended", () => setIsPlaying(false));
      audio.addEventListener("error", () => setIsPlaying(false));

      setIsPlaying(true);
      await audio.play();
    } catch {
      setIsPlaying(false);
    }
  }

  async function handleCopyEntry() {
    const firstMeaning = entry.meanings?.[0];
    const firstDefinition = firstMeaning?.definitions?.[0]?.definition;
    const summaryParts = [
      entry.word,
      entry.phonetic ? `(${entry.phonetic})` : "",
      firstMeaning && firstDefinition
        ? `— ${firstMeaning.partOfSpeech}: ${firstDefinition}`
        : "",
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(summaryParts.join(" "));
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in insecure or restricted contexts
    }
  }

  function toggleExpandPos(partOfSpeech) {
    setExpandedPos((prev) => ({
      ...prev,
      [partOfSpeech]: !prev[partOfSpeech],
    }));
  }

  function jumpToSynonyms() {
    document
      .getElementById("synonyms-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const meanings = Array.isArray(entry.meanings) ? entry.meanings : [];
  const totalSenses = meanings.reduce(
    (sum, item) => sum + item.definitions.length,
    0
  );
  const visibleMeanings =
    selectedPos === "all"
      ? meanings
      : meanings.filter((item) => item.partOfSpeech === selectedPos);
  const synonymCount = Array.isArray(entry.synonyms) ? entry.synonyms.length : 0;

  return (
    <article className="editorial-card overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
      <div
        className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-teal-500"
        aria-hidden="true"
      />

      <header className="border-b border-[var(--border-color)] bg-gradient-to-br from-indigo-50/75 via-[var(--bg-surface)] to-fuchsia-50/50 p-6 dark:from-indigo-950/35 dark:via-[var(--bg-surface)] dark:to-fuchsia-950/20 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {isFeatured && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-xs font-bold text-amber-800 shadow-2xs dark:border-amber-800/70 dark:from-amber-950/60 dark:to-orange-950/50 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>Word of the Day</span>
              </div>
            )}

            <h2 className="break-words font-serif text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {entry.word}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {entry.phonetic && (
                <span className="inline-flex items-center rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-sm font-medium text-[var(--text-secondary)] shadow-2xs">
                  {entry.phonetic}
                </span>
              )}

              {entry.audioUrl && (
                <button
                  type="button"
                  onClick={handlePlayAudio}
                  aria-label={`Listen to pronunciation of ${entry.word}`}
                  aria-pressed={isPlaying}
                  title="Listen to pronunciation"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                    isPlaying
                      ? "bg-emerald-500 text-white shadow-emerald-500/30"
                      : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98]"
                  }`}
                >
                  <Volume2
                    className={`h-4 w-4 ${isPlaying ? "animate-pulse" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{isPlaying ? "Playing..." : "Listen"}</span>
                </button>
              )}

              {synonymCount > 0 && (
                <button
                  type="button"
                  onClick={jumpToSynonyms}
                  className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50/90 px-3.5 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:border-violet-300 hover:bg-violet-100 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
                >
                  <span>{synonymCount} synonyms</span>
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyEntry}
            aria-label={copied ? "Copied definition" : "Copy definition"}
            title="Copy word and primary definition"
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:text-sm ${
              copied
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-300 hover:text-indigo-600 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {meanings.length > 1 && (
          <nav
            aria-label="Filter by part of speech"
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedPos("all")}
              className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                selectedPos === "all"
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-500"
                  : "border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-300 hover:text-indigo-600 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
              }`}
            >
              All ({totalSenses})
            </button>

            {meanings.map((meaning) => {
              const isSelected = selectedPos === meaning.partOfSpeech;
              const style = getPosStyle(meaning.partOfSpeech);
              return (
                <button
                  key={meaning.partOfSpeech}
                  type="button"
                  onClick={() => setSelectedPos(meaning.partOfSpeech)}
                  className={`rounded-full border px-3.5 py-1 text-xs font-bold capitalize transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                    isSelected ? style.activePill : style.idlePill
                  }`}
                >
                  {meaning.partOfSpeech} ({meaning.definitions.length})
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <div className="space-y-8 p-6 sm:p-8">
        {visibleMeanings.map((meaning) => {
          const totalForPos = meaning.definitions.length;
          const isExpanded = Boolean(expandedPos[meaning.partOfSpeech]);
          const shouldTruncate =
            selectedPos === "all" &&
            totalForPos > INITIAL_SENSES_LIMIT + 1 &&
            !isExpanded;
          const displayedDefs = shouldTruncate
            ? meaning.definitions.slice(0, INITIAL_SENSES_LIMIT)
            : meaning.definitions;
          const style = getPosStyle(meaning.partOfSpeech);

          return (
            <section
              key={meaning.partOfSpeech}
              aria-label={`${meaning.partOfSpeech} definitions`}
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${style.badge}`}
                >
                  {meaning.partOfSpeech}
                </span>
                <span className="h-px flex-1 bg-[var(--border-color)]" />
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {totalForPos} {totalForPos === 1 ? "sense" : "senses"}
                </span>
              </div>

              <ol className="space-y-3">
                {displayedDefs.map((item, index) => (
                  <li
                    key={`${meaning.partOfSpeech}-${index}`}
                    className="flex gap-3.5 rounded-2xl p-2.5 transition-colors hover:bg-[var(--bg-subtle)]/75"
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${style.number}`}
                    >
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <p className="text-[15px] leading-relaxed text-[var(--text-primary)] sm:text-base">
                        {item.definition}
                      </p>

                      {item.example && (
                        <blockquote
                          className={`rounded-r-xl border-l-2 ${style.quote} bg-[var(--bg-subtle)]/80 px-3.5 py-2 text-sm italic leading-relaxed text-[var(--text-secondary)]`}
                        >
                          &ldquo;{item.example}&rdquo;
                        </blockquote>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              {selectedPos === "all" &&
                totalForPos > INITIAL_SENSES_LIMIT + 1 && (
                  <button
                    type="button"
                    onClick={() => toggleExpandPos(meaning.partOfSpeech)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Show fewer {meaning.partOfSpeech} senses</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Show all {totalForPos} {meaning.partOfSpeech} senses
                        </span>
                      </>
                    )}
                  </button>
                )}
            </section>
          );
        })}

        <SynonymChips
          synonyms={entry.synonyms}
          onSelectSynonym={onSelectWord}
        />
      </div>
    </article>
  );
}
