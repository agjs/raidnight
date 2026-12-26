import { eq } from "drizzle-orm";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { NOW_REF, TZ } from "./dev-seed.constants";
import {
  type ISampleCast,
  characterIdOf,
  mainRoleOf,
  userIdOf,
} from "./dev-seed.context";
import { insertScheduledRaid } from "./dev-seed.raids";
import { zonedToInstant } from "../../../lib/time/time";
import { BARROW, BARROW_BENCH, NAMES } from "./dev-seed.sample-data";

export interface IUpcomingRaids {
  barrow: string;
  hyjal: string;
  onyxia: string;
}

// The Barrow Deeps players, the bench included: signed up for the settled raid.
export const BARROW_PLAYERS = [
  ...BARROW.map((row) => row[0]),
  ...BARROW_BENCH.map((row) => row[0]),
];

/*
 * Players the Barrow Deeps roster was written for, plus the damage players who are usually free that evening
 * and said no. The others have not answered and can still be offered a spot.
 */
function declinedBarrowNames(cast: ISampleCast): string[] {
  const players = BARROW_PLAYERS;

  return NAMES.filter(
    (name) =>
      !players.includes(name) &&
      (mainRoleOf(cast, name) === "melee" ||
        mainRoleOf(cast, name) === "ranged") &&
      NAMES.indexOf(name) % 2 === 0
  );
}

async function insertAnswers(
  tx: ITransaction,
  raidId: string,
  names: string[],
  answer: "in" | "out",
  cast: ISampleCast
): Promise<void> {
  await tx.insert(schema.raidAnswers).values(
    names.map((name) => ({
      raidId,
      userId: userIdOf(cast, name),
      characterId: characterIdOf(cast, name),
      answer,
    }))
  );
}

/**
 * The three upcoming raids and their answers. Barrow Deeps is settled early, so its places are kept and a drop
 * is replaced by an offer. Hyjal and Onyxia's Lair are provisional: their line-ups come from the real planner,
 * after this step, so the sample never shows a plan the product would not produce.
 */
export async function writeUpcomingRaids(
  tx: ITransaction,
  cast: ISampleCast
): Promise<IUpcomingRaids> {
  const at = (year: number, month: number, day: number, hour: number) =>
    zonedToInstant(TZ, year, month, day, hour);
  const brakk = userIdOf(cast, "Brakk");
  const vexa = userIdOf(cast, "Vexa");
  const barrow = await insertScheduledRaid(tx, cast.communityId, {
    key: "barrow-deeps",
    startsAt: at(2026, 12, 27, 20),
    lengthHours: 3,
    status: "confirmed",
    leaderUserId: brakk,
    options: 1,
  });
  const hyjal = await insertScheduledRaid(tx, cast.communityId, {
    key: "hyjal-summit",
    startsAt: at(2026, 12, 29, 20),
    lengthHours: 3,
    status: "proposed",
    leaderUserId: vexa,
    options: 3,
  });
  const onyxia = await insertScheduledRaid(tx, cast.communityId, {
    key: "onyxias-lair",
    startsAt: at(2027, 1, 2, 21),
    lengthHours: 2,
    status: "confirmed",
    leaderUserId: brakk,
    options: 1,
  });

  await tx
    .update(schema.scheduledRaids)
    .set({ settledAt: new Date(NOW_REF) })
    .where(eq(schema.scheduledRaids.id, barrow));

  // answers: the Barrow Deeps players said yes; the damage players who are usually free said no
  await insertAnswers(tx, barrow, BARROW_PLAYERS, "in", cast);
  await insertAnswers(tx, barrow, declinedBarrowNames(cast), "out", cast);
  // Hyjal has enough players to run; Onyxia's Lair is deliberately short of its 40
  await insertAnswers(tx, hyjal, NAMES.slice(0, 23), "in", cast);
  await insertAnswers(tx, onyxia, NAMES.slice(0, 30), "in", cast);

  return { barrow, hyjal, onyxia };
}
