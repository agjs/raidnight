import { and, asc, eq, isNull } from "drizzle-orm";
import { followTeam, tellTeam, transferYes } from "./teams-seats.service";
import { type ISplitInput, type ISplitMade } from "./teams.types";
import { pairOf } from "./teams.service";
import { splitPlayers } from "./teams.utils";
import { TEAM_KIND } from "./teams.constants";
import {
  bookRaidJobs,
  callForPlayers,
  missingIn,
  refreshRoster,
  runRoster,
  SETTLE_HOURS,
} from "../lead";
import {
  canSplit,
  characterRows,
  keptNow,
  raidById,
  raidDetail,
  raidNeeds,
  refreshCard,
  signupsFor,
  teamsOf,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import { groupOf } from "../../lib/roles/roles";
import { HOUR_MS } from "../../lib/time/time.constants";
import { nowMs } from "../../lib/time/now";
import { type Member } from "../../middleware/viewer.types";
import { enqueue } from "../../queues/runner";

/*
 * A raid with more sign-ups than places becomes two teams. Team B is a raid of its own that names the raid it was
 * split from, so its line-up, reserves, addon plan, reminders and record work as any raid's do. The leader decides
 * who goes where, and can make one team of them again until Team B starts.
 */

// Everyone who said yes, the first to say so first.
async function signedUpFor(raid: RaidRow): Promise<ICharacterRow[]> {
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const order = await db()
    .select({ userId: schema.raidAnswers.userId })
    .from(schema.raidAnswers)
    .where(eq(schema.raidAnswers.raidId, raid.id))
    .orderBy(
      asc(schema.raidAnswers.answeredAt),
      asc(schema.raidAnswers.userId)
    );
  const place = new Map(order.map((row, index) => [row.userId, index]));

  return signups
    .filter((signup) => signup.counted)
    .map((signup) => signup.character)
    .toSorted(
      (first, second) =>
        (place.get(first.userId) ?? 0) - (place.get(second.userId) ?? 0)
    );
}

function startOf(raid: RaidRow, input: ISplitInput, now: number): Date {
  const startsAt =
    typeof input.startsAt === "number"
      ? new Date(input.startsAt)
      : raid.startsAt;

  // a number that is no moment in time is not after now either, so it is asked for by name
  if (Number.isNaN(startsAt.getTime()) || startsAt.getTime() <= now) {
    throw ApiErrors.badRequest("the start must be in the future");
  }

  return startsAt;
}

// Who leads Team B: the player the leader named, or whoever leads Team A until someone is named.
function leaderOf(
  raid: RaidRow,
  input: ISplitInput,
  players: readonly ICharacterRow[]
): string {
  const named = input.leaderCharacterId ?? null;

  if (named === null) {
    return raid.leaderUserId;
  }

  const player = players.find((other) => other.id === named);

  if (player === undefined) {
    throw ApiErrors.badRequest("whoever leads Team B must be signed up");
  }

  return player.userId;
}

async function teamAOf(
  raid: RaidRow,
  input: ISplitInput,
  players: readonly ICharacterRow[],
  leaderUserId: string
): Promise<Set<string>> {
  if (input.mode === "hand") {
    return new Set();
  }

  const { def, bosses } = await raidDetail(raid);
  const idOf = (userId: string) =>
    players.find((player) => player.userId === userId)?.id ?? null;

  return splitPlayers(
    players.map((player) => ({
      id: player.id,
      group: groupOf(player.mainRole),
    })),
    {
      mode: input.mode,
      size: def.size,
      needs: raidNeeds(bosses),
      leads: {
        A: idOf(raid.leaderUserId),
        B: leaderUserId === raid.leaderUserId ? null : idOf(leaderUserId),
      },
    }
  );
}

/*
 * Stores Team B and moves its players over in one step, so a split is whole or not there. By hand everyone waits
 * beside the teams. Null when another leader split this raid a moment earlier.
 */
async function storeSplit(
  raid: RaidRow,
  team: {
    startsAt: Date;
    leaderUserId: string;
    settled: boolean;
    players: readonly ICharacterRow[];
    hand: boolean;
    tellChannel: boolean;
  },
  now: number
): Promise<RaidRow | null> {
  const kept = await Promise.all(
    team.players.map(async (character) => ({
      character,
      kept: await keptNow(raid.id, character.id),
    }))
  );

  return db().transaction(async (tx) => {
    const [made] = await tx
      .insert(schema.scheduledRaids)
      .values({
        communityId: raid.communityId,
        raidKey: raid.raidKey,
        startsAt: team.startsAt,
        lengthHours: raid.lengthHours,
        lengthKnown: raid.lengthKnown,
        status: "confirmed",
        leaderUserId: team.leaderUserId,
        options: 1,
        presetSlug: raid.presetSlug,
        reserveLimit: raid.reserveLimit,
        reservePerItem: raid.reservePerItem,
        priorities: raid.priorities,
        confirmedAt: new Date(now),
        settledAt: team.settled ? new Date(now) : null,
        // the community's channel hears of Team B only when its leader asks for players
        channelPostedAt: team.tellChannel ? null : new Date(now),
        splitFromId: raid.id,
      })
      .onConflictDoNothing()
      .returning();

    if (made === undefined) {
      return null;
    }

    if (team.hand) {
      await tx
        .update(schema.raidAnswers)
        .set({ setAside: true })
        .where(
          and(
            eq(schema.raidAnswers.raidId, raid.id),
            eq(schema.raidAnswers.answer, "in")
          )
        );

      return made;
    }

    for (const entry of kept) {
      await transferYes(
        tx,
        {
          from: raid,
          to: made,
          character: entry.character,
          aside: false,
          now,
        },
        entry.kept
      );
    }

    return made;
  });
}

// A settled line-up planned anew for the players it has now. It stays settled, and nobody is told twice.
async function planAgain(raid: RaidRow): Promise<void> {
  await runRoster(raid, { announce: false });
}

/*
 * A team made less than a day before the start has nothing to wait for: its line-up is settled from the beginning.
 * Any other settles by itself, as every raid does.
 */
async function planTeamB(made: RaidRow, actor: Member): Promise<void> {
  await bookRaidJobs(made, made.startsAt.getTime());

  if (made.settledAt === null) {
    await followTeam(made, actor, new Map());
    await enqueue(
      "settle",
      { raidId: made.id },
      new Date(made.startsAt.getTime() - SETTLE_HOURS * HOUR_MS)
    );

    return;
  }

  await planAgain(made);
  await followTeam(made, actor, new Map());
}

/** Splits a raid in two teams, the way its leader chose. */
export async function splitRaid(
  actor: Member,
  raidId: string,
  input: ISplitInput,
  now: number = nowMs()
): Promise<{ raidId: string }> {
  const raid = await raidById(raidId, actor);

  if ((await teamsOf(raid)) !== null) {
    throw ApiErrors.conflict("this raid has two teams already");
  }

  if (!canSplit(raid, now)) {
    throw ApiErrors.conflict("this raid cannot be split");
  }

  const startsAt = startOf(raid, input, now);
  const players = await signedUpFor(raid);
  const leaderUserId = leaderOf(raid, input, players);
  const inA = await teamAOf(raid, input, players, leaderUserId);
  const hand = input.mode === "hand";
  const inB = hand ? [] : players.filter((player) => !inA.has(player.id));
  const ask = input.ask === true && !hand;
  const made = await storeSplit(
    raid,
    {
      startsAt,
      leaderUserId,
      settled: startsAt.getTime() - SETTLE_HOURS * HOUR_MS <= now,
      players: inB,
      hand,
      tellChannel: ask,
    },
    now
  );

  if (made === null) {
    throw ApiErrors.conflict("this raid has two teams already");
  }

  try {
    await arrangeSplit(
      actor,
      { raid, made, players, inA, inB, hand, ask },
      now
    );
  } catch (error) {
    // Team B without its jobs would never be reminded, locked or ended: the raid is one team again, as before
    await foldBack(raid, made, { now, keepPins: true });

    throw error;
  }

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_SPLIT,
    resource: `raid:${raid.id}`,
    metadata: { secondRaidId: made.id, mode: input.mode, moved: inB.length },
  });

  return { raidId: made.id };
}

