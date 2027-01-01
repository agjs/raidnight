import { and, asc, eq, sql } from "drizzle-orm";
import { A_LEADER, REMOVED_REFUSAL } from "./raids-removals.constants";
import { type IRemoval, type IRemovedPlayer } from "./raids-removals.types";
import { actingName } from "../../clients/postgres/acting-name";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";

/*
 * Reading who a leader has taken out of a raid. A removed player is out of that raid entirely and cannot sign
 * themself back up; everything that takes a yes asks here first. The removal itself and adding a player back are
 * in api/removals.
 */
function removalRows() {
  return db()
    .select({
      characterId: schema.raidRemovals.characterId,
      userId: schema.raidRemovals.userId,
      reason: schema.raidRemovals.reason,
      createdAt: schema.raidRemovals.createdAt,
      // null when the leader who removed them is gone: the left join finds no user
      by: sql<string | null>`${actingName}`,
      name: schema.characters.firstName,
      cls: schema.characters.class,
    })
    .from(schema.raidRemovals)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRemovals.characterId)
    )
    .leftJoin(
      schema.users,
      eq(schema.users.id, schema.raidRemovals.removedByUserId)
    );
}

/** Everyone removed from a raid, in the order they were removed. */
export async function removedFrom(raidId: string): Promise<IRemovedPlayer[]> {
  const rows = await removalRows()
    .where(eq(schema.raidRemovals.raidId, raidId))
    .orderBy(asc(schema.raidRemovals.createdAt));

  return rows.map((row) => ({
    characterId: row.characterId,
    userId: row.userId,
    by: row.by ?? A_LEADER,
    reason: row.reason,
    at: row.createdAt.toISOString(),
    name: row.name,
    cls: row.cls,
  }));
}

/** The removal of one player from one raid, or null when they were not removed. */
export async function removalOf(
  raidId: string,
  userId: string
): Promise<IRemoval | null> {
  const [row] = await removalRows().where(
    and(
      eq(schema.raidRemovals.raidId, raidId),
      eq(schema.raidRemovals.userId, userId)
    )
  );

  return row
    ? {
        characterId: row.characterId,
        userId: row.userId,
        by: row.by ?? A_LEADER,
        reason: row.reason,
        at: row.createdAt.toISOString(),
      }
    : null;
}

/** Refuses a player's own sign-up to a raid a leader removed them from. */
export async function refuseRemoved(
  raidId: string,
  userId: string
): Promise<void> {
  if ((await removalOf(raidId, userId)) !== null) {
    throw ApiErrors.conflict(REMOVED_REFUSAL);
  }
}
