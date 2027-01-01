import { timesMark } from "@/lib/raid/reserves";

import type { IPicksRowProps } from "@/features/raid/components/PicksRow/PicksRow.types";

export function usePicksRow(
  props: IPicksRowProps
): IPicksRowProps & { timesText: string } {
  return { ...props, timesText: timesMark(props.times ?? 1).trim() };
}
