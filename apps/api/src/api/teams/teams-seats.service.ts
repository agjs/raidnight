import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { type ITeamActor, type ITransfer } from "./teams.types";
import { TEAM_KIND } from "./teams.constants";
import { placeLate, recordVersion, refreshRoster, settledAtOf } from "../lead";
import { LINEUP_NOTICE_WAIT_MS, writePins } from "../lineup";
import {
  characterRows,
  planRows,
  raidDetail,
  restoreKept,
  type IKept,
  type RaidRow,
} from "../raids";
import { db, type ITransaction } from "../../clients/postgres/connection";
import { lockPlayerAnswers } from "../../clients/postgres/locks";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import { type Role } from "../../lib/roles/roles.types";
import { queueLatest } from "../../queues/notify";

/*
 * The steps a split and every later move are made of: a yes goes from one team to the other with what belongs to
 * it, each team's line-up follows, and the players are told once the leader is done arranging.
 */

// Everything a player has in a raid besides the yes: their picks, their place, what they asked for and any offer that waits.
async function leaveRaid(
  tx: ITransaction,
  raidId: string,
  characterId: string,
  now: number
): Promise<void> {
  for (const table of [
    schema.softReserves,
    schema.itemHolds,
    schema.lineupPins,
    schema.planEntries,
    schema.raidRoster,
  ]) {
    await tx
      .delete(table)
      .where(and(eq(table.raidId, raidId), eq(table.characterId, characterId)));
  }

  await tx
    .delete(schema.bossRequests)
    .where(
      and(
        eq(schema.bossRequests.raidId, raidId),
        eq(schema.bossRequests.characterId, characterId),
        eq(schema.bossRequests.status, "open")
      )
    );
  await tx
    .update(schema.spotOffers)
    .set({ status: "expired", decidedAt: new Date(now) })
    .where(
      and(
        eq(schema.spotOffers.raidId, raidId),
        eq(schema.spotOffers.characterId, characterId),
        eq(schema.spotOffers.status, "open")
      )
    );
}

// A player let in under a team's gear bar is let in to the other team too.
async function bringLetIn(
  tx: ITransaction,
  { from, to, character }: ITransfer
): Promise<void> {
  const [letIn] = await tx
    .select()
    .from(schema.raidGearTurnaways)
    .where(
      and(
        eq(schema.raidGearTurnaways.raidId, from.id),
        eq(schema.raidGearTurnaways.userId, character.userId),
        isNotNull(schema.raidGearTurnaways.letInAt)
      )
    );

  if (letIn === undefined) {
    return;
  }

  await tx
    .insert(schema.raidGearTurnaways)
    .values({ ...letIn, raidId: to.id })
    .onConflictDoUpdate({
      target: [
        schema.raidGearTurnaways.raidId,
        schema.raidGearTurnaways.userId,
      ],
      set: { letInAt: letIn.letInAt, letInByUserId: letIn.letInByUserId },
    });
}

/*
 * A player's yes goes from one team to the other, with their soft reserves and holds. A yes for one evening is not
 * a yes for another: in a team at another time it is tentative until the player says so.
 */
export async function transferYes(
  tx: ITransaction,
  transfer: ITransfer,
  kept: IKept
): Promise<void> {
  const { from, to, character, aside, now } = transfer;

  await lockPlayerAnswers(tx, character.userId);

  const [left] = await tx
    .delete(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, from.id),
        eq(schema.raidAnswers.userId, character.userId),
        eq(schema.raidAnswers.answer, "in")
      )
    )
    .returning();

  if (left === undefined) {
    throw ApiErrors.conflict("that player is no longer signed up");
  }

  const [there] = await tx
    .select()
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, to.id),
        eq(schema.raidAnswers.userId, character.userId)
      )
    );
  const atOnce = from.startsAt.getTime() === to.startsAt.getTime();
  const sure =
    there?.answer === "in" ? !there.tentative : atOnce && !left.tentative;
  const answer = {
    answer: "in" as const,
    characterId: character.id,
    tentative: !sure,
    lateCancel: false,
    setAside: aside,
  };

  await tx
    .insert(schema.raidAnswers)
    .values({
      ...answer,
      raidId: to.id,
      userId: character.userId,
      answeredAt: left.answeredAt,
    })
    .onConflictDoUpdate({
      target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
      set: answer,
    });
  // put in the team by a leader, whatever a leader decided about it before
  await tx
    .delete(schema.raidRemovals)
    .where(
      and(
        eq(schema.raidRemovals.raidId, to.id),
        eq(schema.raidRemovals.userId, character.userId)
      )
    );
  await bringLetIn(tx, transfer);
  await leaveRaid(tx, from.id, character.id, now);
  await restoreKept(tx, to.id, kept, now);
}

/** Leaves a player out of both teams, or takes them back in: their yes stays, and the planner follows. */
export async function setAside(
  tx: ITransaction,
  raidId: string,
  userId: string,
  aside: boolean
): Promise<void> {
  await tx
    .update(schema.raidAnswers)
    .set({ setAside: aside })
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.userId, userId)
      )
    );
}

