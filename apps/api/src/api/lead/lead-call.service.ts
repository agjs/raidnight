import { and, eq, gt, inArray, isNull, or } from "drizzle-orm";

import { shortageFor } from "./lead-shortage.service";
import { ASKED_KINDS, CALL_AGAIN_HOURS, CALL_KIND } from "./lead.constants";
import { canFill } from "./lead.utils";
import {
  characterRows,
  gearBlockedIdsOf,
  otherTeamOf,
  raidById,
  raidDetail,
  removedFrom,
  signupsFor,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { db } from "../../clients/postgres/connection";
import { lockRaidCalls } from "../../clients/postgres/locks";
import * as schema from "../../clients/postgres/schema";
import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { ApiErrors } from "../../lib/errors";
import { missingFrom, missingWords } from "../../lib/shortage/shortage";
import { type IMissing } from "../../lib/shortage/shortage.types";
import { nowMs } from "../../lib/time/now";
import { HOUR_MS } from "../../lib/time/time.constants";
import { type Member } from "../../middleware/viewer.types";
import { queueLatest } from "../../queues/notify";

/*
 * A leader asks the community for the players a raid is still missing: whoever can play one of the open roles and
 * has not answered gets a Discord message that names them. Players who said no are left alone.
 */

/** What a raid is still missing; nothing once it has started or is not confirmed. */
export async function missingIn(
  raid: RaidRow,
  now: number = nowMs()
): Promise<IMissing[]> {
  if (raid.status !== "confirmed" || raid.startsAt.getTime() <= now) {
    return [];
  }

  const { open } = await shortageFor(raid);

  return missingFrom(open);
}

// Asked to this raid within the last hours, by its invitation or by an earlier call, or with one still waiting.
async function askedAlready(raidId: string, now: number): Promise<Set<string>> {
  const rows = await db()
    .selectDistinct({ userId: schema.outbox.userId })
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, raidId),
        or(
          and(
            inArray(schema.outbox.kind, ASKED_KINDS),
            gt(
              schema.outbox.createdAt,
              new Date(now - CALL_AGAIN_HOURS * HOUR_MS)
            )
          ),
          and(
            inArray(schema.outbox.kind, ASKED_KINDS),
            isNull(schema.outbox.sentAt),
            isNull(schema.outbox.failedAt)
          )
        )
      )
    );

  return new Set(rows.map((row) => row.userId));
}

/*
 * The players who answered for the other team of a raid that was split: whoever is in it, and for a team at the same
 * time also whoever said they can't make it.
 */
async function answeredOtherTeam(raid: RaidRow): Promise<Set<string>> {
  const other = await otherTeamOf(raid);

  if (other === null) {
    return new Set();
  }

  const atOnce = other.startsAt.getTime() === raid.startsAt.getTime();
  const answers = await db()
    .select({
      userId: schema.raidAnswers.userId,
      answer: schema.raidAnswers.answer,
    })
    .from(schema.raidAnswers)
    .where(eq(schema.raidAnswers.raidId, other.id));

  return new Set(
    answers
      .filter((row) => atOnce || row.answer === "in")
      .map((row) => row.userId)
  );
}

/** The players who can fill a place and may be asked now, and how many of them were asked a short while ago. */
async function playersToCall(
  raid: RaidRow,
  missing: readonly IMissing[],
  now: number
): Promise<{ ask: ICharacterRow[]; asked: number }> {
  const chars = await characterRows(raid.communityId);
  const signups = await signupsFor(raid, chars);
  const removedPlayers = await removedFrom(raid.id);
  const removed = new Set(removedPlayers.map((player) => player.userId));
  const blocked = await gearBlockedIdsOf(raid, chars, new Set());
  const inOtherTeam = await answeredOtherTeam(raid);
  const able = signups
    .filter((signup) => signup.answer === null)
    .map((signup) => signup.character)
    .filter(
      (character) =>
        canFill(character, missing) &&
        !removed.has(character.userId) &&
        !inOtherTeam.has(character.userId) &&
        !blocked.has(character.id)
    );
  const already = await askedAlready(raid.id, now);
  const ask = able.filter((character) => !already.has(character.userId));

  return { ask, asked: able.length - ask.length };
}

/** What the leader sees before they ask: what is missing, and how many players would hear of it. */
export async function callOf(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const now = nowMs();
  const missing = await missingIn(raid, now);
  const { ask, asked } = await playersToCall(raid, missing, now);

  return {
    missing: missing.length === 0 ? null : missingWords(missing),
    players: ask.length,
    asked,
  };
}

/** Asks them. On a later night of a raid this also ends the time in which only the night before's players are asked. */
export async function callForPlayers(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const now = nowMs();
  const missing = await missingIn(raid, now);

  if (missing.length === 0) {
    throw ApiErrors.conflict("this raid has no open places to fill");
  }

  const { def } = await raidDetail(raid);
  // Held until the messages are queued, so a second press at the same moment finds these players already asked.
  const ask = await db().transaction(async (tx) => {
    await lockRaidCalls(tx, raid.id);

    const players = await playersToCall(raid, missing, now);

    await queueLatest(
      { kind: CALL_KIND, raidId: raid.id },
      players.ask.map((character) => ({
        userId: character.userId,
        text: `${def.name} needs ${missingWords(missing)}.`,
        payload: { characterId: character.id },
      })),
      0
    );

    return players.ask;
  });

  await db()
    .update(schema.scheduledRaids)
    .set({ firstAskUntil: null })
    .where(eq(schema.scheduledRaids.id, raid.id));

  void auditLogService.record({
    userId: actor.id,
    communityId: raid.communityId,
    action: AUDIT_ACTIONS.RAID_PLAYERS_CALLED,
    resource: `raid:${raid.id}`,
    metadata: { asked: ask.length },
  });

  return { asked: ask.length };
}
