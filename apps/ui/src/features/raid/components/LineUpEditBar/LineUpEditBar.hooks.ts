import type {
  ILineUpEditBarProps,
  ILineUpEditBarView
} from "@/features/raid/components/LineUpEditBar/LineUpEditBar.types";
import { editHint } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.utils";

export function useLineUpEditBar({
  edit,
  players,
  drag = true
}: ILineUpEditBarProps): ILineUpEditBarView {
  const first = players.find((player) => player.id === edit.swapFrom);

  return {
    swapName: first?.name ?? null,
    hint: editHint(edit.role, drag),
    onCancel: () => {
      edit.setSwapFrom(null);
    }
  };
}
