import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useStartOptions } from "@/lib/raid/Raid.planning.queries";

import { useToast } from "@/components/ui/Toast/index";

import { overfullText } from "@/features/raid/Raid.overfull.utils";
import { useSplitRaidMutation } from "@/features/raid/Raid.teams.mutations";
import type { SplitMode } from "@/features/raid/Raid.teams.types";
import { sentence } from "@/features/raid/components/LineUp/LineUpEdit.utils";
import { pathOf } from "@/features/raid/components/RaidPage/RaidPage.utils";
import {
  COPY,
  MODES
} from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.constants";
import type {
  ISplitRaidDialogProps,
  ISplitRaidDialogView
} from "@/features/raid/components/SplitRaidDialog/SplitRaidDialog.types";

export function useSplitRaidDialog({
  plan,
  onClose
}: ISplitRaidDialogProps): ISplitRaidDialogView {
  const { raid } = plan;
  const [mode, setMode] = useState<SplitMode>("fill");
  const [isOtherTime, setOtherTime] = useState(false);
  const [startsAt, setStartsAt] = useState<number | null>(null);
  const [leader, setLeader] = useState<string | null>(null);
  const [isAsking, setAsking] = useState(false);
  const { data: options } = useStartOptions(
    isOtherTime ? raid.key : null,
    null
  );
  const split = useSplitRaidMutation();
  const navigate = useNavigate();
  const toast = useToast();
  const isHand = mode === "hand";
  const count = overfullText(plan);
  const isTimeMissing = isOtherTime && startsAt === null;
  const players = [...plan.players, ...plan.bench]
    .filter((player) => player.name !== raid.leaderName)
    .toSorted((left, right) => left.name.localeCompare(right.name));

  return {
    count: count === null ? null : `${count}.`,
    modes: MODES.map((choice) => ({
      key: choice.mode,
      label: choice.label,
      isOn: choice.mode === mode,
      onSelect: () => {
        setMode(choice.mode);
      }
    })),
    modeHint: MODES.find((choice) => choice.mode === mode)?.hint ?? "",
    times: [false, true].map((isOther) => ({
      key: String(isOther),
      label: isOther ? COPY.otherTime : COPY.sameTime,
      isOn: isOther === isOtherTime,
      onSelect: () => {
        setOtherTime(isOther);
      }
    })),
    timeHint: isOtherTime ? COPY.otherHint : COPY.sameHint,
    time:
      isOtherTime && options !== undefined
        ? { options, value: startsAt, onChange: setStartsAt }
        : null,
    leaders: [{ id: null, name: raid.leaderName }, ...players].map(
      (player) => ({
        key: player.id ?? "same",
        label: player.name,
        isOn: player.id === leader,
        onSelect: () => {
          setLeader(player.id);
        }
      })
    ),
    ask: isHand
      ? null
      : {
          isOn: isAsking,
          onToggle: () => {
            setAsking(!isAsking);
          }
        },
    submitLabel: isTimeMissing ? COPY.pickTime : COPY.submit,
    isSubmitDisabled: isTimeMissing || split.isPending,
    onSubmit: () => {
      split.mutate(
        [
          raid.id,
          {
            mode,
            startsAt: isOtherTime ? startsAt : null,
            leaderCharacterId: leader,
            ask: isAsking && !isHand
          }
        ],
        {
          onSuccess: () => {
            onClose();
            void navigate(pathOf(raid.id, "teams"));
          },
          onError: (error) => {
            toast(sentence(error.message));
          }
        }
      );
    },
    onClose
  };
}
