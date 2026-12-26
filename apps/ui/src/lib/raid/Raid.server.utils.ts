import { isText, oneOf } from "@/lib/format/Text.utils";
import { ROLE_NAME } from "@/lib/game/specs";
import { BOSS_SLOTS } from "@/lib/raid/BossSlot.constants";
import type {
  BossSlot,
  ILineUpChange,
  IMinimums,
  IRaidInfo
} from "@/lib/raid/Raid.types";
import { localDate, localTime } from "@/lib/time/dates.local";
import { nowMs } from "@/lib/time/now";

export function raidInfoOf(
  base: {
    id: string;
    key: string;
    name: string;
    size: number;
    startsAt: string;
    lengthHours: number;
    lengthKnown?: boolean;
    status: string;
    leader: string;
    settledAt?: string | null;
    canReopen?: boolean;
    shortage?: {
      level: string;
      summary: string;
      decideBy: string | null;
      proceeding: boolean;
    } | null;
  },
  catalog: { guideUrl: string | null; requires: string[] }
): IRaidInfo {
  const start = new Date(base.startsAt);
  const end = new Date(start.getTime() + base.lengthHours * 3_600_000);
  const settleAt = new Date(start.getTime() - 24 * 3_600_000);

  return {
    id: base.id,
    key: base.key,
    name: base.name,
    size: base.size,
    date: localDate(start),
    start: localTime(start),
    end: base.lengthKnown === false ? null : localTime(end),
    status: base.status === "proposed" ? "proposed" : "confirmed",
    settled: Boolean(base.settledAt),
    canReopen: Boolean(base.canReopen),
    settles:
      isText(base.settledAt) ||
      base.status !== "confirmed" ||
      settleAt.getTime() <= nowMs()
        ? null
        : { date: localDate(settleAt), time: localTime(settleAt) },
    shortage: base.shortage
      ? {
          level: base.shortage.level === "critical" ? "critical" : "playable",
          summary: base.shortage.summary,
          proceeding: base.shortage.proceeding,
          decideBy: isText(base.shortage.decideBy)
            ? {
                date: localDate(new Date(base.shortage.decideBy)),
                time: localTime(new Date(base.shortage.decideBy))
              }
            : null
        }
      : null,
    leaderName: base.leader,
    guideUrl: catalog.guideUrl,
    requires: catalog.requires
  };
}

/** Roles a player's slots can hold, as the screens name them. */
function roleName(role: BossSlot): string {
  return role === "out" ? "out" : ROLE_NAME[role].toLowerCase();
}

/** The boss slot a server word names. Throws on a word the screens do not know. */
function slotOf(value: string | null | undefined): BossSlot {
  return oneOf(BOSS_SLOTS, value ?? "", "boss slot");
}

/** The line in the change list for one player: "comes in", "sits out", or "tank to healer". */
export function changeText(
  kind: ILineUpChange["kind"],
  from?: string | null,
  to?: string | null
): string {
  if (kind === "in") {
    return "comes in";
  }

  if (kind === "out") {
    return "sits out";
  }

  return `${roleName(slotOf(from))} to ${roleName(slotOf(to))}`;
}

export function minimumsFromServer(m: {
  gearMin: number | null;
  noShowsAllowed: number | null;
  longestWaitSpots: number;
}): IMinimums {
  return {
    gearMin: m.gearMin,
    noShowsAllowed: m.noShowsAllowed,
    longestWaitSpots: m.longestWaitSpots
  };
}
