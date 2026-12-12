"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { deviceSearchQueryOptions } from "../api/queries";
import type { DeviceSearchItem } from "./device";

// Long enough to skip most intermediate keystrokes (incl. Korean syllables
// being composed), short enough to still feel instant.
const SEARCH_DEBOUNCE_MS = 300;

// Standalone Hangul jamo (ㄱ…ㅎ, ㅏ…ㅣ and the conjoining Jamo block): what the
// IME shows mid-syllable, e.g. "갤ㄹ" on the way to "갤럭시".
const TRAILING_JAMO = /[\u1100-\u11ff\u3131-\u318e]+$/u;

type SearchResult =
  { status: "error" } | { status: "ready"; results: DeviceSearchItem[] };

const NO_RESULTS: DeviceSearchItem[] = [];

// TanStack Query doesn't debounce: only the settled query becomes a cache key.
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timeout);
  }, [value, delayMs]);
  return debounced;
}

/**
 * The cache key / request for what the user typed. Each step folds inputs that
 * the API answers identically onto one key, so they're served from cache:
 * - case and repeated spaces (the API search is case-insensitive);
 * - a trailing, unfinished Hangul syllable: "갤ㄹ" → "갤", "ㄱ" → "" (popular
 *   devices). Searching with a lone jamo never matches anything anyway.
 */
export function normalizeSearchQuery(query: string): string {
  return query.replace(TRAILING_JAMO, "").trim().replace(/\s+/g, " ").toLowerCase();
}

export function useDeviceSearch(query: string, isOpen: boolean) {
  const normalizedQuery = normalizeSearchQuery(query);
  const settledQuery = useDebouncedValue(normalizedQuery, SEARCH_DEBOUNCE_MS);

  // Keep the last result while a new query loads, including across modal opens.
  const search = useQuery({
    ...deviceSearchQueryOptions(settledQuery),
    enabled: isOpen,
    placeholderData: keepPreviousData,
  });

  const result: SearchResult = search.isError
    ? { status: "error" }
    : { status: "ready", results: search.data ?? NO_RESULTS };
  const isLoading =
    isOpen &&
    (settledQuery !== normalizedQuery || search.isPending || search.isPlaceholderData);

  return { searchState: { query: settledQuery, result }, isLoading };
}
