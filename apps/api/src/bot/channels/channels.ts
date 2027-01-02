import { and, eq, gt, inArray, isNotNull, isNull, lte, or } from "drizzle-orm";
import {
  MAX_RAID_POSTS,
  MAX_ROLE_CHANGES,
  MAX_ROLE_NAME,
  WELCOME_WITHIN_MS,
} from "./channels.constants";
import { type IChannelSync } from "./channels.types";
import { type IGuildChannels } from "../../clients/discord/discord-channels.types";
import { errorCodeOf } from "../../clients/discord/discord-transport";
import { db } from "../../clients/postgres/connection";
import { raidTitle } from "../../clients/postgres/raid-title";
import * as schema from "../../clients/postgres/schema";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { getErrorMessage } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { siteLinks } from "../core/links";
import { plainTime } from "../core/time";

/*
 * Every community has one private channel in the product's own Discord server, seen only by its members. This
 * brings Discord in line with the database: a channel and a role for each open community that has none, the role
 * for each member who lacks it, the role taken from whoever left, was removed, or whose community closed, and
 * one post for each coming raid the channel has not been told about.
 * A closed community's channel is kept, seen by nobody. It runs again and again, so whatever one run could not
 * do (Discord refused, the player is not in the server yet, too many at once) the next run does.
 */

const FAILED = "The community channels could not be brought in line";

function failureFields(error: unknown, communityId: string | null = null) {
  return {
    communityId,
    discordErrorCode: errorCodeOf(error),
    error: getErrorMessage(error),
  };
}

interface IChannelless {
  id: string;
  slug: string;
  name: string;
  roleId: string | null;
}

/** The community's role, made and kept at once: a channel that then fails is tried again with the same role. */
async function roleOf(
  discord: IGuildChannels,
  community: IChannelless
): Promise<string> {
  if (community.roleId !== null) {
    return community.roleId;
  }

  const roleId = await discord.createRole(
    community.name.slice(0, MAX_ROLE_NAME)
  );

  await db()
    .update(schema.communities)
    .set({ discordRoleId: roleId })
    .where(eq(schema.communities.id, community.id));

  return roleId;
}

async function makeChannel(
  discord: IGuildChannels,
  community: IChannelless
): Promise<void> {
  const roleId = await roleOf(discord, community);
  const channelId = await discord.createChannel(community.slug, roleId);

  await db()
    .update(schema.communities)
    .set({ discordChannelId: channelId })
    .where(eq(schema.communities.id, community.id));
}

async function makeMissingChannels(discord: IGuildChannels): Promise<number> {
  const rows = await db()
    .select({
      id: schema.communities.id,
      slug: schema.communities.slug,
      name: schema.communities.name,
      roleId: schema.communities.discordRoleId,
    })
    .from(schema.communities)
    .where(
      and(
        isNull(schema.communities.closedAt),
        isNull(schema.communities.discordChannelId)
      )
    );
  let made = 0;

  for (const community of rows) {
    try {
      await makeChannel(discord, community);
      made += 1;
    } catch (error) {
      logger.warn(FAILED, {
        event: "channels.create_failed",
        ...failureFields(error, community.id),
      });
    }
  }

  return made;
}

/** Members of an open community with a channel, who are in the server and do not have the role yet. */
function membersToLetIn() {
  return db()
    .select({
      communityId: schema.memberships.communityId,
      userId: schema.memberships.userId,
      joinedAt: schema.memberships.joinedAt,
      discordId: schema.users.discordId,
      roleId: schema.communities.discordRoleId,
      channelId: schema.communities.discordChannelId,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.memberships.communityId)
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        isNull(schema.memberships.removedAt),
        isNull(schema.memberships.channelGrantedAt),
        isNull(schema.communities.closedAt),
        isNotNull(schema.communities.discordChannelId),
        isNotNull(schema.communities.discordRoleId),
        isNotNull(schema.users.homeServerJoinedAt)
      )
    )
    .limit(MAX_ROLE_CHANGES);
}

/** Whoever holds the role and should not: they left or were removed, or the community closed. */
function membersToTakeOut() {
  return db()
    .select({
      communityId: schema.memberships.communityId,
      userId: schema.memberships.userId,
      discordId: schema.users.discordId,
      roleId: schema.communities.discordRoleId,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.memberships.communityId)
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        isNotNull(schema.memberships.channelGrantedAt),
        isNotNull(schema.communities.discordRoleId),
        or(
          isNotNull(schema.memberships.removedAt),
          isNotNull(schema.communities.closedAt)
        )
      )
    )
    .limit(MAX_ROLE_CHANGES);
}

function markGranted(communityId: string, userId: string, at: Date | null) {
  return db()
    .update(schema.memberships)
    .set({ channelGrantedAt: at })
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );
}

