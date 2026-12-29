import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { pack, unpack } from "../../../src/lib/addon/addon-format";
import { type IAddonPlan } from "../../../src/lib/addon/addon.types";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

interface IRes {
  status: number;
  body: unknown;
}

// A draft of the report the addon writes; the tests change single fields of it.
interface IReportDraft {
  raid: string | null;
  loot: {
    i: number;
    n: string;
    t: number;
    to: number;
    how: string;
    e?: number;
    p?: number;
    rolls: number[][];
  }[];
  people: { id?: string }[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// The value at a path in a response body; missing parts read as undefined.
function pathOf(body: unknown, ...keys: string[]): unknown {
  return keys.reduce<unknown>((current, key) => {
    if (Array.isArray(current)) {
      return current.at(Number(key));
    }

    return isRecord(current) ? current[key] : undefined;
  }, body);
}

function listOf(value: unknown): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error("expected a list in the response");
  }

  return value;
}

function textOf(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new Error(`expected ${label} to be text`);
  }

  return value;
}

function isAddonPlan(value: unknown): value is IAddonPlan {
  return (
    isRecord(value) &&
    value.kind === "plan" &&
    isRecord(value.raid) &&
    Array.isArray(value.players) &&
    Array.isArray(value.bosses) &&
    Array.isArray(value.reserves)
  );
}

// Decodes the plan text the addon reads; a plan that does not decode fails the test.
function planFrom(text: string): IAddonPlan {
  const unpacked = unpack(text);

  if (!unpacked.ok) {
    throw new Error(unpacked.error);
  }

  if (!isAddonPlan(unpacked.value)) {
    throw new Error("the text is not an addon plan");
  }

  return unpacked.value;
}

async function call(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<IRes> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };

  if (opts.token !== undefined) {
    headers.cookie = `rp_session=${opts.token}`;
  }

  const res = await app.handle(
    new Request(new URL(path, "http://test"), {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    })
  );
  const text = await res.text();

  try {
    return { status: res.status, body: JSON.parse(text) };
  } catch {
    return { status: res.status, body: text };
  }
}

async function bodyOf(request: Promise<IRes>): Promise<unknown> {
  const res = await request;

  return res.body;
}

async function statusOf(request: Promise<IRes>): Promise<number> {
  const res = await request;

  return res.status;
}

async function tokenFor(name: string): Promise<string> {
  const users = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const user = must(users.at(0), `the user ${name}`);
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: user.id }),
    })
  );
  const m = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  if (!m) {
    throw new Error(`no session for ${name}`);
  }

  return requireAt(must(m, "m"), 1, "the captured value");
}

const BOSS_ONE = "plan boss 1";

let quill: string;
let mendra: string;

let raidId = "";

let startsAt: Date;

let plan: IAddonPlan;

const planOf = async (token = mendra) =>
  call("GET", `/api/lead/raids/${encodeURIComponent(raidId)}/addon-plan`, {
    token,
  });

