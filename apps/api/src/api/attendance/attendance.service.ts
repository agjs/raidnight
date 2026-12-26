import { and, eq } from "drizzle-orm";
import { type ICharacterRow, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";

async function rosterSpotOf(raidId: string, characterId: string) {
  const [roster] = await db()
    .select()
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, raidId),
        eq(schema.raidRoster.characterId, characterId)
      )
    );

  return roster ?? null;
}

async function attendanceOf(raidId: string, characterId: string) {
  const [existing] = await db()
    .select()
    .from(schema.attendanceRecords)
    .where(
      and(
        eq(schema.attendanceRecords.raidId, raidId),
        eq(schema.attendanceRecords.characterId, characterId)
      )
    );

  return existing ?? null;
}

// "I wasn't there" is not a no-show when it was said out in time.
async function resultFor(
  raidId: string,
  userId: string,
  attended: boolean
): Promise<"attended" | "cancelled_in_time" | "no_show"> {
  if (attended) {
    return "attended";
  }

  const [answer] = await db()
    .select()
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.userId, userId)
      )
    );

  return answer?.answer === "out" ? "cancelled_in_time" : "no_show";
}

// A player's own answer to "did you attend?". A leader's mark is never overwritten by a player.
export async function selfAttendance(
  userId: string,
  character: ICharacterRow,
  raid: RaidRow,
  attended: boolean,
  now: number = nowMs()
) {
  if (raid.startsAt.getTime() > now) {
    throw ApiErrors.conflict("the raid has not happened yet");
  }

  const roster = await rosterSpotOf(raid.id, character.id);

  if (!roster || roster.benched) {
    throw ApiErrors.conflict("you were not in this raid");
  }

  const existing = await attendanceOf(raid.id, character.id);

  if (
    existing &&
    existing.markedByUserId !== null &&
    existing.markedByUserId !== userId
  ) {
    throw ApiErrors.conflict("a leader already recorded this");
  }

  const result = await resultFor(raid.id, userId, attended);

  await db()
    .insert(schema.attendanceRecords)
    .values({
      raidId: raid.id,
      characterId: character.id,
      result,
      markedByUserId: userId,
      markedAt: new Date(now),
    })
    .onConflictDoUpdate({
      target: [
        schema.attendanceRecords.raidId,
        schema.attendanceRecords.characterId,
      ],
      set: { result, markedByUserId: userId, markedAt: new Date(now) },
    });

  return { result };
}
