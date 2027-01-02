import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "bun:test";
import { treaty } from "@elysiajs/eden";
import { addonPlan } from "../../../src/api/addon";
import { refreshRoster } from "../../../src/api/lead";
import { planRows, raidById } from "../../../src/api/raids";
import { unpack } from "../../../src/lib/addon/addon-format";
import { app } from "../../../src/config/app";
import { loadBarrow, type IBarrow } from "../../helpers/barrow";
import {
  and,
  db,
  devSeed,
  eq,
  isNotNull,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const HOUR = 3_600_000;
const api = treaty(app);

interface ICookie {
  headers: { cookie: string };
}
type MoveBody = Parameters<
  ReturnType<typeof api.api.lead.raids>["teams"]["move"]["post"]
>[0];

async function signIn(name: string): Promise<ICookie> {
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

let night: IBarrow;
let leader: ICookie;
let member: ICookie;

const lead = (id = night.raid.id) => api.api.lead.raids({ id });

async function startAt(startsAt: number, settledAt: Date | null = null) {
  await db()
    .update(schema.scheduledRaids)
    .set({ startsAt: new Date(startsAt), settledAt })
    .where(eq(schema.scheduledRaids.id, night.raid.id));
}

async function split(
  mode: "fill" | "even" | "hand",
  more: { startsAt?: number; leaderCharacterId?: string; ask?: boolean } = {}
): Promise<string> {
  const { data, error } = await lead().split.post({ mode, ...more }, leader);

  expect(error).toBeNull();

  return must(data, "team B").raidId;
}

async function teams(id = night.raid.id, who = leader) {
  const { data } = await api.api.raids({ id }).teams.get(who);
  const page = must(data, "the teams");
  const [first, second] = page.teams;
  const ofTeam = (team: typeof first) =>
    must(team, "a team").players.map((player) => player.characterId);

  return {
    page,
    A: ofTeam(first),
    B: ofTeam(second),
    aside: page.aside.map((player) => player.characterId),
  };
}

async function move(body: MoveBody) {
  const { error } = await lead().teams.move.post(body, leader);

  expect(error).toBeNull();
}

async function rolesOf(raidId: string, characterId: string) {
  const rows = await planRows(raidId);

  return [
    ...new Set(
      rows
        .filter((row) => row.characterId === characterId)
        .map((row) => row.role)
    ),
  ];
}

const all = () => night.characters.map((character) => character.id).toSorted();

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  night = await loadBarrow();
  leader = await signIn("Vexa");
  member = await signIn("Quill");
});

// each test starts with one team, three days ahead, and everyone in the community signed up for it
beforeEach(async () => {
  await db()
    .delete(schema.scheduledRaids)
    .where(isNotNull(schema.scheduledRaids.splitFromId));

  for (const table of [
    schema.raidAnswers,
    schema.lineupPins,
    schema.raidRoster,
    schema.softReserves,
    schema.itemHolds,
    schema.outbox,
  ]) {
    await db().delete(table).where(eq(table.raidId, night.raid.id));
  }

  await startAt(Date.now() + 72 * HOUR);
  await db()
    .insert(schema.raidAnswers)
    .values(
      night.characters.map((character, index) => ({
        raidId: night.raid.id,
        userId: character.userId,
        characterId: character.id,
        answer: "in" as const,
        answeredAt: new Date(Date.now() - (100 - index) * 60_000),
      }))
    );
  const { raid } = await loadBarrow();

  await refreshRoster(raid);
});

