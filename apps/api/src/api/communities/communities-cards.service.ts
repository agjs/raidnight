import { and, eq, isNotNull, isNull } from "drizzle-orm";
import {
  LISTED_COMMUNITIES_LIMIT,
  RECENT_RAIDS_SHOWN,
  RECENT_WINDOW_WEEKS,
  SIX_WEEKS_MS,
} from "./communities.constants";
import {
  type CommunityRow,
  type ICommunityCard,
  type IFinishedRaid,
} from "./communities.types";
import { communitiesOf, communityById } from "./communities.service";
import { isPublic, publicStateOf } from "./communities.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { crestOf } from "../../lib/crests/crests";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { nowMs } from "../../lib/time/now";

async function activeMemberIds(communityId: string): Promise<string[]> {
  const rows = await db()
    .select({ userId: schema.memberships.userId })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt)
      )
    );

  return rows.map((row) => row.userId);
}

/** The raids a community has finished, the latest first. */
async function finishedRaidsOf(communityId: string): Promise<IFinishedRaid[]> {
  const rows = await db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      name: schema.raids.name,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        eq(schema.scheduledRaids.status, "done")
      )
    );

  return rows.toSorted(
    (first, second) => second.startsAt.getTime() - first.startsAt.getTime()
  );
}

/** How many of a raid's roster played (were not benched). */
async function playersOf(raidId: string): Promise<number> {
  const roster = await db()
    .select({ benched: schema.raidRoster.benched })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raidId));

  return roster.filter((entry) => !entry.benched).length;
}

async function recentRaidCardsOf(raids: IFinishedRaid[]) {
  return Promise.all(
    raids.slice(0, RECENT_RAIDS_SHOWN).map(async (raid) => ({
      name: raid.name,
      startsAt: raid.startsAt.toISOString(),
      players: await playersOf(raid.id),
    }))
  );
}

async function hasOpenRequest(
  communityId: string,
  userId: string
): Promise<boolean> {
  const [open] = await db()
    .select({ id: schema.joinRequests.id })
    .from(schema.joinRequests)
    .where(
      and(
        eq(schema.joinRequests.communityId, communityId),
        eq(schema.joinRequests.userId, userId),
        eq(schema.joinRequests.status, "open")
      )
    );

  return open !== undefined;
}

/** Requests per week over the window, to one decimal. */
const raidsPerWeekOf = (raidCount: number) =>
  Math.round((raidCount / RECENT_WINDOW_WEEKS) * 10) / 10;

function youOf(isMember: boolean, asked: boolean): ICommunityCard["you"] {
  if (isMember) {
    return ROLE.member;
  }

  return asked ? "asked" : "none";
}

async function cardOf(
  community: CommunityRow,
  userId: string,
  now: number
): Promise<ICommunityCard> {
  const memberIds = await activeMemberIds(community.id);
  const finished = await finishedRaidsOf(community.id);
  const recent = finished.filter(
    (raid) => raid.startsAt.getTime() >= now - SIX_WEEKS_MS
  );
  const isMember = memberIds.includes(userId);
  const asked = isMember ? false : await hasOpenRequest(community.id, userId);

  return {
    slug: community.slug,
    name: community.name,
    crest: crestOf(community.crest, community.id),
    about: community.about,
    discordUrl: community.discordUrl,
    listed: isPublic(community),
    publicState: publicStateOf(community),
    gameInvite: isMember ? community.gameInvite : null,
    members: memberIds.length,
    raidsLastSixWeeks: recent.length,
    raidsPerWeek: raidsPerWeekOf(recent.length),
    since: community.createdAt.toISOString(),
    recentRaids: await recentRaidCardsOf(finished),
    you: youOf(isMember, asked),
  };
}

/** The next raid a community has planned after `now`, proposed or confirmed. */
async function nextRaidOf(communityId: string, now: number) {
  const upcoming = await db()
    .select({
      startsAt: schema.scheduledRaids.startsAt,
      status: schema.scheduledRaids.status,
      name: schema.raids.name,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(eq(schema.scheduledRaids.communityId, communityId));

  const [next] = upcoming
    .filter(
      (raid) =>
        (raid.status === "proposed" || raid.status === "confirmed") &&
        raid.startsAt.getTime() > now
    )
    .toSorted(
      (first, second) => first.startsAt.getTime() - second.startsAt.getTime()
    );

  return next
    ? {
        name: next.name,
        startsAt: next.startsAt.toISOString(),
        confirmed: next.status === "confirmed",
      }
    : null;
}

/** The communities a person is in, as cards, with their role and the next raid planned in each. */
export async function myCommunityCards(userId: string, now = nowMs()) {
  const mine = await communitiesOf(userId);

  return Promise.all(
    mine.map(async (membership) => {
      const community = await communityById(membership.id);

      return {
        ...(await cardOf(community, userId, now)),
        role: membership.role,
        nextRaid: await nextRaidOf(community.id, now),
      };
    })
  );
}

/** Most active first: more raids in the window, then more members, then by name. */
function activityOrder(first: ICommunityCard, second: ICommunityCard): number {
  const raidDifference = second.raidsLastSixWeeks - first.raidsLastSixWeeks;

  if (raidDifference !== 0) {
    return raidDifference;
  }

  const memberDifference = second.members - first.members;

  return memberDifference === 0
    ? first.name.localeCompare(second.name)
    : memberDifference;
}

/** The public communities, the most active first. */
export async function listedCommunities(
  userId: string,
  now = nowMs()
): Promise<ICommunityCard[]> {
  const rows = await db()
    .select()
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.listed, true),
        isNotNull(schema.communities.publicApprovedAt),
        isNull(schema.communities.closedAt)
      )
    );
  const cards = await Promise.all(
    rows
      .slice(0, LISTED_COMMUNITIES_LIMIT)
      .map((community) => cardOf(community, userId, now))
  );

  return cards.toSorted(activityOrder);
}

/** One community's page. An unlisted community is shown only to its members. */
export async function communityPage(
  slug: string,
  userId: string,
  now = nowMs()
): Promise<ICommunityCard> {
  const [community] = await db()
    .select()
    .from(schema.communities)
    .where(
      and(
        eq(schema.communities.slug, slug.toLowerCase()),
        isNull(schema.communities.closedAt)
      )
    );

  if (!community) {
    throw ApiErrors.notFound("no such community");
  }

  const card = await cardOf(community, userId, now);

  if (!isPublic(community) && card.you !== ROLE.member) {
    throw ApiErrors.notFound("no such community");
  }

  return card;
}
