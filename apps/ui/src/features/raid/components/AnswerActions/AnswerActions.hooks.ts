import { COPY } from "@/features/raid/components/AnswerActions/AnswerActions.constants";
import type { IAnswerActionsProps } from "@/features/raid/components/AnswerActions/AnswerActions.types";

export function useAnswerActions({ standing }: IAnswerActionsProps) {
  return {
    isIn: standing === "in",
    isAsked: standing === "ask",
    joinLabel: standing === "out" ? COPY.putMeBack : COPY.canMakeIt
  };
}
