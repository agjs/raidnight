import { beforeAll, describe, expect, test } from "bun:test";
import { freeByQuarter } from "../../../src/api/lead/lead-roster.service";
import { characterRows } from "../../../src/api/raids";
import { slotKey } from "../../../src/lib/time/time";
import {
  db,
  devSeed,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";
import { sampleCommunity } from "../../helpers/sample";

/*
 * "X of Y players usually free then", to the quarter of an hour. One player is free 22:15 to 01:00 (UTC) every
 * evening and nobody else has usual times, so each start's count says whether that player fits the whole raid.
 */
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

// 22:15 is quarter 89 of the day and midnight is 96; 01:00 the next morning is quarter 4 of the next weekday.
const EVENING_QUARTERS = [89, 90, 91, 92, 93, 94, 95];
const MORNING_QUARTERS = [0, 1, 2, 3];

let communityId = "";
let playerCharacters = 0;

const clockOf = (start: number) => new Date(start).toISOString().slice(11, 16);

async function countsFor(lengthHours: number): Promise<Map<string, number[]>> {
  const quarters = await freeByQuarter(
    { communityId, raidKey: "barrow-deeps", lengthHours },
    "UTC"
  );
  const byClock = new Map<string, number[]>();

  for (const quarter of quarters) {
    const clock = clockOf(quarter.start);

    byClock.set(clock, [...(byClock.get(clock) ?? []), quarter.free]);
  }

  return byClock;
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  communityId = must(await sampleCommunity(), "the sample community").id;
  const characters = await characterRows(communityId);
  const player = must(characters[0], "a player of the community");

  playerCharacters = characters.filter(
    (character) => character.userId === player.userId
  ).length;

  const slots = WEEKDAYS.flatMap((weekday) => [
    ...EVENING_QUARTERS.map((quarter) => ({ weekday, quarter })),
    ...MORNING_QUARTERS.map((quarter) => ({
      weekday: (weekday + 1) % 7,
      quarter,
    })),
  ]);
  const distinct = new Map(
    slots.map((slot) => [slotKey(slot.weekday, slot.quarter), slot])
  );

  await db().transaction(async (tx) => {
    await tx.delete(schema.availabilityOverrides);
    await tx.delete(schema.usualQuarters);
    await tx.insert(schema.usualQuarters).values(
      [...distinct.values()].map((slot) => ({
        userId: player.userId,
        ...slot,
      }))
    );
  });
});

describe("players usually free at a start, to the quarter", () => {
  test("a two-hour raid: the player free 22:15 to 01:00 fits a 22:30 start, not a 22:00 or a 23:15 one", async () => {
    const counts = await countsFor(2);

    // every day of the week ahead has each quarter-hour start once (some of today's may already be past)
    expect(
      must(counts.get("22:30"), "the 22:30 starts").length
    ).toBeGreaterThan(5);
    expect(new Set(counts.get("22:00"))).toEqual(new Set([0]));
    expect(new Set(counts.get("22:15"))).toEqual(new Set([playerCharacters]));
    expect(new Set(counts.get("22:30"))).toEqual(new Set([playerCharacters]));
    expect(new Set(counts.get("23:00"))).toEqual(new Set([playerCharacters]));
    expect(new Set(counts.get("23:15"))).toEqual(new Set([0]));
  });

  test("a three-hour raid from 22:30 ends at 01:30, after the player's time: not counted", async () => {
    const counts = await countsFor(3);

    expect(new Set(counts.get("22:15"))).toEqual(new Set([0]));
    expect(new Set(counts.get("22:30"))).toEqual(new Set([0]));
    expect(new Set(counts.get("22:00"))).toEqual(new Set([0]));
  });

  test("the starts come in order of time, a quarter of an hour apart within an evening", async () => {
    const quarters = await freeByQuarter(
      { communityId, raidKey: "barrow-deeps", lengthHours: 2 },
      "UTC"
    );
    const starts = quarters.map((quarter) => quarter.start);

    expect(starts).toEqual([...starts].sort((first, second) => first - second));
    expect(
      new Set(starts.map((start) => new Date(start).getUTCMinutes()))
    ).toEqual(new Set([0, 15, 30, 45]));
  });
});
