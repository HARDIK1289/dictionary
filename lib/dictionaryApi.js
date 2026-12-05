const DICTIONARY_API_BASE = "https://api.dictionaryapi.dev/api/v2/entries/en";
const DATAMUSE_API_BASE = "https://api.datamuse.com";
const MAX_SYNONYMS = 8;
const MAX_SUGGESTIONS = 4;

/**
 * Normalize a protocol-relative or http audio URL to https when possible.
 * @param {string} url
 * @returns {string}
 */
function normalizeAudioUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return trimmed;
}

/**
 * Extract the best phonetic transcription text and pronunciation audio URL
 * from one or more dictionaryapi.dev entries.
 * @param {Array<object>} entries
 * @returns {{ phonetic: string, audioUrl: string }}
 */
function extractPhonetics(entries) {
  let phonetic = "";
  let audioUrl = "";

  for (const entry of entries) {
    if (!phonetic && typeof entry.phonetic === "string" && entry.phonetic.trim()) {
      phonetic = entry.phonetic.trim();
    }

    if (Array.isArray(entry.phonetics)) {
      for (const item of entry.phonetics) {
        if (!phonetic && typeof item?.text === "string" && item.text.trim()) {
          phonetic = item.text.trim();
        }
        if (!audioUrl && typeof item?.audio === "string" && item.audio.trim()) {
          audioUrl = normalizeAudioUrl(item.audio);
        }
        if (phonetic && audioUrl) break;
      }
    }

    if (phonetic && audioUrl) break;
  }

  return { phonetic, audioUrl };
}

/**
 * Group meanings by part of speech across all returned entries,
 * cleaning empty examples and deduplicating definitions.
 * @param {Array<object>} entries
 * @returns {Array<{ partOfSpeech: string, definitions: Array<{ definition: string, example: string | null }> }>}
 */
function extractMeanings(entries) {
  const grouped = new Map();

  for (const entry of entries) {
    if (!Array.isArray(entry.meanings)) continue;

    for (const meaning of entry.meanings) {
      const partOfSpeech =
        typeof meaning?.partOfSpeech === "string" && meaning.partOfSpeech.trim()
          ? meaning.partOfSpeech.trim().toLowerCase()
          : "other";

      if (!grouped.has(partOfSpeech)) {
        grouped.set(partOfSpeech, {
          seenDefinitions: new Set(),
          definitions: [],
        });
      }

      const bucket = grouped.get(partOfSpeech);
      const rawDefs = Array.isArray(meaning?.definitions) ? meaning.definitions : [];

      for (const item of rawDefs) {
        const text =
          typeof item?.definition === "string" ? item.definition.trim() : "";
        if (!text) continue;

        const key = text.toLowerCase();
        if (bucket.seenDefinitions.has(key)) continue;
        bucket.seenDefinitions.add(key);

        const rawExample =
          typeof item?.example === "string" ? item.example.trim() : "";
        bucket.definitions.push({
          definition: text,
          example: rawExample || null,
        });
      }
    }
  }

  const result = [];
  for (const [partOfSpeech, bucket] of grouped.entries()) {
    if (bucket.definitions.length > 0) {
      result.push({
        partOfSpeech,
        definitions: bucket.definitions,
      });
    }
  }

  return result;
}

/**
 * Extract raw synonyms embedded in dictionaryapi.dev entries.
 * @param {Array<object>} entries
 * @returns {string[]}
 */
function extractEntrySynonyms(entries) {
  const collected = [];

  for (const entry of entries) {
    if (!Array.isArray(entry.meanings)) continue;

    for (const meaning of entry.meanings) {
      if (Array.isArray(meaning?.synonyms)) {
        collected.push(...meaning.synonyms);
      }

      if (Array.isArray(meaning?.definitions)) {
        for (const def of meaning.definitions) {
          if (Array.isArray(def?.synonyms)) {
            collected.push(...def.synonyms);
          }
        }
      }
    }
  }

  return collected;
}

/**
 * Merge, deduplicate (case-insensitive), exclude the target word itself,
 * and cap synonyms at MAX_SYNONYMS.
 * @param {string} targetWord
 * @param {string[]} primarySynonyms
 * @param {string[]} fallbackSynonyms
 * @returns {string[]}
 */
function mergeSynonyms(targetWord, primarySynonyms, fallbackSynonyms) {
  const normalizedTarget = targetWord.trim().toLowerCase();
  const seen = new Set([normalizedTarget]);
  const merged = [];

  for (const candidate of [...primarySynonyms, ...fallbackSynonyms]) {
    if (typeof candidate !== "string") continue;
    const cleaned = candidate.trim();
    if (!cleaned) continue;

    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    merged.push(cleaned);

    if (merged.length >= MAX_SYNONYMS) break;
  }

  return merged;
}

/**
 * Fetch secondary synonyms from Datamuse API.
 * Never throws; returns [] on failure.
 * @param {string} word
 * @param {AbortSignal} [signal]
 * @returns {Promise<string[]>}
 */
