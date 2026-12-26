import type {
  AttendanceMark,
  IAttendanceRow
} from "@/lib/attendance/Attendance.types";

import { MARK_OPTIONS } from "@/components/core/Attendance/Attendance.constants";
import type {
  IAttendanceCounts,
  IAttendanceRowView
} from "@/components/core/Attendance/Attendance.types";

export function countAttended(rows: IAttendanceRow[]): number {
  return rows.filter((row) => row.mark === "attended" || row.mark === "late")
    .length;
}

export function countNoShows(rows: IAttendanceRow[]): number {
  return rows.filter((row) => row.mark === "no-show").length;
}

export function countToMark(rows: IAttendanceRow[]): number {
  return rows.filter((row) => row.mark === null).length;
}

export function buildCounts(rows: IAttendanceRow[]): IAttendanceCounts {
  return {
    attended: countAttended(rows),
    noShow: countNoShows(rows),
    toMark: countToMark(rows)
  };
}

export function buildAttendanceRows(
  rows: IAttendanceRow[],
  onMark: (playerId: string, mark: AttendanceMark) => void
): IAttendanceRowView[] {
  return rows.map((row) => ({
    playerId: row.playerId,
    name: row.name,
    cls: row.cls,
    role: row.role,
    source: row.source,
    options: MARK_OPTIONS.map((option) => ({
      id: option.id,
      label: option.label,
      isOn: row.mark === option.id,
      onSelect: () => {
        onMark(row.playerId, option.id);
      }
    }))
  }));
}
