import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IAttendanceRow } from "@/lib/attendance/Attendance.types";

import { AttendanceView } from "@/components/core/Attendance/Attendance";
import type { IAttendanceView } from "@/components/core/Attendance/Attendance.types";
import {
  buildAttendanceRows,
  buildCounts,
  countAttended,
  countNoShows,
  countToMark
} from "@/components/core/Attendance/Attendance.utils";

const ROWS: IAttendanceRow[] = [
  {
    playerId: "p1",
    name: "Ana",
    cls: "Priest",
    role: "healer",
    mark: "attended",
    source: "Bot"
  },
  {
    playerId: "p2",
    name: "Bo",
    cls: "Rogue",
    role: "ranged",
    mark: "late",
    source: "Bot"
  },
  {
    playerId: "p3",
    name: "Cy",
    cls: "Mage",
    role: "ranged",
    mark: "no-show",
    source: "Bot"
  },
  {
    playerId: "p4",
    name: "Di",
    cls: "Druid",
    role: "tank",
    mark: null,
    source: "Bot"
  }
];

describe("attendance counts", () => {
  test("counts late as attended", () => {
    expect(countAttended(ROWS)).toBe(2);
  });

  test("counts no-shows", () => {
    expect(countNoShows(ROWS)).toBe(1);
  });

  test("counts players still to mark", () => {
    expect(countToMark(ROWS)).toBe(1);
  });

  test("builds all three counts together", () => {
    expect(buildCounts(ROWS)).toEqual({ attended: 2, noShow: 1, toMark: 1 });
  });
});

describe("buildAttendanceRows", () => {
  test("marks only the chosen option as on and reports the pick", () => {
    const picked: string[] = [];
    const rows = buildAttendanceRows(ROWS, (playerId, mark) => {
      picked.push(`${playerId}:${mark}`);
    });
    const bo = rows.find((row) => row.playerId === "p2");
    const late = bo?.options.find((option) => option.id === "late");
    const attended = bo?.options.find((option) => option.id === "attended");

    expect(late?.isOn).toBe(true);
    expect(attended?.isOn).toBe(false);

    late?.onSelect();

    expect(picked).toEqual(["p2:late"]);
  });
});

describe("AttendanceView", () => {
  test("renders nothing without a sheet", () => {
    expect(renderToStaticMarkup(<AttendanceView view={null} />)).toBe("");
  });

  test("renders the counts and each player row", () => {
    const view: IAttendanceView = {
      dateLine: "Sat 4 Jan 2027",
      counts: { attended: 2, noShow: 1, toMark: 1 },
      rows: buildAttendanceRows(ROWS, () => undefined),
      onSave: () => undefined
    };
    const html = renderToStaticMarkup(<AttendanceView view={view} />);

    expect(html).toContain("Still to mark");
    expect(html).toContain("Sat 4 Jan 2027");
    expect(html).toContain("Cancelled in time");
    expect(html.split("<small").length - 1).toBe(4);
  });
});
