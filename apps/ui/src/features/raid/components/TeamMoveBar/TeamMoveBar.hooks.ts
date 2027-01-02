import type { ITeamMoveBarProps } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.types";
import { choicesFor } from "@/features/raid/components/TeamMoveBar/TeamMoveBar.utils";

export function useTeamMoveBar({ player, spot, onPut }: ITeamMoveBarProps) {
  return choicesFor(player, spot).map((choice) => ({
    label: choice.label,
    variant:
      choice.group === undefined ? ("primary" as const) : ("steel" as const),
    onSelect: () => {
      onPut(choice.to, choice.group);
    }
  }));
}
