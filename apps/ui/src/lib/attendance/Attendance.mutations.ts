import { useMutation, useQueryClient } from "@tanstack/react-query";

import { MARK_TO_SERVER } from "@/lib/attendance/Attendance.tables";
import type { AttendanceMark } from "@/lib/attendance/Attendance.types";
import { apiClient } from "@/lib/http/apiClient";
import { forgetShared } from "@/lib/session/Session.record";

export function useMarkAttendanceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ([raidId, playerId, mark]: [
      raidId: string,
      playerId: string,
      mark: AttendanceMark
    ]) => {
      await apiClient.PUT("/api/lead/raids/{id}/attendance", {
        params: { path: { id: raidId } },
        body: {
          entries: [{ characterId: playerId, result: MARK_TO_SERVER[mark] }]
        }
      });
    },
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}

/** Marks are saved as they are made, so saving only refreshes what is shown. */
export function useSaveAttendanceMutation() {
  const queryClient = useQueryClient();

  return useMutation<null, Error, [raidId: string]>({
    mutationFn: () => Promise.resolve(null),
    onSuccess: () => {
      forgetShared();

      return queryClient.invalidateQueries();
    }
  });
}
