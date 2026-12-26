/**
 * Turns an unknown caught value into a readable string. Use this instead of
 * `String(error)` in logs: it keeps the message and appends the cause's message.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.cause instanceof Error && error.cause.message !== ""
      ? `${error.message} (caused by: ${error.cause.message})`
      : error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  if (error === null || error === undefined) {
    return "Unknown error";
  }

  try {
    const serialized: unknown = JSON.stringify(error);

    return typeof serialized === "string" ? serialized : "Unknown error";
  } catch {
    return "Unknown error";
  }
}
