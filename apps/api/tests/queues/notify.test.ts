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
import { requireFirst } from "../../src/lib/collections/require";
import { queueLatest } from "../../src/queues/notify";

const KIND = "notify-test-latest";
const WAIT_MS = 600_000;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData();
  await devSeed();
});

describe("queueLatest", () => {
  test("a run of messages to one player about one raid leaves the last one, waiting", async () => {
    const raid = requireFirst(
      await db().select().from(schema.scheduledRaids).limit(1),
      "a raid"
    );
    const user = requireFirst(
      await db().select().from(schema.users).limit(1),
      "a user"
    );
    const shared = { kind: KIND, raidId: raid.id };
    const before = Date.now();

    await queueLatest(shared, [{ userId: user.id, text: "first" }], WAIT_MS);
    await queueLatest(shared, [{ userId: user.id, text: "second" }], WAIT_MS);

    const rows = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(eq(schema.outbox.kind, KIND), eq(schema.outbox.userId, user.id))
      );

    expect(rows.map((row) => row.text)).toEqual(["second"]);
    expect(
      requireFirst(rows, "the row").nextAttemptAt.getTime()
    ).toBeGreaterThanOrEqual(before + WAIT_MS);

    await db().delete(schema.outbox).where(eq(schema.outbox.kind, KIND));
  });
});
