import { useUpdateGearMutation } from "@/lib/character/Character.mutations";
import { localDayLabel, localTime } from "@/lib/time/dates.local";

import { COPY } from "@/components/core/UpdateGearButton/UpdateGearButton.constants";
import type { IUpdateGearButtonProps } from "@/components/core/UpdateGearButton/UpdateGearButton.types";
import { useToast } from "@/components/ui/Toast/index";

/** When the gear was last read and that it is read daily, for the button's hint. Nothing when it never was. */
export function gearHint(
  readAt: IUpdateGearButtonProps["readAt"]
): string | undefined {
  if (readAt === undefined || readAt === null) {
    return undefined;
  }

  const date = new Date(readAt);

  return `${COPY.gearRead}${localDayLabel(date)} · ${localTime(date)}${COPY.daily}`;
}

export function useUpdateGearButton({ readAt }: IUpdateGearButtonProps) {
  const update = useUpdateGearMutation();
  const toast = useToast();

  return {
    hint: gearHint(readAt),
    // The button follows the request by itself and shows its own spinner.
    onUpdate: () => {
      update.mutate(undefined, {
        onSuccess: (answer) => {
          toast(COPY[answer.status]);
        },
        onError: (error) => {
          toast(error.message);
        }
      });
    }
  };
}
