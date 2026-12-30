import { useToast } from "@/components/ui/Toast/index";

import { useSetAttendanceMutation } from "@/features/raid/Raid.attendance.mutations";
import { COPY } from "@/features/raid/components/AnswerActions/AnswerActions.constants";
import type {
  IAnswerActionsProps,
  RaidStanding
} from "@/features/raid/components/AnswerActions/AnswerActions.types";

function statementOf(standing: RaidStanding, tentative: boolean) {
  if (standing === "in") {
    return tentative
      ? { text: COPY.youAreTentative, tone: "maybe" as const }
      : { text: COPY.youAreIn, tone: "in" as const };
  }

  return standing === "out"
    ? { text: COPY.youAreOut, tone: "out" as const }
    : null;
}

export function useAnswerActions({
  raidId,
  standing,
  tentative,
  settled,
  sureYesBlocked = false
}: IAnswerActionsProps) {
  const toast = useToast();
  const setStanding = useSetAttendanceMutation();
  const isIn = standing === "in";

  return {
    // the answer on record, said before the buttons that change it; none while still to be asked
    statement: statementOf(standing, tentative),
    // a tentative yes still has the sure one to give
    isSure: isIn && !tentative,
    // nobody says a sure yes to a raid their character cannot enter
    offersSure: !(isIn && !tentative) && !sureYesBlocked,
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
