import { describe, expect, test } from "bun:test";

import {
  attendanceText,
  sinceText
} from "@/components/core/ProfilePage/ProfilePage.utils";

describe("attendanceText", () => {
  test("counts the raids attended out of the raids held", () => {
    expect(attendanceText(4, 6)).toBe("4 of 6 attended");
  });

  test("says none yet when no raids were held", () => {
    expect(attendanceText(0, 0)).toBe("None yet");
  });
});

describe("sinceText", () => {
  test("is null when the player has no join date", () => {
    expect(sinceText(null)).toBeNull();
  });

  test("writes the join date in full", () => {
    expect(sinceText("2026-03-01T00:00:00Z")).toMatch(
      /^1 March 2026$|^\d+ March 2026$/
    );
  });
});
