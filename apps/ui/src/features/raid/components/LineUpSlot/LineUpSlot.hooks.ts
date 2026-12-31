import type { DragEvent } from "react";

import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import type {
  ILineUpSlotEditing,
  ILineUpSlotProps,
  ILineUpSlotView
} from "@/features/raid/components/LineUpSlot/LineUpSlot.types";

function slotDrag(edit: ILineUpEdit, props: ILineUpSlotProps) {
  const { player, party } = props;
  const id = player.id;
  const key = `p${id}`;

  return {
    key,
    dnd: {
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", id);
        edit.setMenu(null);
        edit.setDrag(id);
      },
      onDragEnd: () => {
        edit.setDrag(null);
        edit.setOver(null);
      },
      onDragOver: (event: DragEvent) => {
        if (edit.drag === null || edit.drag === id) {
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
        edit.drop({ kind: "player", id, party });
      }
    }
  };
}

function slotEditing(
  edit: ILineUpEdit,
  props: ILineUpSlotProps
): ILineUpSlotEditing {
  const { player, drag = true } = props;
  const id = player.id;
  const { key, dnd } = slotDrag(edit, props);
  const isOpen = edit.menu?.id === id;
  // picked up only: a drop over it falls through to the row it sits in
  const source = {
    draggable: dnd.draggable,
    onDragStart: dnd.onDragStart,
    onDragEnd: dnd.onDragEnd
  };

  return {
    pinned: player.pinned?.[edit.bossIndex] === true,
    onPick: () => {
      edit.pick(id);
    },
    dnd: dndFor(drag, dnd, source),
    over: edit.over === key,
    lifted: edit.drag === id,
    menu:
      isOpen && edit.menu !== null ? { edit, withId: edit.menu.withId } : null
  };
}

function dndFor<Full, Source>(
  drag: boolean | "source",
  full: Full,
  source: Source
): Full | Source | undefined {
  if (drag === "source") {
    return source;
  }

  return drag ? full : undefined;
}

export function useLineUpSlot(props: ILineUpSlotProps): ILineUpSlotView {
  const { edit, player, role, out = false, note, onProfile } = props;
  const frame = {
    name: player.name,
    cls: player.cls,
    role,
    out,
    you: player.isYou,
    note,
    tentative: player.tentative === true
  };

  const onProfilePick =
    onProfile === undefined
      ? undefined
      : () => {
          onProfile(player.id);
        };

  const activeEdit = edit?.active === true ? edit : null;
  const editing = activeEdit === null ? null : slotEditing(activeEdit, props);

  return { frame, editing, onProfilePick };
}
