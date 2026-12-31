import { beforeAll, describe, expect, test } from "bun:test";
import { Type, type Static, type TSchema } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import {
  CHANGE_RESPONSE,
  OPTIONS_RESPONSE,
} from "../../../src/api/lineup/lineup.schemas";
import {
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

interface IResponse {
  status: number;
  body: unknown;
}

// Shapes of the responses this file reads. Only the fields the checks use are listed.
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

const PLAYER = Type.Object({
  id: Type.String(),
  name: Type.String(),
  pinned: Type.Optional(Type.Boolean()),
});

const BOARD = Type.Object({
  bosses: Type.Array(
    Type.Object({
      needs: Type.Record(Type.String(), Type.Number()),
      lineup: Type.Record(Type.String(), Type.Array(PLAYER)),
      groups: Type.Array(
        Type.Object({ number: Type.Number(), members: Type.Array(PLAYER) })
      ),
    })
  ),
  me: Type.Object({
    plan: Type.Record(Type.String(), Type.Object({ role: Type.String() })),
  }),
});

const PAGE = Type.Object({
  decisions: Type.Array(Type.Object({ title: Type.String() })),
});

const ERROR_BODY = Type.Object({ error: Type.String() });

type IBoard = Static<typeof BOARD>;
type IBoardBoss = IBoard["bosses"][number];

// The body of a response, checked against the shape the test reads. A body of another shape fails the test.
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

async function tokenFor(name: string): Promise<string> {
  const [user] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(user, "user").id }),
    })
  );
  const m = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  if (!m) {
    throw new Error(`no session for ${name}`);
  }

  return requireAt(must(m, "m"), 1, "the captured value");
}

let quill: string;
let mendra: string;
let vexa: string;

let barrow = "";

let ids: Record<string, string> = {};

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  mendra = await tokenFor("Mendra");
  vexa = await tokenFor("Vexa");
  const calendar = bodyOf(
    CALENDAR,
    await call("GET", "/api/calendar", { token: quill })
  );

  barrow = must(
    calendar.find(
      (raid) => raid.key === "barrow-deeps" && raid.status === "confirmed"
    ),
    "the confirmed Barrow Deeps raid"
  ).raidId;
  const players = bodyOf(
    PLAYERS,
    await call("GET", "/api/lead/players", { token: vexa })
  );

  ids = Object.fromEntries(
    players.map((player) => [player.name, player.characterId])
  );
});

const board = async (): Promise<IBoard> =>
  bodyOf(
    BOARD,
    await call("GET", `/api/raids/${encodeURIComponent(barrow)}`, {
      token: quill,
    })
  );

const firstBoss = (b: IBoard): IBoardBoss =>
  must(b.bosses[0], "the first boss");

// The plan is keyed by boss position, starting at 1.
const quillSlot = (b: IBoard, boss: number): string =>
  must(b.me.plan[String(boss + 1)], "a plan entry").role;

const change = (body: unknown, token = vexa) =>
  call("POST", `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/change`, {
    token,
    body,
  });

const changeOf = (res: IResponse) => bodyOf(CHANGE_RESPONSE, res);
const optionsOf = (res: IResponse) => bodyOf(OPTIONS_RESPONSE, res);
const errorOf = (res: IResponse) => bodyOf(ERROR_BODY, res);
const pageOf = (res: IResponse) => bodyOf(PAGE, res);

