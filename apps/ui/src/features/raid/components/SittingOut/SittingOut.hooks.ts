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
    // a leader drops a player here in either view; in the roles view a frame is only picked up
    zoneEdit: isLeaderEdit ? edit : null,
    slotDrag: isGroupsView || (isLeaderEdit ? ("source" as const) : false)
  };
}
