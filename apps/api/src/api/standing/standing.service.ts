import { and, eq } from "drizzle-orm";
import { placeLate, refreshRoster, settledAtOf } from "../lead";
import { startReplacement } from "../loot";
import {
  characterRows,
  forgetTurnaway,
  getSetting,
  refreshCard,
  refuseBelowBar,
  refuseNotAttuned,
  refuseRemoved,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { UNDO_MINUTES } from "./standing.constants";
import { writeStandingAnswer } from "./standing-answer.service";
import {
  type IRosterEntry,
  type IStandingAnswer,
  type IStandingResult,
} from "./standing.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { HOUR_MS } from "../../lib/time/time.constants";
import { enqueue } from "../../queues/runner";

// A player's own in / out answer for a raid. Shared by the HTTP route and the Discord bot.
export async function setStanding(
  userId: string,
  character: ICharacterRow,
  raid: RaidRow,
  answer: IStandingAnswer,
  now: number = nowMs(),
  tentative = false
): Promise<IStandingResult> {
  if (raid.status === "done") {
    throw ApiErrors.conflict("this raid is over");
  }

  if (raid.status === "cancelled") {
    throw ApiErrors.conflict("this raid was cancelled");
  }

  // a player a leader took out of this raid comes back only when a leader adds them back
  if (answer === "in") {
    await refuseRemoved(raid.id, userId);
  }

  // a raid's gear bar turns a new yes away, and says why; a leader can let the player in
  if (answer === "in") {
    await refuseBelowBar(raid, character, tentative);
  }

  // a raid that asks for a quest chain takes no sure yes from a character the game says has not finished it
  if (answer === "in") {
    await refuseNotAttuned(raid, character, tentative);
  }

  const cutoff = await getSetting<number>(
    raid.communityId,
    "lateCancelHours",
    12
  );
  const late = await writeStandingAnswer(
    raid,
    character,
    userId,
    answer,
    now,
    cutoff,
    tentative
  );

  if (answer === "in") {
    await forgetTurnaway(raid.id, userId);
  }

  const settled = await settledAtOf(raid.id);
  const mine = await rosterEntry(raid.id, character.id);
  const leavesPlace =
    answer === "out" &&
    settled !== null &&
    mine !== undefined &&
    !mine.benched &&
    raid.startsAt.getTime() > now;

  await followRoster({
    raid,
    character,
    answer,
    now,
    settled: settled !== null,
    mine,
    leavesPlace,
  });
  await refreshCard(raid.id, userId);

  return {
    standing: answer,
    tentative: answer === "in" && tentative,
    lateCancel: late,
    undoMinutes: leavesPlace ? UNDO_MINUTES : 0,
  };
}

/** The undo time is over: if the player still says no, their place goes to the offer flow. */
export async function finishDrop(
  raidId: string,
  characterId: string,
  now: number = nowMs()
): Promise<{ offered: number } | null> {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  if (raid?.status !== "confirmed") {
    return null;
  }

  const [answer] = await db()
    .select({
      answer: schema.raidAnswers.answer,
      late: schema.raidAnswers.lateCancel,
    })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.characterId, characterId)
      )
    );

  if (answer?.answer !== "out") {
    return null;
  }

  // the late cancel goes on the record only now: one taken back inside the undo time leaves no trace
  if (answer.late) {
    await recordLateCancel(raid, characterId, now);
  }

  const [character] = await characterRows(raid.communityId, [characterId]);

  return character ? startReplacement(raid, character, now) : null;
}

async function rosterEntry(
  raidId: string,
  characterId: string
): Promise<IRosterEntry | undefined> {
  const [entry] = await db()
    .select({ benched: schema.raidRoster.benched })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.characterId, characterId)
      )
    );

  return entry;
}

/*
 * Before the line-up settles every answer simply plans it again. After, places are kept: a player who leaves a
 * place is replaced by the offer flow, one who leaves standby just leaves, and a new yes takes an open place for
 * their role or waits on standby. Nobody else moves.
 */
async function followRoster(input: {
  raid: RaidRow;
  character: ICharacterRow;
  answer: IStandingAnswer;
  now: number;
  settled: boolean;
  mine: IRosterEntry | undefined;
  leavesPlace: boolean;
}): Promise<void> {
  const { raid, character, answer, now, settled, mine, leavesPlace } = input;

  if (!settled) {
    await refreshRoster(raid);

    return;
  }

  if (leavesPlace) {
    /*
     * A slip can be undone: the place is kept for a few minutes before it is offered to anyone. Saying yes again
     * inside that time changes nothing else; after it the place goes to the offer flow.
     */
    await enqueue(
      "drop-start",
      { raidId: raid.id, characterId: character.id },
      new Date(Math.min(now + UNDO_MINUTES * 60_000, raid.startsAt.getTime()))
    );

    return;
  }

  if (answer === "out") {
    await clearPlace(raid.id, character.id);

    return;
  }

  if (
    raid.status === "confirmed" &&
    raid.startsAt.getTime() > now &&
    mine === undefined
  ) {
    await placeLate(raid, character, {
      reason: `${character.firstName} said yes after the line-up settled`,
    });
  }
}

/** Takes a player's rows out of a raid's line-up and roster. Their place is not offered to anyone by this. */
export async function clearPlace(
  raidId: string,
  characterId: string
): Promise<void> {
  await db().transaction(async (tx) => {
    await tx
      .delete(schema.planEntries)
      .where(
        and(
          eq(schema.planEntries.raidId, raidId),
          eq(schema.planEntries.characterId, characterId)
        )
      );
    await tx
      .delete(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          eq(schema.raidRoster.characterId, characterId)
        )
      );
  });
}

async function recordLateCancel(
  raid: RaidRow,
  characterId: string,
  now: number
): Promise<void> {
  const cutoff = await getSetting<number>(
    raid.communityId,
    "lateCancelHours",
    12
  );

  await db()
    .insert(schema.decisions)
    .values({
      raidId: raid.id,
      kind: "late-cancel",
      subjectCharacterId: characterId,
      record: {
        title: "Late cancel",
        rules: [
          `Out less than ${cutoff} hours before the start, so it is recorded as a late cancel`,
        ],
        hoursBefore:
          Math.round(((raid.startsAt.getTime() - now) / HOUR_MS) * 10) / 10,
      },
    });
}
