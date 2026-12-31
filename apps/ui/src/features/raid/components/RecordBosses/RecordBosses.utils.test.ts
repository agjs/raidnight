import { describe, expect, test } from "bun:test";

import type { IRecordBoss } from "@/features/raid/Raid.record.types";
import { bossNote } from "@/features/raid/components/RecordBosses/RecordBosses.utils";

const boss: IRecordBoss = {
  key: "boss-1",
  name: "Chillhowl",
  killed: true,
  tries: 1,
  killSeconds: 228,
  deaths: 0,
  numbers: { fights: 1, metered: 1, deathFights: 0, rows: [] }
};

describe("bossNote", () => {
  test("a clean first kill says only how long it took", () => {
    expect(bossNote(boss)).toBe("3:48");
  });

  const counted = { fights: 1, metered: 1, deathFights: 1, rows: [] };

  test("names the tries and the deaths when there were any", () => {
    expect(bossNote({ ...boss, tries: 3, deaths: 2, numbers: counted })).toBe(
      "3 tries · 3:48 · 2 deaths"
    );
    expect(bossNote({ ...boss, deaths: 1, numbers: counted })).toBe(
      "3:48 · 1 death"
    );
  });

  test("says nothing about deaths when no fight counted them", () => {
    expect(bossNote({ ...boss, tries: 3, deaths: 0 })).toBe("3 tries · 3:48");
    // a number that came without a count is not shown either
    expect(bossNote({ ...boss, deaths: 4 })).toBe("3:48");
    expect(bossNote({ ...boss, numbers: counted })).toBe("3:48");
  });

  test("counts the deaths of a boss that was not killed", () => {
    expect(
      bossNote({
        ...boss,
        killed: false,
        killSeconds: null,
        tries: 4,
        deaths: 41,
        numbers: { ...counted, fights: 4, deathFights: 4 }
      })
    ).toBe("Not killed · 4 tries · 41 deaths");
  });

  test("says when the boss was not killed", () => {
    expect(
      bossNote({ ...boss, killed: false, killSeconds: null, tries: 4 })
    ).toBe("Not killed · 4 tries");
  });
});
