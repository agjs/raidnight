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
import {
  characterRows,
  gearBlockedIdsOf,
  raidById,
} from "../../../src/api/raids";
import { createBot } from "../../../src/bot/core/bot";
import { cid } from "../../../src/bot/core/custom-id";
import { runOutboxOnce } from "../../../src/bot/outbox/outbox";
import { FakeTransport } from "../../../src/clients/discord/discord-fake-transport";
import { type IOutMessage } from "../../../src/clients/discord/discord-transport.types";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { inviteCode, sampleCommunity } from "../../helpers/sample";
import { must } from "../../helpers/must";

/*
 * A raid's gear bar, through the routes and the bot, on the sample community's Onyxia's Lair: confirmed, not
 * settled, the first thirty sample players signed up. Vexa leads. The sample characters wear real gear: Mirel
 * (762), Solenne (757), Edda (757) and Odalys (755) are in dungeon rares, Bram (786), Varro (798) and Rurik (790)
 * in the best gear before raids, Kestrel (964), Finch (964) and Cass (956) in raid gear. None of them has
 * answered. Nyx (757) and Tobin (never verified, no gear on record) are signed up already.
 */
interface IResponse {
  status: number;
  body: unknown;
}

const NULLABLE_NUMBER = Type.Union([Type.Number(), Type.Null()]);

const STEP = Type.Object({
  name: Type.String(),
  score: Type.Number(),
  about: Type.String(),
});

const PAGE = Type.Object({
  raid: Type.Object({ fill: Type.Object({ signed: Type.Number() }) }),
  me: Type.Union([Type.Object({ standing: Type.String() }), Type.Null()]),
  gear: Type.Object({
    bar: Type.Union([STEP, Type.Null()]),
    mine: Type.Union([
      Type.Object({
        name: Type.String(),
        score: NULLABLE_NUMBER,
        itemLevel: NULLABLE_NUMBER,
        verified: Type.Boolean(),
        verdict: Type.String(),
        letIn: Type.Boolean(),
        asked: Type.Boolean(),
      }),
      Type.Null(),
    ]),
    below: Type.Array(
      Type.Object({
        characterId: Type.String(),
        name: Type.String(),
        score: NULLABLE_NUMBER,
        verified: Type.Boolean(),
        signedUp: Type.Boolean(),
      })
    ),
  }),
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

const ERROR_BODY = Type.Object({ error: Type.String() });
const BAR_SET = Type.Object({
  ok: Type.Literal(true),
  bar: Type.Union([STEP, Type.Null()]),
  below: Type.Number(),
});
const STEPS = Type.Object({
  steps: Type.Array(STEP),
  defaultScore: NULLABLE_NUMBER,
});
const CREATED = Type.Object({ raidId: Type.String() });

const SITE = "https://planner.test";
const LET_IN = "raid-let-in";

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

async function userOf(name: string) {
  const [user] = await db()
    .select({ id: schema.users.id, discordId: schema.users.discordId })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(user, `the user ${name}`);
}

async function tokenForUser(userId: string): Promise<string> {
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId }),
    })
  );
  const match = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  return requireAt(must(match, "a session"), 1, "the token");
}

async function tokenFor(name: string): Promise<string> {
  const user = await userOf(name);

  return tokenForUser(user.id);
}

let vexa = "";
let onyxia = "";
let ids: Record<string, string> = {};

const idOf = (name: string) => must(ids[name], `the character ${name}`);
const raidPath = (raidId = onyxia) =>
  `/api/raids/${encodeURIComponent(raidId)}`;
const page = async (token: string, raidId = onyxia) =>
  bodyOf(PAGE, await call("GET", raidPath(raidId), { token }));
