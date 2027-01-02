import { and, asc, eq, inArray } from "drizzle-orm";
import { characterRows } from "./raids-availability.service";
import { type IKept } from "./raids-cancel.types";
import {
  keptDate,
  keptOf,
  moreThanOnce,
  validKept,
} from "./raids-cancel.utils";
import { type RaidRow } from "./raids-detail.types";
import { itemsLeftIn } from "./raids-loot.service";
import { db, type ITransaction } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

/*
 * What of soft reserves and holds kept aside comes back, when a leader adds a removed player back or continues the
 * raid on another night: what is still valid
 * by the rules a restored raid follows (the player is in the community, the item drops here, the leader who set a
 * hold is still there, the reserve limit as it is now), and whose item nobody else holds by now.
 */
export async function keptToBring(
  raid: RaidRow,
  stored: unknown
): Promise<IKept> {
  const kept = keptOf({ kept: stored });

  if (kept.reserves.length === 0 && kept.holds.length === 0) {
    return kept;
  }

  const chars = await characterRows(raid.communityId);
  const items = await itemsLeftIn(raid);
  const setters = [...new Set(kept.holds.map((hold) => hold.setByUserId))];
  const users =
    setters.length === 0
      ? []
      : await db()
          .select({ id: schema.users.id })
          .from(schema.users)
          .where(inArray(schema.users.id, setters));
  const heldNow = await db()
    .select({ itemId: schema.itemHolds.itemId })
    .from(schema.itemHolds)
    .where(eq(schema.itemHolds.raidId, raid.id));
  const taken = new Set(heldNow.map((row) => row.itemId));
  const valid = validKept(kept, {
    characterIds: new Set(chars.map((char) => char.id)),
    itemIds: new Set(items.map((item) => item.id)),
    userIds: new Set(users.map((user) => user.id)),
    reserveLimit: raid.reserveLimit,
  });

  return {
    reserves: valid.reserves.filter((reserve) => !taken.has(reserve.itemId)),
    holds: valid.holds.filter((hold) => !taken.has(hold.itemId)),
  };
}

/** Puts kept soft reserves and holds back in their tables, with the dates they were first made. */
export async function restoreKept(
  tx: ITransaction,
  raidId: string,
  kept: IKept,
  now: number
): Promise<void> {
  if (kept.holds.length > 0) {
    await tx
      .insert(schema.itemHolds)
      .values(
        kept.holds.map((hold) => ({
          raidId,
          itemId: hold.itemId,
          characterId: hold.characterId,
          reason: hold.reason,
          setByUserId: hold.setByUserId,
          createdAt: keptDate(hold.at, now),
        }))
      )
      .onConflictDoNothing();
  }

  if (kept.reserves.length > 0) {
    await tx
      .insert(schema.softReserves)
      .values(
        kept.reserves.map((reserve) => ({
          raidId,
          characterId: reserve.characterId,
          itemId: reserve.itemId,
          times: reserve.times ?? 1,
          createdAt: keptDate(reserve.at, now),
        }))
      )
      .onConflictDoNothing();
  }
}

/** A player's soft reserves and holds in a raid as they stand, in the order they were made. */
export async function keptNow(
  raidId: string,
  characterId: string
): Promise<IKept> {
  const reserves = await db()
    .select()
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, characterId)
      )
    )
    .orderBy(asc(schema.softReserves.createdAt));
  const holds = await db()
    .select()
    .from(schema.itemHolds)
    .where(
      and(
        eq(schema.itemHolds.raidId, raidId),
        eq(schema.itemHolds.characterId, characterId)
      )
    )
    .orderBy(asc(schema.itemHolds.createdAt));

  return {
    reserves: reserves.map((row) => ({
      characterId: row.characterId,
      itemId: row.itemId,
      at: row.createdAt.toISOString(),
      ...moreThanOnce(row.times),
    })),
    holds: holds.map((row) => ({
      itemId: row.itemId,
      characterId: row.characterId,
      reason: row.reason,
      setByUserId: row.setByUserId,
      at: row.createdAt.toISOString(),
    })),
  };
}