/** The characters waiting beside a team: signed up, and left out by a leader. */
async function asideIn(raidId: string): Promise<Set<string>> {
  const rows = await db()
    .select({ id: schema.raidAnswers.characterId })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.answer, "in"),
        eq(schema.raidAnswers.setAside, true)
      )
    );

  return new Set(rows.map((row) => row.id));
}

// On a settled line-up a player left out keeps no place on any boss, and nobody else is offered it.
async function benchNow(raidId: string, ids: string[]): Promise<void> {
  if (ids.length === 0) {
    return;
  }

  await db().transaction(async (tx) => {
    await tx
      .delete(schema.lineupPins)
      .where(
        and(
          eq(schema.lineupPins.raidId, raidId),
          inArray(schema.lineupPins.characterId, ids)
        )
      );
    await tx
      .update(schema.planEntries)
      .set({ role: "out", partyNumber: null })
      .where(
        and(
          eq(schema.planEntries.raidId, raidId),
          inArray(schema.planEntries.characterId, ids)
        )
      );
    await tx
      .update(schema.raidRoster)
      .set({ benched: true })
      .where(
        and(
          eq(schema.raidRoster.raidId, raidId),
          inArray(schema.raidRoster.characterId, ids)
        )
      );
  });
}

/*
 * The leader chose who is in the team, so everyone in it plays: a team that fits the raid has nobody sitting out a
 * boss because of their role, and a role the leader chose is kept on every boss. In a team with more players than
 * places the planner goes on sharing the bosses out.
 */
async function seatTeam(
  raid: RaidRow,
  actor: ITeamActor,
  asked: ReadonlyMap<string, Role>
): Promise<void> {
  const { def } = await raidDetail(raid);
  const aside = await asideIn(raid.id);
  const planned = await planRows(raid.id);
  const rows = planned.filter((row) => !aside.has(row.characterId));
  const ids = [...new Set(rows.map((row) => row.characterId))];
  const fits = ids.length <= def.size;
  const characters = await characterRows(raid.communityId, ids);
  const mainRole = new Map(
    characters.map((character) => [character.id, character.mainRole])
  );

  await writePins(
    raid,
    { id: actor.id, name: actor.displayName },
    rows.flatMap((row) => {
      const chosen = asked.get(row.characterId);
      const idle = fits && row.role === "out" && !row.pinned;
      const role = chosen ?? (idle ? mainRole.get(row.characterId) : undefined);

      return role === undefined || (row.pinned && row.role === role)
        ? []
        : [
            {
              bossId: row.bossId,
              characterId: row.characterId,
              pin: { role, party: null },
            },
          ];
    })
  );

  const playing = fits ? ids : ids.filter((id) => asked.has(id));

  if (playing.length > 0) {
    await db()
      .update(schema.raidRoster)
      .set({ benched: false })
      .where(
        and(
          eq(schema.raidRoster.raidId, raid.id),
          inArray(schema.raidRoster.characterId, playing)
        )
      );
  }
}

/*
 * Brings a team's line-up in step with who is in it now. Before it settles it plans itself again. After, the players
 * who came take their places, those left out lose theirs, and the change is kept as a version.
 */
export async function followTeam(
  raid: RaidRow,
  actor: ITeamActor,
  came: ReadonlyMap<string, Role | null>
): Promise<void> {
  if ((await settledAtOf(raid.id)) === null) {
    await refreshRoster(raid);
  } else {
    const characters =
      came.size === 0
        ? []
        : await characterRows(raid.communityId, [...came.keys()]);

    for (const character of characters) {
      const role = came.get(character.id);

      await placeLate(raid, character, {
        ...(role === null || role === undefined ? {} : { role }),
        reason: `${actor.displayName} put ${character.firstName} in this team`,
        byUserId: actor.id,
      });
    }

    await benchNow(raid.id, [...(await asideIn(raid.id))]);
  }

  await seatTeam(
    raid,
    actor,
    new Map(
      [...came].flatMap(([id, role]) => (role === null ? [] : [[id, role]]))
    )
  );

  if ((await settledAtOf(raid.id)) !== null) {
    await recordVersion(
      raid.id,
      `${actor.displayName} arranged the teams`,
      actor.id
    );
  }
}

/*
 * Tells players which team they are in, once the leader has stopped arranging: a later move takes the place of a
 * notice that still waits, whichever team it was about.
 */
export async function tellTeam(
  raid: RaidRow,
  other: RaidRow,
  actor: ITeamActor,
  userIds: string[]
): Promise<void> {
  if (userIds.length === 0) {
    return;
  }

  const { def } = await raidDetail(raid);

  await db()
    .delete(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, other.id),
        eq(schema.outbox.kind, TEAM_KIND),
        inArray(schema.outbox.userId, userIds),
        isNull(schema.outbox.sentAt),
        isNull(schema.outbox.failedAt),
        eq(schema.outbox.attempts, 0)
      )
    );
  await queueLatest(
    { kind: TEAM_KIND, raidId: raid.id },
    userIds.map((userId) => ({
      userId,
      text: `${actor.displayName} put you in ${def.name}.`,
      payload: {
        by: actor.displayName,
        newTime: raid.startsAt.getTime() !== other.startsAt.getTime(),
      },
    })),
    LINEUP_NOTICE_WAIT_MS
  );
}
