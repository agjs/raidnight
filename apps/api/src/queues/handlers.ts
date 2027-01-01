import { eq } from "drizzle-orm";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { notifyPlayer } from "./notify";
import {
  askAttendance,
  askOthers,
  checkOffer,
  finishCharacterDrop,
  sendFinalReserves,
  retireShortDeadline,
  sendWeeklyCheck,
  settleLineup,
} from "./raid-jobs";
import { sendReminder } from "./reminders";

type Handler = (payload: Record<string, unknown>) => Promise<void>;

// The jobs the server runs, by kind. A job of another kind is looked up in integration-sweeps.
export const handlers: Record<string, Handler> = {
  reminder: sendReminder,
  "attendance-ask": askAttendance,
  notify: notifyPlayer,
  "reserves-final": sendFinalReserves,
  "weekly-check-user": sendWeeklyCheck,
  settle: settleLineup,
  "ask-others": askOthers,
  "drop-start": finishCharacterDrop,
  "short-deadline": retireShortDeadline,
  "offer-check": checkOffer,
};

// Used by the lead's remind action: players rostered for a raid who have not picked reserves yet.
export async function playersWithoutPicks(raidId: string) {
  const picked = await db()
    .selectDistinct({ characterId: schema.softReserves.characterId })
    .from(schema.softReserves)
    .where(eq(schema.softReserves.raidId, raidId));
  const pickedIds = picked.map((row) => row.characterId);
  const rostered = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      userId: schema.characters.userId,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(eq(schema.raidRoster.raidId, raidId));

  return rostered.filter((row) => !pickedIds.includes(row.characterId));
}
