import { loadEditor } from "./lineup-editor.service";
import { writePins } from "./lineup-pins.service";
import { breaksOf, bossAt, planChangeOrThrow } from "./lineup-plan.utils";
import { notifyAll, recordChanges } from "./lineup-notify.service";
import { undoRulesByCharacter, undoWritesOf } from "./lineup-undo.utils";
import {
  type IActor,
  type Ask,
  type IChangeResult,
  type IUndoEntry,
} from "./lineup.types";
import { type RaidRow } from "../raids";
import { ApiErrors } from "../../lib/errors";

// Applies a change: writes the pins, records a decision for each affected player, and queues their notice.
export async function applyChange(
  raid: RaidRow,
  actor: IActor,
  bossPosition: number,
  id: string,
  ask: Ask,
  later: boolean
): Promise<IChangeResult> {
  const ed = await loadEditor(raid);
  const first = bossPosition - 1;

  bossAt(ed, bossPosition);

  if (!ed.players.has(id)) {
    throw ApiErrors.notFound("that player is not in this raid");
  }

  const plan = planChangeOrThrow(ed, first, later, id, ask);
  const changedAll = new Set(
    plan.perBoss.flatMap((planned) => planned.changed)
  );

  if (changedAll.size === 0) {
    throw ApiErrors.conflict("nothing changes");
  }

  const undo = plan.perBoss.flatMap((planned) =>
    planned.written.map((characterId) => ({
      bossPosition: planned.boss.position,
      characterId,
      pin: planned.pinsBefore.get(characterId) ?? null,
    }))
  );
  const writes = plan.perBoss.flatMap((planned) =>
    planned.written.map((characterId) => ({
      bossId: planned.boss.id,
      characterId,
      pin: planned.newPins.get(characterId) ?? null,
    }))
  );

  await writePins(raid, actor, writes);
  await recordChanges(raid, actor, ed, plan.perBoss, ask);

  return {
    changed: [...changedAll].map((characterId) => ({
      characterId,
      name: ed.names.get(characterId) ?? "",
    })),
    breaks: breaksOf(plan),
    skipped: plan.skipped,
    undo,
  };
}

/*
 * Undo: writes back the pins as they were before a change.
 * A helper may undo only changes that leave every role as it is (group moves): the role before and after must match.
 */
export async function undoChange(
  raid: RaidRow,
  actor: IActor,
  entries: IUndoEntry[],
  leader: boolean
): Promise<{ ok: true; restored: number }> {
  const ed = await loadEditor(raid);
  const writes = undoWritesOf(ed, entries, leader);
  const rules = undoRulesByCharacter(ed, writes);

  await writePins(raid, actor, writes);
  await notifyAll(
    raid,
    actor,
    [...rules].map(([characterId, lines]) => ({
      characterId,
      title: `Change undone by ${actor.name}`,
      rules: lines,
    })),
    ed
  );

  return { ok: true, restored: writes.length };
}
