import { shortDate } from "@/lib/time/dates";

import type { IPastRaid } from "@/features/raid/Raid.types";
import {
  COPY,
  MINE
} from "@/features/raid/components/PastRaids/PastRaids.constants";
import type { IPastRaidRow } from "@/features/raid/components/PastRaids/PastRaids.types";

/** How many played: the attendance count once it is marked, the size of the line-up until then. */
export function playedText(raid: IPastRaid): string {
  return raid.played === null
    ? `${String(raid.lineUp)} in the line-up`
    : `${String(raid.played)} of ${String(raid.lineUp)} played`;
}

export function toPastRow(raid: IPastRaid): IPastRaidRow {
  return {
    key: raid.raidId,
    to: `/raid/${encodeURIComponent(raid.raidId)}`,
    name: raid.name,
    meta: `${shortDate(raid.date)}${COPY.separator}${playedText(raid)}`,
    mine: raid.mine === null ? null : (MINE[raid.mine] ?? null)
  };
}
