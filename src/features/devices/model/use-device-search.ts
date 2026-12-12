"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { deviceSearchQueryOptions } from "../api/queries";
import type { DeviceSearchItem } from "./device";

const SEARCH_DEBOUNCE_MS = 250;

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

export function useDeviceSearch(query: string, isOpen: boolean) {
  const trimmedQuery = query.trim();
  const settledQuery = useDebouncedValue(trimmedQuery, SEARCH_DEBOUNCE_MS);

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
    (settledQuery !== trimmedQuery || search.isPending || search.isPlaceholderData);

  return { searchState: { query: settledQuery, result }, isLoading };
}
