import { longDate } from "@/lib/time/dates";

import { useToast } from "@/components/ui/Toast/index";

import { useSetAttendanceMutation } from "@/features/raid/Raid.attendance.mutations";
import { COPY } from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog.constants";
import type {
  ICantMakeItDialogProps,
  ICantMakeItDialogView
} from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog.types";

export function useCantMakeItDialog(
  props: ICantMakeItDialogProps
): ICantMakeItDialogView {
  const { raid, onClose } = props;
  const setAttendance = useSetAttendanceMutation();
  const toast = useToast();

  const handleTakeOut = () => {
    setAttendance.mutate([raid.id, "out"], {
      onSuccess: () => {
        toast(`${COPY.youAreOut} ${raid.name}. ${COPY.spotOffered}`);
        onClose();
      }
    });
  };

  return { date: longDate(raid.date), handleTakeOut };
}
