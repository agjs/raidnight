import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { ICharacter } from "@/lib/character/Character.types";
import type { IRaidPlan } from "@/lib/raid/Raid.types";

import LootTab from "@/features/raid/components/LootTab/LootTab";
import { sectionsOf } from "@/features/raid/components/LootTab/LootTab.utils";

const character: ICharacter = {
  firstName: "Ann",
  surname: "Test",
  region: "EU",
  faction: "Horde",
  cls: "Warrior",
  spec: "warrior/fury",
  secondSpec: null
};
const plan: IRaidPlan = {
  raid: {
    id: "r1",
    key: "bwl",
    name: "Test raid",
    size: 20,
    date: "2026-01-02",
    start: "19:00",
    end: null,
    status: "confirmed",
    shortage: null,
    settles: null,
    settled: false,
    canReopen: false,
    leaderName: "Lead",
    guideUrl: null,
    requires: []
  },
  fillSummary: "",
  bosses: [],
  players: [],
  bench: [],
  holds: [],
  yourStanding: "in"
};

describe("LootTab", () => {
  test("renders nothing until the loot is loaded", () => {
    expect(
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
          <LootTab
            plan={plan}
            loot={undefined}
            character={character}
            reserves={{
              picks: [],
              limit: 2,
              perItem: 1,
              started: false,
              leaderLock: null,
              locked: false,
              playersWithPicks: 0
            }}
            canHold={false}
            opensOnReserves={false}
          />
        </QueryClientProvider>
      )
    ).toBe("");
  });

  test("has no sections when no item is shown", () => {
    expect(sectionsOf([], [{ name: "First" }], "all", "suggested")).toEqual([]);
  });
});
