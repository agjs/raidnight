import type { IReserveState } from "@/lib/raid/Raid.types";
import type { ReserveAction } from "@/lib/raid/reserves.types";

/** What the button for one item should do. */
export function reserveAction(
  state: Pick<IReserveState, "picks" | "limit" | "locked">,
  itemId: number
): ReserveAction {
  if (state.picks.includes(itemId)) {
    return state.locked ? "locked" : "undo";
  }

  if (state.locked) {
    return "locked";
  }

  return state.picks.length >= state.limit ? "full" : "reserve";
}

export function picksLeft(
  state: Pick<IReserveState, "picks" | "limit" | "locked">
): number {
  if (state.locked) {
    return 0;
  }

  return state.limit - state.picks.length;
}
