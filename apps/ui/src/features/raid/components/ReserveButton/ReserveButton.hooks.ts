import { reserveAction } from "@/lib/raid/reserves";

import { useToast } from "@/components/ui/Toast/index";

import { useSetReserveMutation } from "@/features/raid/Raid.loot.mutations";
import { COPY } from "@/features/raid/components/ReserveButton/ReserveButton.constants";
import type {
  IReserveButtonProps,
  IReserveButtonView
} from "@/features/raid/components/ReserveButton/ReserveButton.types";
import {
  reserveButtonVariant,
  reserveLabel,
  toggledMessage
} from "@/features/raid/components/ReserveButton/ReserveButton.utils";

export function useReserveButton(
  props: IReserveButtonProps
): IReserveButtonView {
  const { raidId, itemId, itemName, reserves } = props;
  const reserve = useSetReserveMutation();
  const toast = useToast();
  const isPicked = reserves.picks.includes(itemId);
  const action = reserveAction(reserves, itemId);

  const handleClick = () => {
    if (action !== "reserve" && action !== "undo") {
      return;
    }

    // The row can disappear during the refetch, taking per-call mutation callbacks with it.
    void reserve.mutateAsync([raidId, itemId, action]).then(
      () => {
        toast(toggledMessage(isPicked, itemName));
      },
      (error: unknown) => {
        toast(error instanceof Error ? error.message : COPY.failed);
      }
    );
  };

  return {
    label: reserveLabel(action, isPicked),
    buttonVariant: reserveButtonVariant(action, isPicked),
    isDisabled: action === "locked" || action === "full",
    handleClick
  };
}
