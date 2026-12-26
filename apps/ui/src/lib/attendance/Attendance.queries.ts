import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { IAttendanceSheet } from "@/lib/attendance/Attendance.types";
import { toAttendanceSheet } from "@/lib/attendance/Attendance.utils";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import { loadRaid } from "@/lib/raid/Raid.load";

export const useAttendance = (raidId: string) =>
  useQuery({
    queryKey: SHARED_KEYS.attendance(raidId),
    queryFn: async (): Promise<IAttendanceSheet> => {
      const [{ info }, rows, players] = await Promise.all([
        loadRaid(raidId),
        unwrap(
          apiClient.GET("/api/lead/raids/{id}/attendance", {
            params: { path: { id: raidId } }
          })
        ),
        unwrap(apiClient.GET("/api/lead/players"))
      ]);

      return toAttendanceSheet(info, rows, players);
    }
  });
