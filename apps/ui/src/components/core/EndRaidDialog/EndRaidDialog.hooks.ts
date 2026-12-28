import { useEndRaidMutation } from "@/lib/raid/Raid.mutations";

import { COPY } from "@/components/core/EndRaidDialog/EndRaidDialog.constants";
import type {
  IEndRaidDialogProps,
  IEndRaidDialogView
} from "@/components/core/EndRaidDialog/EndRaidDialog.types";
import { endedText } from "@/components/core/EndRaidDialog/EndRaidDialog.utils";
import { useToast } from "@/components/ui/Toast/index";

export function useEndRaidDialog({
  raid,
  onClose
}: IEndRaidDialogProps): IEndRaidDialogView {
  const end = useEndRaidMutation();
  const toast = useToast();

  const onConfirm = () => {
    end.mutate([raid.id], {
      onSuccess: (result) => {
        toast(endedText(result.asked));
        onClose();
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    title: `${COPY.titlePrefix} ${raid.name}${COPY.titleSuffix}`,
    isConfirmDisabled: end.isPending,
    onConfirm,
    onClose
  };
}
