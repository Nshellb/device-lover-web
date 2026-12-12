import { queryOptions } from "@tanstack/react-query";

import { resolveSelectedDevices, searchDevices } from "./client";

// Per-endpoint cache policy for browser queries. Catalog data only changes
// when an admin edits it, so staleTime is minutes, not seconds; gcTime keeps a
// result around after the search modal / comparison bar unmounts so reopening
// it is instant. Analytics POSTs (selections, route misses) are fire-and-forget
// and don't go through the query cache.
const MINUTE = 60 * 1000;

export const deviceQueryKeys = {
  all: ["devices"] as const,
  /** "" = popular devices (the search modal's empty state). */
  search: (query: string) => [...deviceQueryKeys.all, "search", query] as const,
  resolvedComparison: (identifiers: string[]) =>
    ["comparisons", "resolved", ...identifiers] as const,
};

/**
 * Header search. An empty query lists popular devices (GET /api/v1/popular-devices,
 * aggregated server-side, so 10 min is plenty); a query hits GET /api/v1/search.
 * Search results are keyed by the trimmed query: typing back to an earlier
 * query, or reopening the modal, is served from cache for 5 min.
 */
export function deviceSearchQueryOptions(query: string) {
  return queryOptions({
    queryKey: deviceQueryKeys.search(query),
    queryFn: ({ signal }) => searchDevices(query, signal),
    staleTime: (query ? 5 : 10) * MINUTE,
    gcTime: (query ? 10 : 30) * MINUTE,
  });
}

/**
 * Devices named in a comparison URL (GET /api/v1/comparisons/resolved). Order
 * is part of the key because it is part of the URL. Device specs rarely change,
 * so moving back and forth between comparisons doesn't refetch for 10 min.
 */
export function resolvedComparisonQueryOptions(identifiers: string[]) {
  return queryOptions({
    queryKey: deviceQueryKeys.resolvedComparison(identifiers),
    queryFn: ({ signal }) => resolveSelectedDevices(identifiers, signal),
    staleTime: 10 * MINUTE,
    gcTime: 30 * MINUTE,
  });
}