const send = (text: string, save: boolean, token = mendra) =>
  call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/addon-report`, {
    token,
    body: { text, save },
  });

// The "first last" name of a player in the plan, by their place in the plan's list (one-based).
function fullName(place: number): string {
  const player = must(plan.players.at(place - 1), `plan player ${place}`);

  return `${player.n} ${player.s}`;
}

function planPlayer(place: number) {
  return must(plan.players.at(place - 1), `plan player ${place}`);
}

/*
 * A report as the addon would write it: everyone who plays boss 1 was there except the last of them, the
 * boss died, and its first reserved item went to one of the players who reserved it.
 */
function report(change: (draft: IReportDraft) => void = () => undefined) {
  const at = Math.floor(startsAt.getTime() / 1000);
  const playing = must(plan.bosses.at(0), BOSS_ONE).in;
  const present = playing.slice(0, -1);
  const people: {
    n: string;
    c: string;
    id?: string;
    first: number;
    last: number;
  }[] = present.map((place) => ({
    n: fullName(place),
    c: planPlayer(place).c,
    id: planPlayer(place).id,
    first: at + 60,
    last: at + 3600,
  }));

  people.push({
    n: "A Passing Stranger",
    c: "HUNTER",
    id: undefined,
    first: at + 60,
    last: at + 3600,
  });
  const everyone = people.map((_, index) => index + 1);
  const draft = {
    v: 1,
    kind: "report",
    raid: raidId,
    addon: "0.1.0",
    start: at,
    end: at + 3600,
    people,
    pulls: [
      {
        e: 501,
        n: must(plan.bosses.at(0), BOSS_ONE).n,
        p: 1,
        t: at + 300,
        d: 240,
        kill: true,
        in: everyone,
        dead: [2],
        died: [[2, 1]],
        dmg: [
          [1, 50000],
          [2, 70000],
        ],
        heal: [[3, 30000]],
      },
    ],
    checks: [
      {
        t: at + 120,
        rows: [
          [1, 1, 1],
          [2, 0, 1],
        ],
      },
    ],
    loot: [
      {
        i: 17064,
        n: "Shard of the Scale",
        t: at + 600,
        to: 2,
        how: "reserve",
        e: 501,
        p: 1,
        rolls: [
          [1, 40],
          [2, 71],
        ],
      },
    ],
  };

  change(draft);

  return pack(draft);
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  mendra = await tokenFor("Mendra");
  const cal = await call("GET", "/api/calendar", { token: quill });

  raidId = textOf(
    pathOf(
      listOf(cal.body).find(
        (entry) =>
          pathOf(entry, "key") === "barrow-deeps" &&
          pathOf(entry, "status") === "confirmed"
      ),
      "raidId"
    ),
    "the raid id"
  );
  const raids = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(eq(schema.scheduledRaids.id, raidId));

  startsAt = must(raids.at(0), "the raid").startsAt;
});

afterAll(async () => {
  await db()
    .update(schema.scheduledRaids)
    .set({ startsAt })
    .where(eq(schema.scheduledRaids.id, raidId));

  await db()
    .delete(schema.raidExtraDrops)
    .where(eq(schema.raidExtraDrops.seen, true));

  for (const table of [
    schema.addonReports,
    schema.lootAwards,
    schema.bossResults,
    schema.raidPresence,
    schema.attendanceRecords,
  ]) {
    await db().delete(table).where(eq(table.raidId, raidId));
  }
});

describe("the plan for the addon", () => {
  test("a helper gets the raid's line-up as text the addon reads", async () => {
    const res = await planOf();

    expect(res.status).toBe(200);
    plan = planFrom(textOf(pathOf(res.body, "text"), "the plan text"));
    expect(plan.kind).toBe("plan");
    expect(plan.raid.id).toBe(raidId);
    expect(plan.raid.name).toBe("The Barrow Deeps");
    expect(plan.players.length).toEqual(Number(pathOf(res.body, "players")));
    expect(plan.players.length).toBeGreaterThanOrEqual(10);
    expect(
      plan.players.every(
        (player) =>
          player.n !== "" && player.s !== "" && /^[A-Z]+$/.test(player.c)
      )
    ).toBe(true);
    expect(plan.bosses.length).toBe(9);
    expect(must(plan.bosses.at(0), BOSS_ONE).in.length).toBe(10);
  });

  test("the plan agrees with the raid's page about who plays the first boss", async () => {
    const board = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}`,
      { token: quill }
    );
    const lineup = pathOf(board.body, "bosses", "0", "lineup");
    const onPage = ["tank", "healer", "melee", "ranged"]
      .flatMap((role) =>
        listOf(pathOf(lineup, role)).map((player) =>
          textOf(pathOf(player, "id"), "a player id")
        )
      )
      .sort((first, second) => first.localeCompare(second));
    const inPlan = must(plan.bosses.at(0), BOSS_ONE)
      .in.map((place) => planPlayer(place).id)
      .sort((first, second) => first.localeCompare(second));

    expect(inPlan).toEqual(onPage);
  });

  test("carries a reserve a player made", async () => {
    const loot = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}/loot`,
      {
        token: quill,
      }
    );
    const item = must(listOf(pathOf(loot.body, "items")).at(0), "a loot item");
    const itemId = pathOf(item, "id");
    const board = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}`,
      { token: quill }
    );
    const me = textOf(
      pathOf(board.body, "me", "characterId"),
      "your character"
    );

    await db()
      .insert(schema.softReserves)
      .values({
        raidId,
        characterId: me,
        itemId: Number(itemId),
      })
      .onConflictDoNothing();
    const fresh = planFrom(
      textOf(pathOf(await bodyOf(planOf()), "text"), "the plan text")
    );
    const reserve = must(
      fresh.reserves.find((entry) => entry.i === itemId),
      "the reserve"
    );

    expect(reserve.n).toEqual(textOf(pathOf(item, "name"), "the item name"));
    expect(
      reserve.p.map(
        (place) => must(fresh.players.at(place - 1), "a reserver").id
      )
    ).toContain(me);
    await db()
      .delete(schema.softReserves)
      .where(eq(schema.softReserves.itemId, Number(itemId)));
  });

  test("a member may not copy it, and nobody without a session", async () => {
    expect(await statusOf(planOf(quill))).toBe(403);
    expect(
      await statusOf(
        call("GET", `/api/lead/raids/${encodeURIComponent(raidId)}/addon-plan`)
      )
    ).toBe(401);
  });
});

