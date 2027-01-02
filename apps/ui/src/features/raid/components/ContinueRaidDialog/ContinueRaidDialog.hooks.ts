import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useContinueRaidMutation } from "@/lib/raid/Raid.mutations";
import { useNextNight } from "@/lib/raid/Raid.planning.queries";

import { whenText } from "@/components/core/TimePick/index";
import { useToast } from "@/components/ui/Toast/index";

import { COPY } from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.constants";
import type {
  IContinueDraft,
  IContinueRaidDialogProps,
  IContinueRaidDialogView
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.types";
import {
  choiceOf,
  hasEvening,
  problemOf,
  toggled
} from "@/features/raid/components/ContinueRaidDialog/ContinueRaidDialog.utils";

export function useContinueRaidDialog({
  raid,
  live,
  onClose
}: IContinueRaidDialogProps): IContinueRaidDialogView {
  const { data: night } = useNextNight(raid.id);
  const proceed = useContinueRaidMutation();
  const navigate = useNavigate();
  const toast = useToast();
  const [draft, setDraft] = useState<IContinueDraft>({
    down: undefined,
    startsAt: undefined
  });
  const choice =
    night === undefined ? { down: [], startsAt: null } : choiceOf(night, draft);
  const problem = night === undefined ? null : problemOf(night, choice);

  const onSubmit = () => {
    if (choice.startsAt === null) {
      return;
    }

    proceed.mutate([raid.id, choice.startsAt, choice.down], {
      onSuccess: (next) => {
        onClose();
        void navigate(`/raid/${encodeURIComponent(next.raidId)}`);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    title: `${COPY.titlePrefix} ${raid.name}`,
    reset:
      night === undefined
        ? null
        : `${COPY.resetPrefix} ${whenText(night.resetsAt)} ${COPY.resetSuffix}`,
    bosses: (night?.bosses ?? []).map((boss) => ({
      position: boss.position,
      name: boss.name,
      isDown: choice.down.includes(boss.position),
      onToggle: () => {
        setDraft({ ...draft, down: toggled(choice.down, boss.position) });
      }
    })),
    time:
      night !== undefined && hasEvening(night)
        ? {
            options: night.times,
            value: choice.startsAt,
            onChange: (startsAt) => {
              setDraft({ ...draft, startsAt });
            }
          }
        : null,
    problem,
    isEndNoteShown: live,
    submitLabel:
      choice.startsAt === null
        ? COPY.pickTime
        : `${COPY.submitPrefix} ${whenText(choice.startsAt)}`,
    isSubmitDisabled:
      choice.startsAt === null || problem !== null || proceed.isPending,
    onSubmit,
    onClose
  };
}