const errorOf = (res: IResponse) => bodyOf(ERROR_BODY, res).error;
const setBar = (score: number | null, token = vexa, raidId = onyxia) =>
  call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/gear-bar`, {
    token,
    body: { score },
  });
const letIn = (name: string, token = vexa) =>
  call(
    "POST",
    `/api/lead/raids/${encodeURIComponent(onyxia)}/players/${encodeURIComponent(idOf(name))}/let-in`,
    { token }
  );
const answer = async (name: string, standing: "in" | "out") =>
  call("POST", `${raidPath()}/standing`, {
    token: await tokenFor(name),
    body: { answer: standing },
  });

async function statusOf(response: Promise<IResponse>): Promise<number> {
  const settled = await response;

  return settled.status;
}

type Board = Static<typeof PAGE>;

async function signedOf(board: Promise<Board>): Promise<number> {
  const loaded = await board;

  return loaded.raid.fill.signed;
}

async function gearOf(board: Promise<Board>): Promise<Board["gear"]> {
  const loaded = await board;

  return loaded.gear;
}

async function mineOf(board: Promise<Board>): Promise<Board["gear"]["mine"]> {
  const gear = await gearOf(board);

  return gear.mine;
}

async function barOf(board: Promise<Board>): Promise<Board["gear"]["bar"]> {
  const gear = await gearOf(board);

  return gear.bar;
}

async function answerOf(name: string): Promise<string | undefined> {
  const user = await userOf(name);
  const [row] = await db()
    .select({ answer: schema.raidAnswers.answer })
    .from(schema.raidAnswers)
    .where(
      and(
        eq(schema.raidAnswers.raidId, onyxia),
        eq(schema.raidAnswers.userId, user.id)
      )
    );

  return row?.answer;
}

// The leaders' list of players under the bar, as "name:signed-up or turned away".
async function belowList(token = vexa): Promise<string[]> {
  const board = await page(token);

  return board.gear.below
    .map((entry) => `${entry.name}:${entry.signedUp ? "in" : "away"}`)
    .sort();
}

const actionIds = (message: IOutMessage): string[] =>
  message.rows
    .flat()
    .flatMap((button) => (button.kind === "action" ? [button.id] : []));

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  vexa = await tokenFor("Vexa");
  const calendar = bodyOf(
    CALENDAR,
    await call("GET", "/api/calendar", { token: vexa })
  );

  onyxia = must(
    calendar.find(
      (raid) => raid.key === "onyxias-lair" && raid.status === "confirmed"
    ),
    "the confirmed Onyxia's Lair raid"
  ).raidId;
  ids = Object.fromEntries(
    bodyOf(
      PLAYERS,
      await call("GET", "/api/lead/players", { token: vexa })
    ).map((player) => [player.name, player.characterId])
  );
});

describe("a raid without a gear bar", () => {
  test("shows no requirement and takes anyone's yes", async () => {
    const board = await page(await tokenFor("Odalys"));

    expect(board.gear).toEqual({ bar: null, mine: null, below: [] });
    expect(await statusOf(answer("Odalys", "in"))).toBe(200);
    expect(await statusOf(answer("Odalys", "out"))).toBe(200);
  });
});

describe("setting the bar", () => {
  test("the steps a leader picks from; a member cannot ask for them", async () => {
    const steps = bodyOf(
      STEPS,
      await call("GET", "/api/lead/gear-steps", { token: vexa })
    );

    expect(steps.steps.map((step) => step.score)).toEqual([720, 780, 890]);
    expect(steps.defaultScore).toBeNull();
    expect(
      await statusOf(
        call("GET", "/api/lead/gear-steps", { token: await tokenFor("Quill") })
      )
    ).toBe(403);
  });

  test("only a leader sets it, and only on one of the steps", async () => {
    expect(await statusOf(setBar(780, await tokenFor("Quill")))).toBe(403);
    expect(await statusOf(setBar(780, await tokenFor("Mendra")))).toBe(403);

    const offStep = await setBar(750);

    expect(offStep.status).toBe(400);
    expect(errorOf(offStep)).toBe("that is not one of the gear steps");
    expect(await barOf(page(vexa))).toBeNull();
  });

  test("raising it drops nobody: those signed up stay, and the leaders see who is now under it", async () => {
    const before = await page(vexa);
    const set = bodyOf(BAR_SET, await setBar(780));
    const after = await page(vexa);

    expect(set.bar).toEqual({
      name: "0.5 set or equal",
      score: 780,
      about: "Best dungeon gear, with some epics",
    });
    expect(after.gear.bar?.score).toBe(780);
    expect(after.raid.fill.signed).toBe(before.raid.fill.signed);
    expect(await answerOf("Nyx")).toBe("in");
    expect(await answerOf("Tobin")).toBe("in");

    const below = after.gear.below;

    expect(set.below).toBe(below.length);
    expect(below.every((entry) => entry.signedUp)).toBe(true);
    expect(below.find((entry) => entry.name === "Nyx")).toMatchObject({
      score: 757,
      verified: true,
    });
    // never verified: nothing to measure, so listed without a score
    expect(below.find((entry) => entry.name === "Tobin")).toMatchObject({
      score: null,
      verified: false,
    });
    // raid-geared and signed up: not listed
    expect(below.some((entry) => entry.name === "Brakk")).toBe(false);
  });

  test("a member sees the requirement and their own gear against it, never the list", async () => {
    const board = await page(await tokenFor("Nyx"));

    expect(board.gear.bar?.name).toBe("0.5 set or equal");
    expect(board.gear.mine).toEqual({
      name: "Nyx",
      score: 757,
      itemLevel: 61.3,
      verified: true,
      verdict: "below",
      letIn: false,
      asked: false,
    });
    expect(board.gear.below).toEqual([]);
    // signed up before the bar: still signed up, and a yes again is still a yes
    expect(board.me?.standing).toBe("in");
    expect(await statusOf(answer("Nyx", "in"))).toBe(200);
  });
});

describe("choosing who plays first", () => {
  test("picking a preset decides the line-up and leaves the raid's gear bar where it stands", async () => {
    const picked = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(onyxia)}/priorities`,
      { token: vexa, body: { presetSlug: "balanced" } }
    );

    expect(picked.status).toBe(200);
    expect(await barOf(page(vexa))).toMatchObject({ score: 780 });
  });
});

