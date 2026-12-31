import { beforeAll, describe, expect, test } from "bun:test";
import { Type, type Static, type TSchema } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { raidItems } from "../../../src/api/raids";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

/*
 * A leader takes a player out of a raid and adds them back, through the routes, on the sample community's
 * confirmed Barrow Deeps raid. Vexa leads, Mendra helps, Quill and Thistle are signed-up members.
 */
interface IResponse {
  status: number;
  body: unknown;
}

const PLAYER = Type.Object({ id: Type.String(), name: Type.String() });

const PAGE = Type.Object({
  raid: Type.Object({ fill: Type.Object({ signed: Type.Number() }) }),
  bosses: Type.Array(
    Type.Object({ lineup: Type.Record(Type.String(), Type.Array(PLAYER)) })
  ),
  me: Type.Object({
    standing: Type.String(),
    picks: Type.Array(Type.Number()),
    removed: Type.Union([
      Type.Object({
        by: Type.String(),
        reason: Type.Union([Type.String(), Type.Null()]),
      }),
      Type.Null(),
    ]),
  }),
  removed: Type.Array(
    Type.Object({
      characterId: Type.String(),
      name: Type.String(),
      by: Type.String(),
      reason: Type.Union([Type.String(), Type.Null()]),
    })
  ),
});

const CALENDAR = Type.Array(
  Type.Object({
    key: Type.String(),
    raidId: Type.String(),
    status: Type.String(),
  })
);

const PLAYERS = Type.Array(
  Type.Object({ name: Type.String(), characterId: Type.String() })
);

const RAID_REMOVED = "raid-removed";
const QUILL_REASON = "Two warlocks is one too many tonight";

const ERROR_BODY = Type.Object({ error: Type.String() });
const REMOVED = Type.Object({ ok: Type.Literal(true), offered: Type.Number() });
const ADDED = Type.Object({ ok: Type.Literal(true), restored: Type.Number() });

function bodyOf<S extends TSchema>(shape: S, response: IResponse): Static<S> {
  if (!Value.Check(shape, response.body)) {
    throw new Error(
      `unexpected body (status ${response.status}): ${JSON.stringify(response.body)}`
    );
  }

  return response.body;
}

async function call(
  method: string,
  path: string,
  opts: { body?: unknown; token?: string } = {}
): Promise<IResponse> {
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
  let body: unknown = text;

  try {
    body = JSON.parse(text);
  } catch {
    /* plain text */
  }

  return { status: res.status, body };
}

async function userIdOf(name: string): Promise<string> {
  const [user] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(user, `the user ${name}`).id;
}

async function tokenFor(name: string): Promise<string> {
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: await userIdOf(name) }),
    })
  );
  const match = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  return requireAt(must(match, `a session for ${name}`), 1, "the token");
}

let vexa = "";
let mendra = "";
let quill = "";
let barrow = "";
let onyxia = "";
let ids: Record<string, string> = {};

const raidPath = (raidId = barrow) =>
  `/api/raids/${encodeURIComponent(raidId)}`;
const page = async (token: string, raidId = barrow) =>
  bodyOf(PAGE, await call("GET", raidPath(raidId), { token }));
const idOf = (name: string) => must(ids[name], `the character ${name}`);
const remove = (
  name: string,
  token: string,
  reason?: string,
  raidId = barrow
) =>
  call(
    "POST",
    `/api/lead/raids/${encodeURIComponent(raidId)}/players/${encodeURIComponent(idOf(name))}/remove`,
    { token, body: reason === undefined ? {} : { reason } }
  );
const addBack = (name: string, token: string, raidId = barrow) =>
  call(
    "POST",
    `/api/lead/raids/${encodeURIComponent(raidId)}/players/${encodeURIComponent(idOf(name))}/add-back`,
    { token }
  );

async function statusOf(response: Promise<IResponse>): Promise<number> {
  const settled = await response;

  return settled.status;
}

// The names on the leaders' removed list, as one viewer sees it.
async function removedNames(token: string, raidId = barrow) {
  const board = await page(token, raidId);

  return board.removed.map((entry) => entry.name);
}

// Whether a player has a place or a seat on the sitting-out row of any boss.
async function isInLineup(name: string, raidId = barrow): Promise<boolean> {
  const board = await page(vexa, raidId);

  return namesIn(board).has(name);
}

const errorOf = (res: IResponse) => bodyOf(ERROR_BODY, res).error;

// Everyone with a place or a seat on the sitting-out row of any boss.
const namesIn = (board: Static<typeof PAGE>): Set<string> =>
  new Set(
    board.bosses.flatMap((boss) =>
      Object.values(boss.lineup).flatMap((players) =>
        players.map((player) => player.name)
      )
    )
  );

