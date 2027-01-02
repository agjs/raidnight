import type { RoleGroup } from "@/lib/game/specs";
import { localDayLabel, localTime } from "@/lib/time/dates.local";

import type { ICommunityPageBody } from "@/features/communities/Communities.types";
import { NEEDED_WORDS } from "@/features/communities/components/CommunityRaids/CommunityRaids.constants";
import type {
  IRecentRaidRow,
  IUpcomingRaidRow
} from "@/features/communities/components/CommunityRaids/CommunityRaids.types";

/** "2 healers", "1 tank". */
export function neededText(group: RoleGroup, short: number): string {
  const [one, more] = NEEDED_WORDS[group];

  return `${String(short)} ${short === 1 ? one : more}`;
}

/** The raids to come, at the reader's own time. */
export function upcomingRowsOf(
  raids: ICommunityPageBody["upcomingRaids"]
): IUpcomingRaidRow[] {
  return raids.map((raid) => {
    const start = new Date(raid.startsAt);

    return {
      key: `${raid.startsAt} ${raid.name}`,
      name: raid.name,
      when: `${localDayLabel(start)}, ${localTime(start)}`,
      needed: raid.needed.map(({ group, short }) => ({
        group,
        text: neededText(group, short)
      }))
    };
  });
}

export function recentRowsOf(
  raids: ICommunityPageBody["recentRaids"]
): IRecentRaidRow[] {
  return raids.map((raid) => ({
    key: `${raid.startsAt} ${raid.name}`,
    date: localDayLabel(new Date(raid.startsAt)),
    name: raid.name,
    bosses:
      raid.bossesKilled === null
        ? null
        : `${String(raid.bossesKilled)} of ${String(raid.bosses)}`,
    players: raid.players
  }));
}
