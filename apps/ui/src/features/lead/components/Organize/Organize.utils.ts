// Helpers shared by the Organize page and its parts: the clock, raid order, names, and guards for values the views need typed.
import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import { CLASSES } from "@/lib/game/classes";
import { nowMs } from "@/lib/time/now";

import type {
  IKeyedPart,
  IRichPart
} from "@/features/lead/components/Organize/Organize.types";

const KNOWN_ROLES: RaidRole[] = ["tank", "healer", "melee", "ranged"];

/*
 * The one place the page reads the clock. Whether a raid has started, and how many days away it is, depend on it.
 */
export function currentTimeMs(): number {
  return nowMs();
}

export function raidStartMs(date: string, start: string): number {
  return new Date(`${date}T${start}`).getTime();
}

/** A raid's own page with the leader's drawer open, or the list of raids when no raid is named. */
export function runRaidPath(raidId: string | null): string {
  return raidId === null || raidId === ""
    ? "/raid"
    : `/raid/${encodeURIComponent(raidId)}?run=1`;
}

export function isKnownClass(value: string): value is ClassName {
  return CLASSES.some((cls) => cls === value);
}

export function isKnownRole(value: string): value is RaidRole {
  return KNOWN_ROLES.some((role) => role === value);
}

export function plainPart(text: string): IRichPart {
  return { text, isBold: false };
}

export function boldPart(text: string): IRichPart {
  return { text, isBold: true };
}

/** The raid switch on this page is fixed to one raid: choosing another is not offered here. */
export function noRaidChange(): undefined {
  return undefined;
}

/** Gives each part a key from its own text and style, counting repeats, so no list key is an array position. */
export function withKeys(parts: IRichPart[]): IKeyedPart[] {
  const seen = new Map<string, number>();

  return parts.map((part) => {
    const base = `${part.isBold ? "bold" : "plain"}:${part.text}`;
    const repeats = seen.get(base) ?? 0;

    seen.set(base, repeats + 1);

    return { key: `${base}#${String(repeats)}`, part };
  });
}