async function outboxFor(name: string, kind: string) {
  return (
    db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.userId, await userIdOf(name)),
          eq(schema.outbox.raidId, barrow),
          eq(schema.outbox.kind, kind)
        )
      )
      // ids rise with time: the last row is the latest notice
      .orderBy(schema.outbox.id)
  );
}

async function decisionsOf(name: string, kind: string) {
  return db()
    .select()
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.raidId, barrow),
        eq(schema.decisions.subjectCharacterId, idOf(name)),
        eq(schema.decisions.kind, kind)
      )
    )
    .orderBy(schema.decisions.id);
}

async function reservesOf(name: string): Promise<number[]> {
  const rows = await db()
    .select({ itemId: schema.softReserves.itemId })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, barrow),
        eq(schema.softReserves.characterId, idOf(name))
      )
    );

  return rows.map((row) => row.itemId);
}

function rulesOf(record: Record<string, unknown>): string[] {
  return Array.isArray(record.rules)
    ? record.rules.filter((rule): rule is string => typeof rule === "string")
    : [];
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  vexa = await tokenFor("Vexa");
  mendra = await tokenFor("Mendra");
  quill = await tokenFor("Quill");
  const calendar = bodyOf(
    CALENDAR,
    await call("GET", "/api/calendar", { token: vexa })
  );
  const confirmed = (key: string) =>
    must(
      calendar.find((raid) => raid.key === key && raid.status === "confirmed"),
      `the confirmed ${key} raid`
    ).raidId;

  // Barrow Deeps is settled in the sample: places are kept. Onyxia's Lair still plans itself with every answer.
  barrow = confirmed("barrow-deeps");
  onyxia = confirmed("onyxias-lair");
  ids = Object.fromEntries(
    bodyOf(
      PLAYERS,
      await call("GET", "/api/lead/players", { token: vexa })
    ).map((player) => [player.name, player.characterId])
  );
});

describe("who may remove a player from a raid", () => {
  test("a member and a helper cannot; nobody is removed", async () => {
    expect(await statusOf(remove("Thistle", quill))).toBe(403);
    expect(await statusOf(remove("Thistle", mendra))).toBe(403);
    expect(await statusOf(addBack("Thistle", mendra))).toBe(403);
    expect(await removedNames(vexa)).toEqual([]);
  });

  test("only the leaders see who was removed", async () => {
    expect(
      await statusOf(remove("Thistle", vexa, "Keeping a place for a healer"))
    ).toBe(200);
    expect(await removedNames(vexa)).toEqual(["Thistle"]);
    expect(await removedNames(mendra)).toEqual([]);
    expect(await removedNames(quill)).toEqual([]);
    expect(await statusOf(addBack("Thistle", vexa))).toBe(200);
  });
});

