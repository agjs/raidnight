import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import RaidSeals from "@/features/raid/components/RaidSeals/RaidSeals";
import { nightOf } from "@/features/raid/components/RaidSeals/RaidSeals.utils";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const boss = {
  guideUrl: null,
  need: { tanks: 1, healers: 1, damage: 1 },
  parties: [],
  buffs: { assignments: [], options: [], duplicates: [], missing: [] },
  changes: []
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
    status: "proposed",
    settled: false,
    settles: null,
    canReopen: false,
    shortage: {
      level: "critical",
      summary: "no healer"
    },
    leaderName: "Lead",
    guideUrl: null,
    requires: []
  },
  fillSummary: "",
  bosses: [
    { ...boss, name: "First" },
    { ...boss, name: "Second" }
  ],
  players: [
    {
      id: "p1",
      name: "Ann",
      cls: "Warrior",
      role: "tank",
      isYou: true,
      protectedBoss: null,
      slots: ["out", "tank"]
    }
  ],
  bench: [],
  holds: [],
  yourStanding: "in"
};

describe("RaidSeals", () => {
  test("lists the raid's state and the player's own night", () => {
    const html = renderToStaticMarkup(
      <RaidSeals
        plan={plan}
        characterName='Ann'
        played={false}
        live={false}
        standing='in'
      />
    );

    expect(html).toContain("<span><i></i>Waiting for a leader");
    expect(html).toContain("<span><i></i>No healer</span>");
    expect(html).toContain(
      "<span><i></i>You sit out First, back on Second</span>"
    );
  });

  test("puts standby before the line-up", () => {
    const benched: IRaidPlan = {
      ...plan,
      bench: [{ id: "p2", name: "Bo", cls: "Mage" }]
    };

    expect(
      nightOf({
        plan: benched,
        characterName: "Bo",
        played: false,
        live: false,
        standing: "in"
      })
    ).toBe("You are on standby");
  });
});
