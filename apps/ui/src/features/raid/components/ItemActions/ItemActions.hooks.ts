import { useToast } from "@/components/ui/Toast/index";

import { useRemoveHoldMutation } from "@/features/raid/Raid.holds.mutations";
import { COPY } from "@/features/raid/components/ItemActions/ItemActions.constants";
import type {
  IItemActionsProps,
  IItemActionsView
} from "@/features/raid/components/ItemActions/ItemActions.types";

export function useItemActions({
  raidId,
  row,
  loot,
  you,
  holdable,
  onHold,
  onSell
}: IItemActionsProps): IItemActionsView {
  const hold = loot.holds[row.item.id];
  const sale = loot.sales[row.item.id];
  const release = useRemoveHoldMutation();
  const toast = useToast();
  /* A vote is still open for reserving; once the sale is decided it is not. */
  const selling = sale !== undefined && sale.status !== "voting";

  return {
    hold,
    heldForYou: hold?.playerId === you,
    showReserve: hold === undefined && !selling,
    showHoldControls: holdable && sale === undefined,
    releasePending: release.isPending,
    onRelease: () => {
      release.mutate([raidId, row.item.id], {
        onSuccess: () => {
          toast(COPY.holdRemoved(row.item.name));
        }
      });
    },
    onHold: () => {
      onHold(row);
    },
    onSell: () => {
      onSell(row);
    }
  };
}
