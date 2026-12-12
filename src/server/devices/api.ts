import "server-only";

import type {
  ApiCameraComparisonResponse,
  ApiComparisonResponse,
  ApiHomeResponse,
} from "@/features/devices/api/types";
import { ApiRequestError, apiFetch } from "@/server/api/client";

// The API decides whether the identifiers name smartphones or cameras.
export async function getResolvedComparison(
  identifiers: string[],
): Promise<ApiComparisonResponse | ApiCameraComparisonResponse | null> {
  try {
    return await apiFetch<ApiComparisonResponse | ApiCameraComparisonResponse>(
      "/api/v1/comparisons/resolved",
      { identifiers },
    );
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
}

export async function getHome(): Promise<ApiHomeResponse> {
  return apiFetch<ApiHomeResponse>("/api/v1/home");
}
