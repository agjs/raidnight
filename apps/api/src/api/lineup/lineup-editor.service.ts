import { eq } from "drizzle-orm";
import { autoLineupsOf, pinsOf, playerOf } from "./lineup-editor.utils";
import { type IEditor } from "./lineup.types";
import {
  characterRows,
  groupCharactersOf,
  raidDetail,
  raidNeeds,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { type IEditPlayer } from "../../lib/lineup-edit/lineup-edit.types";

// Loads the raid's line-up as the editor sees it: the players in the plan, the planner's choices and the pins.
export async function loadEditor(raid: RaidRow): Promise<IEditor> {
  const { bosses } = await raidDetail(raid);
  const planRows = await db()
    .select()
    .from(schema.planEntries)
    .where(eq(schema.planEntries.raidId, raid.id));
  const pinRows = await db()
    .select()
    .from(schema.lineupPins)
    .where(eq(schema.lineupPins.raidId, raid.id));
  const characters = await characterRows(raid.communityId);
  const inPlan = new Set(planRows.map((row) => row.characterId));
  const players = new Map<string, IEditPlayer>(
    characters
      .filter((character) => inPlan.has(character.id))
      .map((character) => [character.id, playerOf(character)])
  );
  // every character of the plan, as the raid page reads them: the editor must see the groups the page shows
  const groupCharacters = await groupCharactersOf([...inPlan]);

  return {
    bosses: bosses.map((boss) => ({
      id: boss.id,
      position: boss.position,
      name: boss.name,
      needs: raidNeeds([boss]),
    })),
    players,
    characters: groupCharacters,
    userOf: new Map(
      characters.map((character) => [character.id, character.userId])
    ),
    names: new Map(
      characters.map((character) => [character.id, character.firstName])
    ),
    auto: autoLineupsOf(bosses, planRows),
    pins: pinsOf(pinRows),
  };
}
