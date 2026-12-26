import { beforeAll, describe, expect, test } from "bun:test";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../helpers/db";
import { enqueue, runOnce } from "../../src/queues/runner";
import { must } from "../helpers/must";

async function userIdOf(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, "row").id;
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

describe("background jobs", () => {
  test("a job runs, writes to the outbox, and a failing job is retried", async () => {
    const quillId = await userIdOf("Quill");

    await enqueue("notify", {
      userId: quillId,
      kind: "test",
      text: "hello from a job",
    });
    expect(await runOnce()).toBe(true);
    const out = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.text, "hello from a job"));

    expect(out).toHaveLength(1);
    const bad = await enqueue("no-such-job", {});

    await runOnce();
    const [row] = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.id, bad));

    expect(must(row, "row").status).toBe("queued");
    expect(must(row, "row").attempts).toBe(1);
    expect(must(row, "row").lastError).toContain("no handler");
  });
});
