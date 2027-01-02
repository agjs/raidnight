import { describe, expect, test } from "bun:test";

import { useProfileGearView } from "@/components/core/ProfileGear/ProfileGear.hooks";

describe("useProfileGearView", () => {
  test("lays the gear out in two columns", () => {
    const view = useProfileGearView({ gear: [], readAt: null });

    expect(view.gridStyle).toEqual({ gridTemplateRows: "repeat(0, auto)" });
  });

  test("says when the gear was read", () => {
    expect(
      useProfileGearView({ gear: [], readAt: "2026-03-01T12:00:00Z" }).readNote
    ).toMatch(/^read from the game every day, last on \d+ March$/);
  });

  test("says nothing when it was never read", () => {
    expect(useProfileGearView({ gear: [], readAt: null }).readNote).toBeNull();
  });
});
