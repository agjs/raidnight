import { beforeAll, describe, expect, test } from "bun:test";
import { keptOf, validKept } from "../../../src/api/raids";
import { nowMs } from "../../../src/lib/time/now";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayOf,
  call,
  numberField,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  stringField,
  tokenFor,
  userIdOf,
} from "../communities/communities.test-helpers";

const LEAD_RAIDS = "/api/lead/raids";
const CALENDAR = "/api/calendar";

// Admission, removal, raids and roles: these run the community's members through the places they meet other features.

let mendra = "";
let vexa = "";
let brakk = "";
let raidKey = "";

beforeAll(async () => {
  ({ mendra, vexa, brakk, raidKey } = await seedCommunityFixtures());
});
describe("cancelling a raid", () => {
  let raidA: string;
  let raidB: string;
  let itemId: number;

  beforeAll(async () => {
    // raid A is Vexa's, raid B is the admin's; both are fresh proposals in the future
    raidA = stringField(
      objectOf(
        await call("POST", LEAD_RAIDS, {
          token: vexa,
          body: { raidKey, lengthHours: 3 },
        })
      ),
      "raidId"
    );
    raidB = stringField(
      objectOf(
        await call("POST", LEAD_RAIDS, {
          token: brakk,
          body: { raidKey, lengthHours: 3 },
        })
      ),
      "raidId"
    );
    const [item] = await db()
      .select({ id: schema.items.id })
      .from(schema.items);

    itemId = must(item, "an item").id;
    const [char] = await db()
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.userId, await userIdOf("Quill")));
    const characterId = must(char, "Quill's character").id;

    await db().insert(schema.raidRoster).values({
      raidId: raidA,
      characterId,
      benched: false,
      pinned: "in",
    });
    await db()
      .insert(schema.softReserves)
      .values({ raidId: raidA, characterId, itemId });
    await db()
      .insert(schema.itemHolds)
      .values({
        raidId: raidA,
        itemId,
        characterId,
        setByUserId: await userIdOf("Vexa"),
      });
  });

  test("only the raid's leader or an admin can cancel", async () => {
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidB)}/cancel`,
        { token: vexa }
      )
    ).toBe(403);
    expect(
      await statusOf(
        "GET",
        `/api/lead/raids/${encodeURIComponent(raidB)}/cancel-preview`,
        {
          token: mendra,
        }
      )
    ).toBe(403);
    const oxhide = await tokenFor("Oxhide");

    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidB)}/cancel`,
        {
          token: oxhide,
        }
      )
    ).toBe(403);
  });

  test("the preview says how many are told, and cancelling tells each of them once", async () => {
    const preview = await call(
      "GET",
      `/api/lead/raids/${encodeURIComponent(raidA)}/cancel-preview`,
      { token: vexa }
    );

    expect(preview.status).toBe(200);
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidA)}/cancel`,
      {
        token: vexa,
      }
    );

    expect(res.status).toBe(200);
    const told = numberField(objectOf(res), "told");

    expect(told).toBe(numberField(objectOf(preview), "told"));
    expect(told).toBeGreaterThanOrEqual(1);
    const notices = await db()
      .select()
      .from(schema.outbox)
      .where(
        and(
          eq(schema.outbox.raidId, raidA),
          eq(schema.outbox.kind, "raid-cancelled")
        )
      );

    expect(notices.length).toBe(told);
    expect(new Set(notices.map((notice) => notice.userId)).size).toBe(told);
  });

  test("the raid is cancelled, its reserves and holds are out of their tables, and the decision names who cancelled", async () => {
    const [row] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.id, raidA));

    expect(must(row, "raid A").status).toBe("cancelled");
    const reserves = await db()
      .select()
      .from(schema.softReserves)
      .where(eq(schema.softReserves.raidId, raidA));

    expect(reserves.length).toBe(0);
    const holds = await db()
      .select()
      .from(schema.itemHolds)
      .where(eq(schema.itemHolds.raidId, raidA));

    expect(holds.length).toBe(0);
    const [decision] = await db()
      .select()
      .from(schema.decisions)
      .where(
        and(
          eq(schema.decisions.raidId, raidA),
          eq(schema.decisions.kind, "raid-cancelled")
        )
      );

    expect(must(decision, "the cancel decision").record).toMatchObject({
      cancelledBy: "Vexa Duskmere",
    });
  });

  test("a cancelled raid is hidden from the calendar, the raid list and the bot's upcoming list", async () => {
    const cal = await call("GET", CALENDAR, { token: vexa });

    expect(arrayOf(cal).some((raid) => raid.raidId === raidA)).toBe(false);
    const list = await call("GET", "/api/scheduled-raids", { token: vexa });

    expect(arrayOf(list).some((raid) => raid.raidId === raidA)).toBe(false);
    const { upcomingRaids, playerById } =
      await import("../../../src/bot/data/data");
    const asVexa = must(
      await playerById(await userIdOf("Vexa")),
      "Vexa as a player"
    );

    const upcoming = await upcomingRaids(asVexa, nowMs(), 50);

    expect(upcoming.some((raid) => raid.id === raidA)).toBe(false);
  });

  test("a cancelled raid cannot be cancelled again, and a started raid cannot be cancelled", async () => {
    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(raidA)}/cancel`,
        {
          token: brakk,
        }
      )
    ).toBe(409);
    const [done] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.status, "done"));

    expect(
      await statusOf(
        "POST",
        `/api/lead/raids/${encodeURIComponent(must(done, "a finished raid").id)}/cancel`,
        { token: brakk }
      )
    ).toBe(409);
  });

  test("an admin can cancel another leader's raid", async () => {
    const res = await call(
      "POST",
      `/api/lead/raids/${encodeURIComponent(raidB)}/cancel`,
      {
        token: brakk,
      }
    );

    expect(res.status).toBe(200);
  });
});

