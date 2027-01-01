import { DEFAULT_RESERVE_LIMIT } from "./reserves.constants";
import { type ReserveRefusal } from "./reserves.types";

/*
 * Soft reserves rules. Pure.
 * Lock: a leader override if set ("locked" or "open"), else locked once the raid has started.
 */
export function reservesLocked(input: {
  override: string | null;
  startsAt: number;
  now: number;
}): boolean {
  if (input.override === "locked") {
    return true;
  }

  if (input.override === "open") {
    return false;
  }

  return input.now >= input.startsAt;
}

// Items keep the lowercase class names used in the item data; onlyClasses uses capitalised names.
export function usableBy(
  item: { classes: readonly string[]; onlyClasses?: readonly string[] | null },
  characterClass: string
): boolean {
  const cls = characterClass.toLowerCase();

  if (!item.classes.includes(cls)) {
    return false;
  }

  if (!item.onlyClasses || item.onlyClasses.length === 0) {
    return true;
  }

  return item.onlyClasses.some((className) => className.toLowerCase() === cls);
}

export function canReserve(input: {
  item: { classes: readonly string[]; onlyClasses?: readonly string[] | null };
  characterClass: string;
  picks: readonly number[];
  itemId: number;
  limit: number;
  // how many of the player's reserves may go on one item; 1 when the raid does not allow doubles
  perItem?: number;
  locked: boolean;
  remove: boolean;
  // the item is held for a player: nobody can soft-reserve it
  held?: boolean;
}): { ok: true } | { ok: false; reason: ReserveRefusal } {
  if (input.locked) {
    return { ok: false, reason: "locked" };
  }

  const times = timesPicked(input.picks, input.itemId);

  if (input.remove) {
    return times > 0 ? { ok: true } : { ok: false, reason: "not_reserved" };
  }

  if (times >= (input.perItem ?? 1)) {
    return { ok: false, reason: "already_reserved" };
  }

  if (input.held === true) {
    return { ok: false, reason: "held" };
  }

  if (!usableBy(input.item, input.characterClass)) {
    return { ok: false, reason: "not_usable" };
  }

  if (input.picks.length >= input.limit) {
    return { ok: false, reason: "limit" };
  }

  return { ok: true };
}

// How many of a player's picks are on one item. Picks list an item once for each reserve on it.
export function timesPicked(picks: readonly number[], itemId: number): number {
  return picks.filter((pick) => pick === itemId).length;
}

// Reserve rows as single reserves: a row with times 2 is listed twice, where it stands.
export function eachReserve<T extends { times: number }>(
  rows: readonly T[]
): T[] {
  return rows.flatMap((row) =>
    Array.from({ length: Math.max(1, row.times) }, () => row)
  );
}

// A name with how many reserves it stands for, when that is more than one: "Quill ×2".
export function withTimes(name: string, times: number): string {
  return times > 1 ? `${name} ×${times}` : name;
}

/*
 * A community's reserve rules as a raid carries them: how many items each player may reserve, and how many of
 * those may go on one item. A stored value that is not a whole number falls back; one item never takes more
 * than the player has.
 */
export function reserveRules(stored: ReadonlyMap<string, unknown>): {
  reserveLimit: number;
  reservePerItem: number;
} {
  const reserveLimit = wholeOr(
    stored.get("softReservesPerPlayer"),
    DEFAULT_RESERVE_LIMIT
  );
  const perItem = wholeOr(stored.get("softReservesPerItem"), 1);

  return {
    reserveLimit,
    reservePerItem: Math.max(1, Math.min(perItem, reserveLimit)),
  };
}

function wholeOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : fallback;
}
