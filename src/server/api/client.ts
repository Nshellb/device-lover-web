import "server-only";

// Server-side rendering calls the Rust API over the internal URL. Browser code
// uses NEXT_PUBLIC_API_BASE_URL instead (see shared/api/public-api.ts).
const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:4040";
const REVALIDATE_SECONDS = 60;

// Every SSR request reaches the API from this server's single IP, so it must
// not count against the API's per-IP rate limit. The API skips requests whose
// X-Internal-Key matches its INTERNAL_API_KEY (server-only; never NEXT_PUBLIC_).
const INTERNAL_HEADERS: Record<string, string> = process.env.INTERNAL_API_KEY
  ? { "x-internal-key": process.env.INTERNAL_API_KEY }
  : {};

type ApiErrorEnvelope = {
  error: {
    code: string;
    message: string;
  };
};

export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

function buildUrl(path: string, params?: Record<string, string | string[] | undefined>): URL {
  const url = new URL(path, API_BASE_URL);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined) continue;

    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, item);
    } else {
      url.searchParams.set(key, value);
    }
  }

  return url;
}

export async function apiFetch<T>(
  path: string,
  params?: Record<string, string | string[] | undefined>,
): Promise<T> {
  const response = await fetch(buildUrl(path, params), {
    headers: INTERNAL_HEADERS,
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    let code = "unknown_error";
    let message = `API request to ${path} failed with status ${response.status}`;

    try {
      const body = (await response.json()) as ApiErrorEnvelope;
      code = body.error?.code ?? code;
      message = body.error?.message ?? message;
    } catch {
      // Non-JSON error bodies keep the default message.
    }

    throw new ApiRequestError(response.status, code, message);
  }

  return response.json() as Promise<T>;
}
