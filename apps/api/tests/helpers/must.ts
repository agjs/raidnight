/**
 * Narrows a value a test expects to exist. When it is missing the test fails with the
 * name of the value, so a broken expectation reads as a clear failure, not a null crash.
 */
export function must<T>(value: T | null | undefined, label: string): T {
  if (value === null || value === undefined) {
    throw new Error(`expected ${label} to exist`);
  }

  return value;
}
