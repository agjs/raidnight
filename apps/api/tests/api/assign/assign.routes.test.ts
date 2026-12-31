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
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

/*
 * A leader signs a member up for a raid on their behalf and puts them in a place, through the routes, on the
 * sample community. Vexa leads, Mendra helps, Quill is a signed-up member. Barrow Deeps is settled (places are
 * kept); Onyxia's Lair still plans itself with every answer.
 */
interface IResponse {
  status: number;
  body: unknown;
}

const SEAT = Type.Object({ id: Type.String(), name: Type.String() });

const PAGE = Type.Object({
  bosses: Type.Array(
    Type.Object({
      needs: Type.Record(Type.String(), Type.Number()),
      lineup: Type.Record(Type.String(), Type.Array(SEAT)),
      groups: Type.Array(
        Type.Object({ number: Type.Number(), members: Type.Array(SEAT) })
      ),
    })
  ),
  me: Type.Object({ standing: Type.String() }),
  removed: Type.Array(Type.Object({ name: Type.String() })),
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

const ASSIGNABLE = Type.Object({
  players: Type.Array(
    Type.Object({
      characterId: Type.String(),
      name: Type.String(),
      cls: Type.String(),
      role: Type.String(),
      listed: Type.Boolean(),
    })
  ),
});

const ASSIGNED = Type.Object({
  ok: Type.Literal(true),
  role: Type.String(),
  summary: Type.String(),
});

const ERROR_BODY = Type.Object({ error: Type.String() });
const SIGNED_UP = "raid-signed-up";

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

const idOf = (name: string) => must(ids[name], `the character ${name}`);
const leadPath = (raidId: string) =>
  `/api/lead/raids/${encodeURIComponent(raidId)}`;
const page = async (token: string, raidId: string) =>
  bodyOf(
    PAGE,
    await call("GET", `/api/raids/${encodeURIComponent(raidId)}`, { token })
  );
const assignable = (token: string, raidId: string, group?: string) =>
  call(
    "GET",
    `${leadPath(raidId)}/assignable${group === undefined ? "" : `?group=${group}`}`,
    { token }
  );
const assign = (
  name: string,
  token: string,
  raidId: string,
  place: { bossPosition?: number; group?: string; party?: number } = {}
) =>
  call(
    "POST",
    `${leadPath(raidId)}/players/${encodeURIComponent(idOf(name))}/assign`,
    { token, body: { bossPosition: 1, ...place } }
  );
const remove = (name: string, raidId: string) =>
  call(
    "POST",
    `${leadPath(raidId)}/players/${encodeURIComponent(idOf(name))}/remove`,
    { token: vexa, body: {} }
  );
const errorOf = (res: IResponse) => bodyOf(ERROR_BODY, res).error;

async function statusOf(response: Promise<IResponse>): Promise<number> {
  const settled = await response;

  return settled.status;
}

async function standingOf(token: string, raidId: string): Promise<string> {
  const board = await page(token, raidId);

  return board.me.standing;
}

async function removedNames(raidId: string): Promise<string[]> {
  const board = await page(vexa, raidId);

  return board.removed.map((entry) => entry.name);
}

async function noticesOf(name: string, raidId: string): Promise<string[]> {
  const rows = await outboxFor(name, raidId, SIGNED_UP);

  return rows.map((row) => row.text);
}

async function decisionCount(
  name: string,
  raidId: string,
  kind: string
): Promise<number> {
  const rows = await decisionsOf(name, raidId, kind);

  return rows.length;
}

// The names in each in-game group of the first boss, by group number.
async function groupsOf(raidId: string): Promise<Map<number, string[]>> {
  const board = await page(vexa, raidId);

  return new Map(
    must(board.bosses[0], "the first boss").groups.map((group) => [
      group.number,
      group.members.map((member) => member.name),
    ])
  );
}

async function openHealerOffers(raidId: string): Promise<number> {
  const offers = await openOffers(raidId);

  return offers.filter((offer) => offer.role === "healer").length;
}

// The names in one row of one boss of the line-up, as the leader's page shows it.
async function namesIn(
  raidId: string,
  slot: string,
  bossPosition = 1
): Promise<string[]> {
  const board = await page(vexa, raidId);
  const boss = must(board.bosses[bossPosition - 1], "the boss");

  return (boss.lineup[slot] ?? []).map((seat) => seat.name);
}

async function answerOf(name: string, raidId: string) {
  const [row] = await db()
    .select()
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, raidId),
        eq(schema.raidAnswers.userId, await userIdOf(name))
      )
    );

  return row;
}

