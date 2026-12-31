import { useState } from "react";

import { useBossRequests } from "@/lib/raid/Raid.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useNudgeUnansweredMutation } from "@/features/lead/Lead.lineup.mutations";
import {
  useReopenLineupMutation,
  useSettleLineupMutation
} from "@/features/lead/Lead.raids.mutations";
import { useStartTimes } from "@/features/lead/Lead.raids.queries";
import { PLAYERS_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type {
  IOrganizeAction,
  IPlayersProps,
  IPlayersView,
  IWaiting
} from "@/features/lead/components/Organize/Organize.types";
import {
  lineUpLabel,
  nudgeLabel,
  nudgeToast,
  openRequestCount,
  signupHow,
  signupState
} from "@/features/lead/components/Organize/Players/Players.utils";

export function usePlayers({ plan, started }: IPlayersProps): IPlayersView {
  const { data: times } = useStartTimes(plan.raid.id);
  const { data: requests } = useBossRequests(plan.raid.id);
  const nudge = useNudgeUnansweredMutation();
  const settle = useSettleLineupMutation();
  const reopen = useReopenLineupMutation();
  const toast = useToast();
  const [isFirstOpen, setFirstOpen] = useState(false);
  const [isGearOpen, setGearOpen] = useState(false);

  const { raid } = plan;
  const signed = plan.players.length + plan.bench.length;
  // a place needs a pressed yes, so the ones worth asking are those whose usual hours fit and who have said nothing
  const waiting: IWaiting = times?.unanswered ?? {
    count: 0,
    names: [],
    pool: 0,
    askable: 0
  };
  const asks = openRequestCount(requests);
  const canSettle = !started && raid.status === "confirmed" && !raid.settled;

  const onNudge = () => {
    nudge.mutate([raid.id], {
      onSuccess: (asked) => {
        toast(nudgeToast(asked));
      }
    });
  };

  const onOpenFirst = () => {
    setFirstOpen(true);
  };

  const onCloseFirst = () => {
    setFirstOpen(false);
  };

  const onReopen = () => {
    reopen.mutate([raid.id], {
      onSuccess: () => {
        toast(PLAYERS_COPY.reopenDone);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  const onSettle = () => {
    settle.mutate([raid.id], {
      onSuccess: () => {
        toast(PLAYERS_COPY.settleDone);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  // the toolbar, in the order a leader meets them: asking, who goes first, then the decisions
  const actions: IOrganizeAction[] = [];

  if (!started && waiting.askable > 0 && waiting.pool > 1) {
    actions.push({
      key: "nudge",
      variant: "steel",
      size: "small",
      icon: "bell",
      label: nudgeLabel(waiting),
      isDisabled: nudge.isPending,
      onClick: onNudge
    });
  }

  if (signed > raid.size && !raid.settled) {
    actions.push({
      key: "first",
      variant: "steel",
      size: "small",
      icon: "priorities",
      label: PLAYERS_COPY.whoFirst,
      isDisabled: false,
      onClick: onOpenFirst
    });
  }

  // the gear the raid asks for: a leader's to set until the raid starts
  if (!started) {
    actions.push({
      key: "gear",
      variant: "steel",
      size: "small",
      icon: "layers",
      label: PLAYERS_COPY.gear,
      isDisabled: false,
      onClick: () => {
        setGearOpen(true);
      }
    });
  }

  if (raid.settled && raid.canReopen && !started) {
    actions.push({
      key: "reopen",
      variant: "quiet",
      size: "small",
      icon: "times",
      label: PLAYERS_COPY.reopen,
      isDisabled: reopen.isPending,
      onClick: onReopen
    });
  }

  if (canSettle && signed > 0) {
    actions.push({
      key: "settle",
      variant: "steel",
      size: "small",
      icon: "tick",
      label: PLAYERS_COPY.settleNow,
      isDisabled: settle.isPending,
      onClick: onSettle
    });
  }

  return {
    state: signupState(raid, signed, waiting, asks, started),
    how: signupHow(raid, started),
    // nobody is told about a raid once it has started, so who cannot be told matters only before
    reach:
      times === undefined || started
        ? undefined
        : {
            names: times.unanswered.unreachable,
            players: times.unanswered.players
          },
    actions,
    raidId: raid.id,
    showInvite: waiting.pool < raid.size,
    lineUpPath: `/raid/${encodeURIComponent(raid.id)}`,
    lineUpLabel: lineUpLabel(asks),
    isFirstOpen,
    onCloseFirst,
    gear: isGearOpen ? { raid, current: plan.gear?.bar?.score ?? null } : null,
    onCloseGear: () => {
      setGearOpen(false);
    }
  };
}
