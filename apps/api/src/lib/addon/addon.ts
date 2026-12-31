import { MAX_GROUPS } from "./addon.constants";
import { type IAddonPlan, type IPlanInput } from "./addon.types";
import { groupBy } from "../collections/group-by";

// "Warrior" as the site writes a class, "WARRIOR" as the game does.
export function classToken(cls: string): string {
  return cls.toUpperCase().replace(/[^A-Z]/g, "");
}

function uniqueSorted(numbers: number[]): number[] {
  return [...new Set(numbers)].sort((left, right) => left - right);
}

/*
 * Group 1 first; a group nobody is in is an empty list. Players without a group, or with one the game does not have,
 * are left out: the addon leaves them where they are.
 */
function groupsOf(
  playing: string[],
  groups: ReadonlyMap<string, number> | undefined,
  numberOf: ReadonlyMap<string, number>
): number[][] {
  if (groups === undefined) {
    return [];
  }

  const seated = playing.flatMap((id) => {
    const group = groups.get(id);
    const number = numberOf.get(id);

    return number === undefined ||
      group === undefined ||
      !Number.isInteger(group) ||
      group < 1 ||
      group > MAX_GROUPS
      ? []
      : [{ group, number }];
  });
  const highest = seated.reduce((top, entry) => Math.max(top, entry.group), 0);

  return Array.from({ length: highest }, (_unused, index) =>
    uniqueSorted(
      seated
        .filter((entry) => entry.group === index + 1)
        .map((entry) => entry.number)
    )
  );
}

function reservesOf(input: IPlanInput, numbers: (ids: string[]) => number[]) {
  const byItem = groupBy(input.reserves, (reserve) => reserve.itemId);

  return [...byItem]
    .map(([itemId, rows]) => ({
      i: itemId,
      n: rows[0]?.itemName ?? "",
      ids: rows.map((row) => row.characterId),
    }))
    .sort((left, right) => left.i - right.i)
    .map((reserve) => {
      const extra = extraReserves(reserve.ids, numbers);

      return {
        i: reserve.i,
        n: reserve.n,
        p: numbers(reserve.ids),
        ...(extra.length > 0 ? { x: extra } : {}),
        ...bossField(input, reserve.i),
      };
    })
    .filter((reserve) => reserve.p.length > 0);
}

/*
 * A double reserve names its player twice among an item's reserves. `p` lists each player once, as it always has,
 * so an addon from before double reserves still reads the plan (and gives that player one roll); `x` lists the
 * player once more for each further reserve.
 */
function extraReserves(
  ids: string[],
  numbers: (ids: string[]) => number[]
): number[] {
  return ids
    .filter((id, index) => ids.indexOf(id) !== index)
    .flatMap((id) => numbers([id]))
    .toSorted((left, right) => left - right);
}

// The boss that drops an item, as the plan's own boss position; left out when no boss of the plan does.
function bossField(input: IPlanInput, itemId: number): { b?: number } {
  const position = input.bossOf?.get(itemId);

  return position !== undefined &&
    input.bosses.some((boss) => boss.position === position)
    ? { b: position }
    : {};
}

function byFirstNameThenId(
  left: IPlanInput["players"][number],
  right: IPlanInput["players"][number]
): number {
  const byName = left.firstName.localeCompare(right.firstName);

  return byName === 0 ? left.id.localeCompare(right.id) : byName;
}

export function buildPlan(input: IPlanInput): IAddonPlan {
  const players = [...input.players].sort(byFirstNameThenId);
  const numberOf = new Map(
    players.map((player, index) => [player.id, index + 1])
  );
  const numbers = (ids: string[]) =>
    uniqueSorted(
      ids.flatMap((id) => {
        const number = numberOf.get(id);

        return number === undefined ? [] : [number];
      })
    );

  return {
    v: 1,
    kind: "plan",
    made: Math.floor(input.madeAt.getTime() / 1000),
    raid: {
      id: input.raid.id,
      name: input.raid.name,
      key: input.raid.key,
      at: Math.floor(input.raid.startsAt.getTime() / 1000),
      size: input.raid.size,
      community: input.raid.community,
    },
    players: players.map((player) => ({
      id: player.id,
      n: player.firstName,
      s: player.surname,
      c: classToken(player.cls),
      r: player.role,
      ...(player.benched ? { b: true as const } : {}),
    })),
    bosses: [...input.bosses]
      .sort((left, right) => left.position - right.position)
      .map((boss) => {
        const groups = groupsOf(boss.playing, boss.groups, numberOf);

        return {
          p: boss.position,
          n: boss.name,
          a: boss.aliases,
          in: numbers(boss.playing),
          ...(groups.length > 0 ? { g: groups } : {}),
        };
      }),
    reserves: reservesOf(input, numbers),
    holds: input.holds
      .flatMap((hold) => {
        const number = numberOf.get(hold.characterId);

        return number === undefined
          ? []
          : [
              {
                i: hold.itemId,
                n: hold.itemName,
                p: number,
                ...bossField(input, hold.itemId),
              },
            ];
      })
      .sort((left, right) => left.i - right.i),
    sales: input.sales
      .map((sale) => ({ i: sale.itemId, n: sale.itemName, g: sale.priceGold }))
      .sort((left, right) => left.i - right.i),
  };
}
