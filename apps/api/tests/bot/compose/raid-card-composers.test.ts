import { beforeAll, describe, expect, test } from "bun:test";
import { type RaidRow, raidById } from "../../../src/api/raids";
import { addBackToRaid, removeFromRaid } from "../../../src/api/removals";
import { createBot } from "../../../src/bot/core/bot";
import { cid } from "../../../src/bot/core/custom-id";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import {
  FakeTransport,
  type LogEntry,
} from "../../../src/clients/discord/discord-fake-transport";
import { type IOutMessage } from "../../../src/clients/discord/discord-transport.types";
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
 * What a player gets on Discord when a leader takes them out of a raid and adds them back, through the real
 * outbox and a recording transport.
 */
const DAY = 86_400_000;
const SITE = "https://planner.test";

type ISent = Extract<LogEntry, { via: "send" | "edit" }>;

interface IPerson {
  id: string;
  discordId: string;
  characterId: string;
}

let barrow: RaidRow;
let quill: IPerson;
let vexa: IPerson;

async function person(name: string): Promise<IPerson> {
  const [row] = await db()
    .select({
      id: schema.users.id,
      discordId: schema.users.discordId,
      characterId: schema.characters.id,
    })
    .from(schema.users)
    .innerJoin(schema.characters, eq(schema.characters.userId, schema.users.id))
    .where(eq(schema.users.displayName, name));

  return must(row, `the player ${name}`);
}

// Midday two days before the raid: no quiet hours, and the raid is still ahead.
function clock(): number {
  const day = new Date(barrow.startsAt.getTime() - 2 * DAY);

  return zonedToInstant(
    "Europe/Copenhagen",
    day.getUTCFullYear(),
    day.getUTCMonth() + 1,
    day.getUTCDate(),
    12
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

const sentTo = (transport: FakeTransport, discordId: string): ISent[] =>
  transport.log.filter(
    (entry): entry is ISent =>
      entry.via !== "respond" && entry.discordUserId === discordId
  );

const actionIds = (message: IOutMessage): string[] =>
  message.rows
    .flat()
    .flatMap((button) => (button.kind === "action" ? [button.id] : []));

const labels = (message: IOutMessage): string[] =>
  message.rows.flat().map((button) => button.label);

async function answerOf(userId: string): Promise<string | undefined> {
  const [row] = await db()
    .select({ answer: schema.raidAnswers.answer })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, barrow.id),
        eq(schema.raidAnswers.userId, userId)
      )
    );

  return row?.answer;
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
  quill = await person("Quill");
  vexa = await person("Vexa");
});

describe("a leader removes a player and adds them back", () => {
  test("the player gets one message: who, the reason, no mark against them, and no answer button", async () => {
    const now = clock();
    const transport = new FakeTransport();

    // whatever the sample queued is delivered first, so what follows is only the removal
    await deliver(transport, now);
    const before = sentTo(transport, quill.discordId).length;

    await removeFromRaid(
      await raidById(barrow.id),
      { id: vexa.id, displayName: "Vexa" },
      quill.characterId,
      "Two warlocks is one too many tonight",
      now
    );
    await deliver(transport, now);

    const sent = sentTo(transport, quill.discordId).slice(before);
    const notice = must(
      sent.find((entry) => entry.via === "send"),
      "the removal notice"
    ).message;

    expect(sent.filter((entry) => entry.via === "send").length).toBe(1);
    expect(notice.content).toContain(
      "Vexa removed you from **The Barrow Deeps**"
    );
    expect(notice.content).toContain(
      'Reason: "Two warlocks is one too many tonight"'
    );
    expect(notice.content).toContain(
      "It does not count against your record. Only a leader can add you back."
    );
    expect(actionIds(notice)).toEqual([]);
    expect(labels(notice)).toEqual(["Open the raid"]);
    expect(notice.card?.note).toContain("Vexa removed you from this raid");
    expect(notice.card?.lines).toContainEqual({
      label: "Reason",
      value: "Two warlocks is one too many tonight",
    });
  });

  test("a yes on an old button changes nothing and shows the same card", async () => {
    const now = clock();
    const transport = new FakeTransport();
    const bot = createBot({ transport, site: SITE, now: () => now });

    await bot.onInbound({
      type: "button",
      interactionId: "i-removed",
      token: "tok",
      discordUserId: quill.discordId,
      channelId: `dm-${quill.discordId}`,
      messageId: "m",
      customId: cid("st", barrow.id, "in"),
    });

    const reply = must(transport.lastResponse(), "the reply").reply;

    expect(reply.mode).toBe("update");
    expect(reply.message.content).toContain("Vexa removed you from");
    expect(actionIds(reply.message)).toEqual([]);
    expect(await answerOf(quill.id)).toBe("out");
  });

  test("added back, the player is told who did it and has their card with its buttons again", async () => {
    const now = clock();
    const transport = new FakeTransport();

    await deliver(transport, now);
    await addBackToRaid(
      await raidById(barrow.id),
      { id: vexa.id, displayName: "Vexa" },
      quill.characterId,
      now
    );
    await deliver(transport, now);

    const notice = must(
      sentTo(transport, quill.discordId).find((entry) => entry.via === "send"),
      "the add-back notice"
    ).message;

    expect(notice.content).toStartWith(
      "Vexa added you back to **The Barrow Deeps**."
    );
    expect(notice.content).not.toContain("removed you");
    expect(actionIds(notice)).toEqual([cid("st", barrow.id, "out")]);
    expect(await answerOf(quill.id)).toBe("in");
  });

  test("a removal undone before its message went out sends only the add-back", async () => {
    const now = clock();
    const transport = new FakeTransport();
    const actor = { id: vexa.id, displayName: "Vexa" };

    await deliver(transport, now);
    await removeFromRaid(
      await raidById(barrow.id),
      actor,
      quill.characterId,
      null,
      now
    );
    await addBackToRaid(
      await raidById(barrow.id),
      actor,
      quill.characterId,
      now
    );
    await deliver(transport, now);

    const texts = sentTo(transport, quill.discordId)
      .filter((entry) => entry.via === "send")
      .map((entry) => entry.message.content);

    expect(texts.length).toBe(1);
    expect(must(texts[0], "the one message")).toStartWith(
      "Vexa added you back to"
    );
  });
});
