import { useToast } from "@/components/ui/Toast/index";

import { useSetAttendanceMutation } from "@/features/raid/Raid.attendance.mutations";
import { COPY } from "@/features/raid/components/AnswerActions/AnswerActions.constants";
import type { IAnswerActionsProps } from "@/features/raid/components/AnswerActions/AnswerActions.types";

export function useAnswerActions({
  raidId,
  standing,
  tentative,
  settled
}: IAnswerActionsProps) {
  const toast = useToast();
  const setStanding = useSetAttendanceMutation();
  const isIn = standing === "in";

  return {
    // a tentative yes still has the sure one to give
    isSure: isIn && !tentative,
    // offered to everyone but the tentative, and not to a sure yes once the line-up is settled
    offersTentative: !(isIn && tentative) && !(isIn && settled),
    isIn,
    isAsked: standing === "ask",
    joinLabel: standing === "out" ? COPY.putMeBack : COPY.canMakeIt,
    isTentativePending: setStanding.isPending,
    onTentative: () => {
      setStanding.mutate([raidId, "in", true], {
        onSuccess: () => {
          toast(COPY.tentativeSaved);
        },
        onError: (error) => {
          toast(error.message);
        }
      });
    }
  };
}
