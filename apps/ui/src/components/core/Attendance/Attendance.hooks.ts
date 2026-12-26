import {
  useMarkAttendanceMutation,
  useSaveAttendanceMutation
} from "@/lib/attendance/Attendance.mutations";
import { useAttendance as useAttendanceSheet } from "@/lib/attendance/Attendance.queries";
import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import { longDate } from "@/lib/time/dates";

import type {
  IAttendanceProps,
  IAttendanceView
} from "@/components/core/Attendance/Attendance.types";
import {
  buildAttendanceRows,
  buildCounts
} from "@/components/core/Attendance/Attendance.utils";
import { useToast } from "@/components/ui/Toast/index";

export function useAttendance({
  raidId
}: IAttendanceProps): IAttendanceView | null {
  const { data } = useAttendanceSheet(raidId);
  const mark = useMarkAttendanceMutation();
  const save = useSaveAttendanceMutation();
  const toast = useToast();

  if (data === undefined) {
    return null;
  }

  const onMark = (playerId: string, id: AttendanceMark) => {
    mark.mutate([raidId, playerId, id]);
  };

  return {
    dateLine: longDate(data.raid.date),
    counts: buildCounts(data.rows),
    rows: buildAttendanceRows(data.rows, onMark),
    onSave: () => {
      save.mutate([raidId], {
        onSuccess: () => {
          toast(`Attendance saved for ${data.raid.name}.`);
        }
      });
    }
  };
}