describe("removing a player from a settled line-up", () => {
  test("the player is out of the raid entirely, with the reason on record, and is told on Discord", async () => {
    const items = await raidItems("barrow-deeps");
    const pick = must(items[0], "an item of the raid").id;

    expect(
      await statusOf(
        call("POST", `${raidPath()}/reserves`, {
          token: quill,
          body: { itemId: pick },
        })
      )
    ).toBe(200);

    const before = await page(vexa);

    expect(namesIn(before).has("Quill")).toBe(true);

    const removed = bodyOf(
      REMOVED,
      await remove("Quill", vexa, "  Two warlocks   is one too many tonight ")
    );

    // the place is offered on, as when a player drops out themself
    expect(removed.offered).toBeGreaterThan(0);

    const offers = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, barrow),
          eq(schema.spotOffers.kind, "replacement"),
          eq(schema.spotOffers.status, "open")
        )
      );

    expect(offers.length).toBeGreaterThanOrEqual(removed.offered);
    expect(offers.map((offer) => offer.characterId)).not.toContain(
      idOf("Quill")
    );

    const [drop] = await decisionsOf("Quill", "drop");
    const dropRecord = must(drop, "the record of the open place").record;

    expect(dropRecord.title).toBe(
      "Quill was removed from The Barrow Deeps by Vexa Duskmere"
    );
    expect(dropRecord.late).toBe(false);
    expect(rulesOf(dropRecord)[0]).toBe(
      "A leader's decision, so it does not count against the player"
    );

    const after = await page(vexa);

    expect(namesIn(after).has("Quill")).toBe(false);
    expect(after.raid.fill.signed).toBe(before.raid.fill.signed - 1);
    expect(after.removed).toEqual([
      expect.objectContaining({
        characterId: idOf("Quill"),
        name: "Quill",
        by: "Vexa Duskmere",
        reason: QUILL_REASON,
      }),
    ]);

    // nothing of theirs counts while they are out, and all of it is kept
    expect(await reservesOf("Quill")).toEqual([]);
    const [row] = await db()
      .select()
      .from(schema.raidRemovals)
      .where(eq(schema.raidRemovals.raidId, barrow));

    expect(
      must(row, "the removal").kept.reserves.map((kept) => kept.itemId)
    ).toEqual([pick]);

    // the leader's decision: no late cancel, and the answer is not a late one
    const [answer] = await db()
      .select()
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, barrow),
          eq(schema.raidAnswers.userId, await userIdOf("Quill"))
        )
      );

    expect(must(answer, "Quill's answer").answer).toBe("out");
    expect(must(answer, "Quill's answer").lateCancel).toBe(false);
    expect(await decisionsOf("Quill", "late-cancel")).toEqual([]);

    const [decision] = await decisionsOf("Quill", RAID_REMOVED);
    const record = must(decision, "the removal's decision").record;

    expect(record.title).toBe(
      "Quill was removed from The Barrow Deeps by Vexa Duskmere"
    );
    expect(rulesOf(record)).toEqual([
      `Reason: "${QUILL_REASON}"`,
      "A leader's decision, so it does not count against the player",
      "1 soft reserves and 0 holds are kept in case they are added back",
    ]);

    const [notice] = await outboxFor("Quill", RAID_REMOVED);
    const text = must(notice, "the notice to Quill").text;

    expect(text).toStartWith(
      "Vexa Duskmere removed you from The Barrow Deeps on "
    );
    expect(text).toContain(`Reason: "${QUILL_REASON}".`);
    expect(text).toContain("It does not count against your record.");
    expect(text).toEndWith(
      "Your soft reserves and holds are kept in case you are added back."
    );
  });

  test("the removed player sees why, and cannot sign up, reserve or be removed twice", async () => {
    const mine = await page(quill);

    expect(mine.me.removed?.by).toBe("Vexa Duskmere");
    expect(mine.me.removed?.reason).toBe(QUILL_REASON);
    expect(mine.me.picks).toEqual([]);

    const yes = await call("POST", `${raidPath()}/standing`, {
      token: quill,
      body: { answer: "in" },
    });

    expect(yes.status).toBe(409);
    expect(errorOf(yes)).toBe(
      "A leader removed you from this raid. Only a leader can add you back."
    );

    const items = await raidItems("barrow-deeps");
    const reserve = await call("POST", `${raidPath()}/reserves`, {
      token: quill,
      body: { itemId: must(items[1], "another item").id },
    });

    expect(reserve.status).toBe(409);
    expect(await isInLineup("Quill")).toBe(false);

    const again = await remove("Quill", vexa);

    expect(again.status).toBe(409);
    expect(errorOf(again)).toBe("Quill is already removed from this raid");
  });

  test("a player who is not signed up cannot be removed", async () => {
    const res = await remove("Tobin", vexa);

    expect(res.status).toBe(409);
    expect(errorOf(res)).toBe("Tobin is not signed up for this raid");
  });

  test("adding the player back signs them up again, restores their reserves and tells them", async () => {
    const added = bodyOf(ADDED, await addBack("Quill", vexa));

    expect(added.restored).toBe(1);

    const after = await page(vexa);

    expect(after.removed).toEqual([]);
    expect(namesIn(after).has("Quill")).toBe(true);

    const mine = await page(quill);

    expect(mine.me.removed).toBeNull();
    expect(mine.me.standing).toBe("in");
    expect(mine.me.picks.length).toBe(1);

    const [notice] = await outboxFor("Quill", "raid-added-back");

    expect(must(notice, "the notice to Quill").text).toMatch(
      /^Vexa Duskmere added you back to The Barrow Deeps on .+\. You are signed up again\. Your soft reserves and holds are back\.$/
    );
    expect(await decisionsOf("Quill", "raid-added-back")).toHaveLength(1);

    // not removed any more: there is nothing to add back, and their own answers work again
    expect(await statusOf(addBack("Quill", vexa))).toBe(409);
    expect(
      await statusOf(
        call("POST", `${raidPath()}/standing`, {
          token: quill,
          body: { answer: "in" },
        })
      )
    ).toBe(200);
  });

  test("a removal without a reason says so and tells the player without one", async () => {
    expect(await statusOf(remove("Thistle", vexa))).toBe(200);

    const decisions = await decisionsOf("Thistle", RAID_REMOVED);
    const rules = rulesOf(must(decisions.at(-1), "the latest removal").record);
    const notices = await outboxFor("Thistle", RAID_REMOVED);
    const latest = must(notices.at(-1), "the notice to Thistle").text;

    expect(decisions).toHaveLength(2);
    expect(rules[0]).toBe("No reason was given");
    expect(latest).not.toContain("Reason:");
    expect(latest).toMatch(
      /^Vexa Duskmere removed you from The Barrow Deeps on [^.]+\. It does not count against your record\.$/
    );
    expect(await statusOf(addBack("Thistle", vexa))).toBe(200);
  });

  test("a reason longer than the limit is refused", async () => {
    const res = await remove("Thistle", vexa, "x".repeat(201));

    expect(res.status).toBe(422);
    expect(await removedNames(vexa)).toEqual([]);
  });
});