describe("signing up to a raid with a bar", () => {
  test("a player over the bar signs up as ever", async () => {
    expect(await statusOf(answer("Kestrel", "in"))).toBe(200);
    expect(await answerOf("Kestrel")).toBe("in");
    expect(await mineOf(page(await tokenFor("Kestrel")))).toMatchObject({
      verdict: "ok",
    });
  });

  test("a player under it is not signed up, is told why with the numbers, and the leaders see the try", async () => {
    const refused = await answer("Mirel", "in");

    expect(refused.status).toBe(409);
    expect(errorOf(refused)).toBe(
      "This raid asks for gear score 780 (0.5 set or equal: best dungeon gear, with some epics). Mirel is at 762, so you are not signed up yet. A leader can let you in anyway."
    );
    expect(await answerOf("Mirel")).toBeUndefined();

    const mine = await mineOf(page(await tokenFor("Mirel")));

    expect(mine).toMatchObject({ score: 762, verdict: "below", asked: true });
    expect(await belowList()).toContain("Mirel:away");
  });

  test("a player who says they can't make it is not asked about gear", async () => {
    expect(await statusOf(answer("Solenne", "out"))).toBe(200);
    expect(await belowList()).not.toContain("Solenne:away");
  });

  test("a character that was never verified cannot be measured: verify first, or ask a leader", async () => {
    await db()
      .update(schema.characters)
      .set({ verifiedAt: null })
      .where(eq(schema.characters.id, idOf("Cass")));

    const refused = await answer("Cass", "in");

    expect(refused.status).toBe(409);
    expect(errorOf(refused)).toContain(
      "Cass's gear is not on record yet: verify Cass with Battle.net on your profile, or ask a leader to let you in."
    );
    expect(await mineOf(page(await tokenFor("Cass")))).toMatchObject({
      score: null,
      itemLevel: null,
      verified: false,
      verdict: "unmeasured",
      asked: true,
    });

    // verified, the same gear is enough
    await db()
      .update(schema.characters)
      .set({ verifiedAt: new Date() })
      .where(eq(schema.characters.id, idOf("Cass")));
    expect(await statusOf(answer("Cass", "in"))).toBe(200);
    expect(await belowList()).not.toContain("Cass:away");
  });

  test("on Discord the yes button changes nothing: the card says what the raid asks for", async () => {
    const edda = await userOf("Edda");
    const raid = await raidById(onyxia);
    const transport = new FakeTransport();
    const now = raid.startsAt.getTime() - 3 * 86_400_000;
    const bot = createBot({ transport, site: SITE, now: () => now });

    await bot.onInbound({
      type: "button",
      interactionId: "i-gear",
      token: "tok",
      discordUserId: edda.discordId,
      channelId: `dm-${edda.discordId}`,
      messageId: "m",
      customId: cid("st", onyxia, "in"),
    });

    const reply = must(transport.lastResponse(), "the reply").reply;

    expect(reply.mode).toBe("update");
    expect(reply.message.content).toContain(
      "This raid asks for gear score 780 (0.5 set or equal: best dungeon gear, with some epics). Edda is at 757, so you are not signed up yet. A leader can let you in anyway."
    );
    expect(reply.message.card?.note).toContain(
      "Needs: 0.5 set or equal · gear score 780"
    );
    expect(actionIds(reply.message)).toEqual([]);
    expect(await answerOf("Edda")).toBeUndefined();
    expect(await belowList()).toContain("Edda:away");
  });

  test("on Discord a player over the bar signs up, and their card names the requirement before they do", async () => {
    const finch = await userOf("Finch");
    const raid = await raidById(onyxia);
    const transport = new FakeTransport();
    const now = raid.startsAt.getTime() - 3 * 86_400_000;
    const bot = createBot({ transport, site: SITE, now: () => now });
    const pressed = (standing: "in" | "out") =>
      bot.onInbound({
        type: "button",
        interactionId: `i-${standing}`,
        token: "tok",
        discordUserId: finch.discordId,
        channelId: `dm-${finch.discordId}`,
        messageId: "m",
        customId: cid("st", onyxia, standing),
      });

    await pressed("in");
    expect(await answerOf("Finch")).toBe("in");
    expect(
      must(transport.lastResponse(), "the reply").reply.message.content
    ).toContain("You are signed up");
  });
});

