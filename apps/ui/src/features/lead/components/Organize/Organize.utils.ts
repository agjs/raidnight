// Helpers shared by the Organize page and its parts: the clock, raid order, names, and guards for values the views need typed.
import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import { CLASSES } from "@/lib/game/classes";
import type { IRaidRef } from "@/lib/raid/Raid.types";
import { nowMs } from "@/lib/time/now";

import {
  NAMES_SHOWN,
  PLAYED_SHOWN
} from "@/features/lead/components/Organize/Organize.constants";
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

export function dayLabelOf(raid: IRaidRef): string {
  return new Date(`${raid.date}T${raid.start}`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short"
  });
}

/** Upcoming raids first, then the last few played, newest first: the raid a leader works on is nearly always the next. */
export function orderRaids(raids: IRaidRef[]): IRaidRef[] {
  const upcoming = raids.filter((raid) => !raid.finished);
  const played = raids
    .filter((raid) => raid.finished)
    .reverse()
    .slice(0, PLAYED_SHOWN);

  return [...upcoming, ...played];
}

/** The raid named in the address, or the first one in the list when none is named or it is not listed. */
export function chooseRaid(
  list: IRaidRef[],
  requestedId: string | null
): IRaidRef | undefined {
  const requested = list.find((raid) => raid.raidId === requestedId);

  return requested ?? list[0];
}

/** Names for a sentence: up to three, then how many more. */
export function joinNames(names: string[]): string {
  if (names.length <= NAMES_SHOWN) {
    return names.join(", ");
  }

  const shown = names.slice(0, NAMES_SHOWN).join(", ");

  return `${shown} and ${String(names.length - NAMES_SHOWN)} more`;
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
