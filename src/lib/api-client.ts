import { apiError } from "@/lib/errors";

// apiFetch() below is for calling an EXTERNAL backend (same as Repo A) — it always prepends
// API_URL / NEXT_PUBLIC_API_URL, so don't use it for this app's own Route Handlers.
//
// For this app's own Route Handlers (e.g. /api/example), there's no CORS concern since it's
// already same-origin:
// - From a Client Component: call plain `fetch("/api/example")` — no base URL needed.
// - From a Server Component or Server Action: skip HTTP entirely and call the DAL function
//   (lib/dal/*.ts) directly instead of fetching your own route — that's the whole point of the
//   DAL layer.
function getBaseUrl(): string {
  if (typeof window === "undefined") {
    // Server-side (Server Components, Server Actions, Route Handlers): prefer the
    // server-only API_URL so the real backend URL never ships to the browser.
    return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "";
  }
  // Client-side: only NEXT_PUBLIC_* vars are available in the browser bundle.
  return process.env.NEXT_PUBLIC_API_URL ?? "";
}

// TODO: type this per your backend's contract. Response types below are `unknown` on purpose —
// this client doesn't assume a shape. Either hand-write types per endpoint, or generate them
// from your backend's OpenAPI spec (openapi-typescript + a typed fetch wrapper is the registry
// pattern for this — see the `patterns/` registry item, step 21).
export async function apiFetch<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${path}`;

  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    throw apiError(`Request to ${path} failed with status ${response.status}`, response.status);
  }

  return response.json() as Promise<T>;
}
