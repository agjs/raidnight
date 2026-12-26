// Retry delay after the nth failed attempt: 30 s, 1 min, 2 min, ... capped at 30 min.
export function backoffMs(attempts: number): number {
  return Math.min(30 * 60_000, 30_000 * 2 ** Math.max(0, attempts - 1));
}

// The text stored for a failed send: the error's own message, never the object dump.
export function errorText(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return typeof error === "string" ? error : "unknown error";
}
