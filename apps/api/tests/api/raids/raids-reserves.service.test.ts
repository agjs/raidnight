import { beforeAll, describe, expect, test } from "bun:test";
import { addonPlan } from "../../../src/api/addon/addon.service";
import { saveLeadSettings } from "../../../src/api/lead/lead-settings.service";
import { characterRows } from "../../../src/api/raids/raids-availability.service";
import { reserveBoardOf } from "../../../src/api/raids/raids-board.service";
import { raidById } from "../../../src/api/raids/raids-detail.service";
import { type ICharacterRow } from "../../../src/api/raids/raids-detail.types";
import {
  forFaction,
  raidItems,
} from "../../../src/api/raids/raids-loot.service";
import { picksOf } from "../../../src/api/raids/raids-picks.service";
import {
  removeReserveFor,
  reserveItemFor,
} from "../../../src/api/raids/raids-reserves.service";
import { usableBy } from "../../../src/lib/reserves/reserves";
import { type Member } from "../../../src/middleware/viewer.types";
import {
  and,
  db,
  devSeed,
  eq,
  gt,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

/*
 * A double reserve: a raid that allows it lets a player put two of their reserves on one item. Everything that
 * lists reserves then counts the item twice for that player.
 */
let raidId: string;
let quill: ICharacterRow;
let itemId: number;
let leader: Member;

async function setRules(perItem: number, limit = 2): Promise<void> {
  await db()
    .update(schema.scheduledRaids)
    .set({ reservePerItem: perItem, reserveLimit: limit, reservesLock: "open" })
    .where(eq(schema.scheduledRaids.id, raidId));
  await db()
    .delete(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, quill.id)
      )
    );
}

async function rowTimes(): Promise<number[]> {
  const rows = await db()
    .select({ times: schema.softReserves.times })
    .from(schema.softReserves)
    .where(
      and(
        eq(schema.softReserves.raidId, raidId),
        eq(schema.softReserves.characterId, quill.id)
      )
    );

  return rows.map((row) => row.times);
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  const [raid] = await db()
    .select()
    .from(schema.scheduledRaids)
    .where(
      and(
        eq(schema.scheduledRaids.raidKey, "barrow-deeps"),
        eq(schema.scheduledRaids.status, "confirmed")
      )
    );
  const found = must(raid, "the confirmed Barrow Deeps raid");

  raidId = found.id;
  const [user] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, "Quill"));
  const chars = await characterRows(found.communityId);

  quill = must(
    chars.find((char) => char.userId === must(user, "Quill").id),
    "Quill's character"
  );
  const held = await db()
    .select({ itemId: schema.itemHolds.itemId })
    .from(schema.itemHolds)
    .where(eq(schema.itemHolds.raidId, raidId));
  const taken = new Set(held.map((row) => row.itemId));
  const items = forFaction(await raidItems(found.raidKey), quill.faction);

  itemId = must(
    items.find((item) => usableBy(item, quill.cls) && !taken.has(item.id)),
    "an item Quill can reserve"
  ).id;
  const [vexa] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.displayName, "Vexa"));
  const [community] = await db()
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.id, found.communityId));
  const lead = must(vexa, "Vexa");

  leader = {
    id: lead.id,
    discordId: lead.discordId,
    displayName: lead.displayName,
    timeZone: lead.timeZone,
    communityId: found.communityId,
    communitySlug: must(community, "the community").slug,
    role: "leader",
    platformOwner: false,
    defaultPresetSlug: null,
  };
});

describe("a raid that does not allow a double reserve", () => {
  test("refuses a second reserve on the same item", async () => {
    await setRules(1);
    const raid = await raidById(raidId);

    await reserveItemFor(raid, quill, itemId);

    await expect(reserveItemFor(raid, quill, itemId)).rejects.toThrow(
      "already_reserved"
    );
    expect(await picksOf(raidId, quill.id)).toEqual([itemId]);
  });
});

describe("a raid that allows a double reserve", () => {
  test("takes both reserves on one item, as one row counted twice, and no third", async () => {
    await setRules(2);
    const raid = await raidById(raidId);

    await reserveItemFor(raid, quill, itemId);
    const second = await reserveItemFor(raid, quill, itemId);

    expect(second.picks).toEqual([itemId, itemId]);
    expect(await picksOf(raidId, quill.id)).toEqual([itemId, itemId]);
    expect(await rowTimes()).toEqual([2]);
    await expect(reserveItemFor(raid, quill, itemId)).rejects.toThrow();
  });

  test("the board lists the player twice on the item, and the plan is still built", async () => {
    const raid = await raidById(raidId);
    const board = await reserveBoardOf(raid);
    const item = must(
      board.items.find((entry) => entry.id === itemId),
      "the item on the board"
    );

    expect(
      item.reservedBy.filter((who) => who.characterId === quill.id)
    ).toHaveLength(2);
    const plan = await addonPlan(raid);

    // one reserve line in the plan for the item, however many reserves are on it
    expect(plan.reserves).toBeGreaterThan(0);
  });

  test("undo takes one of the two away, then the other", async () => {
    const raid = await raidById(raidId);
    const first = await removeReserveFor(raid, quill, itemId);

    expect(first.picks).toEqual([itemId]);
    expect(await rowTimes()).toEqual([1]);
    const second = await removeReserveFor(raid, quill, itemId);

    expect(second.picks).toEqual([]);
    expect(await rowTimes()).toEqual([]);
  });
});

describe("the community's reserve rules", () => {
  test("saved, they reach every raid that has not started, and leave the others", async () => {
    await saveLeadSettings(leader, {
      softReservesPerPlayer: 3,
      softReservesPerItem: 2,
    });
    const ahead = await db()
      .select()
      .from(schema.scheduledRaids)
      .where(
        and(
          eq(schema.scheduledRaids.communityId, leader.communityId),
          gt(schema.scheduledRaids.startsAt, new Date())
        )
      );
    const open = ahead.filter(
      (raid) => raid.status === "proposed" || raid.status === "confirmed"
    );
    const closed = ahead.filter(
      (raid) => raid.status !== "proposed" && raid.status !== "confirmed"
    );

    expect(open.length).toBeGreaterThan(0);
    expect(open.every((raid) => raid.reservePerItem === 2)).toBe(true);
    expect(open.every((raid) => raid.reserveLimit === 3)).toBe(true);
    expect(closed.every((raid) => raid.reservePerItem === 1)).toBe(true);
  });

  test("one item never takes more than a player has", async () => {
    await saveLeadSettings(leader, {
      softReservesPerPlayer: 1,
      softReservesPerItem: 2,
    });
    const raid = await raidById(raidId);

    expect([raid.reserveLimit, raid.reservePerItem]).toEqual([1, 1]);
  });
});
