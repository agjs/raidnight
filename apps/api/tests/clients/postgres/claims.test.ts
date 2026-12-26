import { beforeAll, describe, expect, test } from "bun:test";
import {
  claimNextJob,
  claimOutboxRows,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const PAST = new Date("2020-01-01T00:00:00Z");
const LEASE = 120_000;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

describe("job claims", () => {
  test("concurrent claimers take each queued job once", async () => {
    await db().delete(schema.jobs);
    await db()
      .insert(schema.jobs)
      .values(
        Array.from({ length: 6 }, (_, index) => ({
          kind: `probe-${index}`,
          runAt: PAST,
        }))
      );

    const claimed = await Promise.all(
      Array.from({ length: 10 }, () => claimNextJob())
    );
    const ids = claimed.flatMap((job) => (job ? [job.id] : []));

    expect(ids.length).toBe(6);
    expect(new Set(ids).size).toBe(6);
  });

  test("a claimed job is running, counts its attempt and is stamped by the database", async () => {
    await db().delete(schema.jobs);
    await db().insert(schema.jobs).values({ kind: "stamp", runAt: PAST });

    const job = must(await claimNextJob(), "the claimed job");
    const [row] = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.id, job.id));

    expect(job.attempts).toBe(1);
    expect(must(row, "the job row").status).toBe("running");
    expect(must(row, "the job row").lockedAt).not.toBeNull();
    expect(await claimNextJob()).toBeNull();
  });
});

describe("outbox claims", () => {
  test("concurrent claimers take each due row once, and a claim holds it for a lease", async () => {
    const [user] = await db().select().from(schema.users).limit(1);
    const owner = must(user, "a user");

    await db().delete(schema.outbox);
    await db()
      .insert(schema.outbox)
      .values(
        Array.from({ length: 5 }, (_, index) => ({
          userId: owner.id,
          kind: `probe-${index}`,
          text: "probe",
          nextAttemptAt: PAST,
        }))
      );

    const now = Date.now();
    const claimed = await Promise.all(
      [1, 2, 3].map(() =>
        claimOutboxRows({ limit: 4, nowMs: now, leaseMs: LEASE })
      )
    );
    const ids = claimed.flat().map((row) => row.id);

    expect(ids.length).toBe(5);
    expect(new Set(ids).size).toBe(5);
    expect(claimed.flat().every((row) => row.attempts === 1)).toBe(true);
    expect(
      await claimOutboxRows({ limit: 4, nowMs: now, leaseMs: LEASE })
    ).toEqual([]);
  });
});
