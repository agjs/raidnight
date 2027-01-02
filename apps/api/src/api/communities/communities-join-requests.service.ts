import { and, asc, eq, isNull } from "drizzle-orm";
import { OPEN_REQUESTS_PER_PERSON } from "./communities.constants";
import {
  communityById,
  latestCharacterOf,
  membershipOf,
} from "./communities.service";
import { isPublic, joinMessageOf, plainName } from "./communities.utils";
import { db, type ITransaction } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { APPLICATION_LIMITS } from "../../lib/rich-text/rich-text.constants";
import {
  cleanRichText,
  plainTextOf,
  richTextOf,
} from "../../lib/rich-text/rich-text";
import { type IRichTextDoc } from "../../lib/rich-text/rich-text.types";
import { groupsOf } from "../../lib/recruiting/recruiting";
import {
  type DecisionStatus,
  type IApplicationInput,
  type IJoiningPerson,
} from "./communities.types";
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

/*
 * Whether this person may send a request. Their own row is locked first, so two requests sent at the same moment are
 * checked one after the other and cannot both pass.
 */
async function assertMayAsk(
  tx: ITransaction,
  communityId: string,
  userId: string
): Promise<void> {
  await tx
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .for("no key update");
  const member = await membershipOf(communityId, userId);

  if (member && !member.removedAt) {
    throw ApiErrors.conflict("you are already in this community");
  }

  const open = await tx
    .select({ communityId: schema.joinRequests.communityId })
    .from(schema.joinRequests)
    .where(
      and(
        eq(schema.joinRequests.userId, userId),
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

/** What the person wrote, cleaned. Plain text comes from a page opened before the message could be formatted. */
function messageDocOf(input: IApplicationInput): IRichTextDoc | null {
  const sent = input.messageDoc ?? richTextOf(joinMessageOf(input.message));

  if (sent === null) {
    return null;
  }

  const cleaned = cleanRichText(sent, APPLICATION_LIMITS);

  if (!cleaned.ok) {
    throw ApiErrors.badRequest(cleaned.error);
  }

  return cleaned.doc;
}

/** The character the person applies with: one of their own, able to play the roles they offer. */
async function applyingCharacterOf(
  userId: string,
  input: IApplicationInput
): Promise<string | null> {
  const characterId = input.characterId ?? null;

  if (characterId === null) {
    return null;
  }

  const [character] = await db()
    .select({ id: schema.characters.id, cls: schema.characters.class })
    .from(schema.characters)
    .where(
      and(
        eq(schema.characters.id, characterId),
        eq(schema.characters.userId, userId)
      )
    );

  if (!character) {
    throw ApiErrors.badRequest("no such character of yours");
  }

  const playable = groupsOf(character.cls);
  const wrong = input.groups?.find((group) => !playable.includes(group));

  if (wrong !== undefined) {
    throw ApiErrors.badRequest(`${character.cls} cannot play ${wrong}`);
  }

  return character.id;
}

/*
 * A person asks to join a public community. Its admins are told that they did, and by whom; what the person wrote
 * is read on the site and never goes into the message, so a stranger cannot make the bot send their words or links.
 */
export async function askToJoin(
  slug: string,
  user: IJoiningPerson,
  input: IApplicationInput
) {
  const community = await publicCommunityBySlug(slug);
  const messageDoc = messageDocOf(input);
  const characterId = await applyingCharacterOf(user.id, input);

  return db().transaction(async (tx) => {
    await assertMayAsk(tx, community.id, user.id);
    const row = requireFirst(
      await tx
        .insert(schema.joinRequests)
        .values({
          communityId: community.id,
          userId: user.id,
          message: messageDoc === null ? null : plainTextOf(messageDoc),
          messageDoc,
          groups: input.groups ?? [],
          weekdays: (input.weekdays ?? []).toSorted(
            (first, second) => first - second
          ),
          characterId,
        })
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

    // a community can be without an admin, and an insert of no rows is an error
    if (admins.length > 0) {
      await tx.insert(schema.outbox).values(
        admins.map((admin) => ({
          userId: admin.userId,
          kind: "join-request",
          payload: { requestId: row.id, community: community.slug },
          text: `${plainName(user.displayName)} asks to join ${community.name}. Read what they wrote and answer on the Roster page.`,
        }))
      );
    }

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
      messageDoc: schema.joinRequests.messageDoc,
      groups: schema.joinRequests.groups,
      weekdays: schema.joinRequests.weekdays,
      characterId: schema.joinRequests.characterId,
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
      messageDoc: row.messageDoc ?? richTextOf(row.message),
      createdAt: row.createdAt.toISOString(),
      characters: await charactersOfUser(row.userId),
    }))
  );
}

function charactersOfUser(userId: string) {
  return db()
    .select({
      id: schema.characters.id,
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
  const characterId = accept
    ? (request.characterId ?? (await latestCharacterOf(request.userId)))
    : null;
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
            // someone who was here before comes back with the character they applied with
            ...(request.characterId === null
              ? {}
              : { characterId: request.characterId }),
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
