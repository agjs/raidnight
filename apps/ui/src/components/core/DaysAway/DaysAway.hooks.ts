import {
  useAddDayChangeMutation,
  useRemoveDayChangeMutation
} from "@/lib/calendar/Calendar.mutations";
import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { dayText } from "@/lib/time/raid-week";
import { DAY_MINUTES } from "@/lib/time/raid-week.constants";

import { COPY } from "@/components/core/DaysAway/DaysAway.constants";
import type { IDaysAwayView } from "@/components/core/DaysAway/DaysAway.types";
import {
  awayChangeOn,
  comingDays
} from "@/components/core/DaysAway/DaysAway.utils";
import { useToast } from "@/components/ui/Toast/index";

/** The coming days a player usually raids on, each one a toggle that takes that date away or brings it back. */
export function useDaysAway(): IDaysAwayView | null {
  const { data: calendar } = useCalendar();
  const addAway = useAddDayChangeMutation();
  const removeAway = useRemoveDayChangeMutation();
  const toast = useToast();

  if (!calendar) {
    return null;
  }

  const { today, usual, dayChanges } = calendar;

  return {
    days: comingDays(today, usual, dayChanges).map((date) => {
      const change = awayChangeOn(dayChanges, date);
      const label = dayText(date, {
        weekday: "long",
        day: "numeric",
        month: "long"
      });

      return {
        date,
        weekday: dayText(date, { weekday: "short" }),
        day: dayText(date, { day: "numeric" }),
        away: change !== undefined,
        label,
        toggle: () => {
          if (change !== undefined) {
            removeAway.mutate([change.id], {
              onSuccess: () => {
                toast(`${COPY.backOn} ${label}.`);
              }
            });

            return;
          }

          addAway.mutate([date, 0, DAY_MINUTES, false], {
            onSuccess: () => {
              toast(`${COPY.awayOn} ${label}.`);
            },
            onError: (error) => {
              toast(error.message);
            }
          });
        }
      };
    })
  };
}
