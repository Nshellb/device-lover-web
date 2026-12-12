import { PublicApiError, publicApiUrl, sendAnalytics } from "@/shared/api/public-api";

import type { DeviceSearchItem } from "../model/device";
import { toDeviceSearchItem } from "./adapters";
import type {
  ApiCameraComparisonResponse,
  ApiComparisonResponse,
  ApiDeviceListResponse,
  ApiDeviceSelectionRequest,
  ApiPopularDevicesResponse,
} from "./types";

// An empty query shows popular devices; otherwise the API's combined
// smartphone + camera search.
export async function searchDevices(
  query: string,
  signal: AbortSignal,
): Promise<DeviceSearchItem[]> {
  const url = query
    ? publicApiUrl("/api/v1/search", new URLSearchParams({ q: query }))
    : publicApiUrl("/api/v1/popular-devices");

  const response = await fetch(url, { signal });
  if (!response.ok) throw new PublicApiError(response.status, "Device search failed");

  const data = (await response.json()) as ApiDeviceListResponse | ApiPopularDevicesResponse;
  return data.items.map(toDeviceSearchItem);
}

export async function resolveSelectedDevices(
  identifiers: string[],
  signal: AbortSignal,
): Promise<DeviceSearchItem[]> {
  const params = new URLSearchParams();
  for (const identifier of identifiers) params.append("identifiers", identifier);

  const response = await fetch(publicApiUrl("/api/v1/comparisons/resolved", params), {
    signal,
  });
  // 404 = the identifiers don't resolve to one category: a stable answer worth
  // caching as "nothing selected". Anything else is a failure (not cached).
  if (response.status === 404) return [];
  if (!response.ok) throw new PublicApiError(response.status, "Comparison lookup failed");

  const data = (await response.json()) as
    | ApiComparisonResponse
    | ApiCameraComparisonResponse;

  return data.devices.map((device) =>
    "releaseMonth" in device
      ? {
          category: "camera",
          slug: device.slug,
          name: device.name,
          brand: device.brand,
          releaseDate: `${device.releaseMonth}-01`,
          aliases: [],
        }
      : toDeviceSearchItem(device),
  );
}

export function recordDeviceSelection(input: ApiDeviceSelectionRequest): void {
  sendAnalytics("/api/v1/device-selections", input);
}
