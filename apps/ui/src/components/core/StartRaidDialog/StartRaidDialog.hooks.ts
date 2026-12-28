import { type SyntheticEvent, useEffect, useState } from "react";

import { useCatalogRaids } from "@/lib/catalog/Catalog.queries";
import { useGearSteps } from "@/lib/raid/Raid.gear.queries";
import { useStartRaidMutation } from "@/lib/raid/Raid.mutations";
import { useStartOptions } from "@/lib/raid/Raid.planning.queries";

import { LENGTHS } from "@/components/core/StartRaidDialog/StartRaidDialog.constants";
import type {
  IStartRaidDialogProps,
  IStartRaidDialogView,
  IStartRaidTime
} from "@/components/core/StartRaidDialog/StartRaidDialog.types";
import {
  buildLengthOption,
  buildRaidOption,
  keepOrPickStartTime,
  lengthNote,
  submitLabel
} from "@/components/core/StartRaidDialog/StartRaidDialog.utils";
import { whenText } from "@/components/core/TimePick/index";
import { useToast } from "@/components/ui/Toast/index";

export function useStartRaidDialog({
  onClose,
  onStarted
}: IStartRaidDialogProps): IStartRaidDialogView {
  const { data: raids } = useCatalogRaids();
  const start = useStartRaidMutation();
  const toast = useToast();
  const [raidKey, setRaidKey] = useState<string | null>(null);
  const [hours, setHours] = useState<number | null>(null);
  const [startsAt, setStartsAt] = useState<number | null>(null);
  // the gear bar starts on the leader's default until they pick another; undefined: not picked yet
  const [gearPick, setGearPick] = useState<number | null | undefined>();
  const { data: gearSteps } = useGearSteps();
  const gearMin =
    gearPick === undefined ? (gearSteps?.defaultScore ?? null) : gearPick;
  const { data: options } = useStartOptions(raidKey, hours);
  const chosen = raids?.find((raid) => raid.key === raidKey);
  const isRaidChosen = chosen !== undefined;

  // The best evening is chosen until the leader picks a time; a time that stops being offered is cleared.
  useEffect(() => {
    if (options === undefined) {
      return undefined;
    }

    setStartsAt((current) => keepOrPickStartTime(current, options));

    return undefined;
  }, [options]);

  const onHeroError = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.display = "none";
  };

  const onSubmit = () => {
    if (raidKey === null || startsAt === null) {
      return undefined;
    }

    start.mutate([raidKey, hours, startsAt, gearMin], {
      onSuccess: (res) => {
        onStarted(res.raidId);
      },
      onError: (err) => {
        toast(err.message);
      }
    });

    return undefined;
  };

  const time: IStartRaidTime | null =
    raidKey !== null && options !== undefined
      ? { value: startsAt, options, onChange: setStartsAt }
      : null;

  return {
    raids: (raids ?? []).map((raid) =>
      buildRaidOption(raid, raidKey, setRaidKey)
    ),
    time,
    lengths: LENGTHS.map((length) =>
      buildLengthOption(length.label, length.hours, hours, setHours)
    ),
    lengthNote: lengthNote(hours),
    gear:
      gearSteps === undefined
        ? null
        : { steps: gearSteps.steps, value: gearMin, onChange: setGearPick },
    isDiscordNoteShown: isRaidChosen,
    submitLabel: submitLabel(
      isRaidChosen,
      startsAt === null ? null : whenText(startsAt)
    ),
    isSubmitDisabled: raidKey === null || startsAt === null || start.isPending,
    onHeroError,
    onSubmit,
    onClose
  };
}
