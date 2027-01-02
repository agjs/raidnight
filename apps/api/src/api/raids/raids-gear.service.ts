import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { signupsFor } from "./raids-detail.service";
import { type ICharacterRow, type RaidRow } from "./raids-detail.types";
import {
  BLIZZARD_SOURCE,
  refreshCharacterGear,
  storeGearScore,
} from "../battlenet";
import { RECHECK_EVERY_MS } from "./raids-entry.constants";
import { liveGame } from "../../clients/blizzard/blizzard-client";
import { type IBlizzardApi } from "../../clients/blizzard/blizzard-client.types";
import { NO_GEAR } from "./raids-gear.constants";
import {
  type IBelowBarPlayer,
  type ICharacterGear,
  type IGearCheck,
} from "./raids-gear.types";
import { db } from "../../clients/postgres/connection";
import { logger } from "../../config/logger";
import * as schema from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import {
  gearBarOf,
  gearRefusalText,
  gearVerdictOf,
} from "../../lib/gear/gear-bar";
import { type IGearBar } from "../../lib/gear/gear-bar.types";
import { nowMs } from "../../lib/time/now";

/*
 * A raid's gear bar and who stands where against it. The bar is the raid's own gear minimum
 * (priorities.minimums.gearMin), read as one of the named steps. A player under it, or with no gear on record, is
 * not signed up by their own yes; a leader can let them in for that raid. Everything that takes a yes, shows the
 * requirement or offers a place asks here.
 */

/** The bar of a raid, or null when it has none. */
export function gearBarOfRaid(raid: RaidRow): IGearBar | null {
  return gearBarOf(raid.priorities?.minimums.gearMin);
}

/** The stored gear of characters, by character id. */
export async function gearOfCharacters(
  characterIds: readonly string[]
): Promise<Map<string, ICharacterGear>> {
  if (characterIds.length === 0) {
    return new Map<string, ICharacterGear>();
  }

  const rows = await db()
    .select({
      id: schema.characters.id,
      score: schema.characters.gearScore,
      itemLevel: schema.characters.gearItemLevel,
      verifiedAt: schema.characters.verifiedAt,
    })
    .from(schema.characters)
    .where(inArray(schema.characters.id, [...characterIds]));

  return new Map(
    rows.map((row) => [
      row.id,
      {
        score: row.score,
        itemLevel: row.itemLevel,
        verified: row.verifiedAt !== null,
      },
    ])
  );
}

async function turnawayOf(raidId: string, userId: string) {
  const [row] = await db()
    .select({ letInAt: schema.raidGearTurnaways.letInAt })
    .from(schema.raidGearTurnaways)
    .where(
      and(
        eq(schema.raidGearTurnaways.raidId, raidId),
        eq(schema.raidGearTurnaways.userId, userId)
      )
    );

  return row;
}

/** How a character stands against the raid's bar right now. */
export async function gearCheckFor(
  raid: RaidRow,
  character: ICharacterRow
): Promise<IGearCheck> {
  const bar = gearBarOfRaid(raid);
  const gearById = await gearOfCharacters([character.id]);
  const gear = gearById.get(character.id) ?? NO_GEAR;
  const verdict = gearVerdictOf(bar, gear);
  const turnaway =
    bar === null ? undefined : await turnawayOf(raid.id, character.userId);
  const letIn = turnaway !== undefined && turnaway.letInAt !== null;
  const isUnder = verdict === "below" || verdict === "unmeasured";

  return {
    bar,
    gear,
    verdict,
    letIn,
    turnedAway: isUnder && turnaway !== undefined && !letIn,
    blocked: isUnder && !letIn,
  };
}

// The characters a leader let in to a raid despite its bar.
async function letInIdsOf(raidId: string): Promise<Set<string>> {
  const rows = await db()
    .select({ characterId: schema.raidGearTurnaways.characterId })
    .from(schema.raidGearTurnaways)
    .where(
      and(
        eq(schema.raidGearTurnaways.raidId, raidId),
        isNotNull(schema.raidGearTurnaways.letInAt)
      )
    );

  return new Set(rows.map((row) => row.characterId));
}

