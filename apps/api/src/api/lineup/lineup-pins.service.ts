import { and, eq } from "drizzle-orm";
import { type IActor, type IPinWrite } from "./lineup.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { nowMs } from "../../lib/time/now";
import { type RaidRow } from "../raids";

// Writes the pins in one transaction: a null pin removes the player's pin on that boss, anything else sets it.
export async function writePins(
  raid: RaidRow,
  actor: IActor,
  writes: IPinWrite[]
): Promise<void> {
  await db().transaction(async (tx) => {
    for (const write of writes) {
      if (write.pin === null) {
        await tx
          .delete(schema.lineupPins)
          .where(
            and(
              eq(schema.lineupPins.raidId, raid.id),
              eq(schema.lineupPins.bossId, write.bossId),
              eq(schema.lineupPins.characterId, write.characterId)
            )
          );
        continue;
      }

      await tx
        .insert(schema.lineupPins)
        .values({
          raidId: raid.id,
          bossId: write.bossId,
          characterId: write.characterId,
          role: write.pin.role,
          partyNumber: write.pin.party,
          actorUserId: actor.id,
        })
        .onConflictDoUpdate({
          target: [
            schema.lineupPins.raidId,
            schema.lineupPins.bossId,
            schema.lineupPins.characterId,
          ],
          set: {
            role: write.pin.role,
            partyNumber: write.pin.party,
            actorUserId: actor.id,
            createdAt: new Date(nowMs()),
          },
        });
    }
  });
}
