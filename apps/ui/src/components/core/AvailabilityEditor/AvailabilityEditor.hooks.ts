import { useMemo, useRef, useState } from "react";

import { useSetUsualSlotsMutation } from "@/lib/calendar/Calendar.mutations";
import type { Weekday } from "@/lib/time/Time.types";
import { WEEK_DAYS } from "@/lib/time/dates";
import { QUARTER, clock, withNight } from "@/lib/time/nights";

import { DAY_MINUTES } from "@/components/core/AvailabilityEditor/AvailabilityEditor.constants";
import type {
  IAvailabilityEditorProps,
  IAvailabilityView,
  IHourPickProps,
  IHourPickView,
  INightRange
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.types";
import {
  centreInList,
  dayRowView,
  lastSetRange,
  summaryText
} from "@/components/core/AvailabilityEditor/AvailabilityEditor.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";
import { useToast } from "@/components/ui/Toast/index";

/** The whole week's switches and times, and the summary line. Every change saves at once. */
export function useAvailabilityEditor({
  usual
}: IAvailabilityEditorProps): IAvailabilityView {
  const save = useSetUsualSlotsMutation();
  const toast = useToast();

  const setDay = (day: Weekday, range: INightRange | null) => {
    save.mutate([withNight(usual, day, range)], {
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const lastSet = lastSetRange(usual);

  return {
    rows: WEEK_DAYS.map((day) => dayRowView(day, usual, setDay, lastSet)),
    summary: summaryText(usual.length * QUARTER)
  };
}

/** One time as a button that opens the list of times beside it. A press outside or Escape closes the list. */
export function useHourPick({
  label,
  value,
  options,
  onPick
}: IHourPickProps): IHourPickView {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const inside = useMemo(() => [box], []);

  const close = () => {
    setOpen(false);
  };

  useDismissOnOutside(open, close, inside, "pointerdown");

  return {
    open,
    box,
    buttonLabel: `${label}: ${clock(value)}`,
    valueText: clock(value),
    options: options.map((night) => {
      const selected = night === value;

      return {
        key: String(night),
        text: clock(night),
        selected,
        nextDay: night >= DAY_MINUTES,
        centre: selected ? centreInList : undefined,
        choose: () => {
          setOpen(false);

          if (!selected) {
            onPick(night);
          }
        }
      };
    }),
    toggle: () => {
      setOpen((current) => !current);
    }
  };
}