describe("splitting a raid", () => {
  test("Team A is filled, and everyone else is in Team B", async () => {
    const second = await split("fill");
    const { page, A, B, aside } = await teams();
    const size = must(page.teams[0], "team A").size;

    expect(A.length).toBe(Math.min(size, night.characters.length));
    expect([...A, ...B].toSorted()).toEqual(all());
    expect(aside).toEqual([]);
    expect(page.canArrange).toBe(true);
    // the same two teams, whichever raid is asked about
    const found = await teams(second);

    expect(found.B).toEqual(B);
    const { data } = await api.api.raids({ id: second }).get(leader);

    expect(must(data, "the page").raid.name).toEndWith(", Team B");
  });

  test("even teams differ by one player at most", async () => {
    await split("even");
    const { A, B } = await teams();

    expect(Math.abs(A.length - B.length)).toBeLessThanOrEqual(1);
  });

  test("by hand both teams start empty and everyone waits", async () => {
    await split("hand");
    const { A, B, aside } = await teams();

    expect([A, B]).toEqual([[], []]);
    expect(aside.toSorted()).toEqual(all());
  });

  test("whoever leads Team B is in it", async () => {
    const chosen = must(
      night.characters.find((other) => other.firstName === "Quill"),
      "Quill"
    ).id;

    await split("fill", { leaderCharacterId: chosen });
    const page = await teams();

    expect(page.B).toContain(chosen);
  });

  test("another evening makes the yes of Team B tentative; the same one keeps it", async () => {
    await split("even", { startsAt: Date.now() + 96 * HOUR });
    const { page } = await teams();
    const sure = page.teams.map((team) =>
      team.players.every((player) => !player.tentative)
    );

    expect(sure).toEqual([true, false]);
  });

  test("only leaders split, a raid is split once, and a started one not at all", async () => {
    const { status } = await lead().split.post({ mode: "fill" }, member);

    expect(status).toBe(403);
    const second = await split("fill");
    const again = await lead().split.post({ mode: "fill" }, leader);
    const third = await lead(second).split.post({ mode: "fill" }, leader);

    expect([again.status, third.status]).toEqual([409, 409]);
    await db()
      .delete(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, second));
    await startAt(Date.now() - HOUR);
    const late = await lead().split.post({ mode: "fill" }, leader);

    expect(late.status).toBe(409);
  });

  test("each player hears once which team they are in", async () => {
    await split("even");
    const notices = await db()
      .select({ userId: schema.outbox.userId })
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "raid-team"));

    expect(notices.length).toBe(night.characters.length);
    expect(new Set(notices.map((row) => row.userId)).size).toBe(notices.length);
  });
});

