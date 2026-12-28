import { describe, expect, test } from "bun:test";

import type { IRaidInfo } from "@/lib/raid/Raid.types";
import { localDate, localTime } from "@/lib/time/dates.local";

import { toStartTimes } from "@/features/lead/Lead.startTimes.utils";

const raid: IRaidInfo = {
  id: "r1",
  key: "hyjal",
  name: "Mount Hyjal",
  size: 25,
  date: "2030-03-04",
  start: "19:00",
  end: "22:00",
  status: "confirmed",
  settled: false,
  canReopen: false,
  settles: null,
  shortage: null,
  leaderName: "Aria",
  guideUrl: null,
  requires: []
};

// noon in the reader's own zone, so both times of a day stay on that day
const first = new Date(2030, 2, 4, 12, 0).getTime();
const sameDay = new Date(2030, 2, 4, 14, 0).getTime();
const nextDay = new Date(2030, 2, 5, 12, 0).getTime();

const row = (start: number, free: number) => ({
  start,
  free,
  have: { tank: 2, healer: 5, damage: 15 },
  need: { tank: 3, healer: 6, damage: 16 },
  core: 7,
  best: start === first,
  spare: { tank: 0, healer: 0, damage: 0 },
  filled: false,
  startsAt: new Date(start).toISOString(),
  rank: 1
});

const times = (...starts: [start: number, free: number][]) => ({
  timeZone: "UTC",
  needs: { tank: 3, healer: 6, damage: 16 },
  rows: starts.map(([start, free]) => row(start, free)),
  bestCount: 1
});

const entry = {
  raidId: "r1",
  key: "hyjal",
  name: "Mount Hyjal",
  size: 25,
  bossCount: 5,
  startsAt: new Date(first).toISOString(),
  lengthHours: 3,
  lengthKnown: true,
  status: "confirmed" as const,
  leader: "Aria",
  signed: 20,
  playing: null,
  benched: 0,
  fillSummary: "",
  freeCount: 22,
  pool: 30,
  options: 3,
  reason: "",
  heldCount: 0,
  held: [],
  standing: null
};

const unanswered = {
  count: 1,
  others: 0,
  names: ["Quill"],
  pool: 30,
  askable: 1,
  unreachable: [],
  players: 0
};

const view = toStartTimes(
  raid,
  { startsAt: new Date(first).toISOString(), lengthHours: 3 },
  times([first, 22], [sameDay, 20], [nextDay, 18]),
  [entry],
  unanswered
);

describe("toStartTimes", () => {
  test("describes each candidate time", () => {
    expect(view.candidates[0]).toEqual({
      id: String(first),
      date: localDate(first),
      start: "12:00",
      end: localTime(first + 3 * 3_600_000),
      playersFree: 22,
      playerPool: 30,
      tanks: { have: 2, need: 3 },
      healers: { have: 5, need: 6 },
      damage: { have: 15, need: 16 },
      core: 7,
      best: true,
      confirmed: true
    });
    expect(view.candidates.map((c) => c.confirmed)).toEqual([
      true,
      false,
      false
    ]);
  });

  test("keeps the first ranked time of each day for the week", () => {
    expect(view.weekBest.map((d) => d.playersFree)).toEqual([22, 18]);
    expect(view.unanswered).toEqual(unanswered);
  });

  test("confirms nothing while proposed, and counts no pool without a calendar entry", () => {
    const proposed = toStartTimes(
      { ...raid, status: "proposed" },
      { startsAt: new Date(first).toISOString(), lengthHours: 3 },
      times([first, 22]),
      [],
      unanswered
    );

    expect(proposed.candidates[0]?.confirmed).toBe(false);
    expect(proposed.candidates[0]?.playerPool).toBe(0);
  });
});
