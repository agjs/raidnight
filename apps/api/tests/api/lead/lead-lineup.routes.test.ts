import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import {
  and,
  db,
  devSeed,
  eq,
  migrateDatabase,
  ne,
  schema,
  seedGameData,
} from "../../helpers/db";
import { app } from "../../../src/config/app";
import { requireAt } from "../../../src/lib/collections/require";
import { must } from "../../helpers/must";

const api = treaty(app);

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function userIdOf(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, "row").id;
}

async function tokenFor(name: string): Promise<string> {
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: await userIdOf(name) }),
    })
  );

  return requireAt(
    must(
      /rp_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? ""),
      "the session cookie"
    ),
    1,
    "the session id"
  );
}

/** The id of a raid on the calendar, by its raid key and status. */
async function raidIdOf(
  token: string,
  key: string,
  status: string
): Promise<string> {
  const { data } = await api.api.calendar.get(signedInAs(token));

  return must(
    data?.find((raid) => raid.key === key && raid.status === status),
    `the ${key} raid`
  ).raidId;
}

let quill: string, vexa: string;
let hyjal: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  hyjal = await raidIdOf(quill, "hyjal-summit", "proposed");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("the line-up", () => {
  test("a leader plans the proposed Hyjal Summit roster; the line-up follows", async () => {
    const preset = await api.api.lead.presets.post(
      { name: "Test stance", weights: { waited: 3, attendance: 4 } },
      signedInAs(vexa)
    );

    expect(preset.status).toBe(200);
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: hyjal })
          .priorities.post(
            { presetSlug: must(preset.data?.slug, "the preset slug") },
            signedInAs(vexa)
          )
      )
    ).toBe(200);
    const plan = await api.api.lead
      .raids({ id: hyjal })
      .plan.post(undefined, signedInAs(vexa));

    expect(plan.status).toBe(200);
    expect(plan.data?.bosses).toBe(13);
    const planned = must(plan.data, "the plan");

    expect(planned.inRaid + planned.benched).toBe(planned.signedUp);
    const detail = await api.api.raids({ id: hyjal }).get(signedInAs(quill));

    expect(detail.data?.bosses[0]?.lineup.tank.length).toBe(2);
    /*
     * every counted player on the roster gets their own decision, explained from the stored record
     * a decision about somebody other than Quill: Quill is the one who must not be able to read it
     */
    const [about] = await db()
      .select({
        decision: schema.decisions,
        name: schema.users.displayName,
      })
      .from(schema.decisions)
      .innerJoin(
        schema.characters,
        eq(schema.characters.id, schema.decisions.subjectCharacterId)
      )
      .innerJoin(schema.users, eq(schema.users.id, schema.characters.userId))
      .where(
        and(
          eq(schema.decisions.raidId, hyjal),
          eq(schema.decisions.kind, "roster"),
          ne(schema.users.displayName, "Quill")
        )
      )
      .orderBy(schema.decisions.id)
      .limit(1);
    const d = must(about, "a decision about another player").decision;
    const owner = about;
    const ownerToken = await tokenFor(must(owner, "owner").name);
    const why = await api.api.me
      .decisions({ id: must(d, "d").id })
      .why.get(signedInAs(ownerToken));

    expect(why.status).toBe(200);
    expect(why.data?.title.length).toBeGreaterThan(0);
    expect(why.data?.paragraphs.length).toBeGreaterThan(1);
    expect(why.data?.numbers.map((n) => n.label)).toContain("Sit-outs");
    expect(
      await statusOf(
        api.api.me.decisions({ id: must(d, "d").id }).why.get(signedInAs(quill))
      )
    ).toBe(404);
  });
});

describe("reserves lock", () => {
  test("the leader locks reserves; members are refused; reopening works", async () => {
    const lock = await api.api.lead
      .raids({ id: barrow })
      ["reserves-lock"].post({ action: "lock" }, signedInAs(vexa));

    expect(lock.data?.locked).toBe(true);
    const lootList = await api.api
      .raids({ id: barrow })
      .loot.get(signedInAs(quill));
    const loot = must(
      lootList.data?.items.find((i) => i.canUse),
      "a usable item"
    );

    expect(
      await statusOf(
        api.api
          .raids({ id: barrow })
          .reserves.post({ itemId: loot.id }, signedInAs(quill))
      )
    ).toBe(423);
    const open = await api.api.lead
      .raids({ id: barrow })
      ["reserves-lock"].post({ action: "open" }, signedInAs(vexa));

    expect(open.data?.locked).toBe(false);
    await api.api.lead
      .raids({ id: barrow })
      ["reserves-lock"].post({ action: "auto" }, signedInAs(vexa));
  });
});