describe("arranging the teams", () => {
  test("any player goes to either team, out of both, and back", async () => {
    await split("fill");
    const seen = await teams();
    const chosen = must(seen.A[0], "a player of Team A");

    await move({ characterId: chosen, to: "B" });
    let now = await teams();

    expect([now.A.includes(chosen), now.B.includes(chosen)]).toEqual([
      false,
      true,
    ]);
    await move({ characterId: chosen, to: "aside" });
    now = await teams();
    expect(now.aside).toEqual([chosen]);
    await move({ characterId: chosen, to: "A" });
    now = await teams();
    expect([now.A.includes(chosen), now.aside.length]).toEqual([true, 0]);
  });

  test("two players change places", async () => {
    await split("fill");
    const before = await teams();
    const first = must(before.A[0], "a player of Team A");
    const second = must(before.B[0], "a player of Team B");

    await move({ characterId: first, to: "B", swapWith: second });
    const after = await teams();

    expect(after.B).toContain(first);
    expect(after.A).toContain(second);
    expect(after.A.length).toBe(before.A.length);
  });

  test("a player put in a role plays it on every boss, in a team with one tank or five", async () => {
    const second = await split("hand");
    const tanks = night.characters.filter((character) =>
      ["Warrior", "Paladin", "Druid"].some(
        (cls) => cls.toLowerCase() === character.cls.toLowerCase()
      )
    );

    for (const { id } of tanks.slice(0, 5)) {
      await move({ characterId: id, to: "B", group: "tank" });
      expect(await rolesOf(second, id)).toEqual(["tank"]);
    }
  });

  test("soft reserves go along to the other team", async () => {
    await split("fill");
    const known = await teams();
    const chosen = must(known.A[0], "a player of Team A");
    const [drop] = await db()
      .select({ itemId: schema.bossDrops.itemId })
      .from(schema.bossDrops)
      .where(
        eq(schema.bossDrops.bossId, must(night.bossIds[0], "the first boss"))
      );
    const { itemId } = must(drop, "a drop");

    await db()
      .insert(schema.softReserves)
      .values({ raidId: night.raid.id, characterId: chosen, itemId });
    await move({ characterId: chosen, to: "B" });
    const kept = await db()
      .select({ raidId: schema.softReserves.raidId })
      .from(schema.softReserves)
      .where(
        and(
          eq(schema.softReserves.characterId, chosen),
          eq(schema.softReserves.itemId, itemId)
        )
      );

    expect(kept.map((row) => row.raidId)).not.toContain(night.raid.id);
    expect(kept.length).toBe(1);
  });

  test("a member who has not signed up can be put in a team", async () => {
    const guest = must(night.characters[3], "a player");

    await db()
      .delete(schema.raidAnswers)
      .where(eq(schema.raidAnswers.userId, guest.userId));
    await split("fill");
    const before = await teams();

    expect([...before.A, ...before.B]).not.toContain(guest.id);
    await move({ characterId: guest.id, to: "B", group: "damage" });
    const listed = await teams();

    expect(listed.B).toContain(guest.id);
  });

  test("with the line-ups settled, a player who moves plays and leaves no place behind", async () => {
    await startAt(Date.now() + 10 * HOUR, new Date());
    const second = await split("fill");
    const both = await teams();
    const chosen = must(both.A[0], "a player of Team A");

    await move({ characterId: chosen, to: "B" });
    expect(await rolesOf(night.raid.id, chosen)).toEqual([]);
    const [role] = await rolesOf(second, chosen);

    expect(must(role, "a role")).toBeDefined();
    expect(role).not.toBe("out");
    await move({ characterId: chosen, to: "aside" });
    expect(await rolesOf(second, chosen)).toEqual(["out"]);
  });

  test("members see the teams and cannot change them", async () => {
    await split("fill");
    const { page, A } = await teams(night.raid.id, member);

    expect(page.canArrange).toBe(false);
    const { status } = await lead().teams.move.post(
      { characterId: must(A[0], "a player"), to: "B" },
      member
    );

    expect(status).toBe(403);
  });

  test("a yes to the other team is refused: a player is in one of them", async () => {
    const second = await split("fill");
    const { A } = await teams();
    const quill = must(
      night.characters.find((character) => character.firstName === "Quill"),
      "Quill"
    );

    if (!A.includes(quill.id)) {
      await move({ characterId: quill.id, to: "A" });
    }

    const { status } = await api.api
      .raids({ id: second })
      .standing.post({ answer: "in" }, member);

    expect(status).toBe(409);
  });
});

test("back to one team: everyone is in Team A again, and Team B is off", async () => {
  const second = await split("hand");
  const [first, other] = all();

  await move({ characterId: must(first, "a player"), to: "A" });
  await move({ characterId: must(other, "a player"), to: "B" });
  const { error } = await lead(second).teams.join.post({}, leader);

  expect(error).toBeNull();
  const answers = await db()
    .select()
    .from(schema.raidAnswers)
    .where(eq(schema.raidAnswers.raidId, night.raid.id));

  expect(answers.length).toBe(night.characters.length);
  expect(answers.some((row) => row.setAside)).toBe(false);
  const { status } = await api.api.raids({ id: second }).teams.get(leader);

  expect(status).toBe(409);
  // and the raid can be split again
  await split("even");
});

