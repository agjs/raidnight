import { describe, expect, test } from "bun:test";

import type { IAddonReportView } from "@/features/raid/Raid.types";
import {
  leftOutText,
  markText,
  summaryText
} from "@/features/raid/components/AddonPreview/AddonPreview.utils";

const summary: IAddonReportView["summary"] = {
  attended: 18,
  late: 2,
  noShow: 1,
  kills: 8,
  wipes: 1,
  items: 3,
  bossesUnknown: []
};

describe("addonPreview utils", () => {
  test("sums up the night, naming late players", () => {
    expect(summaryText(summary)).toBe(
      ", 1 wipe, 3 items handed out. 20 came (2 late), 1 did not."
    );
    expect(summaryText({ ...summary, late: 0, wipes: 0, items: 1 })).toBe(
      ", 0 wipes, 1 item handed out. 18 came, 1 did not."
    );
  });

  test("shows the mark and what it was", () => {
    const row = { name: "Jaina", changes: true };

    expect(markText({ ...row, result: "late", was: null })).toBe("Late");
    expect(markText({ ...row, result: "attended", was: "no-show" })).toBe(
      "Attended (was no-show)"
    );
  });

  test("names what was left out", () => {
    expect(leftOutText("Left out:", [])).toBeNull();
    expect(leftOutText("Left out:", ["A", "B"])).toBe("Left out: A, B.");
    expect(leftOutText("Left out:", ["A", "B", "C", "D", "E"])).toBe(
      "Left out: A, B, C and 2 more."
    );
  });
});
