import { and, eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { eachReserve } from "../../lib/reserves/reserves";

/** The item ids a character has soft-reserved in one raid, an item listed once for each reserve on it. */
export async function picksOf(
  raidId: string,
  characterId: string
): Promise<number[]> {
  const rows = await db()
    .select({
      itemId: schema.softReserves.itemId,
      times: schema.softReserves.times,
    })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    );

  return eachReserve(rows).map((row) => row.itemId);
}
