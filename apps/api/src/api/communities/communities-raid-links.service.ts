import { and, count, eq, inArray, isNull } from "drizzle-orm";
import { OPEN_RAID_STATUSES } from "./communities.constants";
import { enterCommunity } from "./communities-invites.service";
import { type CommunityRow } from "./communities.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { crestOf } from "../../lib/crests/crests";
import { nowMs } from "../../lib/time/now";

/*
 * A raid's own link is an invitation to its community: the raid id cannot be guessed, so holding the link is the
 * invitation. It invites only while the raid is open (proposed or confirmed: not ended, not cancelled) and its
 * community is not closed. When the link names a community (/c/<slug>/raid/<id>), it must be the raid's own.
 */
export async function targetOfRaidLink(
  raidId: string,
  slug: string | null = null
): Promise<CommunityRow | null> {
  const [row] = await db()
    .select({ community: schema.communities })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.scheduledRaids.communityId)
    )
    .where(
      and(
        eq(schema.scheduledRaids.id, raidId),
        inArray(schema.scheduledRaids.status, OPEN_RAID_STATUSES),
        isNull(schema.communities.closedAt)
      )
    );

  return !row || (slug !== null && slug !== row.community.slug)
    ? null
    : row.community;
}

async function removedFrom(
  communityId: string,
  userId: string
): Promise<boolean> {
  const [membership] = await db()
    .select({ removedAt: schema.memberships.removedAt })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return membership !== undefined && membership.removedAt !== null;
}

/*
 * The community a raid link invites this person to, or null. Someone who was removed from the community, or who
 * left it, is not invited by a raid link: every member holds those, and an admin cannot replace them. They come
 * back the way they always did, with the community's invite link or an admin's restore.
 */
export async function raidLinkFor(
  userId: string,
  raidId: string,
  slug: string | null = null
): Promise<CommunityRow | null> {
  const community = await targetOfRaidLink(raidId, slug);

  return community === null || (await removedFrom(community.id, userId))
    ? null
    : community;
}

/** Joins the community of an open raid through the raid's own link. Returns null when the link does not invite. */
export async function joinWithRaidLink(
  userId: string,
  raidId: string,
  slug: string | null = null,
  now = nowMs()
): Promise<{ slug: string; joined: boolean } | null> {
  const community = await raidLinkFor(userId, raidId, slug);

  return community === null
    ? null
    : enterCommunity(community, userId, { by: "raid_link", raidId }, now);
}

/** What an invited person is shown of a community before joining: its name, crest, size and what it says of itself. */
export async function invitationOf(community: CommunityRow) {
  const [members] = await db()
    .select({ total: count() })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, community.id),
        isNull(schema.memberships.removedAt)
      )
    );

  return {
    name: community.name,
    slug: community.slug,
    crest: crestOf(community.crest, community.id),
    members: members?.total ?? 0,
    about: community.about ?? null,
  };
}
