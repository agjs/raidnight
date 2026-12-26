import { MARK_FROM_SERVER } from "@/lib/attendance/Attendance.tables";
import type {
  IAttendanceBody,
  IAttendanceRow,
  IAttendanceSheet
} from "@/lib/attendance/Attendance.types";
import type { ILeadPlayersBody } from "@/lib/community/Community.types";
import { classOf, specIdOf } from "@/lib/game/Game.utils";
import { roleOfSpec } from "@/lib/game/specs";
import type { IRaidInfo } from "@/lib/raid/Raid.types";

export function toAttendanceSheet(
  raid: IRaidInfo,
  rows: IAttendanceBody,
  players: ILeadPlayersBody
): IAttendanceSheet {
  const specOf = new Map(
    players.map((p) => [p.characterId, specIdOf(p.cls, p.spec)])
  );

  return {
    raid,
    rows: rows.map((r): IAttendanceRow => ({
      playerId: r.characterId,
      name: r.name,
      cls: classOf(r.cls),
      role: roleOfSpec(specOf.get(r.characterId) ?? "warrior/fury"),
      mark: r.result === null ? null : (MARK_FROM_SERVER[r.result] ?? null),
      source:
        r.result === null ? "Not marked yet" : "Marked by a leader or helper"
    }))
  };
}
