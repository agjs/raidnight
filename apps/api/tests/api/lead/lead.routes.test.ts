import { beforeAll, describe, expect, test } from "bun:test";
import {
  endRaid,
  isRole,
  refreshRoster,
  settleRaid,
  shortageFor,
} from "../../../src/api/lead";
import { decideOffer, openOffer } from "../../../src/api/loot";
import { characterRows } from "../../../src/api/raids";
import {
  finishDrop,
  setStanding,
  UNDO_MINUTES,
} from "../../../src/api/standing";
import {
  and,
  db,
  devSeed,
  eq,
  inArray,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { handlers } from "../../../src/queues/handlers";
import { requireAt } from "../../../src/lib/collections/require";
import { explainRoster } from "../../../src/lib/explain/explain";
import { type IStoredRoster } from "../../../src/lib/explain/explain.types";
import { zonedToInstant } from "../../../src/lib/time/time";
import { must } from "../../helpers/must";

interface IRes {
  status: number;
  body: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// The value at a path in a response body; missing parts read as undefined.
function pathOf(body: unknown, ...keys: string[]): unknown {
  return keys.reduce<unknown>(
    (current, key) => (isRecord(current) ? current[key] : undefined),
    body
  );
}

function textOf(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new Error(`expected ${label} to be text`);
  }

  return value;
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

async function statusOf(request: Promise<IRes>): Promise<number> {
  const res = await request;

  return res.status;
}

// The first row of a query; a query that finds nothing is a failed expectation.
async function firstOf<T>(
  query: PromiseLike<readonly T[]>,
  label: string
): Promise<T> {
  const rows = await query;

  return must(rows.at(0), label);
}

async function countOf(
  query: PromiseLike<readonly unknown[]>
): Promise<number> {
  const rows = await query;

  return rows.length;
}

async function settledAtOf(
  query: PromiseLike<{ settledAt: Date | null }>
): Promise<Date | null> {
  const row = await query;

  return row.settledAt;
}

async function levelOf(query: PromiseLike<{ level: string }>): Promise<string> {
  const result = await query;

  return result.level;
}

async function filterIn<T>(
  query: PromiseLike<readonly T[]>,
  predicate: (item: T) => boolean
): Promise<T[]> {
  const items = await query;

  return items.filter(predicate);
}

async function findIn<T>(
  query: PromiseLike<readonly T[]>,
  predicate: (item: T) => boolean,
  label: string
): Promise<T> {
  const items = await query;

  return must(items.find(predicate), label);
}

async function statusOfRow(
  query: PromiseLike<{ status: string }>
): Promise<string> {
  const row = await query;

  return row.status;
}

const userIdOf = async (name: string) => {
  const user = await firstOf(
    db()
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.displayName, name)),
    `the user ${name}`
  );

  return user.id;
};

async function tokenFor(name: string): Promise<string> {
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: await userIdOf(name) }),
    })
  );
  const m = /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "");

  if (!m) {
    throw new Error(`no session for ${name}`);
  }

  return requireAt(must(m, "m"), 1, "the captured value");
}

const HOUR = 3_600_000;

// Yes-sayers: two tanks, two healers and damage, so the ten-player raid has a line-up to settle.
const YES = [
  "Brakk",
  "Oxhide",
  "Mendra",
  "Lumen",
  "Vexa",
  "Korrin",
  "Ashfall",
  "Nyx",
  "Dunmar",
  "Quill",
];

let vexa: string;

let raidId: string;

let startsAt: number;

const raidRow = () =>
  firstOf(
    db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId)),
    "the raid"
  );

const rosterIds = async () => {
  const rows = await db()
    .select({ id: schema.raidRoster.characterId })
    .from(schema.raidRoster)
    .where(eq(schema.raidRoster.raidId, raidId));

  return rows.map((entry) => entry.id);
};

const characterOf = async (name: string) => {
  const character = await firstOf(
    db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.firstName, name)),
    `the character ${name}`
  );

  return character.id;
};

