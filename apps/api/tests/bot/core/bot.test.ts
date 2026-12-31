import { beforeAll, describe, expect, test } from "bun:test";
import {
  datesLeftThisWeek,
  setDayThisWeek,
} from "../../../src/api/availability";
import { closeCommunity, createCommunity } from "../../../src/api/communities";
import { runRoster } from "../../../src/api/lead";
import { createReplacementOffer, requestBoss } from "../../../src/api/loot";
import {
  announceRaid,
  announceReservesFinal,
  announceSpots,
  refreshCard,
  cancelRaid,
  restoreRaid,
  characterRows,
  raidById,
  type RaidRow,
} from "../../../src/api/raids";
import { createBot, sentAtOf } from "../../../src/bot/core/bot";
import { cid } from "../../../src/bot/core/custom-id";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import { FakeTransport } from "../../../src/clients/discord/discord-fake-transport";
import { TransportError } from "../../../src/clients/discord/discord-transport";
import { type IOutMessage } from "../../../src/clients/discord/discord-transport.types";
import { requireFirst } from "../../../src/lib/collections/require";
import { localParts, zonedToInstant } from "../../../src/lib/time/time";
import {
  and,
  db,
  desc,
  devSeed,
  eq,
  isNull,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";
import { Type } from "@sinclair/typebox";
import { type LogEntry } from "../../../src/clients/discord/discord-fake-transport";
import { Value } from "@sinclair/typebox/value";
import { sampleCommunity } from "../../helpers/sample";

const DAY = 86_400_000;

const CPH = "Europe/Copenhagen";

const SITE = "https://planner.test";

const midday = (y: number, m: number, d: number) =>
  zonedToInstant(CPH, y, m, d, 12);

async function userByName(name: string) {
  return db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
}

async function raidOf(key: string, status: "proposed" | "confirmed") {
  const [r] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, key),
        eq(schema.scheduledRaids.status, status)
      )
    );

  return r;
}

// A fixed clock: midday two days before the raid, so the raid is over a day away and the night is quiet.
const clockBefore = (r: RaidRow) => {
  const d = new Date(r.startsAt.getTime() - 2 * DAY);

  return midday(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

function botAt(now: number) {
  const transport = new FakeTransport();
  const bot = createBot({ transport, site: SITE, now: () => now });

  return { bot, transport, now };
}

const press = (
  bot: ReturnType<typeof botAt>["bot"],
  discordUserId: string,
  customId: string
): Promise<void> =>
  bot.onInbound({
    type: "button",
    interactionId: `i-${Math.random()}`,
    token: "tok",
    discordUserId,
    channelId: `dm-${discordUserId}`,
    messageId: "m",
    customId,
  });

const command = (
  bot: ReturnType<typeof botAt>["bot"],
  discordUserId: string,
  name: string
) =>
  bot.onInbound({
    type: "command",
    interactionId: `c-${Math.random()}`,
    token: "tok",
    discordUserId,
    channelId: `dm-${discordUserId}`,
    name,
  });

const ids = (m: IOutMessage) =>
  m.rows.flat().flatMap((b) => (b.kind === "action" ? [b.id] : []));

const outboxFor = (userId: string, kind: string) =>
  db()
    .select()
    .from(schema.outbox)
    .where(and(eq(schema.outbox.userId, userId), eq(schema.outbox.kind, kind)));

// Delivery at a fixed clock. Unsent rows are made due first: rows get their due time from the database clock.
async function runAt(now: number, transport: FakeTransport, batch = 500) {
  await db()
    .update(schema.outbox)
    .set({ nextAttemptAt: new Date(0) })
    .where(isNull(schema.outbox.sentAt));

  return runOutboxOnce(
    { transport, site: SITE, now: () => now, dmChannels: new Map() },
    batch
  );
}

let barrow: RaidRow;

let member: { id: string; discordId: string; name: string };

let leader: { id: string; discordId: string; name: string };

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  barrow = must(await raidOf("barrow-deeps", "confirmed"), "the Barrow raid");
  // a real roster run, so the decision record has the shape the planner writes
  await runRoster(barrow);
  const [q] = await userByName("Quill");
  const [v] = await userByName("Vexa");

  member = {
    id: must(q, "q").id,
    discordId: must(q, "q").discordId,
    name: must(q, "q").displayName,
  };
  leader = {
    id: must(v, "v").id,
    discordId: must(v, "v").discordId,
    name: must(v, "v").displayName,
  };
});

// The number of rows, and the rows' first one, for the reads the tests make.
const countOf = (rows: readonly unknown[]) => rows.length;

type ISentEntry = Extract<LogEntry, { via: "send" | "edit" }>;

// The candidates a roster decision record holds, as the planner writes them.
const CandidatesRecord = Type.Object({
  candidates: Type.Array(Type.Object({ id: Type.String() })),
});

const SAMPLE_COMMUNITY_LABEL = "(await sampleCommunity())";
const LAST_REPLY = "the last reply";
const FIRST_ROW = "the first row";
const RAID_CONFIRMED = "raid-confirmed";

describe("who is pressing", () => {
  test("a Discord user we do not know gets the sign-in reply and changes nothing", async () => {
    const { bot, transport, now } = botAt(clockBefore(barrow));
    const before = await db().select().from(schema.raidAnswers);

    await press(bot, "unknown-discord-id", cid("st", barrow.id, "out"));
    const r = must(transport.lastResponse(), LAST_REPLY);

    expect(r.reply.mode).toBe("update");
    expect(r.reply.message.content).toContain(
      "I don't know this Discord account"
    );
    expect(
      must(r.reply.message.rows[0], "r.reply.message.rows[0]")[0]
    ).toMatchObject({
      kind: "link",
      url: SITE,
    });
    expect(countOf(await db().select().from(schema.raidAnswers))).toBe(
      before.length
    );
    expect(now).toBeGreaterThan(0);
  });

  test("a button that does not parse is told it is out of date", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await press(bot, member.discordId, "ZZ?bad");
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("no longer open");
  });
});

