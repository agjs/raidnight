import { NAMED_AT_MOST } from "./words.constants";

/*
 * The copy rule for every text a person reads: count the usual, name only the exceptions, and never list more
 * than three things (docs/product/design.md, "How the planner words things"). Messages shorten their lists
 * here, so no message writes its own.
 */

// "Ann", "Ann and Bo", "Ann, Bo and Cy": a list a sentence can carry. Callers keep it to three.
export function listWords(items: string[]): string {
  return items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1) ?? ""}`;
}

// "1 boss", "8 bosses".
export function countWords(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

// Whether a list is short enough to be named in full.
export function isNameable(items: readonly unknown[]): boolean {
  return items.length <= NAMED_AT_MOST;
}

// Up to three things by name, more than three as a count: "Ann and Bo", "5 bosses".
export function namedOrCounted(
  items: string[],
  one: string,
  many: string
): string {
  return isNameable(items)
    ? listWords(items)
    : countWords(items.length, one, many);
}

/*
 * A share of a whole, said the shortest way: three or fewer by name, all of them as "all 13 bosses", anything
 * else as "11 of 13 bosses". `whole` is how many there are in all; `many` is the plural ("bosses").
 */
export function shareWords(
  items: string[],
  whole: number,
  many: string
): string {
  if (isNameable(items)) {
    return listWords(items);
  }

  return items.length === whole
    ? `all ${whole} ${many}`
    : `${items.length} of ${whole} ${many}`;
}

/*
 * Lines of a message or card, kept to three: a longer list becomes the one line `counted` makes from how
 * many there are.
 */
export function linesOrCounted(
  lines: string[],
  counted: (count: number) => string
): string[] {
  return isNameable(lines) ? lines : [counted(lines.length)];
}