describe("one team goes off", () => {
  // cancelling and restoring are the raid's own leader's to do: Vexa leads it in these tests, and Team B with it
  const ledBy = (userId: string) =>
    db()
      .update(schema.scheduledRaids)
      .set({ leaderUserId: userId })
      .where(eq(schema.scheduledRaids.id, night.raid.id));

  beforeEach(async () => {
    await ledBy(night.leader.id);
  });
  afterEach(async () => {
    await ledBy(night.raid.leaderUserId);
  });

  const answersOf = (raidId: string) =>
    db()
      .select()
      .from(schema.raidAnswers)
      .where(eq(schema.raidAnswers.raidId, raidId));

  const raidOf = async (raidId: string) => {
    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidId));

    return must(row, "the raid");
  };

  test("Team B is cancelled: whoever waited beside the teams is back in the raid's line-up", async () => {
    const second = await split("hand");
    const { error } = await lead(second).cancel.post({}, leader);

    expect(error).toBeNull();
    const answers = await answersOf(night.raid.id);

    expect(answers.length).toBe(night.characters.length);
    expect(answers.some((row) => row.setAside)).toBe(false);
    const plan = await planRows(night.raid.id);

    expect(plan.length).toBeGreaterThan(0);
    // it is one raid again, so it can be split again
    await split("even");
  });

  test("Team A is cancelled: Team B stands on its own", async () => {
    const second = await split("even");

    try {
      const { error } = await lead().cancel.post({}, leader);

      expect(error).toBeNull();
      const alone = await raidOf(second);

      expect(alone.splitFromId).toBeNull();
      expect(alone.status).toBe("confirmed");
    } finally {
      await db()
        .delete(schema.scheduledRaids)
        .where(eq(schema.scheduledRaids.id, second));
      await db()
        .update(schema.scheduledRaids)
        .set({ status: "confirmed", statusBeforeCancel: null })
        .where(eq(schema.scheduledRaids.id, night.raid.id));
    }
  });

  test("a Team B that was merged back is not offered for a restore, and cannot be restored", async () => {
    const second = await split("even");

    await lead(second).teams.join.post({}, leader);
    const { data } = await api.api.lead.cancelled.get(leader);

    expect(JSON.stringify(data)).not.toContain(second);
    const { status } = await lead(second).restore.post({}, leader);

    expect(status).toBe(409);
  });

  test("merged back before anyone was told: nobody hears which team they were in", async () => {
    const second = await split("even");

    await lead(second).teams.join.post({}, leader);
    const waiting = await db()
      .select({ raidId: schema.outbox.raidId, userId: schema.outbox.userId })
      .from(schema.outbox)
      .where(eq(schema.outbox.kind, "raid-team"));
    const back = await answersOf(night.raid.id);
    const moved = new Set(back.map((row) => row.userId));

    // only the players who came back from Team B hear that they are in the raid, once each
    expect(waiting.every((row) => row.raidId === night.raid.id)).toBe(true);
    expect(waiting.length).toBeLessThan(night.characters.length);
    expect(waiting.every((row) => moved.has(row.userId))).toBe(true);
    expect(new Set(waiting.map((row) => row.userId)).size).toBe(waiting.length);
  });
});

