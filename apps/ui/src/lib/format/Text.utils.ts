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

/** The most names a line carries one by one; the copy rule in docs/product/design.md. */
const NAMED_AT_MOST = 3;

/**
 * Names for one line: up to three in full, then how many more ("Ann, Bo, Cy and 4 more"). Every screen that
 * names people or things in a sentence shortens its list here.
 */
export function namesOrMore(names: string[]): string {
  if (names.length <= NAMED_AT_MOST) {
    return names.join(", ");
  }

  const shown = names.slice(0, NAMED_AT_MOST).join(", ");

  return `${shown} and ${String(names.length - NAMED_AT_MOST)} more`;
}