describe("standing from the buttons", () => {
  test("out, then back in: the answer is saved and the button offers the other one", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await press(bot, member.discordId, cid("st", barrow.id, "out"));
    let r = must(transport.lastResponse(), LAST_REPLY);

    expect(r.reply.message.content).toContain("You said you can't make");
    expect(ids(r.reply.message)).toEqual([
      cid("st", barrow.id, "in"),
      cid("st", barrow.id, "maybe"),
    ]);
    const [row] = await db()
      .select()
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, barrow.id),
          eq(schema.raidAnswers.userId, member.id)
        )
      );

    expect(must(row, "row").answer).toBe("out");
    await press(bot, member.discordId, cid("st", barrow.id, "in"));
    r = must(transport.lastResponse(), LAST_REPLY);
    // the same message is the card again: Barrow Deeps is settled in the sample, so it says where the player stands
    expect(r.reply.message.content).toMatch(
      /You have a spot|You are on standby/
    );
    const [again] = await db()
      .select()
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, barrow.id),
          eq(schema.raidAnswers.userId, member.id)
        )
      );

    expect(must(again, "again").answer).toBe("in");
  });

  test("tentative: saved as a yes that is not sure, and a sure yes after it clears the mark", async () => {
    const { bot } = botAt(clockBefore(barrow));
    const mine = () =>
      db()
        .select()
        .from(schema.raidAnswers)
        .where(
          and(
            eq(schema.raidAnswers.raidId, barrow.id),
            eq(schema.raidAnswers.userId, member.id)
          )
        );

    // from a no, a tentative yes is taken as given
    await press(bot, member.discordId, cid("st", barrow.id, "out"));
    await press(bot, member.discordId, cid("st", barrow.id, "maybe"));
    const [maybe] = await mine();

    expect(must(maybe, "maybe").answer).toBe("in");
    expect(must(maybe, "maybe").tentative).toBe(true);

    // taking a tentative yes back is never a late cancel
    await press(bot, member.discordId, cid("st", barrow.id, "out"));
    const [out] = await mine();

    expect(must(out, "out").answer).toBe("out");
    expect(must(out, "out").tentative).toBe(false);
    expect(must(out, "out").lateCancel).toBe(false);

    await press(bot, member.discordId, cid("st", barrow.id, "maybe"));
    await press(bot, member.discordId, cid("st", barrow.id, "in"));
    const [sure] = await mine();

    expect(must(sure, "sure").answer).toBe("in");
    expect(must(sure, "sure").tentative).toBe(false);

    // Barrow Deeps is settled in the sample: a sure yes there cannot be softened, or it would dodge the late cancel
    await press(bot, member.discordId, cid("st", barrow.id, "maybe"));
    const [still] = await mine();

    expect(must(still, "still").tentative).toBe(false);
  });

  test("a press on a raid that is gone is refused", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await press(
      bot,
      member.discordId,
      cid("st", "00000000-0000-4000-8000-000000000000", "in")
    );
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("that raid is gone");
  });
});

describe("a short line-up: nothing is decided on Discord", () => {
  test("the go-ahead button of an older notice changes nothing and says the raid stays on", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const [before] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow.id));

    await press(bot, leader.discordId, cid("sh", barrow.id, "go"));
    const r = must(transport.lastResponse(), LAST_REPLY);

    expect(r.reply.message.content).toContain(
      "stays on unless a leader cancels it."
    );
    expect(ids(r.reply.message)).toEqual([]);
    const [after] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow.id));

    expect(after).toEqual(must(before, "the raid"));
  });

  test("a notice queued with the old deadline wording never goes out with it", async () => {
    const { transport, now } = botAt(clockBefore(barrow));
    const [queued] = await db()
      .insert(schema.outbox)
      .values({
        userId: leader.id,
        kind: "raid-short",
        raidId: barrow.id,
        text: "Barrow Deeps is short: 2 tanks short. Go ahead anyway or call it off by Mon 18:00. With no choice the players are released.",
      })
      .returning({ id: schema.outbox.id });

    await runAt(now, transport);
    const [row] = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.id, must(queued, "the queued notice").id));

    expect(must(row, "the notice").sentAt).not.toBeNull();
    const sent = transport.log.flatMap((entry) =>
      entry.via === "send" && entry.discordUserId === leader.discordId
        ? [entry.message]
        : []
    );

    for (const message of sent) {
      expect(message.content).not.toContain("call it off by");
      expect(ids(message)).not.toContain(cid("sh", barrow.id, "go"));
    }
  });
});

