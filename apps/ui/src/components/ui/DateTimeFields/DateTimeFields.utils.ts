import { cn } from "@/lib/classnames/cn";
import { nowMs } from "@/lib/time/now";

import {
  DATE_TIME_COPY,
  DATE_TIME_FORMAT,
  TRIGGER_CLASS
} from "@/components/ui/DateTimeFields/DateTimeFields.constants";
import type { DateTimeVariant } from "@/components/ui/DateTimeFields/DateTimeFields.types";

function isEmpty(value: string | undefined): boolean {
  return value === undefined || value === "";
}

/** The button or field's class: the toolbar's small button, or the form's field, which differs while nothing is picked. */
export function triggerClass(
  variant: DateTimeVariant,
  value: string | undefined
): string {
  if (variant === "button") {
    return TRIGGER_CLASS.button;
  }

  return cn(TRIGGER_CLASS.field, isEmpty(value) && TRIGGER_CLASS.fieldEmpty);
}

/** The class of the field's text: muted while it is the placeholder. */
export function triggerTextClass(
  value: string | undefined
): string | undefined {
  return isEmpty(value) ? TRIGGER_CLASS.placeholder : undefined;
}

/** What the trigger shows: the picked date, or the placeholder. */
export function triggerText(value: string | undefined): string {
  return value === undefined || isEmpty(value)
    ? DATE_TIME_COPY.placeholder
    : value;
}

/** "March 2027", as the calendar's heading reads it. */
export function monthTitle(date: Date): string {
  return date.toLocaleDateString(DATE_TIME_FORMAT.locale, {
    month: "long",
    year: "numeric"
  });
}

/** A time can be picked only if it is still to come. */
export function isFutureTime(time: Date): boolean {
  return time.getTime() > nowMs();
}

/** The panel opens under its field, aligned to the start or the end of it. */
export function panelPlacement(
  align: "start" | "end"
): "bottom-end" | "bottom-start" {
  return align === "end" ? "bottom-end" : "bottom-start";
}

/** The instant a picked date stands for, or null when the picker was cleared. */
export function instantOf(date: Date | null): number | null {
  return date === null ? null : date.getTime();
}
