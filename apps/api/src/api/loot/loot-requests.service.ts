import { and, eq } from "drizzle-orm";
import { leadersOf } from "../communities";
import {
  raidById,
  raidDetail,
  characterRows,
  type ICharacterRow,
  type RaidRow,
} from "../raids";
import { type IBossRequest } from "./loot-requests.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst, requireValue } from "../../lib/collections/require";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * Boss requests: a player asks for a boss they are not in for; a leader approves or declines.
 * Shared by the HTTP routes and the Discord bot.
 */
export async function requestBoss(
  character: ICharacterRow,
  raid: RaidRow,
  bossPosition: number
): Promise<{ id: string }> {
  const { bosses, def } = await raidDetail(raid);
  const boss = bosses.find((candidate) => candidate.position === bossPosition);

  if (!boss) {
    throw ApiErrors.notFound("no such boss");
  }

  await assertCanAskForBoss(raid.id, boss.id, character.id);

  const row = requireFirst(
    await db()
      .insert(schema.bossRequests)
      .values({ raidId: raid.id, bossId: boss.id, characterId: character.id })
      .returning({ id: schema.bossRequests.id }),
    "row"
  );
  // leaders and admins are asked by DM too
  const leaders = await leadersOf(raid.communityId);

  await queueMessages(
    leaders.map((leader) => ({
      userId: leader.id,
      kind: "boss-request-ask",
      raidId: raid.id,
      payload: { requestId: row.id },
      text: `${character.firstName} asks for ${boss.name} in ${def.name}.`,
    }))
  );

  return { id: row.id };
}

export async function decideBossRequest(
  requestId: string,
  approve: boolean,
  decider: { id: string; displayName: string }
): Promise<{ status: "approved" | "declined" }> {
  const [request] = await db()
    .select()
    .from(schema.bossRequests)
    .where(eq(schema.bossRequests.id, requestId));

  if (!request) {
    throw ApiErrors.notFound("no such request");
  }

  if (request.status !== "open") {
    throw ApiErrors.conflict("already decided");
  }

  const raid = await raidById(request.raidId);
  const chars = await characterRows(raid.communityId);
  const who = requireValue(
    chars.find((character) => character.id === request.characterId),
    "the character of a boss request"
  );
  const { def, bosses } = await raidDetail(raid);
  const boss = bosses.find((candidate) => candidate.id === request.bossId);
  const status = approve ? "approved" : "declined";

  await db().transaction(async (tx) => {
    if (approve) {
      await tx
        .update(schema.planEntries)
        .set({ role: who.mainRole })
        .where(
          and(
            eq(schema.planEntries.raidId, request.raidId),
            eq(schema.planEntries.bossId, request.bossId),
            eq(schema.planEntries.characterId, request.characterId)
          )
        );

      if (request.replacesCharacterId !== null) {
        await tx
          .update(schema.planEntries)
          .set({ role: "out" })
          .where(
            and(
              eq(schema.planEntries.raidId, request.raidId),
              eq(schema.planEntries.bossId, request.bossId),
              eq(schema.planEntries.characterId, request.replacesCharacterId)
            )
          );
      }
    }

    await tx
      .update(schema.bossRequests)
      .set({
        status,
        decidedByUserId: decider.id,
        decidedAt: new Date(nowMs()),
      })
      .where(eq(schema.bossRequests.id, request.id));
    await tx.insert(schema.decisions).values({
      raidId: request.raidId,
      kind: "boss-request",
      subjectCharacterId: request.characterId,
      record: {
        title: `Request ${status}`,
        decidedBy: decider.displayName,
        rules: [
          approve
            ? "A leader approved the request"
            : "A leader declined the request",
        ],
      },
    });
  });

  await tellRequesterOfAnswer(request, {
    approve,
    status,
    decider: decider.displayName,
    bossName: boss?.name,
    raidName: def.name,
  });

  return { status };
}

// A player may ask for a boss only while they are out for it and have no open request for it.
async function assertCanAskForBoss(
  raidId: string,
  bossId: number,
  characterId: string
): Promise<void> {
  const [entry] = await db()
    .select()
    .from(schema.planEntries)
    .where(
      and(
        eq(schema.planEntries.raidId, raidId),
        eq(schema.planEntries.bossId, bossId),
        eq(schema.planEntries.characterId, characterId)
      )
    );

  if (entry?.role !== "out") {
    throw ApiErrors.conflict(
      "you are already in for that boss, or not on the roster"
    );
  }

  const open = await db()
    .select()
    .from(schema.bossRequests)
    .where(
      and(
        eq(schema.bossRequests.raidId, raidId),
        eq(schema.bossRequests.bossId, bossId),
        eq(schema.bossRequests.characterId, characterId),
        eq(schema.bossRequests.status, "open")
      )
    );

  if (open.length > 0) {
    throw ApiErrors.conflict("you already asked for that boss");
  }
}

async function tellRequesterOfAnswer(
  request: IBossRequest,
  answer: {
    approve: boolean;
    status: "approved" | "declined";
    decider: string;
    bossName: string | undefined;
    raidName: string;
  }
): Promise<void> {
  const [owner] = await db()
    .select({ userId: schema.characters.userId })
    .from(schema.characters)
    .where(eq(schema.characters.id, request.characterId));

  if (!owner) {
    return;
  }

  await queueMessages([
    {
      userId: owner.userId,
      kind: "boss-request-answer",
      raidId: request.raidId,
      payload: {
        approved: answer.approve,
        decidedBy: answer.decider,
        bossName: answer.bossName ?? "",
        raidName: answer.raidName,
      },
      text: `Your request for ${answer.bossName ?? "the boss"} was ${answer.status} by ${answer.decider}.`,
    },
  ]);
}