describe("what a cancel kept, and what of it a restore brings back", () => {
  const at = "2026-01-01T10:00:00.000Z";
  const facts = {
    characterIds: new Set(["ann", "bo"]),
    itemIds: new Set([1, 2, 3]),
    userIds: new Set(["lead"]),
    reserveLimit: 2,
  };
  const hold = (itemId: number, characterId: string, setByUserId = "lead") => ({
    itemId,
    characterId,
    reason: null,
    setByUserId,
    at,
  });
  const pick = (characterId: string, itemId: number) => ({
    characterId,
    itemId,
    at,
  });

  test("a record without kept rows, or with broken ones, has nothing to bring back", () => {
    expect(keptOf(undefined)).toEqual({ reserves: [], holds: [] });
    expect(keptOf({ toldUserIds: ["a"] })).toEqual({ reserves: [], holds: [] });
    expect(
      keptOf({
        kept: {
          reserves: [pick("ann", 1), { characterId: "ann" }, "x"],
          holds: [hold(2, "bo"), { itemId: "2" }],
        },
      })
    ).toEqual({ reserves: [pick("ann", 1)], holds: [hold(2, "bo")] });
  });

  test("a player who left, an item that no longer drops and a leader who is gone drop their rows", () => {
    expect(
      validKept(
        {
          reserves: [pick("ann", 1), pick("gone", 1), pick("ann", 9)],
          holds: [hold(2, "bo"), hold(3, "gone"), hold(3, "bo", "nobody")],
        },
        facts
      )
    ).toEqual({ reserves: [pick("ann", 1)], holds: [hold(2, "bo")] });
  });

  test("a reserve on a held item is dropped, and each player keeps their earliest picks up to the limit", () => {
    expect(
      validKept(
        {
          reserves: [
            pick("ann", 1),
            pick("ann", 2),
            pick("ann", 3),
            pick("bo", 3),
            pick("bo", 1),
          ],
          holds: [hold(2, "bo")],
        },
        facts
      )
    ).toEqual({
      reserves: [pick("ann", 1), pick("ann", 3), pick("bo", 3), pick("bo", 1)],
      holds: [hold(2, "bo")],
    });
    expect(
      validKept(
        { reserves: [pick("ann", 1), pick("ann", 3)], holds: [] },
        { ...facts, reserveLimit: 1 }
      ).reserves
    ).toEqual([pick("ann", 1)]);
  });
});