function isStoredRoster(value: unknown): value is IStoredRoster {
  return (
    isRecord(value) &&
    Array.isArray(value.bosses) &&
    Array.isArray(value.candidates)
  );
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  vexa = await tokenFor("Vexa");
});

describe("one raid, from the invitation to attendance", () => {
  test("a leader starts it with its time: it is confirmed and everyone is told once", async () => {
    // the next Wednesday at 20:00 Copenhagen time at least two days ahead: an evening most sample players are usually free
    const tz = "Europe/Copenhagen";

    for (let day = 2; day < 10; day++) {
      const d = new Date(Date.now() + day * 24 * HOUR);
      const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          weekday: "short",
          year: "numeric",
          month: "numeric",
          day: "numeric",
        })
          .formatToParts(d)
          .map((part) => [part.type, part.value])
      );

      if (parts.weekday === "Wed") {
        startsAt = zonedToInstant(
          tz,
          Number(parts.year),
          Number(parts.month),
          Number(parts.day),
          20,
          0
        );
        break;
      }
    }

    const made = await call("POST", "/api/lead/raids", {
      token: vexa,
      body: { raidKey: "barrow-deeps", lengthHours: 3, startsAt },
    });

    expect(made.status).toBe(200);
    raidId = textOf(pathOf(made.body, "raidId"), "the raid id");
    expect(await statusOfRow(raidRow())).toBe("confirmed");
    const told = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, raidId),
          eq(schema.outbox.kind, "raid-confirmed")
        )
      );

    expect(told.length).toBeGreaterThan(40);
    expect(new Set(told.map((message) => message.userId)).size).toBe(
      told.length
    );
  });

  test("players answer yes and are in the line-up", async () => {
    for (const name of YES) {
      const r = await call(
        "POST",
        `/api/raids/${encodeURIComponent(raidId)}/standing`,
        {
          token: await tokenFor(name),
          body: { answer: "in" },
        }
      );

      expect(r.status).toBe(200);
    }

    const roster = await rosterIds();

    for (const name of YES) {
      expect(roster).toContain(await characterOf(name));
    }
  });

  // M2: usual hours predict, a pressed yes commits.
  test("a player who never answered has no place, however free they usually are", async () => {
    const yes = new Set(await Promise.all(YES.map(characterOf)));
    const silent = await filterIn(rosterIds(), (id) => !yes.has(id));

    expect(silent).toEqual([]);
  });

  // M4: everyone who answered hears where they stand.
  test("when the line-up settles, every player who said yes is told their place", async () => {
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/settle`, {
          token: vexa,
        })
      )
    ).toBe(200);
    const users = await Promise.all(YES.map(userIdOf));
    const outcomes = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, raidId),
          inArray(schema.outbox.userId, users),
          inArray(schema.outbox.kind, ["spot-offer", "raid-standby"])
        )
      );

    expect(new Set(outcomes.map((message) => message.userId)).size).toBe(
      YES.length
    );
  });

  test("a player who says they can't make it leaves the line-up", async () => {
    const r = await call(
      "POST",
      `/api/raids/${encodeURIComponent(raidId)}/standing`,
      {
        token: await tokenFor("Dunmar"),
        body: { answer: "out" },
      }
    );

    expect(r.status).toBe(200);
    expect(pathOf(r.body, "lateCancel")).toBe(false);
    // M6: a slip can be undone. The place is kept for a few minutes, and saying yes again changes nothing.
    expect(pathOf(r.body, "undoMinutes")).toBe(UNDO_MINUTES);
    expect(await rosterIds()).toContain(await characterOf("Dunmar"));
    expect(
      await countOf(
        db()
          .select()
          .from(schema.spotOffers)
          .where(eq(schema.spotOffers.raidId, raidId))
      )
    ).toBe(0);
    await call("POST", `/api/raids/${encodeURIComponent(raidId)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "in" },
    });
    expect(await finishDrop(raidId, await characterOf("Dunmar"))).toBeNull();
    expect(await rosterIds()).toContain(await characterOf("Dunmar"));
    // a no that stands goes to the offer flow once the undo time is over
    await call("POST", `/api/raids/${encodeURIComponent(raidId)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "out" },
    });
    await finishDrop(raidId, await characterOf("Dunmar"));
    expect(await rosterIds()).not.toContain(await characterOf("Dunmar"));
    // coming back after that is a new yes: an open place for the role, or standby. Nobody is pushed out.
    await call("POST", `/api/raids/${encodeURIComponent(raidId)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "in" },
    });
    expect(await rosterIds()).toContain(await characterOf("Dunmar"));
    await call("POST", `/api/raids/${encodeURIComponent(raidId)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "out" },
    });
    await finishDrop(raidId, await characterOf("Dunmar"));
    expect(await rosterIds()).not.toContain(await characterOf("Dunmar"));
  });

  // M2: a late cancellation needs a commitment to break.
  test("a first no close to the start, from someone who never said yes, is not a late cancellation", async () => {
    const raid = await raidRow();
    const wren = await findIn(
      characterRows(raid.communityId),
      (char) => char.firstName === "Wren",
      "the character Wren"
    );
    const answer = await setStanding(
      wren.userId,
      wren,
      raid,
      "out",
      startsAt - 2 * HOUR
    );

    expect(answer.lateCancel).toBe(false);
  });

  test("the raid cannot be ended before it starts, and ending it afterwards asks the line-up who came", async () => {
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(raidId)}/end`, {
          token: vexa,
        })
      )
    ).toBe(409);
    const before = await countOf(
      db().select().from(schema.jobs).where(eq(schema.jobs.kind, "notify"))
    );
    const ended = must(
      await endRaid(await raidRow(), startsAt + 3 * HOUR),
      "the ended raid"
    );

    expect(ended.asked).toBeGreaterThan(0);
    expect(await statusOfRow(raidRow())).toBe("done");
    expect(
      await countOf(
        db().select().from(schema.jobs).where(eq(schema.jobs.kind, "notify"))
      )
    ).toBe(before + ended.asked);
    // ending twice does nothing
    expect(await endRaid(await raidRow(), startsAt + 4 * HOUR)).toBeNull();
  });
});

