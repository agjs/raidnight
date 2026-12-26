/** The value under `key` when `value` is an object that has it, otherwise undefined. Reads unknown JSON without casts. */
export function fieldOf(value: unknown, key: string): unknown {
  return isObjectRecord(value) ? value[key] : undefined;
}

export function isObjectRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** A string that is present and not empty; use it instead of a truthiness check on optional text. */
export function hasText(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}
