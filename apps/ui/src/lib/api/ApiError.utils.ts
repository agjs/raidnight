/** The message the server sends in `{ error }`, or the fallback when the body has none. */
export function messageFromBody(
  body: unknown,
  fallback = "Request failed"
): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }

  return fallback;
}
