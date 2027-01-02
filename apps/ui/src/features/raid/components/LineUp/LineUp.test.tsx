import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import type { IRaidPlan } from "@/lib/raid/Raid.types";

import LineUp from "@/features/raid/components/LineUp/LineUp";
import type { ILineUpProps } from "@/features/raid/components/LineUp/LineUp.types";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const PLAN: IRaidPlan = {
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
    shortage: null,
    leaderName: "Lead",
    guideUrl: null,
    requires: []
  },
  fillSummary: "",
  bosses: [
    {
      name: "Gruul",
      guideUrl: null,
      need: { tanks: 2, healers: 2, damage: 6 },
      parties: [
        { number: 1, reason: "Healers spread", effects: [], members: ["1"] }
      ],
      buffs: {
        assignments: [],
        options: [],
        duplicates: [],
        missing: [
          {
            id: "windfury-totem",
            name: "Windfury Totem",
            gives: "Extra attacks for everyone in melee",
            numbers: "20% chance, 30 yd",
            reason: "no shaman"
          }
        ]
      },
      changes: []
    }
  ],
  players: [
    {
      id: "1",
      name: "Sprig",
      cls: "Mage",
      role: "ranged",
      isYou: true,
      protectedBoss: null,
      slots: ["ranged"]
    }
  ],
  bench: [],
  holds: [],
  yourStanding: "free"
};

const PROPS: ILineUpProps = {
  plan: PLAN,
  loot: undefined,
  reserves: {
    picks: [],
    limit: 2,
    perItem: 1,
    started: false,
    leaderLock: null,
    locked: false,
    playersWithPicks: 0
  },
  editRole: null
};

function renderLineUp(props: ILineUpProps, path = "/raid/r1"): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <LineUp {...props} />
      </MemoryRouter>
    </QueryClientProvider>
  ).replaceAll("<!-- -->", "");
}

describe("LineUp", () => {
  test("shows the boss, what it needs and the places by role", () => {
    const html = renderLineUp(PROPS);

    expect(html).toContain("<h2>Gruul</h2>");
    expect(html).toContain("<p>2 tanks · 2 healers · 6 damage</p>");
    expect(html).toContain("<h3>Tanks · 0 of 2</h3>");
    expect(html).toContain("<h3>Damage · 1 of 6</h3>");
  });

  test("shows the in-game groups when the address asks for them", () => {
    const html = renderLineUp(PROPS, "/raid/r1?view=groups");

    expect(html).toContain("<h3>Group 1</h3>");
    expect(html).toContain(">Missing</span>");
    expect(html).toContain(">Windfury Totem</button>");
  });

  test("draws nothing when the raid has no bosses", () => {
    expect(renderLineUp({ ...PROPS, plan: { ...PLAN, bosses: [] } })).toBe("");
  });
});
