import { nowMs } from "@/lib/time/now";

import { COPY } from "@/components/core/TimePick/TimePick.constants";
import type {
  ITimePickProps,
  ITimePickView
} from "@/components/core/TimePick/TimePick.types";
import {
  describePick,
  findBestRow,
  whenText
} from "@/components/core/TimePick/TimePick.utils";

export function useTimePick({
  options,
  value,
  onChange,
  current
}: ITimePickProps): ITimePickView {
  const best = findBestRow(options.rows);

  const onDateChange = (ms: number | null) => {
    const isFuture = ms !== null && ms > nowMs();

    onChange(isFuture ? ms : null);
  };

  return {
    value,
    said: describePick(options, value, current),
    suggestion:
      best === undefined || best.start === value
        ? null
        : {
            label: `${COPY.mostFreePrefix} ${whenText(best.start)}`,
            onSelect: () => {
              onChange(best.start);
            }
          },
    onDateChange
  };
}