describe("a leader puts a player on standby", () => {
  // the status the server answers with: 200 when the player was put on standby, or brought back
  async function standby(characterId: string, on: boolean, who = leader) {
    const { status } = await lead()
      .players({ characterId })
      .standby.post({ standby: on }, who);

    return status;
  }

  // a player the planner has on every boss: what changes for them is the leader's doing
  async function playing(): Promise<string> {
    for (const character of night.characters) {
      const roles = await rolesOf(night.raid.id, character.id);

      if (roles.length > 0 && !roles.includes("out")) {
        return character.id;
      }
    }

    throw new Error("expected a player who plays every boss");
  }

  async function heldAside(characterId: string): Promise<boolean> {
    const [row] = await db()
      .select({ setAside: schema.raidAnswers.setAside })
      .from(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, night.raid.id),
          eq(schema.raidAnswers.characterId, characterId)
        )
      );

    return must(row, "their answer").setAside;
  }

  test("they play no boss, stay out when the raid is planned again, and come back", async () => {
    const chosen = await playing();

    expect(await standby(chosen, true)).toBe(200);
    expect(await rolesOf(night.raid.id, chosen)).toEqual(["out"]);
    const { raid } = await loadBarrow();

    await refreshRoster(raid);
    expect(await rolesOf(night.raid.id, chosen)).toEqual(["out"]);
    expect(await heldAside(chosen)).toBe(true);

    expect(await standby(chosen, false)).toBe(200);
    expect(await heldAside(chosen)).toBe(false);
    expect(await rolesOf(night.raid.id, chosen)).not.toContain("out");
  });

  test("they are told, once", async () => {
    const chosen = await playing();
    const userId = must(
      night.characters.find((character) => character.id === chosen),
      "the character"
    ).userId;

    await standby(chosen, true);
    await standby(chosen, true);
    const notices = await db()
      .select({ id: schema.outbox.id })
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, night.raid.id),
          eq(schema.outbox.userId, userId),
          eq(schema.outbox.kind, "raid-team")
        )
      );

    expect(notices).toHaveLength(1);
  });

  test("on a settled line-up everyone else keeps the role they had on each boss", async () => {
    await startAt(Date.now() + 10 * HOUR, new Date());
    const chosen = await playing();

    // the in-game groups close up around the gap; who plays what does not change
    const othersNow = async () => {
      const rows = await planRows(night.raid.id);

      return rows
        .filter((row) => row.characterId !== chosen)
        .map((row) => `${String(row.bossId)} ${row.characterId} ${row.role}`)
        .toSorted();
    };

    const before = await othersNow();

    await standby(chosen, true);
    expect(await rolesOf(night.raid.id, chosen)).toEqual(["out"]);
    expect(await othersNow()).toEqual(before);
  });

  test("in a raid of two teams they wait beside the teams", async () => {
    await split("fill");
    const { A } = await teams();
    const chosen = must(A[0], "a player of the first team");

    await standby(chosen, true);
    const held = await teams();

    expect(held.aside).toContain(chosen);
    await standby(chosen, false);
    const back = await teams();

    expect(back.A).toContain(chosen);
  });

  test("only a leader does it, and only for a player who signed up", async () => {
    const chosen = await playing();

    expect(await standby(chosen, true, member)).toBe(403);
    await db()
      .delete(schema.raidAnswers)
      .where(
        and(
          eq(schema.raidAnswers.raidId, night.raid.id),
          eq(schema.raidAnswers.characterId, chosen)
        )
      );
    expect(await standby(chosen, true)).toBe(409);
  });
});

describe("the plan for the addon, of a team", () => {
  // The plan a leader copies for one team, as the addon reads it.
  const planOf = async (raidId: string) => {
    const raid = await raidById(raidId);
    const { text } = await addonPlan(raid);
    const unpacked = unpack(text);

    if (!unpacked.ok) {
      throw new Error(unpacked.error);
    }

    const written = JSON.stringify(unpacked.value);

    return {
      name: /"name":"([^"]+)"/.exec(written)?.[1],
      roleOf: (id: string) =>
        new RegExp(`"id":"${id}"[^}]*"r":"([a-z]+)"`).exec(written)?.[1],
    };
  };

  test("says which team it is for", async () => {
    const second = await split("even");
    const first = await planOf(night.raid.id);
    const other = await planOf(second);

    expect(first.name).toBe("The Barrow Deeps, Team A");
    expect(other.name).toBe("The Barrow Deeps, Team B");
  });

  test("gives a player the role the leader put them in, not their character's own", async () => {
    const second = await split("fill");
    const known = await teams();
    const moved = must(
      night.characters.find(
        (character) =>
          known.A.includes(character.id) &&
          character.mainRole !== "tank" &&
          ["warrior", "paladin", "druid"].includes(character.cls.toLowerCase())
      ),
      "a player of Team A who can tank and does not"
    );

    await move({ characterId: moved.id, to: "B", group: "tank" });
    const plan = await planOf(second);

    expect(plan.roleOf(moved.id)).toBe("tank");
  });
});
