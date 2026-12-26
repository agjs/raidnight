import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useToast } from "@/components/ui/Toast/index";

import { useEndRaidMutation } from "@/features/lead/Lead.raids.mutations";
import {
  cancelledText,
  daysUntil,
  endedText,
  nightState
} from "@/features/lead/components/Organize/Night/Night.utils";
import {
  NIGHT_COPY,
  ORGANIZE_COPY
} from "@/features/lead/components/Organize/Organize.constants";
import type {
  INightProps,
  INightView,
  IOrganizeAction
} from "@/features/lead/components/Organize/Organize.types";

export function useNight({ plan, startMs, started }: INightProps): INightView {
  const end = useEndRaidMutation();
  const toast = useToast();
  const navigate = useNavigate();
  const [isCancelling, setCancelling] = useState(false);

  const { raid } = plan;
  const confirmed = raid.status === "confirmed";

  const onOpenCancel = () => {
    setCancelling(true);
  };

  const onCloseCancel = () => {
    setCancelling(false);
  };

  const onEnd = () => {
    end.mutate([raid.id], {
      onSuccess: (result) => {
        toast(endedText(result.asked));
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const onCancelled = (told: number) => {
    setCancelling(false);
    toast(cancelledText(told));
    void navigate(ORGANIZE_COPY.organizePath);
  };

  const actions: IOrganizeAction[] = [];

  if (!started) {
    actions.push({
      key: "cancel",
      variant: "quiet",
      size: "small",
      icon: "close",
      label: NIGHT_COPY.cancel,
      isDisabled: false,
      onClick: onOpenCancel
    });
  }

  if (started && confirmed) {
    actions.push({
      key: "end",
      variant: "primary",
      size: "small",
      icon: "tick",
      label: NIGHT_COPY.end,
      isDisabled: end.isPending,
      onClick: onEnd
    });
  }

  return {
    state: nightState(started, confirmed, daysUntil(startMs)),
    actions,
    cancelRaid: isCancelling
      ? {
          id: raid.id,
          name: raid.name,
          date: raid.date,
          start: raid.start
        }
      : null,
    onCloseCancel,
    onCancelled
  };
}
