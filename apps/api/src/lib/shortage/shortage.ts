import { requireFirst } from "../collections/require";
import { groupOf } from "../roles/roles";
import { GROUPS, ROLES } from "../roles/roles.constants";
import { type Group } from "../roles/roles.types";
import { countWords, listWords } from "../words/words";
import { MIN_FILLED, WORD } from "./shortage.constants";
import {
  type IBossNeed,
  type IMissing,
  type IOpenPlace,
  type IShortage,
} from "./shortage.types";

// playing[i]: how many play boss i in each group. raiders: players with a place in the raid.
export function shortageOf(
  size: number,
  bosses: IBossNeed[],
  playing: Record<Group, number>[],
  raiders: number
): IShortage {
  const open = openPlaces(bosses, playing);
  const few = isFewRaiders(size, raiders);

  return {
    level: levelOf(open, size, raiders),
    open,
    playing: raiders,
    size,
    summary: few
      ? placesStillOpen(size - raiders, size)
      : shortageSummary(open, bosses.length),
  };
}

/** The groups a line-up is short of, each with the most any one boss misses. Empty when every place is taken. */
export function missingFrom(open: readonly IOpenPlace[]): IMissing[] {
  return GROUPS.flatMap((group) => {
    const shorts = open
      .filter((place) => place.group === group)
      .map((place) => place.short);

    return shorts.length === 0 ? [] : [{ group, count: Math.max(...shorts) }];
  });
}

/** "1 tank and 2 healers". */
export function missingWords(missing: readonly IMissing[]): string {
  return listWords(
    missing.map(({ group, count }) => countWords(count, ...WORD[group]))
  );
}

function openPlaces(
  bosses: IBossNeed[],
  playing: Record<Group, number>[]
): IOpenPlace[] {
  return bosses.flatMap((boss, bossIndex) =>
    GROUPS.flatMap((group) => {
      const short = boss.needs[group] - (playing[bossIndex]?.[group] ?? 0);

      return short > 0 ? [{ boss: boss.name, group, short }] : [];
    })
  );
}

// While the raid is far from full, role by role is noise: one number says it.
function isFewRaiders(size: number, raiders: number): boolean {
  return raiders < Math.ceil(size * MIN_FILLED);
}

function levelOf(
  open: IOpenPlace[],
  size: number,
  raiders: number
): IShortage["level"] {
  const tankOrHealerOpen = open.some((place) => place.group !== "damage");

  if (tankOrHealerOpen || isFewRaiders(size, raiders)) {
    return "critical";
  }

  return open.length === 0 ? "none" : "playable";
}

function placesStillOpen(left: number, size: number): string {
  return `${left} of ${size} ${left === 1 ? "place" : "places"} still open`;
}

function shortageSummary(open: IOpenPlace[], bossCount: number): string {
  return GROUPS.flatMap((group) => {
    const places = open.filter((place) => place.group === group);

    if (places.length === 0) {
      return [];
    }

    const worst = Math.max(...places.map((place) => place.short));

    return [
      `${worst} ${WORD[group][worst === 1 ? 0 : 1]} short${whereText(places, bossCount)}`,
    ];
  }).join(", ");
}

function whereText(places: IOpenPlace[], bossCount: number): string {
  if (places.length === bossCount) {
    return bossCount === 1 ? "" : " on every boss";
  }

  if (places.length === 1) {
    return ` on ${requireFirst(places, "the one boss").boss}`;
  }

  return ` on ${places.length} of ${bossCount} bosses`;
}

/*
 * How many players of each group a raid still needs: for each group, the boss that is furthest from full. A seat's
 * role is stored as text, and only a real role fills a place ("out" is a player sitting the boss out).
 */
export function neededPlaces(
  bosses: readonly ({ id: number } & Record<Group, number>)[],
  seats: readonly { bossId: number; role: string }[]
): { group: Group; short: number }[] {
  return GROUPS.flatMap((group) => {
    const roles: readonly string[] = ROLES.filter(
      (role) => groupOf(role) === group
    );
    const short = Math.max(
      0,
      ...bosses.map(
        (boss) =>
          boss[group] -
          seats.filter(
            (seat) => seat.bossId === boss.id && roles.includes(seat.role)
          ).length
      )
    );

    return short > 0 ? [{ group, short }] : [];
  });
}