describe("boss requests: only a leader decides", () => {
  test("a member cannot approve; a leader can, and the player hears the answer", async () => {
    const [boss1] = await db()
      .select()
      .from(schema.bosses)
      .where(
        and(
          eq(schema.bosses.raidKey, barrow.raidKey),
          eq(schema.bosses.position, 1)
        )
      );
    const [out] = await db()
      .select({ characterId: schema.planEntries.characterId })
      .from(schema.planEntries)
      .where(
        and(
          eq(schema.planEntries.raidId, barrow.id),
          eq(schema.planEntries.bossId, must(boss1, "boss1").id),
          eq(schema.planEntries.role, "out")
        )
      );

    expect(out).toBeDefined();
    const requester = requireFirst(
      await characterRows(
        must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
        [must(out, "out").characterId]
      ),
      FIRST_ROW
    );
    const { id } = await requestBoss(must(requester, "requester"), barrow, 1);
    const { bot, transport } = botAt(clockBefore(barrow));

    await press(bot, member.discordId, cid("br", id, "y"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Only leaders");
    const [still] = await db()
      .select()
      .from(schema.bossRequests)
      .where(eq(schema.bossRequests.id, id));

    expect(must(still, "still").status).toBe("open");

    await press(bot, leader.discordId, cid("br", id, "y"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Approved");
    const [done] = await db()
      .select()
      .from(schema.bossRequests)
      .where(eq(schema.bossRequests.id, id));

    expect(must(done, "done").status).toBe("approved");
    const answers = await outboxFor(
      must(requester, "requester").userId,
      "boss-request-answer"
    );

    expect(answers.length).toBe(1);
    expect(must(answers[0], "answers[0]").text).toContain("approved");
  });

  test("pressing an already decided request is refused as no longer open", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const [req] = await db()
      .select()
      .from(schema.bossRequests)
      .where(
        and(
          eq(schema.bossRequests.raidId, barrow.id),
          eq(schema.bossRequests.status, "approved")
        )
      );

    await press(bot, leader.discordId, cid("br", must(req, "req").id, "n"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("no longer open");
  });
});

describe("slash commands", () => {
  test("/help lists the commands and gives buttons", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await command(bot, member.discordId, "help");
    const r = must(transport.lastResponse(), LAST_REPLY);

    expect(r.reply.mode).toBe("new");
    expect(r.reply.message.content).toContain("/raids");
    expect(ids(r.reply.message)).toEqual(["cm:raids", "cm:status", "cm:times"]);
  });

  test("/raids shows the planned raids with the player's standing", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await command(bot, member.discordId, "raids");
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Planned raids:");
  });

  test("/why explains the roster for a player on it, with the numbers", async () => {
    const [decision] = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.kind, "roster"),
          eq(schema.decisions.raidId, barrow.id)
        )
      )
      .orderBy(desc(schema.decisions.createdAt))
      .limit(1);
    const decisionRecord: unknown = must(decision, "decision").record;
    const candidateId = must(
      Value.Check(CandidatesRecord, decisionRecord)
        ? decisionRecord.candidates.at(0)
        : undefined,
      "the first candidate of the decision"
    ).id;
    const [owner] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, candidateId));
    const [user] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, must(owner, "owner").userId));
    const { bot, transport } = botAt(clockBefore(barrow));

    await command(bot, must(user, "user").discordId, "why");
    const text = must(transport.lastResponse(), LAST_REPLY).reply.message
      .content;

    expect(text).toMatch(
      /Sits out \d+ of \d+ bosses|Benched for|Plays every boss/
    );
    expect(text).toMatch(
      /play (and swap between bosses )?for \d+ spots|play and swap between bosses/
    );
  });

  test("a command from an unknown user gets the sign-in reply", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await command(bot, "nobody", "raids");
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("I don't know this Discord account");
  });
});

describe("typed text", () => {
  test("typed text gets buttons and saves nothing", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const before = await db().select().from(schema.availabilityOverrides);

    await bot.onInbound({
      type: "text",
      discordUserId: member.discordId,
      channelId: `dm-${member.discordId}`,
      messageId: "m",
      content: "can't thursday",
    });
    const sent = must(transport.log.at(-1), "the last message");

    expect(sent.via).toBe("send");
    expect(sent.via === "send" && sent.message.content).toContain(
      "I work with buttons for now"
    );
    expect(
      countOf(await db().select().from(schema.availabilityOverrides))
    ).toBe(before.length);
  });
});

