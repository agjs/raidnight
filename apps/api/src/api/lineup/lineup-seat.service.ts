import { loadEditor } from "./lineup-editor.service";
import { writePins } from "./lineup-pins.service";
import { bossIndexOf, planChange, stateOf } from "./lineup-plan.utils";
import {
  type IActor,
  type IEditor,
  type IPinWrite,
  type IPlannedBoss,
  type ISeat,
  type ISeated,
} from "./lineup.types";
import { type RaidRow } from "../raids";
import { EditError, groupNumbers } from "../../lib/lineup-edit/lineup-edit";
import { type IPin } from "../../lib/lineup-edit/lineup-edit.types";
import { groupOf } from "../../lib/roles/roles";
import { type Group } from "../../lib/roles/roles.types";

/*
 * Seats a player a leader has just signed up: in the role the leader chose on the boss the leader was looking at,
 * and on every other boss that still has a place open for that role. Nobody else moves, and nobody is told here:
 * the caller tells the player once. The places are leaders' pins, written as every leader's move writes them.
 */
function writesOf(planned: IPlannedBoss): IPinWrite[] {
  return planned.written.map((characterId) => ({
    bossId: planned.boss.id,
    characterId,
    pin: planned.newPins.get(characterId) ?? null,
  }));
}

// The pins that put the player in the role on one boss, or none when they play it there already or it has no room.
function roleWrites(
  ed: IEditor,
  index: number,
  id: string,
  seat: ISeat
): IPinWrite[] {
  const boss = ed.bosses[index];

  if (boss === undefined) {
    return [];
  }

  const pins = ed.pins.get(boss.id) ?? new Map<string, IPin>();
  const { lineup } = stateOf(ed, boss.id, pins);
  const slot = lineup[id];

  if (slot === undefined || slot === seat.role) {
    return [];
  }

  const group = groupOf(seat.role);
  const seated = Object.entries(lineup).filter(
    ([other, held]) => other !== id && held !== "out" && groupOf(held) === group
  ).length;

  // the boss the leader chose always takes the player; another boss only while it has a place open for the role
  if (boss.position !== seat.bossPosition && seated >= boss.needs[group]) {
    return [];
  }

  try {
    const plan = planChange(ed, index, false, id, {
      kind: slot === "out" ? "bring" : "move",
      role: seat.role,
    });

    return plan.perBoss.flatMap(writesOf);
  } catch (error: unknown) {
    if (error instanceof EditError) {
      return [];
    }

    throw error;
  }
}

// The pins that move the player to the in-game group the leader chose, or none when they are in it or it is full.
function groupWrites(
  ed: IEditor,
  id: string,
  bossPosition: number,
  party: number
): IPinWrite[] {
  const index = bossIndexOf(ed, bossPosition);
  const boss = ed.bosses[index];

  if (boss === undefined) {
    return [];
  }

  const pins = ed.pins.get(boss.id) ?? new Map<string, IPin>();

  if (groupNumbers(stateOf(ed, boss.id, pins)).get(id) === party) {
    return [];
  }

  try {
    return planChange(ed, index, false, id, {
      kind: "group",
      party,
    }).perBoss.flatMap(writesOf);
  } catch (error: unknown) {
    if (error instanceof EditError) {
      return [];
    }

    throw error;
  }
}

// Whether any boss still has a place open for the group, as the line-up stands with the leaders' pins.
function hasOpenPlace(ed: IEditor, group: Group): boolean {
  return ed.bosses.some((boss) => {
    const pins = ed.pins.get(boss.id) ?? new Map<string, IPin>();
    const seated = Object.values(stateOf(ed, boss.id, pins).lineup).filter(
      (held) => held !== "out" && groupOf(held) === group
    ).length;

    return seated < boss.needs[group];
  });
}

/** Seats the player, and says where that leaves them on the chosen boss and whether the role still has room. */
export async function seatSignedUp(
  raid: RaidRow,
  actor: IActor,
  id: string,
  seat: ISeat
): Promise<ISeated> {
  const ed = await loadEditor(raid);

  await writePins(
    raid,
    actor,
    ed.bosses.flatMap((_, index) => roleWrites(ed, index, id, seat))
  );

  if (seat.party !== undefined) {
    await writePins(
      raid,
      actor,
      groupWrites(await loadEditor(raid), id, seat.bossPosition, seat.party)
    );
  }

  const after = await loadEditor(raid);
  const boss = after.bosses[bossIndexOf(after, seat.bossPosition)];
  const pins =
    (boss ? after.pins.get(boss.id) : undefined) ?? new Map<string, IPin>();
  const slot = boss ? stateOf(after, boss.id, pins).lineup[id] : undefined;

  return {
    role: slot === undefined || slot === "out" ? null : slot,
    openLeft: hasOpenPlace(after, groupOf(seat.role)),
  };
}
