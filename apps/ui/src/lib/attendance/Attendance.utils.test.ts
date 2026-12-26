import { describe, expect, test } from "bun:test";

import { toAttendanceSheet } from "@/lib/attendance/Attendance.utils";
import { raidInfoOf } from "@/lib/raid/Raid.server.utils";

const raid = raidInfoOf(
  {
    id: "r1",
    key: "molten-core",
    name: "Molten Core",
    size: 40,
    startsAt: "2026-01-05T19:00:00Z",
    lengthHours: 3,
    status: "done",
    leader: "Ada"
  },
  { guideUrl: null, requires: [] }
);

describe("toAttendanceSheet", () => {
  test("reads marks and takes the role from the player's spec", () => {
    const sheet = toAttendanceSheet(
      raid,
      [
        {
          characterId: "ch1",
          name: "Quill",
          cls: "druid",
          result: "no_show",
          markedByLeader: true
        },
        {
          characterId: "ch2",
          name: "Bo",
          cls: "warrior",
          result: null,
          markedByLeader: false
        }
      ],
      [
        {
          characterId: "ch1",
          userId: "u1",
          name: "Quill",
          surname: "Stone",
          cls: "Druid",
          spec: "restoration",
          role: "member",
          standing: "Core",
          pinned: null,
          you: false,
          owner: false,
          attended: 1,
          of: 2,
          noShows: 1,
          benched: 0,
          lateCancels: 0,
          gear: null
        }
      ]
    );

    expect(sheet.rows).toEqual([
      {
        playerId: "ch1",
        name: "Quill",
        cls: "Druid",
        role: "healer",
        mark: "no-show",
        source: "Marked by a leader or helper"
      },
      {
        playerId: "ch2",
        name: "Bo",
        cls: "Warrior",
        role: "melee",
        mark: null,
        source: "Not marked yet"
      }
    ]);
  });
});