async function fetchDatamuseSynonyms(word, signal) {
  try {
    const url = `${DATAMUSE_API_BASE}/words?rel_syn=${encodeURIComponent(word)}&max=${MAX_SYNONYMS}`;
    const response = await fetch(url, { signal });
    if (!response.ok) return [];

    const data = await response.json();
    if (!Array.isArray(data)) return [];

    return data
      .map((item) => (typeof item?.word === "string" ? item.word.trim() : ""))
      .filter(Boolean);
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    return [];
  }
}

/**
 * Fetch spelling suggestions from Datamuse API when a word is not found.
 * Never throws; returns [] on failure.
 * @param {string} word
 * @param {AbortSignal} [signal]
 * @returns {Promise<string[]>}
 */
export async function fetchSpellingSuggestions(word, signal) {
  const cleaned = typeof word === "string" ? word.trim() : "";
  if (!cleaned) return [];

  try {
    const url = `${DATAMUSE_API_BASE}/sug?s=${encodeURIComponent(cleaned)}&max=${MAX_SUGGESTIONS}`;
    const response = await fetch(url, { signal });
    if (!response.ok) return [];

    const data = await response.json();
    if (!Array.isArray(data)) return [];

    const seen = new Set([cleaned.toLowerCase()]);
    const suggestions = [];

    for (const item of data) {
      const candidate =
        typeof item?.word === "string" ? item.word.trim() : "";
      if (!candidate) continue;

      const key = candidate.toLowerCase();
      if (seen.has(key)) continue;

      seen.add(key);
      suggestions.push(candidate);

      if (suggestions.length >= MAX_SUGGESTIONS) break;
    }

    return suggestions;
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    return [];
  }
}

/**
 * Look up a word using Free Dictionary API as primary source and
 * Datamuse API in parallel for supplemental synonyms (and spelling
 * suggestions on 404).
 *
 * Returns a discriminated result object:
 * - { status: "success", data: { word, phonetic, audioUrl, meanings, synonyms, sourceUrl } }
 * - { status: "not_found", query, suggestions }
 * - { status: "error", query, message }
 *
 * @param {string} rawWord
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function lookupWord(rawWord, options = {}) {
  const query = typeof rawWord === "string" ? rawWord.trim() : "";
  if (!query) {
    return {
      status: "error",
      query: "",
      message: "Please enter a word to look up.",
    };
  }

  const { signal } = options;

  try {
    const dictUrl = `${DICTIONARY_API_BASE}/${encodeURIComponent(query.toLowerCase())}`;

    const [dictSettled, synSettled] = await Promise.allSettled([
      fetch(dictUrl, { signal }),
      fetchDatamuseSynonyms(query, signal),
    ]);

    if (
      dictSettled.status === "rejected" &&
      dictSettled.reason?.name === "AbortError"
    ) {
      throw dictSettled.reason;
    }
    if (
      synSettled.status === "rejected" &&
      synSettled.reason?.name === "AbortError"
    ) {
      throw synSettled.reason;
    }

    if (dictSettled.status === "rejected") {
      return {
        status: "error",
        query,
        message: "Unable to reach the dictionary service. Check your connection and try again.",
      };
    }

    const dictResponse = dictSettled.value;

    if (dictResponse.status === 404) {
      const suggestions = await fetchSpellingSuggestions(query, signal);
      return {
        status: "not_found",
        query,
        suggestions,
      };
    }

    if (!dictResponse.ok) {
      return {
        status: "error",
        query,
        message: `Dictionary service returned an unexpected status (${dictResponse.status}).`,
      };
    }

    const payload = await dictResponse.json();
    if (!Array.isArray(payload) || payload.length === 0) {
      const suggestions = await fetchSpellingSuggestions(query, signal);
      return {
        status: "not_found",
        query,
        suggestions,
      };
    }

    const primaryEntry = payload[0];
    const wordTitle =
      typeof primaryEntry?.word === "string" && primaryEntry.word.trim()
        ? primaryEntry.word.trim()
        : query;

    const { phonetic, audioUrl } = extractPhonetics(payload);
    const meanings = extractMeanings(payload);
    const primarySynonyms = extractEntrySynonyms(payload);
    const datamuseSynonyms =
      synSettled.status === "fulfilled" ? synSettled.value : [];
    const synonyms = mergeSynonyms(wordTitle, primarySynonyms, datamuseSynonyms);

    const sourceUrl =
      Array.isArray(primaryEntry?.sourceUrls) && primaryEntry.sourceUrls[0]
        ? primaryEntry.sourceUrls[0]
        : null;

    return {
      status: "success",
      data: {
        word: wordTitle,
        phonetic,
        audioUrl,
        meanings,
        synonyms,
        sourceUrl,
      },
    };
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    return {
      status: "error",
      query,
      message: "Something went wrong while looking up this word. Please try again.",
    };
  }
}