async function outboxFor(name: string, raidId: string, kind: string) {
  return db()
    .select()
    .from(schema.outbox)
    .where(
      and(
        eq(schema.outbox.userId, await userIdOf(name)),
        eq(schema.outbox.raidId, raidId),
        eq(schema.outbox.kind, kind)
      )
    )
    .orderBy(schema.outbox.id);
}

async function decisionsOf(name: string, raidId: string, kind: string) {
  return db()
    .select()
    .from(schema.decisions)
    .where(
      and(
        eq(schema.decisions.raidId, raidId),
        eq(schema.decisions.subjectCharacterId, idOf(name)),
        eq(schema.decisions.kind, kind)
      )
    );
}

async function openOffers(raidId: string) {
  return db()
    .select()
    .from(schema.spotOffers)
    .where(
      and(
        eq(schema.spotOffers.raidId, raidId),
        eq(schema.spotOffers.status, "open")
      )
    );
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

  barrow = confirmed("barrow-deeps");
  onyxia = confirmed("onyxias-lair");
  ids = Object.fromEntries(
    bodyOf(
      PLAYERS,
      await call("GET", "/api/lead/players", { token: vexa })
    ).map((player) => [player.name, player.characterId])
  );
});

describe("who may sign a player up", () => {
  test("a member and a helper cannot see the list or sign anyone up", async () => {
    expect(await statusOf(assignable(quill, barrow))).toBe(403);
    expect(await statusOf(assignable(mendra, barrow))).toBe(403);
    expect(await statusOf(assign("Jorah", quill, barrow))).toBe(403);
    expect(await statusOf(assign("Jorah", mendra, barrow))).toBe(403);
    expect(await answerOf("Jorah", barrow)).toBeUndefined();
  });
});

describe("who a leader can put in an open place", () => {
  test("members not in the raid whose class plays there: those who listed the role first, then by name", async () => {
    const list = bodyOf(
      ASSIGNABLE,
      await assignable(vexa, barrow, "healer")
    ).players;
    const names = list.map((player) => player.name);
    const listed = list.filter((player) => player.listed);
    const others = list.filter((player) => !player.listed);

    expect(list.every((player) => player.role === "healer")).toBe(true);
    expect(names).toEqual([
      ...listed.map((player) => player.name).toSorted(),
      ...others.map((player) => player.name).toSorted(),
    ]);
    expect(listed.map((player) => player.name)).toContain("Jorah");
    expect(others.map((player) => player.name)).toContain("Alder");
    // a hunter cannot heal, and a signed-up player is in the raid already
    expect(names).not.toContain("Bram");
    expect(names).not.toContain("Quill");
  });

  test("without a row everyone is listed in their main role", async () => {
    const list = bodyOf(ASSIGNABLE, await assignable(vexa, barrow)).players;
    const bram = must(
      list.find((player) => player.name === "Bram"),
      "Bram"
    );

    expect(bram).toEqual({
      characterId: idOf("Bram"),
      name: "Bram",
      cls: "Hunter",
      role: "ranged",
      listed: true,
    });
  });
});