// What follows a stored split: both line-ups, Team B's jobs, and the word to the players.
async function arrangeSplit(
  actor: Member,
  { raid, made, players, inA, inB, hand, ask }: ISplitMade,
  now: number
): Promise<void> {
  await followTeam(raid, actor, new Map());
  await planTeamB(made, actor);

  if (!hand) {
    await tellTeam(
      raid,
      made,
      actor,
      players
        .filter((player) => inA.has(player.id))
        .map((player) => player.userId)
    );
    await tellTeam(
      made,
      raid,
      actor,
      inB.map((player) => player.userId)
    );

    for (const player of inB) {
      await refreshCard(raid.id, player.userId);
    }
  }

  if (!ask) {
    return;
  }

  const missing = await missingIn(made, now);

  if (missing.length > 0) {
    await callForPlayers(actor, made.id);
  }
}

/*
 * Team B's players go back to Team A and Team B is cancelled, in one step. Everyone left out comes back in. Pins made
 * for two teams do not fit one, so they go too, unless the split never took hold. Nobody hears what was still to be
 * said about either team: which team a player is in means nothing once they are one.
 */
async function foldBack(
  first: RaidRow,
  second: RaidRow,
  { now, keepPins }: { now: number; keepPins: boolean }
): Promise<ICharacterRow[]> {
  const players = await signedUpFor(second);
  const kept = await Promise.all(
    players.map(async (character) => ({
      character,
      kept: await keptNow(second.id, character.id),
    }))
  );

  await db().transaction(async (tx) => {
    for (const entry of kept) {
      await transferYes(
        tx,
        {
          from: second,
          to: first,
          character: entry.character,
          aside: false,
          now,
        },
        entry.kept
      );
    }

    await tx
      .update(schema.scheduledRaids)
      .set({ status: "cancelled", statusBeforeCancel: second.status })
      .where(eq(schema.scheduledRaids.id, second.id));
    await tx
      .delete(schema.outbox)
      .where(
        and(eq(schema.outbox.raidId, second.id), isNull(schema.outbox.sentAt))
      );
    await tx
      .delete(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, first.id),
          eq(schema.outbox.kind, TEAM_KIND),
          isNull(schema.outbox.sentAt)
        )
      );
    await tx
      .update(schema.raidAnswers)
      .set({ setAside: false })
      .where(eq(schema.raidAnswers.raidId, first.id));

    if (!keepPins) {
      await tx
        .delete(schema.lineupPins)
        .where(eq(schema.lineupPins.raidId, first.id));
    }
  });

  return players;
}

