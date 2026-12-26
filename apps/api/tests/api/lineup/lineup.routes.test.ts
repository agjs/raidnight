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
      notices.some((n) => n.text.includes("Vexa changed your place"))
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

    expect(await noticeCount()).toBe(notices + moved.length);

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
