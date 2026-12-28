import { useState } from "react";

import { longDate } from "@/lib/time/dates";

import { useToast } from "@/components/ui/Toast/index";

import { useRemoveFromRaidMutation } from "@/features/raid/Raid.removal.mutations";
import { COPY } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.constants";
import type {
  IRemovePlayerDialogProps,
  IRemovePlayerDialogView
} from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.types";
import { removedToast } from "@/features/raid/components/RemovePlayerDialog/RemovePlayerDialog.utils";

export function useRemovePlayerDialog({
  raid,
  player,
  onClose
}: IRemovePlayerDialogProps): IRemovePlayerDialogView {
  const [reason, setReason] = useState("");
  const remove = useRemoveFromRaidMutation();
  const toast = useToast();

  const onConfirm = () => {
    remove.mutate([raid.id, player.id, reason.trim()], {
      onSuccess: (result) => {
        toast(removedToast(player.name, result.offered));
        onClose();
      },
      onError: (error) => {
        toast(error.message);
      }
    });
  };

  return {
    title: `${COPY.titlePrefix}${player.name}${COPY.titleSuffix}`,
    raidLine: `${raid.name} · ${longDate(raid.date)}, ${raid.start}`,
    reason,
    onReasonChange: (event) => {
      setReason(event.target.value);
    },
    onConfirm,
    onClose
  };
}