describe("weekly check: one week only", () => {
  test("change a day through the pickers, then the hours are written for that day only", async () => {
    const { bot, transport, now } = botAt(clockBefore(barrow));

    await queueWeekly();
    await runAt(now, transport);
    const check = transport
      .messagesFor(member.discordId)
      .find((m) => m.content.includes("Weekly check"));

    expect(check).toBeDefined();

    await press(bot, member.discordId, cid("wk", "change"));
    const picker = must(transport.lastResponse(), LAST_REPLY).reply.message;
    const dayId = must(
      ids(picker).find((id) => id.startsWith("wd:")),
      "a day button"
    );
    const date = dayId.split(":")[1];

    await press(bot, member.discordId, dayId);
    await press(bot, member.discordId, cid("wf", must(date, "date"), "1900"));
    expect(
      ids(must(transport.lastResponse(), LAST_REPLY).reply.message)
    ).toContain(cid("wu", must(date, "date"), "1900", "2100"));
    await press(
      bot,
      member.discordId,
      cid("wu", must(date, "date"), "1900", "2100")
    );
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("This week only");

    const [y, m, d] = must(date, "date").split("-").map(Number);
    const dayStart = zonedToInstant(
      CPH,
      must(y, "y"),
      must(m, "m"),
      must(d, "d"),
      0
    );
    const dayEnd = zonedToInstant(
      CPH,
      must(y, "y"),
      must(m, "m"),
      must(d, "d"),
      24
    );
    const rows = await db()
      .select()
      .from(schema.availabilityOverrides)
      .where(and(eq(schema.availabilityOverrides.userId, member.id)));
    const today = rows.filter(
      (r) => r.startsAt.getTime() >= dayStart && r.startsAt.getTime() < dayEnd
    );

    expect(today.length).toBe(2);
    const added = must(
      today.find((day) => day.available),
      "an available day"
    );

    expect(localParts(CPH, added.startsAt.getTime()).hour).toBe(19);
    expect(localParts(CPH, added.endsAt.getTime()).hour).toBe(21);
  });

  test("a time on the quarter hour is saved to the minute, past midnight too", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const date = must(datesLeftThisWeek(CPH, clockBefore(barrow))[0], "date");

    await press(bot, member.discordId, cid("wu", date, "2230", "2515"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("22:30 to 01:15");
    const rows = await db()
      .select()
      .from(schema.availabilityOverrides)
      .where(
        and(
          eq(schema.availabilityOverrides.userId, member.id),
          eq(schema.availabilityOverrides.available, true)
        )
      );
    const saved = must(rows.at(-1), "the saved change");
    const start = localParts(CPH, saved.startsAt.getTime());
    const end = localParts(CPH, saved.endsAt.getTime());

    expect([start.hour, start.minute]).toEqual([22, 30]);
    expect([end.hour, end.minute]).toEqual([1, 15]);
    expect(saved.endsAt.getTime() - saved.startsAt.getTime()).toBe(
      165 * 60_000
    );
  });

  test("the end picker moves the start or the end times to another quarter, and refuses anything else", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const date = must(datesLeftThisWeek(CPH, clockBefore(barrow))[0], "date");

    await press(bot, member.discordId, cid("wf", date, "2000"));
    const first = must(transport.lastResponse(), LAST_REPLY).reply.message;

    expect(ids(first)).toContain(cid("wf", date, "2030"));
    expect(ids(first)).toContain(cid("wf", date, "2000", 30));

    // "From 20:30": the end times follow the new start
    await press(bot, member.discordId, cid("wf", date, "2030"));
    const fromHalf = must(transport.lastResponse(), LAST_REPLY).reply.message;

    expect(fromHalf.content).toContain("from 20:30");
    expect(ids(fromHalf)).toContain(cid("wu", date, "2030", "2130"));

    // "Until :00" from 20:30: whole hours, the first at least an hour on
    await press(bot, member.discordId, cid("wf", date, "2030", 0));
    const onHour = must(transport.lastResponse(), LAST_REPLY).reply.message;

    expect(ids(onHour)).toContain(cid("wu", date, "2030", "2200"));
    expect(ids(onHour)).not.toContain(cid("wu", date, "2030", "2100"));

    await press(bot, member.discordId, cid("wf", date, "2030", 20));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("out of date");
  });

  test("a button sent before quarter hours, with whole hours, still saves", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const date = must(datesLeftThisWeek(CPH, clockBefore(barrow))[0], "date");

    await press(bot, member.discordId, cid("wu", date, 19, 21));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("19:00 to 21:00");
  });

  test("a time off the quarter hour, or with no such minute, is out of date", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));
    const date = must(datesLeftThisWeek(CPH, clockBefore(barrow))[0], "date");

    for (const [from, until] of [
      ["2210", "2300"],
      ["2200", "2275"],
      ["2200", "2800"],
      ["2300", "2200"],
    ]) {
      await press(
        bot,
        member.discordId,
        cid("wu", date, must(from, "from"), must(until, "until"))
      );
      expect(
        must(transport.lastResponse(), LAST_REPLY).reply.message.content
      ).not.toContain("Saved for");
    }
  });

  test("not free that day writes one removal and nothing else", async () => {
    const { bot, transport, now } = botAt(clockBefore(barrow));
    const date = datesLeftThisWeek(CPH, clockBefore(barrow))[0];

    await setDayThisWeek(member.id, CPH, must(date, "date"), 1080, 1200); // a prior change for that day, to be replaced
    await press(bot, member.discordId, cid("wn", must(date, "date")));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("not free");
    const [y, m, d] = must(date, "date").split("-").map(Number);
    const rows = await db()
      .select()
      .from(schema.availabilityOverrides)
      .where(eq(schema.availabilityOverrides.userId, member.id));
    const today = rows.filter(
      (r) =>
        r.startsAt.getTime() >=
          zonedToInstant(CPH, must(y, "y"), must(m, "m"), must(d, "d"), 0) &&
        r.startsAt.getTime() <
          zonedToInstant(CPH, must(y, "y"), must(m, "m"), must(d, "d"), 24)
    );

    expect(today.length).toBe(1);
    expect(must(today[0], "today[0]").available).toBe(false);
    expect(now).toBeGreaterThan(0);
  });

  test("a day that is not left this week is refused", async () => {
    const { bot, transport } = botAt(clockBefore(barrow));

    await press(bot, member.discordId, cid("wd", "2000-01-01"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("not left this week");
  });
});

async function queueWeekly() {
  const { runWeeklyCheckFor } = await import("../../../src/queues/weekly");
  const users = await db()
    .selectDistinct({ userId: schema.usualQuarters.userId })
    .from(schema.usualQuarters);

  for (const u of users) {
    await runWeeklyCheckFor(u.userId);
  }
}

