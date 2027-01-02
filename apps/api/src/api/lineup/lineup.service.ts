import { loadEditor } from "./lineup-editor.service";
import { writePins } from "./lineup-pins.service";
import {
  breaksOf,
  bossAt,
  bossIndexOf,
  planChangeOrThrow,
  stateOf,
} from "./lineup-plan.utils";
import { notifyAll, recordChanges } from "./lineup-notify.service";
import { changeSummary } from "./lineup-summary.utils";
import { moveWords } from "./lineup-describe.utils";
import { undoMovesByCharacter, undoWritesOf } from "./lineup-undo.utils";
import {
  type IActor,
  type Ask,
  type IChangeResult,
  type IEditor,
  type IPlace,
  type IUndoEntry,
} from "./lineup.types";
import { type RaidRow } from "../raids";
import { ApiErrors } from "../../lib/errors";
import { playableRoles } from "../../lib/lineup-edit/lineup-edit";
import { type IPin } from "../../lib/lineup-edit/lineup-edit.types";
import { groupOf } from "../../lib/roles/roles";

/*
 * A drop on a row of the line-up, as the change it is: the player's own role in that row when they listed one,
 * else the first role their class plays there; a bring-in when they sit this boss out, a move when they play it.
 */
function placeAsk(ed: IEditor, bossId: number, id: string, place: IPlace): Ask {
  const player = ed.players.get(id);
  const role = (player ? playableRoles(player) : []).find(
    (candidate) => groupOf(candidate) === place.group
  );

  if (role === undefined) {
    throw ApiErrors.badRequest(
      `${player?.name ?? "that player"} cannot play ${place.group}`
    );
  }

  const pins = ed.pins.get(bossId) ?? new Map<string, IPin>();
  const slot = stateOf(ed, bossId, pins).lineup[id];

  return { kind: slot === "out" ? "bring" : "move", role };
}

// Applies a change: writes the pins, records a decision for each affected player, and queues their notice.
export async function applyChange(
  raid: RaidRow,
  actor: IActor,
  bossPosition: number,
  id: string,
  asked: Ask | IPlace,
  later: boolean
): Promise<IChangeResult> {
  const ed = await loadEditor(raid);
  const first = bossIndexOf(ed, bossPosition);
  const boss = bossAt(ed, bossPosition);

  if (!ed.players.has(id)) {
    throw ApiErrors.notFound("that player is not in this raid");
  }

  const ask = asked.kind === "place" ? placeAsk(ed, boss.id, id, asked) : asked;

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
    summary: changeSummary(ed, plan, id, ask),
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
  const moves = undoMovesByCharacter(ed, writes);

  await writePins(raid, actor, writes);
  await notifyAll(
    raid,
    actor,
    [...moves].map(([characterId, list]) => ({
      characterId,
      title: `Change undone by ${actor.name}`,
      ...moveWords(list),
    })),
    ed
  );

  return { ok: true, restored: writes.length };
}
