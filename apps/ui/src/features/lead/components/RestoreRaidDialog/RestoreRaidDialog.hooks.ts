import { useToast } from "@/components/ui/Toast/index";

import { useRestoreRaidMutation } from "@/features/lead/Lead.lineup.mutations";
import type {
  IRestoreRaidDialogProps,
  IRestoreRaidDialogView
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.types";
import {
  restoreTitleOf,
  restoredToastOf
} from "@/features/lead/components/RestoreRaidDialog/RestoreRaidDialog.utils";

export function useRestoreRaidDialog({
  raid,
  onClose
}: IRestoreRaidDialogProps): IRestoreRaidDialogView {
  const restore = useRestoreRaidMutation();
  const toast = useToast();

  return {
    title: restoreTitleOf(raid.name),
    isPending: restore.isPending,
    onRestore: () => {
      restore.mutate([raid.id], {
        onSuccess: (res) => {
          toast(restoredToastOf(raid.name, res.told));
          onClose();
        },
        onError: (err) => {
          toast(err.message);
        }
      });
    },
    onClose
  };
}