describe("replacement offers", () => {
  test("take it once; a second press is no longer open", async () => {
    const now = clockBefore(barrow);
    const [char] = await characterRows(
      must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
      [
        must(
          requireFirst(
            await db()
              .select()
              .from(schema.characters)
              .where(eq(schema.characters.userId, member.id)),
            FIRST_ROW
          ),
          "(\n        await db()\n          .select()\n          .from(schema.characters)\n          .where(eq(schema.characters.userId, member.id))\n      )[0]"
        ).id,
      ]
    );
    const offer = await createReplacementOffer(
      barrow,
      must(char, "char"),
      "Melee",
      now
    );
    const { bot, transport } = botAt(now);

    await runAt(now, transport);
    const sent = transport
      .messagesFor(member.discordId)
      .find((m) => m.content.includes("A spot opened"));

    expect(sent).toBeDefined();
    const offerId = must(
      ids(must(sent, "the sent message"))[0],
      "the offer button"
    ).split(":")[1];

    expect(offerId).toBe(offer.id);

    await press(bot, member.discordId, cid("ro", offer.id, "take"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("You took a spot");
    const [roster] = await db()
      .select()
      .from(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, barrow.id),
          eq(schema.raidRoster.characterId, must(char, "char").id)
        )
      );

    expect(must(roster, "roster").benched).toBe(false);
    await press(bot, member.discordId, cid("ro", offer.id, "take"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("no longer open");
  });

  test("an offer the player is not for is refused", async () => {
    const now = clockBefore(barrow);
    const [other] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, leader.id));
    const offer = await createReplacementOffer(
      barrow,
      must(
        requireFirst(
          await characterRows(
            must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
            [must(other, "other").id]
          ),
          FIRST_ROW
        ),
        "(await characterRows((await sampleCommunity()).id, [other.id]))[0]"
      ),
      "Tank",
      now
    );
    const { bot, transport } = botAt(now);

    await press(bot, member.discordId, cid("ro", offer.id, "pass"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("for someone else");
  });

  test("an offer that runs out is closed, and its message is edited to say so", async () => {
    const now = clockBefore(barrow);
    const [ch] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, member.id));
    const offer = await createReplacementOffer(
      barrow,
      must(
        requireFirst(
          await characterRows(
            must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
            [must(ch, "ch").id]
          ),
          FIRST_ROW
        ),
        "(await characterRows((await sampleCommunity()).id, [ch.id]))[0]"
      ),
      "Healer",
      now
    );
    const first = botAt(now);

    await runAt(now, first.transport);
    const later = now + 5 * 3_600_000; // past the four-hour window
    const second = botAt(later);

    await runAt(later, second.transport);
    const edit = second.transport.log.find((e) => e.via === "edit");

    expect(edit).toBeDefined();
    expect(edit?.via === "edit" && edit.message.content).toContain("closed");
    const [row] = await db()
      .select()
      .from(schema.spotOffers)
      .where(eq(schema.spotOffers.id, offer.id));

    expect(must(row, "row").status).toBe("expired");
  });

  test("a press after the window is refused and the offer is closed", async () => {
    const now = clockBefore(barrow);
    const [ch] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, member.id));
    const offer = await createReplacementOffer(
      barrow,
      must(
        requireFirst(
          await characterRows(
            must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
            [must(ch, "ch").id]
          ),
          FIRST_ROW
        ),
        "(await characterRows((await sampleCommunity()).id, [ch.id]))[0]"
      ),
      "Healer",
      now
    );
    const { bot, transport } = botAt(now + 5 * 3_600_000);

    await press(bot, member.discordId, cid("ro", offer.id, "take"));
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("no longer open");
    const [row] = await db()
      .select()
      .from(schema.spotOffers)
      .where(eq(schema.spotOffers.id, offer.id));

    expect(must(row, "row").status).toBe("expired");
  });
});

describe("outbox delivery", () => {
  test("a failed send is retried after its delay and then sent", async () => {
    const now = clockBefore(barrow);

    await announceRaid(barrow, RAID_CONFIRMED);
    const transport = new FakeTransport();

    transport.failSends = [new Error("network down")];
    await runAt(now, transport, 50);
    const failed = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, RAID_CONFIRMED))
      .then((rows) => rows.filter((r) => r.lastError === "network down"));

    expect(failed.length).toBe(1);
    expect(must(failed[0], "failed[0]").sentAt).toBeNull();
    expect(must(failed[0], "failed[0]").attempts).toBe(1);
    expect(
      must(failed[0], "failed[0]").nextAttemptAt.getTime()
    ).toBeGreaterThan(now);

    await runAt(now + 3_600_000, transport, 50);
    const [after] = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.id, must(failed[0], "failed[0]").id));

    expect(must(after, "after").sentAt).not.toBeNull();
  });

  test("the player blocking the bot is a permanent failure: no retry", async () => {
    const now = clockBefore(barrow);

    await announceRaid(barrow, RAID_CONFIRMED);
    const transport = new FakeTransport();

    transport.failDms = [new TransportError(403, 50007, "cannot DM")];
    await runAt(now, transport, 500);
    const failed = await db()
      .select()
      .from(schema.outbox)
      .then((rows) =>
        rows.filter((r) => r.failedAt !== null && r.lastError === "cannot DM")
      );

    expect(failed.length).toBeGreaterThanOrEqual(1);
    expect(must(failed[0], "failed[0]").attempts).toBe(1);
    // Discord's own code is kept with the failure, so reasons can be told apart
    expect(must(failed[0], "failed[0]").discordErrorCode).toBe(50007);
  });

  test("night: a reminder waits for the morning; a replacement for a raid that starts today is sent", async () => {
    const raidRow = requireFirst(
      await db()
        .insert(schema.scheduledRaids)
        .values({
          communityId: must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
          raidKey: "hyjal-summit",
          startsAt: new Date(zonedToInstant(CPH, 2026, 12, 23, 23, 45)),
          lengthHours: 2,
          status: "proposed",
          leaderUserId: leader.id,
          reserveLimit: 2,
        })
        .returning(),
      "raidRow"
    );
    const raid = await raidById(must(raidRow, "raidRow").id);
    const night = zonedToInstant(CPH, 2026, 12, 23, 22, 30);
    const [ch] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, member.id));
    const reminder = requireFirst(
      await db()
        .insert(schema.outbox)
        .values({
          userId: member.id,
          kind: "reminder-24h",
          text: "x",
          raidId: must(raidRow, "raidRow").id,
        })
        .returning(),
      "reminder"
    );
    const offer = await createReplacementOffer(
      raid,
      must(
        requireFirst(
          await characterRows(
            must(await sampleCommunity(), SAMPLE_COMMUNITY_LABEL).id,
            [must(ch, "ch").id]
          ),
          FIRST_ROW
        ),
        "(await characterRows((await sampleCommunity()).id, [ch.id]))[0]"
      ),
      "Healer",
      night
    );

    const transport = new FakeTransport();

    await runAt(night, transport, 500);
    const [waiting] = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.id, must(reminder, "reminder").id));

    expect(must(waiting, "waiting").sentAt).toBeNull();
    expect(must(waiting, "waiting").attempts).toBe(0);
    const morning = localParts(
      CPH,
      must(waiting, "waiting").nextAttemptAt.getTime()
    );

    expect([morning.day, morning.hour]).toEqual([24, 8]);
    expect(
      transport
        .messagesFor(member.discordId)
        .some((m) => m.content.includes("A spot opened"))
    ).toBe(true);
    expect(offer.id).toBeTruthy();
  });

  test("a reminder that lands beside the place message is not sent: the two say the same thing", async () => {
    const { transport, now } = botAt(clockBefore(barrow));
    const queue = async (kind: string, sentAt: Date | null) =>
      must(
        requireFirst(
          await db()
            .insert(schema.outbox)
            .values({
              userId: member.id,
              kind,
              text: "x",
              raidId: barrow.id,
              sentAt,
            })
            .returning(),
          kind
        ),
        kind
      );
    const noteOf = async (id: string) =>
      must(
        requireFirst(
          await db()
            .select()
            .from(schema.outbox)
            .where(eq(schema.outbox.id, id)),
          "row"
        ),
        "row"
      ).lastError;

    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    // the place went out a minute ago (both were held through the night and let go together)
    await queue("spot-offer", new Date(now - 60_000));
    const beside = await queue("reminder-24h", null);

    await runAt(now, transport);
    expect(await noteOf(beside.id)).toBe("skipped: the place message says it");

    // hours later the reminder is news again
    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    await queue("spot-offer", new Date(now - 4 * 3_600_000));
    const later = await queue("reminder-1h", null);

    await runAt(now, transport);
    expect(await noteOf(later.id)).not.toBe(
      "skipped: the place message says it"
    );
  });

  test("reserves lock: a locked raid sends each rostered player their final picks", async () => {
    const raidRow = requireFirst(
      await db()
        .update(schema.scheduledRaids)
        .set({ reservesLock: "locked" })
        .where(eq(schema.scheduledRaids.id, barrow.id))
        .returning(),
      "raidRow"
    );
    const raid = await raidById(must(raidRow, "raidRow").id);
    const now = midday(2026, 12, 23);
    const res = await announceReservesFinal(raid, now);

    expect(res.sent).toBeGreaterThan(0);
    const transport = new FakeTransport();

    await runAt(now, transport, 500);
    expect(
      transport.log.some(
        (e) => e.via === "send" && e.message.content.includes("are locked")
      )
    ).toBe(true);
    await db()
      .update(schema.scheduledRaids)
      .set({ reservesLock: null })
      .where(eq(schema.scheduledRaids.id, barrow.id));
  });
});