/** A welcome is a nicety: when Discord refuses it, the member is in the channel all the same. */
async function welcome(
  discord: IGuildChannels,
  channelId: string,
  discordId: string
): Promise<void> {
  try {
    await discord.say(channelId, `Welcome, <@${discordId}>.`, discordId);
  } catch (error) {
    logger.warn(FAILED, {
      event: "channels.welcome_failed",
      ...failureFields(error),
    });
  }
}

async function letIn(discord: IGuildChannels, now: number): Promise<number> {
  let granted = 0;

  for (const row of await membersToLetIn()) {
    if (row.roleId === null || row.channelId === null) {
      continue;
    }

    // false: Discord does not know them in the server; the next sign-in adds them, and a later run lets them in
    if (!(await discord.addRole(row.discordId, row.roleId))) {
      continue;
    }

    await markGranted(row.communityId, row.userId, new Date(now));
    granted += 1;

    if (now - row.joinedAt.getTime() <= WELCOME_WITHIN_MS) {
      await welcome(discord, row.channelId, row.discordId);
    }
  }

  return granted;
}

async function takeOut(discord: IGuildChannels): Promise<number> {
  let revoked = 0;

  for (const row of await membersToTakeOut()) {
    if (row.roleId === null) {
      continue;
    }

    await discord.removeRole(row.discordId, row.roleId);
    await markGranted(row.communityId, row.userId, null);
    revoked += 1;
  }

  return revoked;
}

async function takeOutSafely(discord: IGuildChannels): Promise<number> {
  try {
    return await takeOut(discord);
  } catch (error) {
    logger.warn(FAILED, {
      event: "channels.revoke_failed",
      ...failureFields(error),
    });

    return 0;
  }
}

async function letInSafely(
  discord: IGuildChannels,
  now: number
): Promise<number> {
  try {
    return await letIn(discord, now);
  } catch (error) {
    logger.warn(FAILED, {
      event: "channels.grant_failed",
      ...failureFields(error),
    });

    return 0;
  }
}

/**
 * Coming raids of an open community with a channel, that the channel has not been told about. A later night of a
 * raid waits until the players of the night before have had their time to answer.
 */
function raidsToPost(now: number) {
  return db()
    .select({
      id: schema.scheduledRaids.id,
      startsAt: schema.scheduledRaids.startsAt,
      name: raidTitle,
      channelId: schema.communities.discordChannelId,
      // the raid is written on its leader's server clock
      timeZone: schema.users.timeZone,
    })
    .from(schema.scheduledRaids)
    .innerJoin(
      schema.communities,
      eq(schema.communities.id, schema.scheduledRaids.communityId)
    )
    .innerJoin(
      schema.raids,
      eq(schema.raids.key, schema.scheduledRaids.raidKey)
    )
    .innerJoin(
      schema.users,
      eq(schema.users.id, schema.scheduledRaids.leaderUserId)
    )
    .where(
      and(
        isNull(schema.scheduledRaids.channelPostedAt),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]),
        gt(schema.scheduledRaids.startsAt, new Date(now)),
        or(
          isNull(schema.scheduledRaids.firstAskUntil),
          lte(schema.scheduledRaids.firstAskUntil, new Date(now))
        ),
        isNull(schema.communities.closedAt),
        isNotNull(schema.communities.discordChannelId)
      )
    )
    .limit(MAX_RAID_POSTS);
}

/** One post for each new raid: its name, when it is, and its page. It pings nobody. */
async function postRaids(
  discord: IGuildChannels,
  now: number,
  site: string
): Promise<number> {
  let posted = 0;

  for (const raid of await raidsToPost(now)) {
    if (raid.channelId === null) {
      continue;
    }

    const when = plainTime(raid.startsAt.getTime(), raid.timeZone);

    await discord.say(
      raid.channelId,
      `**${raid.name}** · ${when}\n${siteLinks.raid(site, raid.id)}`
    );
    await db()
      .update(schema.scheduledRaids)
      .set({ channelPostedAt: new Date(now) })
      .where(eq(schema.scheduledRaids.id, raid.id));
    posted += 1;
  }

  return posted;
}

async function postRaidsSafely(
  discord: IGuildChannels,
  now: number,
  site: string
): Promise<number> {
  try {
    return await postRaids(discord, now, site);
  } catch (error) {
    logger.warn(FAILED, {
      event: "channels.post_failed",
      ...failureFields(error),
    });

    return 0;
  }
}

export async function syncCommunityChannels(
  discord: IGuildChannels,
  now: number = nowMs(),
  site: string = env.PUBLIC_URL
): Promise<IChannelSync> {
  const made = await makeMissingChannels(discord);
  // out before in: someone removed and let back in between two runs ends with the role
  const revoked = await takeOutSafely(discord);
  const granted = await letInSafely(discord, now);
  const posted = await postRaidsSafely(discord, now, site);

  if (made + granted + revoked + posted > 0) {
    logger.info("Community channels brought in line", {
      event: "channels.synced",
      made,
      granted,
      revoked,
      posted,
    });
  }

  return { made, granted, revoked, posted };
}
