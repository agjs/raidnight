import { and, eq } from "drizzle-orm";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

/** The item ids a character has soft-reserved in one raid. */
export async function picksOf(
  raidId: string,
  characterId: string
): Promise<number[]> {
  const rows = await db()
    .select({ itemId: schema.softReserves.itemId })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    );

  return rows.map((row) => row.itemId);
}
