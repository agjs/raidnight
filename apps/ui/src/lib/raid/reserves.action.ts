import type { IReserveState } from "@/lib/raid/Raid.types";
import { timesPicked } from "@/lib/raid/reserves.times";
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

/** Whether a second reserve may go on an item the player already picked: the raid allows it and a pick is left. */
export function canReserveAgain(
  state: Pick<IReserveState, "picks" | "limit" | "locked" | "perItem">,
  itemId: number
): boolean {
  const times = timesPicked(state.picks, itemId);

  return (
    !state.locked &&
    times > 0 &&
    times < state.perItem &&
    state.picks.length < state.limit
  );
}
