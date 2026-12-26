import { useEffect, useState } from "react";

import type { IRosterPlayer } from "@/lib/raid/Raid.types";

import { useToast } from "@/components/ui/Toast/index";

import {
  useLineUpChangeMutation,
  useLineUpUndoMutation
} from "@/features/raid/Raid.lineup.mutations";
import type { ILineUpResult } from "@/features/raid/Raid.types";
import { COPY } from "@/features/raid/components/LineUp/LineUpEdit.constants";
import type {
  DropTarget,
  EditRole,
  ILineUpEdit,
  ILineUpEditMenu
} from "@/features/raid/components/LineUp/LineUpEdit.types";
import {
  dropMessage,
  dropResult,
  fullGroupMessage,
  sentence
} from "@/features/raid/components/LineUp/LineUpEdit.utils";

/** The line-up change call, and a toast that offers to put the places back as they were. */
export function useLineUpChange() {
  const toast = useToast();
  const change = useLineUpChangeMutation();
  const undo = useLineUpUndoMutation();

  const showUndo = (raidId: string, result: ILineUpResult, message: string) => {
    toast(message, {
      label: COPY.undo,
      run: () => {
        undo.mutate([raidId, result.undo], {
          onSuccess: () => {
            toast(COPY.restored);
          }
        });
      }
    });
  };

  return {
    mutate: change.mutate,
    isPending: change.isPending,
    showUndo,
    toast
  };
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
      slot: mover.slots[bossIndex],
      partyNumber: partyOf(id)
    });

    if (result.kind === "full") {
      change.toast(fullGroupMessage(result.number, mover.name));

      return;
    }

    if (result.kind === "none") {
      return;
    }

    change.mutate([raidId, bossIndex, id, result.action, later], {
      onSuccess: (response) => {
        change.showUndo(
          raidId,
          response,
          dropMessage(response, mover.name, bossName)
        );
      },
      onError: (error) => {
        change.toast(sentence(error.message));
      }
    });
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
