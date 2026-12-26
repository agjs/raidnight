import { and, eq } from "drizzle-orm";
import { recipientsOf } from "../holds";
import { type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

// Who votes: the players with a spot once the raid has a roster, everyone counted in before that.
export async function votersOf(raid: RaidRow): Promise<string[]> {
  const rostered = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );

  return raid.status === "confirmed" && rostered.length > 0
    ? [...new Set(rostered.map((row) => row.userId))]
    : recipientsOf(raid);
}
