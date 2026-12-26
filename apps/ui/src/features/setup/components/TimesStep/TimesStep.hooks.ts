import { useCalendar } from "@/lib/calendar/Calendar.queries";

import type {
  ITimesStepProps,
  ITimesStepView
} from "@/features/setup/components/TimesStep/TimesStep.types";

/**
 * The usual times as the calendar holds them now, falling back to the ones the flow started with.
 */
export function useTimesStep({ usual }: ITimesStepProps): ITimesStepView {
  const { data: calendar } = useCalendar();

  return { usual: calendar?.usual ?? usual };
}
