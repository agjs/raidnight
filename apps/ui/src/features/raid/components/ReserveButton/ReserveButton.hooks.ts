import { reserveAction } from "@/lib/raid/reserves";

import { useToast } from "@/components/ui/Toast/index";

import { useToggleReserveMutation } from "@/features/raid/Raid.loot.mutations";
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
  const toggle = useToggleReserveMutation();
  const toast = useToast();
  const isPicked = reserves.picks.includes(itemId);
  const action = reserveAction(reserves, itemId);

  const handleClick = () => {
    toggle.mutate([raidId, itemId], {
      onSuccess: () => {
        toast(toggledMessage(isPicked, itemName));
      }
    });
  };

  return {
    label: reserveLabel(action, isPicked),
    buttonVariant: reserveButtonVariant(action, isPicked),
    isDisabled: action === "locked" || action === "full",
    handleClick
  };
}
