import { ApiErrors } from "../../lib/errors";
import { eq, isNotNull, like, sql } from "drizzle-orm";
import { recomputeGearScores } from "../../api/battlenet";
import { runRoster } from "../../api/lead";
import { db, closeDb, type ITransaction } from "./connection";
import * as schema from "./schema";
import { seedGameData } from "./seed";
import { env, isProduction, databaseName } from "../../config/env";
import { logger } from "../../config/logger";
import {
  LEADER_PRESET_SLUG,
  SAMPLE_SLUG,
  TEST_HOURS_AHEAD,
} from "./dev-seed/dev-seed.constants";
import {
  createSamplePeople,
  writeLeaderPreset,
} from "./dev-seed/dev-seed.people";
import { writePastRaids } from "./dev-seed/dev-seed.past-raids";
import { writeSampleRecord } from "./dev-seed/dev-seed.record";
import { writeUpcomingRaids } from "./dev-seed/dev-seed.upcoming";
import { writeBarrowRaid } from "./dev-seed/dev-seed.barrow";
import { userIdOf } from "./dev-seed/dev-seed.context";
import { writeSampleGear } from "./dev-seed/dev-seed.gear";
import { type ISeedCalendar, seedCalendar } from "./dev-seed/dev-seed.calendar";
import { nowMs } from "../../lib/time/now";

export { SAMPLE_SLUG } from "./dev-seed/dev-seed.constants";

type ILog = (message: string) => void;

const ignoreLog: ILog = () => undefined;

function logDevSeed(message: string): void {
  logger.info(message, { event: "dev_seed.progress" });
}

/**
 * Removes the previous sample. Tests own their database, so they start from nothing but game data; anywhere
 * else only the sample community and its sample people go, and real accounts are left alone.
 */
async function clearPreviousSample(tx: ITransaction): Promise<void> {
  if (env.NODE_ENV === "test") {
    await tx.delete(schema.communities);
    await tx.delete(schema.users);
    await tx
      .delete(schema.priorityPresets)
      .where(isNotNull(schema.priorityPresets.ownerUserId));
    await tx.delete(schema.jobs);
    await tx.delete(schema.outbox);
  }

  await tx
    .delete(schema.communities)
    .where(eq(schema.communities.slug, SAMPLE_SLUG));
  await tx.delete(schema.users).where(like(schema.users.discordId, "dev-%"));
  await tx
    .delete(schema.priorityPresets)
    .where(eq(schema.priorityPresets.slug, LEADER_PRESET_SLUG));
}

/**
 * The sample people, their preset, the past record and the upcoming raids. Returns the two raids whose
 * line-ups the planner writes after the transaction.
 */
async function writeSampleCommunity(
  tx: ITransaction,
  calendar: ISeedCalendar
): Promise<string[]> {
  const cast = await createSamplePeople(tx, calendar);

  await writeSampleGear(tx, cast);
  await writeLeaderPreset(tx, cast.communityId, userIdOf(cast, "Vexa"));
  await writePastRaids(tx, cast);
  const raids = await writeUpcomingRaids(tx, cast);

  await writeBarrowRaid(tx, raids.barrow, cast);

  return [raids.hyjal, raids.onyxia];
}

/** The line-ups of the raids that were only signed up for, from the same planner a leader's raid gets. */
async function planSignedUpRaids(raidIds: string[]): Promise<void> {
  const conn = db();

  for (const raidId of raidIds) {
    const [raid] = await conn
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    if (raid !== undefined) {
      await runRoster(raid, { announce: false });
    }
  }
}

async function countSampleRows(): Promise<unknown> {
  const counts = await db().execute(sql`select
    (select count(*) from users) as users,
    (select count(*) from characters) as characters,
    (select count(*) from scheduled_raids) as raids,
    (select count(*) from plan_entries) as plan_entries`);

  return counts[0];
}

/**
 * How long before the first upcoming raid the sample is written, at the least. A developer gets the week they are
 * in: the Barrow Deeps on the coming Sunday. Tests get two days or more, so no test runs in the last hours before
 * a sample raid or after it has started, whatever the hour and weekday the suite runs at.
 */
function hoursAhead(): number {
  return env.NODE_ENV === "test" ? TEST_HOURS_AHEAD : 0;
}

/**
 * Writes the sample community: a leader, a helper, members, a past record and three upcoming raids. The raids
 * are placed from `now` (see dev-seed.calendar.ts), so the sample never goes stale.
 */
export async function devSeed(
  log: ILog = logDevSeed,
  now: number = nowMs()
): Promise<void> {
  if (isProduction) {
    throw ApiErrors.internal(
      "db:dev-seed refuses to run when NODE_ENV=production"
    );
  }

  await seedGameData(ignoreLog);

  const signedUpRaids = await db().transaction(async (tx) => {
    await clearPreviousSample(tx);

    return writeSampleCommunity(tx, seedCalendar(now, hoursAhead()));
  });

  // the sample characters' gear scores come from what they wear, by the code a real character's come from
  await recomputeGearScores();
  await planSignedUpRaids(signedUpRaids);
  // the last past raid gets the addon's report, saved the way a leader's pasted one is
  await writeSampleRecord();

  log(`dev community: ${JSON.stringify(await countSampleRows())}`);
  log("dev users: Brakk admin, Vexa leader, Mendra helper, Quill member");
}

if (import.meta.main) {
  await devSeed();
  await closeDb();
  logger.info("dev sample community written", {
    event: "dev_seed.done",
    database: databaseName(env.DATABASE_URL),
  });
}