describe("attendance", () => {
  test("after the raid, a rostered player says they were there; a leader's mark is not overwritten", async () => {
    const [rostered] = await db()
      .select()
      .from(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, barrow.id),
          eq(schema.raidRoster.benched, false)
        )
      );
    const [owner] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, must(rostered, "rostered").characterId));
    const afterRaid = barrow.startsAt.getTime() + 3 * 3_600_000;
    const { bot, transport } = botAt(afterRaid);
    const user = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, must(owner, "owner").userId));

    await press(
      bot,
      must(user[0], "user[0]").discordId,
      cid("at", barrow.id, "y")
    );
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Recorded: you attended");
    const [rec] = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(
        and(
          eq(schema.attendanceRecords.raidId, barrow.id),
          eq(schema.attendanceRecords.characterId, must(owner, "owner").id)
        )
      );

    expect(must(rec, "rec").result).toBe("attended");

    const others = await db()
      .select()
      .from(schema.raidRoster)
      .where(
        and(
          eq(schema.raidRoster.raidId, barrow.id),
          eq(schema.raidRoster.benched, false)
        )
      );
    const second = must(
      others.find((row) => row.characterId !== must(owner, "owner").id),
      "a second rostered player"
    );
    const [secondChar] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, second.characterId));
    const [secondUser] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, must(secondChar, "secondChar").userId));

    await db()
      .insert(schema.attendanceRecords)
      .values({
        raidId: barrow.id,
        characterId: must(secondChar, "secondChar").id,
        result: "late",
        markedByUserId: leader.id,
      });
    await press(
      bot,
      must(secondUser, "secondUser").discordId,
      cid("at", barrow.id, "n")
    );
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("a leader already recorded this");
    const [kept] = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(
        and(
          eq(schema.attendanceRecords.raidId, barrow.id),
          eq(
            schema.attendanceRecords.characterId,
            must(secondChar, "secondChar").id
          )
        )
      );

    expect(must(kept, "kept").result).toBe("late");
  });
});

describe("the bot is wired to the job outbox", () => {
  test("a raid announced to every player is one DM each, with the right button", async () => {
    const now = clockBefore(barrow);

    await announceRaid(barrow, RAID_CONFIRMED);
    const { bot, transport } = botAt(now);

    await runAt(now, transport, 500);
    // Quill said yes already, so the announcement is their card for the raid, not an invitation
    const quill = transport
      .messagesFor(member.discordId)
      .find((m) => m.content.includes("The Barrow Deeps"));

    expect(quill).toBeDefined();
    expect(ids(must(quill, "quill")).some((i) => i.startsWith("st:"))).toBe(
      true
    );
    expect(bot).toBeDefined();
  });
});

const cardOf = async (userId: string) =>
  requireFirst(
    await db()
      .select()
      .from(schema.raidCards)
      .where(
        and(
          eq(schema.raidCards.raidId, barrow.id),
          eq(schema.raidCards.userId, userId)
        )
      ),
    FIRST_ROW
  );

