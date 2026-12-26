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
  locked: boolean;
  remove: boolean;
  // the item is held for a player: nobody can soft-reserve it
  held?: boolean;
}): { ok: true } | { ok: false; reason: ReserveRefusal } {
  if (input.locked) {
    return { ok: false, reason: "locked" };
  }

  const has = input.picks.includes(input.itemId);

  if (input.remove) {
    return has ? { ok: true } : { ok: false, reason: "not_reserved" };
  }

  if (has) {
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
