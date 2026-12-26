import { longDate } from "@/lib/time/dates";

import { useToast } from "@/components/ui/Toast/index";

import { useCancelRaidMutation } from "@/features/lead/Lead.raids.mutations";
import { useCancelPreview } from "@/features/lead/Lead.raids.queries";
import { COPY } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.constants";
import type {
  ICancelRaidDialogProps,
  ICancelRaidDialogView
} from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.types";
import { describeTold } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.utils";

export function useCancelRaidDialog({
  raid,
  onClose,
  onCancelled
}: ICancelRaidDialogProps): ICancelRaidDialogView {
  const { data: preview, isError } = useCancelPreview(raid.id, true);
  const cancel = useCancelRaidMutation();
  const toast = useToast();
  const told = preview?.told;

  const onConfirm = () => {
    cancel.mutate([raid.id], {
      onSuccess: (res) => {
        onCancelled(res.told);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    title: `${COPY.titlePrefix} ${raid.name}${COPY.titleSuffix}`,
    dateLine: `${longDate(raid.date)}, ${raid.start}`,
    tellLine: describeTold(told, isError),
    isConfirmDisabled: told === undefined || cancel.isPending,
    onConfirm,
    onClose
  };
}
