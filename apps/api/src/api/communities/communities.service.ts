import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, asc, eq, isNull } from "drizzle-orm";
import { type CommunityRow } from "./communities.types";
import { nameIsTaken, newInviteCode, uniqueSlugOf } from "./communities.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { COMMUNITIES_PER_PERSON } from "../../lib/community-name/community-name.constants";
import { communityName, slugOf } from "../../lib/community-name/community-name";
import { crestOf } from "../../lib/crests/crests";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { RULES_LIMITS } from "../../lib/rich-text/rich-text.constants";
import { cleanRichText } from "../../lib/rich-text/rich-text";
import { nowMs } from "../../lib/time/now";

export async function communityById(id: string): Promise<CommunityRow> {
  const [row] = await db()
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.id, id));

  if (!row) {
    throw ApiErrors.notFound("no such community");
  }

  return row;
}

/** The communities a person is in, by name, with their role in each. */
export async function communitiesOf(userId: string) {
  const rows = await db()
    .select({
      id: schema.communities.id,
      slug: schema.communities.slug,
      name: schema.communities.name,
      role: schema.memberships.role,
      crest: schema.communities.crest,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.memberships.communityId)
    )
    .where(
      and(
        eq(schema.memberships.userId, userId),
        isNull(schema.memberships.removedAt),
        isNull(schema.communities.closedAt)
      )
    )
    .orderBy(asc(schema.communities.name));

  return rows.map((row) => ({ ...row, crest: crestOf(row.crest, row.id) }));
}

// The character a person brings into a community they join: the one they made last. None yet is fine.
export async function latestCharacterOf(
  userId: string
): Promise<string | null> {
  const rows = await db()
    .select({ id: schema.characters.id })
    .from(schema.characters)
    .where(eq(schema.characters.userId, userId))
    .orderBy(asc(schema.characters.createdAt), asc(schema.characters.id));

  return rows.at(-1)?.id ?? null;
}

async function assertRoomToStart(userId: string): Promise<void> {
  const running = await db()
    .select({ id: schema.communities.id })
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.createdByUserId, userId),
        isNull(schema.communities.closedAt)
      )
    );

  if (running.length >= COMMUNITIES_PER_PERSON) {
    throw ApiErrors.conflict(
      `you already run ${COMMUNITIES_PER_PERSON} communities; that is the most one person can start`
    );
  }
}

/** Starts a community. The person becomes its admin. Names are checked, and a person can run only a few. */
export async function createCommunity(
  userId: string,
  rawName: string
): Promise<{ id: string; slug: string; name: string }> {
  const checked = communityName(rawName);

  if (!checked.ok) {
    throw ApiErrors.badRequest(checked.error);
  }

  await assertRoomToStart(userId);

  const taken = await db()
    .select({
      name: schema.communities.name,
      slug: schema.communities.slug,
      closedAt: schema.communities.closedAt,
    })
    .from(schema.communities);

  if (nameIsTaken(taken, checked.name)) {
    throw ApiErrors.conflict("a community with that name already exists");
  }

  const slug = uniqueSlugOf(
    slugOf(checked.name),
    new Set(taken.map((community) => community.slug))
  );
  const characterId = await latestCharacterOf(userId);

  const created = await db().transaction(async (tx) => {
    const row = requireFirst(
      await tx
        .insert(schema.communities)
        .values({
          slug,
          name: checked.name,
          createdByUserId: userId,
          inviteCode: newInviteCode(),
        })
        .returning(),
      "row"
    );

    await tx
      .insert(schema.memberships)
      .values({ communityId: row.id, userId, role: ROLE.admin, characterId });

    return { id: row.id, slug: row.slug, name: row.name };
  });

  void auditLogService.record({
    userId,
    communityId: created.id,
    action: AUDIT_ACTIONS.COMMUNITY_CREATED,
    resource: `community:${created.id}`,
  });

  return created;
}

/** The member row of one person in one community, or null. */
export async function membershipOf(communityId: string, userId: string) {
  const [row] = await db()
    .select()
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return row ?? null;
}

/** The people who lead in a community (leaders and admins): the ones a raid's leader-only notices go to. */
export async function leadersOf(
  communityId: string
): Promise<{ id: string }[]> {
  const rows = await db()
    .select({ id: schema.memberships.userId, role: schema.memberships.role })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt)
      )
    );

  return rows
    .filter((row) => row.role === ROLE.leader || row.role === ROLE.admin)
    .map((row) => ({ id: row.id }));
}

/** The raid a link points at, for a person in its community. */
export async function raidWhere(userId: string, raidId: string) {
  const slug = await slugOfRaidFor(userId, raidId);

  if (slug === null) {
    throw ApiErrors.notFound("no such raid");
  }

  return { slug };
}

/** The community a raid is in, for a member of that community; null for anyone else and for a raid that is not there. */
export async function slugOfRaidFor(
  userId: string,
  raidId: string
): Promise<string | null> {
  const [row] = await db()
    .select({ slug: schema.communities.slug })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.scheduledRaids.communityId)
    )
    .innerJoin(
      schema.memberships,
      and(
        eq(schema.memberships.communityId, schema.communities.id),
        eq(schema.memberships.userId, userId),
        isNull(schema.memberships.removedAt)
      )
    )
    .where(eq(schema.scheduledRaids.id, raidId));

  return row?.slug ?? null;
}

/** An admin saves the community's rules. The text is checked first. */
export async function saveCommunityRules(communityId: string, rules: unknown) {
  const cleaned = cleanRichText(rules, RULES_LIMITS);

  if (!cleaned.ok) {
    throw ApiErrors.badRequest(cleaned.error);
  }

  await db()
    .update(schema.communities)
    .set({ rules: cleaned.doc, rulesUpdatedAt: new Date(nowMs()) })
    .where(eq(schema.communities.id, communityId));

  return { rules: cleaned.doc };
}

/** The platform's owner: every community. */
export function platformCommunities() {
  return db()
    .select({
      id: schema.communities.id,
      slug: schema.communities.slug,
      name: schema.communities.name,
      closedAt: schema.communities.closedAt,
      createdAt: schema.communities.createdAt,
    })
    .from(schema.communities);
}

/** The platform's owner closes a community. */
export async function markCommunityClosed(communityId: string) {
  await db()
    .update(schema.communities)
    .set({ closedAt: new Date(nowMs()) })
    .where(eq(schema.communities.id, communityId));

  void auditLogService.record({
    userId: null,
    communityId,
    action: AUDIT_ACTIONS.COMMUNITY_CLOSED,
  });

  return { ok: true as const };
}