// M4: one card per raid per player, always saying where they stand.
describe("the raid card", () => {
  test("news replaces the card and takes the old one away; a change the player made edits it where it is", async () => {
    const { transport, now } = botAt(clockBefore(barrow));

    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    await db()
      .delete(schema.raidCards)
      .where(eq(schema.raidCards.raidId, barrow.id));
    await announceRaid(barrow, RAID_CONFIRMED);
    await runAt(now, transport);
    const first = await cardOf(member.id);

    expect(first).toBeDefined();
    // the line-up settles: everyone on it hears their place, in a new message that replaces the card
    await announceSpots(barrow);
    await runAt(now, transport);
    const second = await cardOf(member.id);

    expect(must(second, "second").messageId).not.toBe(
      must(first, "first").messageId
    );
    expect(transport.removed).toContain(
      `${must(first, "first").channelId}/${must(first, "first").messageId}`
    );
    // a change made on the website brings the same message up to date, without a new one
    const sends = transport.log.filter(
      (e) => e.via === "send" && e.discordUserId === member.discordId
    ).length;

    await refreshCard(barrow.id, member.id);
    await runAt(now, transport);
    expect(
      transport.log.filter(
        (e) => e.via === "send" && e.discordUserId === member.discordId
      ).length
    ).toBe(sends);
    const edit = must(
      transport.log.findLast(
        (entry) =>
          entry.via === "edit" && entry.discordUserId === member.discordId
      ),
      "the last edit"
    );

    expect(edit.via === "edit" && edit.messageId).toBe(
      must(second, "second").messageId
    );
  });

  test("everyone on a settled line-up is told: a place or standby", async () => {
    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    await announceSpots(barrow);
    const roster = await db()
      .select({
        userId: schema.characters.userId,
        benched: schema.raidRoster.benched,
      })
      .from(schema.raidRoster)
      .innerJoin(
        schema.characters,
        eq(schema.characters.id, schema.raidRoster.characterId)
      )
      .where(eq(schema.raidRoster.raidId, barrow.id));
    const told = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.raidId, barrow.id));

    expect(told.length).toBe(roster.length);

    for (const r of roster) {
      expect(
        must(
          told.find((message) => message.userId === r.userId),
          "the message"
        ).kind
      ).toBe(r.benched ? "raid-standby" : "spot-offer");
    }
  });

  test("/messages stops the bot writing, leaders see who cannot be reached, and the same command turns it back on", async () => {
    const { bot, transport, now } = botAt(clockBefore(barrow));

    await command(bot, member.discordId, "messages");
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Messages are off");
    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    await announceSpots(barrow);
    await runAt(now, transport);
    expect(
      transport.log.some(
        (e) => e.via === "send" && e.discordUserId === member.discordId
      )
    ).toBe(false);
    const [row] = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, barrow.id),
          eq(schema.outbox.userId, member.id)
        )
      );

    expect(must(row, "row").lastError).toBe("skipped: messages off");
    const [u] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, member.id));

    expect(must(u, "u").messagesOff).toBe(true);
    await command(bot, member.discordId, "messages");
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("Messages are on again");
  });
});

