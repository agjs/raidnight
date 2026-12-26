import { and, asc, eq, isNull } from "drizzle-orm";
import { OPEN_REQUESTS_PER_PERSON } from "./communities.constants";
import {
  communityById,
  latestCharacterOf,
  membershipOf,
} from "./communities.service";
import { isPublic, joinMessageOf } from "./communities.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { type DecisionStatus, type IJoiningPerson } from "./communities.types";
import { nowMs } from "../../lib/time/now";

async function publicCommunityBySlug(slug: string) {
  const [community] = await db()
    .select()
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.slug, slug.toLowerCase()),
        isNull(schema.communities.closedAt)
      )
    );

  if (!community || !isPublic(community)) {
    throw ApiErrors.notFound("no such community");
  }

  return community;
}

async function assertMayAsk(
  communityId: string,
  user: IJoiningPerson
): Promise<void> {
  const member = await membershipOf(communityId, user.id);

  if (member && !member.removedAt) {
    throw ApiErrors.conflict("you are already in this community");
  }

  const open = await db()
    .select()
    .from(schema.joinRequests)
    .where(
      and(
        eq(schema.joinRequests.userId, user.id),
        eq(schema.joinRequests.status, "open")
      )
    );

  if (open.some((request) => request.communityId === communityId)) {
    throw ApiErrors.conflict("you already asked to join");
  }

  if (open.length >= OPEN_REQUESTS_PER_PERSON) {
    throw ApiErrors.conflict(
      `you have ${OPEN_REQUESTS_PER_PERSON} requests waiting; wait for an answer first`
    );
  }
}

/** A person asks to join a public community. Its admins are told. */
export async function askToJoin(
  slug: string,
  user: IJoiningPerson,
  rawMessage: string | null | undefined
) {
  const community = await publicCommunityBySlug(slug);

  await assertMayAsk(community.id, user);

  const message = joinMessageOf(rawMessage);

  return db().transaction(async (tx) => {
    const row = requireFirst(
      await tx
        .insert(schema.joinRequests)
        .values({ communityId: community.id, userId: user.id, message })
        .returning({ id: schema.joinRequests.id }),
      "row"
    );
    const admins = await tx
      .select({ userId: schema.memberships.userId })
      .from(schema.memberships)
      .where(
        and(
          eq(schema.memberships.communityId, community.id),
          eq(schema.memberships.role, ROLE.admin),
          isNull(schema.memberships.removedAt)
        )
      );

    await tx.insert(schema.outbox).values(
      admins.map((admin) => ({
        userId: admin.userId,
        kind: "join-request",
        payload: { requestId: row.id, community: community.slug },
        text: `${user.displayName} asks to join ${community.name}.${message === null ? "" : ` They wrote: "${message}"`} Answer it on the Players page.`,
      }))
    );

    return { id: row.id };
  });
}

export async function joinRequestsOf(communityId: string) {
  const rows = await db()
    .select({
      id: schema.joinRequests.id,
      userId: schema.users.id,
      name: schema.users.displayName,
      realName: schema.users.realName,
      message: schema.joinRequests.message,
      createdAt: schema.joinRequests.createdAt,
    })
    .from(schema.joinRequests)
    .innerJoin(schema.users, eq(schema.users.id, schema.joinRequests.userId))
    .where(
      and(
        eq(schema.joinRequests.communityId, communityId),
        eq(schema.joinRequests.status, "open")
      )
    )
    .orderBy(asc(schema.joinRequests.createdAt));

  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      characters: await charactersOfUser(row.userId),
    }))
  );
}

function charactersOfUser(userId: string) {
  return db()
    .select({
      firstName: schema.characters.firstName,
      cls: schema.characters.class,
      spec: schema.characters.spec,
    })
    .from(schema.characters)
    .where(eq(schema.characters.userId, userId))
    .orderBy(asc(schema.characters.id));
}

async function requestOpenIn(communityId: string, requestId: string) {
  const [request] = await db()
    .select()
    .from(schema.joinRequests)
    .where(
      and(
        eq(schema.joinRequests.id, requestId),
        eq(schema.joinRequests.communityId, communityId)
      )
    );

  if (!request) {
    throw ApiErrors.notFound("no such request");
  }

  if (request.status !== "open") {
    throw ApiErrors.conflict("already answered");
  }

  return request;
}

/** An admin answers a request. Accepting makes the person a member; either way they are told. */
export async function decideJoinRequest(
  communityId: string,
  actorId: string,
  requestId: string,
  accept: boolean
) {
  const request = await requestOpenIn(communityId, requestId);
  const community = await communityById(communityId);
  const characterId = accept ? await latestCharacterOf(request.userId) : null;
  const status: DecisionStatus = accept ? "accepted" : "declined";

  await db().transaction(async (tx) => {
    await tx
      .update(schema.joinRequests)
      .set({
        status,
        decidedByUserId: actorId,
        decidedAt: new Date(nowMs()),
      })
      .where(eq(schema.joinRequests.id, requestId));

    if (accept) {
      await tx
        .insert(schema.memberships)
        .values({
          communityId,
          userId: request.userId,
          role: ROLE.member,
          characterId,
        })
        .onConflictDoUpdate({
          target: [schema.memberships.communityId, schema.memberships.userId],
          set: {
            removedAt: null,
            role: ROLE.member,
            joinedAt: new Date(nowMs()),
          },
        });
    }

    await tx.insert(schema.outbox).values({
      userId: request.userId,
      kind: "join-answer",
      payload: { community: community.slug, accepted: accept },
      text: accept
        ? `You are in: ${community.name} accepted your request to join.`
        : `${community.name} declined your request to join.`,
    });
  });

  return { ok: true as const, status };
}
