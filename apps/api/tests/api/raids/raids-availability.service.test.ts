import { beforeAll, describe, expect, test } from "bun:test";
import { addOverride } from "../../../src/api/availability";
import { freeFor } from "../../../src/api/raids/raids-availability.service";
import { localSlotToUtc, zonedToInstant } from "../../../src/lib/time/time";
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

// Wednesday 30 December 2026, 22:30 until 01:30 the next morning, Copenhagen time
const RAID = {
  start: zonedToInstant(CPH, 2026, 12, 30, 22, 30),
  end: zonedToInstant(CPH, 2026, 12, 31, 1, 30),
};

async function userIdOf(name: string): Promise<string> {
  const [row] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.displayName, name));

  return must(row, "row").id;
}

/** A player's usual Wednesday night in Copenhagen: from a minute of Wednesday until a minute of Thursday morning. */
async function freeOnWednesday(
  userId: string,
  from: number,
  untilNextMorning: number
): Promise<void> {
  const local = [
    ...Array.from({ length: (1440 - from) / 15 }, (_, index) => ({
      weekday: 2,
      minute: from + index * 15,
    })),
    ...Array.from({ length: untilNextMorning / 15 }, (_, index) => ({
      weekday: 3,
      minute: index * 15,
    })),
  ];

  await db()
    .delete(schema.usualQuarters)
    .where(eq(schema.usualQuarters.userId, userId));
  await db()
    .insert(schema.usualQuarters)
    .values(
      local.map((slot) => ({
        userId,
        ...localSlotToUtc(CPH, slot.weekday, slot.minute, RAID.start),
      }))
    );
}

let quill: string;

let mendra: string;

beforeAll(async () => {
  await migrateDatabase();
  await seedGameData(() => undefined);
  await devSeed(() => undefined);
  quill = await userIdOf("Quill");
  mendra = await userIdOf("Mendra");
  await db().delete(schema.availabilityOverrides);
});

describe("whether usual times fit a raid from 22:30 to 01:30", () => {
  test("free 22:30 to 02:00 fits; free 23:00 to 02:00 does not", async () => {
    await freeOnWednesday(quill, 1350, 120);
    await freeOnWednesday(mendra, 1380, 120);
    const fit = await freeFor([quill, mendra], RAID);

    expect(fit.get(quill)).toBe(true);
    expect(fit.get(mendra)).toBe(false);
  });

  test("free until 01:30 fits; free until 01:15 does not", async () => {
    await freeOnWednesday(quill, 1350, 90);
    await freeOnWednesday(mendra, 1350, 75);
    const fit = await freeFor([quill, mendra], RAID);

    expect(fit.get(quill)).toBe(true);
    expect(fit.get(mendra)).toBe(false);
  });

  test("a change for that week from 22:30 covers the half hour the usual times lack", async () => {
    await freeOnWednesday(mendra, 1380, 120);
    await addOverride(mendra, CPH, "2026-12-30", 1350, 1380, true);

    const fit = await freeFor([mendra], RAID);

    expect(fit.get(mendra)).toBe(true);
  });

  test("a change for that week that takes away the last quarter breaks the fit", async () => {
    await freeOnWednesday(quill, 1350, 120);
    await addOverride(quill, CPH, "2026-12-31", 75, 120, false);

    const fit = await freeFor([quill], RAID);

    expect(fit.get(quill)).toBe(false);
  });
});
