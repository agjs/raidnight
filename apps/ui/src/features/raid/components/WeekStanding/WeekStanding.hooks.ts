import { cn } from "@/lib/classnames/cn";

import {
  CAL_ST,
  TONE_CLASS
} from "@/features/raid/components/WeekStanding/WeekStanding.constants";

/** The standing's class: the calendar's tone colour on the shared base class. */
export function useStandingClass(tone: string): string {
  return cn(CAL_ST, TONE_CLASS[tone]);
}
