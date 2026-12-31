import { type ReserveAction, timesMark } from "@/lib/raid/reserves";

import { COPY } from "@/features/raid/components/ReserveButton/ReserveButton.constants";

export function reserveLabel(
  action: ReserveAction,
  isPicked: boolean,
  times = 1
): string {
  if (action === "locked" && isPicked) {
    return `${COPY.reservedLocked}${timesMark(times)}`;
  }

  if (action === "undo" && times > 1) {
    return COPY.undoOne;
  }

  return COPY[action];
}

/** The card's button: ivory when it holds the item (undo, or locked to this player), steel otherwise. */
export function reserveButtonVariant(
  action: ReserveAction,
  isPicked: boolean
): "primary" | "steel" {
  const isHeld = action === "undo" || (action === "locked" && isPicked);

  return isHeld ? "primary" : "steel";
}

export function toggledMessage(wasPicked: boolean, itemName: string): string {
  return wasPicked ? COPY.removed : `${COPY.reserved} ${itemName}.`;
}
