import type { GetBody } from "@/lib/api/client.types";
import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface IAttendanceRow {
  playerId: string;
  name: string;
  cls: ClassName;
  role: RaidRole;
  mark: AttendanceMark | null;
  source: string;
}

export type AttendanceMark = "attended" | "late" | "cancelled" | "no-show";

export interface IAttendanceSheet {
  raid: IRaidInfo;
  rows: IAttendanceRow[];
}

export type IAttendanceBody = GetBody<"/api/lead/raids/{id}/attendance">;