describe("signing a player up for a settled raid", () => {
  test("they are in, in that role on that boss, on record as signed up by the leader, and told", async () => {
    expect(await namesIn(barrow, "healer")).not.toContain("Jorah");

    const done = bodyOf(
      ASSIGNED,
      await assign("Jorah", vexa, barrow, { group: "healer" })
    );

    expect(done.role).toBe("healer");
    expect(done.summary).toBe("Jorah is in as healer and has been told.");
    expect(await namesIn(barrow, "healer")).toContain("Jorah");

    const answer = must(await answerOf("Jorah", barrow), "Jorah's answer");

    expect(answer.answer).toBe("in");
    expect(answer.lateCancel).toBe(false);
    expect(await decisionsOf("Jorah", barrow, "late-cancel")).toEqual([]);

    const [decision] = await decisionsOf("Jorah", barrow, SIGNED_UP);

    expect(must(decision, "the record").record.title).toBe(
      "Jorah was signed up for The Barrow Deeps by Vexa Duskmere"
    );
    expect(must(decision, "the record").record.signedUpBy).toBe(
      "Vexa Duskmere"
    );

    const notices = await outboxFor("Jorah", barrow, SIGNED_UP);

    expect(notices.map((notice) => notice.text)).toEqual([
      "Vexa Duskmere signed you up for The Barrow Deeps as healer. Can't make it? Say so below.",
    ]);
    // one message, not a second one about the place
    expect(await outboxFor("Jorah", barrow, "lineup-change")).toEqual([]);

    // the player sees themself signed up, and can still say no
    const jorah = await tokenFor("Jorah");

    expect(await standingOf(jorah, barrow)).toBe("in");
    expect(
      await statusOf(
        call("POST", `/api/raids/${encodeURIComponent(barrow)}/standing`, {
          token: jorah,
          body: { answer: "out" },
        })
      )
    ).toBe(200);
  });

  test("a player who said they can't make it can be signed up: the answer becomes yes", async () => {
    expect(must(await answerOf("Jorah", barrow), "the no").answer).toBe("out");
    expect(
      await statusOf(assign("Jorah", vexa, barrow, { group: "healer" }))
    ).toBe(200);
    expect(must(await answerOf("Jorah", barrow), "the yes").answer).toBe("in");
  });

  test("a player who just dropped out of a place is signed up again while it is still held for them", async () => {
    const thistle = await tokenFor("Thistle");
    const out = await call(
      "POST",
      `/api/raids/${encodeURIComponent(barrow)}/standing`,
      { token: thistle, body: { answer: "out" } }
    );

    expect(out.status).toBe(200);
    expect(await statusOf(assign("Thistle", vexa, barrow))).toBe(200);
    expect(must(await answerOf("Thistle", barrow), "the yes").answer).toBe(
      "in"
    );
    expect(await standingOf(thistle, barrow)).toBe("in");
  });

  test("a player who is in the raid already is not signed up twice", async () => {
    const again = await assign("Jorah", vexa, barrow, { group: "healer" });

    expect(again.status).toBe(409);
    expect(errorOf(again)).toBe("Jorah is already signed up for this raid");
  });

  test("a role the class cannot play is refused", async () => {
    const res = await assign("Bram", vexa, barrow, { group: "healer" });

    expect(res.status).toBe(400);
    expect(errorOf(res)).toBe("Bram cannot play healer");
    expect(await answerOf("Bram", barrow)).toBeUndefined();
  });

  test("a role the player did not list is the leader's call", async () => {
    const done = bodyOf(
      ASSIGNED,
      await assign("Alder", vexa, barrow, { group: "healer", bossPosition: 2 })
    );

    expect(done.summary).toBe("Alder is in as healer and has been told.");
    expect(await namesIn(barrow, "healer", 2)).toContain("Alder");
  });

  test("from the groups view they play their main role in the group chosen", async () => {
    const before = await page(vexa, barrow);
    const groups = must(before.bosses[0], "the first boss").groups;
    const roomy = must(
      groups.find((group) => group.members.length < 5),
      "a group with room"
    ).number;
    const done = bodyOf(
      ASSIGNED,
      await assign("Bram", vexa, barrow, { party: roomy })
    );

    expect(done.role).toBe("ranged");

    const after = await groupsOf(barrow);

    expect(after.get(roomy)).toContain("Bram");
  });

  test("the offers for a place the leader fills are closed, and nobody else is asked", async () => {
    // a healer leaves: the place is offered on
    const healers = await namesIn(barrow, "healer");
    const healer = must(
      healers.find((name) => name !== "Jorah" && name !== "Alder"),
      "a healer with a place"
    );

    expect(await statusOf(remove(healer, barrow))).toBe(200);
    expect(await openHealerOffers(barrow)).toBeGreaterThan(0);
    expect(
      await statusOf(assign("Peregrine", vexa, barrow, { group: "healer" }))
    ).toBe(200);

    // every boss has its healers, so nobody else is offered the place
    const board = await page(vexa, barrow);

    expect(
      board.bosses.every(
        (boss) => (boss.lineup.healer ?? []).length >= (boss.needs.healer ?? 0)
      )
    ).toBe(true);
    expect(await openHealerOffers(barrow)).toBe(0);
  });

  test("a player the leader removed is added back by it, without a second notice", async () => {
    expect(await statusOf(remove("Quill", barrow))).toBe(200);
    expect(await removedNames(barrow)).toContain("Quill");

    const done = bodyOf(
      ASSIGNED,
      await assign("Quill", vexa, barrow, { group: "damage" })
    );

    expect(done.summary).toBe("Quill is in as ranged and has been told.");
    expect(await removedNames(barrow)).not.toContain("Quill");
    expect(await namesIn(barrow, "ranged")).toContain("Quill");
    expect(await decisionCount("Quill", barrow, "raid-added-back")).toBe(1);
    expect(await outboxFor("Quill", barrow, "raid-added-back")).toEqual([]);
    expect(await noticesOf("Quill", barrow)).toHaveLength(1);
  });

  test("a character the game says is not attuned is still signed up by the leader: it is the leader's call", async () => {
    const [candidate] = bodyOf(
      ASSIGNABLE,
      await assignable(vexa, onyxia, "damage")
    ).players;
    const player = must(candidate, "someone not in the raid yet");

    // on record as read from the game, three quests short of the raid's chain
    await db()
      .insert(schema.characterRaidEntry)
      .values({
        characterId: player.characterId,
        raidKey: "onyxias-lair",
        finished: false,
        questsDone: 11,
        questsTotal: 14,
      })
      .onConflictDoUpdate({
        target: [
          schema.characterRaidEntry.characterId,
          schema.characterRaidEntry.raidKey,
        ],
        set: { finished: false, questsDone: 11 },
      });

    expect(
      await statusOf(assign(player.name, vexa, onyxia, { group: "damage" }))
    ).toBe(200);
    expect(
      must(await answerOf(player.name, onyxia), "the leader's yes").answer
    ).toBe("in");
  });

  test("a gear bar does not stop it: the leader's choice lets the player in", async () => {
    expect(
      await statusOf(
        call("POST", `${leadPath(barrow)}/gear-bar`, {
          token: vexa,
          body: { score: 890 },
        })
      )
    ).toBe(200);
    // the player's own yes is turned away by the bar
    await db()
      .update(schema.characters)
      .set({ gearScore: 100 })
      .where(eq(schema.characters.id, idOf("Cass")));

    const own = await call(
      "POST",
      `/api/raids/${encodeURIComponent(barrow)}/standing`,
      { token: await tokenFor("Cass"), body: { answer: "in" } }
    );

    expect(own.status).toBe(409);
    expect(
      await statusOf(assign("Cass", vexa, barrow, { group: "damage" }))
    ).toBe(200);
    expect(must(await answerOf("Cass", barrow), "the yes").answer).toBe("in");

    const [turnaway] = await db()
      .select()
      .from(schema.raidGearTurnaways)
      .where(
        and(
          eq(schema.raidGearTurnaways.raidId, barrow),
          eq(schema.raidGearTurnaways.characterId, idOf("Cass"))
        )
      );

    expect(must(turnaway, "the let-in mark").letInAt).not.toBeNull();
    expect(await decisionCount("Cass", barrow, "raid-let-in")).toBe(1);
    expect(
      await statusOf(
        call("POST", `${leadPath(barrow)}/gear-bar`, {
          token: vexa,
          body: { score: null },
        })
      )
    ).toBe(200);
  });
});

