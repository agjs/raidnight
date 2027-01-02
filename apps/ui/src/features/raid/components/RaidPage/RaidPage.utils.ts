import type { IRaidRef, Standing } from "@/lib/raid/Raid.types";
import type { ISession } from "@/lib/session/Session.types";

import type { RaidStanding } from "@/features/raid/components/AnswerActions/index";
import type { RaidTab } from "@/features/raid/components/RaidTabs/index";

/**
 * The tab named in the address. Both teams side by side for a raid that was split. The record opens once the raid is over or has a report; attendance only for those
 * who may mark it, once the raid is over.
 */
export function tabOf(
  param: string | undefined,
  hasAttendance: boolean,
  hasRecord = false,
  hasTeams = false
): RaidTab {
  if (param === "teams" && hasTeams) {
    return "teams";
  }

  if (param === "loot") {
    return param;
  }

  if (param === "record" && hasRecord) {
    return "record";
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

/** The raids the arrows step through: every raid of the community in date order, past ones included. */
export function steppableRaids(raids: IRaidRef[]): string[] {
  return raids.map((raid) => raid.raidId);
}

/** The raid before or after the one shown. None past either end: the arrows do not wrap from the newest to the oldest. */
export function neighbourOf(
  order: string[],
  raidId: string,
  offset: number
): string | undefined {
  const at = order.indexOf(raidId);

  return at < 0 ? undefined : order[at + offset];
}

/** A confirmed raid that has started and that nobody has ended yet. */
export function isLive(
  status: string,
  started: boolean,
  ended: boolean
): boolean {
  return status === "confirmed" && started && !ended;
}

/**
 * Whether the raid's own link still invites: the raid is open, which is proposed or confirmed and not ended. An
 * ended or cancelled raid's link invites nobody. The server decides the same way (OPEN_RAID_STATUSES).
 */
export function invitesStill(status: string, ended: boolean): boolean {
  return !ended && (status === "proposed" || status === "confirmed");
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
