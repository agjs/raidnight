/*
 * Reads a text from a payload (written by the service that made the change) without trusting its type.
 */

// The payload value as text when it is a string, a number or a boolean; the fallback when it is missing or another type.
export function textOf(value: unknown, fallback: string): string {
  if (typeof value === "string") {
    return value;
  }

  return typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : fallback;
}

// The payload value when it is a non-empty string; null otherwise.
export function nonEmptyText(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

// Whether a text or an id is there at all: not null and not empty.
export const isPresent = (value: string | null): value is string =>
  value !== null && value !== "";
