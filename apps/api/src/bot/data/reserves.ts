import { and, eq } from "drizzle-orm";
import { type RaidRow } from "../../api/raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { reservesLocked } from "../../lib/reserves/reserves";

export interface IReservesView {
  picks: string[];
  limit: number;
  locked: boolean;
}

// The soft reserves a character picked for a raid, with the limit and whether the window is locked at nowMs.
export async function reservesFor(
  raid: RaidRow,
  characterId: string,
  nowMs: number
): Promise<IReservesView> {
  const rows = await db()
    .select({ name: schema.items.name })
    .from(schema.softReserves)
    .innerJoin(schema.items, eq(schema.items.id, schema.softReserves.itemId))
    .where(
      and(
        eq(schema.softReserves.raidId, raid.id),
        eq(schema.softReserves.characterId, characterId)
      )
    );

  return {
    picks: rows.map((row) => row.name),
    limit: raid.reserveLimit,
    locked: reservesLocked({
      override: raid.reservesLock,
      startsAt: raid.startsAt.getTime(),
      now: nowMs,
    }),
  };
}
