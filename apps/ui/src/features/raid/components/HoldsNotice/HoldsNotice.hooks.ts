import type {
  IHoldsNoticeProps,
  IHoldsNoticeView
} from "@/features/raid/components/HoldsNotice/HoldsNotice.types";
import {
  findHeldItem,
  holdsTitle
} from "@/features/raid/components/HoldsNotice/HoldsNotice.utils";

export function useHoldsNotice({
  holds,
  loot
}: IHoldsNoticeProps): IHoldsNoticeView {
  return {
    title: holdsTitle(holds.length),
    rows: holds.map((hold) => ({
      hold,
      found: findHeldItem(loot, hold.itemId),
      reason: hold.reason === "" ? null : hold.reason
    }))
  };
}
