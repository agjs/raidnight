import { and, asc, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { ROLE_RANK } from "./admin.constants";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireKey, requireValue } from "../../lib/collections/require";

export async function memberCountOf(communityId: string): Promise<number> {
  const members = await db()
    .select({ userId: schema.memberships.userId })
    .from(schema.memberships)
    .where(eq(schema.memberships.communityId, communityId));

  return members.length;
}

// The members an admin removed, most recent removal first.
export async function removedMembersOf(communityId: string) {
  const rows = await db()
    .select({
      userId: schema.users.id,
      name: schema.users.displayName,
      removedAt: schema.memberships.removedAt,
    })
    .from(schema.memberships)
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNotNull(schema.memberships.removedAt)
      )
    )
    .orderBy(desc(schema.memberships.removedAt));

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    removedAt: requireValue(row.removedAt, "a removal time").toISOString(),
  }));
}

// Everyone still in the community, staff first, then by name.
export async function leadMembersOf(communityId: string) {
  const rows = await db()
    .select({
      userId: schema.users.id,
      name: schema.users.displayName,
      role: schema.memberships.role,
    })
    .from(schema.memberships)
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt)
      )
    )
    .orderBy(asc(schema.users.displayName));

  return rows.toSorted(compareMembers);
}

function compareMembers(
  left: { role: string; name: string },
  right: { role: string; name: string }
): number {
  const byRank =
    requireKey(ROLE_RANK, left.role, "a role") -
    requireKey(ROLE_RANK, right.role, "a role");

  return byRank !== 0 ? byRank : left.name.localeCompare(right.name);
}
