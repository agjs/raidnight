import { ApiErrors } from "../errors";

/*
 * Guards for reads that must succeed: the row an insert returned, a seeded entry, a list position the caller
 * computed. A missing entry here is a broken assumption, so these throw with the name of what was expected,
 * instead of passing `undefined` on.
 */
export function requireFirst<T>(items: readonly T[], what: string): T {
  return requireAt(items, 0, what);
}

export function requireAt<T>(
  items: readonly T[],
  index: number,
  what: string
): T {
  const item = items.at(index);

  if (item === undefined) {
    throw ApiErrors.internal(`expected ${what} to exist`);
  }

  return item;
}

export function requireKey<V>(
  record: Readonly<Record<string, V>>,
  key: string,
  what: string
): V {
  const value = Object.hasOwn(record, key) ? record[key] : undefined;

  if (value === undefined) {
    throw ApiErrors.internal(`expected ${what} to exist`);
  }

  return value;
}

export function requireValue<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) {
    throw ApiErrors.internal(`expected ${what} to exist`);
  }

  return value;
}