/*
 * The characters the bar keeps from a new place in the raid: under it or unmeasured, not let in by a leader, and
 * not signed up already (a player who signed up before the bar was raised stays in the raid).
 */
export async function gearBlockedIdsOf(
  raid: RaidRow,
  chars: readonly ICharacterRow[],
  signedUpIds: ReadonlySet<string>
): Promise<Set<string>> {
  const bar = gearBarOfRaid(raid);

  if (bar === null) {
    return new Set<string>();
  }

  const letIn = await letInIdsOf(raid.id);
  const gear = await gearOfCharacters(chars.map((character) => character.id));

  return new Set(
    chars
      .filter((character) => {
        const verdict = gearVerdictOf(bar, gear.get(character.id) ?? NO_GEAR);

        return (
          (verdict === "below" || verdict === "unmeasured") &&
          !letIn.has(character.id) &&
          !signedUpIds.has(character.id)
        );
      })
      .map((character) => character.id)
  );
}

// The try is kept for the raid's leaders: who, with what score, against which bar. A later try brings it up to date.
async function recordTurnaway(
  raid: RaidRow,
  character: ICharacterRow,
  check: IGearCheck & { bar: IGearBar },
  tentative: boolean
): Promise<void> {
  const tried = {
    characterId: character.id,
    tentative,
    score: check.gear.verified ? check.gear.score : null,
    barScore: check.bar.score,
    updatedAt: new Date(nowMs()),
  };

  await db()
    .insert(schema.raidGearTurnaways)
    .values({ raidId: raid.id, userId: character.userId, ...tried })
    .onConflictDoUpdate({
      target: [
        schema.raidGearTurnaways.raidId,
        schema.raidGearTurnaways.userId,
      ],
      set: tried,
    });
}

async function isSignedUp(raidId: string, userId: string): Promise<boolean> {
  const [row] = await db()
    .select({ answer: schema.raidAnswers.answer })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.userId, userId)
      )
    );

  return row?.answer === "in";
}

/*
 * A player's own yes to a raid whose bar their gear does not reach: the try is kept for the leaders, and what the
 * player is told comes back (why, with the numbers, and that a leader can let them in). Null when nothing stands
 * in the way. A player who is signed up already stays signed up when the bar is raised, so their yes is never
 * turned away.
 */
export async function turnAwayIfBelow(
  raid: RaidRow,
  character: ICharacterRow,
  tentative = false
): Promise<string | null> {
  if (
    gearBarOfRaid(raid) === null ||
    (await isSignedUp(raid.id, character.userId))
  ) {
    return null;
  }

  const check = await gearCheckFor(raid, character);

  if (!check.blocked || check.bar === null) {
    return null;
  }

  await recordTurnaway(
    raid,
    character,
    { ...check, bar: check.bar },
    tentative
  );

  return gearRefusalText({
    name: character.firstName,
    bar: check.bar,
    gear: check.gear,
  });
}

/** Refuses a player's own yes that the raid's gear bar turns away. */
export async function refuseBelowBar(
  raid: RaidRow,
  character: ICharacterRow,
  tentative = false
): Promise<void> {
  const refusal = await turnAwayIfBelow(raid, character, tentative);

  if (refusal !== null) {
    throw ApiErrors.conflict(refusal);
  }
}

/** Whether the yes the bar turned away was a tentative one. False when no try is on record. */
export async function turnedAwayTentative(
  raidId: string,
  userId: string
): Promise<boolean> {
  const [row] = await db()
    .select({ tentative: schema.raidGearTurnaways.tentative })
    .from(schema.raidGearTurnaways)
    .where(
      and(
        eq(schema.raidGearTurnaways.raidId, raidId),
        eq(schema.raidGearTurnaways.userId, userId)
      )
    );

  return row?.tentative ?? false;
}

