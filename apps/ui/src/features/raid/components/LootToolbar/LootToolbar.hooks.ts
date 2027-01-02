import type { ChangeEvent } from "react";

import type { ILootToolbarProps } from "@/features/raid/components/LootToolbar/LootToolbar.types";

export function useLootToolbar({
  onQueryChange,
  viewMode,
  onViewModeChange
}: ILootToolbarProps) {
  const isCards = viewMode === "cards";
  const isList = viewMode === "list";

  return {
    isCards,
    isList,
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
