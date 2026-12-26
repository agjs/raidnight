import type { ISittingOutProps } from "@/features/raid/components/SittingOut/SittingOut.types";

export function useSittingOut({
  players,
  isGroupsView,
  edit
}: ISittingOutProps) {
  const isLeaderEdit = edit?.active === true && edit.role === "leader";
  // a leader dragging someone needs the row to drop on even while nobody sits out
  const isDropTarget = isLeaderEdit && edit.drag !== null;

  return {
    isShown: players.length > 0 || isDropTarget,
    zoneEdit: isLeaderEdit && isGroupsView ? edit : null
  };
}
