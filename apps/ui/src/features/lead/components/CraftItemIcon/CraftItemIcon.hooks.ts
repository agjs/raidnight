import type {
  ICraftItemIconProps,
  ICraftItemIconView
} from "@/features/lead/components/CraftItemIcon/CraftItemIcon.types";
import {
  emptyStyleOf,
  fallbackNameOf
} from "@/features/lead/components/CraftItemIcon/CraftItemIcon.utils";

/** An item's picture from the game. When there is none, the profession's icon stands in. */
export function useCraftItemIcon({
  icon,
  craft,
  size,
  stand
}: ICraftItemIconProps): ICraftItemIconView {
  return {
    icon,
    size,
    fallbackName: fallbackNameOf(craft, stand),
    emptyStyle: emptyStyleOf(size)
  };
}