/** A try the bar turned away is forgotten once the player is signed up after all. */
export async function forgetTurnaway(
  raidId: string,
  userId: string
): Promise<void> {
  await db()
    .delete(schema.raidGearTurnaways)
    .where(
      and(
        eq(schema.raidGearTurnaways.raidId, raidId),
        eq(schema.raidGearTurnaways.userId, userId),
        isNull(schema.raidGearTurnaways.letInAt)
      )
    );
}

/*
 * The players under the raid's bar, for its leaders: those whose sign-up it turned away, and those who signed up
 * before the bar stood where it stands now. Raising the bar drops nobody; it puts them on this list. A player a
 * leader let in is on neither.
 */
export async function belowBarOf(
  raid: RaidRow,
  chars: readonly ICharacterRow[]
): Promise<IBelowBarPlayer[]> {
  const bar = gearBarOfRaid(raid);

  if (bar === null) {
    return [];
  }

  const turnaways = await db()
    .select({
      characterId: schema.raidGearTurnaways.characterId,
      letInAt: schema.raidGearTurnaways.letInAt,
    })
    .from(schema.raidGearTurnaways)
    .where(eq(schema.raidGearTurnaways.raidId, raid.id));
  const letIn = new Set(
    turnaways.flatMap((row) => (row.letInAt === null ? [] : [row.characterId]))
  );
  const tried = new Set(turnaways.map((row) => row.characterId));
  const signups = await signupsFor(raid, [...chars]);
  const listed = signups.filter(
    (signup) =>
      !letIn.has(signup.character.id) &&
      (signup.answer === "in" ||
        (signup.answer === null && tried.has(signup.character.id)))
  );
  const gear = await gearOfCharacters(
    listed.map((signup) => signup.character.id)
  );

  // those who asked to join come first: they wait for a leader; then by name
  const ordered = listed.toSorted((first, second) => {
    const byStanding =
      Number(first.answer === "in") - Number(second.answer === "in");

    return byStanding === 0
      ? first.character.firstName.localeCompare(second.character.firstName)
      : byStanding;
  });

  return ordered.flatMap((signup) => {
    const mine = gear.get(signup.character.id) ?? NO_GEAR;
    const verdict = gearVerdictOf(bar, mine);

    return verdict === "below" || verdict === "unmeasured"
      ? [
          {
            characterId: signup.character.id,
            name: signup.character.firstName,
            cls: signup.character.cls,
            score: mine.verified ? mine.score : null,
            verified: mine.verified,
            signedUp: signup.answer === "in",
          },
        ]
      : [];
  });
}

/** Read just this player's gear. As with entry checks, give the game a minute between attempts. */
export async function recheckGear(
  characterId: string,
  game: IBlizzardApi | null = liveGame(),
  now: number = nowMs()
): Promise<{ status: "synced" | "kept" | "off" | "missing" }> {
  if (game === null) {
    return { status: "off" };
  }

  const [last] = await db()
    .select()
    .from(schema.characterSync)
    .where(
      and(
        eq(schema.characterSync.characterId, characterId),
        eq(schema.characterSync.source, BLIZZARD_SOURCE)
      )
    );

  if (
    last?.lastErrorAt &&
    now - last.lastErrorAt.getTime() < RECHECK_EVERY_MS
  ) {
    return { status: "kept" };
  }

  if (last?.syncedAt && now - last.syncedAt.getTime() < RECHECK_EVERY_MS) {
    return { status: "synced" };
  }

  const result = await refreshCharacterGear(game, characterId, new Date(now));

  if (result.status !== "synced") {
    const kind = result.status === "error" ? result.kind : result.status;

    // why a press of "Update gear" changed nothing: the player is told, and the owner can find it
    logger.warn("A player's gear could not be read from Battle.net", {
      event: "gear.recheck_failed",
      characterId,
      kind,
    });

    return { status: kind === "not_found" ? "missing" : "kept" };
  }

  await storeGearScore(characterId);

  return { status: "synced" };
}