// Everyone who holds a Discord card of a raid: its question changes where it is when the raid goes off.
async function cardHolders(raidId: string): Promise<string[]> {
  const rows = await db()
    .select({ userId: schema.raidCards.userId })
    .from(schema.raidCards)
    .where(eq(schema.raidCards.raidId, raidId));

  return rows.map((row) => row.userId);
}

/** Makes one team of two again: Team B's players go back to Team A, and Team B is cancelled without a notice. */
export async function joinTeams(
  actor: Member,
  raidId: string,
  now: number = nowMs()
): Promise<{ raidId: string }> {
  const { A: first, B: second } = await pairOf(await raidById(raidId, actor));

  if (
    first.status !== "confirmed" ||
    second.status !== "confirmed" ||
    Math.min(first.startsAt.getTime(), second.startsAt.getTime()) <= now
  ) {
    throw ApiErrors.conflict("a team has started, so they stay two");
  }

  const players = await foldBack(first, second, { now, keepPins: false });
  const whole = await raidById(first.id);

  if (whole.settledAt === null) {
    await refreshRoster(whole);
  } else {
    await planAgain(whole);
  }

  await tellTeam(
    first,
    second,
    actor,
    players.map((player) => player.userId)
  );

  // those only asked to fill Team B hold its card too: it stops asking
  const holders = new Set([
    ...players.map((player) => player.userId),
    ...(await cardHolders(second.id)),
  ]);

  for (const userId of holders) {
    await refreshCard(second.id, userId);
  }

  void auditLogService.record({
    userId: actor.id,
    communityId: first.communityId,
    action: AUDIT_ACTIONS.RAID_TEAMS_JOINED,
    resource: `raid:${first.id}`,
    metadata: { secondRaidId: second.id, moved: players.length },
  });

  return { raidId: first.id };
}