describe("removing a player before the line-up settles", () => {
  test("the line-up plans itself again without them, nobody is offered a place, and adding back plans them in", async () => {
    const before = await page(vexa, onyxia);

    expect(namesIn(before).has("Tobin")).toBe(true);

    const removed = bodyOf(
      REMOVED,
      await remove("Tobin", vexa, "Sitting this one out", onyxia)
    );

    expect(removed.offered).toBe(0);

    const after = await page(vexa, onyxia);

    expect(namesIn(after).has("Tobin")).toBe(false);
    expect(after.raid.fill.signed).toBe(before.raid.fill.signed - 1);
    expect(after.removed.map((entry) => entry.name)).toEqual(["Tobin"]);

    // a later answer by someone else plans the raid again: the removed player stays out
    const lysa = await tokenFor("Lysa");

    for (const answer of ["out", "in"]) {
      expect(
        await statusOf(
          call("POST", `${raidPath(onyxia)}/standing`, {
            token: lysa,
            body: { answer },
          })
        )
      ).toBe(200);
    }

    expect(await isInLineup("Tobin", onyxia)).toBe(false);

    expect(await statusOf(addBack("Tobin", vexa, onyxia))).toBe(200);

    const back = await page(vexa, onyxia);

    expect(namesIn(back).has("Tobin")).toBe(true);
    expect(back.raid.fill.signed).toBe(before.raid.fill.signed);
    expect(back.removed).toEqual([]);
  });
});

describe("where a removal changes nobody else's place", () => {
  test("a player on standby is simply out: no place opens", async () => {
    const [standby] = await db()
      .select({ name: schema.characters.firstName })
      .from(schema.raidRoster)
      .innerJoin(
        schema.characters,
        eq(schema.characters.id, schema.raidRoster.characterId)
      )
      .where(
        and(
          eq(schema.raidRoster.raidId, barrow),
          eq(schema.raidRoster.benched, true)
        )
      );
    const name = must(standby, "a player on standby").name;
    const removed = bodyOf(REMOVED, await remove(name, vexa));

    expect(removed.offered).toBe(0);
    expect(await isInLineup(name)).toBe(false);
    expect(await decisionsOf(name, "drop")).toEqual([]);
    expect(await statusOf(addBack(name, vexa))).toBe(200);
    expect(await isInLineup(name)).toBe(true);
  });

  test("in a raid that has started the player leaves and can be added back, with no offers and no late cancel", async () => {
    const start = await db()
      .select({ startsAt: schema.scheduledRaids.startsAt })
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow));
    const planned = must(start[0], "the raid").startsAt;

    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: new Date(Date.now() - 30 * 60_000) })
      .where(eq(schema.scheduledRaids.id, barrow));

    try {
      const removed = bodyOf(
        REMOVED,
        await remove("Ashfall", vexa, "Disconnected for good")
      );

      expect(removed.offered).toBe(0);
      expect(await isInLineup("Ashfall")).toBe(false);
      expect(await decisionsOf("Ashfall", "late-cancel")).toEqual([]);
      expect(await decisionsOf("Ashfall", "drop")).toEqual([]);
      expect(await statusOf(addBack("Ashfall", vexa))).toBe(200);
      expect(await isInLineup("Ashfall")).toBe(true);
    } finally {
      await db()
        .update(schema.scheduledRaids)
        .set({ startsAt: planned })
        .where(eq(schema.scheduledRaids.id, barrow));
    }
  });

  test("nobody is removed from a raid that is over or cancelled", async () => {
    for (const [status, words] of [
      ["done", "this raid is over"],
      ["cancelled", "this raid was cancelled"],
    ] as const) {
      await db()
        .update(schema.scheduledRaids)
        .set({ status })
        .where(eq(schema.scheduledRaids.id, onyxia));

      const res = await remove("Lysa", vexa, undefined, onyxia);

      expect(res.status).toBe(409);
      expect(errorOf(res)).toBe(words);
      expect(await statusOf(addBack("Lysa", vexa, onyxia))).toBe(409);
    }

    await db()
      .update(schema.scheduledRaids)
      .set({ status: "confirmed" })
      .where(eq(schema.scheduledRaids.id, onyxia));
  });

  test("a player of another community's raid is not found", async () => {
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/players/00000000-0000-7000-8000-000000000000/remove`,
      { token: vexa, body: {} }
    );

    expect(res.status).toBe(404);
  });
});
