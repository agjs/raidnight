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
  record: null,
  onOpen: () => undefined
};

const BASE: IPlayersView = {
  choosesLookingFor: false,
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
      standing: "Core",
      tone: "g",
      pinText: "pinned in"
    };
    const html = renderPlayers({
      ...BASE,
      lead: true,
      rows: [{ ...ROW, record }]
    });

    expect(html).toContain("Standing");
    expect(html).not.toContain("Attended");
    expect(html).toContain("pinned in");
    expect(html).toContain("Core");
  });
});

describe("Players helpers", () => {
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
