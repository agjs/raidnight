import { beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { cancelRaid, planRows, restoreRaid } from "../../../src/api/raids";
import { confirmRaid, refreshRoster } from "../../../src/api/lead";
import { raidInfo } from "../../../src/bot/data/raids";
import { app } from "../../../src/config/app";
import { WEEKLY_RESET } from "../../../src/lib/raid-nights/raid-nights.constants";
import { nextResetAfter } from "../../../src/lib/raid-nights/raid-nights";
import { askOthers } from "../../../src/queues/raid-jobs";
import { loadBarrow, type IBarrow } from "../../helpers/barrow";
import {
  and,
  db,
  devSeed,
  eq,
  inArray,
  isNotNull,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const HOUR = 3_600_000;
const api = treaty(app);

interface IPlayer {
  id: string;
  cookie: { headers: { cookie: string } };
}

async function signIn(name: string): Promise<IPlayer> {
  const [user] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const { id } = must(user, name);
  const response = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: id }),
    })
  );
  const session = /rp_session=[^;]+/.exec(
    response.headers.get("set-cookie") ?? ""
  );

  return {
    id,
    cookie: { headers: { cookie: must(session, "the session cookie")[0] } },
  };
}

/** The region whose weekly reset is furthest off: whenever the suite runs, the raid has more than a day left. */
function regionWithTimeLeft(after: number): string {
  return must(
    Object.keys(WEEKLY_RESET).toSorted(
      (left, right) =>
        nextResetAfter(right, after) - nextResetAfter(left, after)
    )[0],
    "a region"
  );
}

let night: IBarrow;
let leader: IPlayer;
let member: IPlayer;
let soon: number;
let resetsAt: number;

const continuing = () => api.api.lead.raids({ id: night.raid.id }).continue;

async function continueWith(bossesDown: number[], startsAt = soon) {
  return continuing().post({ startsAt, bossesDown }, leader.cookie);
}

async function raidRow(id: string) {
  const [row] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, id));

  return must(row, "the raid");
}

async function nextNight(bossesDown: number[], startsAt = soon) {
  const { data } = await continueWith(bossesDown, startsAt);

  return raidRow(must(data, "the next night").raidId);
}

async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

async function raidStatus(id: string): Promise<string> {
  const raid = await raidRow(id);

  return raid.status;
}

/** The characters with a place on the first night. */
async function lineUp(): Promise<string[]> {
  const rows = await db()
    .select({ id: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(
      and(
        eq(schema.raidRoster.raidId, night.raid.id),
        eq(schema.raidRoster.benched, false)
      )
    );

  return rows.map((row) => row.id);
}

async function askedFor(raidId: string): Promise<string[]> {
  const rows = await db()
    .select({ userId: schema.outbox.userId })
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.raidId, raidId),
        eq(schema.outbox.kind, "raid-confirmed")
      )
    );

  return rows.map((row) => row.userId).toSorted();
}

function usersOf(characterIds: readonly string[]): string[] {
  return night.characters
    .filter((character) => characterIds.includes(character.id))
    .map((character) => character.userId)
    .toSorted();
}

async function saysYes(raidId: string, characterIds: readonly string[]) {
  await db()
    .insert(schema.raidAnswers)
    .values(
      night.characters
        .filter((character) => characterIds.includes(character.id))
        .map((character) => ({
          raidId,
          userId: character.userId,
          characterId: character.id,
          answer: "in" as const,
        }))
    );
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  night = await loadBarrow();
  leader = await signIn("Vexa");
  member = await signIn("Quill");
});

// each test starts on the evening of the first night, with no other night planned
beforeEach(async () => {
  await db()
    .delete(schema.scheduledRaids)
    .where(isNotNull(schema.scheduledRaids.continuesRaidId));
  await db()
    .delete(schema.attendanceRecords)
    .where(eq(schema.attendanceRecords.raidId, night.raid.id));
  const started = Date.now() - HOUR;
  const region = regionWithTimeLeft(started);

  resetsAt = nextResetAfter(region, started);
  soon = Date.now() + 30 * HOUR;
  await db().update(schema.characters).set({ region });
  await db()
    .update(schema.scheduledRaids)
    .set({
      startsAt: new Date(started),
      status: "confirmed",
      priorities: night.raid.priorities,
    })
    .where(eq(schema.scheduledRaids.id, night.raid.id));
});

