import { loadEditor } from "./lineup-editor.service";
import { recordChanges } from "./lineup-notify.service";
import { writePins } from "./lineup-pins.service";
import { planChangeOrNull } from "./lineup-plan.utils";
import {
  type Ask,
  type IActor,
  type IBossRequestSeat,
  type IEditor,
  type IPlan,
} from "./lineup.types";
import { type RaidRow } from "../raids";

// One change on one boss, or null when the boss is not in the raid or the rules refuse it (nothing to do then).
function planOn(
  ed: IEditor,
  bossId: number,
  characterId: string,
  ask: Ask
): IPlan | null {
  const index = ed.bosses.findIndex((boss) => boss.id === bossId);

  return index === -1
    ? null
    : planChangeOrNull(ed, index, false, characterId, ask);
}

async function writePlan(
  raid: RaidRow,
  actor: IActor,
  plan: IPlan
): Promise<void> {
  await writePins(
    raid,
    actor,
    plan.perBoss.flatMap((planned) =>
      planned.written.map((characterId) => ({
        bossId: planned.boss.id,
        characterId,
        pin: planned.newPins.get(characterId) ?? null,
      }))
    )
  );
}

/*
 * An approved boss request, made the way every leader's move is made: as pins over the line-up the raid page
 * shows. The requester is brought in for the boss; the player they replace sits it out and is told, as after any
 * leader's move. A player already where the request puts them is left alone.
 */
export async function seatBossRequest(
  raid: RaidRow,
  actor: IActor,
  seat: IBossRequestSeat
): Promise<void> {
  const bring = planOn(await loadEditor(raid), seat.bossId, seat.characterId, {
    kind: "bring",
    role: seat.role,
  });

  if (bring !== null) {
    await writePlan(raid, actor, bring);
  }

  if (seat.replacesCharacterId === null) {
    return;
  }

  const ed = await loadEditor(raid);
  const ask: Ask = { kind: "sit" };
  const sit = planOn(ed, seat.bossId, seat.replacesCharacterId, ask);

  if (sit === null) {
    return;
  }

  await writePlan(raid, actor, sit);
  await recordChanges(raid, actor, ed, sit.perBoss, ask);
}
