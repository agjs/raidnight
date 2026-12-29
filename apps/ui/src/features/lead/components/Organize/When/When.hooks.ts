import { useState } from "react";

import { useStartOptions } from "@/lib/raid/Raid.planning.queries";

import { whenText } from "@/components/core/TimePick/index";
import { useToast } from "@/components/ui/Toast/index";

import { useConfirmStartTimeMutation } from "@/features/lead/Lead.lineup.mutations";
import { WHEN_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type {
  IWhenProps,
  IWhenView
} from "@/features/lead/components/Organize/Organize.types";
import { currentTimeMs } from "@/features/lead/components/Organize/Organize.utils";
import {
  startRowAt,
  takenText,
  whenHow,
  whenNote,
  whenState
} from "@/features/lead/components/Organize/When/When.utils";

export function useWhen({ plan, startMs, started }: IWhenProps): IWhenView {
  const confirmed = plan.raid.status === "confirmed";
  const { data: options } = useStartOptions(
    plan.raid.key,
    null,
    confirmed ? startMs : null
  );
  const save = useConfirmStartTimeMutation();
  const toast = useToast();
  const [value, setValue] = useState<number | null>(confirmed ? startMs : null);

  const changed = value !== null && (!confirmed || value !== startMs);
  const past = value !== null && value <= currentTimeMs();
  const row =
    value === null ? undefined : startRowAt(options?.quarters ?? [], value);
  const pool = options?.pool ?? 0;
  const canConfirm = changed && !past && takenText(row).length === 0;

  const onClosePicker = () => {
    // shutting the panel without confirming leaves the raid where it is
    setValue(confirmed ? startMs : null);
  };

  const onConfirm = (close: () => void) => {
    if (value === null) {
      return;
    }

    save.mutate([plan.raid.id, String(value)], {
      onSuccess: () => {
        const lead = confirmed ? WHEN_COPY.movedTo : WHEN_COPY.confirmedFor;

        toast(`${lead} ${whenText(value)}.`);
        close();
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    state: whenState(plan.raid, started, confirmed),
    how: whenHow(started, confirmed),
    showPicker: !started,
    value,
    onChange: setValue,
    onClosePicker,
    footer: {
      note: whenNote({ changed, past, confirmed, row, pool }),
      confirmLabel: confirmed ? WHEN_COPY.moveRaid : WHEN_COPY.confirm,
      isDisabled: !canConfirm || save.isPending,
      onConfirm
    }
  };
}
