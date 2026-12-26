import { describe, expect, test } from "bun:test";

import {
  filterRows,
  listViewOf
} from "@/features/communities/components/Communities/Communities.utils";
import type { ICommunityRowData } from "@/features/communities/components/CommunityTable/CommunityTable.types";

function row(name: string, about: string): ICommunityRowData {
  return {
    slug: name.toLowerCase(),
    name,
    crest: undefined,
    isOwn: false,
    ownHref: "/",
    routerTo: "/communities",
    aboutLine: about,
    about,
    aboutMuted: true,
    yoursKind: "none",
    yoursText: "",
    members: 1,
    raidsPerWeek: 0,
    timeText: "None yet",
    timeMuted: true
  };
}

describe("filterRows", () => {
  const rows = [
    row("Late Shift", "Thursdays"),
    row("Dawn Patrol", "Early birds")
  ];

  test("an empty search keeps every row", () => {
    expect(filterRows(rows, "  ")).toHaveLength(2);
  });

  test("a search matches the name or the description, ignoring case", () => {
    expect(filterRows(rows, "LATE").map((r) => r.name)).toEqual(["Late Shift"]);
    expect(filterRows(rows, "early").map((r) => r.name)).toEqual([
      "Dawn Patrol"
    ]);
  });
});

test("the list is empty only when there are no communities at all", () => {
  expect(listViewOf([], []).kind).toBe("none");
  expect(listViewOf([row("A", "")], []).kind).toBe("list");
});
