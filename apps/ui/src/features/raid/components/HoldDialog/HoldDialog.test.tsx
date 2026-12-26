import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IMember } from "@/lib/community/Community.types";
import type { IItem } from "@/lib/loot/loot.types";

import HoldDialog from "@/features/raid/components/HoldDialog/HoldDialog";

const noop = () => undefined;

const item = {
  id: 1,
  name: "Dragonspine Trophy",
  quality: "epic",
  slot: "Trinket",
  type: null,
  ilvl: 125,
  classes: [],
  bind: null,
  set: null,
  stats: {},
  level: 70
} satisfies IItem;

/* the item name measures the window while it renders, and there is none outside a browser */
const hadWindow = "window" in globalThis;

beforeAll(() => {
  if (!hadWindow) {
    Reflect.set(globalThis, "window", { innerWidth: 1280 });
  }
});

afterAll(() => {
  if (!hadWindow) {
    Reflect.deleteProperty(globalThis, "window");
  }
});

const member: IMember = {
  id: "m1",
  userId: "u1",
  name: "Mendra",
  cls: "Mage",
  attended: 4,
  of: 4,
  noShows: 0,
  benched: 0,
  gear: 100,
  standing: "Core",
  role: "Member",
  pin: null
};

function render(members: IMember[], reservedCount: number): string {
  const client = new QueryClient();
  const loot = {
    raidId: "r1",
    bosses: [],
    reservedBy: {},
    holds: {},
    sales: {},
    bestInSlot: { total: 0, inRaid: 0 },
    wornKnown: false
  };

  client.setQueryData(["members"], members);

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <HoldDialog
        raidId='r1'
        item={item}
        bossName='Gruul'
        loot={loot}
        confirmed={false}
        reservedCount={reservedCount}
        onClose={noop}
      />
    </QueryClientProvider>
  );
}

describe("HoldDialog", () => {
  test("lists the players who can have the item", () => {
    const html = render([member], 2);

    expect(html).toContain("Mendra");
    expect(html).toContain(
      "The players who reserved it are told. 2 players lose their reserve on it."
    );
    expect(html).not.toContain("Find a player");
  });

  test("says so when there is nobody to choose", () => {
    const html = render([], 0);

    expect(html).toContain("No player with that name.");
    expect(html).toContain("Nobody has reserved it.");
  });
});