describe("the addon's report", () => {
  test("is refused before the raid has started", async () => {
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(Date.now() + 3600_000) })
      .where(eq(schema.scheduledRaids.id, raidId));
    startsAt = new Date(Date.now() + 3600_000);
    const res = await send(report(), false);

    expect(res.status).toBe(409);
    startsAt = new Date(Date.now() - 2 * 3600_000);
    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt })
      .where(eq(schema.scheduledRaids.id, raidId));
  });

  test("reading it changes nothing and says what it would change", async () => {
    const res = await send(report(), false);

    expect(res.status).toBe(200);
    expect(pathOf(res.body, "saved")).toBe(false);
    const playing = must(plan.bosses.at(0), BOSS_ONE).in;

    expect(pathOf(res.body, "summary")).toMatchObject({
      kills: 1,
      wipes: 0,
      items: 1,
    });
    expect(pathOf(res.body, "summary", "attended")).toEqual(playing.length - 1);
    expect(pathOf(res.body, "strangers")).toEqual(["A Passing Stranger"]);
    expect(pathOf(res.body, "loot")).toEqual([
      {
        itemName: "Shard of the Scale",
        playerName: fullName(must(playing.at(1), "playing 2")),
        how: "reserve",
        onRoster: true,
      },
    ]);
    const missing = listOf(pathOf(res.body, "attendance")).find(
      (entry) =>
        pathOf(entry, "name") ===
        fullName(must(playing.at(-1), "the last player"))
    );

    expect(missing).toMatchObject({ result: "no_show", changes: true });
    expect(
      await db()
        .select()
        .from(schema.lootAwards)
        .where(eq(schema.lootAwards.raidId, raidId))
    ).toEqual([]);
    expect(
      await db()
        .select()
        .from(schema.attendanceRecords)
        .where(eq(schema.attendanceRecords.raidId, raidId))
    ).toEqual([]);
  });

  test("saving it records attendance, loot, boss results and presence", async () => {
    const res = await send(report(), true);

    expect(res.status).toBe(200);
    expect(pathOf(res.body, "saved")).toBe(true);
    const playing = must(plan.bosses.at(0), BOSS_ONE).in;
    const marks = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(eq(schema.attendanceRecords.raidId, raidId));
    const markOf = (place: number) =>
      marks.find((mark) => mark.characterId === planPlayer(place).id)?.result;

    expect(markOf(must(playing.at(0), "playing 1"))).toBe("attended");
    expect(markOf(must(playing.at(-1), "the last player"))).toBe("no_show");
    expect(marks.every((mark) => mark.markedByUserId !== null)).toBe(true);

    const awards = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}/awards`,
      {
        token: quill,
      }
    );
    const awardList = listOf(awards.body);
    const award = must(awardList.at(0), "the award");

    expect(awardList.length).toBe(1);
    expect(award).toMatchObject({
      itemId: 17064,
      itemName: "Shard of the Scale",
      how: "reserve",
      boss: must(plan.bosses.at(0), BOSS_ONE).n,
    });
    const secondPlayer = planPlayer(must(playing.at(1), "playing 2"));

    expect(pathOf(award, "characterId")).toBe(secondPlayer.id);
    expect(listOf(pathOf(award, "rolls")).length).toBe(2);

    const results = await db()
      .select()
      .from(schema.bossResults)
      .where(eq(schema.bossResults.raidId, raidId));

    expect(results.length).toBe(playing.length - 1);
    expect(
      results.find((result) => result.characterId === secondPlayer.id)
    ).toMatchObject({ pulls: 1, kills: 1, deaths: 1, damage: 70000 });
    const presence = await db()
      .select()
      .from(schema.raidPresence)
      .where(eq(schema.raidPresence.raidId, raidId));
    const firstPlayer = planPlayer(must(playing.at(0), "playing 1"));

    expect(
      presence.find((entry) => entry.characterId === firstPlayer.id)
    ).toMatchObject({ checks: 1, flasks: 1, food: 1 });
  });

  test("every member can open the record the report left; nobody without a session", async () => {
    const path = `/api/raids/${encodeURIComponent(raidId)}/record`;
    const res = await call("GET", path, { token: quill });

    expect(res.status).toBe(200);
    expect(pathOf(res.body, "hasReport")).toBe(true);
    expect(pathOf(res.body, "night")).toMatchObject({
      killed: 1,
      bosses: 9,
      tries: 1,
      seconds: 240,
      // the one item handed out is not in this raid's loot table: it is listed, and not counted as gear
      items: 0,
    });
    expect(pathOf(res.body, "bosses", "0")).toMatchObject({
      name: must(plan.bosses.at(0), BOSS_ONE).n,
      killed: true,
      tries: 1,
      killSeconds: 240,
      deaths: 1,
    });
    // the stranger is not on the roster and is still in the record, by the name and class the report gave
    expect(listOf(pathOf(res.body, "players")).at(-1)).toEqual({
      name: "A Passing Stranger",
      cls: "Hunter",
      characterId: null,
    });
    expect(pathOf(res.body, "whole")).toMatchObject({
      fights: 1,
      metered: 1,
      deathFights: 1,
    });
    expect(pathOf(res.body, "whole", "rows", "0")).toMatchObject({
      damage: 70000,
      dps: 292,
      deaths: 1,
    });
    expect(pathOf(res.body, "loot", "0")).toMatchObject({
      itemName: "Shard of the Scale",
      how: "reserve",
      roll: 71,
      gear: false,
    });
    expect(await statusOf(call("GET", path))).toBe(401);
  });

  test("saving a corrected report replaces the first, it does not add to it", async () => {
    const res = await send(
      report((draft) => {
        draft.loot = [];
      }),
      true
    );

    expect(res.status).toBe(200);
    const awards = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}/awards`,
      {
        token: quill,
      }
    );

    expect(awards.body).toEqual([]);
    const results = await db()
      .select()
      .from(schema.bossResults)
      .where(eq(schema.bossResults.raidId, raidId));

    expect(results.length).toBe(
      must(plan.bosses.at(0), BOSS_ONE).in.length - 1
    );
    const reports = await db()
      .select()
      .from(schema.addonReports)
      .where(eq(schema.addonReports.raidId, raidId));

    expect(reports.length).toBe(2);
  });

  test("a second read finds nothing left to change in attendance", async () => {
    const res = await send(report(), false);

    expect(
      listOf(pathOf(res.body, "attendance")).every(
        (entry) => pathOf(entry, "changes") === false
      )
    ).toBe(true);
  });

  test("is refused when it is for another raid, damaged, not a report, or names nobody", async () => {
    const other = await send(
      report((draft) => {
        draft.raid = "00000000-0000-7000-8000-000000000001";
      }),
      false
    );

    expect(other.status).toBe(400);
    expect(textOf(pathOf(other.body, "error"), "the error")).toContain(
      "another raid"
    );
    const text = report();

    expect(
      textOf(
        pathOf(await bodyOf(send(text.slice(0, -6), false)), "error"),
        "the error"
      )
    ).toContain("incomplete or damaged");
    const planText = textOf(
      pathOf(await bodyOf(planOf()), "text"),
      "the plan text"
    );
    const notReport = await bodyOf(send(planText, false));

    expect(textOf(pathOf(notReport, "error"), "the error")).toContain(
      "not a report"
    );
    expect(
      await statusOf(
        send(
          report((draft) => {
            const loot = must(draft.loot.at(0), "the loot");

            loot.to = 99;
          }),
          false
        )
      )
    ).toBe(400);
    expect(await statusOf(send("hello", true))).toBe(400);
  });

  test("a member may not send one", async () => {
    expect(await statusOf(send(report(), true, quill))).toBe(403);
  });

  test("a report cannot mark a character who is not on this raid's roster", async () => {
    const outsiders = await db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.firstName, "Nobody"))
      .limit(1);

    expect(outsiders.at(0)).toBeUndefined();
    const forged = report((draft) => {
      const stranger = must(draft.people.at(-1), "the stranger");

      stranger.id = "00000000-0000-7000-8000-00000000dead";
    });
    const res = await send(forged, true);

    expect(pathOf(res.body, "strangers")).toEqual(["A Passing Stranger"]);
    const marks = await db()
      .select()
      .from(schema.attendanceRecords)
      .where(eq(schema.attendanceRecords.raidId, raidId));

    // one mark for each player planned for the boss that was pulled, and none for anyone else
    expect(marks.length).toBe(must(plan.bosses.at(0), BOSS_ONE).in.length);
    expect(
      marks.every((mark) =>
        plan.players.some((player) => player.id === mark.characterId)
      )
    ).toBe(true);
  });
});