describe("a leader lets a player in anyway", () => {
  test("only a leader can", async () => {
    expect(await statusOf(letIn("Mirel", await tokenFor("Mendra")))).toBe(403);
    expect(await statusOf(letIn("Mirel", await tokenFor("Mirel")))).toBe(403);
    expect(await answerOf("Mirel")).toBeUndefined();
  });

  test("the player is signed up like anyone else, leaves the list, and is told on Discord", async () => {
    const signedBefore = await signedOf(page(vexa));

    expect(await statusOf(letIn("Mirel"))).toBe(200);
    expect(await answerOf("Mirel")).toBe("in");
    expect(await signedOf(page(vexa))).toBe(signedBefore + 1);
    expect(await belowList()).not.toContain("Mirel:away");
    expect(await belowList()).not.toContain("Mirel:in");
    expect(await mineOf(page(await tokenFor("Mirel")))).toMatchObject({
      verdict: "below",
      letIn: true,
      asked: false,
    });

    const mirel = await userOf("Mirel");
    const notices = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.userId, mirel.id),
          eq(schema.outbox.raidId, onyxia),
          eq(schema.outbox.kind, LET_IN)
        )
      );

    expect(notices.length).toBe(1);

    const transport = new FakeTransport();
    const raid = await raidById(onyxia);

    await db()
      .update(schema.outbox)
      .set({ nextAttemptAt: new Date(0) });
    await runOutboxOnce(
      {
        transport,
        site: SITE,
        now: () => raid.startsAt.getTime() - 3 * 86_400_000 + 12 * 3_600_000,
        dmChannels: new Map(),
      },
      500
    );

    const sent = transport.log.flatMap((entry) =>
      entry.via !== "respond" && entry.discordUserId === mirel.discordId
        ? [entry.message.content]
        : []
    );

    expect(
      sent.some((text) =>
        text.startsWith(
          "Vexa Duskmere let you in to **Onyxia's Lair**. You are signed up."
        )
      )
    ).toBe(true);
  });

  test("it is on the record, with the numbers", async () => {
    const [decision] = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, onyxia),
          eq(schema.decisions.subjectCharacterId, idOf("Mirel")),
          eq(schema.decisions.kind, LET_IN)
        )
      );

    expect(must(decision, "the record").record).toMatchObject({
      title: "Mirel was let in to Onyxia's Lair by Vexa Duskmere",
      rules: [
        "The raid asks for gear score 780 (0.5 set or equal)",
        "Mirel is at 762",
        "A leader's decision for this raid only",
      ],
    });
  });

  test("let in, the player can step out and come back without asking again", async () => {
    expect(await statusOf(answer("Mirel", "out"))).toBe(200);
    expect(await statusOf(answer("Mirel", "in"))).toBe(200);
    expect(await answerOf("Mirel")).toBe("in");
  });

  test("a tentative yes the bar turned away comes in as tentative when a leader lets the player in", async () => {
    // Cass steps out and loses the verification, so the bar turns the next yes away
    expect(await statusOf(answer("Cass", "out"))).toBe(200);
    await db()
      .update(schema.characters)
      .set({ verifiedAt: null })
      .where(eq(schema.characters.id, idOf("Cass")));

    const refused = await call("POST", `${raidPath()}/standing`, {
      token: await tokenFor("Cass"),
      body: { answer: "in", tentative: true },
    });

    expect(refused.status).toBe(409);
    expect(await statusOf(letIn("Cass"))).toBe(200);

    const [row] = await db()
      .select({
        answer: schema.raidAnswers.answer,
        tentative: schema.raidAnswers.tentative,
      })
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, onyxia),
          eq(schema.raidAnswers.characterId, idOf("Cass"))
        )
      );

    expect(must(row, "the answer")).toEqual({ answer: "in", tentative: true });
  });

  test("a player a leader removed is added back, not let in", async () => {
    const removed = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(onyxia)}/players/${encodeURIComponent(idOf("Garrick"))}/remove`,
      { token: vexa, body: {} }
    );

    expect(removed.status).toBe(200);

    const refused = await letIn("Garrick");

    expect(refused.status).toBe(409);
    expect(errorOf(refused)).toBe(
      "Garrick was removed from this raid: add them back instead"
    );
  });
});

describe("raising the bar again", () => {
  test("nobody is dropped, the list grows, and a player now under it is turned away", async () => {
    const signedBefore = await signedOf(page(vexa));
    const set = bodyOf(BAR_SET, await setBar(890));
    const board = await page(vexa);

    expect(set.bar?.name).toBe("Raid-geared");
    expect(board.raid.fill.signed).toBe(signedBefore);
    // Oxhide (792) passed 780 and is under 890 now: still signed up, and listed
    expect(await answerOf("Oxhide")).toBe("in");
    expect(await belowList()).toContain("Oxhide:in");
    // Mirel was let in to this raid: the bar does not apply to them, wherever it stands
    expect(await belowList()).not.toContain("Mirel:in");

    const refused = await answer("Bram", "in");

    expect(refused.status).toBe(409);
    expect(errorOf(refused)).toContain(
      "This raid asks for gear score 890 (Raid-geared: mostly epics, item level 66 and up). Bram is at 786"
    );
  });

  test("the open place of a dropped player is offered only to players the bar lets in", async () => {
    const raid = await raidById(onyxia);
    const community = must(await sampleCommunity(), "the sample community");
    const chars = await characterRows(community.id);
    const answers = await db()
      .select({ characterId: schema.raidAnswers.characterId })
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, onyxia),
          eq(schema.raidAnswers.answer, "in")
        )
      );
    const signedUp = new Set(answers.map((row) => row.characterId));
    const blocked = await gearBlockedIdsOf(raid, chars, signedUp);

    // under the bar and not signed up: not offered a place
    expect(blocked.has(idOf("Bram"))).toBe(true);
    expect(blocked.has(idOf("Varro"))).toBe(true);
    // raid-geared: offered
    expect(blocked.has(idOf("Hesper"))).toBe(false);
    // under the bar but signed up before it, or let in by a leader: still in the raid's pool
    expect(blocked.has(idOf("Oxhide"))).toBe(false);
    expect(blocked.has(idOf("Mirel"))).toBe(false);
  });

  test("taking the bar away lets everyone sign up again and empties the list", async () => {
    const set = bodyOf(BAR_SET, await setBar(null));

    expect(set).toEqual({ ok: true, bar: null, below: 0 });
    expect(await gearOf(page(vexa))).toEqual({
      bar: null,
      mine: null,
      below: [],
    });
    expect(await statusOf(answer("Bram", "in"))).toBe(200);
  });
});

describe("starting a raid with a bar", () => {
  test("the leader names a step, and the new raid asks for it", async () => {
    const made = bodyOf(
      CREATED,
      await call("POST", "/api/lead/raids", {
        token: vexa,
        body: { raidKey: "barrow-deeps", gearMin: 720 },
      })
    );

    expect(await barOf(page(vexa, made.raidId))).toEqual({
      name: "Dungeon blues",
      score: 720,
      about: "All rares, item level 58 and up",
    });
  });

  test("a number that is not a step is refused", async () => {
    const refused = await call("POST", "/api/lead/raids", {
      token: vexa,
      body: { raidKey: "barrow-deeps", gearMin: 800 },
    });

    expect(refused.status).toBe(400);
  });

  test("a leader who names none gets the bar of their default preset", async () => {
    const leader = await userOf("Vexa");

    await db()
      .update(schema.priorityPresets)
      .set({
        minimums: { gearMin: 780, noShowsAllowed: 1, longestWaitSpots: 2 },
      })
      .where(eq(schema.priorityPresets.ownerUserId, leader.id));

    const steps = bodyOf(
      STEPS,
      await call("GET", "/api/lead/gear-steps", { token: vexa })
    );

    expect(steps.defaultScore).toBe(780);

    const made = bodyOf(
      CREATED,
      await call("POST", "/api/lead/raids", {
        token: vexa,
        body: { raidKey: "barrow-deeps" },
      })
    );

    expect(await barOf(page(vexa, made.raidId))).toMatchObject({ score: 780 });
  });
});

describe("a new member who came through a raid's invite link", () => {
  test("lands on a raid page that says what the raid asks for and that their gear is not on record", async () => {
    const made = bodyOf(
      CREATED,
      await call("POST", "/api/lead/raids", {
        token: vexa,
        body: { raidKey: "onyxias-lair", gearMin: 780 },
      })
    );
    const community = must(await sampleCommunity(), "the sample community");
    const [user] = await db()
      .insert(schema.users)
      .values({ discordId: "gear-bar-newcomer", displayName: "Newcomer" })
      .returning({ id: schema.users.id });
    const newcomer = must(user, "the new user");
    const [character] = await db()
      .insert(schema.characters)
      .values({
        userId: newcomer.id,
        firstName: "Newcomer",
        surname: "Fresh",
        region: "EU",
        faction: "Horde",
        class: "Druid",
        mainRole: "ranged",
        spec: "balance",
      })
      .returning({ id: schema.characters.id });

    await db()
      .insert(schema.memberships)
      .values({
        communityId: community.id,
        userId: newcomer.id,
        role: "member",
        characterId: must(character, "the new character").id,
      });
    expect(await inviteCode()).not.toBe("");

    const token = await tokenForUser(newcomer.id);
    const board = await page(token, made.raidId);

    expect(board.gear.bar).toMatchObject({
      name: "0.5 set or equal",
      score: 780,
    });
    expect(board.gear.mine).toEqual({
      name: "Newcomer",
      score: null,
      itemLevel: null,
      verified: false,
      verdict: "unmeasured",
      letIn: false,
      asked: false,
    });

    const refused = await call("POST", `${raidPath(made.raidId)}/standing`, {
      token,
      body: { answer: "in" },
    });

    expect(refused.status).toBe(409);
    expect(errorOf(refused)).toBe(
      "This raid asks for gear score 780 (0.5 set or equal: best dungeon gear, with some epics). Newcomer's gear is not on record yet: verify Newcomer with Battle.net on your profile, or ask a leader to let you in."
    );
  });
});