// M3: the line-up settles, and from then on places are kept.
describe("a settled line-up", () => {
  let id: string;
  let start: number;
  const row = () =>
    firstOf(
      db()
        .select()
        .from(schema.scheduledRaids)
        .where(eq(schema.scheduledRaids.id, id)),
      "the settled raid"
    );

  const plan = async () => {
    const entries = await db()
      .select()
      .from(schema.planEntries)
      .where(eq(schema.planEntries.raidId, id));

    return entries
      .map((entry) => `${entry.bossId}:${entry.characterId}:${entry.role}`)
      .sort();
  };

  const sample = async () => {
    const current = await row();

    return characterRows(current.communityId);
  };

  const rosterCount = () =>
    countOf(
      db()
        .select()
        .from(schema.raidRoster)
        .where(eq(schema.raidRoster.raidId, id))
    );

  test("twelve say yes to a ten-player raid and a leader settles it: everyone has a place or sits some bosses out", async () => {
    start = startsAt + 28 * 24 * HOUR;
    const made = await call("POST", "/api/lead/raids", {
      token: vexa,
      body: { raidKey: "barrow-deeps", lengthHours: 3, startsAt: start },
    });

    id = textOf(pathOf(made.body, "raidId"), "the raid id");
    const candidates = await sample();
    const extra = candidates
      .filter(
        (char) =>
          !YES.includes(char.firstName) &&
          (char.mainRole === "ranged" || char.mainRole === "melee")
      )
      .slice(0, 2)
      .map((char) => char.firstName);

    for (const name of [...YES, ...extra]) {
      expect(
        await statusOf(
          call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
            token: await tokenFor(name),
            body: { answer: "in" },
          })
        )
      ).toBe(200);
    }

    expect(await settledAtOf(row())).toBeNull();
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(id)}/settle`, {
          token: vexa,
        })
      )
    ).toBe(200);
    expect(await settledAtOf(row())).not.toBeNull();
    expect(await rosterCount()).toBe(12);
  });

  test("a leader can reopen an early settlement: the line-up plans itself again, then settles as before", async () => {
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(id)}/reopen`, {
          token: await tokenFor("Quill"),
        })
      )
    ).toBe(403);
    const page = await call("GET", `/api/raids/${encodeURIComponent(id)}`, {
      token: vexa,
    });

    expect(pathOf(page.body, "raid", "canReopen")).toBe(true);
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(id)}/reopen`, {
          token: vexa,
        })
      )
    ).toBe(200);
    expect(await settledAtOf(row())).toBeNull();
    // provisional again: an answer changes who is on it
    const dunmar = await findIn(
      sample(),
      (char) => char.firstName === "Dunmar",
      "the character Dunmar"
    );

    await call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "out" },
    });
    const afterOut = await db()
      .select()
      .from(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, id));

    expect(afterOut.map((entry) => entry.characterId)).not.toContain(dunmar.id);
    await call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
      token: await tokenFor("Dunmar"),
      body: { answer: "in" },
    });
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(id)}/reopen`, {
          token: vexa,
        })
      )
    ).toBe(409);
    expect(
      await statusOf(
        call("POST", `/api/lead/raids/${encodeURIComponent(id)}/settle`, {
          token: vexa,
        })
      )
    ).toBe(200);
    expect(await rosterCount()).toBe(12);
  });

  test("planning again after settling moves nobody", async () => {
    const before = await plan();

    await refreshRoster(await row());
    await call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
      token: await tokenFor("Quill"),
      body: { answer: "in" },
    });
    expect(await plan()).toEqual(before);
  });

  test("the reason for a sit-out names the rule that decided that boss", async () => {
    const decision = await firstOf(
      db()
        .select()
        .from(schema.decisions)
        .where(
          and(
            eq(schema.decisions.raidId, id),
            eq(schema.decisions.kind, "roster")
          )
        )
        .limit(1),
      "the roster decision"
    );
    const rec = decision.record;

    expect(isStoredRoster(rec)).toBe(true);

    if (!isStoredRoster(rec)) {
      throw new Error("the roster decision is not a stored roster");
    }

    const boss = must(
      rec.bosses.find((entry) => (entry.sits ?? []).length > 0),
      "a boss with a sit-out"
    );
    const sit = must(boss.sits?.at(0), "the first sit-out");
    const why = must(
      explainRoster(rec, sit.id, "The Barrow Deeps"),
      "the explanation"
    );

    // one boss is named; several decided by the same rule share one line ("4 bosses: ...")
    expect(
      why.paragraphs.some(
        (paragraph) =>
          paragraph.startsWith(`${boss.name}: `) ||
          /^\d+ bosses: /.test(paragraph)
      )
    ).toBe(true);
  });

  test("a yes after settling waits on standby when no place is open for the role, and moves nobody", async () => {
    const before = await plan();
    const tank = await findIn(
      sample(),
      (char) => char.mainRole === "tank" && !YES.includes(char.firstName),
      "a tank outside the yes-sayers"
    );

    expect(
      await statusOf(
        call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
          token: await tokenFor(tank.firstName),
          body: { answer: "in" },
        })
      )
    ).toBe(200);
    const place = await firstOf(
      db()
        .select()
        .from(schema.raidRoster)
        .where(
          and(
            eq(schema.raidRoster.raidId, id),
            eq(schema.raidRoster.characterId, tank.id)
          )
        ),
      "the tank's place"
    );

    expect(place.benched).toBe(true);
    expect(await filterIn(plan(), (entry) => !entry.includes(tank.id))).toEqual(
      before
    );
    const versions = await db()
      .select()
      .from(schema.planVersions)
      .where(eq(schema.planVersions.raidId, id));

    expect(versions.map((version) => version.reason)).toContain(
      `${tank.firstName} said yes after the line-up settled`
    );
    // leaving standby is not a late cancellation and starts no replacement
    const left = await setStanding(
      tank.userId,
      tank,
      await row(),
      "out",
      start - 2 * HOUR
    );

    expect(left.lateCancel).toBe(false);
    expect(
      await countOf(
        db()
          .select()
          .from(schema.spotOffers)
          .where(eq(schema.spotOffers.raidId, id))
      )
    ).toBe(0);
  });

  test("a player who leaves a settled place close to the start cancels late, and two players taking the opening at once fill it once", async () => {
    const dunmar = await findIn(
      sample(),
      (char) => char.firstName === "Dunmar",
      "the character Dunmar"
    );
    const before = await plan();
    const left = await setStanding(
      dunmar.userId,
      dunmar,
      await row(),
      "out",
      start - 2 * HOUR
    );

    expect(left.lateCancel).toBe(true);
    await finishDrop(id, dunmar.id, start - 2 * HOUR + UNDO_MINUTES * 60_000);
    // everyone else stays exactly where they were
    expect(await plan()).toEqual(
      before.filter((entry) => !entry.includes(dunmar.id))
    );
    const open = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, id),
          eq(schema.spotOffers.status, "open")
        )
      );

    expect(open.length).toBeGreaterThan(0);
    const first = must(open.at(0), "the first open offer");

    if (!isRole(first.role)) {
      throw new Error(`the offer role ${first.role} is not a role`);
    }

    const role = first.role;
    const offered = new Set(open.map((offer) => offer.characterId));
    const rosterRows = await db()
      .select({ characterId: schema.raidRoster.characterId })
      .from(schema.raidRoster)
      .where(eq(schema.raidRoster.raidId, id));
    const rostered = new Set(rosterRows.map((entry) => entry.characterId));
    const rival = await findIn(
      sample(),
      (char) =>
        char.mainRole === role &&
        !offered.has(char.id) &&
        !rostered.has(char.id) &&
        char.id !== dunmar.id,
      "a rival of the same role"
    );
    const second = await openOffer(
      await row(),
      rival,
      role,
      20,
      start - 2 * HOUR
    );
    const firstCharacter = await findIn(
      sample(),
      (char) => char.id === first.characterId,
      "the first offer's character"
    );
    const results = await Promise.allSettled([
      decideOffer(
        first.id,
        firstCharacter.userId,
        true,
        start - 2 * HOUR + 1000
      ),
      decideOffer(second, rival.userId, true, start - 2 * HOUR + 1000),
    ]);

    expect(
      results.filter((result) => result.status === "fulfilled").length
    ).toBe(1);
    const taken = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, id),
          eq(schema.spotOffers.status, "accepted")
        )
      );

    expect(taken.length).toBe(1);
    const takenBy = must(taken.at(0), "the accepted offer").characterId;
    // the taker plays, in the offered role, and counts as having said yes
    const playing = await filterIn(
      plan(),
      (entry) => entry.includes(takenBy) && entry.endsWith(`:${role}`)
    );

    expect(playing.length).toBeGreaterThan(0);
    const answer = await firstOf(
      db()
        .select()
        .from(schema.raidAnswers)
        .where(
          and(
            eq(schema.raidAnswers.raidId, id),
            eq(schema.raidAnswers.characterId, takenBy)
          )
        ),
      "the taker's answer"
    );

    expect(answer.answer).toBe("in");
  });
});

