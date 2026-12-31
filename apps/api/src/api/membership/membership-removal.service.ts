import { and, eq } from "drizzle-orm";
import { membershipOf } from "../communities";
import { depart } from "./membership-departure.service";
import { actingName } from "../../clients/postgres/acting-name";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { nowMs } from "../../lib/time/now";

// An admin removes a member: their sessions end and they leave every upcoming raid.
export async function removeMember(
  communityId: string,
  actorId: string,
  userId: string,
  now: number = nowMs()
): Promise<{ ok: true; droppedFrom: number }> {
  if (actorId === userId) {
    throw ApiErrors.conflict("you cannot remove yourself");
  }

  const [actor] = await db()
    .select({ displayName: actingName })
    .from(schema.users)
    .where(eq(schema.users.id, actorId));

  return depart(
    communityId,
    userId,
    { how: "removed", byName: actor?.displayName ?? "an admin" },
    now
  );
}

// An admin takes a removed member back, as a member.
export async function restoreMember(
  communityId: string,
  actorId: string,
  userId: string
): Promise<{ ok: true }> {
  if (actorId === userId) {
    throw ApiErrors.conflict("you cannot restore yourself");
  }

  const target = await membershipOf(communityId, userId);

  if (!target) {
    throw ApiErrors.notFound("no such member");
  }

  if (!target.removedAt) {
    throw ApiErrors.conflict("this member is not removed");
  }

  await db()
    .update(schema.memberships)
    .set({ removedAt: null, role: ROLE.member })
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return { ok: true };
}
