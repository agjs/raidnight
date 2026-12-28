import { beforeAll, describe, expect, test } from "bun:test";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../helpers/db";
import { must } from "../helpers/must";
import { autoEndMs } from "../../src/lib/raid-span/raid-span";
import { askAttendance } from "../../src/queues/raid-jobs";

const HOUR = 3_600_000;

async function confirmedBarrow() {
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, "confirmed")
      )
    );

  return must(raid, "the confirmed Barrow Deeps raid");
}

async function startedHoursAgo(raidId: string, hours: number) {
  const [raid] = await db()
    .update(schema.scheduledRaids)
    .set({ startsAt: new Date(Date.now() - hours * HOUR) })
    .where(eq(schema.scheduledRaids.id, raidId))
    .returning();

  return must(raid, "the moved raid");
}

async function statusOf(raidId: string): Promise<string> {
  const [raid] = await db()
    .select({ status: schema.scheduledRaids.status })
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  return must(raid, "the raid").status;
}

async function endJobsOf(raidId: string) {
  const jobs = await db()
    .select()
    .from(schema.jobs)
    .where(eq(schema.jobs.kind, "attendance-ask"));

  return jobs.filter((job) => job.payload.raidId === raidId);
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

describe("the job that ends a raid", () => {
  test("a job booked for the planned end leaves a raid that runs over alone, and books the real end", async () => {
    const seeded = await confirmedBarrow();
    // three hours planned, started three and a half hours ago: the old rule ended it here
    const raid = await startedHoursAgo(seeded.id, 3.5);

    await askAttendance({ raidId: raid.id });

    expect(await statusOf(raid.id)).toBe("confirmed");
    const booked = await endJobsOf(raid.id);

    expect(booked.map((job) => job.runAt.getTime())).toContain(autoEndMs(raid));
    const asked = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, raid.id),
          eq(schema.outbox.kind, "attendance")
        )
      );

    expect(asked).toHaveLength(0);
  });

  test("a raid nobody ended is ended once the grace has passed, and its players are asked", async () => {
    const seeded = await confirmedBarrow();
    const raid = await startedHoursAgo(seeded.id, 9.5);

    await askAttendance({ raidId: raid.id });

    expect(await statusOf(raid.id)).toBe("done");
    const asks = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.kind, "notify"));

    expect(
      asks.some(
        (job) =>
          job.payload.raidId === raid.id && job.payload.kind === "attendance"
      )
    ).toBe(true);
    // a second job for the same raid finds it ended and does nothing
    await askAttendance({ raidId: raid.id });
    expect(await statusOf(raid.id)).toBe("done");
  });
});
