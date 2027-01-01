import { describe, expect, test } from "bun:test";

import {
  neededText,
  recentRowsOf,
  upcomingRowsOf
} from "@/features/communities/components/CommunityRaids/CommunityRaids.utils";

describe("community raids", () => {
  test("open places are counted in words", () => {
    expect(neededText("healer", 2)).toBe("2 healers");
    expect(neededText("tank", 1)).toBe("1 tank");
    expect(neededText("damage", 6)).toBe("6 damage");
  });

  test("a raid to come says when it starts and who it still needs", () => {
    const [row] = upcomingRowsOf([
      {
        name: "Hyjal Summit",
        startsAt: "2027-01-05T12:00:00.000Z",
        needed: [{ group: "tank", short: 1 }]
      }
    ]);

    expect(row?.when).toMatch(/Jan, \d\d:\d\d$/);
    expect(row?.needed).toEqual([{ group: "tank", text: "1 tank" }]);
  });

  test("a raid without a record does not say that no boss was killed", () => {
    const raid = {
      name: "Hyjal Summit",
      startsAt: "2027-01-05T12:00:00.000Z",
      players: 20,
      bosses: 13
    };

    expect(
      recentRowsOf([
        { ...raid, bossesKilled: null },
        { ...raid, bossesKilled: 0 }
      ]).map(({ bosses }) => bosses)
    ).toEqual([null, "0 of 13"]);
  });
});
