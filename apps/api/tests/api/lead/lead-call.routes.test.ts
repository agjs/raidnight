import { beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { refreshRoster } from "../../../src/api/lead";
import { compose } from "../../../src/bot/compose/compose";
import { app } from "../../../src/config/app";
import { loadBarrow, type IBarrow } from "../../helpers/barrow";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const HOUR = 3_600_000;
const SITE = "https://planner.test";
const api = treaty(app);

let night: IBarrow;
let leader: { headers: { cookie: string } };
let member: { headers: { cookie: string } };

async function signIn(name: string) {
  const [user] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const response = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(user, name).id }),
    })
  );
  const session = /rp_session=[^;]+/.exec(
    response.headers.get("set-cookie") ?? ""
  );

  return { headers: { cookie: must(session, "the session cookie")[0] } };
}

const calling = () => api.api.lead.raids({ id: night.raid.id }).call;

const healers = () =>
  night.characters.filter((character) => character.mainRole === "healer");

async function answers(
  characters: readonly { id: string; userId: string }[],
  answer: "in" | "out"
) {
  await db()
    .insert(schema.raidAnswers)
    .values(
      characters.map((character) => ({
        raidId: night.raid.id,
        userId: character.userId,
        characterId: character.id,
        answer,
      }))
    );
}

async function callsSent() {
  return db()
    .select()
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, night.raid.id),
        eq(schema.outbox.kind, "raid-call")
      )
    );
}

async function moveTo(startsAt: number) {
  await db()
    .update(schema.scheduledRaids)
    .set({ startsAt: new Date(startsAt) })
    .where(eq(schema.scheduledRaids.id, night.raid.id));
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  night = await loadBarrow();
  leader = await signIn("Vexa");
  member = await signIn("Quill");
  // whoever plays two roles keeps to the first: only healers can fill a healer's place
  await db().update(schema.characters).set({ switchOk: false });
});

// each test starts a day and more ahead of the raid: one healer said no, the other healers nothing, the rest yes
beforeEach(async () => {
  for (const table of [
    schema.outbox,
    schema.raidAnswers,
    schema.raidRoster,
    schema.planEntries,
    schema.lineupPins,
  ]) {
    await db().delete(table).where(eq(table.raidId, night.raid.id));
  }

  const startsAt = Date.now() + 30 * HOUR;

  await db()
    .update(schema.scheduledRaids)
    .set({
      startsAt: new Date(startsAt),
      settledAt: null,
      firstAskUntil: new Date(Date.now() + HOUR),
    })
    .where(eq(schema.scheduledRaids.id, night.raid.id));
  const known = new Set(healers().map((healer) => healer.id));

  await answers(
    night.characters.filter((character) => !known.has(character.id)),
    "in"
  );
  await answers(healers().slice(0, 1), "out");
  await refreshRoster({ ...night.raid, startsAt: new Date(startsAt) });
});

describe("asking the community for the players a raid misses", () => {
  test("only who can play a missing role and has not answered is asked, once", async () => {
    const waiting = healers()
      .slice(1)
      .map((healer) => healer.userId)
      .toSorted();
    const { data: before } = await calling().get(leader);

    expect(must(before, "what is missing").missing).toContain("healer");
    expect(before).toMatchObject({ players: waiting.length, asked: 0 });

    const { data: called } = await calling().post(undefined, leader);
    const sent = await callsSent();

    expect(called).toEqual({ asked: waiting.length });
    expect(sent.map((row) => row.userId).toSorted()).toEqual(waiting);

    const { data: after } = await calling().get(leader);

    expect(after).toMatchObject({ players: 0, asked: waiting.length });
    await calling().post(undefined, leader);
    expect(await callsSent()).toHaveLength(waiting.length);
  });

  test("two leaders who ask at the same moment ask each player once", async () => {
    const waiting = healers().slice(1);

    await Promise.all([
      calling().post(undefined, leader),
      calling().post(undefined, leader),
    ]);

    expect(await callsSent()).toHaveLength(waiting.length);
  });

  test("a player who just got the raid's invitation is not asked again", async () => {
    const waiting = healers().slice(1);
    const invited = must(waiting[0], "a healer who has not answered");

    await db().insert(schema.outbox).values({
      userId: invited.userId,
      kind: "raid-confirmed",
      text: "invited",
      raidId: night.raid.id,
      sentAt: new Date(),
    });

    const { data: before } = await calling().get(leader);

    expect(before).toMatchObject({ players: waiting.length - 1, asked: 1 });
    await calling().post(undefined, leader);

    const sent = await callsSent();

    expect(sent.map((row) => row.userId)).not.toContain(invited.userId);
  });

  test("the message names the missing roles, and is not sent to a player who answered meanwhile", async () => {
    await calling().post(undefined, leader);
    const row = must(
      await callsSent().then((rows) => rows[0]),
      "a queued message"
    );
    const composed = await compose(row, SITE, Date.now());

    expect("message" in composed ? composed.message.content : "").toMatch(
      /needs .*healer/
    );
    await answers(
      healers().filter((healer) => healer.userId === row.userId),
      "out"
    );
    expect(await compose(row, SITE, Date.now())).toEqual({
      skip: "the player has answered",
    });
  });

  test("a raid that is still asking the night before's players asks everyone from now on", async () => {
    await calling().post(undefined, leader);
    const [raid] = await db()
      .select({ until: schema.scheduledRaids.firstAskUntil })
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, night.raid.id));

    expect(must(raid, "the raid").until).toBeNull();
  });

  test("the raid page offers it to leaders while the raid is ahead, and to nobody else", async () => {
    const canCall = async (who: typeof leader) => {
      const { data } = await api.api.raids({ id: night.raid.id }).get(who);

      return must(data, "the page").raid.canCall;
    };

    expect(await canCall(leader)).toBe(true);
    expect(await canCall(member)).toBe(false);
    await moveTo(Date.now() - HOUR);
    expect(await canCall(leader)).toBe(false);
  });

  test("a member cannot ask, and a raid that has started asks nobody", async () => {
    const refused = await calling().post(undefined, member);

    expect(refused.status).toBe(403);
    await moveTo(Date.now() - HOUR);
    const late = await calling().post(undefined, leader);

    expect(late.status).toBe(409);
    expect(await callsSent()).toEqual([]);
  });
});
