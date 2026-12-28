import { beforeAll, describe, expect, test } from "bun:test";
import { quarterRuns, usualRanges } from "../../../src/bot/data/usual-times";
import { rangesText } from "../../../src/bot/messages/weekly";
import { localSlotToUtc } from "../../../src/lib/time/time";
import {
  db,
  devSeed,
  eq,
  migrateDatabase,
  schema,
  seedGameData,
} from "../../helpers/db";
import { must } from "../../helpers/must";

const CPH = "Europe/Copenhagen";

const NOW = Date.parse("2026-12-23T12:00:00Z"); // a Wednesday

async function userIdOf(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, "row").id;
}

/** Saves a player's week as local times in a zone: each entry is a weekday and the minutes from one until another. */
async function saveWeek(
  userId: string,
  timeZone: string,
  week: [weekday: number, from: number, until: number][]
): Promise<void> {
  const rows = week.flatMap(([weekday, from, until]) =>
    Array.from({ length: (until - from) / 15 }, (_, index) => ({
      userId,
      ...localSlotToUtc(timeZone, weekday, from + index * 15, NOW),
    }))
  );

  await db()
    .delete(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, userId));
  await db().insert(schema.usualQuarters).values(rows);
}

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
});

describe("runs of quarters", () => {
  test("quarters that follow each other are one run, to the end of the last", () => {
    expect(quarterRuns([1200, 1215, 1230, 1320])).toEqual([
      { from: 1200, until: 1245 },
      { from: 1320, until: 1335 },
    ]);
    expect(quarterRuns([])).toEqual([]);
  });
});

describe("the usual times the Monday check shows", () => {
  test("times off the hour keep their minutes, in the player's zone", async () => {
    const quill = await userIdOf("Quill");

    await saveWeek(quill, CPH, [
      [2, 1200, 1410],
      [4, 1125, 1320],
    ]);
    const ranges = await usualRanges(quill, CPH, NOW);

    expect(ranges).toEqual([
      { day: "Wed", from: 1200, until: 1410 },
      { day: "Fri", from: 1125, until: 1320 },
    ]);
    expect(rangesText(ranges)).toBe(
      "**Wed** 20:00 to 23:30\n**Fri** 18:45 to 22:00"
    );
  });

  test("an evening past midnight is stored on both days it touches and shown as one evening", async () => {
    const quill = await userIdOf("Quill");

    await saveWeek(quill, CPH, [
      [2, 1350, 1440],
      [3, 0, 75],
    ]);

    const ranges = await usualRanges(quill, CPH, NOW);

    expect(ranges).toEqual([
      { day: "Wed", from: 1350, until: 1440 },
      { day: "Thu", from: 0, until: 75 },
    ]);
    expect(rangesText(ranges)).toBe("**Wed** 22:30 to 01:15");
  });

  test("a zone half an hour off UTC reads back the times it was given", async () => {
    const quill = await userIdOf("Quill");

    await saveWeek(quill, "Asia/Kolkata", [[1, 1200, 1380]]);

    expect(rangesText(await usualRanges(quill, "Asia/Kolkata", NOW))).toBe(
      "**Tue** 20:00 to 23:00"
    );
    // the same stored times, read by someone an hour ahead of UTC: 14:30 to 17:30 UTC
    expect(rangesText(await usualRanges(quill, CPH, NOW))).toBe(
      "**Tue** 15:30 to 18:30"
    );
  });
});
