import { requireValue } from "../collections/require";
import { byId } from "../ids/ids";
import { groupOf } from "../roles/roles";
import { GROUPS } from "../roles/roles.constants";
import { type Group, type Role } from "../roles/roles.types";
import {
  type IBossIn,
  type IBossPlan,
  type IPlayerIn,
  type ISitRecord,
  type ISwitchRecord,
  type Slot,
} from "./roster.types";
import { firstDifference } from "./roster-order.utils";

/*
 * One boss's line-up: role switches first (a short group takes a dual-spec player from a group with spare),
 * then the sit-outs for every group that has more than it needs. quotaLeft is shared across bosses, so each
 * sit-out uses up some of a player's quota for the whole raid.
 */
export function planBoss(
  index: number,
  boss: IBossIn,
  inRaidList: IPlayerIn[],
  quotaLeft: Map<string, number>
): IBossPlan {
  const effective = new Map<string, Role>(
    inRaidList.map((player) => [player.id, player.main])
  );
  const switches = switchRoles(boss, inRaidList, effective);
  const sitting = sitOut(index, boss, inRaidList, effective, quotaLeft);
  const sitIds = new Set(sitting.map((record) => record.id));
  const lineup: Record<string, Slot> = Object.fromEntries(
    inRaidList.map(
      (player) =>
        [
          player.id,
          sitIds.has(player.id) ? "out" : roleIn(effective, player.id),
        ] as const
    )
  );

  return {
    index,
    name: boss.name,
    lineup,
    sitting,
    switches,
    shortages: shortagesOf(boss, inRaidList, effective, sitIds),
  };
}

function roleIn(effective: Map<string, Role>, id: string): Role {
  return requireValue(effective.get(id), `a role for player ${id}`);
}

function countIn(
  inRaidList: IPlayerIn[],
  effective: Map<string, Role>,
  group: Group
): number {
  return inRaidList.filter(
    (player) => groupOf(roleIn(effective, player.id)) === group
  ).length;
}

function switchRoles(
  boss: IBossIn,
  inRaidList: IPlayerIn[],
  effective: Map<string, Role>
): ISwitchRecord[] {
  const switches: ISwitchRecord[] = [];
  const switched = new Set<string>();
  const countGroup = (group: Group) => countIn(inRaidList, effective, group);

  for (const group of GROUPS) {
    while (countGroup(group) < boss.needs[group]) {
      const pick = inRaidList.find((player) => {
        if (!canSwitchInto(player, group, switched)) {
          return false;
        }

        const from = groupOf(roleIn(effective, player.id));

        return from !== group && countGroup(from) > boss.needs[from];
      });

      const to = pick?.second ?? null;

      if (pick === undefined || to === null) {
        break;
      }

      const from = roleIn(effective, pick.id);

      effective.set(pick.id, to);
      switched.add(pick.id);
      switches.push({ id: pick.id, from, to });
    }
  }

  return switches;
}

function canSwitchInto(
  player: IPlayerIn,
  group: Group,
  switched: Set<string>
): boolean {
  return (
    player.canSwitch &&
    player.second !== null &&
    !switched.has(player.id) &&
    groupOf(player.second) === group
  );
}

/*
 * Each group sits its surplus. The first pass respects protection; the second overrides it, and only then
 * does a protected player sit.
 */
function sitOut(
  index: number,
  boss: IBossIn,
  inRaidList: IPlayerIn[],
  effective: Map<string, Role>,
  quotaLeft: Map<string, number>
): ISitRecord[] {
  const sitting: ISitRecord[] = [];
  const countGroup = (group: Group) => countIn(inRaidList, effective, group);

  for (const pass of [1, 2] as const) {
    for (const group of GROUPS) {
      const surplus = Math.max(0, countGroup(group) - boss.needs[group]);

      while (
        sitting.filter((record) => record.group === group).length < surplus
      ) {
        const pick = pickSitter(
          index,
          inRaidList,
          effective,
          group,
          sitting,
          quotaLeft,
          pass === 2
        );

        if (pick === undefined) {
          break;
        }

        sitting.push({
          id: pick.id,
          group,
          rule: pass === 1 ? "quota" : "protection-overridden",
          quotaLeft: requireValue(
            quotaLeft.get(pick.id),
            `a quota for ${pick.id}`
          ),
          score: pick.score,
        });
        quotaLeft.set(
          pick.id,
          requireValue(quotaLeft.get(pick.id), "a quota") - 1
        );
      }
    }
  }

  return sitting;
}

// Most quota left first, then lowest score. Protected players are only candidates in the override pass.
function pickSitter(
  index: number,
  inRaidList: IPlayerIn[],
  effective: Map<string, Role>,
  group: Group,
  sitting: ISitRecord[],
  quotaLeft: Map<string, number>,
  overrideProtection: boolean
): IPlayerIn | undefined {
  const sitIds = new Set(sitting.map((record) => record.id));
  const quotaOf = (id: string) =>
    requireValue(quotaLeft.get(id), `a quota for ${id}`);
  const pool = inRaidList
    .filter(
      (player) =>
        !sitIds.has(player.id) &&
        groupOf(roleIn(effective, player.id)) === group &&
        (overrideProtection || !isProtected(player, index))
    )
    .sort((first, second) =>
      firstDifference(
        quotaOf(second.id) - quotaOf(first.id),
        first.score - second.score,
        byId(first.id, second.id)
      )
    );

  return pool[0];
}

function isProtected(player: IPlayerIn, index: number): boolean {
  return (
    player.explicitProtect === index || player.reservedBosses.includes(index)
  );
}

function shortagesOf(
  boss: IBossIn,
  inRaidList: IPlayerIn[],
  effective: Map<string, Role>,
  sitIds: Set<string>
): { group: Group; short: number }[] {
  const playingIn = (group: Group) =>
    inRaidList.filter(
      (player) =>
        !sitIds.has(player.id) &&
        groupOf(roleIn(effective, player.id)) === group
    ).length;

  return GROUPS.filter((group) => playingIn(group) < boss.needs[group]).map(
    (group) => ({ group, short: boss.needs[group] - playingIn(group) })
  );
}