describe("what a leader sees before they continue a raid", () => {
  test("every boss, the ones the night's report killed marked, and evenings before the reset for its players", async () => {
    const played = await lineUp();

    await db()
      .insert(schema.bossResults)
      .values({
        raidId: night.raid.id,
        bossId: must(night.bossIds[0], "the first boss"),
        characterId: must(played[0], "a player"),
        pulls: 2,
        kills: 1,
        deaths: 0,
        damage: 1,
        healing: 1,
        damageTaken: 1,
      });
    const { data } = await continuing().get(leader.cookie);
    const seen = must(data, "the next night");

    expect(seen.bosses.map((boss) => boss.down)).toEqual(
      night.bossIds.map((_id, index) => index === 0)
    );
    expect(Date.parse(seen.resetsAt)).toBe(resetsAt);
    expect(seen.times.pool).toBe(played.length);
    expect(
      [...seen.times.rows, ...seen.times.quarters].every(
        (row) => row.start < resetsAt
      )
    ).toBe(true);
  });

  test("the raid page offers it to leaders once the raid has started, and to nobody else", async () => {
    const canContinue = async (who: IPlayer) => {
      const { data } = await api.api
        .raids({ id: night.raid.id })
        .get(who.cookie);

      return must(data, "the page").raid.night.canContinue;
    };

    expect(await canContinue(leader)).toBe(true);
    expect(await canContinue(member)).toBe(false);
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(soon) })
      .where(eq(schema.scheduledRaids.id, night.raid.id));
    expect(await canContinue(leader)).toBe(false);
  });
});

describe("continuing a raid", () => {
  test("the next night keeps the dead bosses, and the raid that was played ends", async () => {
    const next = await nextNight([2, 1]);

    expect(next).toMatchObject({
      raidKey: night.raid.raidKey,
      lengthHours: night.raid.lengthHours,
      status: "confirmed",
      leaderUserId: leader.id,
      continuesRaidId: night.raid.id,
      bossesDown: [1, 2],
    });
    expect(next.startsAt.getTime()).toBe(soon);
    expect(await raidStatus(night.raid.id)).toBe("done");

    const { data } = await api.api.raids({ id: next.id }).get(leader.cookie);
    const page = must(data, "the page");

    expect(page.bosses.map((boss) => boss.down)).toEqual(
      night.bossIds.map((_id, index) => index < 2)
    );
    expect(page.raid.night).toMatchObject({
      number: 2,
      earlier: { id: night.raid.id },
      later: null,
      canContinue: false,
    });
    const first = await raidRow(night.raid.id);
    const info = must(await raidInfo(next.id), "the raid's facts");

    expect(info.progress).toEqual({
      night: 2,
      down: 2,
      bosses: night.bossIds.length,
      before: first.startsAt.getTime(),
    });
  });

  test("the players who were there are asked first, and the others only when places are still open", async () => {
    const played = await lineUp();
    const next = await nextNight([1]);

    expect(await askedFor(next.id)).toEqual(usersOf(played));
    const askAt = must(next.firstAskUntil, "the end of the first ask");

    expect(askAt.getTime()).toBeLessThan(soon);
    const jobs = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.kind, "ask-others"));

    expect(
      jobs
        .filter((job) => job.payload.raidId === next.id)
        .map((job) => job.runAt.getTime())
    ).toEqual([askAt.getTime()]);

    await askOthers({ raidId: next.id });
    const asked = await askedFor(next.id);

    expect(asked.length).toBe(night.characters.length);
    expect(new Set(asked).size).toBe(asked.length);
  });

  test("a player marked as not having come is not asked first, and one who stepped in is", async () => {
    const played = await lineUp();
    const away = must(played[0], "a player");
    const steppedIn = must(
      night.characters.find((character) => !played.includes(character.id)),
      "a player without a place"
    ).id;

    await db()
      .insert(schema.attendanceRecords)
      .values([
        { raidId: night.raid.id, characterId: away, result: "no_show" },
        { raidId: night.raid.id, characterId: steppedIn, result: "attended" },
      ]);
    const next = await nextNight([1]);

    expect(await askedFor(next.id)).toEqual(
      usersOf([...played.filter((id) => id !== away), steppedIn])
    );
  });

  test("a yes from someone who was there comes before any other, and nobody is planned on a dead boss", async () => {
    const played = await lineUp();
    const next = await nextNight([1, 2]);

    await saysYes(
      next.id,
      night.characters.map((character) => character.id)
    );
    await refreshRoster(next);
    const roster = await db()
      .select()
      .from(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, next.id));
    const benched = roster
      .filter((row) => row.benched)
      .map((row) => row.characterId);

    expect(roster.length).toBe(night.characters.length);
    expect(benched.filter((id) => played.includes(id))).toEqual([]);
    const rows = await planRows(next.id);
    const planned = new Set(rows.map((row) => row.bossId));

    expect([...planned].toSorted((left, right) => left - right)).toEqual(
      night.bossIds.slice(2).toSorted((left, right) => left - right)
    );
  });

  test("soft reserves come along, without those of dead bosses and those that were won", async () => {
    const [player] = await lineUp();
    const characterId = must(player, "a player");
    const drops = await db()
      .select({
        itemId: schema.bossDrops.itemId,
        bossId: schema.bossDrops.bossId,
      })
      .from(schema.bossDrops)
      .where(inArray(schema.bossDrops.bossId, night.bossIds));
    const onlyOn = (index: number) =>
      drops
        .filter((drop) => drop.bossId === night.bossIds[index])
        .filter(
          (drop) =>
            drops.filter((other) => other.itemId === drop.itemId).length === 1
        )
        .map((drop) => drop.itemId);
    const gone = must(onlyOn(0)[0], "an item of the first boss");
    const won = must(onlyOn(1)[0], "an item of the second boss");
    const open = must(onlyOn(1)[1], "another item of the second boss");

    await db()
      .delete(schema.softReserves)
      .where(eq(schema.softReserves.raidId, night.raid.id));
    await db()
      .delete(schema.itemHolds)
      .where(eq(schema.itemHolds.raidId, night.raid.id));
    await db()
      .insert(schema.softReserves)
      .values(
        [gone, won, open].map((itemId) => ({
          raidId: night.raid.id,
          characterId,
          itemId,
        }))
      );
    await db().insert(schema.lootAwards).values({
      raidId: night.raid.id,
      itemId: won,
      itemName: "An item",
      characterId,
      playerName: "A player",
      how: "reserve",
      awardedAt: new Date(),
    });
    const next = await nextNight([1]);
    const kept = await db()
      .select({ itemId: schema.softReserves.itemId })
      .from(schema.softReserves)
      .where(eq(schema.softReserves.raidId, next.id));

    expect(kept.map((row) => row.itemId)).toEqual([open]);
  });

  test("whoever played is let in, whatever gear the raid asks for", async () => {
    const played = await lineUp();

    await db()
      .update(schema.scheduledRaids)
      .set({
        priorities: {
          weights: {},
          minimums: { gearMin: 890, noShowsAllowed: null, longestWaitSpots: 0 },
        },
      })
      .where(eq(schema.scheduledRaids.id, night.raid.id));
    const next = await nextNight([1]);
    const letIn = await db()
      .select({ id: schema.raidGearTurnaways.characterId })
      .from(schema.raidGearTurnaways)
      .where(eq(schema.raidGearTurnaways.raidId, next.id));

    expect(letIn.map((row) => row.id).toSorted()).toEqual(played.toSorted());
  });

  test("another night than planned asks everyone at once, and must be before the reset", async () => {
    const next = await nextNight([1]);

    await expect(confirmRaid(next, new Date(resetsAt))).rejects.toThrow(
      "the raid resets before then"
    );
    await confirmRaid(next, new Date(soon + HOUR));
    const moved = await raidRow(next.id);

    expect(moved.firstAskUntil).toBeNull();
    expect(new Set(await askedFor(next.id)).size).toBe(night.characters.length);
  });
});

