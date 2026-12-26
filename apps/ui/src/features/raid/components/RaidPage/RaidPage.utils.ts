import type { IRaidRef, Standing } from "@/lib/raid/Raid.types";
import type { ISession } from "@/lib/session/Session.types";

import type { RaidStanding } from "@/features/raid/components/AnswerActions/index";
import type { RaidTab } from "@/features/raid/components/RaidTabs/index";

/** The tab named in the address. Attendance only opens for those who may mark it, once the raid is over. */
export function tabOf(
  param: string | undefined,
  hasAttendance: boolean
): RaidTab {
  if (param === "loot" || param === "week") {
    return param;
  }

  if (param === "attendance" && hasAttendance) {
    return "attendance";
  }

  return "lineup";
}

export function pathOf(raidId: string, tab: RaidTab): string {
  return tab === "lineup"
    ? `/raid/${encodeURIComponent(raidId)}`
    : `/raid/${encodeURIComponent(raidId)}/${encodeURIComponent(tab)}`;
}

/** The raids the arrows step through: those still to come and the one shown, in date order. */
export function steppableRaids(raids: IRaidRef[], raidId: string): string[] {
  return raids
    .filter((raid) => !raid.finished || raid.raidId === raidId)
    .map((raid) => raid.raidId);
}

export function neighbourOf(
  order: string[],
  raidId: string,
  offset: number
): string | undefined {
  return order[(order.indexOf(raidId) + offset + order.length) % order.length];
}

/** Only a pressed yes signs a player up; usual hours just shape the question. */
export function standingOf(standing: Standing): RaidStanding {
  if (standing === "in" || standing === "out") {
    return standing;
  }

  return "ask";
}

export function editRoleOf(role: ISession["role"]): "leader" | "helper" | null {
  if (role === "leader" || role === "admin") {
    return "leader";
  }

  return role === "helper" ? "helper" : null;
}