// M5: a line-up that settles short.
describe("a raid that settles short", () => {
  const row = (id: string) =>
    firstOf(
      db()
        .select()
        .from(schema.scheduledRaids)
        .where(eq(schema.scheduledRaids.id, id)),
      "the raid"
    );

  const make = async (offsetDays: number, names: string[]) => {
    const made = await call("POST", "/api/lead/raids", {
      token: vexa,
      body: {
        raidKey: "barrow-deeps",
        lengthHours: 3,
        startsAt: startsAt + offsetDays * 24 * HOUR,
      },
    });
    const id = textOf(pathOf(made.body, "raidId"), "the raid id");

    for (const name of names) {
      await call("POST", `/api/raids/${encodeURIComponent(id)}/standing`, {
        token: await tokenFor(name),
        body: { answer: "in" },
      });
    }

    // settled by the clock, not by a leader: that is when the leaders are told of a shortage
    const settled = await settleRaid(await row(id));

    expect(settled.settled).toBe(true);

    return id;
  };

  const outboxOf = (id: string, kind: string) =>
    db()
      .select()
      .from(schema.outbox)
      .where(and(eq(schema.outbox.raidId, id), eq(schema.outbox.kind, kind)));

  test("critically short: the leaders are told, there is no deadline and the raid stays on", async () => {
    // one tank, one healer and two damage for a ten-player raid
    const id = await make(42, ["Brakk", "Mendra", "Vexa", "Quill"]);
    const raid = await row(id);

    expect(await levelOf(shortageFor(raid))).toBe("critical");
    expect(raid.status).toBe("confirmed");
    expect(raid.shortDeadline).toBeNull();
    expect(raid.shortChoice).toBeNull();
    const told = await outboxOf(id, "raid-short");

    expect(told.length).toBeGreaterThan(0);
    expect(must(told.at(0), "the first notice").text).toMatch(
      /is short: .+\. It stays on unless a leader cancels it\.$/
    );
    // nothing is booked to act on it later
    const booked = await db()
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.kind, "short-deadline"));

    expect(booked.filter((job) => job.payload.raidId === id).length).toBe(0);
    // the raid page says so to everyone, with nothing to decide
    const page = await call("GET", `/api/raids/${encodeURIComponent(id)}`, {
      token: await tokenFor("Quill"),
    });

    expect(pathOf(page.body, "raid", "shortage", "level")).toBe("critical");
    expect(pathOf(page.body, "raid", "shortage")).not.toHaveProperty(
      "decideBy"
    );
    expect(await countOf(outboxOf(id, "raid-cancelled"))).toBe(0);
  });

  test("a deadline job from before does nothing, even with an old deadline that has passed", async () => {
    const id = await make(49, ["Brakk", "Mendra", "Vexa", "Quill"]);

    // as the planner once left it: a deadline in the past and no choice made
    await db()
      .update(schema.scheduledRaids)
      .set({ shortDeadline: new Date(Date.now() - HOUR), shortChoice: null })
      .where(eq(schema.scheduledRaids.id, id));
    const before = await row(id);
    const handler = must(handlers["short-deadline"], "the job's handler");

    // a job queued before must still find its handler, and finish
    await handler({ raidId: id });
    expect(await row(id)).toEqual(before);
    expect(before.status).toBe("confirmed");
    expect(await countOf(outboxOf(id, "raid-cancelled"))).toBe(0);
    // the raid page shows the shortage and nothing about a deadline
    const page = await call("GET", `/api/raids/${encodeURIComponent(id)}`, {
      token: vexa,
    });

    const shortage = await shortageFor(before);

    expect(pathOf(page.body, "raid", "shortage")).toEqual({
      level: "critical",
      summary: shortage.summary,
    });
    // the choice that once stopped the deadline is gone
    expect(
      await statusOf(
        call(
          "POST",
          `/api/lead/raids/${encodeURIComponent(id)}/proceed-short`,
          { token: vexa }
        )
      )
    ).toBe(404);
  });

  test("a playable shortage is shown but nobody is asked to decide", async () => {
    // two tanks, three healers and five damage: every boss has its tanks and healers, a damage place is open on some
    const communityOf = await raidRow();
    const community = communityOf.communityId;
    const third = await findIn(
      characterRows(community),
      (char) =>
        char.mainRole === "healer" &&
        !["Mendra", "Lumen"].includes(char.firstName),
      "a third healer"
    );
    const id = await make(56, [
      "Brakk",
      "Oxhide",
      "Mendra",
      "Lumen",
      third.firstName,
      "Vexa",
      "Korrin",
      "Ashfall",
      "Nyx",
      "Quill",
    ]);
    const raid = await row(id);
    const shortage = await shortageFor(raid);

    expect(`${shortage.level}: ${shortage.summary}`).toMatch(
      /^playable: \d damage players? short/
    );
    expect(raid.shortDeadline).toBeNull();
    expect(
      await countOf(
        db()
          .select()
          .from(schema.outbox)
          .where(
            and(
              eq(schema.outbox.raidId, id),
              eq(schema.outbox.kind, "raid-short")
            )
          )
      )
    ).toBe(0);
  });
});