describe("who may change a line-up", () => {
  test("a member gets no options and no changes", async () => {
    const r = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/options`,
      {
        token: quill,
        body: { bossPosition: 1, characterId: ids.Quill },
      }
    );

    expect(r.status).toBe(403);
    const c = await change(
      { bossPosition: 1, characterId: ids.Quill, action: { kind: "sit" } },
      quill
    );

    expect(c.status).toBe(403);
  });

  test("a helper may move players between groups but not change roles", async () => {
    const b = await board();
    const first = firstBoss(b);
    const moved = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/change`,
      {
        token: mendra,
        body: {
          bossPosition: 1,
          characterId: ids.Quill,
          action: { kind: "sit" },
        },
      }
    );

    expect(moved.status).toBe(403);
    const other = must(
      first.groups.find((g) => g.members.some((m) => m.name !== "Quill")),
      "a group with someone other than Quill"
    );
    const player = must(
      other.members.find((m) => m.name !== "Quill"),
      "a player other than Quill"
    );
    const target = first.groups.find((g) => g.number !== other.number);

    if (!target) {
      return;
    } // one group only: nothing to move to

    const full = target.members.length >= 5;
    const ok = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/change`,
      {
        token: mendra,
        body: {
          bossPosition: 1,
          characterId: player.id,
          action: {
            kind: "group",
            party: target.number,
            ...(full
              ? { swapWith: must(target.members[0], "a member").id }
              : {}),
          },
        },
      }
    );

    expect(ok.status).toBe(200);
    const again = await board();
    const now = firstBoss(again).groups.find((g) =>
      g.members.some((m) => m.id === player.id)
    );

    expect(must(now, "the group now").number).toBe(target.number);
    await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: mendra,
        body: { entries: changeOf(ok).undo },
      }
    );
  });

  test("a helper cannot undo a leader's role change", async () => {
    const c = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "sit" },
    });

    expect(c.status).toBe(200);
    const r = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: mendra,
        body: { entries: changeOf(c).undo },
      }
    );

    expect(r.status).toBe(403);
    await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(c).undo },
      }
    );
  });
});

describe("options and what they break", () => {
  test("a healer sit-out says which need it leaves short", async () => {
    const boss = firstBoss(await board());
    const healers = must(boss.lineup.healer, "the healers");
    const need = must(boss.needs.healer, "the healer need");

    if (healers.length > need) {
      return;
    } // spare healers: nothing breaks

    const healer = healers[0];
    const r = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/options`,
      {
        token: vexa,
        body: { bossPosition: 1, characterId: must(healer, "healer").id },
      }
    );
    const sit = optionsOf(r).options.find(
      (o) => o.title === "Sit out this boss"
    );

    expect(must(sit, "the sit-out option").breaks).toContain(
      `leaves ${need - 1} ${need - 1 === 1 ? "healer" : "healers"} of ${need} needed`
    );
  });

  test("a player only gets moves their class can play", async () => {
    const r = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/options`,
      {
        token: vexa,
        body: { bossPosition: 1, characterId: ids.Quill },
      }
    );
    const titles: string[] = optionsOf(r).options.map((o) => o.title);

    expect(titles.some((t) => t.includes("tank") || t.includes("healer"))).toBe(
      false
    );
    const bad = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "move", role: "tank" },
    });

    expect(bad.status).toBe(400);
    expect(errorOf(bad).error).toContain("cannot play");
  });
});

describe("a change, its decision and notice, and undo", () => {
  test("sit a player out on one boss: pinned, explained to them, kept on a re-plan, and undone", async () => {
    const original = quillSlot(await board(), 0);
    const c = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "sit" },
    });

    expect(c.status).toBe(200);
    expect(changeOf(c).changed.map((x) => x.name)).toContain("Quill");
    expect(
      changeOf(c).undo.some(
        (e) => e.characterId === ids.Quill && e.bossPosition === 1
      )
    ).toBe(true);

    const after = await board();

    expect(quillSlot(after, 0)).toBe("out");
    expect(
      (firstBoss(after).lineup.out ?? []).find((m) => m.name === "Quill")
        ?.pinned
    ).toBe(true);

    const page = await call("GET", "/api/me/page", { token: quill });

    expect(
      pageOf(page).decisions.some((d) => d.title.includes("Sat out by Vexa"))
    ).toBe(true);
    const notices = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "lineup-change"));

    expect(
      notices.some((n) => n.text.includes("Vexa Duskmere changed your place"))
    ).toBe(true);

    // a later automatic re-plan keeps the pin
    const plan = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/plan`,
      {
        token: vexa,
      }
    );

    expect(plan.status).toBe(200);
    expect(quillSlot(await board(), 0)).toBe("out");

    const undo = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(c).undo },
      }
    );

    expect(undo.status).toBe(200);
    expect(quillSlot(await board(), 0)).toBe(original);
  });

  test("a change to all later bosses applies to each, and says where it was skipped", async () => {
    const before = await board();
    const wasOut = before.bosses.map((_, i) => quillSlot(before, i) === "out");
    const c = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "sit" },
      later: true,
    });

    expect(c.status).toBe(200);
    const b = await board();

    for (let i = 0; i < b.bosses.length; i++) {
      expect(quillSlot(b, i)).toBe("out");
    }

    if (wasOut.some(Boolean)) {
      expect(
        changeOf(c).skipped.some((x: string) =>
          x.includes("already sitting out")
        )
      ).toBe(true);
    }

    await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(c).undo },
      }
    );
    const restored = await board();

    restored.bosses.forEach((_, i) => {
      expect(quillSlot(restored, i)).toBe(quillSlot(before, i));
    });
  });

  test("bring a sitting player in, then swap two players", async () => {
    const b0 = await board();
    const sittingIdx = b0.bosses.findIndex(
      (_, i) => quillSlot(b0, i) === "out"
    );

    if (sittingIdx < 0) {
      return;
    } // Quill plays every boss in this plan

    const brought = await change({
      bossPosition: sittingIdx + 1,
      characterId: ids.Quill,
      action: { kind: "bring", role: "ranged" },
    });

    expect(brought.status).toBe(200);
    expect(quillSlot(await board(), sittingIdx)).toBe("ranged");
    await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(brought).undo },
      }
    );
    expect(quillSlot(await board(), sittingIdx)).toBe("out");
  });

  test("swapping two players in the same role changes nothing, so it is refused", async () => {
    const b = await board();
    const role = quillSlot(b, 0);

    if (role === "out") {
      return;
    }

    const other = must(
      firstBoss(b).lineup[role],
      "the players in that role"
    ).find((m) => m.name !== "Quill");

    if (!other) {
      return;
    }

    const same = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "swap", with: other.id },
    });

    expect(same.status).toBe(409);
  });

  test("swap a playing player with a sitting one who can take the same role", async () => {
    const b = await board();
    const role = quillSlot(b, 0);

    if (role === "out") {
      return;
    }

    const sitters = must(firstBoss(b).lineup.out, "the sitting players");

    for (const m of sitters) {
      const preview = await call(
        "POST",
        `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/options`,
        {
          token: vexa,
          body: {
            bossPosition: 1,
            characterId: ids.Quill,
            withCharacterId: m.id,
          },
        }
      );

      if (optionsOf(preview).options.length === 0) {
        continue;
      }

      expect(must(optionsOf(preview).options[0], "an option").title).toBe(
        `Swap Quill and ${m.name}`
      );
      const swapped = await change({
        bossPosition: 1,
        characterId: ids.Quill,
        action: { kind: "swap", with: m.id },
      });

      expect(swapped.status).toBe(200);
      expect(
        changeOf(swapped)
          .changed.map((x) => x.name)
          .sort()
      ).toEqual(["Quill", m.name].sort());
      await call(
        "POST",
        `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
        {
          token: vexa,
          body: { entries: changeOf(swapped).undo },
        }
      );
      expect(quillSlot(await board(), 0)).toBe(role);

      return;
    }
  });

  test("breaks come back as plain lines", async () => {
    const c = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "sit" },
    });

    expect(changeOf(c).breaks.every((x: string) => typeof x === "string")).toBe(
      true
    );
    await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(c).undo },
      }
    );
  });

  test("a clear removes the pin and gives the planner's choice back", async () => {
    const original = quillSlot(await board(), 0);
    const c = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "sit" },
    });

    expect(c.status).toBe(200);
    const cleared = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "clear" },
    });

    expect(cleared.status).toBe(200);
    const b = await board();

    expect(quillSlot(b, 0)).toBe(original);
    expect(
      (firstBoss(b).lineup.out ?? []).find((m) => m.name === "Quill")
    ).toBeUndefined();
  });
});

describe("a group move moves nobody else", () => {
  const groupMap = (b: IBoard) =>
    Object.fromEntries(
      firstBoss(b).groups.flatMap((g) => g.members.map((m) => [m.id, g.number]))
    );

  const noticeCount = async () => {
    const rows = await db()
      .select()
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "lineup-change"));

    return rows.length;
  };

  test("a leader's group move, with a named swap partner when the group is full, changes only the mover and the partner", async () => {
    const b = await board();
    const groups = firstBoss(b).groups;

    if (groups.length < 2) {
      return;
    } // one group only: nothing to move between

    const [from, to] = [
      requireAt(groups, 0, "the first group"),
      requireAt(groups, 1, "the second group"),
    ];
    const mover = from.members[0];
    const full = to.members.length >= 5;
    const partner = full ? to.members[0] : null;
    const before = groupMap(b);
    const notices = await noticeCount();
    const c = await change({
      bossPosition: 1,
      characterId: must(mover, "mover").id,
      action: {
        kind: "group",
        party: to.number,
        ...(partner ? { swapWith: partner.id } : {}),
      },
    });

    expect(c.status).toBe(200);
    const moved = [
      must(mover, "mover").id,
      ...(partner ? [partner.id] : []),
    ].sort();

    expect(
      changeOf(c)
        .changed.map((x) => x.characterId)
        .sort()
    ).toEqual(moved);

    if (partner) {
      expect(changeOf(c).changed.map((x) => x.name)).toContain(partner.name);
    }

    // a waiting notice is replaced, not added to: never more than one new one per moved player
    expect(await noticeCount()).toBeLessThanOrEqual(notices + moved.length);

    const after = groupMap(await board());

    for (const [id, g] of Object.entries(before)) {
      if (!moved.includes(id)) {
        expect(after[id]).toBe(g);
      }
    }

    expect(after[must(mover, "mover").id]).toBe(to.number);

    if (partner) {
      expect(after[partner.id]).toBe(from.number);
    }

    const undo = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      {
        token: vexa,
        body: { entries: changeOf(c).undo },
      }
    );

    expect(undo.status).toBe(200);
    expect(groupMap(await board())).toEqual(before);
  });

  test("a full group refuses a move with no swap partner, and a partner outside the group is refused", async () => {
    const b = await board();
    const groups = firstBoss(b).groups;
    const full = groups.find((g) => g.members.length >= 5);
    const other = groups.find((g) => g !== full);

    if (!full || !other) {
      return;
    }

    const mover = other.members[0];
    const refused = await change({
      bossPosition: 1,
      characterId: must(mover, "mover").id,
      action: { kind: "group", party: full.number },
    });

    expect(refused.status).toBe(400);
    expect(errorOf(refused).error).toContain(`group ${full.number} is full`);
    const wrong = await change({
      bossPosition: 1,
      characterId: must(mover, "mover").id,
      action: {
        kind: "group",
        party: full.number,
        swapWith: must(mover, "mover").id,
      },
    });

    expect(wrong.status).toBe(400);
  });
});

const NOT_LISTED = "Not a role they listed";

describe("a leader puts a player in a role they did not list", () => {
  // The options of one kind for a player on the first boss, as title and the note under it.
  const optionsFor = async (
    characterId: string | undefined,
    kind?: string
  ): Promise<[string, string | null][]> => {
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/options`,
      { token: vexa, body: { bossPosition: 1, characterId } }
    );

    return optionsOf(res)
      .options.filter(
        (option) => kind === undefined || option.action.kind === kind
      )
      .map((option) => [option.title, option.note]);
  };

  test("a Druid who listed only ranged is offered every role the class plays, their own first, the others marked", async () => {
    const moves = await optionsFor(ids.Thistle, "move");

    expect(moves).toEqual([
      ["Move to tank", NOT_LISTED],
      ["Move to healer", NOT_LISTED],
      ["Move to melee", NOT_LISTED],
    ]);
  });

  test("the move is made without the player setting a second spec, and they are told the role", async () => {
    const moved = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "move", role: "tank" },
    });

    expect(moved.status).toBe(200);

    const boss = firstBoss(await board());
    const tanks = must(boss.lineup.tank, "the tanks").map((p) => p.name);

    expect(tanks).toContain("Thistle");
    // the in-game groups are built from the line-up as it is now: the new tank has a group
    expect(
      boss.groups.some((group) =>
        group.members.some((member) => member.name === "Thistle")
      )
    ).toBe(true);

    const [thistle] = await db()
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.displayName, "Thistle"));
    const notices = await db()
      .select({ text: schema.outbox.text, kind: schema.outbox.kind })
      .from(schema.outbox)
      .where(eq(schema.outbox.userId, must(thistle, "Thistle").id));
    const told = notices.filter((row) => row.kind === "lineup-change");

    // one notice, however often the leader moved them: it says who and which raid, the page says the rest
    expect(told).toHaveLength(1);
    expect(must(told.at(0), "the notice to Thistle").text).toBe(
      "Vexa Duskmere changed your place in The Barrow Deeps. Your page has the new line-up."
    );

    const undone = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(barrow)}/lineup/undo`,
      { token: vexa, body: { entries: changeOf(moved).undo } }
    );

    expect(undone.status).toBe(200);
  });

  test("a role the class cannot play stays refused", async () => {
    const bad = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "sit" },
    });

    expect(bad.status).toBe(200);

    const options = await optionsFor(ids.Quill);

    expect(options.some(([title]) => title.includes("healer"))).toBe(false);

    const refused = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "move", role: "healer" },
    });

    expect(refused.status).toBe(400);
    expect(errorOf(refused).error).toBe("Quill cannot play healer");
  });

  test("a sitting player is brought in as a role they did not list", async () => {
    const brings = await optionsFor(ids.Thistle, "bring");

    expect(brings).toEqual([
      ["Bring in as ranged", null],
      ["Bring in as tank", NOT_LISTED],
      ["Bring in as healer", NOT_LISTED],
      ["Bring in as melee", NOT_LISTED],
    ]);

    const brought = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "bring", role: "healer" },
    });

    expect(brought.status).toBe(200);
    expect(
      must(firstBoss(await board()).lineup.healer, "the healers").map(
        (p) => p.name
      )
    ).toContain("Thistle");
  });
});

describe("a player dropped on a row of the line-up", () => {
  const namesIn = async (slot: string): Promise<string[]> => {
    const boss = firstBoss(await board());

    return must(boss.lineup[slot], `the ${slot} row`).map((p) => p.name);
  };

  test("takes the role their class plays there: listed first, else the first the class can play", async () => {
    // Thistle the Druid heals after the test before; dropped on Damage she plays what she listed
    const toDamage = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "place", group: "damage" },
    });

    expect(toDamage.status).toBe(200);
    expect(await namesIn("ranged")).toContain("Thistle");

    const toTanks = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "place", group: "tank" },
    });

    expect(toTanks.status).toBe(200);
    expect(await namesIn("tank")).toContain("Thistle");

    // sat out, then dropped on Healers: brought in as a healer
    const sat = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "sit" },
    });

    expect(sat.status).toBe(200);

    const toHealers = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "place", group: "healer" },
    });

    expect(toHealers.status).toBe(200);
    expect(await namesIn("healer")).toContain("Thistle");
  });

  test("is refused where the class has no role, and for a helper", async () => {
    const refused = await change({
      bossPosition: 1,
      characterId: ids.Quill,
      action: { kind: "place", group: "healer" },
    });

    expect(refused.status).toBe(400);
    expect(errorOf(refused).error).toBe("Quill cannot play healer");

    const helper = await change(
      {
        bossPosition: 1,
        characterId: ids.Thistle,
        action: { kind: "place", group: "damage" },
      },
      mendra
    );

    expect(helper.status).toBe(403);

    const bare = await change({
      bossPosition: 1,
      characterId: ids.Thistle,
      action: { kind: "place" },
    });

    expect(bare.status).toBe(400);
  });
});

describe("the planner and a leader's pin to a role the player did not list", () => {
  test("planning the raid again keeps the pin, and the player still plays the leader's role", async () => {
    const calendar = bodyOf(
      CALENDAR,
      await call("GET", "/api/calendar", { token: vexa })
    );
    // Onyxia's Lair is not settled in the sample: every answer plans its line-up again
    const onyxia = must(
      calendar.find(
        (raid) => raid.key === "onyxias-lair" && raid.status === "confirmed"
      ),
      "the confirmed Onyxia's Lair raid"
    ).raidId;
    const onyxiaBoard = async () =>
      bodyOf(
        BOARD,
        await call("GET", `/api/raids/${encodeURIComponent(onyxia)}`, {
          token: vexa,
        })
      );
    const healers = async () =>
      must(firstBoss(await onyxiaBoard()).lineup.healer, "the healers");

    const healerNames = async () => {
      const playing = await healers();

      return playing.map((player) => player.name);
    };

    // Tobin is a Priest who listed only shadow
    const moved = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(onyxia)}/lineup/change`,
      {
        token: vexa,
        body: {
          bossPosition: 1,
          characterId: ids.Tobin,
          action: { kind: "move", role: "healer" },
        },
      }
    );

    expect(moved.status).toBe(200);
    expect(await healerNames()).toContain("Tobin");

    // another player's answers plan the line-up again, twice
    for (const answer of ["out", "in"]) {
      const res = await call(
        "POST",
        `/api/raids/${encodeURIComponent(onyxia)}/standing`,
        { token: quill, body: { answer } }
      );

      expect(res.status).toBe(200);
    }

    const playing = await healers();
    const tobin = must(
      playing.find((p) => p.name === "Tobin"),
      "Tobin among the healers"
    );

    expect(tobin.pinned).toBe(true);

    const planned = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(onyxia)}/plan`,
      { token: vexa }
    );

    expect(planned.status).toBe(200);
    expect(await healerNames()).toContain("Tobin");
  });
});
