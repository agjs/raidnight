import { and, eq, inArray, isNull } from "drizzle-orm";
import { characterRows } from "./raids-availability.service";
import { raidDetail, signupsFor } from "./raids-detail.service";
import { type ISignup, type RaidRow } from "./raids-detail.types";
import { cameBefore } from "./raids-nights.service";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { reservesLocked } from "../../lib/reserves/reserves";
import { nowMs } from "../../lib/time/now";
import { queueMessages } from "../../queues/notify";

/*
 * Messages the bot sends to many players at once: a raid announced, spots after a roster, final
 * reserve picks at lock, and the weekly availability check. Each writes outbox rows; the bot builds the text.
 */

/*
 * Every player with a character hears about a proposed or confirmed raid. The message says whether
 * they are counted in, from their usual times and their answer. While a later night of a raid is still asking the
 * players of the night before, only they hear of it.
 */
export async function announceRaid(
  raid: RaidRow,
  kind: "raid-proposed" | "raid-confirmed",
  now: number = nowMs()
) {
  const signups = await signupsFor(raid, await characterRows(raid.communityId));
  const asksFirst =
    raid.firstAskUntil !== null && raid.firstAskUntil.getTime() > now;
  const first = asksFirst ? await cameBefore(raid) : null;

  await tellOfRaid(
    raid,
    kind,
    first === null
      ? signups
      : signups.filter((signup) => first.has(signup.character.id))
  );
}

/** The players who were not there the night before are asked as well: those who have not answered by themselves. */
export async function announceToOthers(raid: RaidRow) {
  const signups = await signupsFor(raid, await characterRows(raid.communityId));
  const first = await cameBefore(raid);

  await tellOfRaid(
    raid,
    "raid-confirmed",
    signups.filter(
      (signup) => signup.answer === null && !first.has(signup.character.id)
    )
  );
}

async function tellOfRaid(
  raid: RaidRow,
  kind: "raid-proposed" | "raid-confirmed",
  signups: readonly ISignup[]
) {
  const { def } = await raidDetail(raid);
  const name = def.name;

  await queueMessages(
    signups.map((sg) => ({
      userId: sg.character.userId,
      kind,
      raidId: raid.id,
      payload: { characterId: sg.character.id },
      text: `${name} ${kind === "raid-confirmed" ? "is confirmed" : "is proposed"}.`,
    }))
  );
}

/*
 * When the line-up settles, everyone who said yes hears where they stand: a place with the bosses they play, or
 * standby. Unsent outcomes from an earlier run for this raid are dropped first, so a player never gets two.
 */
export async function announceSpots(raid: RaidRow) {
  await db()
    .delete(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, raid.id),
        inArray(schema.outbox.kind, ["spot-offer", "raid-standby"]),
        isNull(schema.outbox.sentAt)
      )
    );
  const roster = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      userId: schema.characters.userId,
      benched: schema.raidRoster.benched,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(eq(schema.raidRoster.raidId, raid.id));
  const { def } = await raidDetail(raid);
  const name = def.name;

  await queueMessages(
    roster.map((row) => ({
      userId: row.userId,
      kind: row.benched ? "raid-standby" : "spot-offer",
      raidId: raid.id,
      payload: { characterId: row.characterId },
      text: row.benched
        ? `You are on standby for ${name}.`
        : `You have a place in ${name}.`,
    }))
  );
}

/**
 * Brings a player's card for a raid up to date where it is, without a new message: for a change they made
 *  themselves, on the website or by taking an offer. Does nothing when they have no card yet.
 */
export async function refreshCard(raidId: string, userId: string) {
  await queueMessages([
    {
      userId,
      kind: "raid-card",
      raidId,
      text: "Your raid card was brought up to date.",
    },
  ]);
}

// At the start of a raid, reserves lock (unless a leader changed that). Rostered players get their picks.
export async function announceReservesFinal(
  raid: RaidRow,
  now: number = nowMs()
) {
  if (
    !reservesLocked({
      override: raid.reservesLock,
      startsAt: raid.startsAt.getTime(),
      now,
    })
  ) {
    return { sent: 0 };
  }

  const roster = await db()
    .select({
      characterId: schema.raidRoster.characterId,
      userId: schema.characters.userId,
    })
    .from(schema.raidRoster)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.raidRoster.characterId)
    )
    .where(
      and(
        eq(schema.raidRoster.raidId, raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );
  const { def } = await raidDetail(raid);

  await queueMessages(
    roster.map((row) => ({
      userId: row.userId,
      kind: "reserves-final",
      raidId: raid.id,
      payload: { characterId: row.characterId },
      text: `Reserves for ${def.name} are locked.`,
    }))
  );

  return { sent: roster.length };
}

// One player's Monday check (scheduled per player in jobs/weekly.ts).
export async function queueWeeklyCheck(userId: string) {
  await queueMessages([
    {
      userId,
      kind: "weekly-check",
      text: "Weekly check: is anything different this week?",
    },
  ]);
}
