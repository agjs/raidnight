import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import LootDialogs from "@/features/raid/components/LootDialogs/LootDialogs";
import { reservedCountOf } from "@/features/raid/components/LootDialogs/LootDialogs.utils";

const noop = () => undefined;
const loot = {
  raidId: "r1",
  bosses: [],
  reservedBy: { 7: ["Ann", "Bo"] },
  holds: {},
  sales: {},
  bestInSlot: { total: 0, inRaid: 0 },
  wornKnown: false
};
const reserves = {
  picks: [7],
  limit: 2,
  perItem: 1,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 0
};

describe("LootDialogs", () => {
  test("renders no dialog while nothing is picked", () => {
    expect(
      renderToStaticMarkup(
        <LootDialogs
          raidId='r1'
          loot={loot}
          reserves={reserves}
          isConfirmed
          selling={null}
          holding={null}
          onCloseSale={noop}
          onCloseHold={noop}
        />
      )
    ).toBe("");
  });

  test("counts the player's own reserve with the others", () => {
    expect(reservedCountOf(7, loot, reserves)).toBe(3);
    expect(reservedCountOf(8, loot, reserves)).toBe(0);
  });
});
