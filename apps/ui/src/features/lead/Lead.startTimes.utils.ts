import type { ICalendarBody } from "@/lib/calendar/Calendar.types";
import type { IRaidInfo } from "@/lib/raid/Raid.types";
import { RANK_RULES } from "@/lib/raid/start-rules";
import { localDate, localDayLabel, localTime } from "@/lib/time/dates.local";

import type {
  IDayBest,
  IStartCandidate,
  IStartTimes,
  IStartTimesBody,
  IUnansweredBody
} from "@/features/lead/Lead.types";

/** The start-time page of one raid. `raid` is its catalog-backed info, `scheduled` the server's own record of it. */
export function toStartTimes(
  raid: IRaidInfo,
  scheduled: { startsAt: string; lengthHours: number },
  times: IStartTimesBody,
  calendar: ICalendarBody,
  unanswered: IUnansweredBody
): IStartTimes {
  const pool = calendar.find((r) => r.raidId === raid.id)?.pool ?? 0;
  const candidates: IStartCandidate[] = times.rows.map((r) => ({
    id: String(r.start),
    date: localDate(new Date(r.start)),
    start: localTime(new Date(r.start)),
    end: localTime(new Date(r.start + scheduled.lengthHours * 3_600_000)),
    playersFree: r.free,
    playerPool: pool,
    tanks: { have: r.have.tank, need: r.need.tank },
    healers: { have: r.have.healer, need: r.need.healer },
    damage: { have: r.have.damage, need: r.need.damage },
    core: r.core,
    best: r.best,
    confirmed:
      raid.status === "confirmed" &&
      Math.abs(new Date(scheduled.startsAt).getTime() - r.start) < 60_000
  }));
  // The best-ranked time on each day, in rank order.
  const weekBest: IDayBest[] = [];

  for (const c of candidates) {
    const day = localDayLabel(new Date(Number(c.id)));

    if (weekBest.some((d) => d.day === day)) {
      continue;
    }

    weekBest.push({
      day,
      start: c.start,
      playersFree: c.playersFree,
      playerPool: c.playerPool
    });
  }

  return {
    raid,
    candidates,
    weekBest,
    rankRules: RANK_RULES,
    unanswered
  };
}
