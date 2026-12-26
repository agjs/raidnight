import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type { ICalendarView } from "@/lib/calendar/Calendar.types";
import { toCalendarView, toUsualSlots } from "@/lib/calendar/Calendar.utils";
import { loadCatalog } from "@/lib/catalog/Catalog.load";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import { nowMs } from "@/lib/time/now";

export const useCalendar = () =>
  useQuery({
    queryKey: SHARED_KEYS.calendar(),
    queryFn: async (): Promise<ICalendarView> => {
      const [rows, usual, page, changes] = await Promise.all([
        unwrap(apiClient.GET("/api/calendar")),
        unwrap(apiClient.GET("/api/me/usual-times")),
        unwrap(apiClient.GET("/api/me/page")),
        unwrap(apiClient.GET("/api/me/overrides"))
      ]);

      return toCalendarView({
        rows,
        usual: toUsualSlots(usual),
        page,
        changes,
        catalog: (await loadCatalog()).raids,
        now: new Date(nowMs())
      });
    }
  });
