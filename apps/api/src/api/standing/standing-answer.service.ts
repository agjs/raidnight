import { and, eq, gt, lt, ne } from "drizzle-orm";
import { getSetting, type ICharacterRow, type RaidRow } from "../raids";
import { type IStandingAnswer } from "./standing.types";
import { type ITransaction } from "./standing-answer.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors, isHttpError } from "../../lib/errors";
import { isLateCancel } from "../../lib/standing/standing";
import { HOUR_MS } from "../../lib/time/time.constants";
import { lockPlayerAnswers } from "../../clients/postgres/locks";

/*
 * Records a player's yes or no for a raid under one lock per player, so two taps at once cannot both become a
 * yes. Returns whether the answer is a late cancellation.
 */
export async function writeStandingAnswer(
  raid: RaidRow,
  character: ICharacterRow,
  userId: string,
  answer: IStandingAnswer,
  now: number,
  cutoffHours: number
): Promise<boolean> {
  return db().transaction(async (tx) => {
    await lockPlayerAnswers(tx, userId);

    const [before] = await tx
      .select({ answer: schema.raidAnswers.answer })
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, raid.id),
          eq(schema.raidAnswers.userId, userId)
        )
      );

    // a yes is a commitment, so it cannot be given to two raids at the same time, in any community
    if (
      answer === "in" &&
      before?.answer !== "in" &&
      (await clashingYes(tx, userId, raid))
    ) {
      throw ApiErrors.conflict(
        "You already said yes to another raid at that time. Tell that raid you can't make it first."
      );
    }

    const isLate = await isLateCancellation(
      tx,
      raid,
      character,
      before?.answer ?? null,
      answer,
      { now, cutoffHours }
    );

    await tx
      .insert(schema.raidAnswers)
      .values({
        raidId: raid.id,
        userId,
        characterId: character.id,
        answer,
        lateCancel: isLate,
      })
      .onConflictDoUpdate({
        target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
        set: {
          answer,
          characterId: character.id,
          lateCancel: isLate,
          answeredAt: new Date(now),
        },
      });

    return isLate;
  });
}

/*
 * The yes a leader gives for a player. It keeps the rule every yes keeps: not to two raids at the same time.
 * The refusal is worded for the leader, who is the one reading it.
 */
export async function signUpByLeader(
  raid: RaidRow,
  character: ICharacterRow,
  now: number
): Promise<void> {
  const cutoff = await getSetting<number>(
    raid.communityId,
    "lateCancelHours",
    12
  );

  try {
    await writeStandingAnswer(
      raid,
      character,
      character.userId,
      "in",
      now,
      cutoff
    );
  } catch (error: unknown) {
    if (isHttpError(error) && error.status === 409) {
      throw ApiErrors.conflict(
        `${character.firstName} said yes to another raid at that time`
      );
    }

    throw error;
  }
}

/*
 * A late cancellation needs a commitment to break: only someone who had said yes can cancel late, and only a
 * settled place is one the others were counting on.
 */
async function isLateCancellation(
  tx: ITransaction,
  raid: RaidRow,
  character: ICharacterRow,
  before: "in" | "out" | null,
  answer: IStandingAnswer,
  timing: { now: number; cutoffHours: number }
): Promise<boolean> {
  if (answer !== "out" || before !== "in") {
    return false;
  }

  const [place] = await tx
    .select({ benched: schema.raidRoster.benched })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.characterId, character.id)
      )
    );
  const [settled] = await tx
    .select({ at: schema.scheduledRaids.settledAt })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raid.id));
  const committed =
    Boolean(settled?.at) && place !== undefined && !place.benched;

  return (
    committed &&
    isLateCancel(timing.now, raid.startsAt.getTime(), timing.cutoffHours)
  );
}

// Another confirmed raid at the same time that this player said yes to. Only whether there is one is told.
async function clashingYes(
  tx: Pick<ITransaction, "select">,
  userId: string,
  raid: RaidRow
): Promise<boolean> {
  const start = raid.startsAt.getTime();
  const end = start + raid.lengthHours * HOUR_MS;
  const rows = await tx
    .select({
      startsAt: schema.scheduledRaids.startsAt,
      lengthHours: schema.scheduledRaids.lengthHours,
    })
    .from(schema.raidAnswers)
    .innerJoin(
      schema.scheduledRaids,
      eq(schema.scheduledRaids.id, schema.raidAnswers.raidId)
    )
    .where(
      and(
        eq(schema.raidAnswers.userId, userId),
        eq(schema.raidAnswers.answer, "in"),
        ne(schema.scheduledRaids.id, raid.id),
        eq(schema.scheduledRaids.status, "confirmed"),
        lt(schema.scheduledRaids.startsAt, new Date(end)),
        gt(schema.scheduledRaids.startsAt, new Date(start - 12 * HOUR_MS))
      )
    );

  return rows.some(
    (row) => row.startsAt.getTime() + row.lengthHours * HOUR_MS > start
  );
}
