import { describe, expect, test } from "bun:test";

import type { IRaidRecordBody } from "@/features/raid/Raid.record.types";
import {
  clockTime,
  compactAmount,
  toRaidRecord
} from "@/features/raid/Raid.record.utils";

const numbers = {
  fights: 1,
  metered: 1,
  deathFights: 0,
  rows: [
    {
      player: 1,
      damage: 9,
      dps: 3,
      healing: 0,
      hps: 0,
      taken: 1,
      deaths: 0
    }
  ]
};

const body: IRaidRecordBody = {
  hasReport: true,
  night: { killed: 1, bosses: 9, tries: 1, seconds: 240, items: 1 },
  players: [
    { name: "Brakk", cls: "Warrior", characterId: "c1" },
    { name: "Stranger", cls: "Gnome", characterId: null }
  ],
  whole: numbers,
  bosses: [
    {
      key: "boss-1",
      name: "Chillhowl",
      killed: true,
      tries: 1,
      killSeconds: 240,
      deaths: 0,
      numbers
    }
  ],
  loot: [
    {
      itemId: 7,
      itemName: "Blade",
      playerName: "Brakk",
      characterId: "c1",
      cls: "Warrior",
      how: "roll",
      roll: 88,
      rolls: [{ name: "Brakk", roll: 88 }],
      bossKey: "boss-1",
      bossName: "Chillhowl",
      gear: true
    }
  ]
};

describe("toRaidRecord", () => {
  test("puts the player in each row and drops a class the screens do not know", () => {
    const record = toRaidRecord(body);

    expect(record.whole.rows[0]).toMatchObject({
      key: "1",
      player: { name: "Stranger", cls: null, characterId: null },
      damage: 9
    });
    expect(record.bosses[0]?.numbers.rows[0]?.player.name).toBe("Stranger");
    expect(record.loot[0]).toMatchObject({
      how: "roll",
      player: { name: "Brakk", cls: "Warrior", characterId: "c1" }
    });
  });

  test("throws on a way of winning the screens do not know", () => {
    const loot = body.loot.map((award) => ({ ...award, how: "stolen" }));

    expect(() => toRaidRecord({ ...body, loot })).toThrow(
      "unknown award stolen"
    );
  });
});

describe("compactAmount", () => {
  test("writes an amount in as few digits as say it", () => {
    expect(compactAmount(1_240_000)).toBe("1.24M");
    expect(compactAmount(812_400)).toBe("812k");
    expect(compactAmount(8140)).toBe("8.1k");
    expect(compactAmount(950)).toBe("950");
    expect(compactAmount(0)).toBe("0");
  });
});

describe("clockTime", () => {
  test("reads as a clock does, with hours only from an hour up", () => {
    expect(clockTime(272)).toBe("4:32");
    expect(clockTime(5)).toBe("0:05");
    expect(clockTime(6534)).toBe("1:48:54");
    expect(clockTime(-3)).toBe("0:00");
  });
});