describe("what cannot be continued", () => {
  test("a member may not, nor may a start after the reset, in the past, or with every boss down", async () => {
    const all = night.bossIds.map((_id, index) => index + 1);
    const refused = await continuing().post(
      { startsAt: soon, bossesDown: [] },
      member.cookie
    );

    expect(refused.status).toBe(403);
    expect(await statusOf(continueWith([1], resetsAt))).toBe(400);
    expect(await statusOf(continueWith([1], Date.now() - HOUR))).toBe(400);
    expect(await statusOf(continueWith(all))).toBe(400);
    expect(await statusOf(continueWith([99]))).toBe(400);
    expect(await raidStatus(night.raid.id)).toBe("confirmed");
  });

  test("a raid is continued once, and again only after that night is cancelled", async () => {
    const actor = { id: leader.id, displayName: "Vexa" };
    const first = await nextNight([1]);

    expect(await statusOf(continueWith([1]))).toBe(409);
    await cancelRaid(first, actor);
    const second = await nextNight([1, 2]);

    expect(second.id).not.toBe(first.id);
    await expect(restoreRaid(await raidRow(first.id), actor)).rejects.toThrow(
      "already continues on another night"
    );
  });

  test("a raid whose week is over cannot be continued", async () => {
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(Date.now() - 8 * 24 * HOUR), status: "done" })
      .where(eq(schema.scheduledRaids.id, night.raid.id));

    expect(await statusOf(continueWith([1]))).toBe(409);
  });
});