describe("signing a player up for a raid that still plans itself", () => {
  test("they are in, in the role chosen, and told once", async () => {
    const done = bodyOf(
      ASSIGNED,
      await assign("Varro", vexa, onyxia, { group: "healer" })
    );

    expect(done.summary).toBe("Varro is in as healer and has been told.");
    expect(await namesIn(onyxia, "healer")).toContain("Varro");
    expect(must(await answerOf("Varro", onyxia), "the yes").answer).toBe("in");
    expect(await noticesOf("Varro", onyxia)).toEqual([
      "Vexa Duskmere signed you up for Onyxia's Lair as healer. Can't make it? Say so below.",
    ]);
  });

  test("in a role they did not list, the leader's choice holds over the planner's", async () => {
    const done = bodyOf(
      ASSIGNED,
      await assign("Edda", vexa, onyxia, { group: "healer" })
    );

    expect(done.role).toBe("healer");
    expect(await namesIn(onyxia, "healer")).toContain("Edda");
  });
});

describe("what a leader's sign-up never does", () => {
  test("a player who said yes to another raid at that time is not signed up, and the leader is told why", async () => {
    // Onyxia's Lair moved onto the Barrow Deeps evening: Varro said yes there
    const [raid] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, barrow));
    const [other] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, onyxia));
    const was = must(other, "Onyxia's Lair").startsAt;

    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: must(raid, "Barrow Deeps").startsAt })
      .where(eq(schema.scheduledRaids.id, onyxia));

    const res = await assign("Varro", vexa, barrow, { group: "healer" });

    await db()
      .update(schema.scheduledRaids)
      .set({ startsAt: was })
      .where(eq(schema.scheduledRaids.id, onyxia));

    expect(res.status).toBe(409);
    expect(errorOf(res)).toBe("Varro said yes to another raid at that time");
    expect(await answerOf("Varro", barrow)).toBeUndefined();
    expect(await outboxFor("Varro", barrow, SIGNED_UP)).toEqual([]);
  });

  test("nobody is signed up for a raid that is over or cancelled", async () => {
    const [over] = await db()
      .select({ id: schema.scheduledRaids.id })
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.status, "done"));
    const ended = await assign("Rurik", vexa, must(over, "a past raid").id);

    expect(ended.status).toBe(409);
    expect(errorOf(ended)).toBe("this raid is over");

    await db()
      .update(schema.scheduledRaids)
      .set({ status: "cancelled" })
      .where(eq(schema.scheduledRaids.id, onyxia));

    const cancelled = await assign("Rurik", vexa, onyxia);
    const list = await assignable(vexa, onyxia);

    await db()
      .update(schema.scheduledRaids)
      .set({ status: "confirmed" })
      .where(eq(schema.scheduledRaids.id, onyxia));

    expect(cancelled.status).toBe(409);
    expect(errorOf(cancelled)).toBe("this raid was cancelled");
    expect(list.status).toBe(409);
    expect(await answerOf("Rurik", onyxia)).toBeUndefined();
  });

  test("a boss the raid does not have is refused before anything is written", async () => {
    const res = await assign("Rurik", vexa, barrow, { bossPosition: 99 });

    expect(res.status).toBe(404);
    expect(await answerOf("Rurik", barrow)).toBeUndefined();
  });
});
