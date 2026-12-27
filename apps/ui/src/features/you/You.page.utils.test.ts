import { describe, expect, test } from "bun:test";

import type { IMyPageBody } from "@/lib/calendar/Calendar.types";
import { BLANK_CHARACTER } from "@/lib/character/Character.defaults";

import { toMyPage, toWhyAnswer } from "@/features/you/You.page.utils";

const PAGE: IMyPageBody = {
  user: {
    id: "u1",
    discordId: "d1",
    displayName: "Aria",
    timeZone: "UTC",
    platformOwner: false,
    communityId: null,
    communitySlug: null,
    role: null,
    defaultPresetSlug: null
  },
  character: null,
  next: [],
  facts: {
    attended: 7,
    of: 9,
    benched: 2,
    noShows: 1,
    lateCancels: 3,
    logs: 0,
    gear: 412,
    core: false,
    isNew: false
  },
  usualMinutes: 360,
  past: [
    {
      raidId: "r1",
      name: "Barrow Deeps",
      raidKey: "barrow-deeps",
      startsAt: "2026-03-04T12:00:00.000Z",
      result: "attended",
      sitOuts: 2,
      bosses: 9
    }
  ],
  decisions: [
    {
      id: "d1",
      raidId: "r1",
      raidName: "Barrow Deeps",
      kind: "roster",
      createdAt: "2026-03-04T12:00:00.000Z",
      title: "Benched",
      paragraphs: ["One.", "Two."],
      numbers: []
    }
  ]
};

describe("toMyPage", () => {
  test("maps the facts, past raids and decisions", () => {
    const page = toMyPage(
      PAGE,
      { average: 398, role: "ranged" },
      { off: true },
      BLANK_CHARACTER
    );

    expect(page).toEqual({
      character: BLANK_CHARACTER,
      usualMinutes: 360,
      attended: { attended: 7, of: 9 },
      benchedCount: 2,
      noShows: 1,
      lateCancels: 3,
      messagesOff: true,
      gear: { score: 412, roleAverage: 398, role: "ranged" },
      past: [
        {
          raidId: "r1",
          date: "2026-03-04",
          raidName: "Barrow Deeps",
          outcome: "Attended, sat out 2 of 9 bosses",
          shortLabel: "Sat out 2"
        }
      ],
      decisions: [{ id: "d1", title: "Benched", body: "One. Two." }]
    });
  });

  test("counts nothing for a player without facts", () => {
    const page = toMyPage(
      { ...PAGE, facts: null },
      { average: 0, role: "ranged" },
      { off: false },
      BLANK_CHARACTER
    );

    expect(page.attended).toEqual({ attended: 0, of: 0 });
    expect([page.benchedCount, page.noShows, page.lateCancels]).toEqual([
      0, 0, 0
    ]);
    expect(page.gear.score).toBe(0);
  });
});

describe("toWhyAnswer", () => {
  test("keeps the wording and numbers and drops the record's other fields", () => {
    const why = toWhyAnswer({
      id: "d1",
      raidId: "r1",
      raidName: "Barrow Deeps",
      kind: "roster",
      createdAt: "2026-03-04T12:00:00.000Z",
      title: "Why you are in",
      paragraphs: ["You signed early."],
      numbers: [{ label: "Attendance", value: "7 of 9" }]
    });

    expect(why).toEqual({
      title: "Why you are in",
      paragraphs: ["You signed early."],
      numbers: [{ label: "Attendance", value: "7 of 9" }]
    });
  });
});
