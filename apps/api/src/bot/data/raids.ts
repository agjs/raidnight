import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { holdsOf } from "../../api/holds";
import {
  type ICharacterRow,
  type RaidRow,
  earlierNights,
  raidById,
  raidDetail,
  signupsFor,
} from "../../api/raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
import { isHttpError } from "../../lib/errors";
import { holdLine } from "../../lib/holds/holds";
import { earliestCurrentStart, isCurrent } from "../../lib/raid-span/raid-span";
import { standingOf } from "../../lib/standing/standing";
import { type Standing } from "../../lib/standing/standing.types";
import { type IRaidLine } from "../messages/commands.types";
import { inCommunity } from "./players";
import { type IPlayer, type IRaidInfo } from "./data.types";

// A raid stays in the upcoming list for three hours after it starts.

export async function raidInfo(raidId: string): Promise<IRaidInfo | null> {
  try {
    const raid = await raidById(raidId);
    const { def: definition, bosses, allBosses } = await raidDetail(raid);
    const earlier = await earlierNights(raid);
    const before = earlier.at(0);
    const [community] = await db()
      .select({ name: schema.communities.name })
      .from(schema.communities)
      .where(eq(schema.communities.id, raid.communityId));

    return {
      raid,
      name: definition.name,
      size: definition.size,
      bosses,
      community: community?.name ?? "",
      progress:
        before === undefined
          ? undefined
          : {
              night: earlier.length + 1,
              down: raid.bossesDown.length,
              bosses: allBosses.length,
              before: before.startsAt.getTime(),
            },
    };
  } catch (error) {
    if (isHttpError(error) && error.status === 404) {
      return null;
    }

    throw error;
  }
}

// Standing of one character for one raid: the answer, and whether they are counted as signed up.
export async function standingFor(
  raid: RaidRow,
  character: ICharacterRow
): Promise<{
  standing: Standing;
  counted: boolean;
  tentative: boolean;
  setAside: boolean;
}> {
  const signup = requireFirst(
    await signupsFor(raid, [character]),
    "the signup of a character"
  );

  return {
    standing: standingOf(signup.answer ?? null, signup.free),
    counted: signup.counted,
    tentative: signup.tentative,
    setAside: signup.setAside,
  };
}

// Whether a raid already has an attendance record for a character, whoever made it.
export async function isAttendanceKnown(
  raidId: string,
  characterId: string
): Promise<boolean> {
  const [record] = await db()
    .select({ result: schema.attendanceRecords.result })
    .from(schema.attendanceRecords)
    .where(
      and(
        eq(schema.attendanceRecords.raidId, raidId),
        eq(schema.attendanceRecords.characterId, characterId)
      )
    );

  return record !== undefined;
}

// Upcoming raids (proposed or confirmed) in the player's communities, soonest first.
export async function upcomingRaids(
  player: IPlayer,
  nowMs: number,
  limit = 5
): Promise<RaidRow[]> {
  const communityIds = player.memberships.map(
    (membership) => membership.communityId
  );

  if (communityIds.length === 0) {
    return [];
  }

  const rows = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        inArray(schema.scheduledRaids.communityId, communityIds),
        gte(schema.scheduledRaids.startsAt, earliestCurrentStart(nowMs)),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"])
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt));

  // a raid in progress stays listed until it is ended
  return rows.filter((raid) => isCurrent(raid, nowMs)).slice(0, limit);
}

// "Held: <item> for <name>" lines for a raid; empty when nothing is held.
export async function heldLinesFor(raidId: string): Promise<string[]> {
  const holds = await holdsOf(raidId);

  return holds.map((hold) => holdLine(hold.itemName, hold.heldFor));
}

export async function raidLinesFor(
  player: IPlayer,
  nowMs: number
): Promise<IRaidLine[]> {
  const raids = await upcomingRaids(player, nowMs);
  const lines = await Promise.all(
    raids.map((raid) => raidLineFor(raid, player))
  );

  return lines.filter((line): line is IRaidLine => line !== null);
}

// A raid's line for a player who has a character in its community; null for everyone else.
async function raidLineFor(
  raid: RaidRow,
  player: IPlayer
): Promise<IRaidLine | null> {
  const character = inCommunity(player, raid.communityId).character;

  if (character === null) {
    return null;
  }

  const info = await raidInfo(raid.id);
  const { standing, counted } = await standingFor(raid, character);

  return {
    raidId: raid.id,
    name: info?.name ?? raid.raidKey,
    startsAt: raid.startsAt.getTime(),
    standing,
    counted,
    held: await heldLinesFor(raid.id),
  };
}
