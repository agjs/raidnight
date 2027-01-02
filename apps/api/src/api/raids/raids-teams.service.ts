import { and, eq, ne } from "drizzle-orm";
import { type RaidRow } from "./raids-detail.types";
import {
  type ITeamPair,
  type SplitRaid,
  type TeamLetter,
} from "./raids-teams.types";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";

/*
 * A raid with more sign-ups than places is split in two teams. Each team is a raid of its own, so everything a
 * raid does works on it as it is; Team B names the raid it was split from, which is Team A.
 */

/** The live Team B of a raid, if it was split. */
export async function secondTeamOf(raidId: string): Promise<RaidRow | null> {
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.splitFromId, raidId),
        ne(schema.scheduledRaids.status, "cancelled")
      )
    );

  return row ?? null;
}

/** The other team of a raid that was split, unless that team was cancelled. */
export async function otherTeamOf(raid: SplitRaid): Promise<RaidRow | null> {
  if (raid.splitFromId === null) {
    return secondTeamOf(raid.id);
  }

  const [first] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.id, raid.splitFromId),
        ne(schema.scheduledRaids.status, "cancelled")
      )
    );

  return first ?? null;
}

/** Which team a raid is; null for a raid that was not split. */
export async function teamLetterOf(
  raid: SplitRaid
): Promise<TeamLetter | null> {
  if (raid.splitFromId !== null) {
    return "B";
  }

  return (await secondTeamOf(raid.id)) === null ? null : "A";
}

/** Both teams, whichever of them is asked about; null unless both are on. */
export async function teamsOf(raid: RaidRow): Promise<ITeamPair | null> {
  const other = await otherTeamOf(raid);

  if (other === null || raid.status === "cancelled") {
    return null;
  }

  return raid.splitFromId === null
    ? { A: raid, B: other }
    : { A: other, B: raid };
}

/** The raid's name with its team, as every page and message calls it. */
export async function titleOf(raid: SplitRaid, name: string): Promise<string> {
  const letter = await teamLetterOf(raid);

  return letter === null ? name : `${name}, Team ${letter}`;
}
