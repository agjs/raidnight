import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IRaidInfo,
  IRaidPlan,
  IReserveState
} from "@/lib/raid/Raid.types";

import PicksPanel from "@/features/raid/components/PicksPanel/PicksPanel";

const noop = () => undefined;

const raid: IRaidInfo = {
  id: "r1",
  key: "karazhan",
  name: "Karazhan",
  size: 10,
  date: "2026-12-30",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: true,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Vexa",
  guideUrl: null,
  requires: []
};

const plan: IRaidPlan = {
  raid,
  fillSummary: "",
  bosses: [],
  players: [],
  bench: [{ id: "p2", name: "Sprig", cls: "Mage" }],
  holds: [],
  yourStanding: "in"
};

const reserves: IReserveState = {
  picks: [],
  limit: 2,
  started: false,
  leaderLock: null,
  locked: false,
  playersWithPicks: 3
};

function render(
  isLeader: boolean,
  state = reserves,
  loot?: IRaidLoot,
  currentPlan = plan
): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <PicksPanel
        plan={currentPlan}
        loot={loot}
        reserves={state}
        isLeader={isLeader}
        inLootTab={false}
        onPickFromLoot={noop}
        leaderExtra={<i>extra</i>}
      />
    </QueryClientProvider>
  );
}

describe("PicksPanel", () => {
  test("offers item-specific undo at the limit, except when locked or ended", () => {
    const state = { ...reserves, picks: [7, 9] };
    const loot: IRaidLoot = {
      raidId: raid.id,
      holds: {},
      sales: {},
      reservedBy: {},
      bestInSlot: { total: 0, inRaid: 0 },
      wornKnown: false,
      bosses: [
        {
          bossIndex: 0,
          bossName: "Boss",
          items: state.picks.map((id) => ({
            id,
            name: `Pick ${String(id)}`,
            quality: "epic",
            slot: "head",
            type: null,
            ilvl: null,
            level: null,
            classes: [],
            bind: null,
            set: null,
            stats: {},
            canEquip: true,
            score: 1,
            tag: null,
            suggested: false,
            bestInSlot: false
          }))
        }
      ]
    };
    const html = render(false, state, loot);

    expect(html).toContain("2 of 2");
    expect(html).toContain('aria-label="Undo reserve for Pick 7"');
    expect(html).toContain('aria-label="Undo reserve for Pick 9"');
    expect(render(false, { ...state, locked: true }, loot)).not.toContain(
      "Undo reserve"
    );
    const ended = { ...plan, record: { lineUp: 10, played: 9, mine: null } };

    expect(render(false, state, loot, ended)).not.toContain("Undo reserve");
  });

  test("keeps the leader's part from everyone else", () => {
    const html = render(false);

    expect(html).toContain("Your reserves");
    expect(html).not.toContain("Leading this raid");
  });

  test("shows a leader their own group", () => {
    const html = render(true);

    expect(html).toContain("Leading this raid");
    expect(html).toContain("<i>extra</i>");
  });
});
