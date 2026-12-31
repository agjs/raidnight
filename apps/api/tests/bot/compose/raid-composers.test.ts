import { beforeAll, describe, expect, test } from "bun:test";
import { type RaidRow } from "../../../src/api/raids";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import {
  FakeTransport,
  type LogEntry,
} from "../../../src/clients/discord/discord-fake-transport";
import { zonedToInstant } from "../../../src/lib/time/time";
import {
  and,
  db,
  devSeed,
  eq,
  isNull,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

/*
 * Messages that waited (a night's messages go out in the morning) say what is true when they go out, and the
 * ones that belong to a raid's start are not held for the morning at all.
 */
const DAY = 86_400_000;
const HOUR = 3_600_000;
const SITE = "https://planner.test";

type ISent = Extract<LogEntry, { via: "send" | "edit" }>;

interface IPerson {
  id: string;
  discordId: string;
  characterId: string;
}

let barrow: RaidRow;
let quill: IPerson;
let queuedId: string;

// An hour of the day in Copenhagen, two days before the raid.
function clockAt(hour: number): number {
  const day = new Date(barrow.startsAt.getTime() - 2 * DAY);

  return zonedToInstant(
    "Europe/Copenhagen",
    day.getUTCFullYear(),
    day.getUTCMonth() + 1,
    day.getUTCDate(),
    hour
  );
}

async function deliver(transport: FakeTransport, now: number): Promise<void> {
  await db()
    .update(schema.outbox)
    .set({ nextAttemptAt: new Date(0) })
    .where(isNull(schema.outbox.sentAt));
  await runOutboxOnce(
    { transport, site: SITE, now: () => now, dmChannels: new Map() },
    500
  );
}

// Queues one message for Quill about the raid, delivers at that instant, and returns what Quill was sent.
async function sentFor(kind: string, now: number): Promise<ISent[]> {
  const transport = new FakeTransport();

  // whatever is waiting goes first, so what follows is only this message
  await deliver(transport, clockAt(12));
  const before = transport.log.length;

  const [row] = await db()
    .insert(schema.outbox)
    .values({
      userId: quill.id,
      kind,
      raidId: barrow.id,
      payload: { characterId: quill.characterId },
      text: kind,
    })
    .returning({ id: schema.outbox.id });

  queuedId = must(row, "the queued row").id;
  await deliver(transport, now);

  return transport.log
    .slice(before)
    .filter(
      (entry): entry is ISent =>
        entry.via !== "respond" && entry.discordUserId === quill.discordId
    );
}

// Why the message queued last was not sent, as its row says.
async function skipNote(): Promise<string | null> {
  const [row] = await db()
    .select({ note: schema.outbox.lastError })
    .from(schema.outbox)
    .where(eq(schema.outbox.id, queuedId));

  return must(row, "the queued row").note;
}

async function setStatus(status: "confirmed" | "done"): Promise<void> {
  await db()
    .update(schema.scheduledRaids)
    .set({ status })
    .where(eq(schema.scheduledRaids.id, barrow.id));
}

async function answerYes(): Promise<void> {
  await db()
    .insert(schema.raidAnswers)
    .values({
      raidId: barrow.id,
      userId: quill.id,
      characterId: quill.characterId,
      answer: "in",
    })
    .onConflictDoUpdate({
      target: [schema.raidAnswers.raidId, schema.raidAnswers.userId],
      set: { answer: "in", tentative: false },
    });
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, "confirmed")
      )
    );

  barrow = must(raid, "the confirmed Barrow Deeps raid");
  const [row] = await db()
    .select({
      id: schema.users.id,
      discordId: schema.users.discordId,
      characterId: schema.characters.id,
    })
    .from(schema.users)
    .innerJoin(schema.characters, eq(schema.characters.userId, schema.users.id))
    .where(eq(schema.users.displayName, "Quill"));

  quill = must(row, "the player Quill");
});

describe("a raid announcement that reaches a player who already said yes", () => {
  test("is their signed-up card, not an invitation", async () => {
    await answerYes();
    // the sample raid's line-up has settled; before that, a yes is "signed up"
    await db()
      .update(schema.scheduledRaids)
      .set({ settledAt: null })
      .where(eq(schema.scheduledRaids.id, barrow.id));

    const sent = await sentFor("raid-confirmed", clockAt(12));

    await db()
      .update(schema.scheduledRaids)
      .set({ settledAt: barrow.settledAt })
      .where(eq(schema.scheduledRaids.id, barrow.id));
    const message = must(sent.at(-1), "the announcement").message;

    expect(message.card?.note).toContain("You are signed up");
    expect(message.card?.note).not.toContain("Raid confirmed");
  });
});

describe("the reserves lock at a raid's start", () => {
  test("goes out in quiet hours, when the raid starts", async () => {
    const sent = await sentFor("reserves-final", clockAt(23));

    expect(sent).toHaveLength(1);
    expect(must(sent[0], "the lock").message.card?.title).toBe(
      "Reserves are locked"
    );
  });

  test("is not sent once the raid is over", async () => {
    await setStatus("done");

    const sent = await sentFor("reserves-final", clockAt(12));

    await setStatus("confirmed");
    expect(sent).toHaveLength(0);
    expect(await skipNote()).toBe("skipped: the raid is over");
  });
});

describe("the reminder an hour before a raid", () => {
  test("goes out in quiet hours", async () => {
    const sent = await sentFor("reminder-1h", clockAt(23));

    expect(sent).toHaveLength(1);
  });

  test("is not sent once the raid has started", async () => {
    const sent = await sentFor("reminder-1h", barrow.startsAt.getTime() + HOUR);

    expect(sent).toHaveLength(0);
    expect(await skipNote()).toBe("skipped: the raid has started");
  });
});

describe("the question whether a player was there", () => {
  test("is not asked when their attendance is already on record", async () => {
    await db()
      .insert(schema.attendanceRecords)
      .values({
        raidId: barrow.id,
        characterId: quill.characterId,
        result: "attended",
        markedAt: new Date(clockAt(12)),
      })
      .onConflictDoNothing();

    const sent = await sentFor("attendance", clockAt(12));

    expect(sent).toHaveLength(0);
    expect(await skipNote()).toBe("skipped: attendance is already on record");
  });
});
