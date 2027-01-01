import type { ChangeEvent } from "react";

import { localDayLabel, localTime } from "@/lib/time/dates.local";

import { useToast } from "@/components/ui/Toast/index";

import { useCheckGearMutation } from "@/features/raid/Raid.gear.mutations";
import { COPY } from "@/features/raid/components/LootToolbar/LootToolbar.constants";
import type { ILootToolbarProps } from "@/features/raid/components/LootToolbar/LootToolbar.types";

/** When the gear was last read, for the button's hint. Nothing when it never was. */
function gearHint(gearReadAt: string | undefined): string | undefined {
  if (gearReadAt === undefined) {
    return undefined;
  }

  const date = new Date(gearReadAt);

  return `${COPY.gearRead}${localDayLabel(date)} · ${localTime(date)}`;
}

export function useLootToolbar({
  raidId,
  gearReadAt,
  onQueryChange,
  viewMode,
  onViewModeChange
}: ILootToolbarProps) {
  const check = useCheckGearMutation();
  const toast = useToast();
  const isCards = viewMode === "cards";
  const isList = viewMode === "list";

  return {
    isCards,
    isList,
    gearHint: gearHint(gearReadAt),
    // The button follows the request by itself and shows its own spinner.
    onUpdateGear: () => {
      check.mutate([raidId], {
        onSuccess: (answer) => {
          toast(COPY[answer.status]);
        },
        onError: (error) => {
          toast(error.message);
        }
      });
    },
    onSearch: (event: ChangeEvent<HTMLInputElement>) => {
      onQueryChange(event.target.value);
    },
    onShowCards: () => {
      onViewModeChange("cards");
    },
    onShowList: () => {
      onViewModeChange("list");
    }
  };
}
