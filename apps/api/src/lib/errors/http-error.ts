/*
 * An error that carries an HTTP status. Raised only through `ApiErrors`
 * (see api-errors.ts); errorPlugin turns it into `{ error: message }` with that status.
 */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export function isHttpError(error: unknown): error is HttpError {
  return error instanceof HttpError;
}
