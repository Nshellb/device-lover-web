// Browser-side base URL of the Rust API. Client components call the API directly
// (it allows this site's origin via CORS_ALLOWED_ORIGINS); there is no BFF layer.
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4040";

export function publicApiUrl(path: string, params?: URLSearchParams): string {
  const url = new URL(path, PUBLIC_API_BASE_URL);
  if (params) url.search = params.toString();
  return url.toString();
}

// Non-OK response from the public API. Query retry decisions read `status`.
export class PublicApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "PublicApiError";
  }
}

// Fire-and-forget analytics POST that survives navigation (keepalive).
export function sendAnalytics(path: string, body: unknown): void {
  void fetch(publicApiUrl(path), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {
    // Analytics must never delay navigation or break the page.
  });
}
