import {
  canReserveAgain,
  reserveAction,
  timesPicked
} from "@/lib/raid/reserves";

import { useToast } from "@/components/ui/Toast/index";

import { useToggleReserveMutation } from "@/features/raid/Raid.loot.mutations";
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
  const toggle = useToggleReserveMutation();
  const toast = useToast();
  const times = timesPicked(reserves.picks, itemId);
  const isPicked = times > 0;
  const action = reserveAction(reserves, itemId);

  const handleClick = () => {
    toggle.mutate([raidId, itemId], {
      onSuccess: () => {
        toast(toggledMessage(isPicked, itemName));
      }
    });
  };

  const handleAgain = () => {
    toggle.mutate([raidId, itemId, true], {
      onSuccess: () => {
        toast(`${COPY.twice} ${itemName}.`);
      }
    });
  };

  return {
    label: reserveLabel(action, isPicked, times),
    buttonVariant: reserveButtonVariant(action, isPicked),
    isDisabled: action === "locked" || action === "full",
    handleClick,
    canReserveAgain: canReserveAgain(reserves, itemId),
    againLabel: COPY.again,
    handleAgain
  };
}