// M6: a button from before the raid was moved does not answer for the new evening.
describe("a moved raid", () => {
  test("only the latest news about a raid goes out, and a cancelled raid's question is taken back where it is", async () => {
    const { transport, now } = botAt(clockBefore(barrow));
    const sendsTo = (discordId: string) =>
      transport.log.filter(
        (entry) => entry.via === "send" && entry.discordUserId === discordId
      ).length;
    // the text of the last message sent or edited that matches
    const lastText = (
      via: "send" | "edit",
      match: (entry: ISentEntry) => boolean
    ): string =>
      transport.log.findLast(
        (entry): entry is ISentEntry =>
          entry.via !== "respond" && entry.via === via && match(entry)
      )?.message.content ?? "";

    await db().delete(schema.outbox).where(eq(schema.outbox.raidId, barrow.id));
    await db()
      .delete(schema.raidCards)
      .where(eq(schema.raidCards.raidId, barrow.id));
    // messages other tests left waiting are not this test's business: delivery here sends everything unsent
    await db()
      .update(schema.outbox)
      .set({ sentAt: new Date(now) })
      .where(isNull(schema.outbox.sentAt));
    // created and moved in one night: two announcements wait, one message arrives
    await announceRaid(barrow, RAID_CONFIRMED);
    await announceRaid(barrow, RAID_CONFIRMED);
    await runAt(now, transport);
    expect(sendsTo(member.discordId)).toBe(1);
    const skipped = await outboxFor(member.id, RAID_CONFIRMED).then((rows) =>
      rows.filter(
        (row) =>
          row.raidId === barrow.id &&
          row.lastError !== null &&
          row.lastError !== ""
      )
    );

    expect(skipped.map((r) => r.lastError)).toEqual([
      "skipped: newer news is queued",
    ]);
    // someone who holds the card and never signed up
    const chars = await characterRows(barrow.communityId);
    const yes = new Set(
      await db()
        .select()
        .from(schema.raidAnswers)
        .where(
          and(
            eq(schema.raidAnswers.raidId, barrow.id),
            eq(schema.raidAnswers.answer, "in")
          )
        )
        .then((rows) => rows.map((a) => a.userId))
    );
    const rostered = new Set(
      await db()
        .select()
        .from(schema.raidRoster)
        .where(eq(schema.raidRoster.raidId, barrow.id))
        .then((rows) => rows.map((r) => r.characterId))
    );
    const quiet = must(
      chars.find(
        (character) => !yes.has(character.userId) && !rostered.has(character.id)
      ),
      "a quiet character"
    );
    const [quietUser] = await db()
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, quiet.userId));
    const card = await cardOf(quiet.userId);

    expect(card).toBeDefined();
    const before = sendsTo(must(quietUser, "quietUser").discordId);

    // an announcement still waiting when the raid is cancelled never goes out
    await announceRaid(barrow, RAID_CONFIRMED);
    const [vexa] = await userByName("Vexa");
    const fresh = await raidById(barrow.id);
    const cancelled = await cancelRaid(
      fresh,
      { id: must(vexa, "Vexa").id, displayName: "Vexa" },
      now
    );

    await runAt(now, transport);
    expect(sendsTo(must(quietUser, "quietUser").discordId)).toBe(before);
    expect(
      lastText("edit", (e) => e.messageId === must(card, "card").messageId)
    ).toContain("was cancelled");
    // those who signed up get one notice, in words and in their own time
    expect(cancelled.told).toBeGreaterThan(0);
    const notice = await outboxFor(member.id, "raid-cancelled").then((rows) =>
      rows.find((r) => r.raidId === barrow.id)
    );

    if (notice) {
      expect(
        lastText("send", (e) => e.discordUserId === member.discordId)
      ).toContain("was cancelled by Vexa");
    }

    // restored: the question is back on the same message
    await restoreRaid(
      await raidById(barrow.id),
      { id: must(vexa, "Vexa").id, displayName: "Vexa" },
      now
    );
    await runAt(now, transport);
    expect(sendsTo(must(quietUser, "quietUser").discordId)).toBe(before);
    expect(
      lastText("edit", (e) => e.messageId === must(card, "card").messageId)
    ).not.toContain("was cancelled");
  });

  test("an old button changes nothing and shows the card as it is now; a cancelled raid takes no answers", async () => {
    const { bot, transport, now } = botAt(clockBefore(barrow));
    const snowflake = (ms: number) =>
      String((BigInt(ms) - 1_420_070_400_000n) << 22n);

    expect(sentAtOf(snowflake(now))).toBe(now);
    expect(sentAtOf("m")).toBeNull();
    await db()
      .update(schema.scheduledRaids)
      .set({ movedAt: new Date(now) })
      .where(eq(schema.scheduledRaids.id, barrow.id));

    const answerOf = async () => {
      const rows = await db()
        .select()
        .from(schema.raidAnswers)
        .where(
          and(
            eq(schema.raidAnswers.raidId, barrow.id),
            eq(schema.raidAnswers.userId, member.id)
          )
        );

      return rows.at(0)?.answer;
    };

    const before = await answerOf();
    const other = before === "in" ? "out" : "in";

    await bot.onInbound({
      type: "button",
      interactionId: "i-old",
      token: "tok",
      discordUserId: member.discordId,
      channelId: `dm-${member.discordId}`,
      messageId: snowflake(now - 3_600_000),
      customId: cid("st", barrow.id, other),
    });
    expect(await answerOf()).toBe(before);
    expect(must(transport.lastResponse(), LAST_REPLY).reply.mode).toBe(
      "update"
    );
    // a message sent after the move works as usual
    await bot.onInbound({
      type: "button",
      interactionId: "i-new",
      token: "tok",
      discordUserId: member.discordId,
      channelId: `dm-${member.discordId}`,
      messageId: snowflake(now + 60_000),
      customId: cid("st", barrow.id, other),
    });
    expect(await answerOf()).toBe(other);
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "cancelled" })
      .where(eq(schema.scheduledRaids.id, barrow.id));
    await press(
      bot,
      member.discordId,
      cid("st", barrow.id, before === "in" ? "in" : "out")
    );
    expect(
      must(transport.lastResponse(), LAST_REPLY).reply.message.content
    ).toContain("this raid was cancelled");
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "confirmed", movedAt: null })
      .where(eq(schema.scheduledRaids.id, barrow.id));
  });
});

// Typed messages: who the model is asked about, and how often.
describe("typed messages and the model", () => {
  test("the model hears only of the player's own communities, and is not asked past the limit", async () => {
    const now = clockBefore(barrow);
    const transport = new FakeTransport();
    const prompts: string[] = [];
    const reader = {
      read: ({ user }: { system: string; user: string }) => {
        prompts.push(user);

        return Promise.resolve({ kind: "not_understood" });
      },
    };
    const bot = createBot({ transport, site: SITE, now: () => now, reader });
    // a raid in a community the player is not in
    const [mendra] = await userByName("Mendra");
    const other = await createCommunity(
      must(mendra, "mendra").id,
      "Somewhere Else"
    );
    const foreign = requireFirst(
      await db()
        .insert(schema.scheduledRaids)
        .values({
          communityId: other.id,
          raidKey: "onyxias-lair",
          startsAt: new Date(now + 3 * DAY),
          lengthHours: 2,
          status: "confirmed",
          leaderUserId: must(mendra, "mendra").id,
          options: 1,
        })
        .returning({ id: schema.scheduledRaids.id }),
      "foreign"
    );
    const say = (content: string) =>
      bot.onInbound({
        type: "text",
        discordUserId: member.discordId,
        channelId: `dm-${member.discordId}`,
        messageId: "m",
        content,
      });

    await say("can I come to the raid?");
    expect(prompts).toHaveLength(1);
    expect(prompts[0]).toContain(barrow.id);
    expect(prompts[0]).not.toContain(must(foreign, "foreign").id);

    // nine more are read; after that the player gets the buttons and the model is left alone
    for (let i = 0; i < 12; i++) {
      await say(`message ${i}`);
    }

    expect(prompts).toHaveLength(10);
    expect(
      must(transport.lastFor(member.discordId), "the reply for the player")
        .content
    ).toContain("a lot of messages");
    // someone without an account never reaches the model
    await bot.onInbound({
      type: "text",
      discordUserId: "999000111222333444",
      channelId: "dm-x",
      messageId: "m",
      content: "hello",
    });
    expect(prompts).toHaveLength(10);
    await db()
      .delete(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, must(foreign, "foreign").id));
    await closeCommunity(other.id);
  });
});
