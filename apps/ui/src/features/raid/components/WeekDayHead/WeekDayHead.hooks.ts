import { useToast } from "@/components/ui/Toast/index";

import {
  useAddDayChangeMutation,
  useRemoveDayChangeMutation
} from "@/features/raid/Raid.days.mutations";
import type { IWeekDayView } from "@/features/raid/components/WeekGrid/WeekGrid.types";

/**
 * The away mark for one day: marks the day away, or brings back the usual hours. The day is away for the whole day.
 */
export function useWeekDayAway(day: IWeekDayView): () => void {
  const addAway = useAddDayChangeMutation();
  const removeAway = useRemoveDayChangeMutation();
  const toast = useToast();

  return () => {
    if (day.awayChangeId !== null) {
      removeAway.mutate([day.awayChangeId], {
        onSuccess: () => {
          toast(day.backMessage);
        }
      });

      return;
    }

    addAway.mutate([day.date, 0, 24, false], {
      onSuccess: () => {
        toast(day.awayMessage);
      },
      onError: (error) => {
        toast(error.message);
      }
    });
  };
}
