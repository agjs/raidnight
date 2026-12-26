import { expect, test } from "bun:test";

import type {
  AttendanceMark,
  IAttendanceRow
} from "@/lib/attendance/Attendance.types";

import {
  buildAttendanceRows,
  buildCounts,
  countAttended,
  countNoShows,
  countToMark
} from "@/components/core/Attendance/Attendance.utils";

function row(playerId: string, mark: AttendanceMark | null): IAttendanceRow {
  return {
    playerId,
    name: playerId,
    cls: "Mage",
    role: "ranged",
    mark,
    source: "asked"
  };
}

const rows = [
  row("a", "attended"),
  row("b", "late"),
  row("c", "no-show"),
  row("d", "cancelled"),
  row("e", null)
];

test("counts late as attended and leaves cancelled out", () => {
  expect(countAttended(rows)).toBe(2);
  expect(countNoShows(rows)).toBe(1);
  expect(countToMark(rows)).toBe(1);
  expect(buildCounts(rows)).toEqual({ attended: 2, noShow: 1, toMark: 1 });
  expect(buildCounts([])).toEqual({ attended: 0, noShow: 0, toMark: 0 });
});

test("rows highlight the current mark and report a new one", () => {
  const picked: string[] = [];
  const [view] = buildAttendanceRows([row("a", "late")], (id, mark) => {
    picked.push(`${id}:${mark}`);
  });

  expect(view?.options.map((o) => o.isOn)).toEqual([false, true, false, false]);
  expect(view?.options.map((o) => o.label)).toEqual([
    "Attended",
    "Late",
    "Cancelled in time",
    "No-show"
  ]);
  view?.options[3]?.onSelect();
  expect(picked).toEqual(["a:no-show"]);
});
