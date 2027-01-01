import { useEffect, useState } from "react";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import { useToast } from "@/components/ui/Toast/index";

import {
  useLineUpChangeMutation,
  useLineUpUndoMutation
} from "@/features/raid/Raid.lineup.mutations";
import type {
  ILineUpChangeCall,
  ILineUpResult
} from "@/features/raid/Raid.types";
import { COPY } from "@/features/raid/components/LineUp/LineUpEdit.constants";
import type {
  DropTarget,
  EditRole,
  ILineUpEdit,
  ILineUpEditMenu
} from "@/features/raid/components/LineUp/LineUpEdit.types";
import {
  dropResult,
  fullGroupMessage,
  sentence
} from "@/features/raid/components/LineUp/LineUpEdit.utils";

/**
 * The one way a line-up change is made, from the menu or by dragging: the change, a toast that offers to put the
 * places back, and the server's reason in a toast when it refuses the change or the undo.
 */
export function useLineUpChange() {
  const toast = useToast();
  const change = useLineUpChangeMutation();
  const undo = useLineUpUndoMutation();

  const sayRefused = (error: unknown) => {
    toast(sentence(error instanceof Error ? error.message : COPY.failed));
  };

  /*
   * The calls are awaited here, not answered through mutate's own callbacks: those are dropped when the
   * component that made the call has gone, and the menu a move was made from closes before its Undo is pressed.
   */
  const showUndo = (raidId: string, result: ILineUpResult) => {
    // The server words the change in one line; the toast says it and offers to undo it.
    toast(result.summary, {
      label: COPY.undo,
      run: () => {
        void undo.mutateAsync([raidId, result.undo]).then(() => {
          toast(COPY.restored);
        }, sayRefused);
      }
    });
  };

  const apply = (variables: ILineUpChangeCall, onDone?: () => void) => {
    const [raidId] = variables;

    void change.mutateAsync(variables).then((response) => {
      onDone?.();
      showUndo(raidId, response);
    }, sayRefused);
  };

  return { apply, isPending: change.isPending, toast };
}

/** The edit state of the line-up: the menu, a swap waiting for its partner, the drag, and the drop. */
export function useLineUpEdit(
  active: boolean,
  raidId: string,
  bossIndex: number,
  bossName: string,
  role: EditRole,
  players: IRosterPlayer[],
  partyOf: (id: string) => number | undefined
): ILineUpEdit {
  const [menu, setMenu] = useState<ILineUpEditMenu | null>(null);
  const [swapFrom, setSwapFrom] = useState<string | null>(null);
  const [later, setLater] = useState(false);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const change = useLineUpChange();

  // Switching boss or leaving edit mode closes whatever was open.
  useEffect(() => {
    setMenu(null);
    setSwapFrom(null);
  }, [bossIndex, active]);

  const pick = (id: string) => {
    if (swapFrom !== null) {
      if (id !== swapFrom) {
        setMenu({ id: swapFrom, withId: id });
      }

      setSwapFrom(null);

      return;
    }

    const isOpen = menu?.id === id && menu.withId === undefined;

    setMenu(isOpen ? null : { id });
  };

  // A drop becomes one change: a swap, a role move, a sit-out or a group move. The server refuses what cannot be done.
  const drop = (target: DropTarget) => {
    const id = drag;

    setDrag(null);
    setOver(null);

    if (id === null) {
      return;
    }

    const mover = players.find((player) => player.id === id);

    if (mover === undefined) {
      return;
    }

    const result = dropResult(target, {
      id,
      role,
      slot: mover.slots[bossIndex] ?? undefined,
      partyNumber: partyOf(id)
    });

    if (result.kind === "full") {
      change.toast(fullGroupMessage(result.number, mover.name));

      return;
    }

    if (result.kind === "none") {
      return;
    }

    change.apply([raidId, bossIndex, id, result.action, later]);
  };

  return {
    active,
    raidId,
    bossIndex,
    bossName,
    role,
    menu,
    setMenu,
    swapFrom,
    setSwapFrom,
    later,
    setLater,
    pick,
    drag,
    setDrag,
    over,
    setOver,
    drop
  };
}
