// A failed call. status is the HTTP status; code is Discord's error code when it sends one.
export class TransportError extends Error {
  readonly status: number;
  readonly code: number | undefined;
  // what Discord said was wrong with the request: field paths and its own messages, never what was sent
  readonly detail: string | undefined;

  constructor(
    status: number,
    code: number | undefined,
    message: string,
    detail?: string
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

// Refused for good: the player blocked the bot, or no shared way to DM. Retrying cannot help.
const BLOCKED_BY_USER = 403;
const CANNOT_MESSAGE_USER = 50007;
const CANNOT_SEND_TO_USER = 50278;

export function isPermanent(err: unknown): boolean {
  return (
    err instanceof TransportError &&
    (err.status === BLOCKED_BY_USER ||
      err.code === CANNOT_MESSAGE_USER ||
      err.code === CANNOT_SEND_TO_USER)
  );
}

/** Discord's JSON error code of a failed call, when it sent one. */
export function errorCodeOf(err: unknown): number | null {
  return err instanceof TransportError ? (err.code ?? null) : null;
}
