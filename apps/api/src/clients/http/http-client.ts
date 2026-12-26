import { type FetchLike } from "./http-client.types";
import { IntegrationError } from "./integration-errors";

const REQUEST_TIMEOUT_MS = 15_000;
const RATE_LIMIT_FALLBACK_MS = 60_000;

/** Retry-After is in seconds; anything missing or not a positive number falls back to a minute. */
function rateLimitWaitMs(retryAfter: string | null | undefined): number {
  const seconds = Number(retryAfter);

  return Number.isFinite(seconds) && seconds > 0
    ? seconds * 1000
    : RATE_LIMIT_FALLBACK_MS;
}

function isAuthStatus(status: number): boolean {
  return status === 401 || status === 403;
}

/** A status other than 2xx, mapped to a kind. A 401 means the token was refused. */
export function errorForStatus(
  status: number,
  what: string,
  retryAfter?: string | null
): IntegrationError {
  if (isAuthStatus(status)) {
    return new IntegrationError("auth", `${what}: refused (HTTP ${status})`);
  }

  if (status === 404) {
    return new IntegrationError("not_found", `${what}: not found`);
  }

  if (status === 429) {
    return new IntegrationError(
      "rate_limited",
      `${what}: rate limited`,
      rateLimitWaitMs(retryAfter)
    );
  }

  return new IntegrationError("unavailable", `${what}: HTTP ${status}`);
}

function describeNetworkFailure(err: unknown): string {
  return err instanceof Error ? err.name : "error";
}

async function sendRequest(
  fetchFn: FetchLike,
  url: string,
  init: RequestInit,
  what: string
): Promise<Response> {
  try {
    return await fetchFn(url, {
      ...init,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    throw new IntegrationError(
      "unavailable",
      `${what}: request failed (${describeNetworkFailure(err)})`
    );
  }
}

async function readJsonBody(res: Response, what: string): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    throw new IntegrationError("bad_response", `${what}: body is not JSON`);
  }
}

/** GET or POST returning JSON. Network errors and timeouts become "unavailable". */
export async function requestJson(
  fetchFn: FetchLike,
  url: string,
  init: RequestInit,
  what: string
): Promise<unknown> {
  const res = await sendRequest(fetchFn, url, init, what);

  if (!res.ok) {
    throw errorForStatus(res.status, what, res.headers.get("retry-after"));
  }

  return readJsonBody(res, what);
}
