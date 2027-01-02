import { type IBossInfo, type IEditor, type IUndoEntry } from "./lineup.types";
import { CHANGE_UNDONE } from "./lineup.constants";
import { type IBossMove } from "./lineup-describe.utils";
import { bossIndexOf, stateOf } from "./lineup-plan.utils";
import { ApiErrors } from "../../lib/errors";
import { changedIds } from "../../lib/lineup-edit/lineup-edit";
import { type IPin, type Slot } from "../../lib/lineup-edit/lineup-edit.types";

export interface IUndoWrite {
  bossId: number;
  characterId: string;
  pin: IPin | null;
  boss: IBossInfo;
}

/*
 * Checks each undo entry against the editor and turns it into a pin write. A helper may undo only changes that
 * leave every role as it is (group moves): the role before and after must match.
 */
export function undoWritesOf(
  ed: IEditor,
  entries: IUndoEntry[],
  leader: boolean
): IUndoWrite[] {
  return entries.map((entry) => {
    const boss = ed.bosses[bossIndexOf(ed, entry.bossPosition)];

    if (!boss) {
      throw ApiErrors.badRequest("no such boss");
    }

    if (!ed.players.has(entry.characterId)) {
      throw ApiErrors.badRequest("that player is not in this raid");
    }

    const roleNow = roleOf(ed, boss, entry.characterId);
    const roleAfter = entry.pin
      ? entry.pin.role
      : plannerSlot(ed, boss, entry.characterId);

    if (!leader && roleNow !== roleAfter) {
      throw ApiErrors.forbidden("helpers can only undo group moves");
    }

    return {
      bossId: boss.id,
      characterId: entry.characterId,
      pin: entry.pin,
      boss,
    };
  });
}

// The pins of one boss once the undo writes for it are applied.
export function pinsAfterUndo(
  pins: Map<string, IPin>,
  writes: IUndoWrite[]
): Map<string, IPin> {
  const next = new Map(pins);

  for (const write of writes) {
    if (write.pin === null) {
      next.delete(write.characterId);
    } else {
      next.set(write.characterId, write.pin);
    }
  }

  return next;
}

// The players whose place (slot or group) really changes back, each with the bosses it changes on.
export function undoMovesByCharacter(
  ed: IEditor,
  writes: IUndoWrite[]
): Map<string, IBossMove[]> {
  const moves = new Map<string, IBossMove[]>();

  for (const boss of new Set(writes.map((write) => write.boss))) {
    const pins = ed.pins.get(boss.id) ?? new Map<string, IPin>();
    const next = pinsAfterUndo(
      pins,
      writes.filter((write) => write.boss === boss)
    );
    const moved = changedIds(
      stateOf(ed, boss.id, pins),
      stateOf(ed, boss.id, next)
    );

    for (const characterId of moved) {
      moves.set(characterId, [
        ...(moves.get(characterId) ?? []),
        { boss: boss.name, full: CHANGE_UNDONE, plain: CHANGE_UNDONE },
      ]);
    }
  }

  return moves;
}

function roleOf(ed: IEditor, boss: IBossInfo, characterId: string): Slot {
  const pinned = ed.pins.get(boss.id)?.get(characterId);

  return pinned ? pinned.role : plannerSlot(ed, boss, characterId);
}

function plannerSlot(ed: IEditor, boss: IBossInfo, characterId: string): Slot {
  return ed.auto.get(boss.id)?.[characterId] ?? "out";
}
