import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PlayersView } from "@/features/lead/components/Players/Players";
import type {
  IPlayersRowView,
  IPlayersView
} from "@/features/lead/components/Players/Players.types";
import {
  filterLabel,
  gearTextOf,
  pinTextOf,
  roleLineOf
} from "@/features/lead/components/Players/Players.utils";

const ROW: IPlayersRowView = {
  key: "1",
  characterId: "1",
  name: "Brakk",
  surname: "Stonehollow",
  realName: null,
  verified: false,
  cls: "Warrior",
  avatarUrl: null,
  playsText: "Fury Warrior",
  roleLine: "Melee",
  gearText: "5,200",
  record: null,
  onOpen: () => undefined
};

const BASE: IPlayersView = {
  lead: false,
  listCount: 1,
  showSearch: false,
  showFilters: false,
  query: "",
  onQueryChange: () => undefined,
  filters: [],
  isEmpty: false,
  rows: [ROW]
};

function renderPlayers(view: IPlayersView): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <PlayersView view={view} />
    </QueryClientProvider>
  );
}

describe("PlayersView", () => {
  test("shows the count in the heading and one row per player", () => {
    const html = renderPlayers(BASE);

    expect(html).toMatch(/Players <span[^>]*>1<\/span>/);
    expect(html).toContain("Brakk");
    expect(html).toContain("Fury Warrior");
    expect(html).toContain("5,200");
  });

  test("shows the search and filters only when the view asks for them", () => {
    expect(renderPlayers(BASE)).not.toContain("lsearch");
    expect(renderPlayers({ ...BASE, showSearch: true })).toContain(
      "Search by name or class"
    );
  });

  test("shows the no-match line when the list is empty", () => {
    const html = renderPlayers({
      ...BASE,
      isEmpty: true,
      rows: [],
      listCount: 0
    });

    expect(html).toContain("No one matches.");
    expect(html).not.toContain("<table");
  });

  test("adds the record columns for leaders, with the pin and the standing", () => {
    const record: IPlayersRowView["record"] = {
      attendance: { attended: 9, of: 12 },
      noShows: 1,
      benched: 2,
      standing: "Core",
      tone: "g",
      pinText: "pinned in"
    };
    const html = renderPlayers({
      ...BASE,
      lead: true,
      rows: [{ ...ROW, record }]
    });

    expect(html).toMatch(/9 <span[^>]*>\/ 12<\/span>/);
    expect(html).toContain("Attended");
    expect(html).toContain("pinned in");
    expect(html).toContain("Core");
  });

  test("shows a dash for attendance when nothing was counted yet", () => {
    const record: IPlayersRowView["record"] = {
      attendance: null,
      noShows: 0,
      benched: 0,
      standing: "New",
      tone: "n",
      pinText: null
    };
    const html = renderPlayers({
      ...BASE,
      lead: true,
      rows: [{ ...ROW, record }]
    });

    expect(html).toContain("–</td>");
  });
});

describe("Players helpers", () => {
  test("gear falls back to the game score when the record has none", () => {
    expect(gearTextOf(0, 4321)).toBe("4,321");
    expect(gearTextOf(undefined, null)).toBe("–");
  });

  test("names the off-spec only when there is one", () => {
    expect(roleLineOf("Healer", "")).toBe("Healer");
    expect(roleLineOf("Healer", "Holy Paladin")).toBe(
      "Healer · off-spec Holy Paladin"
    );
  });

  test("labels the pins and the all filter", () => {
    expect(pinTextOf("in")).toBe("pinned in");
    expect(pinTextOf("out")).toBe("pinned out");
    expect(pinTextOf(null)).toBeNull();
    expect(filterLabel("all")).toBe("All");
    expect(filterLabel("Regular")).toBe("Regular");
  });
});
