import { beforeAll, describe, expect, test } from "bun:test";
import { createCommunity } from "../../../src/api/communities";
import { and, db, eq, schema } from "../../helpers/db";
import { must } from "../../helpers/must";
import {
  arrayField,
  numberField,
  objectField,
  objectOf,
  seedCommunityFixtures,
  stringField,
  statusWithCommunity,
  userIdOf,
  withCommunity,
} from "../communities/communities.test-helpers";

const OWLS_SLUG = "night-owls";
const LATE_SHIFT_SLUG = "the-late-shift";

let quill = "";
let mendra = "";
let raidId = "";

function raidPath(id: string): string {
  return `/api/raids/${encodeURIComponent(id)}`;
}

function boardPath(id: string): string {
  return `${raidPath(id)}/reserves/all`;
}

async function raidOf(status: "confirmed" | "done") {
  const rows = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, status)
      )
    );

  return must(rows.at(-1), `a ${status} Barrow Deeps raid`);
}

beforeAll(async () => {
  ({ quill, mendra } = await seedCommunityFixtures());
  await createCommunity(await userIdOf("Quill"), "Night Owls");
  const confirmed = await raidOf("confirmed");

  raidId = confirmed.id;
});

describe("everyone's reserves", () => {
  test("a member sees who reserved what, by item and by player, those with nothing included", async () => {
    const res = await withCommunity(mendra, LATE_SHIFT_SLUG, boardPath(raidId));

    expect(res.status).toBe(200);
    const board = objectOf(res);
    const items = arrayField(board, "items");
    const players = arrayField(board, "players");
    const pelt = must(
      items.find((item) => stringField(item, "name") === "Eskhandar's Pelt"),
      "the reserved cloak"
    );

    // another player's pick, by name: Mendra is not Brakk
    expect(
      arrayField(pelt, "reservedBy").map((who) => stringField(who, "name"))
    ).toEqual(["Brakk"]);
    expect(numberField(pelt, "bossPosition")).toBe(1);
    const brakk = must(
      players.find((player) => stringField(player, "name") === "Brakk"),
      "Brakk"
    );

    expect(brakk.itemIds).toEqual([numberField(pelt, "id")]);
    // Quill is in the raid and picked nothing: listed, with no items
    const empty = must(
      players.find((player) => stringField(player, "name") === "Quill"),
      "Quill"
    );

    expect(empty.itemIds).toEqual([]);
    // only items somebody reserved, holds or sells are listed
    expect(
      items.every(
        (item) =>
          arrayField(item, "reservedBy").length > 0 ||
          item.heldFor !== null ||
          item.sale !== null
      )
    ).toBe(true);
  });

  test("names come in the order the picks were made", async () => {
    const board = objectOf(
      await withCommunity(mendra, LATE_SHIFT_SLUG, boardPath(raidId))
    );
    const pelt = must(
      arrayField(board, "items").find(
        (item) => stringField(item, "name") === "Eskhandar's Pelt"
      ),
      "the reserved cloak"
    );
    const [oxhide] = await db()
      .select({ id: schema.characters.id })
      .from(schema.characters)
      .where(eq(schema.characters.firstName, "Oxhide"));

    await db()
      .insert(schema.softReserves)
      .values({
        raidId,
        characterId: must(oxhide, "Oxhide").id,
        itemId: numberField(pelt, "id"),
        createdAt: new Date(Date.now() + 60_000),
      });
    const after = objectOf(
      await withCommunity(mendra, LATE_SHIFT_SLUG, boardPath(raidId))
    );
    const again = must(
      arrayField(after, "items").find(
        (item) => stringField(item, "name") === "Eskhandar's Pelt"
      ),
      "the reserved cloak"
    );

    expect(
      arrayField(again, "reservedBy").map((who) => stringField(who, "name"))
    ).toEqual(["Brakk", "Oxhide"]);
  });

  test("nobody outside the raid's community sees them", async () => {
    const path = boardPath(raidId);

    // not signed in
    expect(await statusWithCommunity("", LATE_SHIFT_SLUG, path)).toBe(401);
    // Mendra is not in Night Owls: no role there at all
    expect(await statusWithCommunity(mendra, OWLS_SLUG, path)).toBe(403);
    // Quill acts in Night Owls: the raid of another community does not exist there
    expect(await statusWithCommunity(quill, OWLS_SLUG, path)).toBe(404);
  });

  test("an ended raid still shows how the reserves stood", async () => {
    await db()
      .update(schema.scheduledRaids)
      .set({ status: "done", startsAt: new Date(Date.now() - 86_400_000) })
      .where(eq(schema.scheduledRaids.id, raidId));
    const board = objectOf(
      await withCommunity(mendra, LATE_SHIFT_SLUG, boardPath(raidId))
    );

    expect(board.locked).toBe(true);
    expect(arrayField(board, "items").length).toBeGreaterThan(0);
  });
});

describe("past raids", () => {
  test("a member gets the ended raids newest first, with how many played and their own outcome", async () => {
    const res = await withCommunity(
      mendra,
      LATE_SHIFT_SLUG,
      "/api/past-raids?limit=3"
    );

    expect(res.status).toBe(200);
    const body = objectOf(res);
    const raids = arrayField(body, "raids");

    expect(raids).toHaveLength(3);
    expect(numberField(body, "total")).toBeGreaterThan(3);
    const starts = raids.map((raid) => stringField(raid, "startsAt"));

    expect(starts).toEqual(starts.toSorted().toReversed());
    const marked = must(
      raids.find((raid) => raid.played !== null),
      "a raid with attendance marked"
    );

    expect(numberField(marked, "played")).toBeGreaterThan(0);
    expect(numberField(marked, "lineUp")).toBeGreaterThan(0);
    expect(typeof marked.mine).toBe("string");
  });

  test("the raid page of an ended raid carries its record; one still ahead has none", async () => {
    const done = await raidOf("done");
    const page = objectOf(
      await withCommunity(mendra, LATE_SHIFT_SLUG, raidPath(done.id))
    );

    expect(numberField(objectField(page, "record"), "lineUp")).toBeGreaterThan(
      0
    );
    const [ahead] = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(eq(schema.scheduledRaids.status, "proposed"));
    const next = objectOf(
      await withCommunity(
        mendra,
        LATE_SHIFT_SLUG,
        raidPath(must(ahead, "a proposed raid").id)
      )
    );

    expect(next.record).toBeNull();
  });

  test("not for someone outside the community", async () => {
    expect(
      await statusWithCommunity(mendra, OWLS_SLUG, "/api/past-raids")
    ).toBe(403);
  });
});
