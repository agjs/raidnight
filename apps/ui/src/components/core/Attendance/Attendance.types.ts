import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import type { ClassName, RaidRole } from "@/lib/game/Game.types";

export interface IAttendanceProps {
  raidId: string;
}

export interface IAttendanceMarkOption {
  id: AttendanceMark;
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IAttendanceRowView {
  playerId: string;
  name: string;
  cls: ClassName;
  role: RaidRole;
  source: string;
  options: IAttendanceMarkOption[];
}

export interface IAttendanceCounts {
  attended: number;
  noShow: number;
  toMark: number;
}

export interface IAttendanceView {
  dateLine: string;
  counts: IAttendanceCounts;
  rows: IAttendanceRowView[];
  onSave: () => void;
}

export interface IAttendanceViewProps {
  view: IAttendanceView | null;
}
