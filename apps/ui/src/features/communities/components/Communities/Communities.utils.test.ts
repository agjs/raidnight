import { describe, expect, test } from "bun:test";

import type {
  ICommunityCard,
  IMyCommunityCard
} from "@/features/communities/Communities.types";
import {
  COMMUNITIES_COPY,
  ROLE_WORD,
  STATE_LINE
} from "@/features/communities/components/Communities/Communities.constants";
import {
  buildRows,
  filterRows,
  listViewOf,
  nextRaidText
} from "@/features/communities/components/Communities/Communities.utils";

const card: ICommunityCard = {
  slug: "dawn",
  name: "Dawn",
  about: null,
  discordUrl: null,
  gameInvite: null,
  listed: true,
  publicState: "public",
  members: 7,
  raidsLastSixWeeks: 6,
  raidsPerWeek: 1,
  since: "2026-01-01T00:00:00",
  recentRaids: [],
  you: "none"
};

const own: IMyCommunityCard = {
  ...card,
  slug: "night",
  name: "Nightfall",
  about: "Late raids",
  role: "admin",
  nextRaid: null
};

const raid = { name: "Ben", startsAt: "2026-03-03T19:30:00", confirmed: true };

describe("nextRaidText", () => {
  test("says when no raid is planned", () => {
    expect(nextRaidText(own)).toBe(COMMUNITIES_COPY.noRaidPlanned);
  });

  test("shows the time of a confirmed raid", () => {
    const text = nextRaidText({ ...own, nextRaid: raid });

    expect(text).toStartWith("Ben, Tue");
    expect(text).toContain("3 Mar");
    expect(text).toEndWith(`${COMMUNITIES_COPY.sepComma}19:30`);
  });

  test("marks an unconfirmed raid as proposed, without a time", () => {
    const text = nextRaidText({
      ...own,
      nextRaid: { ...raid, confirmed: false }
    });

    expect(text).toEndWith(COMMUNITIES_COPY.proposed);
    expect(text).not.toContain("19:30");
  });
});

describe("buildRows", () => {
  test("puts own communities first and leaves out ones already joined", () => {
    const rows = buildRows(
      [own],
      [
        card,
        { ...card, slug: "night" },
        { ...card, slug: "other", you: "member" }
      ]
    );

    expect(rows.map((row) => row.slug)).toEqual(["night", "dawn"]);
    expect(rows[0]).toMatchObject({
      isOwn: true,
      aboutLine: STATE_LINE.public,
      yoursKind: "role",
      yoursText: ROLE_WORD.admin,
      timeText: COMMUNITIES_COPY.noneScheduled,
      timeMuted: true
    });
    expect(rows[1]).toMatchObject({
      isOwn: false,
      routerTo: "/communities/dawn",
      aboutLine: COMMUNITIES_COPY.notWritten,
      yoursKind: "none",
      timeText: COMMUNITIES_COPY.noneYet,
      timeMuted: true
    });
  });

  test("shows the last raid day and an open request for a listed one", () => {
    const [row] = buildRows(
      [],
      [
        {
          ...card,
          you: "asked",
          recentRaids: [
            { name: "Ben", startsAt: "2026-03-03T19:30:00", players: 20 }
          ]
        }
      ]
    );

    expect(row?.yoursKind).toBe("asked");
    expect(row?.timeText).toContain("3 Mar");
    expect(row?.timeMuted).toBe(false);
  });
});

describe("filterRows", () => {
  const rows = buildRows([own], [card]);

  test("matches name or description, ignoring case", () => {
    expect(filterRows(rows, " DAW ").map((row) => row.slug)).toEqual(["dawn"]);
    expect(filterRows(rows, "late").map((row) => row.slug)).toEqual(["night"]);
    expect(filterRows(rows, "zzz")).toEqual([]);
  });

  test("keeps every row for a blank search", () => {
    expect(filterRows(rows, "  ")).toBe(rows);
  });
});

describe("listViewOf", () => {
  test("is empty only when there are no communities at all", () => {
    const rows = buildRows([own], []);

    expect(listViewOf([], [])).toEqual({ kind: "none" });
    expect(listViewOf(rows, [])).toEqual({
      kind: "list",
      rows,
      shownRows: []
    });
  });
});
