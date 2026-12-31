import { useState } from "react";

import { useGearSteps } from "@/lib/raid/Raid.gear.queries";
import { useSetGearBarMutation } from "@/lib/raid/Raid.mutations";
import { longDate } from "@/lib/time/dates";

import type {
  IGearBarDialogProps,
  IGearBarDialogView
} from "@/components/core/GearBarDialog/GearBarDialog.types";
import { savedToast } from "@/components/core/GearBarDialog/GearBarDialog.utils";
import { useToast } from "@/components/ui/Toast/index";

export function useGearBarDialog({
  raid,
  current,
  onClose
}: IGearBarDialogProps): IGearBarDialogView {
  const [value, setValue] = useState(current);
  const { data } = useGearSteps();
  const save = useSetGearBarMutation();
  const toast = useToast();

  const onSave = () => {
    save.mutate([raid.id, value], {
      onSuccess: (result) => {
        toast(savedToast(result.bar?.name ?? null, result.below));
        onClose();
      },
      onError: (error) => {
        toast(error.message);
      }
    });
  };

  return {
    raidLine: `${raid.name} · ${longDate(raid.date)}, ${raid.start}`,
    steps: data?.steps ?? [],
    value,
    onChange: setValue,
    isSaveDisabled: data === undefined || value === current || save.isPending,
    onSave,
    onClose
  };
}
