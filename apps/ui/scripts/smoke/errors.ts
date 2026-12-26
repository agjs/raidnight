/*
 * The text of a thrown value for a FAIL line. Errors keep their message; anything else is shown as JSON.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return stringifyOrUnknown(error) ?? "unknown error";
}

// JSON.stringify returns undefined for values JSON cannot hold, such as undefined itself.
function stringifyOrUnknown(value: unknown): string | undefined {
  return JSON.stringify(value);
}
