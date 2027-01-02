import {
  and,
  asc,
  count,
  countDistinct,
  eq,
  gt,
  inArray,
  isNull,
} from "drizzle-orm";
import {
  RECENT_RAIDS_SHOWN,
  UPCOMING_RAIDS_SHOWN,
} from "./communities.constants";
import {
  cardOf,
  finishedRaidsOf,
  playersOf,
} from "./communities-cards.service";
import {
  type CommunityRow,
  type ICommunityPage,
  type IContact,
  type IFinishedRaid,
  type IOpenGroup,
} from "./communities.types";
import { aboutDocOf, isPublic } from "./communities.utils";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { groupOf } from "../../lib/roles/roles";
import { neededPlaces } from "../../lib/shortage/shortage";
import { nowMs } from "../../lib/time/now";

/** The places one raid still has open, role by role, from the line-up as it stands. */
async function neededIn(raid: {
  id: string;
  raidKey: string;
}): Promise<IOpenGroup[]> {
  const bosses = await db()
    .select({
      id: schema.bosses.id,
      tank: schema.bosses.needTanks,
      healer: schema.bosses.needHealers,
      damage: schema.bosses.needDamage,
    })
    .from(schema.bosses)
    .where(eq(schema.bosses.raidKey, raid.raidKey));
  const seats = await db()
    .select({
      bossId: schema.planEntries.bossId,
      role: schema.planEntries.role,
    })
    .from(schema.planEntries)
    .where(eq(schema.planEntries.raidId, raid.id));

  return neededPlaces(bosses, seats);
}

/*
 * The raids to come that have a set time, soonest first. A raid that is still being agreed on is left out, and no
 * raid's id is ever part of the answer: whoever holds one can join the community.
 */
export async function upcomingRaidsOf(communityId: string, now: number) {
  const raids = await db()
    .select({
      id: schema.scheduledRaids.id,
      raidKey: schema.scheduledRaids.raidKey,
      startsAt: schema.scheduledRaids.startsAt,
      name: raidTitle,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        eq(schema.scheduledRaids.status, "confirmed"),
        gt(schema.scheduledRaids.startsAt, new Date(now))
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt))
    .limit(UPCOMING_RAIDS_SHOWN);

  return Promise.all(
    raids.map(async (raid) => ({
      name: raid.name,
      startsAt: raid.startsAt.toISOString(),
      needed: await neededIn(raid),
    }))
  );
}

/** How many members play each class in each role, by the character they play here. Numbers only, no names. */
async function rosterOf(
  communityId: string
): Promise<ICommunityPage["roster"]> {
  const rows = await db()
    .select({
      cls: schema.characters.class,
      role: schema.characters.mainRole,
      players: count(),
    })
    .from(schema.memberships)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.memberships.characterId)
    )
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt)
      )
    )
    .groupBy(schema.characters.class, schema.characters.mainRole);
  const totals = new Map<string, ICommunityPage["roster"][number]>();

  for (const row of rows) {
    const group = groupOf(row.role);
    const key = `${group} ${row.cls}`;
    const before = totals.get(key);
    const players =
      before === undefined ? row.players : before.players + row.players;

    totals.set(key, { cls: row.cls, group, players });
  }

  return [...totals.values()]
    .toSorted((first, second) => first.cls.localeCompare(second.cls))
    .toSorted((first, second) => second.players - first.players);
}

/** The raids played last, with the bosses killed in each. */
async function recentRaidsOf(
  raids: IFinishedRaid[]
): Promise<ICommunityPage["recentRaids"]> {
  return Promise.all(
    raids.slice(0, RECENT_RAIDS_SHOWN).map(async (raid) => {
      const [bosses] = await db()
        .select({ total: count() })
        .from(schema.bosses)
        .innerJoin(
          schema.scheduledRaids,
          eq(schema.scheduledRaids.raidKey, schema.bosses.raidKey)
        )
        .where(eq(schema.scheduledRaids.id, raid.id));
      const [pulled] = await db()
        .select({ total: countDistinct(schema.bossResults.bossId) })
        .from(schema.bossResults)
        .where(eq(schema.bossResults.raidId, raid.id));
      const [killed] = await db()
        .select({ total: countDistinct(schema.bossResults.bossId) })
        .from(schema.bossResults)
        .where(
          and(
            eq(schema.bossResults.raidId, raid.id),
            gt(schema.bossResults.kills, 0)
          )
        );

      return {
        name: raid.name,
        startsAt: raid.startsAt.toISOString(),
        players: await playersOf(raid.id),
        bosses: bosses?.total ?? 0,
        bossesKilled: (pulled?.total ?? 0) === 0 ? null : (killed?.total ?? 0),
      };
    })
  );
}

/** The character a leader plays in a community, as the page would show it. Null for anyone who does not lead there. */
export async function leaderCharacterOf(
  communityId: string,
  userId: string
): Promise<IContact | null> {
  const [character] = await db()
    .select({
      firstName: schema.characters.firstName,
      surname: schema.characters.surname,
      cls: schema.characters.class,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.memberships.characterId)
    )
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId),
        inArray(schema.memberships.role, [ROLE.leader, ROLE.admin]),
        isNull(schema.memberships.removedAt)
      )
    );

  return character
    ? {
        name: `${character.firstName} ${character.surname}`.trim(),
        cls: character.cls,
      }
    : null;
}

/** Who to whisper in the game: nobody once that person left, or no longer leads. */
export async function contactOf(
  community: CommunityRow
): Promise<IContact | null> {
  return community.contactUserId === null
    ? null
    : leaderCharacterOf(community.id, community.contactUserId);
}

/** One community's page, for anyone. A community that is not public is shown only to its members. */
export async function communityPage(
  slug: string,
  userId: string | null,
  now = nowMs()
): Promise<ICommunityPage> {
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

  return {
    ...card,
    aboutDoc: aboutDocOf(community),
    recruiting: community.recruiting,
    contact: await contactOf(community),
    upcomingRaids: await upcomingRaidsOf(community.id, now),
    roster: await rosterOf(community.id),
    recentRaids: await recentRaidsOf(await finishedRaidsOf(community.id)),
  };
}