describe("the sample night's record", () => {
  test("the last past raid of the sample has a record, and the list of past raids says so", async () => {
    const past = await call("GET", "/api/past-raids?limit=3", { token: quill });
    const raids = listOf(pathOf(past.body, "raids"));
    const last = must(raids.at(0), "the last past raid");

    expect(raids.map((raid) => pathOf(raid, "recorded"))).toEqual([
      true,
      false,
      false,
    ]);
    const res = await call(
      "GET",
      `/api/raids/${encodeURIComponent(textOf(pathOf(last, "raidId"), "the raid id"))}/record`,
      { token: quill }
    );

    expect(pathOf(res.body, "night")).toMatchObject({
      killed: 6,
      bosses: 9,
      tries: 12,
      items: 9,
    });
    expect(pathOf(res.body, "whole")).toMatchObject({
      fights: 12,
      metered: 11,
    });
    const loot = listOf(pathOf(res.body, "loot"));

    expect(loot.filter((award) => pathOf(award, "gear") === false).length).toBe(
      3
    );
    // every way of getting an item is in the sample, and the stranger won one
    const ways = new Set(loot.map((award) => pathOf(award, "how")));

    expect(
      ["given", "held", "looted", "reserve", "roll"].every((how) =>
        ways.has(how)
      )
    ).toBe(true);
    expect(
      loot.some(
        (award) =>
          pathOf(award, "playerName") === "Sellsword" &&
          pathOf(award, "characterId") === null
      )
    ).toBe(true);
  });

  test("a raid with no report has an empty record", async () => {
    const past = await call("GET", "/api/past-raids?limit=3", { token: quill });
    const bare = must(
      listOf(pathOf(past.body, "raids")).at(1),
      "a past raid with no report"
    );
    const res = await call(
      "GET",
      `/api/raids/${encodeURIComponent(textOf(pathOf(bare, "raidId"), "the raid id"))}/record`,
      { token: quill }
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      hasReport: false,
      players: [],
      bosses: [],
      loot: [],
      whole: { fights: 0, metered: 0, rows: [] },
    });
  });
});

