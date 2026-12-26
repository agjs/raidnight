import type { AttendanceMark } from "@/lib/attendance/Attendance.types";

export const MARK_FROM_SERVER: Record<string, AttendanceMark> = {
  attended: "attended",
  late: "late",
  cancelled_in_time: "cancelled",
  no_show: "no-show"
};

export const MARK_TO_SERVER: Record<
  AttendanceMark,
  "attended" | "late" | "cancelled_in_time" | "no_show"
> = {
  attended: "attended",
  late: "late",
  cancelled: "cancelled_in_time",
  "no-show": "no_show"
};
