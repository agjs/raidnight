import { getErrorMessage } from "../../lib/errors";

/*
 * One error type for every outside source. Jobs catch it and record it on the row they were working on;
 * it never escapes a job handler, so a bad day at Blizzard or Warcraft Logs cannot crash the runner.
 */
export type IntegrationErrorKind =
  | "not_configured" // no keys in the environment: the integration is off
  | "auth" // the client credentials were refused, or the token could not be fetched
  | "rate_limited" // HTTP 429 or the API's point budget is spent
  | "not_found" // the character, report or resource does not exist (or is not visible yet)
  | "unavailable" // 5xx, network failure, timeout
  | "bad_response";

// a body we could not read; nothing is written from it
export class IntegrationError extends Error {
  constructor(
    readonly kind: IntegrationErrorKind,
    message: string,
    readonly retryAfterMs?: number
  ) {
    super(message);
    this.name = "IntegrationError";
  }
}

export function hasErrorKind(
  err: unknown,
  kind: IntegrationErrorKind
): boolean {
  return err instanceof IntegrationError && err.kind === kind;
}

// The text a leader or the owner sees. Never includes a token, a secret or a response body.
export function describeError(err: unknown): string {
  if (err instanceof IntegrationError) {
    return `${err.kind}: ${err.message}`;
  }

  return err instanceof Error ? err.message : getErrorMessage(err);
}
