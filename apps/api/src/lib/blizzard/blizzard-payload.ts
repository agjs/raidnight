/*
 * Reading Blizzard's untyped JSON. Every helper accepts anything and answers with a typed value or null/[] when the
 * field is missing or of the wrong kind, so a parser never has to trust the shape it is given.
 */
export function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

// Reads one key of an object; a missing key is undefined.
export function propertyOf(value: object, key: string): unknown {
  return Reflect.get(value, key);
}

// Follows a path of keys through nested objects; any step that is not an object gives undefined.
export function fieldAt(value: unknown, ...path: string[]): unknown {
  return path.reduce<unknown>(
    (current, key) =>
      isObject(current) ? propertyOf(current, key) : undefined,
    value
  );
}

export function listOf(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

// A string with its spaces trimmed; null when it is not a string or is blank.
export function textOf(value: unknown): string | null {
  const trimmed = typeof value === "string" ? value.trim() : "";

  return trimmed === "" ? null : trimmed;
}

// A string as it was sent, for values where the spacing is part of the answer; null when it is empty.
export function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

export function stringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function numberOrNull(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}
