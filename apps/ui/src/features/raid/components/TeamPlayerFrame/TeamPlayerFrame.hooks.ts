import type { DragEvent } from "react";

import type { ITeamPlayerFrameProps } from "@/features/raid/components/TeamPlayerFrame/TeamPlayerFrame.types";

/** What a leader can do with the frame: press it, drag it, or drop another player on it. Null for a reader. */
export function useTeamPlayerFrame({ player, edit }: ITeamPlayerFrameProps) {
  if (edit === null) {
    return null;
  }

  const key = `player-${player.id}`;

  return {
    lifted: edit.held === player.id,
    over: edit.isDragging && edit.over === key,
    onPick: () => {
      edit.onPick(player.id);
    },
    dnd: {
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", player.id);
        edit.onDragStart(player.id);
      },
      onDragEnd: edit.onDragEnd,
      onDragOver: (event: DragEvent) => {
        if (!edit.isDragging || edit.held === player.id) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();

        if (edit.over !== key) {
          edit.setOver(key);
        }
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        event.stopPropagation();
        edit.onSwap(player.id);
      }
    }
  };
}
