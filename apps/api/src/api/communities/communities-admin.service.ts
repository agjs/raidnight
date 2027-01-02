import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, eq, inArray, isNull } from "drizzle-orm";
import {
  type CommunityChanges,
  type CommunityRow,
  type IUpdateCommunityInput,
} from "./communities.types";
import {
  aboutDocOf,
  discordInvite,
  gameInvite,
  nameIsTaken,
  uniqueSlugOf,
} from "./communities.utils";
import { communityById } from "./communities.service";
import { actingName } from "../../clients/postgres/acting-name";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { communityName, slugOf } from "../../lib/community-name/community-name";
import { ABOUT_LIMITS } from "../../lib/rich-text/rich-text.constants";
import {
  cleanRichText,
  plainTextOf,
  richTextOf,
} from "../../lib/rich-text/rich-text";
import { crestOf, isCrest } from "../../lib/crests/crests";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";

/** The name and address a new community name takes, or nothing when the name is unchanged. */
async function nameChangeOf(
  communityId: string,
  current: CommunityRow,
  rawName: string | undefined
): Promise<CommunityChanges> {
  if (rawName === undefined || rawName.trim() === current.name) {
    return {};
  }

  const checked = communityName(rawName);

  if (!checked.ok) {
    throw ApiErrors.badRequest(checked.error);
  }

  const knownCommunities = await db()
    .select({
      id: schema.communities.id,
      name: schema.communities.name,
      slug: schema.communities.slug,
      closedAt: schema.communities.closedAt,
    })
    .from(schema.communities);

  const others = knownCommunities.filter(
    (community) => community.id !== communityId
  );

  if (nameIsTaken(others, checked.name)) {
    throw ApiErrors.conflict("a community with that name already exists");
  }

  return {
    name: checked.name,
    slug: uniqueSlugOf(
      slugOf(checked.name),
      new Set(others.map((community) => community.slug))
    ),
  };
}

function crestChangeOf(crest: string | undefined): CommunityChanges {
  if (crest === undefined) {
    return {};
  }

  if (!isCrest(crest)) {
    throw ApiErrors.badRequest("unknown crest");
  }

  return { crest };
}

/*
 * The page's description. It comes with its formatting (`aboutDoc`) or, from a page opened before there was any, as
 * plain text; either way it is cleaned and both forms are kept.
 */
function aboutChangeOf(input: IUpdateCommunityInput): CommunityChanges {
  if (input.aboutDoc === undefined && input.about === undefined) {
    return {};
  }

  const sent = input.aboutDoc ?? richTextOf(input.about);

  if (sent === null) {
    return { about: null, aboutDoc: null };
  }

  const cleaned = cleanRichText(sent, ABOUT_LIMITS);

  if (!cleaned.ok) {
    throw ApiErrors.badRequest(cleaned.error);
  }

  return {
    about: cleaned.doc === null ? null : plainTextOf(cleaned.doc),
    aboutDoc: cleaned.doc,
  };
}

function discordChangeOf(raw: string | null | undefined): CommunityChanges {
  if (raw === undefined) {
    return {};
  }

  const link = discordInvite(raw);

  if (!link.ok) {
    throw ApiErrors.badRequest(link.error);
  }

  return { discordUrl: link.url };
}

function gameInviteChangeOf(raw: string | null | undefined): CommunityChanges {
  if (raw === undefined) {
    return {};
  }

  const invite = gameInvite(raw);

  if (!invite.ok) {
    throw ApiErrors.badRequest(invite.error);
  }

  return { gameInvite: invite.value };
}

/** Compared through the same cleaning, so the order the database keeps a document's keys in does not count. */
function isAboutChanged(
  current: CommunityRow,
  changes: CommunityChanges
): boolean {
  if (changes.aboutDoc === undefined) {
    return false;
  }

  const saved = cleanRichText(aboutDocOf(current), ABOUT_LIMITS);

  return (
    JSON.stringify(saved.ok ? saved.doc : null) !==
    JSON.stringify(changes.aboutDoc)
  );
}

/*
 * What the public would read has changed, or the admin asks (again) to be public: the owner reviews it afresh.
 */