describe("every drop travels to the addon and back", () => {
  const TRASH_PLANS = 279308;
  const SHARD = 277172;
  const NEXUS_CRYSTAL = 20725;
  // an item of another raid, epic by the item table: the Barrow Deeps table lacks it
  const STRAY_EPIC = 18205;
  // no table knows this one at all
  const UNKNOWN_RECIPE = 279309;
  const WORLD_GREEN = 4777;

  const seenRows = async () =>
    db()
      .select()
      .from(schema.raidExtraDrops)
      .where(eq(schema.raidExtraDrops.seen, true));

  const lootLine = (
    itemId: number,
    name: string,
    boss: boolean
  ): IReportDraft["loot"][number] => ({
    i: itemId,
    n: name,
    t: Math.floor(startsAt.getTime() / 1000) + 700,
    to: 1,
    how: "given",
    // a line the addon cannot tie to a fight carries neither
    ...(boss ? { e: 501, p: 1 } : {}),
    rolls: [],
  });

  test("the plan carries a reserve on a trash drop and a hold on a quest item", async () => {
    const board = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}`,
      { token: quill }
    );
    const me = textOf(
      pathOf(board.body, "me", "characterId"),
      "your character"
    );

    await db()
      .insert(schema.softReserves)
      .values({ raidId, characterId: me, itemId: TRASH_PLANS })
      .onConflictDoNothing();
    const leaders = await db()
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.displayName, "Mendra"));
    const leader = must(leaders.at(0), "Mendra");

    await db().insert(schema.itemHolds).values({
      raidId,
      characterId: me,
      itemId: SHARD,
      setByUserId: leader.id,
    });
    const fresh = planFrom(
      textOf(pathOf(await bodyOf(planOf()), "text"), "the plan text")
    );
    const reserve = must(
      fresh.reserves.find((entry) => entry.i === TRASH_PLANS),
      "the reserve on the trash drop"
    );
    const hold = must(
      fresh.holds.find((entry) => entry.i === SHARD),
      "the hold on the shard"
    );

    expect(reserve.n).toBe("Plans: Ironwood Blade");
    expect(
      reserve.p.map((place) => must(fresh.players.at(place - 1), "who").id)
    ).toEqual([me]);
    expect(hold.n).toBe("Corrupted Chillhowl Shard");
    expect(must(fresh.players.at(hold.p - 1), "the holder").id).toBe(me);
    await db()
      .delete(schema.softReserves)
      .where(eq(schema.softReserves.itemId, TRASH_PLANS));
    await db()
      .delete(schema.itemHolds)
      .where(eq(schema.itemHolds.itemId, SHARD));
  });

  test("reading a report keeps nothing; saving it keeps the boss drops the table lacks", async () => {
    await db()
      .delete(schema.raidExtraDrops)
      .where(eq(schema.raidExtraDrops.seen, true));
    const text = report((draft) => {
      draft.loot = [
        lootLine(TRASH_PLANS, "Plans: Ironwood Blade", true),
        lootLine(STRAY_EPIC, "Eskhandar's Collar", true),
        lootLine(UNKNOWN_RECIPE, "Plans: Forest Defender's Axe", true),
        lootLine(UNKNOWN_RECIPE, "Plans: Forest Defender's Axe", true),
        lootLine(NEXUS_CRYSTAL, "Nexus Crystal", true),
        lootLine(WORLD_GREEN, "Ironwood Maul", true),
        lootLine(279310, "Plans: Greenhammer", false),
      ];
    });

    expect(await statusOf(send(text, false))).toBe(200);
    expect(await seenRows()).toHaveLength(0);
    expect(await statusOf(send(text, true))).toBe(200);
    const rows = await seenRows();

    expect(new Map(rows.map((row) => [row.itemId, row.timesSeen]))).toEqual(
      new Map([
        [STRAY_EPIC, 1],
        [UNKNOWN_RECIPE, 2],
      ])
    );
    expect(rows.every((row) => row.raidKey === "barrow-deeps")).toBe(true);
    expect(rows.every((row) => row.bossId !== null)).toBe(true);
  });

  test("a seen item shows under its boss from then on, marked as seen, and is not a suggestion", async () => {
    const loot = await call(
      "GET",
      `/api/raids/${encodeURIComponent(raidId)}/loot`,
      { token: quill }
    );
    const items = listOf(pathOf(loot.body, "items"));
    const recipe = items.find((item) => pathOf(item, "id") === UNKNOWN_RECIPE);
    const collar = items.find((item) => pathOf(item, "id") === STRAY_EPIC);

    expect(recipe).toMatchObject({
      name: "Plans: Forest Defender's Axe",
      seen: true,
      fromBoss: true,
      bossPosition: 1,
      slot: "other",
      quality: "unknown",
      canUse: true,
      best: false,
    });
    // the item table knows the collar: its quality is the table's
    expect(collar).toMatchObject({ seen: true, quality: "epic" });
    expect(items.filter((item) => pathOf(item, "seen") === true)).toHaveLength(
      2
    );
  });

  test("saving the report again counts each item once more, not twice", async () => {
    const text = report((draft) => {
      draft.loot = [
        lootLine(UNKNOWN_RECIPE, "Plans: Forest Defender's Axe", true),
      ];
    });

    expect(await statusOf(send(text, true))).toBe(200);
    const rows = await seenRows();

    expect(
      must(
        rows.find((row) => row.itemId === UNKNOWN_RECIPE),
        "the recipe"
      ).timesSeen
    ).toBe(1);
  });
});
