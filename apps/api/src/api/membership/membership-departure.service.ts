import { and, asc, eq, gt, inArray, isNull } from "drizzle-orm";
import { communityById, membershipOf } from "../communities";
import {
  type ICommunity,
  type IMembership,
} from "./membership-departure.types";
import { startReplacement } from "../loot";
import { departureNotice } from "./membership-removal.utils";
import { type Departure } from "./membership-removal.types";
import { characterRows, type ICharacterRow, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireValue } from "../../lib/collections/require";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { ApiErrors } from "../../lib/errors";
import { queueMessages } from "../../queues/notify";

/*
 * Removing a member from the community, or a member leaving it. Their sessions end, they leave every upcoming raid
 * (through the drop-out service, so replacements and notices run), and they cannot sign in again without a new
 * invite. A removed member gets one last notice saying who removed them. Each of their characters gets a decision
 * saying what happened. Past attendance rows stay.
 */
export async function depart(
  communityId: string,
  userId: string,
  how: Departure,
  now: number
): Promise<{ ok: true; droppedFrom: number }> {
  const target = await membershipOf(communityId, userId);

  if (!target || target.removedAt) {
    throw ApiErrors.notFound("no such member");
  }

  const community = await communityById(communityId);

  await assertCanDepart(community, target, userId, how);

  // read the character before the flag is set: startReplacement takes the dropped player as a row
  const characters = await characterRows(communityId);
  const mine = characters.filter((character) => character.userId === userId);
  const upcoming = await upcomingRaids(communityId, now);

  await markDeparted(communityId, userId, now);
  await announceDeparture(userId, how, community.name, mine);

  const outcomes: boolean[] = [];

  for (const raid of upcoming) {
    outcomes.push(await leaveRaid(raid, mine, userId, now));
  }

  return { ok: true, droppedFrom: outcomes.filter(Boolean).length };
}

// The owner stays in the community (it is closed, not abandoned), and the last admin stays too.
async function assertCanDepart(
  community: ICommunity,
  target: IMembership,
  userId: string,
  how: Departure
): Promise<void> {
  const left = how.how === "left";

  if (userId === community.createdByUserId) {
    throw ApiErrors.conflict(
      left
        ? "you started this community: close it instead of leaving"
        : "the owner cannot be removed"
    );
  }

  if (target.role !== ROLE.admin) {
    return;
  }

  const members = await db()
    .select({ role: schema.memberships.role })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, community.id),
        isNull(schema.memberships.removedAt)
      )
    );

  if (members.filter((member) => member.role === ROLE.admin).length <= 1) {
    throw ApiErrors.conflict(
      left ? "the last admin cannot leave" : "the last admin cannot be removed"
    );
  }
}

async function upcomingRaids(
  communityId: string,
  now: number
): Promise<RaidRow[]> {
  return db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.communityId, communityId),
        inArray(schema.scheduledRaids.status, ["proposed", "confirmed"]),
        gt(schema.scheduledRaids.startsAt, new Date(now))
      )
    )
    .orderBy(asc(schema.scheduledRaids.startsAt));
}

async function markDeparted(
  communityId: string,
  userId: string,
  now: number
): Promise<void> {
  await db()
    .update(schema.memberships)
    .set({ removedAt: new Date(now), role: ROLE.member, corePin: null })
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );
}

async function announceDeparture(
  userId: string,
  how: Departure,
  communityName: string,
  mine: ICharacterRow[]
): Promise<void> {
  const notice = departureNotice(how, communityName);

  if (mine.length > 0) {
    await db()
      .insert(schema.decisions)
      .values(
        mine.map((character) => ({
          raidId: null,
          kind: how.how === "left" ? "member-left" : "member-removed",
          subjectCharacterId: character.id,
          record: { title: notice.title, rules: notice.rules },
        }))
      );
  }

  if (how.how === "removed") {
    await queueMessages([
      {
        userId,
        kind: "member-removed",
        text: `You were removed from ${communityName} by ${how.byName}. You need its invite link to come back.`,
      },
    ]);
  }
}

// Drops the player's characters from one raid and clears their rows there. True when a replacement was started.
async function leaveRaid(
  raid: RaidRow,
  mine: ICharacterRow[],
  userId: string,
  now: number
): Promise<boolean> {
  const dropped = await dropRostered(raid, mine, now);

  await clearRaidRows(
    raid.id,
    userId,
    mine.map((character) => character.id),
    now
  );

  return dropped;
}

async function dropRostered(
  raid: RaidRow,
  mine: ICharacterRow[],
  now: number
): Promise<boolean> {
  const charIds = mine.map((character) => character.id);
  const rostered =
    charIds.length === 0
      ? []
      : await db()
          .select()
          .from(schema.raidRoster)
          .where(
            and(
              eq(schema.raidRoster.raidId, raid.id),
              inArray(schema.raidRoster.characterId, charIds)
            )
          );
  const started: boolean[] = [];

  for (const row of rostered) {
    if (row.benched) {
      continue;
    }

    const character = requireValue(
      mine.find((candidate) => candidate.id === row.characterId),
      "the character of a roster row"
    );

    started.push((await startReplacement(raid, character, now)) !== null);
  }

  return started.some(Boolean);
}

async function clearRaidRows(
  raidId: string,
  userId: string,
  charIds: string[],
  now: number
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, raidId),
          eq(schema.raidAnswers.userId, userId)
        )
      );

    if (charIds.length === 0) {
      return;
    }

    await tx
      .delete(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          inArray(schema.raidRoster.characterId, charIds)
        )
      );
    await tx
      .delete(schema.planEntries)
      .where(
        and(
          eq(schema.planEntries.raidId, raidId),
          inArray(schema.planEntries.characterId, charIds)
        )
      );
    await tx
      .delete(schema.lineupPins)
      .where(
        and(
          eq(schema.lineupPins.raidId, raidId),
          inArray(schema.lineupPins.characterId, charIds)
        )
      );
    await tx
      .delete(schema.softReserves)
      .where(
        and(
          eq(schema.softReserves.raidId, raidId),
          inArray(schema.softReserves.characterId, charIds)
        )
      );
    await tx
      .delete(schema.itemHolds)
      .where(
        and(
          eq(schema.itemHolds.raidId, raidId),
          inArray(schema.itemHolds.characterId, charIds)
        )
      );
    await tx
      .update(schema.spotOffers)
      .set({ status: "expired", decidedAt: new Date(now) })
      .where(
        and(
          eq(schema.spotOffers.raidId, raidId),
          eq(schema.spotOffers.status, "open"),
          inArray(schema.spotOffers.characterId, charIds)
        )
      );
  });
}
