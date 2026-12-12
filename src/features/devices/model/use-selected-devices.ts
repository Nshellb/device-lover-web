"use client";

import { useQuery } from "@tanstack/react-query";

import { resolvedComparisonQueryOptions } from "../api/queries";
import { parseIdentifiersFromPathname } from "./comparison-path";
import type { DeviceSearchItem } from "./device";

const NONE: DeviceSearchItem[] = [];

/** Resolve URL selections once in the header and share them with its controls. */
export function useSelectedDevices(
  pathname: string,
  defaultDevices: DeviceSearchItem[],
): DeviceSearchItem[] {
  const identifiers = parseIdentifiersFromPathname(pathname);
  const resolved = useQuery({
    ...resolvedComparisonQueryOptions(identifiers ?? []),
    enabled: Boolean(identifiers?.length),
  });

  if (!identifiers) return defaultDevices;
  if (identifiers.length === 0) return NONE;

  // Loading or failed: nothing selected yet (same as before the cache).
  return resolved.data ?? NONE;
}