function reviewResetOf(
  current: CommunityRow,
  changes: CommunityChanges
): CommunityChanges {
  const pageChanged =
    changes.name !== undefined ||
    isAboutChanged(current, changes) ||
    (changes.discordUrl !== undefined &&
      changes.discordUrl !== current.discordUrl);
  const asksNow = changes.listed === true && !current.listed;

  return pageChanged || asksNow
    ? { publicApprovedAt: null, publicDeclinedAt: null }
    : {};
}

/** An admin changes the community's page. A new name moves its address, so a typo does not live on in every link. */
export async function updateCommunity(
  communityId: string,
  input: IUpdateCommunityInput
) {
  const current = await communityById(communityId);
  const changes: CommunityChanges = {
    ...(await nameChangeOf(communityId, current, input.name)),
    ...crestChangeOf(input.crest),
    ...aboutChangeOf(input),
    ...discordChangeOf(input.discordUrl),
    ...gameInviteChangeOf(input.gameInvite),
    ...(input.listed === undefined ? {} : { listed: input.listed }),
  };
  const finalChanges: CommunityChanges = {
    ...changes,
    ...reviewResetOf(current, changes),
  };

  if (Object.keys(finalChanges).length > 0) {
    await db()
      .update(schema.communities)
      .set(finalChanges)
      .where(eq(schema.communities.id, communityId));
    void auditLogService.record({
      userId: null,
      communityId,
      action: AUDIT_ACTIONS.COMMUNITY_UPDATED,
      metadata: { fields: Object.keys(finalChanges) },
    });
  }

  return {
    ok: true as const,
    slug: changes.slug ?? current.slug,
    name: changes.name ?? current.name,
  };
}

/** Whether any raid is still planned for a time after `now`. */
function hasUpcomingRaid(
  planned: readonly { startsAt: Date }[],
  now: number
): boolean {
  return planned.some((raid) => raid.startsAt.getTime() > now);
}

/**
 * An admin closes the community for good: it leaves every list and its name and address are free again.
 *  Planned raids have to be cancelled first, so nobody is left waiting for one that will not happen.
 */
export async function closeCommunity(communityId: string, now = nowMs()) {
  const community = await communityById(communityId);
  const planned = await db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
    })
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"])
      )
    );

  if (hasUpcomingRaid(planned, now)) {
    throw ApiErrors.conflict("cancel its planned raids first");
  }

  await db()
    .update(schema.communities)
    .set({
      closedAt: new Date(now),
      listed: false,
      slug: `${community.slug}-closed-${community.id.slice(-8)}`,
    })
    .where(eq(schema.communities.id, communityId));

  return { ok: true as const };
}

async function membersOf(communityId: string): Promise<number> {
  const members = await db()
    .select({ id: schema.memberships.userId })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt)
      )
    );

  return members.length;
}

async function starterNameOf(userId: string): Promise<string> {
  const [starter] = await db()
    .select({ name: actingName })
    .from(schema.users)
    .where(eq(schema.users.id, userId));

  return starter?.name ?? "";
}

/** The platform's owner: the communities that asked to be public and wait for an answer, oldest first. */
export async function communitiesToReview() {
  const rows = await db()
    .select()
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.listed, true),
        isNull(schema.communities.publicApprovedAt),
        isNull(schema.communities.publicDeclinedAt),
        isNull(schema.communities.closedAt)
      )
    );

  return Promise.all(
    rows
      .toSorted(
        (first, second) =>
          first.createdAt.getTime() - second.createdAt.getTime()
      )
      .map(async (community) => ({
        id: community.id,
        slug: community.slug,
        name: community.name,
        crest: crestOf(community.crest, community.id),
        about: community.about,
        discordUrl: community.discordUrl,
        members: await membersOf(community.id),
        startedBy: await starterNameOf(community.createdByUserId),
        since: community.createdAt.toISOString(),
      }))
  );
}

/** The platform's owner approves or declines a community's wish to be public. */
export async function reviewCommunity(communityId: string, approve: boolean) {
  const community = await communityById(communityId);

  if (!community.listed) {
    throw ApiErrors.conflict("this community did not ask to be public");
  }

  await db()
    .update(schema.communities)
    .set(
      approve
        ? { publicApprovedAt: new Date(nowMs()), publicDeclinedAt: null }
        : { publicApprovedAt: null, publicDeclinedAt: new Date(nowMs()) }
    )
    .where(eq(schema.communities.id, communityId));

  return { ok: true as const };
}
