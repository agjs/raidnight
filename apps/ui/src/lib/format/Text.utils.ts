/** The one of `options` that `value` is. Throws on a word the screens do not know. */
export function oneOf<T extends string>(
  options: readonly T[],
  value: string,
  what: string
): T {
  const found = options.find((option) => option === value);

  if (found === undefined) {
    throw new Error(`unknown ${what} ${value}`);
  }

  return found;
}

/** A text value that is present and not empty. */
export function isText(value: string | null | undefined): value is string {
  return value !== null && value !== undefined && value !== "";
}

export function capitalise(text: string): string {
  return text === "" ? text : text.charAt(0).toUpperCase() + text.slice(1);
}
