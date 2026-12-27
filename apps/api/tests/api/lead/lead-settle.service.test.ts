import { beforeAll, describe, expect, test } from "bun:test";
import { treaty } from "@elysiajs/eden";
import { characterRows } from "../../../src/api/raids";
import { finishDrop } from "../../../src/api/standing";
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
import { sampleCommunity } from "../../helpers/sample";

const api = treaty(app);

/** The status an Eden call answered with, for the refusals a test checks. */
async function statusOf(call: Promise<{ status: number }>): Promise<number> {
  const response = await call;

  return response.status;
}

function signedInAs(token: string) {
  return { headers: { cookie: `rp_session=${token}` } };
}

async function tokenFor(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));
  const res = await app.handle(
    new Request("http://test/api/dev/sign-in", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: must(row, "row").id }),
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

let quill: string, vexa: string, barrow: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await tokenFor("Quill");
  vexa = await tokenFor("Vexa");
  barrow = await raidIdOf(quill, "barrow-deeps", "confirmed");
});

describe("a drop offers the spot on", () => {
  test("Quill drops out of Barrow Deeps: the drop is recorded, the first candidate is offered, and when that offer runs out the next one is", async () => {
    const raidId = barrow;

    /*
     * A confirm reopens the line-up; this drop starts from a raid that is not settled yet. The start is put three
     * days ahead: inside an hour of it three players are asked at once, and the sample raid would be that close
     * whenever the suite runs just before it.
     */
    await db()
      .update(schema.scheduledRaids)
      .set({
        settledAt: null,
        startsAt: new Date(Date.now() + 3 * 24 * 3600_000),
      })
      .where(eq(schema.scheduledRaids.id, raidId));

    // the leader settles the line-up: from here places are kept, so a drop is replaced by an offer
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: raidId })
          .settle.post(undefined, signedInAs(quill))
      )
    ).toBe(403);
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: raidId })
          .settle.post(undefined, signedInAs(vexa))
      )
    ).toBe(200);
    expect(
      await statusOf(
        api.api.lead
          .raids({ id: raidId })
          .settle.post(undefined, signedInAs(vexa))
      )
    ).toBe(409);
    const versions = await db()
      .select()
      .from(schema.planVersions)
      .where(eq(schema.planVersions.raidId, raidId));

    expect(versions.map((v) => v.reason)).toEqual([
      "Settled early by a leader",
    ]);
    const r = await api.api
      .raids({ id: raidId })
      .standing.post({ answer: "out" }, signedInAs(quill));

    expect(r.status).toBe(200);
    const characters = await characterRows(
      must(await sampleCommunity(), "(await sampleCommunity())").id
    );
    const quillChar = must(
      characters.find((c) => c.firstName === "Quill"),
      "Quill's character"
    );

    await finishDrop(raidId, quillChar.id);
    const drops = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raidId),
          eq(schema.decisions.kind, "drop")
        )
      );

    expect(drops.length).toBe(1);
    const open = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, raidId),
          eq(schema.spotOffers.kind, "replacement"),
          eq(schema.spotOffers.status, "open")
        )
      );

    expect(open.length).toBe(1);
    const { offerCheck } = await import("../../../src/api/loot");
    const first = must(open[0], "open[0]");

    await offerCheck(first.id, first.expiresAt.getTime() + 1);
    const all = await db()
      .select()
      .from(schema.spotOffers)
      .where(
        and(
          eq(schema.spotOffers.raidId, raidId),
          eq(schema.spotOffers.kind, "replacement")
        )
      );

    expect(all.length).toBe(2);
    expect(all.find((o) => o.id === first.id)?.status).toBe("expired");
    const skips = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raidId),
          eq(schema.decisions.kind, "drop-offer")
        )
      );

    expect(skips.length).toBe(2);
  });
});
