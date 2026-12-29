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
  numbers: { fights: 1, metered: 1, rows: [] }
};

describe("bossNote", () => {
  test("a clean first kill says only how long it took", () => {
    expect(bossNote(boss)).toBe("3:48");
  });

  test("names the tries and the deaths when there were any", () => {
    expect(bossNote({ ...boss, tries: 3, deaths: 2 })).toBe(
      "3 tries · 3:48 · 2 deaths"
    );
    expect(bossNote({ ...boss, deaths: 1 })).toBe("3:48 · 1 death");
  });

  test("says when the boss was not killed", () => {
    expect(
      bossNote({ ...boss, killed: false, killSeconds: null, tries: 4 })
    ).toBe("Not killed · 4 tries");
  });
});
